"""Synthetic delivery-trip history for Alexandria.

Each trip is a drive between two delivery addresses on the real road graph, at a random
time over 60 days. Its *actual* duration comes from the ``TrafficWorld``; the features are
what a delivery company would really log (where, when, which roads).
"""

from __future__ import annotations

import csv
import gzip
import logging
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from pathlib import Path

import numpy as np

from routewise.data.areas import sample_points
from routewise.data.traffic import TrafficWorld
from routewise.geo.graph import RoadGraph, haversine_m
from routewise.ml.features import leg_features

log = logging.getLogger(__name__)

START_DATE = date(2026, 9, 1)
N_DAYS = 60
N_TRIPS = 80_000
N_ORIGINS = 1_600
BATCH = 100

# Share of trips per hour of day (07:00-23:59): deliveries follow working and evening hours.
HOUR_WEIGHTS = np.array(
    [0.5, 0.8, 1.0, 1.0, 1.1, 1.2, 1.2, 1.1, 1.2, 1.3, 1.3, 1.3, 1.2, 1.1, 0.9, 0.7, 0.4]
)


@dataclass
class TripSet:
    day: np.ndarray
    dow: np.ndarray
    hour: np.ndarray
    o_lat: np.ndarray
    o_lon: np.ndarray
    d_lat: np.ndarray
    d_lon: np.ndarray
    length_m: np.ndarray
    freeflow_s: np.ndarray
    major_share: np.ndarray
    local_share: np.ndarray
    actual_s: np.ndarray

    def features(self) -> np.ndarray:
        return leg_features(
            self.o_lat,
            self.o_lon,
            self.d_lat,
            self.d_lon,
            self.length_m,
            self.freeflow_s,
            self.major_share,
            self.local_share,
            self.hour,
            self.dow,
        )

    def save(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        np.savez_compressed(path, **self.__dict__)

    @classmethod
    def load(cls, path: Path) -> TripSet:
        with np.load(path) as z:
            return cls(**{k: z[k] for k in z.files})


def generate(graph: RoadGraph, world: TrafficWorld, seed: int = 7) -> TripSet:
    rng = np.random.default_rng(seed)

    # Address pool: clustered around districts, plus uniform coverage of the network.
    plat, plon = sample_points(rng, 4_000)
    pool = np.unique(
        np.concatenate([graph.nearest_nodes(plat, plon), rng.choice(graph.n_nodes, 1_500)])
    )
    origins = rng.choice(pool, size=N_ORIGINS, replace=False)
    per_origin = N_TRIPS // N_ORIGINS

    cols: dict[str, list] = {k: [] for k in TripSet.__dataclass_fields__}
    start_dow = START_DATE.weekday()
    hour_p = HOUR_WEIGHTS / HOUR_WEIGHTS.sum()

    for b in range(0, N_ORIGINS, BATCH):
        batch = origins[b : b + BATCH]
        _, pred = graph.shortest(batch)
        for row, o in enumerate(batch):
            straight = haversine_m(graph.lat[o], graph.lon[o], graph.lat[pool], graph.lon[pool])
            candidates = pool[(straight > 700) & (straight < 14_000)]
            dests = rng.choice(candidates, size=per_origin)
            for d in dests:
                info = graph.path_info(pred[row], int(o), int(d))
                day = int(rng.integers(N_DAYS))
                dow = (start_dow + day) % 7
                hour = 7 + int(rng.choice(len(HOUR_WEIGHTS), p=hour_p)) + float(rng.random())
                actual = world.actual_leg_s(info.edges, hour, dow, key=f"trip-{seed}-{o}-{d}-{day}")
                for k, val in (
                    ("day", day),
                    ("dow", dow),
                    ("hour", hour),
                    ("o_lat", graph.lat[o]),
                    ("o_lon", graph.lon[o]),
                    ("d_lat", graph.lat[d]),
                    ("d_lon", graph.lon[d]),
                    ("length_m", info.length_m),
                    ("freeflow_s", info.freeflow_s),
                    ("major_share", info.major_share),
                    ("local_share", info.local_share),
                    ("actual_s", actual),
                ):
                    cols[k].append(val)
        log.info("trips: %d / %d origins", min(b + BATCH, N_ORIGINS), N_ORIGINS)

    return TripSet(
        day=np.array(cols["day"], dtype=np.int16),
        dow=np.array(cols["dow"], dtype=np.int8),
        hour=np.array(cols["hour"], dtype=np.float32),
        o_lat=np.array(cols["o_lat"]),
        o_lon=np.array(cols["o_lon"]),
        d_lat=np.array(cols["d_lat"]),
        d_lon=np.array(cols["d_lon"]),
        length_m=np.array(cols["length_m"], dtype=np.float32),
        freeflow_s=np.array(cols["freeflow_s"], dtype=np.float32),
        major_share=np.array(cols["major_share"], dtype=np.float32),
        local_share=np.array(cols["local_share"], dtype=np.float32),
        actual_s=np.array(cols["actual_s"], dtype=np.float32),
    )


def trip_departure(day: int, hour: float) -> datetime:
    return datetime.combine(START_DATE + timedelta(days=int(day)), datetime.min.time()) + timedelta(
        hours=float(hour)
    )


def write_sample_csv(trips: TripSet, path: Path, n: int = 20_000, seed: int = 11) -> None:
    """A sample of the history, loaded into PostGIS by the API for spatial queries."""
    rng = np.random.default_rng(seed)
    idx = np.sort(rng.choice(len(trips.day), size=min(n, len(trips.day)), replace=False))
    path.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(path, "wt", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(
            ["departed_at", "o_lat", "o_lon", "d_lat", "d_lon", "dist_km", "freeflow_min", "actual_min"]
        )
        for i in idx:
            w.writerow(
                [
                    trip_departure(trips.day[i], trips.hour[i]).isoformat(timespec="seconds"),
                    f"{trips.o_lat[i]:.6f}",
                    f"{trips.o_lon[i]:.6f}",
                    f"{trips.d_lat[i]:.6f}",
                    f"{trips.d_lon[i]:.6f}",
                    f"{trips.length_m[i] / 1000:.3f}",
                    f"{trips.freeflow_s[i] / 60:.2f}",
                    f"{trips.actual_s[i] / 60:.2f}",
                ]
            )
