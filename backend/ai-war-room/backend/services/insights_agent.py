from datetime import datetime

def generate_insights_from_incidents(incidents: list):
    insights = []

    for inc in incidents:
        inc_id = inc.get("incident_id")
        inc_type = (inc.get("type") or "").lower()
        sev = (inc.get("severity") or "").upper()
        summary = (inc.get("summary") or "").lower()
        conf = float(inc.get("confidence") or 0.6)

        # 1) Fire severity rules
        if inc_type == "fire":
            if sev == "HIGH":
                insights.append({
                    "incident_id": inc_id,
                    "suggestion": "Dispatch 2 fire trucks and ambulances; begin evacuation",
                    "reason": "High severity fire with significant risk to life and spread",
                    "confidence": min(1.0, max(conf, 0.9)),
                    "timestamp": datetime.utcnow().isoformat() + "Z"
                })
            elif sev == "MEDIUM":
                insights.append({
                    "incident_id": inc_id,
                    "suggestion": "Dispatch 1 fire truck; keep ambulance on standby",
                    "reason": "Medium severity fire; early suppression reduces spread risk",
                    "confidence": min(1.0, max(conf, 0.8)),
                    "timestamp": datetime.utcnow().isoformat() + "Z"
                })

        # 1b) Collision response rules
        if inc_type == "collision":
            if sev in {"HIGH", "CRITICAL"}:
                insights.append({
                    "incident_id": inc_id,
                    "suggestion": "Dispatch EMS and traffic control; prepare extrication",
                    "reason": "Severe vehicle collision with possible injuries",
                    "confidence": min(1.0, max(conf, 0.85)),
                    "timestamp": datetime.utcnow().isoformat() + "Z"
                })
            else:
                insights.append({
                    "incident_id": inc_id,
                    "suggestion": "Dispatch traffic unit; assess injuries",
                    "reason": "Moderate collision likely causing congestion",
                    "confidence": min(1.0, max(conf, 0.75)),
                    "timestamp": datetime.utcnow().isoformat() + "Z"
                })

        # 1c) Crowd congestion
        if inc_type == "crowd":
            if sev in {"HIGH", "CRITICAL"}:
                insights.append({
                    "incident_id": inc_id,
                    "suggestion": "Deploy crowd control teams and medical standby",
                    "reason": "High crowd density with stampede risk",
                    "confidence": min(1.0, max(conf, 0.85)),
                    "timestamp": datetime.utcnow().isoformat() + "Z"
                })
            else:
                insights.append({
                    "incident_id": inc_id,
                    "suggestion": "Monitor crowd flow; deploy marshals",
                    "reason": "Crowd congestion detected",
                    "confidence": min(1.0, max(conf, 0.75)),
                    "timestamp": datetime.utcnow().isoformat() + "Z"
                })

        # 1d) Floods
        if inc_type == "flood":
            insights.append({
                "incident_id": inc_id,
                "suggestion": "Issue flood advisory; reroute traffic away from low-lying areas",
                "reason": "Flooding may impact mobility and safety",
                "confidence": min(1.0, max(conf, 0.8)),
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })

        # 1e) Earthquakes
        if inc_type == "earthquake":
            insights.append({
                "incident_id": inc_id,
                "suggestion": "Initiate structural assessments and emergency medical triage",
                "reason": "Earthquake activity detected; secondary hazards possible",
                "confidence": min(1.0, max(conf, 0.85)),
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })

        # 1f) Gas leaks
        if inc_type == "gas_leak":
            insights.append({
                "incident_id": inc_id,
                "suggestion": "Establish perimeter; notify hazmat team; evacuate nearby area",
                "reason": "Gas leak poses inhalation/explosion risk",
                "confidence": min(1.0, max(conf, 0.85)),
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })

        # 2) Trapped people
        if "trapped" in summary:
            insights.append({
                "incident_id": inc_id,
                "suggestion": "Prioritize rescue and deploy medical team",
                "reason": "People may be trapped; time-critical life safety risk",
                "confidence": min(1.0, max(conf, 0.9)),
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })

        # 3) Blocked road / access constraints
        if "blocked" in summary:
            insights.append({
                "incident_id": inc_id,
                "suggestion": "Avoid blocked route; use alternate access",
                "reason": "Access road blockage can delay response vehicles",
                "confidence": min(1.0, max(conf - 0.1, 0.75)),
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })

    return insights
