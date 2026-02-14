"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  AlertTriangle,
  Flame,
  Heart,
  Users,
  Car,
  Skull,
  MapPin,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Incident {
  id: string;
  title: string;
  location: string;
  severity: "critical" | "high" | "medium" | "low" | "emergency";
  severityScore?: number;
  type: "traffic" | "fire" | "medical" | "crowd" | "hazmat" | "other";
  status: "detected" | "verified" | "responding" | "resolved";
  time: string;
  assignedUnits: number;
}

const BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

const typeIcons = {
  traffic: Car,
  fire: Flame,
  medical: Heart,
  crowd: Users,
  hazmat: Skull,
  other: AlertTriangle,
};

function severityColors(sev: Incident["severity"], score?: number) {
  if (score === 5) return { bg: "#111827", text: "#ffffff" }; // black
  if (sev === "critical") return { bg: "#ef4444", text: "#ffffff" }; // red
  if (sev === "high") return { bg: "#f59e0b", text: "#0b0f1a" }; // orange
  if (sev === "medium") return { bg: "#fbbf24", text: "#0b0f1a" }; // yellow
  if (sev === "low") return { bg: "#2563eb", text: "#ffffff" }; // blue
  return { bg: "#7c3aed", text: "#ffffff" }; // emergency purple
}

const statusStyles = {
  detected: "text-muted-foreground border-muted-foreground",
  verified: "text-amber border-amber",
  responding: "text-cyan border-cyan",
  resolved: "text-success border-success",
};

interface IncidentListProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  incidents: Incident[];
}

export function IncidentList({ selectedId, onSelect, incidents }: IncidentListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [tab, setTab] = useState<"text" | "audio" | "video">("text");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [pickedLocationValue, setPickedLocationValue] = useState<string>("");
  const [textReport, setTextReport] = useState({
    message: "",
    location: "",
    reporter: "citizen",
    severity: "2",
    incidentType: "fire",
    verified: false,
  });
  const [audioReport, setAudioReport] = useState({
    file: null as File | null,
    location: "",
    reporter: "citizen",
    severity: "2",
    language: "en-IN",
    incidentType: "fire",
    verified: false,
  });
  const [videoReport, setVideoReport] = useState({
    file: null as File | null,
    description: "",
    location: "",
    reporter: "citizen",
    severity: "2",
    incidentType: "fire",
    verified: false,
  });

  // Listen for location picked on live map
  useEffect(() => {
    const handler = (evt: any) => {
      const value = evt?.detail?.value;
      if (!value) return;
      setPickedLocationValue(value);
      setTextReport((s) => ({ ...s, location: value }));
      setAudioReport((s) => ({ ...s, location: value }));
      setVideoReport((s) => ({ ...s, location: value }));
    };
    try {
      const cached = localStorage.getItem("cc_last_location");
      if (cached) {
        setPickedLocationValue(cached);
        setTextReport((s) => ({ ...s, location: cached }));
        setAudioReport((s) => ({ ...s, location: cached }));
        setVideoReport((s) => ({ ...s, location: cached }));
      }
      window.addEventListener("cc:location-picked", handler as EventListener);
    } catch {
      // ignore storage failures
    }
    return () => {
      window.removeEventListener("cc:location-picked", handler as EventListener);
    };
  }, []);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSearch =
        incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSeverity =
        filterSeverity === "all" || incident.severity === filterSeverity;
      const matchesStatus =
        filterStatus === "all" || incident.status === filterStatus;
      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [incidents, searchQuery, filterSeverity, filterStatus]);

  return (
    <aside className="flex w-96 flex-col border-r border-border bg-card/50 backdrop-blur">
      {/* Header */}
      <div className="border-b border-border p-4">
        <h2 className="text-lg font-semibold text-foreground">Incidents</h2>
        <p className="text-sm text-muted-foreground">
          {filteredIncidents.length} incidents found
        </p>
      </div>

      {/* Report Incident */}
      <div className="border-b border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Report Incident</h3>
          <span className="text-[10px] text-muted-foreground">Uploads → backend</span>
        </div>
        <div className="mb-3 flex gap-2">
          {(["text", "audio", "video"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "rounded px-2 py-1 text-xs font-medium border",
                tab === t
                  ? "border-cyan text-cyan bg-cyan/10"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>

        {tab === "text" && (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Location (lat,lng or zone)"
              value={textReport.location}
              onChange={(e) =>
                setTextReport((s) => ({ ...s, location: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) return;
                  navigator.geolocation.getCurrentPosition((pos) => {
                    const value = `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
                    setTextReport((s) => ({ ...s, location: value }));
                  });
                }}
                className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                Use my location
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!pickedLocationValue) return;
                  setTextReport((s) => ({ ...s, location: pickedLocationValue }));
                }}
                className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                Select picked location
              </button>
              <span className="text-[10px] text-muted-foreground">
                Or click on the map to set it
              </span>
            </div>
            <input
              type="text"
              placeholder="Reporter"
              value={textReport.reporter}
              onChange={(e) =>
                setTextReport((s) => ({ ...s, reporter: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
            />
            <div className="flex items-center gap-2">
              <select
                value={textReport.incidentType}
                onChange={(e) =>
                  setTextReport((s) => ({ ...s, incidentType: e.target.value }))
                }
                className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground"
              >
                <option value="fire">Fire</option>
                <option value="collision">Collision</option>
                <option value="crowd">Crowd</option>
                <option value="flood">Flood</option>
                <option value="earthquake">Earthquake</option>
                <option value="gas_leak">Gas Leak</option>
              </select>
              <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={textReport.verified}
                  onChange={(e) =>
                    setTextReport((s) => ({ ...s, verified: e.target.checked }))
                  }
                />
                Operator verified (required to show)
              </label>
            </div>
            <textarea
              placeholder="Describe the incident..."
              value={textReport.message}
              onChange={(e) =>
                setTextReport((s) => ({ ...s, message: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
              rows={3}
            />
            <div className="flex items-center gap-2">
              <select
                value={textReport.severity}
                onChange={(e) =>
                  setTextReport((s) => ({ ...s, severity: e.target.value }))
                }
                className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground"
              >
                <option value="1">Severity 1</option>
                <option value="2">Severity 2</option>
                <option value="3">Severity 3</option>
                <option value="4">Severity 4</option>
                <option value="5">Severity 5</option>
              </select>
              <button
                type="button"
                onClick={async () => {
                  setStatusMsg("Submitting...");
                  const res = await fetch(`${BASE}/ingest/text`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      message: textReport.message,
                      location: textReport.location || "UNKNOWN",
                      reporter: textReport.reporter || "citizen",
                      severity: Number(textReport.severity || "2"),
                      incident_type: textReport.incidentType,
                      verified:
                        textReport.verified ||
                        textReport.reporter.toLowerCase() === "operator",
                    }),
                  });
                  setStatusMsg(res.ok ? "Text report submitted" : "Submit failed");
                  if (res.ok) {
                    setTextReport((s) => ({ ...s, message: "" }));
                  }
                }}
                className="ml-auto rounded bg-cyan px-3 py-1 text-xs font-medium text-primary-foreground"
              >
                Send
              </button>
            </div>
          </div>
        )}

        {tab === "audio" && (
          <div className="space-y-2">
            <input
              type="file"
              accept="audio/*"
              onChange={(e) =>
                setAudioReport((s) => ({ ...s, file: e.target.files?.[0] || null }))
              }
              className="w-full text-xs"
            />
            <input
              type="text"
              placeholder="Location (lat,lng or zone)"
              value={audioReport.location}
              onChange={(e) =>
                setAudioReport((s) => ({ ...s, location: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) return;
                  navigator.geolocation.getCurrentPosition((pos) => {
                    const value = `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
                    setAudioReport((s) => ({ ...s, location: value }));
                  });
                }}
                className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                Use my location
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!pickedLocationValue) return;
                  setAudioReport((s) => ({ ...s, location: pickedLocationValue }));
                }}
                className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                Select picked location
              </button>
              <span className="text-[10px] text-muted-foreground">
                Or click on the map to auto-fill
              </span>
            </div>
            <input
              type="text"
              placeholder="Reporter"
              value={audioReport.reporter}
              onChange={(e) =>
                setAudioReport((s) => ({ ...s, reporter: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
            />
            <div className="flex items-center gap-2">
              <select
                value={audioReport.incidentType}
                onChange={(e) =>
                  setAudioReport((s) => ({ ...s, incidentType: e.target.value }))
                }
                className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground"
              >
                <option value="fire">Fire</option>
                <option value="collision">Collision</option>
                <option value="crowd">Crowd</option>
                <option value="flood">Flood</option>
                <option value="earthquake">Earthquake</option>
                <option value="gas_leak">Gas Leak</option>
              </select>
              <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={audioReport.verified}
                  onChange={(e) =>
                    setAudioReport((s) => ({ ...s, verified: e.target.checked }))
                  }
                />
                Operator verified
              </label>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={audioReport.severity}
                onChange={(e) =>
                  setAudioReport((s) => ({ ...s, severity: e.target.value }))
                }
                className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground"
              >
                <option value="1">Severity 1</option>
                <option value="2">Severity 2</option>
                <option value="3">Severity 3</option>
                <option value="4">Severity 4</option>
                <option value="5">Severity 5</option>
              </select>
              <input
                type="text"
                placeholder="Language (en-IN)"
                value={audioReport.language}
                onChange={(e) =>
                  setAudioReport((s) => ({ ...s, language: e.target.value }))
                }
                className="flex-1 rounded border border-border bg-input px-2 py-1 text-xs text-foreground"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!audioReport.file) {
                    setStatusMsg("Select an audio file first");
                    return;
                  }
                  setStatusMsg("Uploading audio...");
                  const form = new FormData();
                  form.append("file", audioReport.file);
                  form.append("location", audioReport.location || "UNKNOWN");
                  form.append("reporter", audioReport.reporter || "citizen");
                  form.append("severity", audioReport.severity || "2");
                  form.append("language", audioReport.language || "en-IN");
                  form.append("incident_type", audioReport.incidentType || "fire");
                  form.append("verified", audioReport.verified ? "true" : "false");
                  const res = await fetch(`${BASE}/ingest/audio`, {
                    method: "POST",
                    body: form,
                  });
                  setStatusMsg(res.ok ? "Audio uploaded" : "Audio upload failed");
                }}
                className="rounded bg-cyan px-3 py-1 text-xs font-medium text-primary-foreground"
              >
                Upload
              </button>
            </div>
          </div>
        )}

        {tab === "video" && (
          <div className="space-y-2">
            <input
              type="file"
              accept="video/*"
              onChange={(e) =>
                setVideoReport((s) => ({ ...s, file: e.target.files?.[0] || null }))
              }
              className="w-full text-xs"
            />
            <input
              type="text"
              placeholder="Description"
              value={videoReport.description}
              onChange={(e) =>
                setVideoReport((s) => ({ ...s, description: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
            />
            <input
              type="text"
              placeholder="Location (lat,lng or zone)"
              value={videoReport.location}
              onChange={(e) =>
                setVideoReport((s) => ({ ...s, location: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) return;
                  navigator.geolocation.getCurrentPosition((pos) => {
                    const value = `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
                    setVideoReport((s) => ({ ...s, location: value }));
                  });
                }}
                className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                Use my location
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!pickedLocationValue) return;
                  setVideoReport((s) => ({ ...s, location: pickedLocationValue }));
                }}
                className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                Select picked location
              </button>
              <span className="text-[10px] text-muted-foreground">
                Or click on the map to auto-fill
              </span>
            </div>
            <input
              type="text"
              placeholder="Reporter"
              value={videoReport.reporter}
              onChange={(e) =>
                setVideoReport((s) => ({ ...s, reporter: e.target.value }))
              }
              className="w-full rounded border border-border bg-input px-3 py-2 text-xs text-foreground"
            />
            <div className="flex items-center gap-2">
              <select
                value={videoReport.incidentType}
                onChange={(e) =>
                  setVideoReport((s) => ({ ...s, incidentType: e.target.value }))
                }
                className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground"
              >
                <option value="fire">Fire</option>
                <option value="collision">Collision</option>
                <option value="crowd">Crowd</option>
                <option value="flood">Flood</option>
                <option value="earthquake">Earthquake</option>
                <option value="gas_leak">Gas Leak</option>
              </select>
              <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={videoReport.verified}
                  onChange={(e) =>
                    setVideoReport((s) => ({ ...s, verified: e.target.checked }))
                  }
                />
                Operator verified
              </label>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={videoReport.severity}
                onChange={(e) =>
                  setVideoReport((s) => ({ ...s, severity: e.target.value }))
                }
                className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground"
              >
                <option value="1">Severity 1</option>
                <option value="2">Severity 2</option>
                <option value="3">Severity 3</option>
                <option value="4">Severity 4</option>
                <option value="5">Severity 5</option>
              </select>
              <button
                type="button"
                onClick={async () => {
                  if (!videoReport.file) {
                    setStatusMsg("Select a video file first");
                    return;
                  }
                  setStatusMsg("Uploading video...");
                  const form = new FormData();
                  form.append("file", videoReport.file);
                  form.append("description", videoReport.description || "");
                  form.append("location", videoReport.location || "UNKNOWN");
                  form.append("reporter", videoReport.reporter || "citizen");
                  form.append("severity", videoReport.severity || "2");
                  form.append("incident_type", videoReport.incidentType || "fire");
                  form.append("verified", videoReport.verified ? "true" : "false");
                  const res = await fetch(`${BASE}/ingest/video`, {
                    method: "POST",
                    body: form,
                  });
                  setStatusMsg(res.ok ? "Video uploaded" : "Video upload failed");
                }}
                className="ml-auto rounded bg-cyan px-3 py-1 text-xs font-medium text-primary-foreground"
              >
                Upload
              </button>
            </div>
          </div>
        )}

        {statusMsg && (
          <p className="mt-2 text-[10px] text-muted-foreground">{statusMsg}</p>
        )}
      </div>

      {/* Search */}
      <div className="border-b border-border p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search incidents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded border border-border bg-input py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-cyan focus:outline-none focus:ring-1 focus:ring-cyan"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 border-b border-border p-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground focus:border-cyan focus:outline-none"
          >
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded border border-border bg-input px-2 py-1 text-xs text-foreground focus:border-cyan focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="detected">Detected</option>
            <option value="verified">Verified</option>
            <option value="responding">Responding</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Incident List */}
      <div className="flex-1 overflow-y-auto">
        {filteredIncidents.map((incident) => {
          const Icon = typeIcons[incident.type];
          const sev = severityColors(incident.severity, incident.severityScore);
          return (
            <div
              key={incident.id}
              role="button"
              tabIndex={0}
              onClick={() =>
                onSelect(selectedId === incident.id ? null : incident.id)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(selectedId === incident.id ? null : incident.id);
                }
              }}
              className={cn(
                "flex w-full items-start gap-3 border-b border-border p-4 text-left transition-colors cursor-pointer",
                selectedId === incident.id
                  ? "bg-cyan/10"
                  : "hover:bg-secondary/50"
              )}
            >
              {/* Icon */}
              <div
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded"
                style={{ backgroundColor: sev.bg, color: sev.text }}
              >
                <Icon className="h-5 w-5" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-muted-foreground">
                    {incident.id}
                  </span>
                  <span
                    className={cn(
                      "rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase",
                      statusStyles[incident.status]
                    )}
                  >
                    {incident.status}
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase"
                    style={{ backgroundColor: sev.bg, color: sev.text }}
                  >
                    {incident.severity}
                  </span>
                </div>
                <p className="text-sm font-medium text-foreground truncate">
                  {incident.title}
                </p>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    <span className="truncate max-w-[120px]">
                      {incident.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{incident.time}</span>
                  </div>
                </div>
              </div>
              <div className="ml-auto flex flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const confirmed = window.confirm("Remove this incident from the dashboard?");
                    if (!confirmed) return;
                    window.dispatchEvent(
                      new CustomEvent("cc:incident-removed", { detail: { id: incident.id } })
                    );
                  }}
                  className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
