"use client";

import { useMemo, useState } from "react";
import {
  FileText,
  Download,
  Calendar,
  Filter,
  Search,
  Eye,
  Share2,
  Clock,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLiveIncidents } from "@/hooks/useLiveData";

interface Report {
  id: string;
  title: string;
  type: "incident" | "daily" | "weekly" | "monthly" | "custom";
  status: "completed" | "pending" | "draft";
  createdAt: string;
  author: string;
  incidents?: number;
  pages: number;
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const typeStyles = {
  incident: "bg-critical/20 text-critical border-critical/30",
  daily: "bg-cyan/20 text-cyan border-cyan/30",
  weekly: "bg-amber/20 text-amber border-amber/30",
  monthly: "bg-predictive/20 text-predictive border-predictive/30",
  custom: "bg-success/20 text-success border-success/30",
};

const statusStyles = {
  completed: "text-success",
  pending: "text-amber",
  draft: "text-muted-foreground",
};

const statusIcons = {
  completed: CheckCircle,
  pending: Clock,
  draft: FileText,
};

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const { incidents: rawIncidents = [] } = useLiveIncidents();

  const reports = useMemo<Report[]>(() => {
    const incidents = Array.isArray(rawIncidents) ? rawIncidents : [];
    const today = new Date();
    const daily: Report = {
      id: "RPT-DAILY",
      title: `Daily Operations Report - ${formatDate(today)}`,
      type: "daily",
      status: "completed",
      createdAt: formatDate(today),
      author: "System",
      incidents: incidents.length,
      pages: Math.max(3, Math.min(20, Math.ceil(incidents.length / 5))),
    };
    const weekly: Report = {
      id: "RPT-WEEKLY",
      title: `Weekly Summary - Week ${Math.ceil(today.getDate() / 7)}`,
      type: "weekly",
      status: "completed",
      createdAt: formatDate(today),
      author: "System",
      incidents: incidents.length,
      pages: Math.max(5, Math.min(30, Math.ceil(incidents.length / 3))),
    };
    const incidentReports: Report[] = incidents.map((it: any, idx: number) => ({
      id: `RPT-INC-${idx + 1}`,
      title: `Incident Report - ${it.summary ?? it.title ?? it.message ?? "Incident"}`,
      type: "incident",
      status: "completed",
      createdAt: formatDate(today),
      author: it.reporter ?? "Operator",
      incidents: 1,
      pages: Math.max(2, Math.min(12, 2 + idx % 5)),
    }));

    return [daily, weekly, ...incidentReports];
  }, [rawIncidents]);

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || report.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="h-full overflow-y-auto bg-background p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">
            View and generate operational reports
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg bg-cyan px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-cyan/90"
        >
          <FileText className="h-4 w-4" />
          Generate Report
        </button>
      </div>

      {/* Quick Stats */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan/20">
              <FileText className="h-5 w-5 text-cyan" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {reports.length}
              </p>
              <p className="text-xs text-muted-foreground">Total Reports</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/20">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {reports.filter((r) => r.status === "completed").length}
              </p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber/20">
              <Clock className="h-5 w-5 text-amber" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {reports.filter((r) => r.status === "pending").length}
              </p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-critical/20">
              <AlertTriangle className="h-5 w-5 text-critical" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {reports.filter((r) => r.type === "incident").length}
              </p>
              <p className="text-xs text-muted-foreground">Incident Reports</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search reports..."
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
            <option value="incident">Incident</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="custom">Custom</option>
          </select>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground"
          >
            <Calendar className="h-4 w-4" />
            Date Range
          </button>
        </div>
      </div>

      {/* Reports List */}
      <div className="rounded-lg border border-border bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="p-4 font-medium">Report</th>
              <th className="p-4 font-medium">Type</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Created</th>
              <th className="p-4 font-medium">Author</th>
              <th className="p-4 font-medium">Pages</th>
              <th className="p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map((report) => {
              const StatusIcon = statusIcons[report.status];
              return (
                <tr
                  key={report.id}
                  className="border-b border-border last:border-0 hover:bg-secondary/50"
                >
                  <td className="p-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {report.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {report.id}
                        {report.incidents && ` • ${report.incidents} incidents`}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-xs font-medium capitalize",
                        typeStyles[report.type]
                      )}
                    >
                      {report.type}
                    </span>
                  </td>
                  <td className="p-4">
                    <div
                      className={cn(
                        "flex items-center gap-1.5",
                        statusStyles[report.status]
                      )}
                    >
                      <StatusIcon className="h-4 w-4" />
                      <span className="text-sm capitalize">{report.status}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {report.createdAt}
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {report.author}
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {report.pages > 0 ? `${report.pages} pages` : "-"}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        title="Download"
                        disabled={report.status !== "completed"}
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        title="Share"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
