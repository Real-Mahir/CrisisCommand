# CrisisCommand

CrisisCommand is a full-stack crisis monitoring and decision-support project for fire-response scenarios.
It combines:

- A FastAPI backend that ingests incident reports (text, audio, video)
- Redis Streams for near real-time event flow
- Incident aggregation and insights generation
- A Next.js dashboard for live operations visibility

## Project Structure

```text
CrisisCommand/
|- backend/
|  |- ai-war-room/
|     |- backend/              # FastAPI service
|     |- docs/                 # API contract docs
|     |- scripts/              # seed/smoke scripts
|     |- web/                  # simple static UI
|     |- docker-compose.yml
|- frontend/                   # Next.js 16 dashboard
|- .gitignore
|- README.md
```

## Tech Stack

- Backend: FastAPI, Uvicorn, Redis, Pydantic
- Frontend: Next.js 16, React 19, TypeScript, Tailwind
- Runtime: Docker (for backend + Redis), Node.js (for frontend)

## Prerequisites

- Docker Desktop
- Node.js 20+
- npm
- Python 3.10+ (optional, for demo seed script)

## Quick Start

If you are starting fresh:

```bash
git clone https://github.com/pranayreddy-08/CrisisCommand.git
cd CrisisCommand
```

### 1. Start backend and Redis

```powershell
cd backend/ai-war-room
docker compose up -d --build
```

Health check:

```powershell
curl http://localhost:8000/health
```

### 2. Start frontend dashboard

```powershell
cd frontend
npm install
Set-Content .env.local "NEXT_PUBLIC_BACKEND_URL=http://localhost:8000"
npm run dev
```

Open:

- Frontend: `http://localhost:3000`
- Backend API docs: `http://localhost:8000/docs`

## Optional Demo Data

After backend is running, seed sample incident events:

```powershell
cd backend/ai-war-room
python scripts/seed_demo.py
```

## Core API Endpoints

- `GET /health` - service and Redis status
- `POST /ingest/text` - ingest text report
- `POST /ingest/audio` - ingest audio report and transcript
- `POST /ingest/video` - ingest video report metadata
- `GET /events/latest` - latest raw events
- `GET /api/incidents/live` - aggregated incidents
- `GET /api/insights/live` - generated insights
- `WS /ws/events` - real-time event stream

## Environment Variables

Frontend (`frontend/.env.local`):

- `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000`

Backend (via `docker-compose.yml`):

- `REDIS_HOST=redis`
- `REDIS_PORT=6379`
- `REDIS_STREAM=fire_events`

## Troubleshooting

- If frontend shows backend errors, verify backend is up at `http://localhost:8000/health`.
- If CORS errors appear, use `http://localhost:3000` and `http://localhost:8000` exactly.
- If Docker fails to start services, run `docker compose down` and retry `docker compose up -d --build`.

## Additional Notes

- Backend-specific docs are available at `backend/ai-war-room/README.md`.
- The static legacy UI can be run from `backend/ai-war-room/web` with `python -m http.server 5500`.
