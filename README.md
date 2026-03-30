# PomPilot

> **PomPilot turns buried charting notes into actionable coaching context in 5 seconds — so food coaches respond faster, safer, and more personally.**

---

### Quick Demo (30 seconds)

1. Select "Newt Attrition"
2. Click "View Source Notes"
3. Paste: "I had a beef burger for lunch"
4. Click "Generate Intervention"
5. Observe safety flag (amber)

---

## The Problem
Food coaches interact with ~20 patients daily, but crucial context (goals, restrictions, dietitian notes) is buried in long Healthie charting transcripts. Without quick access to this data, coaches default to safe, generic responses or risk giving non-compliant advice. 

PomPilot solves this by instantly pulling raw transcripts from Healthie, extracting a structured clinical profile, and providing an AI-assisted workspace that generates draft responses grounded strictly in the patient's rules.

---

## The Solution
- **Instant Clinical Profile**: Pulls real-time chart notes from Healthie Staging API and extracts goals, dietary preferences, and coach guidelines.
- **Safety-First Restrictions ("Hard Rules")**: Isolates critical contraindications (e.g., gastroparesis → avoid beef) and injects them as constraints.
- **Intervention Hub (Human-in-the-loop)**: The coach pastes the patient's message, and PomPilot drafts a personalized intervention. 
- **Real-Time Safety Checks**: The UI actively scans generated drafts against the patient's `hard_rules`. If a restriction is mentioned in a non-warning context, it flags the draft with an amber **"Review Required"** badge.
- **Source Truth Visibility**: A "View Source Notes" toggle proves all extracted data is grounded in actual Healthie records. 
- **Pre-Appointment Summary**: Generates honest clinical flag reports for the Dietitian's next session based on the extracted profile.

This reduces the cognitive load on coaches from reading full transcripts to reviewing a structured, safe draft — enabling faster and more confident patient responses.

#### Care Coordination
The system automatically captures the latest coach-patient interaction and injects it into the pre-appointment Clinical Summary. This enables the dietitian to stay completely up-to-date on adherence, struggles, and behavioral signals without ever having to read through raw chat logs.

---

## Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS v4 + Lucide Icons
- **Backend**: FastAPI (Python) + HTTPX
- **Integrations**: 
  - Healthie Staging API (GraphQL)
  - OpenRouter API (Qwen 2.5/3.0 - Free tier)

---

## Setup Instructions

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory:
```bash
# Get this from Pom Health prompt or your OpenRouter account
OPENROUTER_API_KEY=your_openrouter_api_key_here
HEALTHIE_API_KEY=your_healthie_api_key_here
```
Note: For the purposes of this take-home, the staging API key was provided in the prompt.

### 2. Frontend (React)
Open a new terminal tab:
```bash
cd frontend
npm install
```

---

## Quick Start Commands
Run the application locally with these blocks:

```bash
# Terminal 1: Run backend
cd backend && uvicorn main:app --reload
```

```bash
# Terminal 2: Run frontend
cd frontend && npm run dev
```

---

## Notes & Assumptions
- **Safety**: This system is designed as decision support, not automation. The coach remains in the loop for all final responses.
- **In-Memory Caching**: The backend uses an in-memory dictionary to cache LLM extractions. For a live demo, select each patient once to "pre-warm" the cache for instant load times later.
- **OpenRouter Free Tier**: I used the OpenRouter Qwen model to ensure it runs out-of-the-box without requiring a paid Anthropic API key. Latency is ~10-15s on first load.
- **Honest Handoff**: The "Pre-Appointment Summary" creates an executive snapshot from the briefing context rather than hallucinating fake coaching interactions. 

---

## What I'd Build Next
1. **Conversation Threading**: Coaches live in ongoing chats, not one-shot drafts. I would persist context across threads.
2. **Response Analytics**: Telemetry on which drafts coaches send "as-is" vs heavily edit, to continuously refine the LLM prompts.
3. **Smart Triage**: Surface patients who need attention proactively based on message sentiment or time-since-last-touchpoint.
