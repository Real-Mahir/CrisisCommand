"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getLiveIncidents, getLiveInsights } from "@/lib/backend";

export function useLiveIncidents(pollMs = 2000) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const refreshTimer = useRef<number | null>(null);
  const hiddenIds = useRef<Set<string>>(new Set());
  const dataRef = useRef<any[]>([]);
  const cacheKey = "cc_incident_cache";
  const BASE = useMemo(
    () => process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000",
    []
  );
  const WS_BASE = useMemo(() => BASE.replace(/^http/, "ws"), [BASE]);

  useEffect(() => {
    let alive = true;
    let ws: WebSocket | null = null;
    let wsDisabledUntil = 0;

    // hydrate from cache so tab switches don't clear data
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || "[]");
      if (Array.isArray(cached) && cached.length > 0) {
        const filtered = cached.filter(
          (it: any) => !hiddenIds.current.has(String(it.incident_id ?? it.id))
        );
        setData(filtered);
        dataRef.current = filtered;
      }
    } catch {
      // ignore cache errors
    }

    async function tick() {
      const start = performance.now();
      try {
        const res = await getLiveIncidents(false);
        const list = Array.isArray(res.incidents) ? res.incidents : [];
        const filtered = list.filter(
          (it: any) => !hiddenIds.current.has(String(it.incident_id ?? it.id))
        );
        if (alive) {
          setData(filtered);
          dataRef.current = filtered;
          try {
            localStorage.setItem(cacheKey, JSON.stringify(filtered));
          } catch {
            // ignore cache errors
          }
        }
        if (alive) {
          const ids = filtered
            .map((it: any) => String(it.incident_id ?? it.id))
            .slice(0, 5);
          console.log(
            "[CrisisCommand] incidents update",
            new Date().toISOString(),
            "count=" + filtered.length,
            "ids=" + ids.join(",")
          );
        }
      } catch {
        // keep last known data on failure
      } finally {
        if (alive) {
          setLoading(false);
          setLatencyMs(Math.round(performance.now() - start));
          setLastUpdated(Date.now());
        }
      }
    }

    function scheduleRefresh() {
      if (refreshTimer.current) return;
      refreshTimer.current = window.setTimeout(() => {
        refreshTimer.current = null;
        tick();
      }, 150);
    }

    tick();
    const id = setInterval(tick, pollMs);

    async function openWsIfHealthy() {
      if (Date.now() < wsDisabledUntil) return;
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1500);
        const r = await fetch(`${BASE}/health`, { cache: "no-store", signal: ctrl.signal });
        clearTimeout(t);
        if (!r.ok) return;
      } catch {
        return;
      }
      try {
        ws = new WebSocket(`${WS_BASE}/ws/events`);
        ws.onmessage = (evt) => {
          try {
            const payload = JSON.parse(evt.data || "{}");
            if (payload.type === "snapshot" || payload.type === "event") {
              scheduleRefresh();
            }
          } catch {
            // ignore malformed messages
          }
        };
        ws.onclose = () => {
          wsDisabledUntil = Date.now() + 10_000;
        };
        ws.onerror = () => {
          wsDisabledUntil = Date.now() + 10_000;
        };
      } catch {
        // ignore websocket failures; polling remains active
      }
    }

    openWsIfHealthy();

    const removeHandler = (evt: any) => {
      const id = evt?.detail?.id;
      if (!id) return;
      hiddenIds.current.add(String(id));
      try {
        const stored = JSON.parse(localStorage.getItem("cc_hidden_incidents") || "[]");
        if (!stored.includes(id)) {
          localStorage.setItem("cc_hidden_incidents", JSON.stringify([...stored, id]));
        }
      } catch {
        // ignore storage errors
      }
      setData((prev) => prev.filter((it: any) => String(it.incident_id ?? it.id) !== String(id)));
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey) || "[]");
        const next = Array.isArray(cached)
          ? cached.filter((it: any) => String(it.incident_id ?? it.id) !== String(id))
          : [];
        localStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {
        // ignore cache errors
      }
    };

    try {
      const stored = JSON.parse(localStorage.getItem("cc_hidden_incidents") || "[]");
      stored.forEach((id: string) => hiddenIds.current.add(String(id)));
    } catch {
      // ignore storage errors
    }

    const logInterval = window.setInterval(() => {
      const current = dataRef.current || [];
      const ids = current.map((it: any) => String(it.incident_id ?? it.id)).slice(0, 5);
      console.log(
        "[CrisisCommand] incidents tick",
        new Date().toISOString(),
        "count=" + current.length,
        "ids=" + ids.join(",")
      );
    }, 1000);
    window.addEventListener("cc:incident-removed", removeHandler as EventListener);

    return () => {
      alive = false;
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = null;
      }
      if (ws) ws.close();
      clearInterval(logInterval);
      window.removeEventListener("cc:incident-removed", removeHandler as EventListener);
      clearInterval(id);
    };
  }, [pollMs, WS_BASE]);

  return { incidents: data, loading, latencyMs, lastUpdated };
}

export function useLiveInsights(pollMs = 2000) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const refreshTimer = useRef<number | null>(null);
  const dataRef = useRef<any[]>([]);
  const BASE = useMemo(
    () => process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000",
    []
  );
  const WS_BASE = useMemo(() => BASE.replace(/^http/, "ws"), [BASE]);

  useEffect(() => {
    let alive = true;
    let ws: WebSocket | null = null;
    let wsDisabledUntil = 0;

    async function tick() {
      try {
        const res = await getLiveInsights();
        if (alive) {
          setData(res.insights || []);
          dataRef.current = res.insights || [];
        }
        if (alive) {
          console.log(
            "[CrisisCommand] insights update",
            new Date().toISOString(),
            "count=" + (res.insights || []).length
          );
        }
      } catch {
        // keep last known data on failure
      } finally {
        if (alive) setLoading(false);
      }
    }

    function scheduleRefresh() {
      if (refreshTimer.current) return;
      refreshTimer.current = window.setTimeout(() => {
        refreshTimer.current = null;
        tick();
      }, 150);
    }

    tick();
    const id = setInterval(tick, pollMs);

    async function openWsIfHealthy() {
      if (Date.now() < wsDisabledUntil) return;
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1500);
        const r = await fetch(`${BASE}/health`, { cache: "no-store", signal: ctrl.signal });
        clearTimeout(t);
        if (!r.ok) return;
      } catch {
        return;
      }
      try {
        ws = new WebSocket(`${WS_BASE}/ws/events`);
        ws.onmessage = (evt) => {
          try {
            const payload = JSON.parse(evt.data || "{}");
            if (payload.type === "snapshot" || payload.type === "event") {
              scheduleRefresh();
            }
          } catch {
            // ignore malformed messages
          }
        };
        ws.onclose = () => {
          wsDisabledUntil = Date.now() + 10_000;
        };
        ws.onerror = () => {
          wsDisabledUntil = Date.now() + 10_000;
        };
      } catch {
        // ignore websocket failures; polling remains active
      }
    }

    openWsIfHealthy();

    const logInterval = window.setInterval(() => {
      const current = dataRef.current || [];
      console.log(
        "[CrisisCommand] insights tick",
        new Date().toISOString(),
        "count=" + current.length
      );
    }, 1000);

    return () => {
      alive = false;
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = null;
      }
      if (ws) ws.close();
      clearInterval(logInterval);
      clearInterval(id);
    };
  }, [pollMs, WS_BASE]);

  return { insights: data, loading };
}
