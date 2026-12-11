"""Offline pipeline: road graph -> synthetic trips -> ETA models -> optimizer benchmark.

    uv run --group data routewise-pipeline graph      # needs internet + OSMnx
    uv run routewise-pipeline trips
    uv run routewise-pipeline train
    uv run routewise-pipeline benchmark
    uv run routewise-pipeline all                     # trips + train + benchmark

Every step is seeded, so re-running it reproduces the committed artifacts.
"""

from __future__ import annotations

import argparse
import logging
import time
from pathlib import Path

import numpy as np

from routewise.config import get_settings

log = logging.getLogger("routewise.pipeline")

# Large intermediate files (gitignored); the committed outputs go to artifacts/.
DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "processed"


def _graph() -> None:
    from routewise.geo.build_graph import build

    build(get_settings().artifacts_dir / "alexandria.npz")


def _trips() -> None:
    from routewise.data.traffic import TrafficWorld
    from routewise.data.trips import generate, write_sample_csv
    from routewise.geo.graph import RoadGraph

    art = get_settings().artifacts_dir
    graph = RoadGraph.load(art / "alexandria.npz")
    trips = generate(graph, TrafficWorld(graph))
    trips.save(DATA_DIR / "trips.npz")
    write_sample_csv(trips, art / "trips_sample.csv.gz")
    ratio = trips.actual_s / trips.freeflow_s
    log.info(
        "%d trips · median %.1f min · actual/free-flow median %.2f, p90 %.2f",
        len(trips.day),
        float(np.median(trips.actual_s) / 60),
        float(np.median(ratio)),
        float(np.quantile(ratio, 0.9)),
    )


def _train() -> None:
    from routewise.data.trips import TripSet
    from routewise.ml.train import train

    train(TripSet.load(DATA_DIR / "trips.npz"), get_settings().artifacts_dir)


def _benchmark() -> None:
    from routewise.data.traffic import TrafficWorld
    from routewise.geo.graph import RoadGraph
    from routewise.ml.eta import EtaModel
    from routewise.opt.benchmark import run

    art = get_settings().artifacts_dir
    graph = RoadGraph.load(art / "alexandria.npz")
    report = run(graph, EtaModel(art), TrafficWorld(graph), art / "benchmark.json")
    for sc in report["scenarios"]:
        s = sc["summary"]
        log.info(
            "%-7s km %s · late %s · on-time %s",
            sc["id"],
            {m: s[m]["km"] for m in s},
            {m: s[m]["late"] for m in s},
            {m: s[m]["on_time_rate"] for m in s},
        )


STEPS = {"graph": _graph, "trips": _trips, "train": _train, "benchmark": _benchmark}


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="routewise-pipeline", description=__doc__)
    parser.add_argument("step", choices=[*STEPS, "all"])
    args = parser.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    steps = [s for s in STEPS if s != "graph"] if args.step == "all" else [args.step]
    for step in steps:
        t0 = time.perf_counter()
        log.info("== %s", step)
        STEPS[step]()
        log.info("== %s done in %.1f s", step, time.perf_counter() - t0)


if __name__ == "__main__":
    main()
