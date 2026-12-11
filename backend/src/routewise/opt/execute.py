"""Drive a plan through the simulated city and measure what really happens."""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np

from routewise.data.traffic import TrafficWorld
from routewise.geo.graph import RoadGraph
from routewise.opt.problem import Matrices, Plan, Problem, stop_loc, vehicle_loc


@dataclass
class Outcome:
    km: float
    drive_min: float
    late: int
    on_time_rate: float
    mean_late_min: float  # among late deliveries
    makespan_min: float  # last vehicle back at the depot, from shift start
    vehicles_used: int
    stops: int
    eta_abs_error_min: float  # |planned P50 arrival - actual arrival|, averaged


def execute(
    plan: Plan,
    problem: Problem,
    mats: Matrices,
    graph: RoadGraph,
    world: TrafficWorld,
    key: str,
) -> Outcome:
    km = drive = 0.0
    late_by: list[float] = []
    eta_err: list[float] = []
    end_times: list[float] = []
    start_min = min(v.ready_min for v in problem.vehicles)
    for r in plan.routes:
        if not r.stops:
            continue
        veh = problem.vehicles[r.vehicle_index]
        loc = vehicle_loc(problem, r.vehicle_index)
        t = veh.ready_min
        for k, j in enumerate(r.stops):
            nxt = stop_loc(problem, j)
            leg = _leg(graph, world, mats, loc, nxt, t, problem.dow, key)
            km += leg[0]
            drive += leg[1]
            t += leg[1]
            eta_err.append(abs(t - r.eta_p50[k]))
            s = problem.stops[j]
            late_by.append(max(t - s.due_min, 0.0))
            t += s.service_min
            loc = nxt
        back = _leg(graph, world, mats, loc, 0, t, problem.dow, key)
        km += back[0]
        drive += back[1]
        end_times.append(t + back[1])
    late = np.array(late_by)
    n_late = int((late > 0).sum())
    return Outcome(
        km=round(km, 2),
        drive_min=round(drive, 1),
        late=n_late,
        on_time_rate=round(1 - n_late / max(len(late), 1), 4),
        mean_late_min=round(float(late[late > 0].mean()), 2) if n_late else 0.0,
        makespan_min=round(max(end_times, default=start_min) - start_min, 1),
        vehicles_used=sum(1 for r in plan.routes if r.stops),
        stops=len(late),
        eta_abs_error_min=round(float(np.mean(eta_err)), 2) if eta_err else 0.0,
    )


def _leg(graph, world, mats, a: int, b: int, t_min: float, dow: int, key: str):
    if mats.nodes[a] == mats.nodes[b]:
        return 0.0, 0.0
    info = graph.path_info(mats.pred[a], int(mats.nodes[a]), int(mats.nodes[b]))
    secs = world.actual_leg_s(
        info.edges, t_min / 60, dow, key=f"{key}-{mats.nodes[a]}-{mats.nodes[b]}"
    )
    return info.length_m / 1000, secs / 60
