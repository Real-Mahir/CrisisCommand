from collections import defaultdict
from datetime import datetime

KEYWORDS = {
    "fire": ["fire", "smoke", "burning", "flames", "explosion"],
    "collision": ["collision", "crash", "accident", "pileup", "vehicle"],
    "crowd": ["crowd", "congestion", "stampede", "panic", "overcrowd", "crush"],
    "flood": ["flood", "inundation", "overflow", "waterlogging", "flash flood"],
    "earthquake": ["earthquake", "tremor", "aftershock", "seismic"],
    "gas_leak": ["gas leak", "leak", "toxic", "hazmat", "chemical"],
}

KEYWORDS_TRAPPED = ["trapped", "stuck", "pinned"]
KEYWORDS_BLOCKED = ["blocked", "road blocked", "access blocked", "debris"]

BASE_SEVERITY = {
    "fire": "MEDIUM",
    "collision": "MEDIUM",
    "crowd": "MEDIUM",
    "flood": "MEDIUM",
    "earthquake": "HIGH",
    "gas_leak": "MEDIUM",
    "incident": "LOW",
}

SEVERITY_ORDER = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]


def _severity_max(a: str, b: str) -> str:
    try:
        return a if SEVERITY_ORDER.index(a) >= SEVERITY_ORDER.index(b) else b
    except ValueError:
        return a


def _pick_incident_type(messages: str) -> str:
    best_type = "incident"
    best_hits = 0
    for inc_type, keys in KEYWORDS.items():
        hits = sum(1 for k in keys if k in messages)
        if hits > best_hits:
            best_hits = hits
            best_type = inc_type
    return best_type


def aggregate_events_to_incidents(events: list):
    incidents = []
    grouped = defaultdict(list)

    # 1. Group events by location
    for e in events:
        location = e.get("location") or "UNKNOWN"
        grouped[location].append(e)

    # 2. Analyze each location
    for location, evts in grouped.items():
        messages = " ".join((e.get("message") or "").lower() for e in evts)
        hinted_type = next((e.get("incident_type") for e in evts if e.get("incident_type")), None)

        incident_type = (hinted_type or _pick_incident_type(messages))
        severity = BASE_SEVERITY.get(incident_type, "LOW")
        confidence = 0.6
        sources = sorted({e.get("source", "unknown") for e in evts})

        # Escalation logic
        if incident_type == "fire" and "explosion" in messages:
            severity = _severity_max(severity, "HIGH")
        if incident_type == "collision" and any(k in messages for k in ["pileup", "multi-vehicle"]):
            severity = _severity_max(severity, "HIGH")
        if incident_type == "crowd" and any(k in messages for k in ["stampede", "panic", "crush"]):
            severity = _severity_max(severity, "HIGH")
        if incident_type == "flood" and any(k in messages for k in ["flash flood", "inundation", "overflow"]):
            severity = _severity_max(severity, "HIGH")
        if incident_type == "earthquake" and any(k in messages for k in ["major", "collapse"]):
            severity = _severity_max(severity, "CRITICAL")
        if incident_type == "gas_leak" and any(k in messages for k in ["toxic", "explosion", "chemical"]):
            severity = _severity_max(severity, "HIGH")

        if any(k in messages for k in KEYWORDS_TRAPPED):
            severity = _severity_max(severity, "HIGH")
            confidence = max(confidence, 0.85)

        # Confidence based on sources and keyword matches
        keyword_hits = sum(1 for keys in KEYWORDS.values() for k in keys if k in messages)
        if keyword_hits:
            confidence = max(confidence, 0.75)
        if len(sources) >= 2:
            confidence = max(confidence, 0.85)

        summary_parts = []
        if incident_type == "fire":
            summary_parts.append("Fire/smoke reported")
        if incident_type == "collision":
            summary_parts.append("Vehicle collision reported")
        if incident_type == "crowd":
            summary_parts.append("Crowd congestion reported")
        if incident_type == "flood":
            summary_parts.append("Flooding reported")
        if incident_type == "earthquake":
            summary_parts.append("Earthquake activity reported")
        if incident_type == "gas_leak":
            summary_parts.append("Gas leak reported")
        if any(k in messages for k in KEYWORDS_TRAPPED):
            summary_parts.append("People may be trapped")
        if any(k in messages for k in KEYWORDS_BLOCKED):
            summary_parts.append("Access road blocked")

        verification_reason = []
        if len(sources) >= 2:
            verification_reason.append("multiple_sources")
        if confidence >= 0.85:
            verification_reason.append("high_confidence")
        if any(bool(e.get("verified")) for e in evts):
            verification_reason.append("operator_verified")

        verified = bool(verification_reason)
        status = "verified" if verified else "detected"

        # severity score (1-5) for UI color mapping
        severity_score = 0
        for e in evts:
            try:
                sev_num = int(e.get("severity") or 0)
                severity_score = max(severity_score, sev_num)
            except Exception:
                continue
        if severity_score == 0:
            severity_score = {
                "LOW": 1,
                "MEDIUM": 2,
                "HIGH": 3,
                "CRITICAL": 4,
            }.get(severity, 0)

        incidents.append({
            "incident_id": f"INC_{location}",
            "type": incident_type,
            "severity": severity,
            "status": status,
            "location": location,
            "summary": ". ".join(summary_parts) if summary_parts else "Incident reported",
            "sources": sources,
            "confidence": confidence,
            "last_updated": datetime.utcnow().isoformat() + "Z",
            "verified": verified,
            "verification_reason": verification_reason,
            "severity_score": severity_score,
        })

    return incidents
