const BASE = process.env.NEXT_PUBLIC_BACKEND_URL!;

export async function fetchLiveIncidents() {
  const r = await fetch(`${BASE}/api/incidents/live`, { cache: "no-store" });
  if (!r.ok) throw new Error("Failed to load incidents");
  return r.json(); // { incidents, count }
}

export async function fetchLiveInsights() {
  const r = await fetch(`${BASE}/api/insights/live`, { cache: "no-store" });
  if (!r.ok) throw new Error("Failed to load insights");
  return r.json(); // { insights, count }
}

export async function ingestText(payload: {
  message: string; location?: string; reporter?: string; severity?: number;
}) {
  const r = await fetch(`${BASE}/ingest/text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error("Failed to ingest text");
  return r.json();
}
