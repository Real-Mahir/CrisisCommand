$ErrorActionPreference = "Stop"

$api = "http://127.0.0.1:8000"

function Post-Event($message, $location, $severity) {
  Invoke-RestMethod -Method Post -Uri "$api/ingest/text" -Headers @{ "Content-Type" = "application/json" } -Body (
    @{ message = $message; location = $location; reporter = "operator"; severity = $severity } | ConvertTo-Json
  ) | Out-Null
}

Post-Event "Fire and smoke reported near Gate 3" "GATE_3" 4
Post-Event "People trapped inside; heavy smoke" "GATE_3" 5
Post-Event "Access road blocked by debris" "GATE_3" 3

$events = Invoke-RestMethod -Method Get -Uri "$api/events/latest"
if (-not $events.events -or $events.events.Count -lt 1) {
  throw "Expected /events/latest to return events."
}

$incidents = Invoke-RestMethod -Method Get -Uri "$api/api/incidents/live"
if (-not $incidents.incidents -or $incidents.count -lt 1) {
  throw "Expected /api/incidents/live to return incidents."
}

$insights = Invoke-RestMethod -Method Get -Uri "$api/api/insights/live"
if (-not $insights.insights -or $insights.count -lt 1) {
  throw "Expected /api/insights/live to return insights."
}

Write-Host "Smoke test passed."
