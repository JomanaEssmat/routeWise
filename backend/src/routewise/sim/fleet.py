"""Live fleet simulation behind the dashboard.

A shift of orders is planned with predict-then-optimize, then vehicles drive their routes
through the simulated city in accelerated time. Disruptions (a traffic jam, a burst of
urgent orders, a breakdown) trigger a real re-plan, and every number the dashboard shows
(on-time rate, distance saved, re-plan time) is measured from this run.
"""

from __future__ import annotations

import logging
import math
import time
from collections import deque
from dataclasses import dataclass, field
from datetime import date, timedelta

import numpy as np

from routewise.data.areas import DEPOT, DEPOT_NAME, district_of
from routewise.data.traffic import TrafficWorld
from routewise.geo.graph import RoadGraph, haversine_m
from routewise.ml.eta import EtaModel
from routewise.ml.features import leg_features
from routewise.opt import solver
from routewise.opt.problem import (
    Matrices,
    Problem,
    Stop,
    VehicleStart,
    build_matrices,
    stop_loc,
    vehicle_loc,
)
from routewise.sim.scenario import make_stops

log = logging.getLogger(__name__)

DRIVERS = [
    "Ahmed Hassan",
    "Omar Farouk",
    "Mohamed Saleh",
    "Karim Adel",
    "Hassan Mostafa",
    "Youssef Nabil",
    "Mahmoud Samir",
    "Tarek Fathy",
    "Ali Ibrahim",
    "Mostafa Gamal",
    "Sherif Hamdy",
    "Amr Zaki",
]

SIM_SPEED = 15.0  # simulated seconds per real second
SHIFT_START = 16.5 * 60  # 16:30, so the shift runs through the evening rush
N_VEHICLES = 10
N_ORDERS = 110
LIVE_SOLVER_S = 2.0
FIRST_DAY = date(2026, 12, 1)  # a Tuesday

JAM_CENTER = (31.2178, 29.9445)  # Sidi Gaber square
JAM_RADIUS_M = 1_000
JAM_FACTOR = 3.5
JAM_MINUTES = 45


@dataclass
class Leg:
    to_node: int
    coords: np.ndarray  # (m, 2) lat, lon
    cum_m: np.ndarray  # cumulative distance along coords
    start: float  # sim minutes
    end: float  # actual arrival (known to the world, not to the dispatcher)
    p50: float  # predicted minutes at leg start
    p90: float

    def position(self, clock: float) -> tuple[float, float]:
        if self.end <= self.start:
            return float(self.coords[-1][0]), float(self.coords[-1][1])
        f = min(max((clock - self.start) / (self.end - self.start), 0.0), 1.0)
        d = f * self.cum_m[-1]
        i = int(np.searchsorted(self.cum_m, d, side="right")) - 1
        i = min(max(i, 0), len(self.coords) - 2)
        seg = self.cum_m[i + 1] - self.cum_m[i]
        t = 0.0 if seg <= 0 else (d - self.cum_m[i]) / seg
        lat = self.coords[i][0] + t * (self.coords[i + 1][0] - self.coords[i][0])
        lon = self.coords[i][1] + t * (self.coords[i + 1][1] - self.coords[i][1])
        return float(lat), float(lon)

    def remaining_coords(self, clock: float) -> list[list[float]]:
        lat, lon = self.position(clock)
        f = 0.0 if self.end <= self.start else (clock - self.start) / (self.end - self.start)
        d = min(max(f, 0.0), 1.0) * self.cum_m[-1]
        i = int(np.searchsorted(self.cum_m, d, side="right"))
        rest = self.coords[i:]
        return [[round(lat, 6), round(lon, 6)], *[[round(a, 6), round(b, 6)] for a, b in rest]]


@dataclass
class Order:
    stop: Stop
    created_at: float
    status: str = "queued"  # queued | assigned | en_route | delivered
    vehicle: str | None = None
    eta_p50: float | None = None
    eta_p90: float | None = None
    delivered_at: float | None = None
    reassigned: bool = False


@dataclass
class Vehicle:
    id: str
    driver: str
    capacity: int
    node: int
    lat: float
    lon: float
    status: str = "idle"  # idle | active | broken
    target: str | None = None  # order id, "DEPOT" or None
    leg: Leg | None = None
    dwell_until: float | None = None
    queue: list[str] = field(default_factory=list)
    queue_legs: list[tuple[float, float]] = field(default_factory=list)  # (p50, p90) per queued
    km: float = 0.0
    delivered: int = 0
    route_coords: list[list[list[float]]] = field(default_factory=list)  # planned future legs


@dataclass
class PlanReport:
    trigger: str
    orders: int
    vehicles: int
    paths_ms: float
    predict_ms: float
    solve_ms: float
    total_ms: float
    planned_km: float
    baseline_km: float
    at_risk: int


class FleetSim:
    def __init__(self, graph: RoadGraph, world: TrafficWorld, eta: EtaModel, seed: int = 1) -> None:
        self.graph = graph
        self.world = world
        self.eta = eta
        self.depot_node = int(graph.nearest_nodes(*DEPOT)[0])
        self.events: deque[dict] = deque(maxlen=40)
        self.event_seq = 0
        self.plan_version = 0
        self.last_plan: PlanReport | None = None
        self.first_plan: PlanReport | None = None
        self.plans_made: list[PlanReport] = []  # drained by the API to persist
        self.deliveries_made: list[dict] = []  # drained by the API to persist
        self.jam: dict | None = None
        self.jam_mult: np.ndarray | None = None
        self.paused = False
        self._mats: Matrices | None = None
        self._loc_of: dict[str, int] = {}
        self.new_day(seed)

    # ------------------------------------------------------------ lifecycle
    def new_day(self, seed: int) -> None:
        self.seed = seed
        self.day = FIRST_DAY + timedelta(days=seed - 1)
        self.dow = self.day.weekday()
        self.clock = SHIFT_START
        self.rng = np.random.default_rng(seed)
        self.jam = None
        self.jam_mult = None
        self.first_plan = None
        stops = make_stops(self.graph, self.rng, N_ORDERS, SHIFT_START)
        self.orders: dict[str, Order] = {s.id: Order(stop=s, created_at=SHIFT_START) for s in stops}
        self.next_order_id = 1001 + N_ORDERS
        cap = math.ceil(N_ORDERS / N_VEHICLES) + 6
        lat, lon = float(self.graph.lat[self.depot_node]), float(self.graph.lon[self.depot_node])
        self.vehicles: dict[str, Vehicle] = {
            f"V-{i + 1:02d}": Vehicle(
                id=f"V-{i + 1:02d}",
                driver=DRIVERS[i % len(DRIVERS)],
                capacity=cap,
                node=self.depot_node,
                lat=lat,
                lon=lon,
            )
            for i in range(N_VEHICLES)
        }
        self.event("info", f"Shift started · {len(self.orders)} orders, {N_VEHICLES} vehicles")

    def event(self, tone: str, text: str, kind: str = "info") -> None:
        self.event_seq += 1
        self.events.append(
            {"id": self.event_seq, "clock": round(self.clock, 2), "tone": tone, "kind": kind, "text": text}
        )

    # ------------------------------------------------------------- planning
    def replan(self, trigger: str, time_limit_s: float = LIVE_SOLVER_S) -> PlanReport:
        """Plan every order that is not delivered and not the vehicle's current target."""
        t_start = time.perf_counter()
        pending = [
            o
            for o in self.orders.values()
            if o.status in ("queued", "assigned")
        ]
        usable = [v for v in self.vehicles.values() if v.status != "broken"]
        starts: list[VehicleStart] = []
        for v in usable:
            node, ready = self._commit_point(v)
            used = 1 if v.target and v.target != "DEPOT" else 0
            starts.append(VehicleStart(id=v.id, node=node, ready_min=ready, capacity=v.capacity - used))
        problem = Problem(
            depot_node=self.depot_node,
            stops=[o.stop for o in pending],
            vehicles=starts,
            dow=self.dow,
        )
        hour = self.clock / 60 + 0.5
        mats = build_matrices(self.graph, self.eta, problem, hour=hour, jam=self.jam_mult)
        index = {o.stop.id: j for j, o in enumerate(pending)}
        current = [[index[oid] for oid in self.vehicles[v.id].queue if oid in index] for v in starts]
        initial = solver.warm_start(problem, mats, current) if any(current) else None
        plan = solver.ortools(problem, mats, time_limit_s=time_limit_s, initial=initial)
        baseline = solver.greedy(problem, mats)

        previous = {o.stop.id: o.vehicle for o in pending}
        for v in usable:
            v.queue, v.queue_legs, v.route_coords = [], [], []
        for r in plan.routes:
            v = self.vehicles[r.vehicle_id]
            loc = vehicle_loc(problem, r.vehicle_index)
            for j in r.stops:
                nxt = stop_loc(problem, j)
                o = self.orders[problem.stops[j].id]
                if previous.get(o.stop.id) and previous[o.stop.id] != v.id:
                    o.reassigned = True
                o.vehicle, o.status = v.id, "assigned"
                v.queue.append(o.stop.id)
                v.queue_legs.append((float(mats.p50_min[loc, nxt]), float(mats.p90_min[loc, nxt])))
                info = self.graph.path_info(mats.pred[loc], int(mats.nodes[loc]), int(mats.nodes[nxt]))
                v.route_coords.append(self.graph.edges_coords(info.edges, stride=2))
                loc = nxt
            if v.status == "idle" and v.queue:
                v.status = "active"
            if v.status == "active" and v.target == "DEPOT" and v.queue and v.leg is not None:
                # Turn around on the way home: continue from where the vehicle is now.
                f = min(max((self.clock - v.leg.start) / max(v.leg.end - v.leg.start, 1e-6), 0), 1)
                v.km += f * v.leg.cum_m[-1] / 1000
                v.lat, v.lon = v.leg.position(self.clock)
                v.node = int(self.graph.nearest_nodes(v.lat, v.lon)[0])
                v.target, v.leg = None, None

        self._mats = mats
        self.plan_version += 1
        report = PlanReport(
            trigger=trigger,
            orders=len(pending),
            vehicles=len(usable),
            paths_ms=round(mats.paths_ms),
            predict_ms=round(mats.predict_ms),
            solve_ms=round(plan.solve_ms),
            total_ms=round((time.perf_counter() - t_start) * 1000),
            planned_km=plan.planned_km,
            baseline_km=baseline.planned_km,
            at_risk=0,
        )
        self._update_etas()
        report.at_risk = sum(1 for o in self.orders.values() if self._at_risk(o))
        self.last_plan = report
        if self.first_plan is None:
            self.first_plan = report
        self.plans_made.append(report)
        return report

    def _commit_point(self, v: Vehicle) -> tuple[int, float]:
        """Where and when a vehicle becomes free to take a new route."""
        if v.target and v.target != "DEPOT" and v.leg is not None:
            arrive = max(v.leg.start + v.leg.p50, self.clock)
            return v.leg.to_node, arrive + self.orders[v.target].stop.service_min
        if v.dwell_until is not None:
            return v.node, max(v.dwell_until, self.clock)
        if v.target == "DEPOT" and v.leg is not None:
            lat, lon = v.leg.position(self.clock)
            return int(self.graph.nearest_nodes(lat, lon)[0]), self.clock
        return v.node, self.clock

    # ----------------------------------------------------------- disruptions
    def add_jam(self) -> str:
        lat, lon = JAM_CENTER
        d = haversine_m(self.graph.edge_mid_lat, self.graph.edge_mid_lon, lat, lon)
        mult = np.ones(self.graph.n_edges)
        mult[d < JAM_RADIUS_M] = JAM_FACTOR
        self.jam_mult = mult
        self.jam = {
            "lat": lat,
            "lon": lon,
            "radius_m": JAM_RADIUS_M,
            "until": self.clock + JAM_MINUTES,
            "area": district_of(lat, lon),
        }
        crossing = sum(1 for v in self.vehicles.values() if v.status == "active")
        self.event(
            "warning",
            f"Traffic jam reported at {self.jam['area']} · roads within 1 km run at 1/{JAM_FACTOR:g} speed",
            kind="jam",
        )
        return f"{crossing} active vehicles"

    def add_surge(self, n: int = 15) -> list[str]:
        stops = make_stops(
            self.graph,
            self.rng,
            n,
            self.clock,
            first_id=self.next_order_id,
            urgent_share=0.4,
            horizon=(50, 110),
        )
        self.next_order_id += n
        for s in stops:
            self.orders[s.id] = Order(stop=s, created_at=self.clock)
        self.event("info", f"{n} new orders arrived · {sum(s.urgent for s in stops)} urgent", kind="surge")
        return [s.id for s in stops]

    def add_breakdown(self) -> str | None:
        active = [v for v in self.vehicles.values() if v.status == "active" and v.queue]
        if not active:
            return None
        v = max(active, key=lambda x: len(x.queue))
        lost = list(v.queue)
        if v.target and v.target != "DEPOT":
            lost.insert(0, v.target)
        if v.leg is not None:
            v.lat, v.lon = v.leg.position(self.clock)
            v.node = int(self.graph.nearest_nodes(v.lat, v.lon)[0])
        v.status, v.target, v.leg, v.dwell_until = "broken", None, None, None
        v.queue, v.queue_legs, v.route_coords = [], [], []
        for oid in lost:
            self.orders[oid].status = "queued"
        self.event(
            "critical",
            f"{v.id} ({v.driver.split()[0]}) broke down · {len(lost)} stops need a new vehicle",
            kind="breakdown",
        )
        return v.id

    # ------------------------------------------------------------- driving
    def tick(self, real_dt: float) -> None:
        if self.paused:
            return
        self.clock += real_dt * SIM_SPEED / 60
        if self.jam and self.clock >= self.jam["until"]:
            self.event("good", f"Traffic at {self.jam['area']} cleared", kind="jam_cleared")
            self.jam, self.jam_mult = None, None
        for v in self.vehicles.values():
            self._drive(v)
        self._update_etas()

    def _drive(self, v: Vehicle) -> None:
        if v.status == "broken":
            return
        # serving a customer
        if v.dwell_until is not None:
            if self.clock < v.dwell_until:
                return
            v.dwell_until = None
        # arrived at the current target
        if v.leg is not None and self.clock >= v.leg.end:
            v.km += v.leg.cum_m[-1] / 1000
            v.node = v.leg.to_node
            v.lat, v.lon = float(self.graph.lat[v.node]), float(self.graph.lon[v.node])
            arrived = v.leg.end
            v.leg = None
            if v.target == "DEPOT":
                v.target, v.status = None, "idle"
                return
            o = self.orders[v.target]
            o.status, o.delivered_at = "delivered", arrived
            v.delivered += 1
            v.target = None
            v.dwell_until = arrived + o.stop.service_min
            late = max(arrived - o.stop.due_min, 0.0)
            self.deliveries_made.append(
                {
                    "day": self.day,
                    "order_id": o.stop.id,
                    "area": o.stop.area,
                    "vehicle_id": v.id,
                    "lat": o.stop.lat,
                    "lon": o.stop.lon,
                    "due_min": o.stop.due_min,
                    "arrived_min": arrived,
                    "late_min": late,
                    "urgent": o.stop.urgent,
                }
            )
            if late > 0:
                self.event(
                    "warning",
                    f"{o.stop.id} delivered {math.ceil(late)} min late in {o.stop.area}",
                    kind="late",
                )
            return
        if v.leg is not None:
            v.lat, v.lon = v.leg.position(self.clock)
            return
        # start the next leg
        if v.queue:
            oid = v.queue.pop(0)
            v.queue_legs.pop(0)
            if v.route_coords:
                v.route_coords.pop(0)
            o = self.orders[oid]
            o.status = "en_route"
            v.target, v.status = oid, "active"
            v.leg = self._make_leg(v.node, o.stop.node, f"{oid}")
        elif v.node != self.depot_node and v.status == "active":
            v.target = "DEPOT"
            v.leg = self._make_leg(v.node, self.depot_node, f"{v.id}-home")
        elif v.status == "active":
            v.status = "idle"

    def _make_leg(self, a: int, b: int, key: str) -> Leg:
        g = self.graph
        _, pred = g.shortest([a], g.weights_with(self.jam_mult))
        info = g.path_info(pred[0], a, b)
        coords = np.array(g.edges_coords(info.edges) or [[g.lat[a], g.lon[a]], [g.lat[b], g.lon[b]]])
        step = haversine_m(coords[:-1, 0], coords[:-1, 1], coords[1:, 0], coords[1:, 1])
        cum = np.concatenate([[0.0], np.cumsum(step)])
        hour = self.clock / 60
        actual_s = self.world.actual_leg_s(
            info.edges, hour, self.dow, key=f"live-{self.seed}-{key}-{a}-{b}", jam=self.jam_mult
        )
        X = leg_features(
            g.lat[a], g.lon[a], g.lat[b], g.lon[b],
            info.length_m, info.freeflow_s, info.major_share, info.local_share, hour, self.dow,
        )  # fmt: skip
        q = self.eta.predict(X)
        jam_ratio = 1.0
        if self.jam_mult is not None and info.freeflow_s > 0:
            jam_ratio = float((g.freeflow_s[info.edges] * self.jam_mult[info.edges]).sum() / info.freeflow_s)
        return Leg(
            to_node=b,
            coords=coords,
            cum_m=cum,
            start=self.clock,
            end=self.clock + actual_s / 60,
            p50=float(q.p50[0]) * jam_ratio,
            p90=float(q.p90[0]) * jam_ratio,
        )

    # ---------------------------------------------------------------- ETAs
    def _update_etas(self) -> None:
        for v in self.vehicles.values():
            if v.status == "broken":
                continue
            t = self.clock
            spread2 = 0.0
            if v.dwell_until is not None:
                t = max(v.dwell_until, self.clock)
            if v.target and v.target != "DEPOT" and v.leg is not None:
                o = self.orders[v.target]
                elapsed = self.clock - v.leg.start
                remaining = max(v.leg.p50 - elapsed, 0.5)
                o.eta_p50 = self.clock + remaining
                frac = max(1.0 - elapsed / max(v.leg.p50, 0.1), 0.0)
                spread2 = (max(v.leg.p90 - v.leg.p50, 0.0) * frac) ** 2
                o.eta_p90 = o.eta_p50 + spread2**0.5
                t = o.eta_p50 + o.stop.service_min
            elif v.target == "DEPOT" and v.leg is not None:
                t = max(v.leg.start + v.leg.p50, self.clock)
            for oid, (p50, p90) in zip(v.queue, v.queue_legs, strict=True):
                o = self.orders[oid]
                t += p50
                spread2 += max(p90 - p50, 0.0) ** 2
                o.eta_p50 = t
                o.eta_p90 = t + spread2**0.5
                t += o.stop.service_min
        for o in self.orders.values():
            if o.status == "queued":
                o.eta_p50 = o.eta_p90 = None

    @staticmethod
    def _at_risk(o: Order) -> bool:
        return o.status != "delivered" and o.eta_p90 is not None and o.eta_p90 > o.stop.due_min

    # ------------------------------------------------------------ queries
    def shift_over(self) -> bool:
        done = all(o.status == "delivered" for o in self.orders.values())
        home = all(v.status in ("idle", "broken") for v in self.vehicles.values())
        return (done and home) or self.clock > SHIFT_START + 6 * 60

    def kpis(self) -> dict:
        delivered = [o for o in self.orders.values() if o.status == "delivered"]
        on_time = [o for o in delivered if o.delivered_at <= o.stop.due_min]
        lp = self.last_plan
        return {
            "vehicles_active": sum(1 for v in self.vehicles.values() if v.status == "active"),
            "vehicles_idle": sum(1 for v in self.vehicles.values() if v.status == "idle"),
            "vehicles_broken": sum(1 for v in self.vehicles.values() if v.status == "broken"),
            "vehicles_total": len(self.vehicles),
            "orders_total": len(self.orders),
            "orders_delivered": len(delivered),
            "orders_late": len(delivered) - len(on_time),
            "orders_at_risk": sum(1 for o in self.orders.values() if self._at_risk(o)),
            "on_time_rate": round(len(on_time) / len(delivered), 4) if delivered else None,
            "km_driven": round(float(sum(v.km for v in self.vehicles.values())), 1),
            # Distance saved compares the shift's first plan with a manual-style plan for
            # the same orders; later re-plans only cover the orders still open.
            "planned_km": self.first_plan.planned_km if self.first_plan else None,
            "baseline_km": self.first_plan.baseline_km if self.first_plan else None,
            "last_plan": lp.__dict__ if lp else None,
        }

    def order_view(self, o: Order) -> dict:
        return {
            "id": o.stop.id,
            "area": o.stop.area,
            "lat": round(o.stop.lat, 6),
            "lon": round(o.stop.lon, 6),
            "due": round(o.stop.due_min, 2),
            "urgent": o.stop.urgent,
            "status": o.status,
            "vehicle": o.vehicle,
            "eta_p50": None if o.eta_p50 is None else round(o.eta_p50, 2),
            "eta_p90": None if o.eta_p90 is None else round(o.eta_p90, 2),
            "delivered_at": None if o.delivered_at is None else round(o.delivered_at, 2),
            "at_risk": self._at_risk(o),
            "reassigned": o.reassigned,
            "created_at": round(o.created_at, 2),
        }

    def vehicle_view(self, v: Vehicle, with_route: bool = False) -> dict:
        out = {
            "id": v.id,
            "driver": v.driver,
            "status": v.status,
            "lat": round(v.lat, 6),
            "lon": round(v.lon, 6),
            "target": v.target,
            "queue": list(v.queue),
            "delivered": v.delivered,
            "km": round(v.km, 1),
        }
        if with_route:
            legs = []
            if v.leg is not None:
                legs.append(v.leg.remaining_coords(self.clock))
            legs.extend(v.route_coords)
            out["route"] = legs
        return out

    def snapshot(self) -> dict:
        return {
            "type": "snapshot",
            "clock": round(self.clock, 3),
            "day": self.day.isoformat(),
            "speed": SIM_SPEED,
            "paused": self.paused,
            "plan_version": self.plan_version,
            "vehicles": [self.vehicle_view(v) for v in self.vehicles.values()],
            "orders": [self.order_view(o) for o in self.orders.values()],
            "kpis": self.kpis(),
            "jam": self.jam,
            "events": list(self.events)[-12:],
        }

    def state(self) -> dict:
        snap = self.snapshot()
        snap["type"] = "state"
        snap["vehicles"] = [self.vehicle_view(v, with_route=True) for v in self.vehicles.values()]
        snap["depot"] = {
            "name": DEPOT_NAME,
            "lat": float(self.graph.lat[self.depot_node]),
            "lon": float(self.graph.lon[self.depot_node]),
        }
        snap["shift_start"] = SHIFT_START
        return snap

    def explain_order(self, order_id: str) -> dict | None:
        """ETA explanation for the leg that ends at this order."""
        o = self.orders.get(order_id)
        if o is None:
            return None
        g = self.graph
        prev_node = self.depot_node
        v = self.vehicles.get(o.vehicle) if o.vehicle else None
        if v is not None:
            chain = ([v.target] if v.target and v.target != "DEPOT" else []) + v.queue
            if o.stop.id in chain:
                k = chain.index(o.stop.id)
                prev_node = v.node if k == 0 else self.orders[chain[k - 1]].stop.node
        _, pred = g.shortest([prev_node])
        info = g.path_info(pred[0], prev_node, o.stop.node)
        hour = (o.eta_p50 or self.clock) / 60
        X = leg_features(
            g.lat[prev_node], g.lon[prev_node], o.stop.lat, o.stop.lon,
            info.length_m, info.freeflow_s, info.major_share, info.local_share, hour, self.dow,
        )  # fmt: skip
        q = self.eta.predict(X)
        return {
            "order": self.order_view(o),
            "leg": {
                "from": district_of(float(g.lat[prev_node]), float(g.lon[prev_node])),
                "to": o.stop.area,
                "km": round(info.length_m / 1000, 2),
                "p10": round(float(q.p10[0]), 2),
                "p50": round(float(q.p50[0]), 2),
                "p90": round(float(q.p90[0]), 2),
                "hour": round(hour, 2),
            },
            "explanation": self.eta.explain(X[0], quantile=0.9),
        }

    def track(self, order_id: str) -> dict | None:
        o = self.orders.get(order_id)
        if o is None:
            return None
        v = self.vehicles.get(o.vehicle) if o.vehicle else None
        stops_before = None
        if v is not None and o.status != "delivered":
            chain = ([v.target] if v.target and v.target != "DEPOT" else []) + v.queue
            stops_before = chain.index(o.stop.id) if o.stop.id in chain else None
        return {
            "order": self.order_view(o),
            "clock": round(self.clock, 3),
            "day": self.day.isoformat(),
            "vehicle": None
            if v is None
            else {
                "id": v.id,
                "driver": v.driver.split()[0],
                "lat": round(v.lat, 6),
                "lon": round(v.lon, 6),
                "stops_before": stops_before,
            },
        }
