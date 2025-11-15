# **Sentiment Aura**

A lightweight AI demo that listens to your voice, converts it into text using **Deepgram**, analyzes the text with a **FastAPI + OpenAI backend**, and visualizes your emotional tone as a **live animated aura** using p5.js.

This README explains:
- Project purpose  
- Prerequisites  
- Environment setup  
- How to run backend  
- How to run frontend  
- How the system works  


## Prerequisites

Before running the project locally, you must have:

### Backend Requirements
- Python **3.9+**
- `pip`
- OpenAI API key

### Frontend Requirements
- Node.js **16+**
- npm or yarn
- Deepgram API key

### External Accounts Needed
- Deepgram Account → real-time speech-to-text  
- OpenAI Account → sentiment + keyword analysis  


## Environment Variables

### **Backend `.env`**

Create this file inside the `backend/` folder:

```
OPENAI_API_KEY=sk-your-key
OPENAI_MODEL=gpt-4o-mini
OPENAI_TEMPERATURE=0.3
CORS_ORIGIN=http://localhost:5173
```

### Frontend `.env.local`

Create this file inside the `frontend/` folder:

```
VITE_DEEPGRAM_API_KEY=dg-your-deepgram-key
VITE_BACKEND_URL=http://localhost:8080
```

> **Note:** Vite exposes only variables prefixed with `VITE_`.


## Running the Backend (FastAPI + OpenAI)

1. Open terminal and go to the backend folder:

```bash
cd backend
```

2. Install Python dependencies:

```bash
pip install -r requirements.txt
```

3. Start the server:

```bash
uvicorn server:app --reload --port 8080
```

Backend is now running at:

```
http://localhost:8080
```

This backend receives text from the frontend → asks OpenAI for sentiment → returns JSON.


## Running the Frontend (React + Vite)

1. Open terminal and go to the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start Vite dev server:

```bash
npm run dev
```

Frontend is now running at:

```
http://localhost:5173
```

This UI connects to Deepgram for real-time speech-to-text and displays the animated aura.

## How the System Works (Simple Explanation)

### 1. Start Recording
You click **Start** in the UI → browser microphone is activated.

### 2. Audio Streaming to Deepgram
The frontend:
- Captures audio with `MediaRecorder`
- Sends small audio chunks through a WebSocket
- Deepgram converts your voice into text in real time

### 3. Transcripts Update the UI
- Partial text → shown instantly  
- Finalized text → sent to the backend  

### 4. Backend Analyzes the Text
The backend:
- Receives the text
- Calls OpenAI (`gpt-4o-mini`)
- Extracts:
  - `sentiment` (0 to 1)
  - `keywords` (summary topics)

### 5. Frontend Updates the Aura
These values update UI components:
- `<TranscriptDisplay />` → shows text
- `<KeywordsDisplay />` → shows keywords
- `<AuraCanvas />` → animates colors + motion

You *see* your emotional tone as animated graphics.

## Summary

To run locally:

```bash
# backend
cd backend
pip install -r requirements.txt
uvicorn server:app --reload --port 8080

# frontend
cd frontend
npm install
npm run dev
```

Then open:

```
http://localhost:5173
```

Speak into your mic → watch the aura respond.
