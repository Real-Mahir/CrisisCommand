"use client";

import { useLiveIncidents } from "@/hooks/useLiveData";

function normalizeSeverity(s: any) {
  if (typeof s === "number") {
    if (s >= 4) return "HIGH";
    if (s === 3) return "MEDIUM";
    return "LOW";
  }
  return String(s || "UNKNOWN");
}

export default function IncidentsPage() {
  const { incidents = [], loading } = useLiveIncidents();

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-semibold">Incidents</h1>
          <p className="text-sm text-muted-foreground">
            Live feed from backend {loading ? "(loading…)" : ""}
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          Total: {Array.isArray(incidents) ? incidents.length : 0}
        </div>
      </div>

      <div className="rounded-lg border border-border/50 bg-card/60 backdrop-blur p-3">
        <div className="grid grid-cols-12 text-xs text-muted-foreground px-2 py-2 border-b border-border/50">
          <div className="col-span-2">Type</div>
          <div className="col-span-2">Severity</div>
          <div className="col-span-4">Summary</div>
          <div className="col-span-3">Location</div>
          <div className="col-span-1 text-right">ID</div>
        </div>

        <div className="divide-y divide-border/40">
          {(Array.isArray(incidents) ? incidents : []).map((it: any, idx: number) => (
            <div key={String(it.incident_id ?? it.id ?? idx)} className="grid grid-cols-12 px-2 py-3 text-sm">
              <div className="col-span-2">{String(it.type ?? "incident")}</div>
              <div className="col-span-2">{normalizeSeverity(it.severity)}</div>
              <div className="col-span-4 truncate">{String(it.summary ?? it.title ?? it.message ?? "—")}</div>
              <div className="col-span-3 truncate">{String(it.location ?? "UNKNOWN")}</div>
              <div className="col-span-1 text-right text-muted-foreground">
                {String(it.incident_id ?? it.id ?? "—")}
              </div>
            </div>
          ))}
        </div>

        {Array.isArray(incidents) && incidents.length === 0 && !loading && (
          <div className="p-6 text-sm text-muted-foreground text-center">
            No incidents yet. Try ingesting one from backend.
          </div>
        )}
      </div>
    </div>
  );
}
