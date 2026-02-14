const PRIMARY_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
const FALLBACK_BASES = ["http://localhost:8000", "http://127.0.0.1:8000"];

function getBases() {
  const bases = [PRIMARY_BASE, ...FALLBACK_BASES];
  return Array.from(new Set(bases));
}

async function fetchWithTimeout(url: string, ms = 2500) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { cache: "no-store", signal: controller.signal });
  } finally {
    clearTimeout(t);
  }
}

export async function getLiveIncidents(verifiedOnly = false) {
  const q = verifiedOnly ? "true" : "false";
  let lastErr: unknown = null;
  for (const base of getBases()) {
    try {
      const r = await fetchWithTimeout(`${base}/api/incidents/live?verified_only=${q}`);
      if (!r.ok) {
        lastErr = new Error("Failed to load incidents");
        continue;
      }
      return r.json(); // { incidents: [...], count: number }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Failed to load incidents");
}

export async function getLiveInsights() {
  let lastErr: unknown = null;
  for (const base of getBases()) {
    try {
      const r = await fetchWithTimeout(`${base}/api/insights/live`);
      if (!r.ok) {
        lastErr = new Error("Failed to load insights");
        continue;
      }
      return r.json(); // { insights: [...], count: number }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Failed to load insights");
}
