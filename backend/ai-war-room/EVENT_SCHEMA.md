# AI Crisis War Room – Event Schema (Phase 1)

All components MUST publish events in this format.

## Common Fields (Required)
- event_type: string
- source: "video" | "audio" | "text"
- timestamp_ms: number
- location: string
- confidence: number (0.0 – 1.0)
- severity: number (1 – 5)

## Event Types

### 1. Text Report
event_type: text_report
source: text
fields:
- message: string
- reporter: string

### 2. Fire Detected (Video)
event_type: fire_detected
source: video
fields:
- camera_id: string
- bbox: [x, y, w, h]

### 3. Emergency Call
event_type: call_report
source: audio
fields:
- transcript: string
- keywords: list[string]
