"""Named Alexandria districts (approximate centroids) used to label stops and orders."""

from __future__ import annotations

import numpy as np

from routewise.geo.graph import haversine_m

DEPOT = (31.2015, 29.9160)  # hub near Bab Sharqi
DEPOT_NAME = "Bab Sharqi hub"

# (name, lat, lon, demand weight): weight ~ how many orders a district generates.
DISTRICTS: list[tuple[str, float, float, float]] = [
    ("Manshiyya", 31.1990, 29.8950, 1.0),
    ("Raml Station", 31.2012, 29.9030, 1.2),
    ("Mahatet Masr", 31.1925, 29.9065, 0.8),
    ("Karmouz", 31.1850, 29.9050, 0.7),
    ("Moharam Bek", 31.1870, 29.9240, 1.0),
    ("Azarita", 31.2050, 29.9120, 0.8),
    ("Chatby", 31.2085, 29.9215, 0.8),
    ("Ibrahimiyya", 31.2110, 29.9300, 1.0),
    ("Sporting", 31.2160, 29.9335, 1.0),
    ("Camp Shezar", 31.2140, 29.9380, 0.7),
    ("Cleopatra", 31.2215, 29.9435, 1.0),
    ("Sidi Gaber", 31.2190, 29.9420, 1.2),
    ("Smouha", 31.2110, 29.9500, 1.4),
    ("Roushdy", 31.2290, 29.9500, 0.9),
    ("Kafr Abdo", 31.2330, 29.9560, 0.9),
    ("Stanley", 31.2385, 29.9510, 0.8),
    ("Glym", 31.2420, 29.9620, 0.9),
    ("San Stefano", 31.2465, 29.9700, 1.0),
    ("Louran", 31.2490, 29.9785, 0.8),
    ("Sidi Bishr", 31.2600, 29.9880, 1.2),
    ("Miami", 31.2705, 30.0030, 1.1),
    ("Asafra", 31.2770, 30.0140, 1.0),
    ("Mandara", 31.2830, 30.0240, 0.8),
    ("Hadara", 31.2000, 29.9400, 0.9),
    ("Wardian", 31.1740, 29.8780, 0.5),
]

_NAMES = np.array([d[0] for d in DISTRICTS])
_LAT = np.array([d[1] for d in DISTRICTS])
_LON = np.array([d[2] for d in DISTRICTS])
WEIGHTS = np.array([d[3] for d in DISTRICTS])


def district_of(lat: float, lon: float) -> str:
    return str(_NAMES[int(np.argmin(haversine_m(lat, lon, _LAT, _LON)))])


def sample_points(rng: np.random.Generator, n: int, spread_m: float = 650.0):
    """Random delivery locations clustered around district centroids by demand weight."""
    idx = rng.choice(len(DISTRICTS), size=n, p=WEIGHTS / WEIGHTS.sum())
    dlat = rng.normal(0, spread_m, n) / 111_320
    dlon = rng.normal(0, spread_m, n) / (111_320 * np.cos(np.radians(31.2)))
    return _LAT[idx] + dlat, _LON[idx] + dlon
