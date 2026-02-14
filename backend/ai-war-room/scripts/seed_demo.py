import json
import sys
import urllib.request

API = "http://127.0.0.1:8000"

EVENTS = [
    {
        "message": "Fire and smoke reported near Gate 3",
        "location": "GATE_3",
        "reporter": "operator",
        "severity": 4,
    },
    {
        "message": "People trapped inside; heavy smoke",
        "location": "GATE_3",
        "reporter": "operator",
        "severity": 5,
    },
    {
        "message": "Access road blocked by debris",
        "location": "GATE_3",
        "reporter": "operator",
        "severity": 3,
    },
    {
        "message": "Small fire seen near Gate 2",
        "location": "GATE_2",
        "reporter": "cctv",
        "severity": 2,
    },
    {
        "message": "Smoke spreading toward storage area",
        "location": "GATE_3",
        "reporter": "field",
        "severity": 4,
    },
    {
        "message": "Road blocked near Gate 3",
        "location": "GATE_3",
        "reporter": "operator",
        "severity": 3,
    },
]

def post_event(event: dict) -> None:
    data = json.dumps(event).encode("utf-8")
    req = urllib.request.Request(
        f"{API}/ingest/text",
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        if resp.status != 200:
            raise RuntimeError(f"Unexpected status: {resp.status}")

def main() -> int:
    try:
        for event in EVENTS:
            post_event(event)
    except Exception as exc:
        print(f"Seed failed: {exc}")
        return 1

    print(f"Seeded {len(EVENTS)} events.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
