# AI Crisis War Room – Fire Accident Decision Support System

Rule-based, explainable incident aggregation and decision support for fire incidents. Backend runs in Docker (FastAPI + Redis Streams). UI is served separately via a static HTTP server.

## Quick Start (Demo)

1) Start backend + Redis:
```
docker compose up -d --build
```

2) Start UI:
```
cd web
python -m http.server 5500
```

3) Open the UI:
```
http://127.0.0.1:5500
```

## Demo Seed (Optional)

Push a small set of realistic events to create a fire incident + insights:
```
python scripts/seed_demo.py
```

This is safe and optional. It uses the existing `/ingest/text` endpoint so it does not bypass backend logic.

## Endpoints (stable)

- `GET /events/latest`
- `GET /api/incidents/live`
- `GET /api/insights/live`

## Notes

- CORS is configured to allow `http://127.0.0.1:5500` and `http://localhost:5500`.
- Backend port: `8000`
- Redis port: `6379`
