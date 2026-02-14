"use client";

import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface TimeSliderProps {
  value: number;
  onChange: (value: number) => void;
}

export function TimeSlider({ value, onChange }: TimeSliderProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const formatTime = (val: number) => {
    const totalMinutes = Math.floor((val / 100) * 1440);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
  };

  return (
    <div className="mb-6 flex items-center gap-4 rounded-lg bg-card/80 backdrop-blur-md border border-border/50 px-4 py-3 shadow-lg">
      {/* Playback Controls */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 10))}
          className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <SkipBack className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded transition-colors",
            isPlaying
              ? "bg-cyan text-primary-foreground"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onChange(Math.min(100, value + 10))}
          className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <SkipForward className="h-4 w-4" />
        </button>
      </div>

      {/* Time Display */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">00:00</span>
        <div className="relative w-64">
          <input
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-1 w-full cursor-pointer appearance-none rounded-full bg-secondary [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan"
          />
          <div
            className="pointer-events-none absolute top-0 left-0 h-1 rounded-full bg-cyan"
            style={{ width: `${value}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground">24:00</span>
      </div>

      {/* Current Time */}
      <div className="flex items-center gap-2 border-l border-border pl-4">
        <span className="text-xs text-muted-foreground">Current:</span>
        <span className="text-sm font-mono text-cyan">{formatTime(value)}</span>
      </div>

      {/* Live Indicator */}
      {value === 100 && (
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs font-medium text-success">LIVE</span>
        </div>
      )}
    </div>
  );
}
