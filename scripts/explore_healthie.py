#!/usr/bin/env python3
"""
Healthie API Discovery Script
Explores the Healthie staging API to understand available data structures
"""

import json
import requests
from typing import Any, Dict

# API Configuration
HEALTHIE_API_URL = "https://staging-api.gethealthie.com/graphql"
API_KEY = "gh_sbox_nLSkeEMInJFCa7OhdfJ07dG0WWd1PxG9DLCwAiarcvUPowjyoRjNZ4pxvu3eMRaz"
HEADERS = {
    "Authorization": f"Basic {API_KEY}",
    "AuthorizationSource": "API",
    "Content-Type": "application/json"
}

# Test patients
PATIENTS = {
    "Newt Attrition": "5317019",
    "John Doe": "5316696",
    "Blake Fast": "5317020"
}

def make_query(query: str, variables: Dict[str, Any] = None) -> Dict:
    """Execute a GraphQL query against Healthie API"""
    payload = {"query": query}
    if variables:
        payload["variables"] = variables

    response = requests.post(HEALTHIE_API_URL, json=payload, headers=HEADERS)
    response.raise_for_status()
    return response.json()

def explore_introspection():
    """Use GraphQL introspection to discover available types"""
    print("\n" + "="*80)
    print("INTROSPECTION: Discovering available types...")
    print("="*80)

    query = """
    query {
      __schema {
        types {
          name
          kind
        }
      }
    }
    """

    result = make_query(query)
    types = result.get("data", {}).get("__schema", {}).get("types", [])

    # Filter to relevant types (exclude built-ins)
    relevant_types = [
        t["name"] for t in types
        if not t["name"].startswith("__")
        and t["kind"] == "OBJECT"
        and any(keyword in t["name"].lower() for keyword in [
            "user", "patient", "appointment", "note", "chart", "form",
            "entry", "document", "answer", "conversation", "message"
        ])
    ]

    print(f"\nFound {len(relevant_types)} potentially relevant types:")
    for t in sorted(relevant_types):
        print(f"  - {t}")

    return relevant_types

def explore_patient_basic_info(patient_id: str, patient_name: str):
    """Fetch basic patient information"""
    print(f"\n{'='*80}")
    print(f"PATIENT BASIC INFO: {patient_name} (ID: {patient_id})")
    print("="*80)

    query = """
    query GetUser($id: ID!) {
      user(id: $id) {
        id
        first_name
        last_name
        email
        phone_number
      }
    }
    """

    result = make_query(query, {"id": patient_id})
    print(json.dumps(result, indent=2))
    return result

def explore_form_answer_groups(patient_id: str, patient_name: str):
    """Fetch formAnswerGroups - likely location of charting notes"""
    print(f"\n{'='*80}")
    print(f"FORM ANSWER GROUPS: {patient_name} (ID: {patient_id})")
    print("="*80)

    # Try without user_id filter first to see the structure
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

    result = make_query(query)

    if result.get("data", {}).get("formAnswerGroups"):
        groups = result["data"]["formAnswerGroups"]
        # Filter to this patient
        patient_groups = [g for g in groups if g.get("user", {}).get("id") == patient_id]
        print(f"\nFound {len(patient_groups)} form answer groups for this patient (out of {len(groups)} total)")
        for i, group in enumerate(patient_groups[:3], 1):  # Show first 3
            print(f"\n--- Group {i} ---")
            print(json.dumps(group, indent=2))
    else:
        print("\nNo formAnswerGroups found or query failed")
        print(json.dumps(result, indent=2))

    return result

def explore_appointments(patient_id: str, patient_name: str):
    """Fetch appointments"""
    print(f"\n{'='*80}")
    print(f"APPOINTMENTS: {patient_name} (ID: {patient_id})")
    print("="*80)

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
        other_party_id
        user {
          id
          first_name
          last_name
        }
        form_answer_group {
          id
          name
          form_answers {
            id
            label
            displayed_answer
          }
        }
      }
    }
    """

    result = make_query(query, {"user_id": patient_id})

    if result.get("data", {}).get("appointments"):
        appointments = result["data"]["appointments"]
        print(f"\nFound {len(appointments)} appointments")
        for i, appt in enumerate(appointments[:5], 1):  # Show first 5
            print(f"\n--- Appointment {i} ---")
            print(json.dumps(appt, indent=2))
    else:
        print("\nNo appointments found or query failed")
        print(json.dumps(result, indent=2))

    return result

def explore_notes(patient_id: str, patient_name: str):
    """Fetch notes directly on user"""
    print(f"\n{'='*80}")
    print(f"USER NOTES: {patient_name} (ID: {patient_id})")
    print("="*80)

    query = """
    query GetUserWithNotes($id: ID!) {
      user(id: $id) {
        id
        first_name
        last_name
        notes {
          id
          content
          created_at
        }
      }
    }
    """

    result = make_query(query, {"id": patient_id})
    print(json.dumps(result, indent=2))
    return result

def explore_entries(patient_id: str, patient_name: str):
    """Try to fetch entries"""
    print(f"\n{'='*80}")
    print(f"ENTRIES: {patient_name} (ID: {patient_id})")
    print("="*80)

    query = """
    query GetEntries($user_id: ID) {
      entries(user_id: $user_id) {
        id
        type
        created_at
        description
      }
    }
    """

    try:
        result = make_query(query, {"user_id": patient_id})
        print(json.dumps(result, indent=2))
        return result
    except Exception as e:
        print(f"Entries query failed: {e}")
        return None

def explore_conversations(patient_id: str, patient_name: str):
    """Try to fetch conversations/messages"""
    print(f"\n{'='*80}")
    print(f"CONVERSATIONS: {patient_name} (ID: {patient_id})")
    print("="*80)

    query = """
    query GetConversations($user_id: ID) {
      conversations(patient_id: $user_id) {
        id
        name
        updated_at
      }
    }
    """

    try:
        result = make_query(query, {"user_id": patient_id})
        print(json.dumps(result, indent=2))
        return result
    except Exception as e:
        print(f"Conversations query failed: {e}")
        return None

def main():
    """Run all exploratory queries"""
    print("="*80)
    print("HEALTHIE API EXPLORATION")
    print("="*80)

    # First, introspect the schema
    explore_introspection()

    # For each patient, explore different data endpoints
    for patient_name, patient_id in PATIENTS.items():
        explore_patient_basic_info(patient_id, patient_name)
        explore_form_answer_groups(patient_id, patient_name)
        explore_appointments(patient_id, patient_name)
        explore_notes(patient_id, patient_name)
        explore_entries(patient_id, patient_name)
        explore_conversations(patient_id, patient_name)

        print("\n" + "="*80)
        print(f"COMPLETED EXPLORATION FOR: {patient_name}")
        print("="*80)

    print("\n" + "="*80)
    print("EXPLORATION COMPLETE!")
    print("="*80)
    print("\nNext steps:")
    print("1. Review the output above")
    print("2. Identify where charting notes/transcripts are stored")
    print("3. Document findings in scripts/HEALTHIE_FINDINGS.md")

if __name__ == "__main__":
    main()
