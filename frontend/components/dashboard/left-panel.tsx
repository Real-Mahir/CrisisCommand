"use client";

import { useLiveInsights } from "@/hooks/useLiveData";
import React from "react"

import {
  Brain,
  TrendingUp,
  Clock,
  Activity,
  Wifi,
  Server,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  accentColor?: "cyan" | "amber" | "predictive";
}

function PanelCard({
  title,
  icon: Icon,
  children,
  collapsible = false,
  defaultCollapsed = false,
  accentColor = "cyan",
}: CardProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const accentStyles = {
    cyan: "border-l-cyan",
    amber: "border-l-amber",
    predictive: "border-l-predictive",
  };

  return (
    <div
      className={cn(
        "rounded border border-border bg-card/80 backdrop-blur border-l-2",
        accentStyles[accentColor]
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between p-3",
          collapsible && "cursor-pointer hover:bg-secondary/50"
        )}
        onClick={() => collapsible && setCollapsed(!collapsed)}
        onKeyDown={(e) => {
          if (collapsible && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            setCollapsed(!collapsed);
          }
        }}
        role={collapsible ? "button" : undefined}
        tabIndex={collapsible ? 0 : undefined}
      >
        <div className="flex items-center gap-2">
          <Icon
            className={cn(
              "h-4 w-4",
              accentColor === "cyan" && "text-cyan",
              accentColor === "amber" && "text-amber",
              accentColor === "predictive" && "text-predictive"
            )}
          />
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
        </div>
        {collapsible && (
          <span className="text-muted-foreground">
            {collapsed ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </span>
        )}
      </div>
      {!collapsed && <div className="border-t border-border p-3">{children}</div>}
    </div>
  );
}

interface InsightItemProps {
  text: string;
  confidence: number;
  type?: "info" | "warning" | "critical";
}

function InsightItem({ text, confidence, type = "info" }: InsightItemProps) {
  const typeStyles = {
    info: "text-cyan",
    warning: "text-amber",
    critical: "text-critical",
  };

  return (
    <div className="flex items-start gap-2 py-2 border-b border-border last:border-0">
      <div className={cn("mt-0.5 h-1.5 w-1.5 rounded-full", typeStyles[type])} />
      <div className="flex-1">
        <p className="text-xs text-foreground leading-relaxed">{text}</p>
        <div className="mt-1 flex items-center gap-2">
          <div className="h-1 flex-1 rounded-full bg-secondary">
            <div
              className={cn("h-1 rounded-full", typeStyles[type])}
              style={{ width: `${confidence}%`, backgroundColor: 'currentColor' }}
            />
          </div>
          <span className="text-[10px] text-muted-foreground">{confidence}%</span>
        </div>
      </div>
    </div>
  );
}

interface PredictionItemProps {
  label: string;
  eta: string;
  severity: "high" | "medium" | "low";
}

function PredictionItem({ label, eta, severity }: PredictionItemProps) {
  const severityStyles = {
    high: "bg-critical/20 text-critical border-critical/30",
    medium: "bg-amber/20 text-amber border-amber/30",
    low: "bg-cyan/20 text-cyan border-cyan/30",
  };

  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "rounded px-1.5 py-0.5 text-[10px] font-medium border",
            severityStyles[severity]
          )}
        >
          {severity.toUpperCase()}
        </div>
        <span className="text-xs text-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Clock className="h-3 w-3" />
        {eta}
      </div>
    </div>
  );
}

interface SystemItemProps {
  label: string;
  status: "online" | "degraded" | "offline";
  value?: string;
}

function SystemItem({ label, status, value }: SystemItemProps) {
  const statusStyles = {
    online: "bg-success",
    degraded: "bg-amber",
    offline: "bg-critical",
  };

  return (
    <div className="flex items-center justify-between py-1.5">
      <div className="flex items-center gap-2">
        <div className={cn("h-2 w-2 rounded-full", statusStyles[status])} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      {value && <span className="text-xs font-mono text-foreground">{value}</span>}
    </div>
  );
}

export function LeftPanel() {
  const { insights } = useLiveInsights();
  return (
    <aside className="absolute left-0 top-0 bottom-0 w-64 z-10 pointer-events-none">
      <div className="flex flex-col gap-5 p-4 pointer-events-auto">
        {/* AI Live Insights - Floating card */}
        <PanelCard title="AI Insights" icon={Brain} accentColor="cyan">
        {insights.slice(0, 4).map((i: any, idx: number) => (
        <InsightItem
          key={i.timestamp ?? idx}
          text={i.suggestion}
          confidence={Math.round((i.confidence ?? 0.75) * 100)}
          type={(i.confidence ?? 0.75) > 0.85 ? "critical" : "warning"}
        />
))}

        </PanelCard>

        {/* Predicted Impact - Collapsed by default */}
        <PanelCard
          title="Predictions"
          icon={TrendingUp}
          accentColor="predictive"
          collapsible
          defaultCollapsed
        >
          <PredictionItem
            label="Hospital capacity"
            eta="18 min"
            severity="high"
          />
          <PredictionItem
            label="Traffic gridlock"
            eta="32 min"
            severity="medium"
          />
        </PanelCard>

        {/* System Status - Collapsed by default */}
        <PanelCard
          title="System"
          icon={Activity}
          collapsible
          defaultCollapsed
          accentColor="cyan"
        >
          <div className="space-y-1">
            <SystemItem label="AI Models" status="online" value="5/5" />
            <SystemItem label="Sensors" status="degraded" value="94%" />
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border/50 pt-2">
            <div className="flex items-center gap-2">
              <Wifi className="h-3 w-3 text-cyan" />
              <span className="text-[10px] text-muted-foreground">Latency</span>
            </div>
            <span className="text-[10px] font-mono text-cyan">24ms</span>
          </div>
        </PanelCard>
      </div>
    </aside>
  );
}
