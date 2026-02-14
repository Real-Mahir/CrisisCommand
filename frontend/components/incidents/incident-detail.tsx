"use client";

import { useState } from "react";
import {
  MapPin,
  Clock,
  User,
  AlertTriangle,
  CheckCircle,
  Radio,
  Eye,
  Video,
  FileText,
  Mic,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Incident {
  id: string;
  title: string;
  description: string;
  location: string;
  severity: "critical" | "high" | "medium" | "low" | "emergency";
  severityScore?: number;
  status: "detected" | "verified" | "responding" | "resolved";
  reporter: string;
  sources: string[];
  confidence: number;
  verified: boolean;
  lastUpdated: string;
  verificationReason: string[];
}

interface IncidentDetailProps {
  incident: Incident | null;
}

const statusSteps = [
  { key: "detected", label: "Detected", icon: Eye },
  { key: "verified", label: "Verified", icon: CheckCircle },
  { key: "responding", label: "Responding", icon: Radio },
  { key: "resolved", label: "Resolved", icon: CheckCircle },
];

function severityColors(sev: Incident["severity"], score?: number) {
  if (score === 5) return { bg: "#111827", text: "#ffffff" };
  if (sev === "critical") return { bg: "#ef4444", text: "#ffffff" };
  if (sev === "high") return { bg: "#f59e0b", text: "#0b0f1a" };
  if (sev === "medium") return { bg: "#fbbf24", text: "#0b0f1a" };
  if (sev === "low") return { bg: "#2563eb", text: "#ffffff" };
  return { bg: "#7c3aed", text: "#ffffff" };
}

export function IncidentDetail({ incident }: IncidentDetailProps) {
  const [activeTab, setActiveTab] = useState<"video" | "audio" | "reports">(
    "video"
  );

  if (!incident) {
    return (
      <div className="flex flex-1 items-center justify-center bg-background">
        <div className="text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-lg font-medium text-muted-foreground">
            Select an incident to view details
          </p>
        </div>
      </div>
    );
  }

  const currentStatusIndex = statusSteps.findIndex(
    (s) => s.key === incident.status
  );
  const sev = severityColors(incident.severity, incident.severityScore);

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="border-b border-border p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sm font-mono text-muted-foreground">
                {incident.id}
              </span>
              <span
                className="rounded px-2 py-0.5 text-xs font-medium uppercase"
                style={{ backgroundColor: sev.bg, color: sev.text }}
              >
                {incident.severity}
              </span>
            </div>
            <h1 className="text-xl font-semibold text-foreground">
              {incident.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
              {incident.description}
            </p>
          </div>
        </div>

        {/* Meta Info */}
        <div className="mt-4 flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{incident.location}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Last update {incident.lastUpdated}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{incident.reporter}</span>
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          {statusSteps.map((step, index) => {
            const isCompleted = index <= currentStatusIndex;
            const isCurrent = index === currentStatusIndex;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors",
                      isCompleted
                        ? "border-cyan bg-cyan/20"
                        : "border-border bg-secondary",
                      isCurrent && "ring-2 ring-cyan ring-offset-2 ring-offset-background"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        isCompleted ? "text-cyan" : "text-muted-foreground"
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      "mt-2 text-xs font-medium",
                      isCompleted ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {index < statusSteps.length - 1 && (
                  <div
                    className={cn(
                      "mx-4 h-0.5 w-24",
                      index < currentStatusIndex ? "bg-cyan" : "bg-border"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left - Evidence */}
        <div className="flex w-1/2 flex-col border-r border-border">
          {/* Tabs */}
          <div className="flex border-b border-border">
            <button
              type="button"
              onClick={() => setActiveTab("video")}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                activeTab === "video"
                  ? "border-b-2 border-cyan text-cyan"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Video className="h-4 w-4" />
              Video
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("audio")}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                activeTab === "audio"
                  ? "border-b-2 border-cyan text-cyan"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Mic className="h-4 w-4" />
              Audio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("reports")}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                activeTab === "reports"
                  ? "border-b-2 border-cyan text-cyan"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <FileText className="h-4 w-4" />
              Reports
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="rounded border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">
                Evidence ingestion is wired through backend uploads. Evidence for this
                incident will appear here after upload.
              </p>
            </div>
          </div>
        </div>

        {/* Right - Metadata */}
        <div className="flex w-1/2 flex-col p-6">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Verification & Sources
          </h3>
          <div className="space-y-3">
            <div className="rounded border border-border bg-card p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Verified</span>
                <span className="font-medium text-foreground">
                  {incident.verified ? "Yes" : "No"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Confidence</span>
                <span className="font-medium text-foreground">
                  {(incident.confidence * 100).toFixed(0)}%
                </span>
              </div>
              <div className="mt-2">
                <span className="text-muted-foreground">Verification Reasons</span>
                <div className="mt-1 flex flex-wrap gap-2">
                  {incident.verificationReason.length > 0 ? (
                    incident.verificationReason.map((r) => (
                      <span
                        key={r}
                        className="rounded bg-secondary px-2 py-0.5 text-xs text-foreground"
                      >
                        {r.replace("_", " ")}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">None</span>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded border border-border bg-card p-4 text-sm">
              <div className="text-muted-foreground">Sources</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {incident.sources.length > 0 ? (
                  incident.sources.map((s) => (
                    <span
                      key={s}
                      className="rounded bg-secondary px-2 py-0.5 text-xs text-foreground"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">Unknown</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
