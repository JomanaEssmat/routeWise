"""Generate a day's delivery problem: orders with promised times and a fleet at the depot."""

from __future__ import annotations

import math

import numpy as np

from routewise.data.areas import DEPOT, district_of, sample_points
from routewise.geo.graph import RoadGraph
from routewise.opt.problem import Problem, Stop, VehicleStart

URGENT_SHARE = 0.1


def make_stops(
    graph: RoadGraph,
    rng: np.random.Generator,
    n: int,
    t0_min: float,
    first_id: int = 1001,
    urgent_share: float = URGENT_SHARE,
    horizon: tuple[float, float] = (60, 210),
) -> list[Stop]:
    lat, lon = sample_points(rng, n)
    nodes = graph.nearest_nodes(lat, lon)
    stops = []
    for k in range(n):
        node = int(nodes[k])
        urgent = bool(rng.random() < urgent_share)
        due = t0_min + (rng.uniform(35, 70) if urgent else rng.uniform(*horizon))
        stops.append(
            Stop(
                id=f"ORD-{first_id + k}",
                node=node,
                lat=float(graph.lat[node]),
                lon=float(graph.lon[node]),
                area=district_of(float(graph.lat[node]), float(graph.lon[node])),
                due_min=round(float(due), 1),
                urgent=urgent,
            )
        )
    return stops


def make_problem(
    graph: RoadGraph,
    seed: int,
    n_orders: int,
    n_vehicles: int,
    t0_min: float,
    dow: int,
) -> Problem:
    rng = np.random.default_rng(seed)
    depot = int(graph.nearest_nodes(*DEPOT)[0])
    capacity = math.ceil(n_orders / n_vehicles) + 4
    vehicles = [
        VehicleStart(id=f"V-{i + 1:02d}", node=depot, ready_min=t0_min, capacity=capacity)
        for i in range(n_vehicles)
    ]
    return Problem(
        depot_node=depot,
        stops=make_stops(graph, rng, n_orders, t0_min),
        vehicles=vehicles,
        dow=dow,
    )
