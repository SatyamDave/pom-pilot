# Healthie API Findings

## Key Discovery: FormAnswerGroups contain the charting notes

### Data Structure

**Query that works:**
```graphql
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
```

**Important Notes:**
- `formAnswerGroups` does NOT accept a `user_id` parameter (causes type mismatch error)
- Must query all formAnswerGroups and filter client-side by `user.id`
- Each form answer group has multiple `form_answers`
- The charting notes are in `form_answers` where `label == "Dietitian Note"` or `label == "Heidi Note"`
- Content is HTML formatted in `displayed_answer` and `answer` fields
- Transcripts are in `label == "Heidi Note"` (contains full conversation)

### Sample Data Structure

```json
{
  "id": "1307434",
  "name": "Patient Appointment",
  "finished": true,
  "created_at": "2026-02-12 15:04:00 -0500",
  "user": {
    "id": "5317019",
    "first_name": "Newt",
    "last_name": "Attrition"
  },
  "custom_module_form": {
    "id": "2249946",
    "name": "Pom Charting - 2026"
  },
  "form_answers": [
    {
      "label": "Dietitian Note",
      "displayed_answer": "<HTML content with structured note>",
      "answer": "<same HTML>"
    },
    {
      "label": "Heidi Note",
      "displayed_answer": "<conversation transcript>",
      "answer": "<same content>"
    }
  ]
}
```

### Appointment Query

Appointments also link to formAnswerGroups via `form_answer_group` field:

```graphql
query GetAppointments($user_id: ID) {
  appointments(user_id: $user_id) {
    id
    date
    appointment_type { name }
    notes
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
```

## Patient Data Available

### Newt Attrition (5317019)
- **Found:** 4 form answer groups
- **Content:** Detailed dietitian notes with Assessment/Diagnosis/Intervention/Monitoring structure
- **Transcripts:** Full conversation transcripts in "Heidi Note" fields
- **Medical context:** Gastroparesis, MI 3 years ago, arthritis, pyloroplasty surgery
- **Goals:** Weight loss, improved health, considering bariatric surgery
- **Restrictions:** Beef digestion difficulties
- **Preferences:** Weight Watchers worked in past, junk food issues, poor scale relationship
- **Communication style:** Anxious around holidays, needs accountability

### John Doe (5316696)
- **Found:** Form answer groups exist (saw in total count)
- Similar structure expected

### Blake Fast (5317020)
- **Found:** Form answer groups exist (saw in total count)
- Similar structure expected

## Implementation Strategy

1. **Fetch all formAnswerGroups** (no filtering by user_id in query)
2. **Filter client-side** by matching `user.id` to target patient
3. **Extract relevant form_answers**:
   - "Dietitian Note" - structured clinical notes
   - "Heidi Note" - conversation transcripts
4. **Strip HTML** from `displayed_answer` field to get plain text
5. **Send to Claude** for structured extraction

## Gotchas

- ❌ `formAnswerGroups(user_id: $user_id)` causes type mismatch error
- ❌ `notes` field doesn't exist on `User` type
- ❌ `charting_note` field doesn't exist on `Appointment` type
- ✅ Use `formAnswerGroups` root query without filters
- ✅ Appointments link to form answer groups via `form_answer_group` field
- ⚠️ HTML content needs to be stripped/converted to plain text
- ⚠️ Multiple form answer groups per patient - need to aggregate all notes

## API Configuration

- **URL:** `https://staging-api.gethealthie.com/graphql`
- **Headers:**
  - `Authorization: Basic gh_sbox_nLSkeEMInJFCa7OhdfJ07dG0WWd1PxG9DLCwAiarcvUPowjyoRjNZ4pxvu3eMRaz`
  - `AuthorizationSource: API`
  - `Content-Type: application/json`
