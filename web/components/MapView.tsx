"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DEPOT, MAP_CENTER, MAP_ZOOM, ROUTES } from "@/lib/data";
import { pointAlong, remainingPath } from "@/lib/geo";
import { getSim } from "@/lib/simulation";
import type { Disruption, Order, VehicleState } from "@/lib/types";
import { orderP90 } from "./MlPanel";
import { useTheme, type Theme } from "./theme";
import { IconCar, IconLayers, IconShield } from "./icons";

const DETOUR_PATH: [number, number][] = [
  [31.2105, 29.9435],
  [31.2118, 29.9462],
  [31.2142, 29.9492],
  [31.2182, 29.9492],
];

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas";
const TILES: Record<Theme, { base: string; labels: string; labelOpacity: number }> = {
  light: {
    base: `${ESRI}/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}`,
    labelOpacity: 0.75,
  },
  dark: {
    base: `${ESRI}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`,
    labelOpacity: 0.5,
  },
};

const DEPOT_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V8l7-5 7 5v13"/><path d="M21 21H3"/><path d="M9 21v-6h6v6"/></svg>`;

function findStop(area: string): [number, number] | null {
  for (const r of ROUTES) {
    const hit = r.stops.find((s) => s.name === area || area.includes(s.name));
    if (hit) return hit.point;
  }
  return null;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function vehicleIcon(v: VehicleState, selectedId: string | null): L.DivIcon {
  const cls = v.status === "BREAKDOWN" ? " down" : v.status === "IDLE" ? " idle" : "";
  const sel = selectedId === v.id ? " sel" : "";
  const alert = v.status === "BREAKDOWN" ? `<span class="veh-alert">!</span>` : "";
  return L.divIcon({
    className: "veh-icon",
    iconSize: [0, 0],
    html: `<div class="veh${cls}${sel}">${alert}<span class="veh-id">${escapeHtml(v.id)}</span></div>`,
  });
}

export default function MapView({
  selectedOrder,
  disruption,
  detour,
  breakdownId,
}: {
  selectedOrder: Order | null;
  disruption: Disruption;
  detour: boolean;
  breakdownId: string | null;
}) {
  const { theme } = useTheme();
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tilesRef = useRef<{ base: L.TileLayer; labels: L.TileLayer } | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const routesRef = useRef<L.LayerGroup | null>(null);
  const [layers, setLayers] = useState({ routes: true, traffic: true, geofence: false });

  /* ---------------- bootstrap ---------------- */
  useEffect(() => {
    const el = elRef.current;
    if (!el || mapRef.current) return;
    const sim = getSim();

    const map = L.map(el, {
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
      zoomControl: false,
      zoomSnap: 0.25,
      attributionControl: false,
      minZoom: 11,
      maxZoom: 17,
    });
    mapRef.current = map;

    const t = TILES[document.documentElement.classList.contains("dark") ? "dark" : "light"];
    tilesRef.current = {
      base: L.tileLayer(t.base, { maxZoom: 19 }).addTo(map),
      labels: L.tileLayer(t.labels, { maxZoom: 19, opacity: t.labelOpacity }).addTo(map),
    };
    L.control.zoom({ position: "topright" }).addTo(map);

    routesRef.current = L.layerGroup(
      ROUTES.map((r) => L.polyline(r.path, { className: "rw-route", weight: 2, smoothFactor: 1.5, interactive: false })),
    ).addTo(map);

    L.marker(DEPOT, {
      keyboard: false,
      zIndexOffset: 1000,
      icon: L.divIcon({
        className: "veh-icon",
        iconSize: [0, 0],
        html: `<div class="map-pin"><div class="map-pin-badge">${DEPOT_ICON}</div><div class="map-label">Depot</div></div>`,
      }),
    }).addTo(map);

    sim.vehicles.forEach((v) => {
      const marker = L.marker(pointAlong(ROUTES[v.routeIdx].path, v.progress), {
        icon: vehicleIcon(v, null),
        zIndexOffset: 500,
        keyboard: false,
      }).addTo(map);
      markersRef.current.set(v.id, marker);
    });

    // Animation loop: advance the simulation and move markers every frame.
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      sim.tick(dt);
      for (const v of sim.vehicles) {
        const m = markersRef.current.get(v.id);
        if (!m) continue;
        m.setLatLng(pointAlong(ROUTES[v.routeIdx].path, v.progress));
        m.getElement()?.querySelector(".veh")?.classList.toggle("idle", v.status === "IDLE");
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const markers = markersRef.current;
    return () => {
      cancelAnimationFrame(raf);
      markers.clear();
      map.remove();
      mapRef.current = null;
      tilesRef.current = null;
      routesRef.current = null;
    };
  }, []);

  /* ---------------- basemap follows the theme ---------------- */
  useEffect(() => {
    const tiles = tilesRef.current;
    if (!tiles) return;
    const t = TILES[theme];
    tiles.base.setUrl(t.base);
    tiles.labels.setUrl(t.labels);
    tiles.labels.setOpacity(t.labelOpacity);
  }, [theme]);

  /* ---------------- selected order: route + destination ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    const o = selectedOrder;
    if (!map || !o) return;
    const v = getSim().vehicles.find((x) => x.id === o.vehicleId);
    if (!v) return;

    const route = ROUTES[v.routeIdx];
    const grp = L.layerGroup().addTo(map);
    L.polyline(route.path, { className: "rw-route-trail", weight: 8, interactive: false }).addTo(grp);
    L.polyline(remainingPath(route.path, v.progress), { className: "rw-route-active", weight: 3.5, interactive: false }).addTo(grp);

    const stop = findStop(o.area) ?? route.path[route.path.length - 1];
    L.circleMarker(stop, { className: "rw-stop", radius: 7, weight: 2 })
      .addTo(grp)
      .bindTooltip(
        `<div style="font-weight:600">${escapeHtml(o.id)} · ${escapeHtml(o.area)}</div><div style="color:var(--mute)">P90 ${orderP90(o).toFixed(1)} min · ${escapeHtml(o.vehicleId)}</div>`,
        { direction: "top", offset: [0, -8], className: "rw-tooltip" },
      );

    return () => {
      grp.remove();
    };
  }, [selectedOrder]);

  /* ---------------- marker styling on selection / breakdown ---------------- */
  useEffect(() => {
    const sim = getSim();
    markersRef.current.forEach((m, id) => {
      const v = sim.vehicles.find((x) => x.id === id);
      if (v) m.setIcon(vehicleIcon(v, selectedOrder?.vehicleId ?? null));
    });
  }, [selectedOrder?.vehicleId, breakdownId]);

  /* ---------------- congestion ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || disruption.type !== "jam" || !disruption.point || !layers.traffic) return;
    const grp = L.layerGroup().addTo(map);
    L.circle(disruption.point, {
      className: "rw-jam",
      radius: disruption.radius ?? 800,
      weight: 1,
      opacity: 0.6,
      fillOpacity: 0.08,
      interactive: false,
    }).addTo(grp);
    L.circle(disruption.point, { className: "rw-jam", radius: 240, weight: 0, fillOpacity: 0.22, interactive: false }).addTo(grp);
    L.marker(disruption.point, {
      keyboard: false,
      icon: L.divIcon({
        className: "veh-icon",
        iconSize: [0, 0],
        html: `<div class="jam-anchor"><div class="map-label critical">Traffic jam · +6.5 min</div></div>`,
      }),
    }).addTo(grp);
    return () => {
      grp.remove();
    };
  }, [disruption.type, disruption.point, disruption.radius, layers.traffic]);

  /* ---------------- detour ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !detour) return;
    const grp = L.layerGroup().addTo(map);
    L.polyline(DETOUR_PATH, { className: "rw-detour-wash", weight: 9, lineCap: "round", interactive: false }).addTo(grp);
    L.polyline(DETOUR_PATH, { className: "rw-detour", weight: 3, dashArray: "6 7", lineCap: "round", interactive: false }).addTo(grp);
    return () => {
      grp.remove();
    };
  }, [detour]);

  /* ---------------- geofence ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !layers.geofence) return;
    const circle = L.circle(DEPOT, { className: "rw-geofence", radius: 2300, weight: 1.5, dashArray: "4 8", interactive: false }).addTo(map);
    return () => {
      circle.remove();
    };
  }, [layers.geofence]);

  /* ---------------- route network visibility ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    const routes = routesRef.current;
    if (!map || !routes) return;
    if (layers.routes) routes.addTo(map);
    else routes.remove();
  }, [layers.routes]);

  const toggles = [
    { key: "routes", label: "Routes", icon: IconLayers },
    { key: "traffic", label: "Traffic", icon: IconCar },
    { key: "geofence", label: "Service area", icon: IconShield },
  ] as const;

  return (
    <div className="flex h-full w-full flex-col">
      <div className="relative min-h-0 flex-1 overflow-hidden bg-subtle">
        <div ref={elRef} className="absolute inset-0 z-0" aria-label="Fleet map of Alexandria" role="region" />

        <div className="absolute left-3 top-3 z-[900]">
          <div className="inline-flex rounded-lg border border-line bg-surface/95 p-0.5 shadow-pop backdrop-blur" role="group" aria-label="Map layers">
            {toggles.map((t) => {
              const on = layers[t.key];
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setLayers((s) => ({ ...s, [t.key]: !s[t.key] }))}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    on ? "bg-subtle text-ink" : "text-faint hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 text-xs text-mute">
        <span className="flex items-center gap-1.5">
          <span className="h-[3px] w-4 rounded-full bg-series-1" /> Route
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 border-t-2 border-dashed border-warning" /> Detour
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-critical/60" /> Congestion
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-series-1 ring-2 ring-surface" /> Vehicle
        </span>
        <span className="ml-auto text-[11px] text-faint">© Esri · © OpenStreetMap contributors</span>
      </div>
    </div>
  );
}
