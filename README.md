# PomPilot

> **PomPilot turns buried charting notes into actionable coaching context in 5 seconds — so food coaches respond faster, safer, and more personally.**

---

## 🎯 The Problem
Food coaches interact with ~20 patients daily, but crucial context (goals, restrictions, dietitian notes) is buried in long Healthie charting transcripts. Without quick access to this data, coaches default to safe, generic responses or risk giving non-compliant advice. 

PomPilot solves this by instantly pulling raw transcripts from Healthie, extracting a structured clinical profile, and providing an AI-assisted workspace that generates draft responses grounded strictly in the patient's rules.

---

## 🚀 The Solution
- **Instant Clinical Profile**: Pulls real-time chart notes from Healthie Staging API and extracts goals, dietary preferences, and coach guidelines.
- **Safety-First Restrictions ("Hard Rules")**: Isolates critical contraindications (e.g., gastroparesis → avoid beef) and injects them as constraints.
- **Intervention Hub (Human-in-the-loop)**: The coach pastes the patient's message, and PomPilot drafts a personalized intervention. 
- **Real-Time Safety Checks**: The UI actively scans generated drafts against the patient's `hard_rules`. If a restriction is mentioned in a non-warning context, it flags the draft with an amber **"Review Required"** badge.
- **Source Truth Visibility**: A "View Source Notes" toggle proves all extracted data is grounded in actual Healthie records. 
- **Pre-Appointment Summary**: Generates honest clinical flag reports for the Dietitian's next session based on the extracted profile.

---

## 🧪 Demo Flow (How to Test)
1. **Select Patient**: Click **Newt Attrition** in the left sidebar.
2. **View Profile**: See the structured context. Notice the "Hard Rules" (Gastroparesis constraints).
3. **Verify Source**: Click the **Eye Icon** (👁) in the Clinical Profile header to see the raw Healthie notes. 
4. **Generate Draft**: In the Intervention Hub, paste: `"I had a big beef burger for lunch and feeling pretty good."` and click **Generate Intervention**.
5. **Safety Check**: Watch the safety badge flip to **amber ("Review Required")** because the system detected restricted items (beef).
6. **Switch Views**: Use the top-right toggle to swap between Coach Focus, Clinical Focus, and Unified views.

---

## 🛠 Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS v4 + Lucide Icons
- **Backend**: FastAPI (Python) + HTTPX
- **Integrations**: 
  - Healthie Staging API (GraphQL)
  - OpenRouter API (Qwen 2.5/3.0 - Free tier)

---

## ⚙️ Setup Instructions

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
HEALTHIE_API_KEY=gh_sbox_nLSkeEMInJFCa7OhdfJ07dG0WWd1PxG9DLCwAiarcvUPowjyoRjNZ4pxvu3eMRaz
```

Start the backend:
```bash
uvicorn main:app --reload
```

### 2. Frontend (React)
Open a new terminal tab:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 💡 Notes & Assumptions
- **In-Memory Caching**: The backend uses an in-memory dictionary to cache LLM extractions. For a live demo, select each patient once to "pre-warm" the cache for instant load times later.
- **OpenRouter Free Tier**: I used the OpenRouter Qwen model to ensure it runs out-of-the-box without requiring a paid Anthropic API key. Latency is ~10-15s on first load.
- **Honest Handoff**: The "Pre-Appointment Summary" creates an executive snapshot from the briefing context rather than hallucinating fake coaching interactions. 

---

## 🔮 What I'd Build Next
1. **Conversation Threading**: Coaches live in ongoing chats, not one-shot drafts. I would persist context across threads.
2. **Response Analytics**: Telemetry on which drafts coaches send "as-is" vs heavily edit, to continuously refine the LLM prompts.
3. **Smart Triage**: Surface patients who need attention proactively based on message sentiment or time-since-last-touchpoint.
