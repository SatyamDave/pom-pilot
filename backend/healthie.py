"""
Healthie API client for fetching patient charting notes and appointments
"""

import httpx
import html2text
from typing import List, Dict, Any, Optional
from models import PatientInfo


import os

# API Configuration
HEALTHIE_API_URL = "https://staging-api.gethealthie.com/graphql"
API_KEY = os.environ.get("HEALTHIE_API_KEY")

if not API_KEY:
    # Fallback to the provided sandbox key for the interview if not in env
    # In a real production app, this would raise an error
    API_KEY = "gh_sbox_nLSkeEMInJFCa7OhdfJ07dG0WWd1PxG9DLCwAiarcvUPowjyoRjNZ4pxvu3eMRaz"

HEADERS = {
    "Authorization": f"Basic {API_KEY}",
    "AuthorizationSource": "API",
    "Content-Type": "application/json"
}

# Known test patients
KNOWN_PATIENTS = {
    "5317019": PatientInfo(id="5317019", first_name="Newt", last_name="Attrition"),
    "5316696": PatientInfo(id="5316696", first_name="John", last_name="Doe"),
    "5317020": PatientInfo(id="5317020", first_name="Blake", last_name="Fast"),
}

# HTML to text converter
h2t = html2text.HTML2Text()
h2t.ignore_links = False
h2t.ignore_images = True
h2t.body_width = 0  # Don't wrap text


async def _make_query(query: str, variables: Optional[Dict[str, Any]] = None) -> Dict:
    """Execute a GraphQL query against Healthie API"""
    payload = {"query": query}
    if variables:
        payload["variables"] = variables

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(HEALTHIE_API_URL, json=payload, headers=HEADERS)
        response.raise_for_status()
        result = response.json()

        # Check for GraphQL errors
        if "errors" in result:
            errors = result["errors"]
            raise Exception(f"GraphQL errors: {errors}")

        return result


def get_patient_list() -> List[PatientInfo]:
    """Get the list of known test patients"""
    return list(KNOWN_PATIENTS.values())


async def get_patient(patient_id: str) -> PatientInfo:
    """Get patient basic info"""
    if patient_id not in KNOWN_PATIENTS:
        raise ValueError(f"Unknown patient ID: {patient_id}")

    # For known patients, return cached info
    # In production, would query Healthie API
    return KNOWN_PATIENTS[patient_id]


async def get_charting_notes(patient_id: str) -> List[Dict[str, Any]]:
    """
    Fetch all charting notes for a patient.

    Returns a list of notes, each containing:
    - created_at: timestamp
    - form_name: name of the form
    - dietitian_note: structured clinical note (if present)
    - transcript: conversation transcript (if present)
    """
    query = """
    query GetFormAnswerGroups {
      formAnswerGroups {
        id
        name
        finished
        created_at
        updated_at
        user {
          id
          first_name
          last_name
        }
        custom_module_form {
          id
          name
        }
        form_answers {
          id
          label
          displayed_answer
          answer
          custom_module_id
        }
      }
    }
    """

    result = await _make_query(query)
    all_groups = result.get("data", {}).get("formAnswerGroups", [])

    # Filter to this patient
    patient_groups = [g for g in all_groups if g.get("user", {}).get("id") == patient_id]

    # Extract and structure the notes
    notes = []
    for group in patient_groups:
        note = {
            "created_at": group.get("created_at", ""),
            "form_name": group.get("custom_module_form", {}).get("name", ""),
            "dietitian_note": "",
            "transcript": "",
        }

        # Extract relevant form answers
        for answer in group.get("form_answers", []):
            label = answer.get("label", "")
            content = answer.get("displayed_answer") or answer.get("answer") or ""

            if label == "Dietitian Note" and content:
                # Convert HTML to plain text
                note["dietitian_note"] = h2t.handle(content).strip()
            elif label == "Heidi Note" and content:
                # Convert HTML to plain text
                note["transcript"] = h2t.handle(content).strip()

        # Only include notes that have content
        if note["dietitian_note"] or note["transcript"]:
            notes.append(note)

    return notes


async def get_appointments(patient_id: str) -> List[Dict[str, Any]]:
    """
    Fetch appointment history for a patient.

    Returns a list of appointments with basic info.
    """
    query = """
    query GetAppointments($user_id: ID) {
      appointments(user_id: $user_id) {
        id
        date
        appointment_type {
          name
        }
        location
        notes
        pm_status
      }
    }
    """

    result = await _make_query(query, {"user_id": patient_id})
    appointments = result.get("data", {}).get("appointments", [])

    return appointments
