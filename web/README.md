# RouteWise — Delivery Optimization & Fleet Intelligence

Interactive product demo built from the RouteWise A-to-Z Engineering Blueprint:
a real-time fleet command center, ML ETA insights, OR-Tools-style optimization
benchmarking, and driver/customer companion views.

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Leaflet (Esri dark basemap) for the geospatial canvas
- SVG-based data visualizations (SHAP waterfall, Gantt, charts, heatmaps)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

Production build:

```bash
npm run build
npm start
```

## Project Structure

```
app/                  Routes: / (Command Center), /optimization, /ml-insights,
                      /field-ops; globals.css holds the light/dark design tokens
components/
  AppShell.tsx        Sidebar navigation, top bar, mobile drawer
  SystemStatus.tsx    Live API / PostGIS / Redis status (polls /api/v1/health)
  theme.tsx           Light/dark theme provider and toggle
  ClientOnly.tsx      Client-only boundary for the simulated screens
  CommandCenter.tsx   Main dashboard: KPIs, orders, map/schedule, order details, disruption menu
  KpiStrip.tsx        Live KPI cards (fleet, distance, SLA, latency)
  OrderQueue.tsx      Scrollable order list with status filters
  MapView.tsx         Leaflet map: vehicles, routes, depot, jams, geofence
  GanttChart.tsx      Driver schedule (the Schedule view) with a live "now" marker
  MlPanel.tsx         Selected-order details: arrival window, P10–P90 band, SHAP waterfall
  OptimizationLab.tsx Naive vs AI benchmark, scenarios, route-level savings
  MlInsights.tsx      SHAP studio, congestion heatmap, accuracy & calibration
  FieldOps.tsx        Driver PWA + customer tracking mockups, fleet status
  ui.tsx              Shared primitives (cards, badges, stat tiles, menu, waterfall)
  icons.tsx           Inline SVG icon set
lib/
  api.ts              Typed client for the FastAPI backend
  data.ts             Fleet, routes, orders, benchmarks, model data (mock)
  geo.ts              Geodesic helpers (haversine, point-along-path)
  simulation.ts       60fps fleet movement + KPI state machine
  types.ts            Shared TypeScript types
```

## Notes

- Telemetry, ML predictions and OR-Tools solve results are still mock data
  (`lib/data.ts`, `lib/simulation.ts`). They are replaced with API data in
  roadmap phase 5. The sidebar status panel (`SystemStatus.tsx`) is already live:
  it polls `GET /api/v1/health` on the backend set by `NEXT_PUBLIC_API_URL`.
- Map tiles: Esri World Light Gray / Dark Gray, following the theme (free, no API key). © OpenStreetMap contributors, © Esri.
