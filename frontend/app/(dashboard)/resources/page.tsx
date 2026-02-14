"use client";

import { useMemo, useState } from "react";
import {
  Truck,
  Flame,
  Heart,
  Shield,
  MapPin,
  Search,
  Filter,
  UserPlus,
  Radio,
  Clock,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLiveIncidents } from "@/hooks/useLiveData";

interface Resource {
  id: string;
  unit: string;
  type: "ambulance" | "fire" | "police" | "medical";
  status: "available" | "deployed" | "returning" | "maintenance";
  location: string;
  personnel: number;
  fuel: number;
  battery: number;
  lastUpdate: string;
  assignedIncident?: string;
  eta?: string;
}

const resourcePool: Resource[] = [
  { id: "AMB-01", unit: "AMB-01", type: "ambulance", status: "available", location: "Station Alpha", personnel: 3, fuel: 95, battery: 100, lastUpdate: "live" },
  { id: "AMB-02", unit: "AMB-02", type: "ambulance", status: "available", location: "Station Bravo", personnel: 3, fuel: 88, battery: 90, lastUpdate: "live" },
  { id: "AMB-03", unit: "AMB-03", type: "ambulance", status: "available", location: "Station Delta", personnel: 2, fuel: 78, battery: 85, lastUpdate: "live" },
  { id: "FD-01", unit: "FD-01", type: "fire", status: "available", location: "Station Alpha", personnel: 6, fuel: 92, battery: 94, lastUpdate: "live" },
  { id: "FD-02", unit: "FD-02", type: "fire", status: "available", location: "Station Bravo", personnel: 6, fuel: 100, battery: 100, lastUpdate: "live" },
  { id: "PD-01", unit: "PD-01", type: "police", status: "available", location: "Patrol Zone A", personnel: 2, fuel: 86, battery: 95, lastUpdate: "live" },
  { id: "PD-02", unit: "PD-02", type: "police", status: "available", location: "Patrol Zone C", personnel: 2, fuel: 72, battery: 88, lastUpdate: "live" },
  { id: "MT-01", unit: "MT-01", type: "medical", status: "available", location: "Hospital District", personnel: 4, fuel: 90, battery: 100, lastUpdate: "live" },
];

const typeIcons = {
  ambulance: Heart,
  fire: Flame,
  police: Shield,
  medical: Truck,
};

const typeLabels = {
  ambulance: "Ambulance",
  fire: "Fire Unit",
  police: "Police",
  medical: "Medical Team",
};

const statusStyles = {
  available: "bg-success/20 text-success border-success/30",
  deployed: "bg-cyan/20 text-cyan border-cyan/30",
  returning: "bg-amber/20 text-amber border-amber/30",
  maintenance: "bg-muted text-muted-foreground border-muted",
};

const typeColors = {
  ambulance: "bg-success/20 text-success",
  fire: "bg-critical/20 text-critical",
  police: "bg-cyan/20 text-cyan",
  medical: "bg-amber/20 text-amber",
};

export default function ResourcesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const { incidents: rawIncidents = [] } = useLiveIncidents();

  const resources = useMemo<Resource[]>(() => {
    const incidents = Array.isArray(rawIncidents) ? rawIncidents : [];
    const assigned = new Set<string>();
    const updated = resourcePool.map((r) => ({ ...r }));
    incidents.slice(0, updated.length).forEach((inc: any, idx: number) => {
      const target = updated[idx];
      if (!target || assigned.has(target.id)) return;
      target.status = "deployed";
      target.assignedIncident = String(inc.incident_id ?? inc.id ?? "INC");
      target.location = String(inc.location ?? target.location);
      target.eta = idx % 2 === 0 ? "3 min" : "6 min";
      target.lastUpdate = "just now";
      assigned.add(target.id);
    });
    return updated;
  }, [rawIncidents]);

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.unit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || resource.type === filterType;
    const matchesStatus =
      filterStatus === "all" || resource.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const resourceStats = {
    total: resources.length,
    available: resources.filter((r) => r.status === "available").length,
    deployed: resources.filter((r) => r.status === "deployed").length,
    returning: resources.filter((r) => r.status === "returning").length,
    maintenance: resources.filter((r) => r.status === "maintenance").length,
  };

  return (
    <div className="flex h-full">
      {/* Left - Resource Table */}
      <div className="flex flex-1 flex-col border-r border-border">
        {/* Header */}
        <div className="border-b border-border p-4">
          <h1 className="text-lg font-semibold text-foreground">
            Resource Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Track and assign emergency response units
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4 border-b border-border p-4">
          <div className="rounded-lg border border-border bg-card p-3 text-center">
            <p className="text-2xl font-bold text-foreground">
              {resourceStats.total}
            </p>
            <p className="text-xs text-muted-foreground">Total Units</p>
          </div>
          <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-center">
            <p className="text-2xl font-bold text-success">
              {resourceStats.available}
            </p>
            <p className="text-xs text-success">Available</p>
          </div>
          <div className="rounded-lg border border-cyan/30 bg-cyan/10 p-3 text-center">
            <p className="text-2xl font-bold text-cyan">
              {resourceStats.deployed}
            </p>
            <p className="text-xs text-cyan">Deployed</p>
          </div>
          <div className="rounded-lg border border-amber/30 bg-amber/10 p-3 text-center">
            <p className="text-2xl font-bold text-amber">
              {resourceStats.returning}
            </p>
            <p className="text-xs text-amber">Returning</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/50 p-3 text-center">
            <p className="text-2xl font-bold text-muted-foreground">
              {resourceStats.maintenance}
            </p>
            <p className="text-xs text-muted-foreground">Maintenance</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4 border-b border-border p-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search units..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-border bg-input py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-cyan focus:outline-none focus:ring-1 focus:ring-cyan"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-cyan focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="ambulance">Ambulance</option>
              <option value="fire">Fire Unit</option>
              <option value="police">Police</option>
              <option value="medical">Medical Team</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-cyan focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="deployed">Deployed</option>
              <option value="returning">Returning</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        {/* Resource Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-4 font-medium">Unit</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Location</th>
                <th className="p-4 font-medium">Personnel</th>
                <th className="p-4 font-medium">Fuel</th>
                <th className="p-4 font-medium">Updated</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredResources.map((resource) => {
                const Icon = typeIcons[resource.type];
                return (
                  <tr
                    key={resource.id}
                    className={cn(
                      "border-b border-border transition-colors hover:bg-secondary/50",
                      selectedResource === resource.id && "bg-cyan/10"
                    )}
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg",
                            typeColors[resource.type]
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-mono font-medium text-foreground">
                          {resource.unit}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {typeLabels[resource.type]}
                    </td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-xs font-medium capitalize",
                          statusStyles[resource.status]
                        )}
                      >
                        {resource.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {resource.location}
                      </div>
                      {resource.assignedIncident && (
                        <span className="text-xs text-cyan">
                          {resource.assignedIncident}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-foreground">
                      {resource.personnel}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 rounded-full bg-secondary">
                          <div
                            className={cn(
                              "h-1.5 rounded-full",
                              resource.fuel > 70
                                ? "bg-success"
                                : resource.fuel > 40
                                  ? "bg-amber"
                                  : "bg-critical"
                            )}
                            style={{ width: `${resource.fuel}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {resource.fuel}%
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">
                      {resource.lastUpdate}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedResource(
                            selectedResource === resource.id
                              ? null
                              : resource.id
                          )
                        }
                        className="flex items-center gap-1 rounded-lg bg-cyan/20 px-3 py-1.5 text-xs font-medium text-cyan transition-colors hover:bg-cyan/30"
                      >
                        {resource.status === "available" ? (
                          <>
                            <UserPlus className="h-3 w-3" />
                            Assign
                          </>
                        ) : (
                          <>
                            <ChevronRight className="h-3 w-3" />
                            View
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right - Map and Quick Assign */}
      <aside className="w-96 bg-card/50 backdrop-blur flex flex-col">
        {/* Mini Map */}
        <div className="flex-1 relative border-b border-border">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `
                linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px)
              `,
              backgroundSize: "30px 30px",
            }}
          />

          {/* Resource markers on map */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
            <path d="M0 50 H100" stroke="rgba(0, 212, 255, 0.15)" strokeWidth="0.5" fill="none" />
            <path d="M50 0 V100" stroke="rgba(0, 212, 255, 0.15)" strokeWidth="0.5" fill="none" />
            {resources.map((resource, idx) => {
              const cx = 15 + (idx * 13) % 70;
              const cy = 20 + ((idx * 17) % 60);
              const color =
                resource.status === "available"
                  ? "#22c55e"
                  : resource.status === "deployed"
                    ? "#00d4ff"
                    : resource.status === "returning"
                      ? "#f59e0b"
                      : "#9ca3af";
              return (
                <circle key={resource.id} cx={cx} cy={cy} r="3" fill={color} opacity="0.85">
                  <title>{resource.unit} ({resource.status})</title>
                </circle>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="absolute bottom-4 left-4 rounded-lg bg-card/90 backdrop-blur border border-border p-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Unit Status
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-success" />
                <span className="text-xs text-muted-foreground">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-cyan" />
                <span className="text-xs text-muted-foreground">Deployed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-amber" />
                <span className="text-xs text-muted-foreground">Returning</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Assign Panel */}
        <div className="p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Quick Assign
          </h3>

          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">
                Select Unit
              </label>
              <select className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-cyan focus:outline-none">
                <option value="">Select available unit...</option>
                {resources
                  .filter((r) => r.status === "available")
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.unit} - {typeLabels[r.type]}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">
                Assign to Incident
              </label>
              <select className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-cyan focus:outline-none">
                <option value="">Select incident...</option>
                {(Array.isArray(rawIncidents) ? rawIncidents : []).map((inc: any, idx: number) => (
                  <option key={String(inc.incident_id ?? idx)} value={String(inc.incident_id ?? idx)}>
                    {String(inc.incident_id ?? "INC")} - {String(inc.summary ?? inc.title ?? "Incident")}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-cyan/90"
            >
              <Radio className="h-4 w-4" />
              Dispatch Unit
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="border-t border-border p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Recent Activity
          </h3>
          <div className="space-y-2">
            {resources
              .filter((r) => r.status !== "available")
              .slice(0, 3)
              .map((r) => (
                <div key={r.id} className="flex items-start gap-3 rounded-lg bg-card p-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan/20">
                    <Radio className="h-3 w-3 text-cyan" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-foreground">
                      <span className="font-medium">{r.unit}</span> {r.status} {r.assignedIncident ? `to ${r.assignedIncident}` : ""}
                    </p>
                    <p className="text-[10px] text-muted-foreground">just now</p>
                  </div>
                </div>
              ))}
            {resources.filter((r) => r.status !== "available").length === 0 && (
              <div className="rounded-lg bg-card p-3 text-xs text-muted-foreground">
                No active deployments.
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
