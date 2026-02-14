import json
import sys
import urllib.request

API = "http://127.0.0.1:8000"

def fetch_json(path: str):
    url = f"{API}{path}"
    with urllib.request.urlopen(url, timeout=5) as resp:
        if resp.status != 200:
            raise RuntimeError(f"{path} returned status {resp.status}")
        data = resp.read().decode("utf-8")
        return json.loads(data)

def main() -> int:
    try:
        fetch_json("/events/latest")
        fetch_json("/api/incidents/live")
        fetch_json("/api/insights/live")
    except Exception as exc:
        print(f"Contract test failed: {exc}")
        return 1

    print("Contract test passed.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
