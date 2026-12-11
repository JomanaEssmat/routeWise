"""Liveness and readiness probes.

``/healthz`` answers as long as the process is up (used by container orchestrators).
``/api/v1/health`` also checks every dependency, so the dashboard can show real status
instead of a hardcoded "all systems green".
"""

import asyncio
import time
from typing import Literal

from fastapi import APIRouter, Response, status
from pydantic import BaseModel
from sqlalchemy import text

from routewise import __version__
from routewise.cache import get_redis
from routewise.db import get_engine
from routewise.runtime import get_runtime

router = APIRouter(tags=["health"])

CheckStatus = Literal["ok", "starting", "error"]
CHECK_TIMEOUT_S = 2.0


class DependencyCheck(BaseModel):
    status: CheckStatus
    latency_ms: float | None = None
    detail: str | None = None


class HealthReport(BaseModel):
    status: Literal["ok", "degraded"]
    version: str
    checks: dict[str, DependencyCheck]


async def _timed(probe) -> DependencyCheck:
    start = time.perf_counter()
    try:
        detail = await asyncio.wait_for(probe(), timeout=CHECK_TIMEOUT_S)
    except Exception as exc:  # any failure means the dependency is unusable
        return DependencyCheck(status="error", detail=type(exc).__name__)
    latency = round((time.perf_counter() - start) * 1000, 2)
    return DependencyCheck(status="ok", latency_ms=latency, detail=detail)


async def _check_database() -> str:
    async with get_engine().connect() as conn:
        result = await conn.execute(text("SELECT postgis_lib_version()"))
        return f"PostGIS {result.scalar_one()}"


async def _check_redis() -> str:
    await get_redis().ping()
    return "PONG"


def _check_engine() -> DependencyCheck:
    """Road graph, ETA models and the live simulation, loaded at startup."""
    rt = get_runtime()
    if rt.error:
        return DependencyCheck(status="error", detail=rt.error)
    if not rt.ready.is_set():
        return DependencyCheck(status="starting", detail="loading road graph and models")
    return DependencyCheck(
        status="ok",
        detail=f"{rt.graph.n_edges:,} road segments · simulation {'on' if rt.sim else 'off'}",
    )


@router.get("/healthz", include_in_schema=False)
async def liveness() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/api/v1/health", response_model=HealthReport)
async def readiness(response: Response) -> HealthReport:
    database, redis = await asyncio.gather(_timed(_check_database), _timed(_check_redis))
    checks = {"database": database, "redis": redis, "engine": _check_engine()}
    healthy = all(c.status == "ok" for c in checks.values())
    if not healthy:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return HealthReport(status="ok" if healthy else "degraded", version=__version__, checks=checks)
