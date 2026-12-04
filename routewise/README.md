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
app/                  App Router entry (layout, page, global styles)
components/
  Shell.tsx           Tab shell + footer status bar
  TopBar.tsx          Brand, navigation tabs, Cairo clock, live indicator
  CommandCenter.tsx   Main dashboard: KPIs, orders, map, Gantt, ML panel
  KpiStrip.tsx        Live KPI cards (fleet, distance, SLA, latency)
  OrderQueue.tsx      Scrollable order list with status filters + optimizer
  MapView.tsx         Leaflet map: vehicles, routes, depot, jams, geofence
  GanttChart.tsx      Driver shift Gantt with live "now" marker
  MlPanel.tsx         ML ETA panel: P50/P90 band, SHAP waterfall, what-if lab
  OptimizationLab.tsx Naive vs AI benchmark, scenarios, route-level savings
  MlInsights.tsx      SHAP studio, congestion heatmap, accuracy & calibration
  FieldOps.tsx        Driver PWA + customer tracking mockups, fleet status
  ui.tsx              Shared primitives (cards, badges, sparklines, waterfall)
  icons.tsx           Inline SVG icon set
lib/
  data.ts             Fleet, routes, orders, benchmarks, model data
  geo.ts              Geodesic helpers (haversine, point-along-path)
  simulation.ts       60fps fleet movement + KPI state machine
  types.ts            Shared TypeScript types
```

## Notes

- Telemetry, ML predictions and OR-Tools solve results are simulated in the
  browser for demo purposes. The production blueprint (FastAPI, PostgreSQL/
  PostGIS, Redis, Kafka, LightGBM, Google OR-Tools) is the next phase.
- Map tiles: Esri World Dark Gray (free, no API key). © OpenStreetMap contributors, © Esri.
