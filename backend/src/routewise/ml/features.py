"""Features for one driving leg. Shared by training and serving, so they cannot drift."""

from __future__ import annotations

import numpy as np

from routewise.geo.graph import haversine_m

FEATURES = [
    "freeflow_min",
    "dist_km",
    "straight_km",
    "circuity",
    "major_share",
    "local_share",
    "o_lat",
    "o_lon",
    "d_lat",
    "d_lon",
    "hour",
    "dow",
    "is_weekend",
]

# Human-readable groups for explanations (SHAP values are summed per group).
GROUPS = {
    "Time of day": ["hour"],
    "Day of week": ["dow", "is_weekend"],
    "Pickup and drop-off area": ["o_lat", "o_lon", "d_lat", "d_lon"],
    "Road types on the route": ["major_share", "local_share", "circuity"],
    "Trip length": ["freeflow_min", "dist_km", "straight_km"],
}


def leg_features(
    o_lat,
    o_lon,
    d_lat,
    d_lon,
    length_m,
    freeflow_s,
    major_share,
    local_share,
    hour,
    dow,
) -> np.ndarray:
    """Return an (n, len(FEATURES)) float32 matrix. Every argument may be a scalar or array."""
    o_lat, o_lon, d_lat, d_lon = map(np.atleast_1d, (o_lat, o_lon, d_lat, d_lon))
    n = len(o_lat)

    def col(x):
        return np.broadcast_to(np.asarray(x, dtype=np.float64), (n,))

    dist_km = col(length_m) / 1000
    straight_km = haversine_m(o_lat, o_lon, d_lat, d_lon) / 1000
    circuity = np.where(straight_km > 0.05, dist_km / np.maximum(straight_km, 0.05), 1.0)
    dow_c = col(dow)
    is_weekend = ((dow_c == 4) | (dow_c == 5)).astype(np.float64)
    cols = [
        col(freeflow_s) / 60,
        dist_km,
        straight_km,
        circuity,
        col(major_share),
        col(local_share),
        o_lat,
        o_lon,
        d_lat,
        d_lon,
        col(hour),
        dow_c,
        is_weekend,
    ]
    return np.column_stack(cols).astype(np.float32)
