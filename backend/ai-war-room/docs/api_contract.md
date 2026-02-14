# API Contract Snapshot

Generated: 2026-01-31

## GET /events/latest

Sample response:
```json
{
  "events": [
    {
      "id": "1769878112371-0",
      "event_type": "text_report",
      "source": "text",
      "timestamp_ms": 1769878112370,
      "location": "ZONE_12",
      "reporter": "operator",
      "severity": 3,
      "message": "Road blocked near Gate 3",
      "confidence": 1.0
    }
  ]
}
```

Field meanings:
- `events` (required): list of raw event objects.
- `id` (required): Redis stream message id.
- `event_type` (required): event category (e.g., `text_report`).
- `source` (required): ingest source (e.g., `text`).
- `timestamp_ms` (required): event time in milliseconds.
- `location` (required): zone or location identifier.
- `reporter` (required): reporting entity.
- `severity` (required): numeric severity 1–5.
- `message` (required): free text report.
- `confidence` (required): confidence score for the event.

Optional: none expected for the current event schema.

## GET /api/incidents/live

Sample response:
```json
{
  "incidents": [
    {
      "incident_id": "INC_GATE_3",
      "type": "fire",
      "severity": "HIGH",
      "status": "active",
      "location": "GATE_3",
      "summary": "Fire/smoke reported. People may be trapped. Access road blocked",
      "sources": [
        "text"
      ],
      "confidence": 0.9,
      "last_updated": "2026-01-31T18:33:47.832928Z"
    }
  ],
  "count": 1
}
```

Field meanings:
- `incidents` (required): list of aggregated incidents.
- `count` (required): number of incidents in the response.
- `incident_id` (required): stable incident identifier (per location).
- `type` (required): incident type (e.g., `fire`).
- `severity` (required): severity bucket (LOW/MEDIUM/HIGH).
- `status` (required): incident lifecycle (currently `active`).
- `location` (required): location grouping key.
- `summary` (required): rule-based narrative explanation.
- `sources` (required): distinct list of event sources.
- `confidence` (required): rule confidence score.
- `last_updated` (required): UTC ISO-8601 timestamp.

Optional: none expected for the current incident schema.

## GET /api/insights/live

Sample response:
```json
{
  "insights": [
    {
      "incident_id": "INC_GATE_3",
      "suggestion": "Dispatch 2 fire trucks and ambulances; begin evacuation",
      "reason": "High severity fire with significant risk to life and spread",
      "confidence": 0.9,
      "timestamp": "2026-01-31T18:33:47.843180Z"
    }
  ],
  "count": 1
}
```

Field meanings:
- `insights` (required): list of recommendations derived from incidents.
- `count` (required): number of insights in the response.
- `incident_id` (required): incident this insight is tied to.
- `suggestion` (required): recommended action.
- `reason` (required): rationale for the recommendation.
- `confidence` (required): rule confidence score.
- `timestamp` (required): UTC ISO-8601 timestamp.

Optional: none expected for the current insights schema.

