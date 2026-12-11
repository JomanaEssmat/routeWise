"""Ground-truth traffic simulator.

There is no public source of real Alexandria travel times, so RouteWise generates them.
This module is the "world": it decides how long a drive *actually* takes. The ML model
never sees these rules; it only sees trips produced by them, the way a real model only
sees historical deliveries.

Travel time of an edge at hour h on weekday d:

    freeflow_s * (1 + peak(h, d) * susceptibility_edge) * noise

* ``peak`` is a daily profile with morning, afternoon and evening rush hours that changes
  with the day of the week (Friday and Saturday are the Egyptian weekend).
* ``susceptibility`` is higher on major roads, the Corniche and around busy centres
  (Raml Station, Mahatet Masr, Sidi Gaber, Smouha).
* Each leg gets log-normal noise, and a few legs hit an incident (accident, double
  parking, a closed street) that adds 25-80%.
"""

from __future__ import annotations

import hashlib

import numpy as np

from routewise.geo.graph import RoadGraph, haversine_m

# (lat, lon, sigma_m, weight): busy centres that slow everything nearby.
HOTSPOTS = [
    (31.2012, 29.9030, 900, 0.55),  # Raml Station / downtown
    (31.1925, 29.9065, 700, 0.45),  # Mahatet Masr
    (31.2190, 29.9420, 800, 0.50),  # Sidi Gaber
    (31.2110, 29.9500, 900, 0.35),  # Smouha
    (31.2600, 29.9880, 700, 0.30),  # Sidi Bishr
]

# Rough polyline of the Corniche, west to east.
CORNICHE = np.array(
    [
        (31.1995, 29.8880),
        (31.2090, 29.9050),
        (31.2150, 29.9250),
        (31.2225, 29.9400),
        (31.2350, 29.9500),
        (31.2450, 29.9650),
        (31.2580, 29.9850),
        (31.2720, 30.0050),
        (31.2850, 30.0250),
    ]
)

CLASS_SUSCEPTIBILITY = np.array([0.75, 0.85, 0.65, 0.45, 0.22])  # by road_class

# Daily rush hours: (centre hour, width, height) per day type.
PROFILES = {
    "weekday": [(8.6, 1.0, 0.85), (15.0, 1.5, 1.0), (20.0, 1.6, 0.75)],
    "thursday": [(8.6, 1.0, 0.85), (15.0, 1.5, 1.0), (20.5, 1.9, 1.05)],
    "friday": [(10.0, 1.5, 0.15), (17.5, 2.0, 0.55), (21.0, 2.0, 1.0)],
    "saturday": [(10.0, 1.5, 0.45), (15.0, 2.0, 0.6), (20.5, 1.8, 0.8)],
}
BASE_LOAD = 0.12  # traffic that never fully goes away during the day

NOISE_SIGMA = 0.10
INCIDENT_P = 0.04


def day_type(dow: int) -> str:
    """dow: 0 = Monday ... 6 = Sunday."""
    return {3: "thursday", 4: "friday", 5: "saturday"}.get(dow, "weekday")


def peak(hour, dow: int):
    """Congestion level (0 = empty roads, ~1 = worst rush hour). Vectorised over hour."""
    h = np.asarray(hour, dtype=float)
    night = np.clip((h - 6.0) / 1.5, 0, 1) * np.clip((24.5 - h) / 1.5, 0, 1)
    level = np.full_like(h, BASE_LOAD)
    for centre, width, height in PROFILES[day_type(dow)]:
        level = level + height * np.exp(-0.5 * ((h - centre) / width) ** 2)
    return level * night


def _dist_to_polyline_m(lat: np.ndarray, lon: np.ndarray, line: np.ndarray) -> np.ndarray:
    k = 111_320.0
    c = np.cos(np.radians(31.2))
    px, py = lon * k * c, lat * k
    best = np.full(lat.shape, np.inf)
    for (la, lo), (lb, lob) in zip(line[:-1], line[1:], strict=True):
        ax, ay, bx, by = lo * k * c, la * k, lob * k * c, lb * k
        dx, dy = bx - ax, by - ay
        t = np.clip(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        d = np.hypot(px - (ax + t * dx), py - (ay + t * dy))
        best = np.minimum(best, d)
    return best


class TrafficWorld:
    def __init__(self, graph: RoadGraph) -> None:
        self.graph = graph
        lat, lon = graph.edge_mid_lat, graph.edge_mid_lon
        s = CLASS_SUSCEPTIBILITY[graph.road_class].astype(float)
        for hlat, hlon, sigma, w in HOTSPOTS:
            d = haversine_m(lat, lon, hlat, hlon)
            s += w * np.exp(-0.5 * (d / sigma) ** 2)
        corniche = (_dist_to_polyline_m(lat, lon, CORNICHE) < 350) & (graph.road_class <= 2)
        s[corniche] += 0.45
        self.susceptibility = s

    def edge_factor(self, edges: np.ndarray, hour: float, dow: int) -> np.ndarray:
        return 1.0 + float(peak(hour, dow)) * self.susceptibility[edges]

    def expected_leg_s(
        self, edges: np.ndarray, hour: float, dow: int, jam: np.ndarray | None = None
    ) -> float:
        """Mean travel time of a path, without noise. ``jam`` is an extra per-edge multiplier."""
        t = self.graph.freeflow_s[edges] * self.edge_factor(edges, hour, dow)
        if jam is not None:
            t = t * jam[edges]
        return float(t.sum())

    @staticmethod
    def leg_noise(key: str) -> float:
        """Deterministic noise for a leg. Keyed by (scenario, from, to) so two plans that
        drive the same leg experience the same luck: a fair comparison."""
        seed = int.from_bytes(hashlib.blake2b(key.encode(), digest_size=8).digest(), "little")
        rng = np.random.default_rng(seed)
        noise = float(rng.lognormal(0.0, NOISE_SIGMA))
        if rng.random() < INCIDENT_P:
            noise *= float(rng.uniform(1.25, 1.8))
        return noise

    def actual_leg_s(
        self, edges: np.ndarray, hour: float, dow: int, key: str, jam: np.ndarray | None = None
    ) -> float:
        return self.expected_leg_s(edges, hour, dow, jam) * self.leg_noise(key)
