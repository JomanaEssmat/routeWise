"""Process-wide state: loaded models, the live simulation and its broadcast loop."""

from __future__ import annotations

import asyncio
import contextlib
import json
import logging
import time
from dataclasses import asdict
from pathlib import Path

from sqlalchemy import insert, text

from routewise.cache import get_redis
from routewise.data.traffic import TrafficWorld
from routewise.db import get_engine
from routewise.geo.graph import RoadGraph
from routewise.ml.eta import EtaModel
from routewise.models import PlanRun
from routewise.sim.fleet import FleetSim

log = logging.getLogger(__name__)

TICK_S = 0.5
FULL_PLAN_S = 5.0  # solver budget when a whole shift is planned from scratch
REDIS_EVERY_S = 2.0
GEO_KEY = "rw:fleet:geo"
SNAPSHOT_KEY = "rw:fleet:snapshot"


class Runtime:
    def __init__(self, artifacts: Path) -> None:
        self.artifacts = artifacts
        self.graph: RoadGraph | None = None
        self.world: TrafficWorld | None = None
        self.eta: EtaModel | None = None
        self.sim: FleetSim | None = None
        self.model_card: dict = {}
        self.benchmark: dict = {}
        self.ready = asyncio.Event()
        self.error: str | None = None
        self.busy: str | None = None  # name of the re-plan in progress
        self.lock = asyncio.Lock()
        self.subscribers: set[asyncio.Queue] = set()
        self._task: asyncio.Task | None = None
        self._shift_task: asyncio.Task | None = None

    # ---------------------------------------------------------- lifecycle
    def load_static(self) -> None:
        self.model_card = json.loads((self.artifacts / "model_card.json").read_text("utf-8"))
        self.benchmark = json.loads((self.artifacts / "benchmark.json").read_text("utf-8"))

    def load_models(self) -> None:
        self.graph = RoadGraph.load(self.artifacts / "alexandria.npz")
        self.world = TrafficWorld(self.graph)
        self.eta = EtaModel(self.artifacts)

    async def start(self, simulate: bool) -> None:
        try:
            await asyncio.to_thread(self.load_static)
            await asyncio.to_thread(self.load_models)
            if simulate:
                self.sim = FleetSim(self.graph, self.world, self.eta)
                await asyncio.to_thread(self.sim.replan, "shift_start", FULL_PLAN_S)
                self._task = asyncio.create_task(self._loop(), name="fleet-loop")
            self.ready.set()
            log.info("runtime ready (simulation %s)", "on" if simulate else "off")
        except Exception as exc:  # keep the API up so /health can explain what broke
            self.error = f"{type(exc).__name__}: {exc}"
            log.exception("runtime failed to start")

    async def stop(self) -> None:
        for task in (self._task, self._shift_task):
            if task and not task.done():
                task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await task

    # ------------------------------------------------------------ actions
    async def replan(self, trigger: str, before=None) -> dict:
        """Pause the simulation, optionally apply a disruption, re-plan, resume."""
        sim = self.sim
        assert sim is not None
        async with self.lock:
            sim.paused = True
            self.busy = trigger
            try:
                def work():
                    detail = before() if before else None
                    if trigger == "shift_start":
                        return detail, sim.replan(trigger, FULL_PLAN_S)
                    return detail, sim.replan(trigger)

                detail, report = await asyncio.to_thread(work)
            finally:
                sim.paused = False
                self.busy = None
        await self._persist()
        self._broadcast()
        return {"detail": detail, "plan": asdict(report)}

    async def new_shift(self) -> dict:
        sim = self.sim
        assert sim is not None
        return await self.replan("shift_start", before=lambda: sim.new_day(sim.seed + 1))

    # --------------------------------------------------------------- loop
    async def _loop(self) -> None:
        last = time.perf_counter()
        last_redis = 0.0
        while True:
            await asyncio.sleep(TICK_S)
            now = time.perf_counter()
            dt, last = now - last, now
            sim = self.sim
            if sim is None or sim.paused:
                continue
            try:
                sim.tick(dt)
                if sim.shift_over() and not self.lock.locked():
                    sim.paused = True  # no ticks until the new shift is planned
                    self._shift_task = asyncio.create_task(self.new_shift(), name="new-shift")
                await self._persist()
                self._broadcast()
                if now - last_redis > REDIS_EVERY_S:
                    last_redis = now
                    await self._to_redis()
            except Exception:
                log.exception("fleet loop iteration failed")

    async def frame(self, full: bool = False) -> dict:
        """A consistent copy of the simulation; waits while a re-plan is rewriting it."""
        sim = self.sim
        assert sim is not None
        async with self.lock:
            out = sim.state() if full else sim.snapshot()
        out["busy"] = self.busy
        return out

    def _broadcast(self) -> None:
        if not self.subscribers or self.sim is None:
            return
        message = self.sim.snapshot()
        message["busy"] = self.busy
        for q in list(self.subscribers):
            if q.full():
                with contextlib.suppress(asyncio.QueueEmpty):
                    q.get_nowait()  # drop the stale frame; slow clients just skip ahead
            q.put_nowait(message)

    async def _persist(self) -> None:
        sim = self.sim
        if sim is None or not (sim.plans_made or sim.deliveries_made):
            return
        plans, sim.plans_made = sim.plans_made, []
        deliveries, sim.deliveries_made = sim.deliveries_made, []
        try:
            async with get_engine().begin() as conn:
                if plans:
                    await conn.execute(
                        insert(PlanRun),
                        [{**asdict(p), "shift_day": sim.day} for p in plans],
                    )
                for d in deliveries:
                    await conn.execute(
                        text(
                            "INSERT INTO deliveries (shift_day, order_id, area, vehicle_id, location,"
                            " due_min, arrived_min, late_min, urgent) VALUES (:day, :order_id, :area,"
                            " :vehicle_id, ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography,"
                            " :due_min, :arrived_min, :late_min, :urgent)"
                        ),
                        d,
                    )
        except Exception as exc:
            log.warning("could not persist %d plans / %d deliveries: %s", len(plans), len(deliveries), exc)

    async def _to_redis(self) -> None:
        """Latest positions in a Redis GEO set (nearest-vehicle queries) plus a snapshot."""
        sim = self.sim
        if sim is None:
            return
        try:
            r = get_redis()
            pipe = r.pipeline()
            for v in sim.vehicles.values():
                if v.status != "broken":
                    pipe.geoadd(GEO_KEY, (v.lon, v.lat, v.id))
                else:
                    pipe.zrem(GEO_KEY, v.id)
            pipe.set(SNAPSHOT_KEY, json.dumps(sim.kpis()), ex=60)
            await pipe.execute()
        except Exception as exc:
            log.debug("redis update skipped: %s", exc)


_runtime: Runtime | None = None


def get_runtime() -> Runtime:
    assert _runtime is not None, "runtime not initialised"
    return _runtime


def set_runtime(rt: Runtime | None) -> None:
    global _runtime
    _runtime = rt
