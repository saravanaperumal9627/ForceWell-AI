# FORCEWELL AI – Intelligent Personnel Wellbeing and Welfare Support Platform

A compassionate, human-centered digital wellbeing platform built with React, TypeScript, Tailwind CSS, Recharts, Python FastAPI, PostgreSQL, Pandas, and Scikit-learn (plus Firebase Auth & Firestore for live cloud previews).

## Ethical & Privacy Design Commitments
- **Confidential by Design**: Personal self-assessments and wellbeing journals are owner-isolated (`user_id == current_user`) and cannot be read by administrators or supervisors.
- **Minimum Group Threshold (`k >= 5`)**: Cohort analytics suppress any unit with fewer than five participants.
- **Advisory AI Only**: Explainable ML outputs highlight aggregate workload and recovery patterns for organizational welfare planning—never medical diagnoses, individual profiling, employee rankings, or disciplinary actions.

## Project Structure
```text
├── src/                  # React + TypeScript + Tailwind + Recharts frontend
├── backend/              # Python FastAPI + JWT + Pandas + Scikit-learn API
├── database/             # PostgreSQL schema.sql (7 tables) & synthetic seed.sql
├── docs/                 # ARCHITECTURE.md & API.md
├── firestore.rules       # Hardened Firestore security rules
├── firebase-blueprint.json
└── .vscode/launch.json   # Local VS Code debug configurations
```

## Running Locally in VS Code

### 1. Frontend (React + Vite)
```bash
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:3000`.

### 2. PostgreSQL Database
```bash
createdb forcewell_ai
psql -d forcewell_ai -f database/schema.sql
psql -d forcewell_ai -f database/seed.sql
```

### 3. Python FastAPI + ML Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Interactive Swagger docs are available at `http://localhost:8000/docs`.
