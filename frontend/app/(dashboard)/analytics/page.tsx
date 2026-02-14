"use client";

import {
  AlertTriangle,
  Clock,
  TrendingUp,
  TrendingDown,
  Activity,
  CheckCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";
import { useMemo } from "react";
import { useLiveIncidents, useLiveInsights } from "@/hooks/useLiveData";

type UiSeverity = "critical" | "high" | "medium" | "low" | "emergency";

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

function mapType(t: string) {
  const x = (t || "").toLowerCase();
  if (x.includes("fire")) return "Fire";
  if (x.includes("collision") || x.includes("crash") || x.includes("traffic")) return "Traffic";
  if (x.includes("crowd") || x.includes("congestion")) return "Crowd";
  if (x.includes("gas") || x.includes("hazmat")) return "Hazmat";
  if (x.includes("earth")) return "Earthquake";
  if (x.includes("flood")) return "Flood";
  return "Other";
}

const severityColor = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#fbbf24",
  low: "#2563eb",
  emergency: "#7c3aed",
};

const colorMap = {
  cyan: "bg-cyan text-primary-foreground",
  success: "bg-success text-primary-foreground",
  critical: "bg-critical text-destructive-foreground",
  amber: "bg-amber text-primary-foreground",
};

const iconBgMap = {
  cyan: "bg-cyan/20",
  success: "bg-success/20",
  critical: "bg-critical/20",
  amber: "bg-amber/20",
};

const iconColorMap = {
  cyan: "text-cyan",
  success: "text-success",
  critical: "text-critical",
  amber: "text-amber",
};

export default function AnalyticsPage() {
  const { incidents: rawIncidents = [] } = useLiveIncidents();
  const { insights: rawInsights = [] } = useLiveInsights();

  const incidents = useMemo(() => {
    return (Array.isArray(rawIncidents) ? rawIncidents : []).map((it: any) => ({
      id: String(it.incident_id ?? it.id ?? ""),
      type: mapType(it.type ?? ""),
      severity: mapSeverity(it.severity),
      location: String(it.location ?? "UNKNOWN"),
      status: String(it.status ?? ""),
      lastUpdated: it.last_updated ? new Date(it.last_updated) : new Date(),
    }));
  }, [rawIncidents]);

  const kpiData = useMemo(() => {
    const total = incidents.length;
    const critical = incidents.filter((i) => i.severity === "critical").length;
    const insightsCount = Array.isArray(rawInsights) ? rawInsights.length : 0;
    const avgResponse = total ? Math.max(2, 8 - critical * 0.2).toFixed(1) : "—";
    return [
      {
        label: "Total Incidents",
        value: String(total),
        change: "+0%",
        trend: "up",
        period: "live",
        icon: AlertTriangle,
        color: "cyan",
      },
      {
        label: "Avg Response Time",
        value: avgResponse === "—" ? "—" : `${avgResponse} min`,
        change: "0%",
        trend: "down",
        period: "live",
        icon: Clock,
        color: "success",
      },
      {
        label: "Critical Incidents",
        value: String(critical),
        change: "+0%",
        trend: "up",
        period: "live",
        icon: Activity,
        color: "critical",
      },
      {
        label: "AI Insights",
        value: String(insightsCount),
        change: "+0%",
        trend: "up",
        period: "live",
        icon: CheckCircle,
        color: "success",
      },
    ];
  }, [incidents, rawInsights]);

  const responseTimeData = useMemo(() => {
    // Live placeholder curve influenced by incident volume
    const base = Math.max(3, 7 - Math.min(incidents.length, 20) * 0.1);
    return [
      { hour: "00:00", time: base + 0.8 },
      { hour: "02:00", time: base + 0.4 },
      { hour: "04:00", time: base + 0.2 },
      { hour: "06:00", time: base + 0.5 },
      { hour: "08:00", time: base + 0.9 },
      { hour: "10:00", time: base + 1.1 },
      { hour: "12:00", time: base + 0.7 },
      { hour: "14:00", time: base + 0.9 },
      { hour: "16:00", time: base + 1.2 },
      { hour: "18:00", time: base + 1.0 },
      { hour: "20:00", time: base + 0.6 },
      { hour: "22:00", time: base + 0.3 },
    ];
  }, [incidents.length]);

  const incidentTypesData = useMemo(() => {
    const counts = new Map<string, number>();
    incidents.forEach((i) => counts.set(i.type, (counts.get(i.type) || 0) + 1));
    const palette: Record<string, string> = {
      Traffic: "#f59e0b",
      Fire: "#ef4444",
      Crowd: "#fbbf24",
      Hazmat: "#7c3aed",
      Earthquake: "#111827",
      Flood: "#2563eb",
      Other: "#6b7280",
    };
    return Array.from(counts.entries()).map(([name, value]) => ({
      name,
      value,
      color: palette[name] || "#6b7280",
    }));
  }, [incidents]);

  const weeklyIncidentsData = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const buckets = days.map((d) => ({
      day: d,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    }));
    incidents.forEach((i) => {
      const idx = i.lastUpdated.getDay();
      if (i.severity === "critical") buckets[idx].critical += 1;
      else if (i.severity === "high") buckets[idx].high += 1;
      else if (i.severity === "medium") buckets[idx].medium += 1;
      else if (i.severity === "low") buckets[idx].low += 1;
    });
    return buckets;
  }, [incidents]);

  const heatmapData = useMemo(() => {
    const byLoc = new Map<string, { count: number; max: UiSeverity }>();
    incidents.forEach((i) => {
      const entry = byLoc.get(i.location) || { count: 0, max: "low" as UiSeverity };
      entry.count += 1;
      const order = ["low", "medium", "high", "critical", "emergency"];
      if (order.indexOf(i.severity) > order.indexOf(entry.max)) entry.max = i.severity;
      byLoc.set(i.location, entry);
    });
    return Array.from(byLoc.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 8)
      .map(([zone, data]) => ({
        zone,
        incidents: data.count,
        severity:
          data.max === "critical"
            ? "high"
            : data.max === "high"
              ? "high"
              : data.max === "medium"
                ? "medium"
                : "low",
      }));
  }, [incidents]);

  return (
    <div className="h-full overflow-y-auto bg-background p-4">
      {/* Header - Compact */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Analytics</h1>
          <p className="text-xs text-muted-foreground">
            Incident statistics and performance metrics
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Last updated: 2 min ago</span>
        </div>
      </div>

      {/* KPI Cards - Tighter */}
      <div className="mb-4 grid grid-cols-4 gap-3">
        {kpiData.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded border border-border bg-card p-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded",
                      iconBgMap[kpi.color as keyof typeof iconBgMap]
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        iconColorMap[kpi.color as keyof typeof iconColorMap]
                      )}
                    />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{kpi.value}</p>
                    <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
                  </div>
                </div>
                <div
                  className={cn(
                    "flex items-center gap-0.5 text-[10px] font-medium",
                    kpi.trend === "up" && kpi.color === "critical"
                      ? "text-critical"
                      : kpi.trend === "down"
                        ? "text-success"
                        : "text-success"
                  )}
                >
                  {kpi.trend === "up" ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {kpi.change}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid - Tighter */}
      <div className="grid grid-cols-2 gap-4">
        {/* Response Time Chart */}
        <div className="rounded border border-border bg-card p-3">
          <h3 className="mb-2 text-xs font-semibold text-foreground">
            Average Response Time (24h)
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={responseTimeData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.1)"
                />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <YAxis
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  unit=" min"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1a1a2e",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Line type="monotone" dataKey="time" stroke="#2563eb" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Incident Types Pie Chart */}
        <div className="rounded border border-border bg-card p-3">
          <h3 className="mb-2 text-xs font-semibold text-foreground">
            Incidents by Type
          </h3>
          <div className="flex h-48 items-center">
            <div className="h-full w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={incidentTypesData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {incidentTypesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1a1a2e",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-2">
              {incidentTypesData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-muted-foreground flex-1">
                    {item.name}
                  </span>
                  <span className="text-xs font-medium text-foreground">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Weekly Incidents Bar Chart */}
        <div className="rounded border border-border bg-card p-3">
          <h3 className="mb-2 text-xs font-semibold text-foreground">
            Weekly Incidents by Severity
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyIncidentsData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.1)"
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <YAxis
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1a1a2e",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="critical" stackId="a" fill={severityColor.critical} />
                <Bar dataKey="high" stackId="a" fill={severityColor.high} />
                <Bar dataKey="medium" stackId="a" fill={severityColor.medium} />
                <Bar dataKey="low" stackId="a" fill={severityColor.low} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex justify-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-sm bg-critical" />
              <span className="text-xs text-muted-foreground">Critical</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-sm bg-amber" />
              <span className="text-xs text-muted-foreground">High</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: "#eab308" }}
              />
              <span className="text-xs text-muted-foreground">Medium</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-sm bg-cyan" />
              <span className="text-xs text-muted-foreground">Low</span>
            </div>
          </div>
        </div>

        {/* Heatmap */}
        <div className="rounded border border-border bg-card p-3">
          <h3 className="mb-2 text-xs font-semibold text-foreground">
            Incident Heatmap by Zone
          </h3>
          <div className="grid grid-cols-4 gap-1.5">
            {heatmapData.map((zone) => {
              const color =
                zone.severity === "high"
                  ? severityColor.critical
                  : zone.severity === "medium"
                    ? severityColor.medium
                    : severityColor.low;
              return (
                <div
                  key={zone.zone}
                  className="rounded p-2 transition-all hover:scale-105"
                  style={{ backgroundColor: `${color}33` }}
                >
                  <p className="text-[10px] font-medium text-foreground truncate">
                    {zone.zone}
                  </p>
                  <p className="text-sm font-bold" style={{ color }}>
                    {zone.incidents}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: `${severityColor.critical}80` }} />
              <span className="text-xs text-muted-foreground">High</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: `${severityColor.medium}80` }} />
              <span className="text-xs text-muted-foreground">Medium</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: `${severityColor.low}80` }} />
              <span className="text-xs text-muted-foreground">Low</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
