"""Routing problem data, travel-time matrices and plan containers."""

from __future__ import annotations

import time
from dataclasses import dataclass, field

import numpy as np

from routewise.geo.graph import MAJOR_MAX_CLASS, RoadGraph
from routewise.ml.eta import EtaModel
from routewise.ml.features import leg_features


@dataclass
class Stop:
    id: str
    node: int
    lat: float
    lon: float
    area: str
    due_min: float  # latest promised arrival, minutes since midnight
    service_min: float = 3.0
    demand: int = 1
    urgent: bool = False


@dataclass
class VehicleStart:
    id: str
    node: int
    ready_min: float  # when the vehicle can leave its start node
    capacity: int


@dataclass
class Problem:
    depot_node: int
    stops: list[Stop]
    vehicles: list[VehicleStart]
    dow: int


@dataclass
class Matrices:
    """Location-indexed matrices. Locations: 0 = depot, then one per vehicle start, then stops."""

    nodes: np.ndarray
    length_m: np.ndarray
    freeflow_min: np.ndarray
    p10_min: np.ndarray
    p50_min: np.ndarray
    p90_min: np.ndarray
    pred: np.ndarray  # Dijkstra predecessor rows, one per location
    hour: float
    predict_ms: float = 0.0
    paths_ms: float = 0.0

    @property
    def n(self) -> int:
        return len(self.nodes)


def locations(problem: Problem) -> np.ndarray:
    return np.array(
        [problem.depot_node] + [v.node for v in problem.vehicles] + [s.node for s in problem.stops],
        dtype=np.int64,
    )


def vehicle_loc(problem: Problem, i: int) -> int:
    return 1 + i


def stop_loc(problem: Problem, j: int) -> int:
    return 1 + len(problem.vehicles) + j


def build_matrices(
    graph: RoadGraph,
    eta: EtaModel | None,
    problem: Problem,
    hour: float,
    jam: np.ndarray | None = None,
) -> Matrices:
    """Shortest paths between all locations, then ML ETAs for every pair.

    ``jam`` (per-edge time multiplier) models a known incident: paths avoid it and the
    predicted times include the slowdown on edges that still cross it.
    """
    nodes = locations(problem)
    n = len(nodes)
    t0 = time.perf_counter()
    weights = graph.weights_with(jam)
    _, pred = graph.shortest(nodes, weights)

    length_e = graph.length_m.astype(np.float64)
    cols = [
        length_e,
        graph.freeflow_s,
        np.where(graph.road_class <= MAJOR_MAX_CLASS, length_e, 0.0),
        np.where(graph.road_class >= 4, length_e, 0.0),
    ]
    if jam is not None:
        cols.append(graph.freeflow_s * jam)
    attrs = np.column_stack(cols)
    sums = graph.pair_sums(pred, nodes, nodes, attrs)
    length, ff = sums[:, :, 0], sums[:, :, 1]
    with np.errstate(divide="ignore", invalid="ignore"):
        major = np.where(length > 0, sums[:, :, 2] / length, 0.0)
        local = np.where(length > 0, sums[:, :, 3] / length, 0.0)
        jam_ratio = np.where(ff > 0, sums[:, :, 4] / ff, 1.0) if jam is not None else np.ones((n, n))
    paths_ms = (time.perf_counter() - t0) * 1000

    t1 = time.perf_counter()
    ff_min = ff / 60
    if eta is None:
        p10 = p50 = p90 = ff_min.copy()
    else:
        ii, jj = np.nonzero(ff > 0)
        X = leg_features(
            graph.lat[nodes[ii]],
            graph.lon[nodes[ii]],
            graph.lat[nodes[jj]],
            graph.lon[nodes[jj]],
            length[ii, jj],
            ff[ii, jj],
            major[ii, jj],
            local[ii, jj],
            hour,
            problem.dow,
        )
        q = eta.predict(X)
        p10, p50, p90 = (np.zeros((n, n)) for _ in range(3))
        p10[ii, jj], p50[ii, jj], p90[ii, jj] = q.p10, q.p50, q.p90
    predict_ms = (time.perf_counter() - t1) * 1000

    return Matrices(
        nodes=nodes,
        length_m=length,
        freeflow_min=ff_min,
        p10_min=p10 * jam_ratio,
        p50_min=p50 * jam_ratio,
        p90_min=p90 * jam_ratio,
        pred=pred.astype(np.int32),
        hour=hour,
        predict_ms=predict_ms,
        paths_ms=paths_ms,
    )


@dataclass
class RoutePlan:
    vehicle_id: str
    vehicle_index: int
    stops: list[int] = field(default_factory=list)  # indices into problem.stops, in order
    # Planned arrival per stop (minutes since midnight): median and a conservative bound.
    eta_p50: list[float] = field(default_factory=list)
    eta_p90: list[float] = field(default_factory=list)


@dataclass
class Plan:
    method: str
    routes: list[RoutePlan]
    solve_ms: float
    planned_km: float = 0.0

    def stop_count(self) -> int:
        return sum(len(r.stops) for r in self.routes)


def annotate(plan: Plan, problem: Problem, mats: Matrices, source: str = "p50") -> Plan:
    """Fill planned arrival times and km, using the travel times the planner believed in
    (``source``: freeflow or p50). Leg uncertainty is combined as independent:
    worst case = cumulative median + sqrt(sum of squared (P90 - P50) per leg)."""
    total_m = 0.0
    base = getattr(mats, f"{source}_min")
    for r in plan.routes:
        veh = problem.vehicles[r.vehicle_index]
        loc = vehicle_loc(problem, r.vehicle_index)
        t = veh.ready_min
        spread2 = 0.0
        r.eta_p50, r.eta_p90 = [], []
        for j in r.stops:
            nxt = stop_loc(problem, j)
            t += base[loc, nxt]
            spread2 += max(mats.p90_min[loc, nxt] - mats.p50_min[loc, nxt], 0.0) ** 2
            total_m += mats.length_m[loc, nxt]
            r.eta_p50.append(round(t, 2))
            r.eta_p90.append(round(t + spread2**0.5, 2))
            t += problem.stops[j].service_min
            loc = nxt
        total_m += mats.length_m[loc, 0]
    plan.planned_km = round(float(total_m) / 1000, 2)
    return plan
