"""Download Alexandria's drivable road network from OpenStreetMap and compact it.

Needs the ``data`` dependency group (OSMnx) and internet access:

    uv run --group data routewise-pipeline graph

The output (``artifacts/alexandria.npz``) is committed, so nothing else needs OSMnx.
"""

from __future__ import annotations

import logging
from pathlib import Path

import numpy as np

from routewise.geo.graph import RoadGraph

log = logging.getLogger(__name__)

# Central Alexandria, from El Max / Wardian in the west to Montaza in the east.
BBOX = (29.86, 31.16, 30.04, 31.30)  # (west, south, east, north)

# Free-flow speeds for urban Alexandria by OSM highway class (km/h). Posted limits
# are ignored on purpose: they describe the law, not how fast traffic moves when empty.
HIGHWAY_SPEED = {
    "motorway": 70,
    "trunk": 55,
    "primary": 42,
    "secondary": 36,
    "tertiary": 30,
    "unclassified": 25,
    "residential": 20,
    "living_street": 12,
    "service": 15,
}
HIGHWAY_CLASS = {
    "motorway": 0,
    "trunk": 0,
    "primary": 1,
    "secondary": 2,
    "tertiary": 3,
}


def _highway(value) -> str:
    tag = value[0] if isinstance(value, list) else value
    return str(tag).removesuffix("_link")


def build(out_path: Path) -> RoadGraph:
    import osmnx as ox  # optional dependency, imported lazily

    ox.settings.use_cache = True
    ox.settings.log_console = False
    log.info("downloading OSM drive network for bbox %s", BBOX)
    g = ox.graph_from_bbox(BBOX, network_type="drive", simplify=True, retain_all=False)
    g = ox.truncate.largest_component(g, strongly=True)
    log.info("graph: %d nodes, %d edges", g.number_of_nodes(), g.number_of_edges())

    node_ids = list(g.nodes)
    index = {n: i for i, n in enumerate(node_ids)}
    lat = np.array([g.nodes[n]["y"] for n in node_ids], dtype=np.float64)
    lon = np.array([g.nodes[n]["x"] for n in node_ids], dtype=np.float64)

    # Keep the shortest of any parallel edges between the same two nodes.
    best: dict[tuple[int, int], tuple[float, dict]] = {}
    for u, v, data in g.edges(data=True):
        key = (index[u], index[v])
        length = float(data.get("length", 0.0))
        if key not in best or length < best[key][0]:
            best[key] = (length, data)

    us, vs, lengths, speeds, classes = [], [], [], [], []
    offsets = [0]
    glat: list[float] = []
    glon: list[float] = []
    for (u, v), (length, data) in best.items():
        hw = _highway(data.get("highway", "unclassified"))
        us.append(u)
        vs.append(v)
        lengths.append(max(length, 1.0))
        speeds.append(HIGHWAY_SPEED.get(hw, 22))
        classes.append(HIGHWAY_CLASS.get(hw, 4))
        geom = data.get("geometry")
        if geom is not None:
            xs, ys = geom.xy
            pts = list(zip(ys, xs, strict=True))
            # Orient the geometry from u to v.
            if abs(pts[0][0] - lat[u]) + abs(pts[0][1] - lon[u]) > abs(pts[-1][0] - lat[u]) + abs(
                pts[-1][1] - lon[u]
            ):
                pts.reverse()
        else:
            pts = [(lat[u], lon[u]), (lat[v], lon[v])]
        for py, px in pts:
            glat.append(py)
            glon.append(px)
        offsets.append(len(glat))

    graph = RoadGraph(
        lat=lat,
        lon=lon,
        u=np.array(us, dtype=np.int32),
        v=np.array(vs, dtype=np.int32),
        length_m=np.array(lengths, dtype=np.float32),
        speed_kph=np.array(speeds, dtype=np.float32),
        road_class=np.array(classes, dtype=np.int8),
        geom_offsets=np.array(offsets, dtype=np.int64),
        geom_lat=np.array(glat, dtype=np.float32),
        geom_lon=np.array(glon, dtype=np.float32),
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    graph.save(out_path)
    log.info("saved %s (%.1f MB)", out_path, out_path.stat().st_size / 1e6)
    return graph
