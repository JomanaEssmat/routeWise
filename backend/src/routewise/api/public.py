"""Endpoints that need no sign-in: landing-page figures, customer tracking, driver view."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text

from routewise.api.deps import SessionUser, live_sim, ready_runtime, require
from routewise.db import get_engine
from routewise.runtime import Runtime
from routewise.security import check_tracking_token
from routewise.sim.fleet import FleetSim

router = APIRouter(prefix="/api/v1", tags=["public"])


@router.get("/public/summary")
async def summary(rt: Runtime = Depends(ready_runtime)) -> dict:
    """Headline numbers for the sign-in page; all measured, none hand-written."""
    card, bench = rt.model_card, rt.benchmark
    scenarios = {s["id"]: s["summary"] for s in bench.get("scenarios", [])}
    rush = scenarios.get("rush", {})
    live = {"plan_runs": 0, "median_plan_ms": None, "deliveries": 0, "on_time_rate": None}
    try:
        async with get_engine().connect() as conn:
            row = (
                await conn.execute(
                    text(
                        "SELECT (SELECT count(*) FROM plan_runs) AS runs,"
                        " (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY total_ms) FROM plan_runs) AS med,"
                        " (SELECT count(*) FROM deliveries) AS n,"
                        " (SELECT count(*) FILTER (WHERE late_min > 0) FROM deliveries) AS late"
                    )
                )
            ).mappings().one()
        live = {
            "plan_runs": row["runs"],
            "median_plan_ms": None if row["med"] is None else round(row["med"]),
            "deliveries": row["n"],
            "on_time_rate": None if not row["n"] else round(1 - row["late"] / row["n"], 4),
        }
    except Exception:
        pass
    return {
        "model": {
            "mae_min": card["test"]["mae_min"],
            "freeflow_mae_min": card["baselines"]["freeflow"]["mae_min"],
            "coverage_p90": card["test"]["coverage_p90"],
            "trips": card["data"]["trips"],
        },
        "rush_hour": {
            m: {"late": v["late"], "km": v["km"], "on_time_rate": v["on_time_rate"]}
            for m, v in rush.items()
        },
        "seeds": bench.get("setup", {}).get("seeds"),
        "network": {"nodes": rt.graph.n_nodes, "edges": rt.graph.n_edges},
        "live": live,
    }


@router.get("/track/{order_id}")
async def track(order_id: str, t: str, sim: FleetSim = Depends(live_sim)) -> dict:
    """Customer tracking page data. The link carries a signed token, so order ids alone
    reveal nothing."""
    if order_id not in sim.orders or not check_tracking_token(order_id, sim.day.isoformat(), t):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This tracking link is not valid any more")
    return sim.track(order_id)


@router.get("/driver/me")
async def driver_view(
    user: SessionUser = Depends(require("driver", "manager", "dispatcher")),
    sim: FleetSim = Depends(live_sim),
    vehicle: str | None = None,
) -> dict:
    """A driver sees their own vehicle; staff may preview any vehicle with ?vehicle=."""
    vid = user.vehicle_id if user.role == "driver" else (vehicle or "V-01")
    v = sim.vehicles.get(vid or "")
    if v is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No vehicle assigned")
    chain = ([v.target] if v.target and v.target != "DEPOT" else []) + v.queue
    return {
        "clock": round(sim.clock, 3),
        "day": sim.day.isoformat(),
        "vehicle": sim.vehicle_view(v, with_route=True),
        "stops": [sim.order_view(sim.orders[o]) for o in chain],
        "delivered": [
            sim.order_view(o)
            for o in sim.orders.values()
            if o.status == "delivered" and o.vehicle == v.id
        ][-5:],
        "events": [e for e in sim.events if v.id in e["text"]][-5:],
    }
