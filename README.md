# VenturePilot AI 🚀

> **Autonomous AI Startup CEO & Multi-Agent Workforce Platform**  
> *Powered by Google Gemini 3.6 Flash*

[![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini%203.6%20Flash-4285F4?logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js 16](https://img.shields.io/badge/Frontend-Next.js%2016-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🌟 Overview

**VenturePilot AI** is an autonomous operating system for small businesses and startups. Instead of acting as a simple Q&A chatbot, VenturePilot **operates** business workflows:

1. **Strategic Goal Interpretation:** Give it a high-level, measurable business goal (*e.g., "Acquire 20 qualified gym members this month"*).
2. **AI CEO Plan Generation:** Powered by **Google Gemini 3.6 Flash**, the AI CEO analyzes the goal, calculates risk metrics, and builds an actionable execution strategy.
3. **Multi-Agent Orchestration:** Decomposes strategies into structured tasks for specialized AI agents (Research, Lead Generation, Marketing, Analytics, Operations).
4. **Human-in-the-Loop Governance:** Escalates sensitive, high-impact decisions to human managers via an interactive Approval workflow.
5. **Continuous Loop & Analytics:** Logs execution events in real time, measures performance against target metrics, and dynamically adapts next actions.

---

## 🧠 Core Architecture & AI Engine

```
                       ┌─────────────────────────┐
                       │   User Goal Input       │
                       └───────────┬─────────────┘
                                   │
                                   ▼
                       ┌─────────────────────────┐
                       │   AI CEO Strategy Loop  │
                       │ (Google Gemini 3.6)     │
                       └───────────┬─────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐
│  Research Agent  │      │  Marketing Agent │      │ Operations Agent │
└────────┬─────────┘      └────────┬─────────┘      └────────┬─────────┘
         │                         │                         │
         └─────────────────────────┼─────────────────────────┘
                                   │
                                   ▼
                       ┌─────────────────────────┐
                       │ Human Approval Gate     │
                       │ & Audit Logging         │
                       └─────────────────────────┘
```

- **Primary Provider:** `Google Gemini 3.6 Flash` (`google-genai` SDK v2.14)
- **Multi-Provider Fallback Hierarchy:** `Gemini` ➔ `Groq` ➔ `DeepSeek` ➔ `Deterministic Fallback`
- **Structured Schema Validation:** Strict Pydantic JSON validation ensuring reliable, typed outputs across all agent decisions.

---

## ✨ Features

- 🎯 **Command Center:** Real-time strategic dashboards with interactive 3D workforce state visualizations.
- 📋 **Goal Decomposition:** Automatic breakdown of ambitious business targets into phased, prioritized tasks.
- 🔐 **Human-in-the-Loop Governance:** Granular approval workflow requiring explicit sign-off before executing critical actions.
- 📊 **Executive Analytics:** Automated metric tracking (conversion rate, target vs. actual growth) with AI-generated key takeaways.
- 📜 **Audit Log & Traceability:** Immutable audit event logging for full operational transparency.

---

## 🛠️ Tech Stack

| Domain | Technologies |
| :--- | :--- |
| **Primary AI Engine** | **Google Gemini 3.6 Flash** (`google-genai` SDK) |
| **Backend API** | Python 3.12, FastAPI, SQLAlchemy 2 (Async), Alembic, Pytest |
| **Frontend UI** | Next.js 16 (Turbopack), React 19, TypeScript, Tailwind CSS, Framer Motion |
| **Visualizations** | Recharts, Three.js (`@react-three/fiber`, `@react-three/drei`), Lucide Icons |
| **Database & Cache** | SQLite / PostgreSQL (Async SQLAlchemy + Alembic), Redis |

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- **Node.js:** `v20+` or `v22+`
- **Python:** `3.12+`
- **Gemini API Key:** Get your key from [Google AI Studio](https://aistudio.google.com/)

---

### 1. Clone the Repository

```bash
git clone https://github.com/rshamith777-cpu/venturepilot-ai.git
cd venturepilot-ai
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Set GEMINI_API_KEY in backend/.env
# AI_PROVIDER=gemini
# GEMINI_MODEL=gemini-3.6-flash

# Run backend development server
uvicorn app.main:app --reload --port 8000
```
- **Backend API:** `http://localhost:8000`
- **Swagger Documentation:** `http://localhost:8000/docs`

---

### 3. Frontend Setup

Open a second terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Run frontend development server
npm run dev
```
- **Frontend Application:** `http://localhost:3000`

---

## 🧪 Verification & Testing

Run full backend test suite & end-to-end verification script:

```bash
cd backend
python tests/test_ai_providers.py
python app/verify_e2e.py
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
