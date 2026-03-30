"""
LLM integration using Anthropic's Claude API for structured extraction and response drafting
"""

import os
import json
import re
from datetime import datetime
from typing import List, Dict, Any
from anthropic import Anthropic
from models import PatientBriefing, DraftResponse, HandoffSummary, FoodPreferences


# Initialize Anthropic client
def get_anthropic_client() -> Anthropic:
    """Get Anthropic client with API key from environment"""
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        raise ValueError(
            "ANTHROPIC_API_KEY environment variable not set. "
            "Please set it with: export ANTHROPIC_API_KEY=your_key_here"
        )
    return Anthropic(api_key=api_key)


def parse_json_response(response_text: str) -> Dict[str, Any]:
    """Parse JSON from Claude's response, handling ```json fencing"""
    # Remove ```json and ``` fencing if present
    cleaned = re.sub(r'^```json\s*\n?', '', response_text, flags=re.MULTILINE)
    cleaned = re.sub(r'\n?```\s*$', '', cleaned, flags=re.MULTILINE)
    cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as e:
        raise ValueError(f"Failed to parse JSON response: {e}\nResponse: {response_text}")


async def extract_briefing(
    patient_id: str,
    patient_name: str,
    charting_notes: List[Dict[str, Any]],
    appointments: List[Dict[str, Any]]
) -> PatientBriefing:
    """
    Extract structured patient briefing from charting notes using Claude.

    Args:
        patient_id: Patient's ID
        patient_name: Patient's name
        charting_notes: List of charting notes from Healthie
        appointments: List of appointments from Healthie

    Returns:
        PatientBriefing with extracted structured data
    """
    # Format notes into readable text
    notes_text = []
    for note in charting_notes:
        notes_text.append(f"=== {note['form_name']} - {note['created_at']} ===\n")
        if note.get('dietitian_note'):
            notes_text.append("**Dietitian Note:**\n")
            notes_text.append(note['dietitian_note'])
            notes_text.append("\n\n")
        if note.get('transcript'):
            notes_text.append("**Session Transcript:**\n")
            notes_text.append(note['transcript'])
            notes_text.append("\n\n")

    combined_notes = "\n".join(notes_text)

    # Construct extraction prompt
    prompt = f"""You are analyzing clinical charting notes for a food coaching program. Extract structured information about the patient to create a briefing card for food coaches.

Patient: {patient_name} (ID: {patient_id})

CHARTING NOTES:
{combined_notes}

Extract the following information into a JSON object:

{{
  "active_goals": ["list of current goals the patient is working on - be specific, e.g. 'increase fiber intake' not 'eat healthier'"],
  "hard_rules": ["absolute dietary restrictions - allergies, intolerances, medical restrictions that must NEVER be violated"],
  "food_preferences": {{
    "likes": ["foods patient likes or prefers"],
    "dislikes": ["foods patient dislikes or avoids"],
    "cooking_habits": "description of their cooking habits and abilities",
    "dietary_patterns": "typical eating patterns and behaviors"
  }},
  "communication_style": "how the patient communicates - direct, anxious, motivated, needs accountability, etc.",
  "recent_dietitian_items": ["recent topics or action items from dietitian sessions"],
  "compliance_snapshot": "brief assessment of how well patient is following recommendations",
  "key_health_context": "relevant medical conditions and context that affect dietary coaching"
}}

CRITICAL RULES:
1. Only extract what is EXPLICITLY stated in the notes - NEVER fabricate or assume
2. For hard_rules, err on the side of caution - if something seems like a restriction, include it
3. Be specific in goals - "increase fiber" not "eat healthier"
4. Communication style should be inferred from how the patient engages in the notes
5. Return ONLY valid JSON - no markdown fencing, no explanations

Extract the information now:"""

    try:
        client = get_anthropic_client()
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}]
        )

        response_text = message.content[0].text
        data = parse_json_response(response_text)

        # Build PatientBriefing
        briefing = PatientBriefing(
            patient_id=patient_id,
            patient_name=patient_name,
            active_goals=data.get("active_goals", []),
            hard_rules=data.get("hard_rules", []),
            food_preferences=FoodPreferences(**data.get("food_preferences", {})),
            communication_style=data.get("communication_style", ""),
            recent_dietitian_items=data.get("recent_dietitian_items", []),
            compliance_snapshot=data.get("compliance_snapshot", ""),
            key_health_context=data.get("key_health_context", ""),
            last_updated=datetime.now().isoformat()
        )

        return briefing

    except Exception as e:
        raise Exception(f"Failed to extract briefing: {e}")


async def draft_response(
    briefing: PatientBriefing,
    patient_message: str,
    tone: str = "encouraging"
) -> DraftResponse:
    """
    Draft a personalized response to a patient message.

    Args:
        briefing: Full PatientBriefing for the patient
        patient_message: The message from the patient
        tone: Tone to use - "encouraging", "direct", or "educational"

    Returns:
        DraftResponse with draft text, context used, and warnings
    """
    # Build tone guidance
    tone_guidance = {
        "encouraging": "Be warm and supportive. Lead with positives. Make it feel achievable.",
        "direct": "Be clear and actionable. No fluff. Get straight to the point.",
        "educational": "Explain the why. Help them understand the reasoning behind recommendations."
    }
    tone_instruction = tone_guidance.get(tone, tone_guidance["encouraging"])

    # Format briefing for context
    context = f"""PATIENT PROFILE:
Name: {briefing.patient_name}

Active Goals:
{chr(10).join(f"- {g}" for g in briefing.active_goals) if briefing.active_goals else "- None specified"}

Hard Rules (NEVER suggest these):
{chr(10).join(f"- {r}" for r in briefing.hard_rules) if briefing.hard_rules else "- None"}

Food Preferences:
Likes: {', '.join(briefing.food_preferences.likes) if briefing.food_preferences.likes else 'Not specified'}
Dislikes: {', '.join(briefing.food_preferences.dislikes) if briefing.food_preferences.dislikes else 'Not specified'}
Cooking: {briefing.food_preferences.cooking_habits or 'Not specified'}
Patterns: {briefing.food_preferences.dietary_patterns or 'Not specified'}

Communication Style: {briefing.communication_style or 'Not specified'}

Recent Dietitian Topics:
{chr(10).join(f"- {item}" for item in briefing.recent_dietitian_items) if briefing.recent_dietitian_items else "- None"}

Key Health Context: {briefing.key_health_context or 'None'}
"""

    prompt = f"""You are a food coach responding to a patient via text message. Draft a personalized response.

{context}

PATIENT MESSAGE:
"{patient_message}"

TONE: {tone_instruction}

REQUIREMENTS:
1. Keep it 2-4 sentences (this is a text message)
2. Reference SPECIFIC goals and preferences from their profile
3. NEVER suggest foods that violate hard rules
4. Feel human, not robotic
5. Name actual foods/recipes/brands when suggesting alternatives
6. Be specific and actionable

Return a JSON object:
{{
  "draft": "your drafted response text",
  "context_used": ["list of profile elements you referenced, e.g. 'weight loss goal', 'gastroparesis restriction'"],
  "warnings": ["any safety concerns or conflicts with hard rules - empty if none"]
}}

Return ONLY valid JSON - no markdown fencing, no explanations."""

    try:
        client = get_anthropic_client()
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2048,
            messages=[{"role": "user", "content": prompt}]
        )

        response_text = message.content[0].text
        data = parse_json_response(response_text)

        return DraftResponse(
            draft=data.get("draft", ""),
            context_used=data.get("context_used", []),
            warnings=data.get("warnings", [])
        )

    except Exception as e:
        raise Exception(f"Failed to draft response: {e}")


async def generate_handoff(
    briefing: PatientBriefing,
    recent_interactions: List[Dict[str, str]]
) -> HandoffSummary:
    """
    Generate a handoff summary for the dietitian.

    Args:
        briefing: Full PatientBriefing for the patient
        recent_interactions: List of recent patient messages and coach responses

    Returns:
        HandoffSummary for dietitian
    """
    # Format interactions
    interactions_text = []
    for interaction in recent_interactions:
        interactions_text.append(f"Patient: {interaction.get('patient_message', '')}")
        interactions_text.append(f"Coach: {interaction.get('coach_response', '')}")
        interactions_text.append("")

    interactions_str = "\n".join(interactions_text) if interactions_text else "No recent interactions recorded."

    prompt = f"""You are summarizing recent patient interactions for a dietitian before their next appointment.

PATIENT: {briefing.patient_name}

CURRENT PROFILE:
Goals: {', '.join(briefing.active_goals) if briefing.active_goals else 'None'}
Hard Rules: {', '.join(briefing.hard_rules) if briefing.hard_rules else 'None'}
Health Context: {briefing.key_health_context or 'None'}

RECENT TEXT INTERACTIONS:
{interactions_str}

Generate a handoff summary as JSON:
{{
  "summary": "2-3 sentence overview of recent interactions and overall status",
  "foods_discussed": ["specific foods mentioned"],
  "patient_questions": ["questions that need dietitian input"],
  "adherence_notes": "brief notes on how well patient is following plan",
  "flags_for_dietitian": ["important items needing RD attention - medical concerns, struggles, conflicts"]
}}

Return ONLY valid JSON - no markdown fencing, no explanations."""

    try:
        client = get_anthropic_client()
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2048,
            messages=[{"role": "user", "content": prompt}]
        )

        response_text = message.content[0].text
        data = parse_json_response(response_text)

        return HandoffSummary(
            patient_id=briefing.patient_id,
            patient_name=briefing.patient_name,
            summary=data.get("summary", ""),
            foods_discussed=data.get("foods_discussed", []),
            patient_questions=data.get("patient_questions", []),
            adherence_notes=data.get("adherence_notes", ""),
            flags_for_dietitian=data.get("flags_for_dietitian", [])
        )

    except Exception as e:
        raise Exception(f"Failed to generate handoff: {e}")
