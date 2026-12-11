"""Route planners.

* ``greedy``: what a dispatcher does by hand. Split orders evenly; each driver goes to
  the nearest remaining address next. Ignores traffic and promised times.
* ``ortools``: capacitated VRP with soft time windows solved by Google OR-Tools
  (cheapest-arc start, guided local search). The travel-time source is a parameter, so
  the same solver runs on free-flow times ("optimize only") or on the ML predictions
  ("predict, then optimize").
"""

from __future__ import annotations

import math
import time

import numpy as np
from ortools.constraint_solver import pywrapcp, routing_enums_pb2

from routewise.opt.problem import Matrices, Plan, Problem, RoutePlan, annotate, stop_loc, vehicle_loc

LATE_PENALTY = 12  # cost per second late, in units of seconds of driving
URGENT_LATE_PENALTY = 40


def greedy(problem: Problem, mats: Matrices) -> Plan:
    t0 = time.perf_counter()
    n_stops = len(problem.stops)
    per_vehicle = math.ceil(n_stops / max(len(problem.vehicles), 1))
    left = set(range(n_stops))
    routes = []
    for vi, veh in enumerate(problem.vehicles):
        route = RoutePlan(vehicle_id=veh.id, vehicle_index=vi)
        loc = vehicle_loc(problem, vi)
        while left and len(route.stops) < min(per_vehicle, veh.capacity):
            j = min(left, key=lambda s: mats.length_m[loc, stop_loc(problem, s)])
            route.stops.append(j)
            left.discard(j)
            loc = stop_loc(problem, j)
        routes.append(route)
    plan = Plan(method="greedy", routes=routes, solve_ms=(time.perf_counter() - t0) * 1000)
    return annotate(plan, problem, mats, source="freeflow")


def warm_start(problem: Problem, mats: Matrices, routes: list[list[int]]) -> Plan:
    """Keep the routes vehicles already have and slot every stop not on one of them in
    at its cheapest position (by median drive time). Re-plans start from this, so the
    search begins near a good answer and drivers keep most of their stops."""
    cost = mats.p50_min
    routes = [list(r[: v.capacity]) for r, v in zip(routes, problem.vehicles)]
    placed = {j for r in routes for j in r}
    for j in range(len(problem.stops)):
        if j in placed:
            continue
        s_loc = stop_loc(problem, j)
        best = None
        for vi, r in enumerate(routes):
            if len(r) >= problem.vehicles[vi].capacity:
                continue
            seq = [vehicle_loc(problem, vi)] + [stop_loc(problem, k) for k in r] + [0]
            for pos in range(len(seq) - 1):
                a, b = seq[pos], seq[pos + 1]
                delta = cost[a, s_loc] + cost[s_loc, b] - cost[a, b]
                if best is None or delta < best[0]:
                    best = (delta, vi, pos)
        if best is None:  # every vehicle is full; the solver will report the plan infeasible
            routes[min(range(len(routes)), key=lambda i: len(routes[i]))].append(j)
        else:
            routes[best[1]].insert(best[2], j)
    return Plan(
        method="warm",
        routes=[
            RoutePlan(vehicle_id=v.id, vehicle_index=vi, stops=r)
            for vi, (v, r) in enumerate(zip(problem.vehicles, routes))
        ],
        solve_ms=0.0,
    )


def ortools(
    problem: Problem,
    mats: Matrices,
    cost: str = "p50",
    window: str = "p90",
    time_limit_s: float = 3.0,
    method: str = "routewise",
    first_solution: str = "PATH_CHEAPEST_ARC",
    initial: Plan | None = None,
) -> Plan:
    """``cost`` and ``window`` pick matrices: freeflow, p50 or p90.

    The arc cost is the expected drive time; promised times are checked against the
    conservative (P90) time so a plan that is only on time when traffic is kind gets
    penalised.
    """
    t0 = time.perf_counter()
    n_veh = len(problem.vehicles)
    cost_m = np.rint(getattr(mats, f"{cost}_min") * 60).astype(np.int64)
    win_m = np.rint(getattr(mats, f"{window}_min") * 60).astype(np.int64)
    service = np.zeros(mats.n, dtype=np.int64)
    demand = np.zeros(mats.n, dtype=np.int64)
    for j, s in enumerate(problem.stops):
        service[stop_loc(problem, j)] = int(s.service_min * 60)
        demand[stop_loc(problem, j)] = s.demand

    base_min = min(v.ready_min for v in problem.vehicles)
    starts = [vehicle_loc(problem, i) for i in range(n_veh)]
    manager = pywrapcp.RoutingIndexManager(mats.n, n_veh, starts, [0] * n_veh)
    routing = pywrapcp.RoutingModel(manager)

    # Dense matrices are evaluated inside OR-Tools; Python callbacks would be called for
    # every arc the search looks at and leave it a fraction of the iterations.
    arc_cost = routing.RegisterTransitMatrix(cost_m.tolist())
    routing.SetArcCostEvaluatorOfAllVehicles(arc_cost)
    time_cb = routing.RegisterTransitMatrix((win_m + service[:, None]).tolist())
    routing.AddDimension(time_cb, 0, 24 * 3600, False, "time")
    time_dim = routing.GetDimensionOrDie("time")
    for i, v in enumerate(problem.vehicles):
        start = int((v.ready_min - base_min) * 60)
        time_dim.CumulVar(routing.Start(i)).SetRange(start, start)
    for j, s in enumerate(problem.stops):
        idx = manager.NodeToIndex(stop_loc(problem, j))
        due = max(int((s.due_min - base_min) * 60), 0)
        time_dim.SetCumulVarSoftUpperBound(
            idx, due, URGENT_LATE_PENALTY if s.urgent else LATE_PENALTY
        )

    cap_cb = routing.RegisterUnaryTransitVector(demand.tolist())
    routing.AddDimensionWithVehicleCapacity(
        cap_cb, 0, [v.capacity for v in problem.vehicles], True, "load"
    )

    params = pywrapcp.DefaultRoutingSearchParameters()
    params.first_solution_strategy = getattr(
        routing_enums_pb2.FirstSolutionStrategy, first_solution
    )
    params.local_search_metaheuristic = (
        routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
    )
    params.time_limit.FromMilliseconds(int(time_limit_s * 1000))
    if initial is not None:
        routing.CloseModelWithParameters(params)
        start = routing.ReadAssignmentFromRoutes(
            [[manager.NodeToIndex(stop_loc(problem, j)) for j in r.stops] for r in initial.routes],
            True,
        )
        solution = routing.SolveFromAssignmentWithParameters(start, params)
    else:
        solution = routing.SolveWithParameters(params)
    if solution is None:
        raise RuntimeError("OR-Tools found no solution")

    routes = []
    first_stop = 1 + n_veh
    for vi, veh in enumerate(problem.vehicles):
        route = RoutePlan(vehicle_id=veh.id, vehicle_index=vi)
        idx = solution.Value(routing.NextVar(routing.Start(vi)))
        while not routing.IsEnd(idx):
            node = manager.IndexToNode(idx)
            if node >= first_stop:
                route.stops.append(node - first_stop)
            idx = solution.Value(routing.NextVar(idx))
        routes.append(route)
    plan = Plan(method=method, routes=routes, solve_ms=(time.perf_counter() - t0) * 1000)
    return annotate(plan, problem, mats, source="freeflow" if cost == "freeflow" else "p50")
