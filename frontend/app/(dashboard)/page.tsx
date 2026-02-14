"use client";

import { useState } from "react";
import { GoogleMap, Marker, OverlayView, useJsApiLoader } from "@react-google-maps/api";
import { CityMap } from "@/components/dashboard/city-map";
import { LeftPanel } from "@/components/dashboard/left-panel";
import { RightPanel } from "@/components/dashboard/right-panel";
// import { TimeSlider } from "@/components/dashboard/time-slider";

export default function DashboardPage() {
  const [selectedIncident, setSelectedIncident] = useState<string | null>(null);
  const [timeValue, setTimeValue] = useState(100);

  return (
    <div className="relative h-full overflow-hidden">
      {/* Full-bleed Map */}
      <CityMap
        selectedIncident={selectedIncident}
        onSelectIncident={setSelectedIncident}
      />

      {/* Floating Left Panel */}
      <LeftPanel />

      {/* Floating Right Panel */}
      <RightPanel
        selectedIncident={selectedIncident}
        onSelectIncident={setSelectedIncident}
      />

      {/* Time Slider - Centered at bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 w-full max-w-2xl px-8">
        {/* <TimeSlider value={timeValue} onChange={setTimeValue} /> */}
      </div>
    </div>
  );
}
