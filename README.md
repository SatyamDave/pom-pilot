# 🍅 PomPilot — Food Coach Command Center

## What is this?
PomPilot helps Pom Health food coaches respond to patients faster and with better
personalization. It pulls charting notes from Healthie, extracts structured patient
profiles using AI, and drafts personalized responses — turning a 15-minute research
task into a 10-second interaction.

## The Problem
Food coaches text ~20 patients/day. Each interaction requires context from dietitian
session notes — multi-page documents from appointments the coach wasn't in. Without
fast access to this context, coaches give generic responses instead of personalized,
actionable advice.

## The Solution
A single-screen command center with three components:
1. **Patient Briefing Card** — AI-extracted profile (goals, restrictions, preferences,
   communication style) from all charting notes
2. **Response Workspace** — Draft personalized replies with tone control, powered by
   the patient's full profile
3. **Dietitian Handoff** — Auto-generated summary for the dietitian before their next
   appointment

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- Anthropic API key

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
export ANTHROPIC_API_KEY=your_key_here
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Architecture
- **Backend**: Python/FastAPI — Healthie GraphQL client + Claude API integration
- **Frontend**: React/Vite/Tailwind — single-page command center
- **AI**: Claude `claude-3-5-sonnet-20240620` (or latest) for structured extraction + response drafting
- **Data**: Healthie staging API (charting notes as primary source)

## Key Design Decisions
1. **Structured extraction over RAG** — For a bounded set of notes per patient,
   full extraction into a structured profile is more reliable than retrieval-based
   approaches. The coach sees exactly what was extracted.
2. **Human-in-the-loop** — Coach always reviews and can edit drafts before sending.
   Patient safety requires human judgment, especially for dietary restrictions.
3. **Single screen** — Food coaches are mid-workflow when they use this. No navigation,
   no clicking around. Everything visible at once.
4. **Cached briefings** — Profile extraction is expensive. Cache in memory and only
   re-extract when coach explicitly refreshes.

## Assumptions
- Charting notes contain sufficient context for dietary coaching (verified with staging data)
- Food coaches primarily need goals, restrictions, and preferences — not full medical history
- Text message responses should be 2-4 sentences, specific, and actionable
- Communication style can be inferred from clinical notes

## HIPAA Considerations (Production)
- BAA required with Anthropic before sending PHI
- API keys in environment variables, not source code
- Encryption at rest and in transit
- Audit logging for PHI access
- Role-based access control
- No PHI in client-side storage
- Consider on-premise LLM deployment

## What I'd Build Next
1. Spruce integration for real-time patient messages
2. Streaming response generation
3. Coach edit feedback loop to improve drafts
4. Multi-patient message queue with urgency ranking
5. Food photo analysis via vision API
6. USDA nutrition database cross-referencing
