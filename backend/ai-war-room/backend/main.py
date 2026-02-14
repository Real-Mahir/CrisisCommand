import os
import json
import time
import asyncio
from typing import List, Dict, Any, Optional

from pydantic import BaseModel, Field
import redis

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from services.incident_aggregator import aggregate_events_to_incidents
from services.insights_agent import generate_insights_from_incidents
from services.audio_transcriber import transcribe_audio_file

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))
REDIS_STREAM = os.getenv("REDIS_STREAM", "fire_events")

r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)

app = FastAPI(title="AI Crisis War Room - Phase 1 Backbone")

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class IngestTextRequest(BaseModel):
    message: str = Field(..., description="Operator/field text report")
    location: str = Field("UNKNOWN", description="Zone/camera area or lat,lng")
    reporter: str = Field("operator", description="who sent this")
    severity: int = Field(2, ge=1, le=5, description="1-5 rough severity")
    verified: bool = Field(False, description="Whether an operator verified this report")
    incident_type: Optional[str] = Field(None, description="Optional hint for incident type")

def now_ms() -> int:
    return int(time.time() * 1000)

def publish_event(event: Dict[str, Any]) -> str:
    payload = json.dumps(event, ensure_ascii=False)
    msg_id = r.xadd(REDIS_STREAM, {"json": payload}, maxlen=2000, approximate=True)
    return msg_id

def read_latest_events(count: int = 20) -> List[Dict[str, Any]]:
    rows = r.xrevrange(REDIS_STREAM, max="+", min="-", count=count)
    out = []
    for msg_id, fields in rows:
        try:
            out.append({"id": msg_id, **json.loads(fields["json"])})
        except Exception:
            # Normalize raw stream fields into expected event shape.
            location = fields.get("location") or fields.get("zone") or "UNKNOWN"
            message = fields.get("message") or ""
            out.append({
                "id": msg_id,
                "event_type": fields.get("event_type") or "stream_event",
                "source": fields.get("source") or "unknown",
                "timestamp_ms": int(fields.get("timestamp_ms") or 0),
                "location": location,
                "reporter": fields.get("reporter") or "unknown",
                "severity": int(fields.get("severity") or 0),
                "message": message,
                "confidence": float(fields.get("confidence") or 0.0),
                "raw": fields,
            })
    out.reverse()
    return out

@app.get("/health")
def health():
    return {"status": "ok", "redis": f"{REDIS_HOST}:{REDIS_PORT}", "stream": REDIS_STREAM}

@app.post("/ingest/text")
def ingest_text(req: IngestTextRequest):
    event = {
        "event_type": "text_report",
        "source": "text",
        "timestamp_ms": now_ms(),
        "location": req.location,
        "reporter": req.reporter,
        "severity": req.severity,
        "message": req.message,
        "incident_type": req.incident_type,
        "verified": req.verified,
        "confidence": 1.0
    }
    msg_id = publish_event(event)
    return {"ok": True, "id": msg_id, "event": event}

def _save_upload(upload: UploadFile, subdir: str) -> str:
    ts = now_ms()
    safe_name = (upload.filename or "upload").replace(" ", "_")
    target_dir = os.path.join(UPLOAD_DIR, subdir)
    os.makedirs(target_dir, exist_ok=True)
    path = os.path.join(target_dir, f"{ts}_{safe_name}")
    with open(path, "wb") as f:
        f.write(upload.file.read())
    return path

@app.post("/ingest/audio")
def ingest_audio(
    file: UploadFile = File(...),
    location: str = Form("UNKNOWN"),
    reporter: str = Form("citizen"),
    severity: int = Form(2),
    language: str = Form("en-IN"),
    incident_type: Optional[str] = Form(None),
    verified: str = Form("false"),
):
    if not file:
        raise HTTPException(status_code=400, detail="Audio file missing")

    audio_path = _save_upload(file, "audio")
    transcript = ""
    chunks = 0
    try:
        transcript, chunks = transcribe_audio_file(audio_path, language=language)
    except Exception as exc:
        transcript = ""
        chunks = 0
        raise HTTPException(status_code=500, detail=f"Transcription failed: {exc}")

    event = {
        "event_type": "audio_report",
        "source": "audio",
        "timestamp_ms": now_ms(),
        "location": location,
        "reporter": reporter,
        "severity": int(severity),
        "message": transcript or "Audio report received",
        "transcript": transcript,
        "audio_path": audio_path,
        "chunks_processed": chunks,
        "incident_type": incident_type,
        "verified": str(verified).lower() == "true",
        "confidence": 0.9 if transcript else 0.6,
    }
    msg_id = publish_event(event)
    return {"ok": True, "id": msg_id, "event": event}

@app.post("/ingest/video")
def ingest_video(
    file: UploadFile = File(...),
    description: str = Form(""),
    location: str = Form("UNKNOWN"),
    reporter: str = Form("citizen"),
    severity: int = Form(2),
    incident_type: Optional[str] = Form(None),
    verified: str = Form("false"),
):
    if not file:
        raise HTTPException(status_code=400, detail="Video file missing")

    video_path = _save_upload(file, "video")
    message = description.strip() or "Video report received"
    event = {
        "event_type": "video_report",
        "source": "video",
        "timestamp_ms": now_ms(),
        "location": location,
        "reporter": reporter,
        "severity": int(severity),
        "message": message,
        "video_path": video_path,
        "incident_type": incident_type,
        "verified": str(verified).lower() == "true",
        "confidence": 0.8,
    }
    msg_id = publish_event(event)
    return {"ok": True, "id": msg_id, "event": event}

@app.get("/events/latest")
def events_latest(count: int = 20):
    return {"events": read_latest_events(count=count)}

@app.get("/api/incidents/live")
def get_live_incidents(verified_only: bool = True):
    # reuse your existing event fetch logic
    events = read_latest_events()

    incidents = aggregate_events_to_incidents(events)
    if verified_only:
        incidents = [i for i in incidents if i.get("verified")]

    return {
        "incidents": incidents,
        "count": len(incidents)
    }

@app.get("/api/insights/live")
def get_live_insights(verified_only: bool = True):
    # 1) reuse the same incident generation used by /api/incidents/live
    events = read_latest_events()
    incidents = aggregate_events_to_incidents(events)
    if verified_only:
        incidents = [i for i in incidents if i.get("verified")]

    # 2) generate insights from incidents
    insights = generate_insights_from_incidents(incidents)

    return {
        "insights": insights,
        "count": len(insights)
    }

class ConnectionManager:
    def __init__(self):
        self.active: List[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast_json(self, data: Dict[str, Any]):
        dead = []
        for ws in self.active:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)

manager = ConnectionManager()

@app.websocket("/ws/events")
async def ws_events(ws: WebSocket):
    await manager.connect(ws)

    # initial snapshot
    try:
        snapshot = await asyncio.to_thread(read_latest_events, 30)
        await ws.send_text(json.dumps({"type": "snapshot", "events": snapshot}))
    except Exception:
        pass

    last_id = "$"  # new messages only
    try:
        while True:
            resp = await asyncio.to_thread(
                r.xread, {REDIS_STREAM: last_id}, block=5000, count=50
            )
            if not resp:
                continue

            for _, messages in resp:
                for msg_id, fields in messages:
                    last_id = msg_id
                    try:
                        event = json.loads(fields["json"])
                    except Exception:
                        event = {"raw": fields}

                    await manager.broadcast_json({
                        "type": "event",
                        "id": msg_id,
                        "event": event
                    })
    except WebSocketDisconnect:
        manager.disconnect(ws)
    except Exception:
        manager.disconnect(ws)
