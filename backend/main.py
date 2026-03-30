"""
PomPilot FastAPI Backend
Food coach command center - Healthie + Claude integration
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from typing import Dict, Optional
from models import PatientBriefing, DraftRequest, DraftResponse, HandoffSummary, PatientInfo
from healthie import get_patient_list, get_patient, get_charting_notes, get_appointments
from llm import extract_briefing, draft_response, generate_handoff

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="PomPilot API",
    description="Food coach command center for Pom Health",
    version="1.0.0"
)

# CORS middleware - allow all origins in dev mode
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory caches
briefing_cache: Dict[str, PatientBriefing] = {}
latest_interactions: Dict[str, dict] = {}


@app.get("/")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "PomPilot API"}


@app.get("/patients", response_model=list[PatientInfo])
async def list_patients():
    """Get list of all patients"""
    return get_patient_list()


@app.get("/patients/{patient_id}/briefing", response_model=PatientBriefing)
async def get_patient_briefing(patient_id: str, refresh: bool = False):
    """
    Get or generate patient briefing.

    Args:
        patient_id: Patient ID
        refresh: If True, regenerate briefing from source data (bypass cache)
    """
    # Check cache if not refreshing
    if not refresh and patient_id in briefing_cache:
        return briefing_cache[patient_id]

    try:
        # Fetch patient info
        patient = await get_patient(patient_id)

        # Fetch charting notes and appointments
        notes = await get_charting_notes(patient_id)
        appointments = await get_appointments(patient_id)

        if not notes:
            raise HTTPException(
                status_code=404,
                detail=f"No charting notes found for patient {patient_id}"
            )

        # Extract briefing using Claude
        briefing = await extract_briefing(
            patient_id=patient.id,
            patient_name=patient.full_name,
            charting_notes=notes,
            appointments=appointments
        )

        # Cache the briefing
        briefing_cache[patient_id] = briefing

        return briefing

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate briefing: {str(e)}")


@app.post("/patients/{patient_id}/draft", response_model=DraftResponse)
async def draft_patient_response(patient_id: str, request: DraftRequest):
    """
    Draft a response to a patient message.

    Automatically generates briefing if not cached.
    """
    try:
        # Ensure briefing exists (generate if not cached)
        if patient_id not in briefing_cache:
            await get_patient_briefing(patient_id, refresh=False)

        briefing = briefing_cache[patient_id]

        # Draft response
        response = await draft_response(
            briefing=briefing,
            patient_message=request.patient_message,
            tone=request.tone
        )
        
        # Store the latest interaction for care coordination
        from datetime import datetime
        latest_interactions[patient_id] = {
            "patient_message": request.patient_message,
            "coach_response": response.draft,
            "timestamp": datetime.now().isoformat()
        }

        return response

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to draft response: {str(e)}")


@app.post("/patients/{patient_id}/handoff", response_model=HandoffSummary)
async def generate_patient_handoff(patient_id: str):
    """
    Generate a handoff summary for the dietitian.

    Note: In a real implementation, this would pull recent interactions from a database.
    For now, it generates a handoff based on the current briefing.
    """
    try:
        # Ensure briefing exists
        if patient_id not in briefing_cache:
            await get_patient_briefing(patient_id, refresh=False)

        briefing = briefing_cache[patient_id]

        # In production, would fetch real interactions from database
        # For demo, pulling the single in-memory interaction if it exists
        recent_interactions = []
        latest = latest_interactions.get(patient_id)
        if latest:
            recent_interactions.append(latest)

        # Generate handoff
        handoff = await generate_handoff(
            briefing=briefing,
            recent_interactions=recent_interactions
        )
        
        # Inject the raw latest interaction so UI can display it
        handoff.latest_interaction = latest

        return handoff

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate handoff: {str(e)}")


@app.get("/patients/{patient_id}/raw-notes")
async def get_raw_notes(patient_id: str):
    """
    Debug endpoint - get raw charting notes from Healthie.

    Returns unprocessed notes for inspection.
    """
    try:
        notes = await get_charting_notes(patient_id)
        appointments = await get_appointments(patient_id)

        return {
            "patient_id": patient_id,
            "notes_count": len(notes),
            "appointments_count": len(appointments),
            "notes": notes,
            "appointments": appointments
        }

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch raw notes: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
