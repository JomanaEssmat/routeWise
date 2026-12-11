"""Compact, numpy-backed road graph of Alexandria.

The graph is built once from OpenStreetMap (see ``build_graph.py``) and stored as a
small ``.npz`` file, so the API and the pipelines never need OSMnx or network access.
Shortest paths use SciPy's C implementation of Dijkstra on a CSR matrix.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree

# Road classes, coarsest first. Index = value stored in ``road_class``.
ROAD_CLASSES = ("motorway/trunk", "primary", "secondary", "tertiary", "local")
MAJOR_MAX_CLASS = 1  # motorway/trunk and primary count as "major" roads

EARTH_R = 6_371_000.0


def haversine_m(lat1, lon1, lat2, lon2):
    """Great-circle distance in metres; works on scalars and numpy arrays."""
    p1, p2 = np.radians(lat1), np.radians(lat2)
    dp = p2 - p1
    dl = np.radians(np.asarray(lon2) - np.asarray(lon1))
    a = np.sin(dp / 2) ** 2 + np.cos(p1) * np.cos(p2) * np.sin(dl / 2) ** 2
    return 2 * EARTH_R * np.arcsin(np.sqrt(a))


@dataclass
class PathInfo:
    """Aggregates along one shortest path."""

    nodes: np.ndarray
    edges: np.ndarray
    length_m: float
    freeflow_s: float
    major_share: float
    local_share: float


@dataclass
class RoadGraph:
    lat: np.ndarray
    lon: np.ndarray
    u: np.ndarray
    v: np.ndarray
    length_m: np.ndarray
    speed_kph: np.ndarray
    road_class: np.ndarray
    geom_offsets: np.ndarray
    geom_lat: np.ndarray
    geom_lon: np.ndarray
    _tree: cKDTree = field(init=False, repr=False)

    def __post_init__(self) -> None:
        self.freeflow_s = np.maximum(self.length_m / (self.speed_kph / 3.6), 0.5).astype(np.float64)
        n = self.n_nodes
        self.csr = csr_matrix((self.freeflow_s, (self.u, self.v)), shape=(n, n))
        # Edge id from (u, v): binary search over sorted u * n + v keys.
        keys = self.u.astype(np.int64) * n + self.v
        self._edge_order = np.argsort(keys)
        self._edge_keys = keys[self._edge_order]
        self._lat0 = float(np.mean(self.lat))
        self._tree = cKDTree(self._project(self.lat, self.lon))
        self.edge_mid_lat = (self.lat[self.u] + self.lat[self.v]) / 2
        self.edge_mid_lon = (self.lon[self.u] + self.lon[self.v]) / 2

    # ------------------------------------------------------------------ io
    @classmethod
    def load(cls, path: str | Path) -> RoadGraph:
        with np.load(path) as z:
            return cls(**{k: z[k] for k in z.files})

    def save(self, path: str | Path) -> None:
        np.savez_compressed(
            path,
            lat=self.lat,
            lon=self.lon,
            u=self.u,
            v=self.v,
            length_m=self.length_m,
            speed_kph=self.speed_kph,
            road_class=self.road_class,
            geom_offsets=self.geom_offsets,
            geom_lat=self.geom_lat,
            geom_lon=self.geom_lon,
        )

    # ----------------------------------------------------------- basics
    @property
    def n_nodes(self) -> int:
        return len(self.lat)

    @property
    def n_edges(self) -> int:
        return len(self.u)

    def _project(self, lat, lon) -> np.ndarray:
        k = math.pi / 180 * EARTH_R
        x = np.asarray(lon) * k * math.cos(math.radians(self._lat0))
        y = np.asarray(lat) * k
        return np.column_stack([x, y])

    def nearest_nodes(self, lat, lon) -> np.ndarray:
        lat = np.atleast_1d(lat)
        lon = np.atleast_1d(lon)
        _, idx = self._tree.query(self._project(lat, lon))
        return np.asarray(idx, dtype=np.int64)

    def bbox(self) -> tuple[float, float, float, float]:
        """(south, west, north, east)."""
        return (
            float(self.lat.min()),
            float(self.lon.min()),
            float(self.lat.max()),
            float(self.lon.max()),
        )

    # ------------------------------------------------------- shortest paths
    def weights_with(self, multiplier: np.ndarray | None) -> csr_matrix:
        """CSR travel-time matrix, optionally scaled per edge (e.g. a known traffic jam)."""
        if multiplier is None:
            return self.csr
        return csr_matrix((self.freeflow_s * multiplier, (self.u, self.v)), shape=self.csr.shape)

    def shortest(self, sources, weights: csr_matrix | None = None):
        """Dijkstra from each source. Returns (dist_s, predecessors), one row per source."""
        dist, pred = dijkstra(
            weights if weights is not None else self.csr,
            directed=True,
            indices=np.atleast_1d(sources),
            return_predecessors=True,
        )
        return dist, pred

    @staticmethod
    def reconstruct(pred_row: np.ndarray, source: int, target: int) -> np.ndarray:
        if source == target:
            return np.array([source], dtype=np.int64)
        out = [target]
        node = target
        while node != source:
            node = pred_row[node]
            if node < 0:
                raise ValueError(f"no path from {source} to {target}")
            out.append(node)
        out.reverse()
        return np.asarray(out, dtype=np.int64)

    def edge_ids(self, u: np.ndarray, v: np.ndarray) -> np.ndarray:
        keys = np.asarray(u, dtype=np.int64) * self.n_nodes + np.asarray(v, dtype=np.int64)
        return self._edge_order[np.searchsorted(self._edge_keys, keys)]

    def edges_of(self, nodes: np.ndarray) -> np.ndarray:
        if len(nodes) < 2:
            return np.empty(0, dtype=np.int64)
        return self.edge_ids(nodes[:-1], nodes[1:])

    def path_info(self, pred_row: np.ndarray, source: int, target: int) -> PathInfo:
        nodes = self.reconstruct(pred_row, source, target)
        edges = self.edges_of(nodes)
        length = float(self.length_m[edges].sum()) if len(edges) else 0.0
        cls = self.road_class[edges]
        major = float(self.length_m[edges][cls <= MAJOR_MAX_CLASS].sum())
        local = float(self.length_m[edges][cls >= 4].sum())
        return PathInfo(
            nodes=nodes,
            edges=edges,
            length_m=length,
            freeflow_s=float(self.freeflow_s[edges].sum()) if len(edges) else 0.0,
            major_share=major / length if length else 0.0,
            local_share=local / length if length else 0.0,
        )

    def pair_sums(
        self, pred: np.ndarray, sources: np.ndarray, targets: np.ndarray, edge_attrs: np.ndarray
    ) -> np.ndarray:
        """Sum per-edge attributes (columns of ``edge_attrs``, shape (n_edges, k)) along the
        shortest path from every source to every target. Returns (n_sources, n_targets, k).

        All source-target pairs walk back towards their source together, one vectorised
        step per hop, so the cost is ~max path length numpy calls instead of a Python walk
        per pair.
        """
        sources = np.asarray(sources, dtype=np.int64)
        targets = np.asarray(targets, dtype=np.int64)
        ns, nt = len(sources), len(targets)
        row = np.repeat(np.arange(ns), nt)
        src = sources[row]
        cur = np.tile(targets, ns)
        acc = np.zeros((ns * nt, edge_attrs.shape[1]))
        idx = np.nonzero(cur != src)[0]
        while len(idx):
            parent = pred[row[idx], cur[idx]].astype(np.int64)
            ok = parent >= 0
            idx, parent = idx[ok], parent[ok]
            acc[idx] += edge_attrs[self.edge_ids(parent, cur[idx])]
            cur[idx] = parent
            idx = idx[parent != src[idx]]
        return acc.reshape(ns, nt, -1)

    def edges_coords(self, edges: np.ndarray, stride: int = 1) -> list[list[float]]:
        """Polyline [[lat, lon], ...] following each edge's geometry."""
        coords: list[list[float]] = []
        for e in edges:
            a, b = int(self.geom_offsets[e]), int(self.geom_offsets[e + 1])
            lats, lons = self.geom_lat[a:b], self.geom_lon[a:b]
            start = 1 if coords else 0
            for i in range(start, len(lats), stride):
                coords.append([round(float(lats[i]), 6), round(float(lons[i]), 6)])
            if stride > 1 and (len(lats) - 1) % stride:
                coords.append([round(float(lats[-1]), 6), round(float(lons[-1]), 6)])
        return coords
