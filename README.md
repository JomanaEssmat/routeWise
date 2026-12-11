# RouteWise

Predict-then-optimize delivery routing for Alexandria, Egypt: LightGBM quantile models
predict travel times (P50/P90), and Google OR-Tools plans vehicle routes with time windows
using those predictions.

> **Status: work in progress.** The repository is being rebuilt from a UI mockup into a
> working system, one phase at a time. The dashboard still shows mock data except where
> noted below. Any number in this README is one that was actually measured.

| Phase | Scope | State |
| --- | --- | --- |
| 0 | Repo layout, FastAPI skeleton, Docker Compose, CI | ✅ done |
| 1 | Alexandria road graph (OSMnx), synthetic trips, PostGIS schema | ⏳ next |
| 2 | LightGBM P50/P90 ETA model, SHAP, MLflow | — |
| 3 | OR-Tools CVRPTW solver vs greedy baseline benchmark | — |
| 4 | API endpoints, WebSocket telemetry, fleet simulator | — |
| 5 | Dashboard wired to the API; login with roles (manager, dispatcher, driver) and a demo account | — |
| 6 | Test hardening, deployment, write-up | — |

## Run it

Requires Docker.

```bash
cp .env.example .env
docker compose up --build
```

| Service | URL |
| --- | --- |
| Dashboard | http://localhost:3000 |
| API docs | http://localhost:8000/docs |
| Health check | http://localhost:8000/api/v1/health |

The **System status** panel in the dashboard sidebar polls the health endpoint and shows live PostGIS and Redis latency. The dashboard has light and dark themes. There is no login yet; it arrives in phase 5.

## Layout

```
web/        Next.js 16 dashboard (TypeScript, Tailwind, Leaflet)
backend/    FastAPI service, ML and optimizer code (Python 3.13, uv)
docs/       Original engineering blueprint and wireframes
```

For local development without Docker, see [backend/README.md](backend/README.md) and
[web/README.md](web/README.md).
