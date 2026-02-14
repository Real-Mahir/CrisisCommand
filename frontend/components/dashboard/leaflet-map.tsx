"use client";

import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import { useMapEvents } from "react-leaflet";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";


type UIIncident = {
  id: string;
  label: string;
  type: "critical" | "fire" | "medical" | "crowd" | "flood" | "earthquake" | "gas_leak" | "collision";
  severity: "critical" | "high" | "medium" | "low" | "emergency";
  severityScore?: number;
  lat: number;
  lng: number;
};

function severityColor(sev: UIIncident["severity"], score?: number) {
  if (score === 5) return "#111827"; // severity 5 black
  if (score === 4) return "#ef4444"; // severity 4 red
  if (score === 3) return "#f59e0b"; // severity 3 orange
  if (score === 2) return "#fbbf24"; // severity 2 yellow
  if (score === 1) return "#2563eb"; // severity 1 blue
  if (sev === "critical") return "#ef4444";
  if (sev === "high") return "#f59e0b";
  if (sev === "medium") return "#fbbf24";
  if (sev === "low") return "#2563eb";
  return "#7c3aed"; // emergency/unknown
}

function typeSymbol(t: UIIncident["type"]) {
  if (t === "fire") return "F";
  if (t === "collision") return "C";
  if (t === "crowd") return "CR";
  if (t === "flood") return "FL";
  if (t === "earthquake") return "EQ";
  if (t === "gas_leak") return "G";
  if (t === "medical") return "M";
  return "!";
}

function incidentIcon(incident: UIIncident, selected: boolean) {
  const c = severityColor(incident.severity, incident.severityScore);
  const size = selected ? 30 : 26;
  const glow = selected ? 0.45 : 0.3;
  const symbol = typeSymbol(incident.type);

  return L.divIcon({
    className: "",
    html: `
      <div style="
        width:${size}px;height:${size}px;border-radius:9999px;
        background:${c};
        border:1px solid rgba(6,16,24,0.6);
        box-shadow: 0 0 0 6px rgba(0,0,0,0.15),
                    0 0 14px rgba(0,0,0,0.35),
                    0 0 18px ${c}66,
                    0 0 28px rgba(0,0,0,${glow});
        display:flex;align-items:center;justify-content:center;
        font-size:${selected ? 10 : 9}px;font-weight:700;color:#061018;
        letter-spacing:0.5px;">
        ${symbol}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const youIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:28px;height:28px;border-radius:9999px;
      background:#22d3ee; border:1px solid rgba(0,0,0,0.4);
      box-shadow: 0 0 0 6px rgba(34,211,238,0.22), 0 0 18px rgba(34,211,238,0.30);
      display:flex;align-items:center;justify-content:center;
      font-size:10px;font-weight:700;color:#061018;">
      You
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export default function LeafletMap({
  center,
  zoom,
  userPos,
  incidents,
  selectedIncident,
  onSelectIncident,
  pickedLocation,
  onPickLocation,
}: {
  center: { lat: number; lng: number };
  zoom: number;
  userPos: { lat: number; lng: number } | null;
  incidents: UIIncident[];
  selectedIncident: string | null;
  onSelectIncident: (id: string | null) => void;
  pickedLocation?: { lat: number; lng: number } | null;
  onPickLocation?: (loc: { lat: number; lng: number }) => void;
}) {
  const tileUrl = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  const tileAttr =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  function ClickHandler() {
    useMapEvents({
      click: (e) => {
        if (onPickLocation) {
          onPickLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
        }
      },
    });
    return null;
  }

  return (
    <MapContainer center={[center.lat, center.lng]} zoom={zoom} zoomControl={false} style={{ width: "100%", height: "100%" }}>
      <TileLayer url={tileUrl} attribution={tileAttr} />
      <ClickHandler />

      {userPos && (
        <Marker position={[userPos.lat, userPos.lng]} icon={youIcon}>
          <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
            You
          </Tooltip>
        </Marker>
      )}

      {incidents.map((incident) => {
        const isSelected = selectedIncident === incident.id;
        const icon = incidentIcon(incident, isSelected);

        return (
          <Marker
            key={incident.id}
            position={[incident.lat, incident.lng]}
            icon={icon}
            eventHandlers={{
              click: () => onSelectIncident(isSelected ? null : incident.id),
            }}
          >
            <Tooltip direction="top" offset={[0, -12]} opacity={1}>
              {incident.label}
            </Tooltip>
          </Marker>
        );
      })}

      {pickedLocation && (
        <Marker
          position={[pickedLocation.lat, pickedLocation.lng]}
          icon={L.divIcon({
            className: "",
            html: `
              <div style="
                width:16px;height:16px;border-radius:9999px;
                background:#22d3ee;
                border:1px solid rgba(6,16,24,0.8);
                box-shadow: 0 0 0 6px rgba(34,211,238,0.18);
              "></div>
            `,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })}
        >
          <Tooltip direction="top" offset={[0, -10]} opacity={1}>
            Picked location
          </Tooltip>
        </Marker>
      )}
    </MapContainer>
  );
}
