"use client";

import React from "react";

import { useMemo, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Building,
  Droplets,
  Flame,
  Users,
  Clock,
  TrendingUp,
  Hospital,
  Truck,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLiveIncidents } from "@/hooks/useLiveData";

interface Scenario {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  severity: "extreme" | "severe" | "moderate";
}

const baseScenarioMeta: Record<string, { name: string; description: string; icon: React.ComponentType<{ className?: string }> }> = {
  earthquake: { name: "Earthquake", description: "Seismic event simulation", icon: Building },
  flood: { name: "Flash Flood", description: "Urban flooding simulation", icon: Droplets },
  fire: { name: "Wildfire", description: "Large-scale fire simulation", icon: Flame },
  crowd: { name: "Mass Gathering", description: "Crowd congestion simulation", icon: Users },
  gas_leak: { name: "Chemical Spill", description: "Gas leak / hazmat simulation", icon: AlertTriangle },
  collision: { name: "Traffic Collision", description: "Multi-vehicle collision simulation", icon: Truck },
};

interface SimulationParams {
  intensity: number;
  duration: number;
  populationDensity: number;
  responseDelay: number;
  resourceAvailability: number;
}

interface ImpactPrediction {
  label: string;
  value: string;
  severity: "critical" | "high" | "medium" | "low";
  icon: React.ComponentType<{ className?: string }>;
}

export default function SimulationsPage() {
  const [selectedScenario, setSelectedScenario] = useState<string>("earthquake");
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const { incidents: rawIncidents = [] } = useLiveIncidents();
  const [params, setParams] = useState<SimulationParams>({
    intensity: 70,
    duration: 60,
    populationDensity: 50,
    responseDelay: 5,
    resourceAvailability: 80,
  });

  const scenarios = useMemo<Scenario[]>(() => {
    const incidents = Array.isArray(rawIncidents) ? rawIncidents : [];
    const counts = new Map<string, number>();
    incidents.forEach((inc: any) => {
      const type = String(inc.type || "").toLowerCase();
      const key =
        type.includes("earth") ? "earthquake" :
        type.includes("flood") ? "flood" :
        type.includes("fire") ? "fire" :
        type.includes("crowd") ? "crowd" :
        type.includes("gas") || type.includes("hazmat") ? "gas_leak" :
        type.includes("collision") || type.includes("crash") || type.includes("traffic") ? "collision" :
        "fire";
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    const items = Array.from(counts.entries()).map(([id, count]) => {
      const meta = baseScenarioMeta[id] || baseScenarioMeta.fire;
      const severity = count >= 5 ? "extreme" : count >= 2 ? "severe" : "moderate";
      return {
        id,
        name: meta.name,
        description: `${meta.description} (${count} live signals)`,
        icon: meta.icon,
        severity,
      } as Scenario;
    });
    return items.length ? items : [
      { id: "earthquake", name: "Earthquake", description: "Seismic event simulation", icon: Building, severity: "moderate" },
      { id: "flood", name: "Flash Flood", description: "Urban flooding simulation", icon: Droplets, severity: "moderate" },
      { id: "fire", name: "Wildfire", description: "Large-scale fire simulation", icon: Flame, severity: "moderate" },
      { id: "crowd", name: "Mass Gathering", description: "Crowd congestion simulation", icon: Users, severity: "moderate" },
      { id: "gas_leak", name: "Chemical Spill", description: "Gas leak / hazmat simulation", icon: AlertTriangle, severity: "moderate" },
    ];
  }, [rawIncidents]);

  const impactPredictions: ImpactPrediction[] = useMemo(() => {
    const count = Array.isArray(rawIncidents) ? rawIncidents.length : 0;
    const casualtyBase = Math.max(5, Math.floor(count * (params.intensity / 20)));
    return [
      {
        label: "Estimated Casualties",
        value: `${casualtyBase}-${casualtyBase + 20}`,
        severity: count >= 5 ? "critical" : "high",
        icon: Users,
      },
      {
        label: "Hospital Capacity",
        value: count >= 5 ? "Exceeded in 35min" : "Stable",
        severity: count >= 5 ? "critical" : "medium",
        icon: Hospital,
      },
      {
        label: "Infrastructure Damage",
        value: `${Math.max(3, Math.floor(count * 3))} facilities`,
        severity: count >= 3 ? "high" : "medium",
        icon: Building,
      },
      {
        label: "Resource Depletion",
        value: `${Math.max(2, Math.floor(8 - count * 0.5))} hours`,
        severity: count >= 4 ? "high" : "medium",
        icon: Truck,
      },
      {
        label: "Evacuation Required",
        value: `${Math.max(500, count * 1000)} residents`,
        severity: count >= 4 ? "high" : "medium",
        icon: ShieldAlert,
      },
    ];
  }, [rawIncidents, params.intensity]);

  const affectedInfrastructure = [
    { name: "Power Grid Sector A", status: "critical", coverage: "15%" },
    { name: "Water Treatment Plant", status: "warning", coverage: "65%" },
    { name: "Highway 101 Bridge", status: "critical", coverage: "0%" },
    { name: "Metro Line 3", status: "warning", coverage: "40%" },
    { name: "Hospital District", status: "stable", coverage: "85%" },
    { name: "Emergency Services HQ", status: "stable", coverage: "100%" },
  ];

  const handleRunSimulation = () => {
    setIsRunning(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          return 100;
        }
        return prev + 2;
      });
    }, 100);
  };

  const handleReset = () => {
    setIsRunning(false);
    setProgress(0);
  };

  const severityStyles = {
    critical: "text-[#ef4444]",
    high: "text-[#f59e0b]",
    medium: "text-[#fbbf24]",
    low: "text-[#2563eb]",
  };

  const statusStyles = {
    critical: "bg-critical/20 text-critical border-critical/30",
    warning: "bg-amber/20 text-amber border-amber/30",
    stable: "bg-success/20 text-success border-success/30",
  };

  return (
    <div className="relative h-full overflow-hidden">
      {/* Left Panel - Floating Scenario Controls */}
      <aside className="absolute left-0 top-0 bottom-0 w-64 z-10 pointer-events-none">
        <div className="p-4 pointer-events-auto">
          <div className="rounded-lg border border-border/50 bg-card/80 backdrop-blur-md shadow-lg">
            <div className="px-3 py-2 border-b border-border/50">
              <h2 className="text-xs font-semibold text-foreground">Simulations</h2>
            </div>

            {/* Scenario Selection - Compact grid */}
            <div className="p-3 border-b border-border">
              <h3 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Scenario
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {scenarios.map((scenario) => {
                  const Icon = scenario.icon;
                  return (
                    <button
                      key={scenario.id}
                      type="button"
                      onClick={() => setSelectedScenario(scenario.id)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded border p-2 text-center transition-colors",
                        selectedScenario === scenario.id
                          ? "border-cyan bg-cyan/10"
                          : "border-border hover:bg-secondary/50"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          scenario.severity === "extreme" && "text-critical",
                          scenario.severity === "severe" && "text-amber",
                          scenario.severity === "moderate" && "text-cyan"
                        )}
                      />
                      <p className="text-[10px] font-medium text-foreground">
                        {scenario.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Parameters - Compact */}
            <div className="p-3">
              <h3 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Parameters
              </h3>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] text-muted-foreground">
                      Intensity
                    </label>
                    <span className="text-[10px] font-mono text-foreground">
                      {params.intensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={params.intensity}
                    onChange={(e) =>
                      setParams({ ...params, intensity: Number(e.target.value) })
                    }
                    className="w-full h-1 rounded-full bg-secondary appearance-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] text-muted-foreground">
                      Duration
                    </label>
                    <span className="text-[10px] font-mono text-foreground">
                      {params.duration}m
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="180"
                    value={params.duration}
                    onChange={(e) =>
                      setParams({ ...params, duration: Number(e.target.value) })
                    }
                    className="w-full h-1 rounded-full bg-secondary appearance-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] text-muted-foreground">
                      Population
                    </label>
                    <span className="text-[10px] font-mono text-foreground">
                      {params.populationDensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={params.populationDensity}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        populationDensity: Number(e.target.value),
                      })
                    }
                    className="w-full h-1 rounded-full bg-secondary appearance-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] text-muted-foreground">
                      Response Delay
                    </label>
                    <span className="text-[10px] font-mono text-foreground">
                      {params.responseDelay}m
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    value={params.responseDelay}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        responseDelay: Number(e.target.value),
                      })
                    }
                    className="w-full h-1 rounded-full bg-secondary appearance-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] text-muted-foreground">
                      Resources
                    </label>
                    <span className="text-[10px] font-mono text-foreground">
                      {params.resourceAvailability}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={params.resourceAvailability}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        resourceAvailability: Number(e.target.value),
                      })
                    }
                    className="w-full h-1 rounded-full bg-secondary appearance-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan"
                  />
                </div>
              </div>

              {/* Control Buttons */}
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={isRunning ? () => setIsRunning(false) : handleRunSimulation}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                    isRunning
                      ? "bg-amber text-primary-foreground"
                      : "bg-cyan text-primary-foreground hover:bg-cyan/90"
                  )}
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Run Simulation
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center justify-center rounded-lg border border-border bg-secondary px-3 py-2.5 text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              {/* Progress Bar */}
              {(isRunning || progress > 0) && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">Progress</span>
                    <span className="text-xs font-mono text-cyan">{progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-secondary">
                    <div
                      className="h-2 rounded-full bg-cyan transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Full-bleed Simulation Map */}
      <div className="absolute inset-0 bg-background">
        {/* Map with predictive overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />

        {/* City overlay with affected zones */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
          {/* Base roads */}
          <path
            d="M0 50 H100"
            stroke="rgba(0, 212, 255, 0.15)"
            strokeWidth="0.5"
            fill="none"
          />
          <path
            d="M50 0 V100"
            stroke="rgba(0, 212, 255, 0.15)"
            strokeWidth="0.5"
            fill="none"
          />

          {/* Affected zones - predictive overlay */}
          {progress > 0 && (
            <>
              <circle
                cx="45"
                cy="45"
                r={15 + (progress / 100) * 20}
                fill="rgba(239, 68, 68, 0.15)"
                stroke="rgba(239, 68, 68, 0.4)"
                strokeWidth="0.5"
                strokeDasharray="2 2"
              />
              <circle
                cx="45"
                cy="45"
                r={10 + (progress / 100) * 10}
                fill="rgba(239, 68, 68, 0.25)"
                stroke="rgba(239, 68, 68, 0.6)"
                strokeWidth="0.5"
              />
              <circle
                cx="45"
                cy="45"
                r="5"
                fill="rgba(239, 68, 68, 0.5)"
                className={isRunning ? "animate-pulse" : ""}
              />

              {/* Secondary affected areas */}
              <circle
                cx="65"
                cy="35"
                r={5 + (progress / 100) * 8}
                fill="rgba(245, 158, 11, 0.2)"
                stroke="rgba(245, 158, 11, 0.4)"
                strokeWidth="0.3"
              />
              <circle
                cx="30"
                cy="60"
                r={3 + (progress / 100) * 6}
                fill="rgba(245, 158, 11, 0.2)"
                stroke="rgba(245, 158, 11, 0.4)"
                strokeWidth="0.3"
              />
            </>
          )}

          {/* Infrastructure markers */}
          <g transform="translate(25, 60)">
            <rect
              x="-3"
              y="-3"
              width="6"
              height="6"
              fill="rgba(34, 197, 94, 0.3)"
              stroke="rgba(34, 197, 94, 0.5)"
              strokeWidth="0.2"
            />
            <text
              x="0"
              y="0.5"
              textAnchor="middle"
              fontSize="3"
              fill="rgba(34, 197, 94, 0.8)"
            >
              H
            </text>
          </g>
          <g transform="translate(75, 50)">
            <rect
              x="-3"
              y="-3"
              width="6"
              height="6"
              fill="rgba(239, 68, 68, 0.3)"
              stroke="rgba(239, 68, 68, 0.5)"
              strokeWidth="0.2"
            />
            <text
              x="0"
              y="0.5"
              textAnchor="middle"
              fontSize="3"
              fill="rgba(239, 68, 68, 0.8)"
            >
              F
            </text>
          </g>
        </svg>

        {/* Simulation info overlay - centered top */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-lg bg-card/80 backdrop-blur-md border border-border/50 px-4 py-2 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-[#7c3aed] animate-pulse" />
              <span className="text-xs font-medium text-foreground">
                {scenarios.find((s) => s.id === selectedScenario)?.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span className="text-xs font-mono">
                T+{Math.floor((progress / 100) * params.duration)}m
              </span>
            </div>
          </div>
        </div>

        {/* Legend - bottom center */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-lg bg-card/80 backdrop-blur-md border border-border/50 px-4 py-2 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#ef4444" }} />
              <span className="text-[10px] text-muted-foreground">Severe</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#f59e0b" }} />
              <span className="text-[10px] text-muted-foreground">Moderate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#2563eb" }} />
              <span className="text-[10px] text-muted-foreground">Low</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Floating Predictions */}
      <aside className="absolute right-0 top-0 bottom-0 w-64 z-10 pointer-events-none">
        <div className="p-4 pointer-events-auto">
          <div className="rounded-lg border border-border/50 bg-card/80 backdrop-blur-md shadow-lg">
            <div className="px-3 py-2 border-b border-border/50">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-3 w-3 text-predictive" />
                <h3 className="text-xs font-semibold text-foreground">
                  Predictions
                </h3>
              </div>
            </div>

            {/* Impact Cards - Compact list */}
            <div className="p-3 border-b border-border">
              <div className="space-y-2">
                {impactPredictions.slice(0, 3).map((prediction) => {
                  const Icon = prediction.icon;
                  return (
                    <div
                      key={prediction.label}
                      className="flex items-center gap-2 rounded border border-border bg-card/50 p-2"
                    >
                      <Icon
                        className={cn(
                          "h-3.5 w-3.5 flex-shrink-0",
                          severityStyles[prediction.severity]
                        )}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-muted-foreground truncate">
                          {prediction.label}
                        </p>
                        <p
                          className={cn(
                            "text-xs font-semibold",
                            severityStyles[prediction.severity]
                          )}
                        >
                          {prediction.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Affected Infrastructure - Compact */}
            <div className="p-3 border-b border-border">
              <h3 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Infrastructure
              </h3>
              <div className="space-y-1.5">
                {affectedInfrastructure.slice(0, 4).map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between"
                  >
                    <p className="text-[10px] text-foreground truncate flex-1">
                      {item.name}
                    </p>
                    <span
                      className={cn(
                        "ml-2 rounded px-1.5 py-0.5 text-[9px] font-medium uppercase",
                        statusStyles[item.status as keyof typeof statusStyles]
                      )}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline - Compact */}
            <div className="p-3">
              <h3 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Timeline
              </h3>
              <div className="relative">
                <div className="absolute left-1.5 top-0 h-full w-px bg-border" />
                <div className="space-y-2">
                  <div className="relative flex gap-2 pl-5">
                    <div className="absolute left-0 top-0.5 h-2.5 w-2.5 rounded-full bg-critical" />
                    <div>
                      <p className="text-[10px] font-medium text-critical">T+0</p>
                      <p className="text-[10px] text-muted-foreground">Initial impact</p>
                    </div>
                  </div>
                  <div className="relative flex gap-2 pl-5">
                    <div className="absolute left-0 top-0.5 h-2.5 w-2.5 rounded-full bg-amber" />
                    <div>
                      <p className="text-[10px] font-medium text-amber">T+35m</p>
                      <p className="text-[10px] text-muted-foreground">Capacity exceeded</p>
                    </div>
                  </div>
                  <div className="relative flex gap-2 pl-5">
                    <div className="absolute left-0 top-0.5 h-2.5 w-2.5 rounded-full bg-cyan" />
                    <div>
                      <p className="text-[10px] font-medium text-cyan">T+60m</p>
                      <p className="text-[10px] text-muted-foreground">Stabilizes</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
