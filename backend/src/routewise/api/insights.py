"""Model card, benchmark, congestion map and plan history."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text

from routewise.api.deps import SessionUser, current_user, ready_runtime
from routewise.data.areas import DEPOT, DEPOT_NAME, DISTRICTS
from routewise.db import get_engine
from routewise.runtime import Runtime

router = APIRouter(prefix="/api/v1", tags=["insights"])

BANDS = {
    "morning": (7, 11, "07:00–11:00"),
    "midday": (11, 15, "11:00–15:00"),
    "evening": (15, 20, "15:00–20:00"),
    "night": (20, 24, "20:00–24:00"),
}
CELL_LAT = 0.009  # ~1 km
CELL_LON = 0.0105  # ~1 km at 31°N


@router.get("/network")
async def network(rt: Runtime = Depends(ready_runtime)) -> dict:
    s, w, n, e = rt.graph.bbox()
    return {
        "depot": {"name": DEPOT_NAME, "lat": DEPOT[0], "lon": DEPOT[1]},
        "bbox": {"south": s, "west": w, "north": n, "east": e},
        "nodes": rt.graph.n_nodes,
        "edges": rt.graph.n_edges,
        "districts": [{"name": d[0], "lat": d[1], "lon": d[2]} for d in DISTRICTS],
    }


@router.get("/insights/model")
async def model_card(_: SessionUser = Depends(current_user), rt: Runtime = Depends(ready_runtime)) -> dict:
    return rt.model_card


@router.get("/insights/benchmark")
async def benchmark(_: SessionUser = Depends(current_user), rt: Runtime = Depends(ready_runtime)) -> dict:
    return {k: v for k, v in rt.benchmark.items() if k != "example"}


@router.get("/insights/benchmark/example")
async def benchmark_example(
    _: SessionUser = Depends(current_user), rt: Runtime = Depends(ready_runtime)
) -> dict:
    """Routes of one benchmark day, for the side-by-side map."""
    return rt.benchmark.get("example") or {}


@router.get("/insights/heatmap")
async def heatmap(
    band: Literal["morning", "midday", "evening", "night"] = "evening",
    _: SessionUser = Depends(current_user),
) -> dict:
    """Average slowdown (actual / free-flow) of historical trips per ~1 km cell, from PostGIS."""
    h0, h1, label = BANDS[band]
    sql = text(
        """
        SELECT ST_Y(cell) AS lat, ST_X(cell) AS lon, count(*) AS trips,
               avg(actual_min / freeflow_min) AS slowdown
        FROM (
            SELECT ST_SnapToGrid(origin::geometry, :dx, :dy) AS cell, actual_min, freeflow_min
            FROM trips
            WHERE extract(hour FROM departed_at) >= :h0 AND extract(hour FROM departed_at) < :h1
        ) t
        GROUP BY cell
        HAVING count(*) >= 6
        """
    )
    async with get_engine().connect() as conn:
        rows = (await conn.execute(sql, {"dx": CELL_LON, "dy": CELL_LAT, "h0": h0, "h1": h1})).all()
    cells = [
        {"lat": round(r.lat, 5), "lon": round(r.lon, 5), "trips": r.trips, "slowdown": round(r.slowdown, 3)}
        for r in rows
    ]
    return {"band": band, "label": label, "cell": {"lat": CELL_LAT, "lon": CELL_LON}, "cells": cells}


@router.get("/insights/plan-runs")
async def plan_runs(
    limit: int = Query(12, ge=1, le=100), _: SessionUser = Depends(current_user)
) -> dict:
    async with get_engine().connect() as conn:
        rows = (
            await conn.execute(
                text(
                    "SELECT id, created_at, shift_day, trigger, orders, vehicles, paths_ms,"
                    " predict_ms, solve_ms, total_ms, planned_km, baseline_km, at_risk"
                    " FROM plan_runs ORDER BY id DESC LIMIT :n"
                ),
                {"n": limit},
            )
        ).mappings().all()
        stats = (
            await conn.execute(
                text(
                    "SELECT count(*) AS runs,"
                    " percentile_cont(0.5) WITHIN GROUP (ORDER BY total_ms) AS median_ms"
                    " FROM plan_runs"
                )
            )
        ).mappings().one()
    return {
        "runs": [dict(r) for r in rows],
        "total": stats["runs"],
        "median_total_ms": None if stats["median_ms"] is None else round(stats["median_ms"]),
    }


@router.get("/insights/deliveries")
async def delivery_stats(_: SessionUser = Depends(current_user)) -> dict:
    """On-time performance of every delivery the live system has completed, by district."""
    async with get_engine().connect() as conn:
        total = (
            await conn.execute(
                text(
                    "SELECT count(*) AS n, count(*) FILTER (WHERE late_min > 0) AS late,"
                    " count(DISTINCT shift_day) AS shifts FROM deliveries"
                )
            )
        ).mappings().one()
        by_area = (
            await conn.execute(
                text(
                    "SELECT area, count(*) AS n, count(*) FILTER (WHERE late_min > 0) AS late"
                    " FROM deliveries GROUP BY area ORDER BY n DESC LIMIT 12"
                )
            )
        ).mappings().all()
    return {"total": dict(total), "by_area": [dict(r) for r in by_area]}
