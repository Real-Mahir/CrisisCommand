# Naming Conventions

Redis Stream:
- events

Backend API:
- POST /ingest/text
- POST /ingest/video
- POST /ingest/audio
- GET  /events/latest
- WS   /ws/events

Frontend:
- WebSocket listens on /ws/events
