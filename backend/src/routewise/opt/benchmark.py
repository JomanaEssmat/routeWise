"""Benchmark: manual-style greedy vs optimize-only vs predict-then-optimize.

Every method plans the same orders, then every plan is driven through the same
simulated traffic (same noise per leg), so differences come from the plans alone.
"""

from __future__ import annotations

import json
import logging
import statistics
from dataclasses import asdict
from datetime import UTC, datetime
from pathlib import Path

from routewise.data.traffic import TrafficWorld
from routewise.geo.graph import RoadGraph
from routewise.ml.eta import EtaModel
from routewise.opt import solver
from routewise.opt.execute import execute
from routewise.opt.problem import Plan, Problem, build_matrices, stop_loc, vehicle_loc
from routewise.sim.scenario import make_problem

log = logging.getLogger(__name__)

SEEDS = range(1, 9)
TIME_LIMIT_S = 3.0
N_VEHICLES = 10

SCENARIOS = [
    {
        "id": "normal",
        "label": "Normal day",
        "description": "Tuesday, 11:00 start, 120 orders",
        "start": 11 * 60,
        "orders": 120,
        "dow": 1,
    },
    {
        "id": "rush",
        "label": "Rush hour",
        "description": "Tuesday, 16:30 start, 120 orders",
        "start": 16.5 * 60,
        "orders": 120,
        "dow": 1,
    },
    {
        "id": "spike",
        "label": "Demand spike",
        "description": "Tuesday, 16:30 start, 150 orders",
        "start": 16.5 * 60,
        "orders": 150,
        "dow": 1,
    },
]

METHODS = {
    "greedy": {
        "label": "Manual-style",
        "description": "Orders split evenly; each driver goes to the nearest address next.",
    },
    "optimize_only": {
        "label": "Optimize only",
        "description": "OR-Tools with free-flow travel times (no traffic prediction).",
    },
    "routewise": {
        "label": "RouteWise",
        "description": "OR-Tools with ML travel times: P50 as cost, P90 against promised times.",
    },
}

METRICS = (
    "km",
    "drive_min",
    "late",
    "on_time_rate",
    "mean_late_min",
    "eta_abs_error_min",
    "vehicles_used",
    "makespan_min",
)


def _plans(problem: Problem, mats) -> dict[str, Plan]:
    return {
        "greedy": solver.greedy(problem, mats),
        "optimize_only": solver.ortools(
            problem,
            mats,
            cost="freeflow",
            window="freeflow",
            time_limit_s=TIME_LIMIT_S,
            method="optimize_only",
        ),
        "routewise": solver.ortools(problem, mats, time_limit_s=TIME_LIMIT_S),
    }


def _routes_geometry(graph: RoadGraph, problem: Problem, mats, plan: Plan) -> list[dict]:
    out = []
    for r in plan.routes:
        if not r.stops:
            continue
        locs = [vehicle_loc(problem, r.vehicle_index)] + [stop_loc(problem, j) for j in r.stops]
        coords: list[list[float]] = []
        for a, b in zip(locs[:-1], locs[1:], strict=True):
            info = graph.path_info(mats.pred[a], int(mats.nodes[a]), int(mats.nodes[b]))
            coords.extend(graph.edges_coords(info.edges, stride=3))
        out.append(
            {
                "vehicle": r.vehicle_id,
                "path": coords,
                "stops": [[problem.stops[j].lat, problem.stops[j].lon] for j in r.stops],
            }
        )
    return out


def run(graph: RoadGraph, eta: EtaModel, world: TrafficWorld, out: Path) -> dict:
    report = {
        "generated_at": datetime.now(UTC).isoformat(timespec="seconds"),
        "setup": {
            "vehicles": N_VEHICLES,
            "seeds": len(SEEDS),
            "solver_time_limit_s": TIME_LIMIT_S,
            "traffic": "synthetic ground truth on the real Alexandria road graph",
        },
        "methods": METHODS,
        "scenarios": [],
    }
    example = None
    for sc in SCENARIOS:
        runs = []
        for seed in SEEDS:
            problem = make_problem(graph, seed, sc["orders"], N_VEHICLES, sc["start"], sc["dow"])
            mats = build_matrices(graph, eta, problem, hour=sc["start"] / 60 + 1)
            plans = _plans(problem, mats)
            row: dict = {"seed": seed, "matrix_ms": round(mats.paths_ms + mats.predict_ms)}
            for name, plan in plans.items():
                o = execute(plan, problem, mats, graph, world, key=f"{sc['id']}-{seed}")
                row[name] = {**asdict(o), "solve_ms": round(plan.solve_ms)}
            runs.append(row)
            log.info(
                "%s seed %d · late %s",
                sc["id"],
                seed,
                {m: row[m]["late"] for m in METHODS},
            )
            if sc["id"] == "rush" and seed == 1:
                example = {
                    "scenario": sc["id"],
                    "seed": seed,
                    "depot": [float(graph.lat[problem.depot_node]), float(graph.lon[problem.depot_node])],
                    "routes": {
                        m: _routes_geometry(graph, problem, mats, plans[m]) for m in ("greedy", "routewise")
                    },
                    "outcome": {m: row[m] for m in ("greedy", "routewise")},
                }
        summary = {
            m: {
                k: round(statistics.fmean(r[m][k] for r in runs), 3)
                for k in (*METRICS, "solve_ms")
            }
            for m in METHODS
        }
        report["scenarios"].append({**sc, "summary": summary, "runs": runs})
    report["example"] = example
    out.write_text(json.dumps(report), encoding="utf-8")
    return report
