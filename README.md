# 🧭 ClearPath
**AI-powered college navigation for first-generation students**

ClearPath is a conversational guide that helps first-gen students navigate the entire college access journey — FAFSA, scholarships, Common App, deadlines, and more — in plain language, personalized to where they are right now.

Built for BU Hacks.

---

## Demo Scenario

> *"Meet Destiny. She's a junior in Roxbury, first in her family to apply to college, doesn't know what FAFSA is."*

Type that into ClearPath. It responds with a warm, jargon-free explanation, asks follow-up questions, and populates her personalized roadmap.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite + CSS Modules |
| Backend | Express (local) / Vercel Serverless (deploy) |
| AI | OpenAI GPT-3.5 Turbo |
| RAG | Keyword-based retrieval over curated knowledge base |
| Deploy | Vercel |

---

## Run Locally

### 1. Clone & install
```bash
git clone <your-repo-url>
cd clearpath
npm install
```

### 2. Set up your API key
```bash
cp .env.example .env
# Edit .env and paste your OpenAI API key
```

Get a free key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### 3. Start
```bash
npm run dev
```

Opens at **http://localhost:5173** — the Express API runs on **:3001** in parallel.

---

## Deploy to Vercel (60 seconds)

```bash
npm install -g vercel
vercel
```

Set `OPENAI_API_KEY` as an environment variable in the Vercel dashboard under **Settings → Environment Variables**.

That's it. Vercel handles the serverless API functions automatically from the `/api` folder.

---

## How the RAG Works

No vector database needed. The knowledge base lives in `server/knowledge.js` — 13 curated documents covering:
- FAFSA basics + MA deadlines
- Common App guide
- MA scholarships (MASSGrant, QuestBridge, Posse, etc.)
- BU TISP program
- Financial aid types
- Grade-by-grade timelines (9th–12th)
- CSS Profile
- SAT/ACT prep
- First-gen resources in Boston/Roxbury

On each message, a keyword-matching function selects the top 4 relevant docs and injects them into the system prompt. Fast, free, explainable.

---

## Project Structure

```
clearpath/
├── api/                  # Vercel serverless functions
│   ├── chat.js
│   └── roadmap/init.js
├── server/               # Local Express server
│   ├── index.js
│   └── knowledge.js      # RAG knowledge base
├── src/
│   ├── components/
│   │   ├── Onboarding.jsx      # 3-step intake wizard
│   │   ├── ChatLayout.jsx      # Main shell
│   │   ├── ChatWindow.jsx      # Message thread + input
│   │   ├── Message.jsx         # Markdown renderer
│   │   └── Roadmap.jsx         # Live checklist sidebar
│   ├── data/
│   │   └── defaultRoadmap.js   # Grade-based task templates
│   └── App.jsx
├── vercel.json
└── .env.example
```
