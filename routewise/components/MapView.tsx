"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DEPOT, MAP_CENTER, MAP_ZOOM, ROUTES } from "@/lib/data";
import { pointAlong, remainingPath } from "@/lib/geo";
import { getSim } from "@/lib/simulation";
import type { Disruption, Order, VehicleState } from "@/lib/types";
import { IconCar, IconLayers, IconShield } from "./icons";

const DETOUR_PATH: [number, number][] = [
  [31.2105, 29.9435],
  [31.2118, 29.9462],
  [31.2142, 29.9492],
  [31.2182, 29.9492],
];

function findStop(area: string): [number, number] | null {
  for (const r of ROUTES) {
    const hit = r.stops.find((s) => s.name === area || area.includes(s.name));
    if (hit) return hit.point;
  }
  return null;
}

function makeIcon(v: VehicleState, selectedId: string | null): L.DivIcon {
  const statusCls = v.status === "BREAKDOWN" ? "down" : v.status === "IDLE" ? "warn" : "";
  const sel = selectedId && v.id === selectedId ? " sel" : "";
  const alert = v.status === "BREAKDOWN" ? `<span class="veh-alert">!</span>` : "";
  return L.divIcon({
    className: "veh-icon",
    iconSize: [0, 0],
    html: `<div class="veh ${statusCls}${sel}"><span class="veh-ring"></span><span class="veh-dot"></span>${alert}<span class="veh-id">${v.id}</span></div>`,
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
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const routeLines = useRef<L.Polyline[]>([]);
  const highlightRef = useRef<L.LayerGroup | null>(null);
  const jamRef = useRef<L.LayerGroup | null>(null);
  const geofenceRef = useRef<L.Circle | null>(null);
  const [layers, setLayers] = useState({ routes: true, traffic: true, geofence: false });

  /* ---------------- map bootstrap ---------------- */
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

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, attribution: "Esri" }
    ).addTo(map);

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, opacity: 0.45 }
    ).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    // faint network of all active routes
    ROUTES.forEach((r) => {
      const line = L.polyline(r.path, {
        color: "#22d3ee",
        weight: 2,
        opacity: 0.13,
        smoothFactor: 1.5,
      }).addTo(map);
      routeLines.current.push(line);
    });

    // depot hub
    L.marker(DEPOT, {
      icon: L.divIcon({
        className: "depot-icon",
        iconSize: [0, 0],
        html: `<div class="depot"><div class="depot-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 21V8l7-5 7 5v13"/><path d="M21 21H3"/><path d="M9 21v-6h6v6"/>
          </svg>
        </div><div class="depot-label">DEPOT HUB</div></div>`,
      }),
    }).addTo(map);

    // vehicles
    sim.vehicles.forEach((v) => {
      const pos = pointAlong(ROUTES[v.routeIdx].path, v.progress);
      const marker = L.marker(pos, {
        icon: makeIcon(v, null),
        zIndexOffset: 500,
        keyboard: false,
      }).addTo(map);
      markersRef.current.set(v.id, marker);
    });

    // animation loop — 60 fps marker updates
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      sim.tick(dt);
      sim.vehicles.forEach((v) => {
        const m = markersRef.current.get(v.id);
        if (m) {
          m.setLatLng(pointAlong(ROUTES[v.routeIdx].path, v.progress));
          const el = m.getElement() as HTMLElement | null;
          if (el) {
            const dot = el.querySelector(".veh") as HTMLElement | null;
            if (dot) dot.style.opacity = v.status === "IDLE" ? "0.35" : "1";
          }
        }
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      markersRef.current.clear();
      routeLines.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  /* ---------------- selection highlight ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    highlightRef.current?.remove();
    const grp = L.layerGroup().addTo(map);
    const o = selectedOrder;
    if (o) {
      const sim = getSim();
      const v = sim.vehicles.find((x) => x.id === o.vehicleId);
      if (v) {
        const route = ROUTES[v.routeIdx];
        const rem = remainingPath(route.path, v.progress);
        L.polyline(route.path, { color: "#22d3ee", weight: 8, opacity: 0.08, smoothFactor: 1 }).addTo(grp);
        L.polyline(rem, { color: "#22d3ee", weight: 3, opacity: 0.95, smoothFactor: 1 }).addTo(grp);
        L.polyline(rem, { color: "#ffffff", weight: 1, opacity: 0.45, smoothFactor: 1 }).addTo(grp);

        const stop = findStop(o.area) ?? route.path[route.path.length - 1];
        L.circleMarker(stop, {
          radius: 7,
          color: "#0e7490",
          weight: 2,
          fillColor: "#22d3ee",
          fillOpacity: 0.95,
        })
          .addTo(grp)
          .bindTooltip(
            `<div class="mono" style="font-size:10px">${o.id} · ${o.area}<br/><span style="color:#94a6bd">P90 ${(
              o.baseMin +
              o.factors.reduce((s, f) => s + (f.kind === "add" ? f.minutes : -f.minutes), 0)
            ).toFixed(1)} min · ${o.vehicleId}</span></div>`,
            { direction: "top", offset: [0, -10], className: "rw-tooltip" }
          );

        const p = pointAlong(route.path, v.progress);
        L.circleMarker(p, {
          radius: 5,
          color: "#06202b",
          weight: 2,
          fillColor: "#34d399",
          fillOpacity: 1,
        }).addTo(grp);
      }
    }
    highlightRef.current = grp;
    return () => {
      grp.remove();
      highlightRef.current = null;
    };
  }, [selectedOrder?.id]);

  /* ---------------- marker icons on selection / breakdown ---------------- */
  useEffect(() => {
    const sim = getSim();
    markersRef.current.forEach((m, id) => {
      const v = sim.vehicles.find((x) => x.id === id);
      if (v) m.setIcon(makeIcon(v, selectedOrder?.vehicleId ?? null));
    });
  }, [selectedOrder?.vehicleId, breakdownId]);

  /* ---------------- congestion + detour ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    jamRef.current?.remove();
    jamRef.current = null;
    if (!map) return;
    if (disruption.type !== "jam" || !disruption.point || !layers.traffic) return;

    const grp = L.layerGroup().addTo(map);
    L.circle(disruption.point, {
      radius: disruption.radius ?? 800,
      color: "#fb7185",
      weight: 1,
      opacity: 0.55,
      fillColor: "#fb7185",
      fillOpacity: 0.1,
      className: "jam-circle",
    }).addTo(grp);
    L.circle(disruption.point, {
      radius: 240,
      color: "#fb7185",
      weight: 0,
      fillColor: "#fb7185",
      fillOpacity: 0.26,
    }).addTo(grp);
    L.marker(disruption.point, {
      icon: L.divIcon({
        className: "jam-icon",
        iconSize: [0, 0],
        html: `<div class="jam-label">TRAFFIC JAM · +6.5 MIN</div>`,
      }),
    }).addTo(grp);
    jamRef.current = grp;
    return () => {
      grp.remove();
      jamRef.current = null;
    };
  }, [disruption.type, layers.traffic]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const existing = (map as unknown as { __detour?: L.Polyline }).__detour;
    if (existing) {
      existing.remove();
      (map as unknown as { __detour?: L.Polyline }).__detour = undefined;
    }
    if (!detour) return;
    const grp = L.layerGroup().addTo(map);
    L.polyline(DETOUR_PATH, {
      color: "#fbbf24",
      weight: 8,
      opacity: 0.12,
      lineCap: "round",
    }).addTo(grp);
    L.polyline(DETOUR_PATH, {
      color: "#fbbf24",
      weight: 2.5,
      opacity: 1,
      dashArray: "6 7",
      lineCap: "round",
    }).addTo(grp);
    (map as unknown as { __detour?: L.LayerGroup }).__detour = grp;
  }, [detour]);

  /* ---------------- geofence ---------------- */
  useEffect(() => {
    const map = mapRef.current;
    geofenceRef.current?.remove();
    geofenceRef.current = null;
    if (!map || !layers.geofence) return;
    const circle = L.circle(DEPOT, {
      radius: 2300,
      color: "#22d3ee",
      weight: 1,
      opacity: 0.35,
      dashArray: "4 9",
      fillColor: "#22d3ee",
      fillOpacity: 0.03,
    }).addTo(map);
    geofenceRef.current = circle;
    return () => {
      circle.remove();
      geofenceRef.current = null;
    };
  }, [layers.geofence]);

  /* ---------------- route visibility ---------------- */
  useEffect(() => {
    routeLines.current.forEach((l) => l.setStyle({ opacity: layers.routes ? 0.13 : 0 }));
  }, [layers.routes]);

  const chip = (active: boolean) =>
    `flex items-center gap-1.5 rounded-md border px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] backdrop-blur-md transition-colors ${
      active
        ? "border-cyan/30 bg-base/80 text-cyan"
        : "border-line/60 bg-base/60 text-faint hover:text-mute"
    }`;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-line bg-[#08101d]">
      <div ref={elRef} className="absolute inset-0 z-0" />

      {/* top-left layers */}
      <div className="absolute left-3 top-3 z-[900] flex flex-col items-start gap-1.5">
        <div className="flex items-center gap-1.5">
          <button className={chip(layers.routes)} onClick={() => setLayers((s) => ({ ...s, routes: !s.routes }))}>
            <IconLayers className="h-3 w-3" /> Routes
          </button>
          <button className={chip(layers.traffic)} onClick={() => setLayers((s) => ({ ...s, traffic: !s.traffic }))}>
            <IconCar className="h-3 w-3" /> Traffic
          </button>
          <button className={chip(layers.geofence)} onClick={() => setLayers((s) => ({ ...s, geofence: !s.geofence }))}>
            <IconShield className="h-3 w-3" /> Geofence
          </button>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-emerald/25 bg-base/80 px-2 py-1 backdrop-blur-md">
          <span className="pulse-dot" style={{ transform: "scale(0.8)" }} />
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald">
            Live telemetry · 10 Hz
          </span>
        </div>
      </div>

      {/* bottom-left legend */}
      <div className="absolute bottom-3 left-3 z-[900] flex items-center gap-3 rounded-lg border border-line/60 bg-base/80 px-2.5 py-1.5 backdrop-blur-md">
        <span className="flex items-center gap-1.5 text-[9px] text-mute">
          <span className="h-[3px] w-4 rounded-full bg-cyan" /> Active route
        </span>
        <span className="flex items-center gap-1.5 text-[9px] text-mute">
          <span className="h-[3px] w-4 rounded-full border-t border-dashed border-amber" /> AI detour
        </span>
        <span className="flex items-center gap-1.5 text-[9px] text-mute">
          <span className="h-2 w-2 rounded-full bg-rose/80" /> Congestion
        </span>
        <span className="flex items-center gap-1.5 text-[9px] text-mute">
          <span className="h-2 w-2 rounded-[3px] bg-cyan/80" /> Depot
        </span>
      </div>

      <div className="absolute bottom-3 right-3 z-[900] rounded bg-base/70 px-1.5 py-0.5 text-[8px] text-faint/70 backdrop-blur-sm">
        © OpenStreetMap · © CARTO
      </div>
    </div>
  );
}
