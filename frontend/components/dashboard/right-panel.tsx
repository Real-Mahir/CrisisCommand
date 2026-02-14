"use client";

import { useLiveIncidents } from "@/hooks/useLiveData";
import {
  AlertTriangle,
  Clock,
  MapPin,
  User,
  ChevronRight,
  CheckCircle,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Incident {
  id: string;
  title: string;
  location: string;
  severity: "critical" | "high" | "medium" | "low" | "emergency";
  type: string;
  eta: string;
  assignedUnits: number;
  time: string;
}

function mapSeverity(s: string): "critical" | "high" | "medium" | "low" | "emergency" {
  const x = (s || "").toUpperCase();
  if (x === "CRITICAL") return "critical";
  if (x === "HIGH") return "high";
  if (x === "MEDIUM") return "medium";
  if (x === "LOW") return "low";
  return "emergency";
}

function typeLabel(t: string) {
  const x = (t || "").toLowerCase();
  if (x.includes("fire")) return "Fire";
  if (x.includes("flood")) return "Flood";
  if (x.includes("earth")) return "Earthquake";
  if (x.includes("gas") || x.includes("hazmat")) return "Hazmat";
  if (x.includes("collision") || x.includes("accident")) return "Traffic";
  if (x.includes("traffic") || x.includes("congestion")) return "Traffic";
  return "Incident";
}

const severityColors = {
  critical: { bg: "#ef4444", text: "#ffffff" },
  high: { bg: "#f59e0b", text: "#0b0f1a" },
  medium: { bg: "#fbbf24", text: "#0b0f1a" },
  low: { bg: "#2563eb", text: "#ffffff" },
  emergency: { bg: "#7c3aed", text: "#ffffff" },
};

interface IncidentCardProps {
  incident: Incident;
  isSelected: boolean;
  onSelect: () => void;
  isCritical?: boolean;
}

function IncidentCard({
  incident,
  isSelected,
  onSelect,
  isCritical = false,
}: IncidentCardProps) {
  const styles = severityColors[incident.severity];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full text-left rounded border bg-card/80 p-3 transition-all border-l-2 border-border",
        isSelected
          ? "ring-1 ring-cyan bg-cyan/5"
          : "border-border hover:bg-secondary/50",
        isCritical && incident.severity === "critical" && "animate-pulse-critical"
      )}
      style={{ borderLeftColor: styles.bg }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase"
              style={{ backgroundColor: styles.bg, color: styles.text }}
            >
              {incident.severity}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {incident.type}
            </span>
          </div>
          <p className="text-sm font-medium text-foreground truncate">
            {incident.title}
          </p>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="truncate">{incident.location}</span>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
      </div>

      {/* Severity Bar */}
      <div className="mt-2 h-1 w-full rounded-full bg-secondary">
        <div
          className="h-1 rounded-full"
          style={{
            backgroundColor: styles.bg,
            width:
              incident.severity === "critical"
                ? "100%"
                : incident.severity === "high"
                  ? "75%"
                  : incident.severity === "medium"
                    ? "50%"
                    : "25%",
          }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>ETA: {incident.eta}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <User className="h-3 w-3" />
            <span>{incident.assignedUnits} units</span>
          </div>
        </div>
        <span className="text-muted-foreground">{incident.time}</span>
      </div>
    </button>
  );
}

interface RightPanelProps {
  selectedIncident: string | null;
  onSelectIncident: (id: string | null) => void;
}

export function RightPanel({ selectedIncident, onSelectIncident }: RightPanelProps) {
  const { incidents: raw = [] } = useLiveIncidents();

  const mapped = (Array.isArray(raw) ? raw : []).map((it: any) => ({
    id: String(it.incident_id ?? it.id ?? `${Date.now()}-${Math.random()}`),
    title: it.summary ?? it.title ?? "Incident reported",
    location: it.location ?? "UNKNOWN",
    severity: mapSeverity(it.severity),
    type: typeLabel(it.type),
    eta:
      mapSeverity(it.severity) === "critical"
        ? "3 min"
        : mapSeverity(it.severity) === "high"
          ? "6 min"
          : mapSeverity(it.severity) === "medium"
            ? "10 min"
            : "14 min",
    assignedUnits:
      mapSeverity(it.severity) === "critical"
        ? 6
        : mapSeverity(it.severity) === "high"
          ? 4
          : mapSeverity(it.severity) === "medium"
            ? 2
            : 1,
    time: "now",
  }));

  const criticalIncidents = mapped.filter((i) => i.severity === "critical");
  const activeIncidents = mapped.filter((i) => i.severity !== "critical");
  return (
    <aside className="absolute right-0 top-0 bottom-0 w-72 z-10 pointer-events-none flex flex-col">
      {/* Critical Incidents - Floating card */}
      <div className="p-4 pointer-events-auto">
        <div className="rounded-lg border border-border/50 bg-card/80 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border/50">
            <AlertTriangle className="h-3.5 w-3.5 text-critical" />
            <h3 className="text-xs font-semibold text-foreground">Critical</h3>
            <span className="ml-auto rounded-full bg-critical px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground">
              {criticalIncidents.length}
            </span>
          </div>
          <div className="flex flex-col gap-2 p-3">
            {criticalIncidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                isSelected={selectedIncident === incident.id}
                onSelect={() =>
                  onSelectIncident(
                    selectedIncident === incident.id ? null : incident.id
                  )
                }
                isCritical
              />
            ))}
          </div>
        </div>
      </div>

      {/* Active Incidents - Separate floating card */}
      <div className="px-4 pointer-events-auto">
        <div className="rounded-lg border border-border/50 bg-card/80 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border/50">
            <h3 className="text-xs font-semibold text-foreground">Active</h3>
            <span className="ml-auto rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {activeIncidents.length}
            </span>
          </div>
          <div className="flex flex-col gap-2 p-3 max-h-48 overflow-y-auto">
            {activeIncidents.slice(0, 2).map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                isSelected={selectedIncident === incident.id}
                onSelect={() =>
                  onSelectIncident(
                    selectedIncident === incident.id ? null : incident.id
                  )
                }
              />
            ))}
            {activeIncidents.length > 2 && (
              <button
                type="button"
                className="text-[10px] text-cyan hover:text-cyan/80 text-center py-1"
              >
                +{activeIncidents.length - 2} more
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Spacer to push actions to bottom */}
      <div className="flex-1" />

      {/* Action buttons - Floating at bottom */}
      <div className="p-4 pointer-events-auto">
        <div className="rounded-lg border border-border/50 bg-card/80 backdrop-blur-md shadow-lg p-3">
          <div className="flex gap-2">
            <button
              type="button"
              className="flex flex-1 items-center justify-center gap-1.5 rounded bg-cyan px-2 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-cyan/90"
            >
              <CheckCircle className="h-3 w-3" />
              Acknowledge
            </button>
            <button
              type="button"
              className="flex flex-1 items-center justify-center gap-1.5 rounded border border-border/50 bg-secondary/80 px-2 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <UserPlus className="h-3 w-3" />
              Assign
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
