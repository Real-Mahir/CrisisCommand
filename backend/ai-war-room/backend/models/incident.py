from pydantic import BaseModel
from typing import List
from datetime import datetime

class Incident(BaseModel):
    incident_id: str
    type: str
    severity: str
    status: str
    location: str
    summary: str
    sources: List[str]
    confidence: float
    last_updated: datetime
    verified: bool
    verification_reason: List[str]
