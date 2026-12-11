"""Live fleet: state, re-planning, disruptions, explanations and the WebSocket feed."""

from __future__ import annotations

import asyncio
import contextlib
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, WebSocket, WebSocketDisconnect, status

from routewise.api.deps import STAFF, SessionUser, current_user, live_sim, ready_runtime, require
from routewise.cache import get_redis
from routewise.config import get_settings
from routewise.runtime import GEO_KEY, Runtime, get_runtime
from routewise.security import COOKIE_NAME, read_session, tracking_token
from routewise.sim.fleet import FleetSim

router = APIRouter(prefix="/api/v1/fleet", tags=["fleet"])
ws_router = APIRouter(tags=["fleet"])


@router.get("/state")
async def state(_: SessionUser = Depends(current_user), rt: Runtime = Depends(ready_runtime)) -> dict:
    """Everything the dashboard draws: orders, vehicles with remaining routes, KPIs."""
    live_sim(rt)
    return await rt.frame(full=True)


def _guard(rt: Runtime) -> None:
    if rt.lock.locked():
        raise HTTPException(status.HTTP_409_CONFLICT, f"A re-plan is already running ({rt.busy})")


@router.post("/optimize")
async def optimize(
    _: SessionUser = Depends(require(*STAFF)), rt: Runtime = Depends(ready_runtime)
) -> dict:
    """Re-plan every open order with the current fleet, traffic and predictions."""
    live_sim(rt)
    _guard(rt)
    return await rt.replan("manual")


@router.post("/disruptions/{kind}")
async def disruption(
    kind: Literal["jam", "surge", "breakdown"],
    _: SessionUser = Depends(require(*STAFF)),
    rt: Runtime = Depends(ready_runtime),
) -> dict:
    sim = live_sim(rt)
    _guard(rt)
    if kind == "breakdown" and not any(v.status == "active" and v.queue for v in sim.vehicles.values()):
        raise HTTPException(status.HTTP_409_CONFLICT, "No vehicle is out on a route right now")
    if kind == "jam" and sim.jam is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "A traffic jam is already active")
    action = {"jam": sim.add_jam, "surge": sim.add_surge, "breakdown": sim.add_breakdown}[kind]
    return await rt.replan(kind, before=action)


@router.post("/reset")
async def reset(
    _: SessionUser = Depends(require(*STAFF)), rt: Runtime = Depends(ready_runtime)
) -> dict:
    """Start a new shift with fresh orders."""
    live_sim(rt)
    _guard(rt)
    return await rt.new_shift()


@router.get("/orders/{order_id}/explain")
async def explain(
    order_id: str, _: SessionUser = Depends(current_user), sim: FleetSim = Depends(live_sim)
) -> dict:
    out = await asyncio.to_thread(sim.explain_order, order_id)
    if out is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such order in this shift")
    return out


@router.get("/orders/{order_id}/tracking-link")
async def tracking_link(
    order_id: str, _: SessionUser = Depends(require(*STAFF)), sim: FleetSim = Depends(live_sim)
) -> dict:
    if order_id not in sim.orders:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such order in this shift")
    token = tracking_token(order_id, sim.day.isoformat())
    base = get_settings().public_web_url.rstrip("/")
    return {"url": f"{base}/track/{order_id}?t={token}", "token": token}


@router.get("/nearest")
async def nearest(
    lat: float = Query(ge=-90, le=90),
    lon: float = Query(ge=-180, le=180),
    radius_km: float = Query(5, gt=0, le=30),
    _: SessionUser = Depends(current_user),
) -> dict:
    """Closest vehicles to a point, from the Redis GEO index the simulation keeps updated."""
    try:
        hits = await get_redis().geosearch(
            GEO_KEY,
            longitude=lon,
            latitude=lat,
            radius=radius_km,
            unit="km",
            sort="ASC",
            count=3,
            withdist=True,
        )
    except Exception as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Redis unavailable") from exc
    return {"vehicles": [{"id": vid, "km": round(float(d), 2)} for vid, d in hits]}


@ws_router.websocket("/ws/fleet")
async def fleet_feed(ws: WebSocket) -> None:
    """Pushes a snapshot of the fleet twice per (real) second."""
    origin = ws.headers.get("origin")
    if origin and origin not in get_settings().cors_origins:
        await ws.close(code=4403)
        return
    if read_session(ws.cookies.get(COOKIE_NAME)) is None:
        await ws.close(code=4401)
        return
    rt = get_runtime()
    await ws.accept()
    if not rt.ready.is_set() or rt.sim is None:
        await ws.send_json({"type": "starting"})
        with contextlib.suppress(asyncio.TimeoutError):
            await asyncio.wait_for(rt.ready.wait(), timeout=60)
    if rt.sim is None:
        await ws.close(code=1011)
        return
    queue: asyncio.Queue = asyncio.Queue(maxsize=2)
    rt.subscribers.add(queue)
    try:
        await ws.send_json(await rt.frame(full=True))
        while True:
            await ws.send_json(await queue.get())
    except (WebSocketDisconnect, RuntimeError):
        pass
    finally:
        rt.subscribers.discard(queue)
