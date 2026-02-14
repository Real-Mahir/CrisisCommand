"use client";

import { useLiveIncidents } from "@/hooks/useLiveData";
import { useEffect, useMemo, useState } from "react";
import { ZoomIn, ZoomOut, Locate, Layers } from "lucide-react";

import dynamic from "next/dynamic";

const LeafletMap = dynamic(() => import("./leaflet-map"), { ssr: false });

interface Incident {
  id: string;
  type: "critical" | "fire" | "medical" | "crowd" | "flood" | "earthquake" | "gas_leak" | "collision";
  severity: "critical" | "high" | "medium" | "low" | "emergency";
  label: string;
  severityScore?: number;
  lat: number;
  lng: number;
}

type CityKey = "hyderabad" | "chennai" | "bengaluru" | "mumbai";

const CITY_COORDS: Record<CityKey, { lat: number; lng: number; zoom: number }> = {
  hyderabad: { lat: 17.385, lng: 78.4867, zoom: 12 },
  chennai: { lat: 13.0827, lng: 80.2707, zoom: 12 },
  bengaluru: { lat: 12.9716, lng: 77.5946, zoom: 12 },
  mumbai: { lat: 19.076, lng: 72.8777, zoom: 12 },
};

interface CityMapProps {
  selectedIncident: string | null;
  onSelectIncident: (id: string | null) => void;
}

function parseLatLng(location?: string): { lat: number; lng: number } | null {
  if (!location) return null;
  const m = location.match(/(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)/);
  if (!m) return null;
  return { lat: Number(m[1]), lng: Number(m[3]) };
}

function normalizeIncidentType(t: string): Incident["type"] {
  const x = (t || "").toLowerCase();
  if (x.includes("fire") || x.includes("smoke")) return "fire";
  if (x.includes("medical") || x.includes("injury") || x.includes("ambulance")) return "medical";
  if (x.includes("crowd") || x.includes("riot") || x.includes("stampede")) return "crowd";
  if (x.includes("flood")) return "flood";
  if (x.includes("earth")) return "earthquake";
  if (x.includes("gas") || x.includes("hazmat")) return "gas_leak";
  if (x.includes("collision") || x.includes("accident") || x.includes("crash")) return "collision";
  return "critical";
}

function normalizeSeverity(s: any): Incident["severity"] {
  // Backend may send "HIGH/MEDIUM/LOW" or numbers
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

export function CityMap({ selectedIncident, onSelectIncident }: CityMapProps) {
  const [city, setCity] = useState<CityKey>("hyderabad");
  const [center, setCenter] = useState(CITY_COORDS.hyderabad);
  const [zoom, setZoom] = useState(CITY_COORDS.hyderabad.zoom);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [pickedLocation, setPickedLocation] = useState<{ lat: number; lng: number } | null>(null);

  const { incidents: rawIncidents = [] } = useLiveIncidents();

  // Only show incidents if backend has real "lat,lng" in `location`
  const incidents: Incident[] = useMemo(() => {
    return (Array.isArray(rawIncidents) ? rawIncidents : [])
      .map((it: any) => {
        const p = parseLatLng(it.location);
        if (!p) return null;

        return {
          id: String(it.incident_id ?? it.id ?? `${Date.now()}-${Math.random()}`),
          type: normalizeIncidentType(it.type ?? it.category ?? it.label ?? ""),
          severity: normalizeSeverity(it.severity),
          label: it.summary ?? it.title ?? it.message ?? "Incident",
          severityScore: typeof it.severity_score === "number" ? it.severity_score : undefined,
          lat: p.lat,
          lng: p.lng,
        } as Incident;
      })
      .filter(Boolean) as Incident[];
  }, [rawIncidents]);

  // Locate user once
  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(loc);
        setCenter({ ...loc, zoom: 13 });
        setZoom(13);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  // Change city
  useEffect(() => {
    const c = CITY_COORDS[city];
    setCenter(c);
    setZoom(c.zoom);
  }, [city]);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 1, 20));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 1, 2));
  const handleLocate = () => {
    if (!userPos) return;
    setCenter({ ...userPos, zoom: 13 });
    setZoom(13);
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      {/* MAP LAYER (always behind) */}
      <div className="absolute inset-0 z-0">
       <LeafletMap
    center={{ lat: center.lat, lng: center.lng }}
    zoom={zoom}
    userPos={userPos}
    incidents={incidents.map((i) => ({
      id: i.id,
      type: i.type,
      label: i.label,
      severity: i.severity,
      severityScore: i.severityScore,
      lat: i.lat,
      lng: i.lng,
    }))}
    selectedIncident={selectedIncident}
    onSelectIncident={onSelectIncident}
    pickedLocation={pickedLocation}
    onPickLocation={(loc) => {
      setPickedLocation(loc);
      try {
        const value = `${loc.lat.toFixed(6)},${loc.lng.toFixed(6)}`;
        localStorage.setItem("cc_last_location", value);
        window.dispatchEvent(
          new CustomEvent("cc:location-picked", { detail: { value, ...loc } })
        );
      } catch {
        // ignore storage failures
      }
    }}
  />
      </div>

      {/* UI LAYER (always above map) */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        {/* City selector */}
        <div className="pointer-events-auto absolute left-4 top-4 rounded bg-card/90 backdrop-blur border border-border px-3 py-2">
          <span className="text-xs text-muted-foreground">City:</span>
          <select
            className="ml-2 bg-transparent text-sm outline-none"
            value={city}
            onChange={(e) => setCity(e.target.value as CityKey)}
          >
            <option value="hyderabad">Hyderabad</option>
            <option value="chennai">Chennai</option>
            <option value="bengaluru">Bengaluru</option>
            <option value="mumbai">Mumbai</option>
          </select>
        </div>

        {/* Zoom + locate */}
        <div className="pointer-events-auto absolute right-4 top-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleZoomIn}
            className="flex h-9 w-9 items-center justify-center rounded bg-card border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleZoomOut}
            className="flex h-9 w-9 items-center justify-center rounded bg-card border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleLocate}
            className="flex h-9 w-9 items-center justify-center rounded bg-card border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title="Go to my location"
          >
            <Locate className="h-4 w-4" />
          </button>

          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded bg-card border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title="Layers (placeholder)"
          >
            <Layers className="h-4 w-4" />
          </button>
        </div>

        {/* Legend */}
        <div className="pointer-events-auto absolute left-4 bottom-4 rounded bg-card/90 backdrop-blur border border-border px-3 py-2">
          <p className="mb-2 text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
            Map Legend
          </p>
          <div className="mb-2 grid grid-cols-2 gap-2 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#2563eb] text-[8px] font-bold text-white">1</span>
              Severity 1 (Blue)
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#fbbf24] text-[8px] font-bold text-black">2</span>
              Severity 2 (Yellow)
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#f59e0b] text-[8px] font-bold text-black">3</span>
              Severity 3 (Orange)
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#ef4444] text-[8px] font-bold text-white">4</span>
              Severity 4 (Red)
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#111827] text-[8px] font-bold text-white">5</span>
              Severity 5 (Black)
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#7c3aed] text-[8px] font-bold text-white">!</span>
              Emergency / Unknown
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#ef4444] text-[8px] font-bold text-white">F</span>
              Fire
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#f59e0b] text-[8px] font-bold text-black">C</span>
              Collision
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#fbbf24] text-[8px] font-bold text-black">CR</span>
              Crowd
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#2563eb] text-[8px] font-bold text-white">FL</span>
              Flood
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#111827] text-[8px] font-bold text-white">EQ</span>
              Earthquake
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#7c3aed] text-[8px] font-bold text-white">G</span>
              Gas Leak
            </div>
          </div>
        </div>

        {/* Picked location helper */}
        {pickedLocation && (
          <div className="pointer-events-auto absolute right-4 bottom-4 rounded bg-card/90 backdrop-blur border border-border px-3 py-2 text-[10px] text-muted-foreground">
            <p className="mb-1 uppercase tracking-wide">Picked Location</p>
            <p className="text-foreground">
              {pickedLocation.lat.toFixed(6)}, {pickedLocation.lng.toFixed(6)}
            </p>
            <button
              type="button"
              onClick={() => {
                const value = `${pickedLocation.lat.toFixed(6)},${pickedLocation.lng.toFixed(6)}`;
                navigator.clipboard?.writeText(value);
              }}
              className="mt-1 rounded border border-border px-2 py-0.5 text-[10px] text-muted-foreground hover:text-foreground"
            >
              Copy to clipboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
