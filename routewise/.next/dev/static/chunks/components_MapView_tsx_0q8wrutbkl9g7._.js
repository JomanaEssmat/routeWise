(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/components/MapView.tsx [app-client] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MapView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/leaflet/dist/leaflet-src.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/data.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/geo.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$simulation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/lib/simulation.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$icons$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/icons.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
const DETOUR_PATH = [
    [
        31.2105,
        29.9435
    ],
    [
        31.2118,
        29.9462
    ],
    [
        31.2142,
        29.9492
    ],
    [
        31.2182,
        29.9492
    ]
];
function findStop(area) {
    for (const r of __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROUTES"]){
        const hit = r.stops.find((s)=>s.name === area || area.includes(s.name));
        if (hit) return hit.point;
    }
    return null;
}
function makeIcon(v, selectedId) {
    const statusCls = v.status === "BREAKDOWN" ? "down" : v.status === "IDLE" ? "warn" : "";
    const sel = selectedId && v.id === selectedId ? " sel" : "";
    const alert = v.status === "BREAKDOWN" ? `<span class="veh-alert">!</span>` : "";
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].divIcon({
        className: "veh-icon",
        iconSize: [
            0,
            0
        ],
        html: `<div class="veh ${statusCls}${sel}"><span class="veh-ring"></span><span class="veh-dot"></span>${alert}<span class="veh-id">${v.id}</span></div>`
    });
}
function MapView({ selectedOrder, disruption, detour, breakdownId }) {
    _s();
    const elRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const mapRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const markersRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(new Map());
    const routeLines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])([]);
    const highlightRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const jamRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const geofenceRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [layers, setLayers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        routes: true,
        traffic: true,
        geofence: false
    });
    /* ---------------- map bootstrap ---------------- */ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapView.useEffect": ()=>{
            const el = elRef.current;
            if (!el || mapRef.current) return;
            const sim = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$simulation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSim"])();
            const map = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].map(el, {
                center: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAP_CENTER"],
                zoom: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAP_ZOOM"],
                zoomControl: false,
                zoomSnap: 0.25,
                attributionControl: false,
                minZoom: 11,
                maxZoom: 17
            });
            mapRef.current = map;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
                maxZoom: 19,
                attribution: "Esri"
            }).addTo(map);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
                maxZoom: 19,
                opacity: 0.45
            }).addTo(map);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].control.zoom({
                position: "topright"
            }).addTo(map);
            // faint network of all active routes
            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROUTES"].forEach({
                "MapView.useEffect": (r)=>{
                    const line = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].polyline(r.path, {
                        color: "#22d3ee",
                        weight: 2,
                        opacity: 0.13,
                        smoothFactor: 1.5
                    }).addTo(map);
                    routeLines.current.push(line);
                }
            }["MapView.useEffect"]);
            // depot hub
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].marker(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEPOT"], {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].divIcon({
                    className: "depot-icon",
                    iconSize: [
                        0,
                        0
                    ],
                    html: `<div class="depot"><div class="depot-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 21V8l7-5 7 5v13"/><path d="M21 21H3"/><path d="M9 21v-6h6v6"/>
          </svg>
        </div><div class="depot-label">DEPOT HUB</div></div>`
                })
            }).addTo(map);
            // vehicles
            sim.vehicles.forEach({
                "MapView.useEffect": (v)=>{
                    const pos = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["pointAlong"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROUTES"][v.routeIdx].path, v.progress);
                    const marker = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].marker(pos, {
                        icon: makeIcon(v, null),
                        zIndexOffset: 500,
                        keyboard: false
                    }).addTo(map);
                    markersRef.current.set(v.id, marker);
                }
            }["MapView.useEffect"]);
            // animation loop — 60 fps marker updates
            let raf = 0;
            let last = performance.now();
            const loop = {
                "MapView.useEffect.loop": (t)=>{
                    const dt = Math.min(0.1, (t - last) / 1000);
                    last = t;
                    sim.tick(dt);
                    sim.vehicles.forEach({
                        "MapView.useEffect.loop": (v)=>{
                            const m = markersRef.current.get(v.id);
                            if (m) {
                                m.setLatLng((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["pointAlong"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROUTES"][v.routeIdx].path, v.progress));
                                const el = m.getElement();
                                if (el) {
                                    const dot = el.querySelector(".veh");
                                    if (dot) dot.style.opacity = v.status === "IDLE" ? "0.35" : "1";
                                }
                            }
                        }
                    }["MapView.useEffect.loop"]);
                    raf = requestAnimationFrame(loop);
                }
            }["MapView.useEffect.loop"];
            raf = requestAnimationFrame(loop);
            return ({
                "MapView.useEffect": ()=>{
                    cancelAnimationFrame(raf);
                    markersRef.current.clear();
                    routeLines.current = [];
                    map.remove();
                    mapRef.current = null;
                }
            })["MapView.useEffect"];
        }
    }["MapView.useEffect"], []);
    /* ---------------- selection highlight ---------------- */ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapView.useEffect": ()=>{
            const map = mapRef.current;
            if (!map) return;
            highlightRef.current?.remove();
            const grp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].layerGroup().addTo(map);
            const o = selectedOrder;
            if (o) {
                const sim = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$simulation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSim"])();
                const v = sim.vehicles.find({
                    "MapView.useEffect.v": (x)=>x.id === o.vehicleId
                }["MapView.useEffect.v"]);
                if (v) {
                    const route = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROUTES"][v.routeIdx];
                    const rem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["remainingPath"])(route.path, v.progress);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].polyline(route.path, {
                        color: "#22d3ee",
                        weight: 8,
                        opacity: 0.08,
                        smoothFactor: 1
                    }).addTo(grp);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].polyline(rem, {
                        color: "#22d3ee",
                        weight: 3,
                        opacity: 0.95,
                        smoothFactor: 1
                    }).addTo(grp);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].polyline(rem, {
                        color: "#ffffff",
                        weight: 1,
                        opacity: 0.45,
                        smoothFactor: 1
                    }).addTo(grp);
                    const stop = findStop(o.area) ?? route.path[route.path.length - 1];
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].circleMarker(stop, {
                        radius: 7,
                        color: "#0e7490",
                        weight: 2,
                        fillColor: "#22d3ee",
                        fillOpacity: 0.95
                    }).addTo(grp).bindTooltip(`<div class="mono" style="font-size:10px">${o.id} · ${o.area}<br/><span style="color:#94a6bd">P90 ${(o.baseMin + o.factors.reduce({
                        "MapView.useEffect": (s, f)=>s + (f.kind === "add" ? f.minutes : -f.minutes)
                    }["MapView.useEffect"], 0)).toFixed(1)} min · ${o.vehicleId}</span></div>`, {
                        direction: "top",
                        offset: [
                            0,
                            -10
                        ],
                        className: "rw-tooltip"
                    });
                    const p = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["pointAlong"])(route.path, v.progress);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].circleMarker(p, {
                        radius: 5,
                        color: "#06202b",
                        weight: 2,
                        fillColor: "#34d399",
                        fillOpacity: 1
                    }).addTo(grp);
                }
            }
            highlightRef.current = grp;
            return ({
                "MapView.useEffect": ()=>{
                    grp.remove();
                    highlightRef.current = null;
                }
            })["MapView.useEffect"];
        }
    }["MapView.useEffect"], [
        selectedOrder?.id
    ]);
    /* ---------------- marker icons on selection / breakdown ---------------- */ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapView.useEffect": ()=>{
            const sim = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$simulation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSim"])();
            markersRef.current.forEach({
                "MapView.useEffect": (m, id)=>{
                    const v = sim.vehicles.find({
                        "MapView.useEffect.v": (x)=>x.id === id
                    }["MapView.useEffect.v"]);
                    if (v) m.setIcon(makeIcon(v, selectedOrder?.vehicleId ?? null));
                }
            }["MapView.useEffect"]);
        }
    }["MapView.useEffect"], [
        selectedOrder?.vehicleId,
        breakdownId
    ]);
    /* ---------------- congestion + detour ---------------- */ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapView.useEffect": ()=>{
            const map = mapRef.current;
            jamRef.current?.remove();
            jamRef.current = null;
            if (!map) return;
            if (disruption.type !== "jam" || !disruption.point || !layers.traffic) return;
            const grp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].layerGroup().addTo(map);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].circle(disruption.point, {
                radius: disruption.radius ?? 800,
                color: "#fb7185",
                weight: 1,
                opacity: 0.55,
                fillColor: "#fb7185",
                fillOpacity: 0.1,
                className: "jam-circle"
            }).addTo(grp);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].circle(disruption.point, {
                radius: 240,
                color: "#fb7185",
                weight: 0,
                fillColor: "#fb7185",
                fillOpacity: 0.26
            }).addTo(grp);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].marker(disruption.point, {
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].divIcon({
                    className: "jam-icon",
                    iconSize: [
                        0,
                        0
                    ],
                    html: `<div class="jam-label">TRAFFIC JAM · +6.5 MIN</div>`
                })
            }).addTo(grp);
            jamRef.current = grp;
            return ({
                "MapView.useEffect": ()=>{
                    grp.remove();
                    jamRef.current = null;
                }
            })["MapView.useEffect"];
        }
    }["MapView.useEffect"], [
        disruption.type,
        layers.traffic
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapView.useEffect": ()=>{
            const map = mapRef.current;
            if (!map) return;
            const existing = map.__detour;
            if (existing) {
                existing.remove();
                map.__detour = undefined;
            }
            if (!detour) return;
            const grp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].layerGroup().addTo(map);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].polyline(DETOUR_PATH, {
                color: "#fbbf24",
                weight: 8,
                opacity: 0.12,
                lineCap: "round"
            }).addTo(grp);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].polyline(DETOUR_PATH, {
                color: "#fbbf24",
                weight: 2.5,
                opacity: 1,
                dashArray: "6 7",
                lineCap: "round"
            }).addTo(grp);
            map.__detour = grp;
        }
    }["MapView.useEffect"], [
        detour
    ]);
    /* ---------------- geofence ---------------- */ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapView.useEffect": ()=>{
            const map = mapRef.current;
            geofenceRef.current?.remove();
            geofenceRef.current = null;
            if (!map || !layers.geofence) return;
            const circle = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].circle(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEPOT"], {
                radius: 2300,
                color: "#22d3ee",
                weight: 1,
                opacity: 0.35,
                dashArray: "4 9",
                fillColor: "#22d3ee",
                fillOpacity: 0.03
            }).addTo(map);
            geofenceRef.current = circle;
            return ({
                "MapView.useEffect": ()=>{
                    circle.remove();
                    geofenceRef.current = null;
                }
            })["MapView.useEffect"];
        }
    }["MapView.useEffect"], [
        layers.geofence
    ]);
    /* ---------------- route visibility ---------------- */ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MapView.useEffect": ()=>{
            routeLines.current.forEach({
                "MapView.useEffect": (l)=>l.setStyle({
                        opacity: layers.routes ? 0.13 : 0
                    })
            }["MapView.useEffect"]);
        }
    }["MapView.useEffect"], [
        layers.routes
    ]);
    const chip = (active)=>`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] backdrop-blur-md transition-colors ${active ? "border-cyan/30 bg-base/80 text-cyan" : "border-line/60 bg-base/60 text-faint hover:text-mute"}`;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "relative h-full w-full overflow-hidden rounded-2xl border border-line bg-[#08101d]",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                ref: elRef,
                className: "absolute inset-0 z-0"
            }, void 0, false, {
                fileName: "[project]/components/MapView.tsx",
                lineNumber: 314,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute left-3 top-3 z-[900] flex flex-col items-start gap-1.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-1.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: chip(layers.routes),
                                onClick: ()=>setLayers((s)=>({
                                            ...s,
                                            routes: !s.routes
                                        })),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$icons$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["IconLayers"], {
                                        className: "h-3 w-3"
                                    }, void 0, false, {
                                        fileName: "[project]/components/MapView.tsx",
                                        lineNumber: 320,
                                        columnNumber: 13
                                    }, this),
                                    " Routes"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 319,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: chip(layers.traffic),
                                onClick: ()=>setLayers((s)=>({
                                            ...s,
                                            traffic: !s.traffic
                                        })),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$icons$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["IconCar"], {
                                        className: "h-3 w-3"
                                    }, void 0, false, {
                                        fileName: "[project]/components/MapView.tsx",
                                        lineNumber: 323,
                                        columnNumber: 13
                                    }, this),
                                    " Traffic"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 322,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: chip(layers.geofence),
                                onClick: ()=>setLayers((s)=>({
                                            ...s,
                                            geofence: !s.geofence
                                        })),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$icons$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["IconShield"], {
                                        className: "h-3 w-3"
                                    }, void 0, false, {
                                        fileName: "[project]/components/MapView.tsx",
                                        lineNumber: 326,
                                        columnNumber: 13
                                    }, this),
                                    " Geofence"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 325,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 318,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2 rounded-md border border-emerald/25 bg-base/80 px-2 py-1 backdrop-blur-md",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "pulse-dot",
                                style: {
                                    transform: "scale(0.8)"
                                }
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 330,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald",
                                children: "Live telemetry · 10 Hz"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 331,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 329,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/MapView.tsx",
                lineNumber: 317,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute bottom-3 left-3 z-[900] flex items-center gap-3 rounded-lg border border-line/60 bg-base/80 px-2.5 py-1.5 backdrop-blur-md",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-[9px] text-mute",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "h-[3px] w-4 rounded-full bg-cyan"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 340,
                                columnNumber: 11
                            }, this),
                            " Active route"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 339,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-[9px] text-mute",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "h-[3px] w-4 rounded-full border-t border-dashed border-amber"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 343,
                                columnNumber: 11
                            }, this),
                            " AI detour"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 342,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-[9px] text-mute",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "h-2 w-2 rounded-full bg-rose/80"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 346,
                                columnNumber: 11
                            }, this),
                            " Congestion"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 345,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-[9px] text-mute",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "h-2 w-2 rounded-[3px] bg-cyan/80"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 349,
                                columnNumber: 11
                            }, this),
                            " Depot"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 348,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/MapView.tsx",
                lineNumber: 338,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute bottom-3 right-3 z-[900] rounded bg-base/70 px-1.5 py-0.5 text-[8px] text-faint/70 backdrop-blur-sm",
                children: "© OpenStreetMap · © CARTO"
            }, void 0, false, {
                fileName: "[project]/components/MapView.tsx",
                lineNumber: 353,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/MapView.tsx",
        lineNumber: 313,
        columnNumber: 5
    }, this);
}
_s(MapView, "AfEMXHDeW9RL/i6/ZKTHpBeR8X0=");
_c = MapView;
var _c;
__turbopack_context__.k.register(_c, "MapView");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/components/MapView.tsx [app-client] (ecmascript, next/dynamic entry)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/components/MapView.tsx [app-client] (ecmascript)"));
})]);

//# sourceMappingURL=components_MapView_tsx_0q8wrutbkl9g7._.js.map