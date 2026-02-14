"use client";

import React from "react"

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Map,
  AlertTriangle,
  BarChart3,
  Play,
  Truck,
  FileText,
  Bell,
  User,
  Activity,
  Wifi,
  Clock,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLiveIncidents } from "@/hooks/useLiveData";

const navigation = [
  { name: "Live Map", href: "/", icon: Map },
  { name: "Incidents", href: "/incidents", icon: AlertTriangle },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Simulations", href: "/simulations", icon: Play },
  { name: "Resources", href: "/resources", icon: Truck },
  { name: "Reports", href: "/reports", icon: FileText },
];

function SystemStatusStrip() {
  const { incidents, latencyMs, lastUpdated } = useLiveIncidents();
  const critical = incidents.filter((i: any) => {
    const s = i.severity_score ?? i.severity;
    if (typeof s === "number") return s >= 4;
    return String(s).toUpperCase() === "CRITICAL";
  }).length;
  const [backendOnline, setBackendOnline] = React.useState(true);

  React.useEffect(() => {
    let alive = true;
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
    async function ping() {
      try {
        const r = await fetch(`${base}/health`, { cache: "no-store" });
        if (alive) setBackendOnline(r.ok);
      } catch {
        if (alive) setBackendOnline(false);
      }
    }
    ping();
    const id = setInterval(ping, 5000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  const active = incidents.filter((i: any) => String(i.status || "").toLowerCase() !== "resolved").length;
  return (
    <div className="border-b border-border bg-secondary/50">
      {!backendOnline && (
        <div className="flex items-center justify-between bg-critical/20 px-6 py-1 text-[11px] text-critical">
          <span>Backend offline — incidents will not update.</span>
          <span className="text-[10px] text-muted-foreground">
            Check `NEXT_PUBLIC_BACKEND_URL` or restart backend
          </span>
        </div>
      )}
      <div className="flex h-8 items-center justify-between px-6 text-xs">
        <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Activity className="h-3 w-3 text-success" />
          <span className="text-muted-foreground">System Health:</span>
          <span className="font-medium text-success">Operational</span>
        </div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-3 w-3 text-critical" />
          <span className="text-muted-foreground">Critical:</span>
          <span className="font-medium text-critical">{critical}</span>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="h-3 w-3 text-amber" />
          <span className="text-muted-foreground">Active:</span>
          <span className="font-medium text-amber">{active}</span>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Wifi className="h-3 w-3 text-cyan" />
          <span className="text-muted-foreground">Latency:</span>
          <span className="font-mono text-cyan">
            {latencyMs != null ? `${latencyMs}ms` : "—"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground">Shift:</span>
          <span className="font-medium text-foreground">
            {lastUpdated ? "Live" : "Connecting"}
          </span>
        </div>
      </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { incidents } = useLiveIncidents();
  const [unread, setUnread] = React.useState(0);
  const prevCount = React.useRef(0);

  React.useEffect(() => {
    if (incidents.length > prevCount.current) {
      setUnread((u) => u + (incidents.length - prevCount.current));
    }
    prevCount.current = incidents.length;
  }, [incidents.length]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Top Navigation */}
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-6">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-cyan/20">
              <Shield className="h-5 w-5 text-cyan" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-foreground">
              CrisisCommand
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-cyan/10 text-cyan"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="relative rounded p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            onClick={() => setUnread(0)}
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-critical text-[10px] font-bold text-destructive-foreground animate-pulse">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan/20">
              <User className="h-4 w-4 text-cyan" />
            </div>
            <span className="hidden lg:inline">Operator</span>
          </Link>
        </div>
      </header>

      {/* System Status Strip */}
      <SystemStatusStrip />

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
