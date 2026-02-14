"use client";

import { useMemo, useState } from "react";
import { IncidentList } from "@/components/incidents/incident-list";
import { IncidentDetail } from "@/components/incidents/incident-detail";
import { useLiveIncidents } from "@/hooks/useLiveData";

type UiSeverity = "critical" | "high" | "medium" | "low" | "emergency";
type UiStatus = "detected" | "verified" | "responding" | "resolved";
type UiType = "traffic" | "fire" | "medical" | "crowd" | "hazmat" | "other";

function mapSeverity(s: any): UiSeverity {
  if (typeof s === "number") {
    if (s >= 5) return "critical";
    if (s === 4) return "critical";
    if (s === 3) return "high";
    if (s === 2) return "medium";
    if (s === 1) return "low";
    return "emergency";
  }
  const x = String(s || "").toUpperCase();
  if (x === "CRITICAL") return "critical";
  if (x === "HIGH") return "high";
  if (x === "MEDIUM") return "medium";
  if (x === "LOW") return "low";
  return "emergency";
}

function mapType(t: string): UiType {
  const x = (t || "").toLowerCase();
  if (x.includes("fire")) return "fire";
  if (x.includes("crowd") || x.includes("congestion") || x.includes("stampede")) return "crowd";
  if (x.includes("collision") || x.includes("crash") || x.includes("traffic")) return "traffic";
  if (x.includes("gas") || x.includes("hazmat")) return "hazmat";
  if (x.includes("medical") || x.includes("injury")) return "medical";
  return "other";
}

function mapStatus(s: any, verified: boolean): UiStatus {
  const x = String(s || "").toLowerCase();
  if (x === "responding") return "responding";
  if (x === "resolved") return "resolved";
  if (x === "verified" || verified) return "verified";
  return "detected";
}

export default function IncidentsPage() {
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    null
  );
  const { incidents: rawIncidents = [] } = useLiveIncidents();

  const incidents = useMemo(() => {
    return (Array.isArray(rawIncidents) ? rawIncidents : []).map((it: any) => ({
      id: String(it.incident_id ?? it.id ?? `${Date.now()}-${Math.random()}`),
      title: it.summary ?? it.title ?? it.message ?? "Incident reported",
      description: it.summary ?? it.title ?? it.message ?? "Incident reported",
      location: it.location ?? "UNKNOWN",
      severity: mapSeverity(it.severity),
      severityScore: typeof it.severity_score === "number" ? it.severity_score : undefined,
      type: mapType(it.type ?? ""),
      status: mapStatus(it.status, Boolean(it.verified)),
      time: "now",
      assignedUnits: mapSeverity(it.severity) === "critical" ? 6 : mapSeverity(it.severity) === "high" ? 4 : 2,
      reporter: it.reporter ?? "system",
      sources: Array.isArray(it.sources) ? it.sources : [],
      confidence: Number(it.confidence ?? 0.6),
      verified: Boolean(it.verified),
      lastUpdated: it.last_updated ?? "just now",
      verificationReason: Array.isArray(it.verification_reason) ? it.verification_reason : [],
    }));
  }, [rawIncidents]);

  const selectedIncident =
    incidents.find((i) => i.id === selectedIncidentId) ?? null;

  return (
    <div className="flex h-full">
      {/* Left - Incident List */}
      <IncidentList
        selectedId={selectedIncidentId}
        onSelect={setSelectedIncidentId}
        incidents={incidents}
      />

      {/* Right - Incident Detail */}
      <IncidentDetail incident={selectedIncident} />
    </div>
  );
}
