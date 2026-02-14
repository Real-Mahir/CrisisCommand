const API = "http://127.0.0.1:8000";

const eventsList = document.getElementById("eventsList");
const incidentsView = document.getElementById("incidentsView");
const insightsView = document.getElementById("insightsView");
const backendStatus = document.getElementById("backendStatus");
const pauseToggle = document.getElementById("pauseToggle");
const compactToggle = document.getElementById("compactToggle");
const refreshBtn = document.getElementById("refreshBtn");
const lastUpdated = document.getElementById("lastUpdated");

let paused = false;

function setBackendStatus(text, ok) {
  backendStatus.textContent = text;
  backendStatus.classList.toggle("ok", Boolean(ok));
  backendStatus.classList.toggle("bad", ok === false);
}

function updateLastUpdated() {
  const now = new Date();
  lastUpdated.textContent = `Last updated: ${now.toLocaleTimeString()}`;
}

function renderEvent(ev) {
  const item = document.createElement("div");
  item.className = "list-item";
  const title = ev.event_type || "event";
  const message = ev.message || "";
  const location = ev.location || "";
  const severity = ev.severity || "";
  const time = ev.timestamp_ms || "";
  item.innerHTML = `
    <div class="list-title">${title}</div>
    <div class="list-body">${message}</div>
    <div class="list-meta">location=${location} severity=${severity} time=${time}</div>
  `;
  eventsList.appendChild(item);
}

function renderIncidents(data) {
  incidentsView.innerHTML = "";
  if (!data || data.count === 0) {
    incidentsView.textContent = "No active incidents";
    return;
  }

  data.incidents.forEach((inc) => {
    const div = document.createElement("div");
    div.className = "panel-item";
    div.innerHTML = `
      <div class="panel-title">${(inc.type || "incident").toUpperCase()} - ${inc.location || "UNKNOWN"}</div>
      <div class="panel-meta">Severity: ${inc.severity || "UNKNOWN"}</div>
      <div class="panel-body">${inc.summary || ""}</div>
    `;
    incidentsView.appendChild(div);
  });
}

function renderInsights(data) {
  insightsView.innerHTML = "";
  if (!data || data.count === 0) {
    insightsView.textContent = "No insights yet";
    return;
  }

  data.insights.forEach((ins) => {
    const div = document.createElement("div");
    div.className = "panel-item";
    div.innerHTML = `
      <div class="panel-title">${ins.suggestion || "Recommendation"}</div>
      <div class="panel-meta">Reason: ${ins.reason || ""}</div>
      <div class="panel-body">Confidence: ${ins.confidence ?? ""}</div>
    `;
    insightsView.appendChild(div);
  });
}

async function checkBackend() {
  try {
    const res = await fetch(`${API}/health`);
    if (!res.ok) throw new Error("bad status");
    setBackendStatus("Backend: OK", true);
  } catch (err) {
    setBackendStatus("Backend: Offline", false);
  }
}

const BASE_URL = "http://127.0.0.1:8000";

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  return await res.json();
}

async function pollBackend() {
  if (paused) return;
  try {
    const [events, incidents, insights] = await Promise.all([
      fetchJSON(`${BASE_URL}/events/latest`),
      fetchJSON(`${BASE_URL}/api/incidents/live`),
      fetchJSON(`${BASE_URL}/api/insights/live`)
    ]);

    console.log("LIVE UPDATE", { events, incidents, insights });

    eventsList.innerHTML = "";
    (events.events || []).forEach(renderEvent);
    renderIncidents(incidents);
    renderInsights(insights);
    updateLastUpdated();
  } catch (err) {
    console.error("Polling failed:", err.message);
  }
}

pauseToggle.addEventListener("change", () => {
  paused = pauseToggle.checked;
});

compactToggle.addEventListener("change", () => {
  document.body.classList.toggle("compact", compactToggle.checked);
});

refreshBtn.addEventListener("click", () => {
  pollBackend();
});

checkBackend();
pollBackend();
setInterval(checkBackend, 5000);
setInterval(pollBackend, 1200);
