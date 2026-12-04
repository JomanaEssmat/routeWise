(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return["[project]/components/MapView.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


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
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].divIcon({
        className: "veh-icon",
        iconSize: [
            0,
            0
        ],
        html: `<div class="veh ${statusCls}${sel}"><span class="veh-ring"></span><span class="veh-dot"></span><span class="veh-id">${v.id}</span></div>`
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
                attributionControl: false,
                minZoom: 11,
                maxZoom: 17
            });
            mapRef.current = map;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
                subdomains: "abcd",
                maxZoom: 19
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
            const line = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].polyline(DETOUR_PATH, {
                color: "#fbbf24",
                weight: 2.5,
                opacity: 0.9,
                dashArray: "6 7",
                lineCap: "round"
            }).addTo(map);
            map.__detour = line;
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
                lineNumber: 300,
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
                                        lineNumber: 306,
                                        columnNumber: 13
                                    }, this),
                                    " Routes"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 305,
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
                                        lineNumber: 309,
                                        columnNumber: 13
                                    }, this),
                                    " Traffic"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 308,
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
                                        lineNumber: 312,
                                        columnNumber: 13
                                    }, this),
                                    " Geofence"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 311,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 304,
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
                                lineNumber: 316,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald",
                                children: "Live telemetry · 10 Hz"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 317,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 315,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/MapView.tsx",
                lineNumber: 303,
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
                                lineNumber: 326,
                                columnNumber: 11
                            }, this),
                            " Active route"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 325,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-[9px] text-mute",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "h-[3px] w-4 rounded-full border-t border-dashed border-amber"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 329,
                                columnNumber: 11
                            }, this),
                            " AI detour"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 328,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-[9px] text-mute",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "h-2 w-2 rounded-full bg-rose/80"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 332,
                                columnNumber: 11
                            }, this),
                            " Congestion"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 331,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-[9px] text-mute",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "h-2 w-2 rounded-[3px] bg-cyan/80"
                            }, void 0, false, {
                                fileName: "[project]/components/MapView.tsx",
                                lineNumber: 335,
                                columnNumber: 11
                            }, this),
                            " Depot"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/MapView.tsx",
                        lineNumber: 334,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/MapView.tsx",
                lineNumber: 324,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute bottom-3 right-3 z-[900] rounded bg-base/70 px-1.5 py-0.5 text-[8px] text-faint/70 backdrop-blur-sm",
                children: "© OpenStreetMap · © CARTO"
            }, void 0, false, {
                fileName: "[project]/components/MapView.tsx",
                lineNumber: 339,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/MapView.tsx",
        lineNumber: 299,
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
}),"[project]/components/icons.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "IconAlert",
    ()=>IconAlert,
    "IconArrowDownRight",
    ()=>IconArrowDownRight,
    "IconArrowUpRight",
    ()=>IconArrowUpRight,
    "IconBell",
    ()=>IconBell,
    "IconBrain",
    ()=>IconBrain,
    "IconCar",
    ()=>IconCar,
    "IconCheck",
    ()=>IconCheck,
    "IconChevronDown",
    ()=>IconChevronDown,
    "IconClock",
    ()=>IconClock,
    "IconCommand",
    ()=>IconCommand,
    "IconFlask",
    ()=>IconFlask,
    "IconGauge",
    ()=>IconGauge,
    "IconLayers",
    ()=>IconLayers,
    "IconPackage",
    ()=>IconPackage,
    "IconPhone",
    ()=>IconPhone,
    "IconPin",
    ()=>IconPin,
    "IconPlay",
    ()=>IconPlay,
    "IconPlus",
    ()=>IconPlus,
    "IconRadar",
    ()=>IconRadar,
    "IconRain",
    ()=>IconRain,
    "IconRefresh",
    ()=>IconRefresh,
    "IconRoute",
    ()=>IconRoute,
    "IconShield",
    ()=>IconShield,
    "IconSparkles",
    ()=>IconSparkles,
    "IconTruck",
    ()=>IconTruck,
    "IconWrench",
    ()=>IconWrench,
    "IconX",
    ()=>IconX,
    "IconZap",
    ()=>IconZap
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
const base = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    viewBox: "0 0 24 24"
};
function IconCommand(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "3",
                y: "3",
                width: "7",
                height: "7",
                rx: "1.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 17,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "14",
                y: "3",
                width: "7",
                height: "7",
                rx: "1.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 18,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "3",
                y: "14",
                width: "7",
                height: "7",
                rx: "1.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 19,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "14",
                y: "14",
                width: "7",
                height: "7",
                rx: "1.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 20,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 16,
        columnNumber: 5
    }, this);
}
_c = IconCommand;
function IconFlask(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M9 3h6"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 28,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M10 3v6L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 9V3"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 29,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M7.5 14h9"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 30,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 27,
        columnNumber: 5
    }, this);
}
_c1 = IconFlask;
function IconBrain(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M9.5 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3 3 0 0 0 6 17a3 3 0 0 0 5 2.2V3.5A2.5 2.5 0 0 0 9.5 3Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 38,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M14.5 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2A3 3 0 0 1 18 17a3 3 0 0 1-5 2.2V3.5A2.5 2.5 0 0 1 14.5 3Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 39,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 8v8"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 40,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 37,
        columnNumber: 5
    }, this);
}
_c2 = IconBrain;
function IconPhone(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "6",
                y: "2.5",
                width: "12",
                height: "19",
                rx: "3"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 48,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M11 18.5h2"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 49,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 47,
        columnNumber: 5
    }, this);
}
_c3 = IconPhone;
function IconTruck(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M3 6.5h11v9H3z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 57,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M14 9.5h3.5l3 3v3H14z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 58,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "7",
                cy: "18",
                r: "1.8"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 59,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "17.5",
                cy: "18",
                r: "1.8"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 60,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 56,
        columnNumber: 5
    }, this);
}
_c4 = IconTruck;
function IconRoute(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "6",
                cy: "19",
                r: "2.2"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 68,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "18",
                cy: "5",
                r: "2.2"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 69,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8.2 19h6.3a3.5 3.5 0 0 0 0-7H9.5a3.5 3.5 0 0 1 0-7h6.3"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 70,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 67,
        columnNumber: 5
    }, this);
}
_c5 = IconRoute;
function IconClock(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "12",
                cy: "12",
                r: "8.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 78,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 7.5V12l3 1.8"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 79,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 77,
        columnNumber: 5
    }, this);
}
_c6 = IconClock;
function IconGauge(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M4.5 17.5a8.5 8.5 0 1 1 15 0"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 87,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 12l3.5-3.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 88,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "12",
                cy: "12",
                r: "1",
                fill: "currentColor",
                stroke: "none"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 89,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 86,
        columnNumber: 5
    }, this);
}
_c7 = IconGauge;
function IconSparkles(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6L12 4Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 97,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 98,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 96,
        columnNumber: 5
    }, this);
}
_c8 = IconSparkles;
function IconZap(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M13 2 4.5 13.5H11L10 22l8.5-11.5H13L13 2Z"
        }, void 0, false, {
            fileName: "[project]/components/icons.tsx",
            lineNumber: 106,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 105,
        columnNumber: 5
    }, this);
}
_c9 = IconZap;
function IconAlert(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 3.5 21 19.5H3L12 3.5Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 114,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 9v5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 115,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 17.2v.3"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 116,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 113,
        columnNumber: 5
    }, this);
}
_c10 = IconAlert;
function IconCheck(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M4.5 12.5 10 18 19.5 6.5"
        }, void 0, false, {
            fileName: "[project]/components/icons.tsx",
            lineNumber: 124,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 123,
        columnNumber: 5
    }, this);
}
_c11 = IconCheck;
function IconX(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M6 6l12 12M18 6 6 18"
        }, void 0, false, {
            fileName: "[project]/components/icons.tsx",
            lineNumber: 132,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 131,
        columnNumber: 5
    }, this);
}
_c12 = IconX;
function IconArrowUpRight(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M7 17 17 7"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 140,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8 7h9v9"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 141,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 139,
        columnNumber: 5
    }, this);
}
_c13 = IconArrowUpRight;
function IconArrowDownRight(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M7 7l10 10"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 149,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M17 8v9H8"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 150,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 148,
        columnNumber: 5
    }, this);
}
_c14 = IconArrowDownRight;
function IconLayers(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 158,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m3.5 12 8.5 4.5 8.5-4.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 159,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m3.5 16.5 8.5 4.5 8.5-4.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 160,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 157,
        columnNumber: 5
    }, this);
}
_c15 = IconLayers;
function IconCar(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M4 16v-3l2-5h12l2 5v3"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 168,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M4 16h16v3H4z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 169,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "7.5",
                cy: "19",
                r: "1.2"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 170,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "16.5",
                cy: "19",
                r: "1.2"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 171,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 167,
        columnNumber: 5
    }, this);
}
_c16 = IconCar;
function IconShield(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 3 5 6v5c0 4.4 3 8 7 10 4-2 7-5.6 7-10V6l-7-3Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 179,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M9 12l2 2 4-4"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 180,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 178,
        columnNumber: 5
    }, this);
}
_c17 = IconShield;
function IconPin(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 188,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "12",
                cy: "10",
                r: "2.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 189,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 187,
        columnNumber: 5
    }, this);
}
_c18 = IconPin;
function IconPackage(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 197,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M4 7.5 12 12l8-4.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 198,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 12v9"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 199,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 196,
        columnNumber: 5
    }, this);
}
_c19 = IconPackage;
function IconPlay(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M7 4.5v15l12-7.5L7 4.5Z"
        }, void 0, false, {
            fileName: "[project]/components/icons.tsx",
            lineNumber: 207,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 206,
        columnNumber: 5
    }, this);
}
_c20 = IconPlay;
function IconRefresh(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M20 11a8 8 0 1 0-2.3 6.3"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 215,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M20 4.5V11h-6.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 216,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 214,
        columnNumber: 5
    }, this);
}
_c21 = IconRefresh;
function IconWrench(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M14.5 6.5a4 4 0 0 0-5.6 4.9L4 16.3a2 2 0 1 0 2.8 2.8l4.9-4.9a4 4 0 0 0 4.9-5.6l-2.4 2.4-2.3-2.3 2.6-2.2Z"
        }, void 0, false, {
            fileName: "[project]/components/icons.tsx",
            lineNumber: 224,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 223,
        columnNumber: 5
    }, this);
}
_c22 = IconWrench;
function IconRain(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M7 15a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.5 1.6A3.5 3.5 0 0 1 18 15H7Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 232,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8 18l-1 2M12.5 18l-1 2M17 18l-1 2"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 233,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 231,
        columnNumber: 5
    }, this);
}
_c23 = IconRain;
function IconPlus(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M12 5v14M5 12h14"
        }, void 0, false, {
            fileName: "[project]/components/icons.tsx",
            lineNumber: 241,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 240,
        columnNumber: 5
    }, this);
}
_c24 = IconPlus;
function IconBell(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 249,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M10 20a2.2 2.2 0 0 0 4 0"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 250,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 248,
        columnNumber: 5
    }, this);
}
_c25 = IconBell;
function IconChevronDown(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "m6 9 6 6 6-6"
        }, void 0, false, {
            fileName: "[project]/components/icons.tsx",
            lineNumber: 258,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 257,
        columnNumber: 5
    }, this);
}
_c26 = IconChevronDown;
function IconRadar(p) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        ...base,
        ...p,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "12",
                cy: "12",
                r: "8.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 266,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "12",
                cy: "12",
                r: "4.5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 267,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M12 12 18 5"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 268,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "12",
                cy: "12",
                r: "1",
                fill: "currentColor",
                stroke: "none"
            }, void 0, false, {
                fileName: "[project]/components/icons.tsx",
                lineNumber: 269,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/icons.tsx",
        lineNumber: 265,
        columnNumber: 5
    }, this);
}
_c27 = IconRadar;
var _c, _c1, _c2, _c3, _c4, _c5, _c6, _c7, _c8, _c9, _c10, _c11, _c12, _c13, _c14, _c15, _c16, _c17, _c18, _c19, _c20, _c21, _c22, _c23, _c24, _c25, _c26, _c27;
__turbopack_context__.k.register(_c, "IconCommand");
__turbopack_context__.k.register(_c1, "IconFlask");
__turbopack_context__.k.register(_c2, "IconBrain");
__turbopack_context__.k.register(_c3, "IconPhone");
__turbopack_context__.k.register(_c4, "IconTruck");
__turbopack_context__.k.register(_c5, "IconRoute");
__turbopack_context__.k.register(_c6, "IconClock");
__turbopack_context__.k.register(_c7, "IconGauge");
__turbopack_context__.k.register(_c8, "IconSparkles");
__turbopack_context__.k.register(_c9, "IconZap");
__turbopack_context__.k.register(_c10, "IconAlert");
__turbopack_context__.k.register(_c11, "IconCheck");
__turbopack_context__.k.register(_c12, "IconX");
__turbopack_context__.k.register(_c13, "IconArrowUpRight");
__turbopack_context__.k.register(_c14, "IconArrowDownRight");
__turbopack_context__.k.register(_c15, "IconLayers");
__turbopack_context__.k.register(_c16, "IconCar");
__turbopack_context__.k.register(_c17, "IconShield");
__turbopack_context__.k.register(_c18, "IconPin");
__turbopack_context__.k.register(_c19, "IconPackage");
__turbopack_context__.k.register(_c20, "IconPlay");
__turbopack_context__.k.register(_c21, "IconRefresh");
__turbopack_context__.k.register(_c22, "IconWrench");
__turbopack_context__.k.register(_c23, "IconRain");
__turbopack_context__.k.register(_c24, "IconPlus");
__turbopack_context__.k.register(_c25, "IconBell");
__turbopack_context__.k.register(_c26, "IconChevronDown");
__turbopack_context__.k.register(_c27, "IconRadar");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/lib/data.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ACCURACY_DAYS",
    ()=>ACCURACY_DAYS,
    "BENCHMARK",
    ()=>BENCHMARK,
    "CALIBRATION",
    ()=>CALIBRATION,
    "DEPOT",
    ()=>DEPOT,
    "DRIVER_STOPS",
    ()=>DRIVER_STOPS,
    "FLEET_STATUS",
    ()=>FLEET_STATUS,
    "GANTT",
    ()=>GANTT,
    "HEAT_TIMES",
    ()=>HEAT_TIMES,
    "JAM_POINT",
    ()=>JAM_POINT,
    "MAP_CENTER",
    ()=>MAP_CENTER,
    "MAP_ZOOM",
    ()=>MAP_ZOOM,
    "ORDERS",
    ()=>ORDERS,
    "ROUTES",
    ()=>ROUTES,
    "ROUTE_COMPARE",
    ()=>ROUTE_COMPARE,
    "VEHICLES",
    ()=>VEHICLES,
    "heatmap",
    ()=>heatmap
]);
const DEPOT = [
    31.2015,
    29.916
];
const MAP_CENTER = [
    31.2095,
    29.9335
];
const MAP_ZOOM = 13;
const ROUTES = [
    {
        id: "R1",
        name: "Corniche East",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.204,
                29.9215
            ],
            [
                31.2075,
                29.927
            ],
            [
                31.211,
                29.9325
            ],
            [
                31.215,
                29.938
            ],
            [
                31.2195,
                29.943
            ],
            [
                31.224,
                29.9475
            ],
            [
                31.2285,
                29.952
            ],
            [
                31.233,
                29.956
            ]
        ],
        stops: [
            {
                name: "Roushdy",
                point: [
                    31.2075,
                    29.927
                ]
            },
            {
                name: "Sporting",
                point: [
                    31.2195,
                    29.943
                ]
            },
            {
                name: "Sidi Gaber",
                point: [
                    31.2285,
                    29.952
                ]
            }
        ]
    },
    {
        id: "R2",
        name: "Stanley Coast",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.202,
                29.922
            ],
            [
                31.205,
                29.927
            ],
            [
                31.209,
                29.93
            ],
            [
                31.214,
                29.931
            ],
            [
                31.219,
                29.932
            ],
            [
                31.224,
                29.9325
            ],
            [
                31.2285,
                29.9335
            ]
        ],
        stops: [
            {
                name: "Stanley Bridge",
                point: [
                    31.219,
                    29.932
                ]
            },
            {
                name: "Miami",
                point: [
                    31.2285,
                    29.9335
                ]
            }
        ]
    },
    {
        id: "R3",
        name: "Smouha Inland",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.203,
                29.923
            ],
            [
                31.205,
                29.93
            ],
            [
                31.2065,
                29.938
            ],
            [
                31.2075,
                29.946
            ],
            [
                31.208,
                29.954
            ],
            [
                31.2075,
                29.962
            ],
            [
                31.2065,
                29.968
            ]
        ],
        stops: [
            {
                name: "Smouha",
                point: [
                    31.2075,
                    29.946
                ]
            },
            {
                name: "Kafr Abdo",
                point: [
                    31.2065,
                    29.968
                ]
            }
        ]
    },
    {
        id: "R4",
        name: "West Corniche",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.2,
                29.909
            ],
            [
                31.1985,
                29.902
            ],
            [
                31.1965,
                29.895
            ],
            [
                31.1935,
                29.888
            ],
            [
                31.19,
                29.882
            ]
        ],
        stops: [
            {
                name: "Manshiyya",
                point: [
                    31.1965,
                    29.895
                ]
            },
            {
                name: "Bahary",
                point: [
                    31.19,
                    29.882
                ]
            }
        ]
    },
    {
        id: "R5",
        name: "Downtown Loop",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.1995,
                29.919
            ],
            [
                31.1975,
                29.917
            ],
            [
                31.1965,
                29.912
            ],
            [
                31.1975,
                29.907
            ],
            [
                31.2,
                29.905
            ],
            [
                31.203,
                29.908
            ],
            [
                31.2045,
                29.912
            ]
        ],
        stops: [
            {
                name: "Lorence",
                point: [
                    31.1975,
                    29.907
                ]
            },
            {
                name: "Saad Zaghloul",
                point: [
                    31.2,
                    29.905
                ]
            }
        ]
    },
    {
        id: "R6",
        name: "Cleopatra Branch",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.207,
                29.925
            ],
            [
                31.213,
                29.935
            ],
            [
                31.22,
                29.943
            ],
            [
                31.227,
                29.95
            ],
            [
                31.234,
                29.956
            ],
            [
                31.24,
                29.962
            ]
        ],
        stops: [
            {
                name: "Assafra",
                point: [
                    31.227,
                    29.95
                ]
            },
            {
                name: "Cleopatra",
                point: [
                    31.24,
                    29.962
                ]
            }
        ]
    },
    {
        id: "R7",
        name: "South Industrial",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.2035,
                29.924
            ],
            [
                31.205,
                29.933
            ],
            [
                31.204,
                29.942
            ],
            [
                31.201,
                29.95
            ],
            [
                31.198,
                29.956
            ]
        ],
        stops: [
            {
                name: "Moharam Bek",
                point: [
                    31.204,
                    29.942
                ]
            },
            {
                name: "Hadaya",
                point: [
                    31.198,
                    29.956
                ]
            }
        ]
    },
    {
        id: "R8",
        name: "East Corridor",
        path: [
            [
                31.2015,
                29.916
            ],
            [
                31.205,
                29.923
            ],
            [
                31.21,
                29.932
            ],
            [
                31.216,
                29.941
            ],
            [
                31.223,
                29.95
            ],
            [
                31.23,
                29.958
            ],
            [
                31.237,
                29.966
            ]
        ],
        stops: [
            {
                name: "Glim",
                point: [
                    31.216,
                    29.941
                ]
            },
            {
                name: "Sidi Gaber",
                point: [
                    31.223,
                    29.95
                ]
            },
            {
                name: "Cleopatra",
                point: [
                    31.237,
                    29.966
                ]
            }
        ]
    }
];
const JAM_POINT = [
    31.2135,
    29.9465
];
/* ------------------------------------------------------------------ */ /* Fleet                                                                */ /* ------------------------------------------------------------------ */ const DRIVER_NAMES = [
    "Ahmed",
    "Omar",
    "Mohamed",
    "Karim",
    "Hassan",
    "Youssef",
    "Mustafa",
    "Tarek",
    "Waleed",
    "Adel",
    "Sherif",
    "Nabil",
    "Fady",
    "Hossam",
    "Ayman",
    "Rami",
    "Sameh",
    "Khaled",
    "Loay",
    "Marwan",
    "Ziad",
    "Amr",
    "Tamer",
    "Basem",
    "Hany",
    "Diaa",
    "Ehab",
    "Saif"
];
const VEHICLES = Array.from({
    length: 28
}, (_, i)=>{
    const routeIdx = i % ROUTES.length;
    return {
        id: `V-${String(i + 1).padStart(2, "0")}`,
        driver: DRIVER_NAMES[i],
        routeIdx,
        progress: (i * 0.137 + 0.03) % 1,
        speed: 0.0042 + i % 5 * 0.0009,
        status: i < 24 ? "ACTIVE" : "IDLE"
    };
});
const ORDERS = [
    {
        id: "ORD-804",
        area: "Sidi Gaber",
        vehicleId: "V-07",
        etaMin: 12,
        slaMin: 20,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 16,
        factors: [
            {
                label: "Peak-hour corridor",
                detail: "Corniche · 17:40–18:25",
                minutes: 7.5,
                kind: "add"
            },
            {
                label: "Heavy unload",
                detail: "18 kg · no elevator",
                minutes: 3.0,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R1 express segment",
                minutes: 2.5,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-809",
        area: "Stanley Bridge",
        vehicleId: "V-12",
        etaMin: 26,
        slaMin: 22,
        status: "AT_RISK",
        priority: "HIGH",
        baseMin: 21,
        factors: [
            {
                label: "Rain / low visibility",
                detail: "14 mm/h · coastal",
                minutes: 5.5,
                kind: "add"
            },
            {
                label: "Parking search",
                detail: "Stanley · 6 min avg",
                minutes: 4.0,
                kind: "add"
            },
            {
                label: "Highway segment",
                detail: "R2 clear",
                minutes: 1.0,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-812",
        area: "Cleopatra",
        vehicleId: "V-03",
        etaMin: 9,
        slaMin: 15,
        status: "REROUTED",
        priority: "URGENT",
        baseMin: 12.5,
        factors: [
            {
                label: "Evening peak",
                detail: "Cleopatra · +6 min",
                minutes: 6.0,
                kind: "add"
            },
            {
                label: "Elevator wait",
                detail: "Tower · 12 floors",
                minutes: 2.5,
                kind: "add"
            },
            {
                label: "Highway bypass",
                detail: "R6 express",
                minutes: 2.0,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-815",
        area: "Smouha",
        vehicleId: "V-19",
        etaMin: 18,
        slaMin: 25,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 18,
        factors: [
            {
                label: "Peak-hour corridor",
                detail: "Smouha Rd",
                minutes: 4.0,
                kind: "add"
            },
            {
                label: "Service time",
                detail: "Office drop · sign-off",
                minutes: 3.5,
                kind: "add"
            },
            {
                label: "Arterial",
                detail: "R3 clear",
                minutes: 1.5,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-801",
        area: "Roushdy",
        vehicleId: "V-11",
        etaMin: 14,
        slaMin: 22,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 14,
        factors: [
            {
                label: "Moderate traffic",
                detail: "Roushdy · +3.5",
                minutes: 3.5,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R1 express",
                minutes: 2.0,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-806",
        area: "Glym",
        vehicleId: "V-05",
        etaMin: 21,
        slaMin: 24,
        status: "AT_RISK",
        priority: "HIGH",
        baseMin: 17,
        factors: [
            {
                label: "School pickup surge",
                detail: "15:45–16:20",
                minutes: 6.5,
                kind: "add"
            },
            {
                label: "Parking density",
                detail: "Glym high",
                minutes: 3.0,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R8 express",
                minutes: 2.0,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-817",
        area: "Miami",
        vehicleId: "V-22",
        etaMin: 11,
        slaMin: 18,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 13,
        factors: [
            {
                label: "Coastal wind",
                detail: "Corniche · light",
                minutes: 1.5,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R2 clear",
                minutes: 3.0,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-820",
        area: "Manshiyya",
        vehicleId: "V-14",
        etaMin: 23,
        slaMin: 28,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 19,
        factors: [
            {
                label: "Market crowding",
                detail: "Souk · Saturday",
                minutes: 5.0,
                kind: "add"
            },
            {
                label: "West corridor",
                detail: "R4 clear",
                minutes: 1.0,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-823",
        area: "Lorence",
        vehicleId: "V-09",
        etaMin: 8,
        slaMin: 16,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 10,
        factors: [
            {
                label: "Moderate traffic",
                detail: "Downtown · +2.5",
                minutes: 2.5,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R5 loop",
                minutes: 2.0,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-826",
        area: "Kafr Abdo",
        vehicleId: "V-24",
        etaMin: 27,
        slaMin: 26,
        status: "AT_RISK",
        priority: "HIGH",
        baseMin: 20,
        factors: [
            {
                label: "Evening peak",
                detail: "Kafr Abdo · +8",
                minutes: 8.0,
                kind: "add"
            },
            {
                label: "Loading bay queue",
                detail: "Mall · 4 min",
                minutes: 4.0,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R3 express",
                minutes: 1.5,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-828",
        area: "Assafra",
        vehicleId: "V-16",
        etaMin: 15,
        slaMin: 20,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 15,
        factors: [
            {
                label: "Peak-hour corridor",
                detail: "Assafra · +4",
                minutes: 4.0,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R6 clear",
                minutes: 2.5,
                kind: "sub"
            }
        ]
    },
    {
        id: "ORD-830",
        area: "Moharam Bek",
        vehicleId: "V-08",
        etaMin: 19,
        slaMin: 23,
        status: "ON_TIME",
        priority: "STANDARD",
        baseMin: 17,
        factors: [
            {
                label: "Evening peak",
                detail: "Moharam Bek · +5",
                minutes: 5.0,
                kind: "add"
            },
            {
                label: "Fast lane",
                detail: "R7 clear",
                minutes: 1.5,
                kind: "sub"
            }
        ]
    }
];
const GANTT = [
    {
        driver: "Driver 01",
        vehicle: "V-01",
        stops: 6,
        bars: [
            {
                start: 12,
                dur: 20,
                status: "done",
                label: "S-104"
            },
            {
                start: 44,
                dur: 22,
                status: "done",
                label: "S-108"
            },
            {
                start: 78,
                dur: 26,
                status: "done",
                label: "S-112"
            },
            {
                start: 118,
                dur: 24,
                status: "active",
                label: "S-117"
            },
            {
                start: 158,
                dur: 20,
                status: "pending",
                label: "S-121"
            },
            {
                start: 196,
                dur: 24,
                status: "pending",
                label: "S-126"
            }
        ]
    },
    {
        driver: "Driver 02",
        vehicle: "V-02",
        stops: 5,
        bars: [
            {
                start: 8,
                dur: 22,
                status: "done",
                label: "S-201"
            },
            {
                start: 40,
                dur: 24,
                status: "done",
                label: "S-205"
            },
            {
                start: 74,
                dur: 18,
                status: "done",
                label: "S-209"
            },
            {
                start: 112,
                dur: 28,
                status: "active",
                label: "S-214"
            },
            {
                start: 156,
                dur: 22,
                status: "pending",
                label: "S-218"
            }
        ]
    },
    {
        driver: "Driver 03",
        vehicle: "V-03",
        stops: 6,
        bars: [
            {
                start: 15,
                dur: 18,
                status: "done",
                label: "S-302"
            },
            {
                start: 42,
                dur: 26,
                status: "done",
                label: "S-306"
            },
            {
                start: 80,
                dur: 22,
                status: "done",
                label: "S-311"
            },
            {
                start: 110,
                dur: 20,
                status: "risk",
                label: "ORD-812"
            },
            {
                start: 150,
                dur: 26,
                status: "pending",
                label: "S-320"
            },
            {
                start: 190,
                dur: 18,
                status: "pending",
                label: "S-324"
            }
        ]
    },
    {
        driver: "Driver 04",
        vehicle: "V-04",
        stops: 5,
        bars: [
            {
                start: 10,
                dur: 24,
                status: "done",
                label: "S-401"
            },
            {
                start: 48,
                dur: 20,
                status: "done",
                label: "S-405"
            },
            {
                start: 86,
                dur: 30,
                status: "done",
                label: "S-410"
            },
            {
                start: 132,
                dur: 22,
                status: "pending",
                label: "S-415"
            },
            {
                start: 172,
                dur: 26,
                status: "pending",
                label: "S-420"
            }
        ]
    },
    {
        driver: "Driver 05",
        vehicle: "V-05",
        stops: 6,
        bars: [
            {
                start: 18,
                dur: 20,
                status: "done",
                label: "S-501"
            },
            {
                start: 50,
                dur: 24,
                status: "done",
                label: "S-505"
            },
            {
                start: 84,
                dur: 18,
                status: "done",
                label: "S-509"
            },
            {
                start: 122,
                dur: 26,
                status: "active",
                label: "ORD-806"
            },
            {
                start: 164,
                dur: 22,
                status: "pending",
                label: "S-516"
            },
            {
                start: 204,
                dur: 20,
                status: "pending",
                label: "S-520"
            }
        ]
    },
    {
        driver: "Driver 06",
        vehicle: "V-06",
        stops: 5,
        bars: [
            {
                start: 6,
                dur: 22,
                status: "done",
                label: "S-601"
            },
            {
                start: 36,
                dur: 26,
                status: "done",
                label: "S-605"
            },
            {
                start: 72,
                dur: 20,
                status: "done",
                label: "S-609"
            },
            {
                start: 108,
                dur: 24,
                status: "active",
                label: "S-613"
            },
            {
                start: 150,
                dur: 22,
                status: "pending",
                label: "S-617"
            }
        ]
    }
];
const BENCHMARK = [
    {
        label: "Total fleet distance",
        naive: 1842,
        ai: 1341,
        unit: "km",
        better: "lower",
        format: "int"
    },
    {
        label: "On-time SLA",
        naive: 74.1,
        ai: 96.8,
        unit: "%",
        better: "higher",
        format: "pct"
    },
    {
        label: "Late deliveries",
        naive: 42,
        ai: 7,
        unit: "orders",
        better: "lower",
        format: "int"
    },
    {
        label: "ETA error (MAE)",
        naive: 8.5,
        ai: 2.4,
        unit: "min",
        better: "lower"
    },
    {
        label: "Fuel cost",
        naive: 3120,
        ai: 2270,
        unit: "EGP",
        better: "lower",
        format: "money"
    },
    {
        label: "CO₂ emitted",
        naive: 486,
        ai: 354,
        unit: "kg",
        better: "lower",
        format: "int"
    }
];
const ROUTE_COMPARE = [
    {
        route: "Corniche East",
        naiveKm: 318,
        aiKm: 226
    },
    {
        route: "Stanley Coast",
        naiveKm: 244,
        aiKm: 181
    },
    {
        route: "Smouha Inland",
        naiveKm: 296,
        aiKm: 214
    },
    {
        route: "West Corniche",
        naiveKm: 271,
        aiKm: 198
    },
    {
        route: "Downtown Loop",
        naiveKm: 388,
        aiKm: 281
    },
    {
        route: "Cleopatra Branch",
        naiveKm: 325,
        aiKm: 241
    }
];
const ACCURACY_DAYS = Array.from({
    length: 14
}, (_, i)=>{
    const base = 2.42 + Math.sin(i * 0.9) * 0.18 + (i % 5 === 0 ? 0.22 : 0);
    return {
        day: `D-${13 - i}`,
        mae: Number(base.toFixed(2))
    };
});
const CALIBRATION = [
    {
        bin: "0–5",
        p50: 0.92,
        p90: 0.99
    },
    {
        bin: "5–10",
        p50: 0.93,
        p90: 0.98
    },
    {
        bin: "10–15",
        p50: 0.9,
        p90: 0.96
    },
    {
        bin: "15–20",
        p50: 0.94,
        p90: 0.99
    },
    {
        bin: "20–25",
        p50: 0.91,
        p90: 0.97
    },
    {
        bin: "25–30",
        p50: 0.88,
        p90: 0.95
    },
    {
        bin: "30–40",
        p50: 0.86,
        p90: 0.93
    },
    {
        bin: "40+",
        p50: 0.82,
        p90: 0.9
    }
];
const HEAT_TIMES = [
    "08:00",
    "13:00",
    "18:00"
];
function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}
function heatmap(timeIdx) {
    const cols = 14;
    const rows = 8;
    const blobs = timeIdx === 0 ? [
        [
            4,
            3,
            1.0
        ],
        [
            10,
            2,
            0.8
        ],
        [
            7,
            5,
            0.6
        ]
    ] : timeIdx === 1 ? [
        [
            7,
            4,
            0.7
        ],
        [
            11,
            5,
            0.75
        ],
        [
            3,
            2,
            0.5
        ]
    ] : [
        [
            5,
            4,
            0.95
        ],
        [
            9,
            3,
            1.0
        ],
        [
            12,
            6,
            0.7
        ]
    ];
    return Array.from({
        length: rows
    }, (_, r)=>Array.from({
            length: cols
        }, (_, c)=>{
            let v = 0.08 + seeded(r * 31 + c * 17 + timeIdx * 7) * 0.1;
            for (const [bc, br, amp] of blobs){
                const d = Math.hypot((c - bc) * 1.0, (r - br) * 1.35);
                v += amp * Math.exp(-(d * d) / 3.4);
            }
            return Math.min(1, v);
        }));
}
const DRIVER_STOPS = [
    {
        id: "S-117",
        area: "Sporting",
        window: "12:05 – 12:25",
        eta: 12,
        status: "next"
    },
    {
        id: "S-121",
        area: "Sidi Gaber",
        window: "12:45 – 13:05",
        eta: 34,
        status: "queued"
    },
    {
        id: "S-126",
        area: "Cleopatra",
        window: "13:20 – 13:40",
        eta: 62,
        status: "queued"
    }
];
const FLEET_STATUS = [
    {
        id: "V-01",
        driver: "Ahmed",
        state: "En route · 6 stops",
        tone: "ok"
    },
    {
        id: "V-02",
        driver: "Omar",
        state: "En route · 5 stops",
        tone: "ok"
    },
    {
        id: "V-03",
        driver: "Mohamed",
        state: "Rerouted · urgent",
        tone: "warn"
    },
    {
        id: "V-04",
        driver: "Karim",
        state: "Delivering",
        tone: "ok"
    },
    {
        id: "V-05",
        driver: "Hassan",
        state: "At risk · 2 stops",
        tone: "warn"
    },
    {
        id: "V-06",
        driver: "Youssef",
        state: "En route · 5 stops",
        tone: "ok"
    }
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/lib/geo.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "destination",
    ()=>destination,
    "haversine",
    ()=>haversine,
    "pathLength",
    ()=>pathLength,
    "pointAlong",
    ()=>pointAlong,
    "remainingPath",
    ()=>remainingPath,
    "routeProgressOf",
    ()=>routeProgressOf
]);
const R = 6371000; // metres
function haversine(a, b) {
    const toRad = (d)=>d * Math.PI / 180;
    const dLat = toRad(b[0] - a[0]);
    const dLng = toRad(b[1] - a[1]);
    const la1 = toRad(a[0]);
    const la2 = toRad(b[0]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}
function pathLength(path) {
    let total = 0;
    for(let i = 1; i < path.length; i++)total += haversine(path[i - 1], path[i]);
    return total;
}
function pointAlong(path, t) {
    if (path.length === 0) return [
        0,
        0
    ];
    if (path.length === 1) return path[0];
    const clamped = Math.min(0.999999, Math.max(0, t));
    const segs = [];
    let total = 0;
    for(let i = 1; i < path.length; i++){
        const d = haversine(path[i - 1], path[i]);
        segs.push(d);
        total += d;
    }
    let target = clamped * total;
    for(let i = 0; i < segs.length; i++){
        if (target <= segs[i]) {
            const f = segs[i] === 0 ? 0 : target / segs[i];
            const a = path[i];
            const b = path[i + 1];
            return [
                a[0] + (b[0] - a[0]) * f,
                a[1] + (b[1] - a[1]) * f
            ];
        }
        target -= segs[i];
    }
    return path[path.length - 1];
}
function routeProgressOf(path, point) {
    const total = pathLength(path);
    let best = 0;
    let bestDist = Infinity;
    const steps = 120;
    for(let i = 0; i <= steps; i++){
        const t = i / steps;
        const p = pointAlong(path, t);
        const d = haversine(p, point);
        if (d < bestDist) {
            bestDist = d;
            best = t;
        }
    }
    return best;
}
function destination(start, bearingDeg, distanceM) {
    const toRad = (d)=>d * Math.PI / 180;
    const toDeg = (r)=>r * 180 / Math.PI;
    const brng = toRad(bearingDeg);
    const lat1 = toRad(start[0]);
    const lng1 = toRad(start[1]);
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(distanceM / R) + Math.cos(lat1) * Math.sin(distanceM / R) * Math.cos(brng));
    const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(distanceM / R) * Math.cos(lat1), Math.cos(distanceM / R) - Math.sin(lat1) * Math.sin(lat2));
    return [
        toDeg(lat2),
        toDeg(lng2)
    ];
}
function remainingPath(path, t) {
    const start = pointAlong(path, t);
    const out = [
        start
    ];
    const total = pathLength(path);
    let acc = 0;
    for(let i = 1; i < path.length; i++){
        const seg = haversine(path[i - 1], path[i]);
        acc += seg;
        if (acc / total > t) out.push(path[i]);
    }
    return out;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/lib/simulation.ts [app-client] (ecmascript) <locals>",((__turbopack_context__) => {


__turbopack_context__.s([
    "getSim",
    ()=>getSim,
    "useSimTick",
    ()=>useSimTick
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/data.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/geo.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
;
class FleetSim {
    vehicles = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["VEHICLES"].map((v)=>({
            ...v
        }));
    clockMin = 12 * 60 + 4;
    optimized = false;
    breakdownId = null;
    congestion = null;
    tick(dt) {
        this.clockMin += dt / 15; // 1 sim minute every 15 real seconds
        const now = Date.now();
        for (const v of this.vehicles){
            if (v.status !== "ACTIVE") continue;
            let speed = v.speed;
            if (this.congestion && now < this.congestion.until) {
                const p = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["pointAlong"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROUTES"][v.routeIdx].path, v.progress);
                if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$geo$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["haversine"])(p, this.congestion.point) < this.congestion.radius) {
                    speed *= this.congestion.factor;
                }
            }
            v.progress = (v.progress + speed * dt) % 1;
        }
    }
    setCongestion(point, radius, factor, durationMs) {
        this.congestion = {
            point,
            radius,
            factor,
            until: Date.now() + durationMs
        };
    }
    clearCongestion() {
        this.congestion = null;
    }
    setBreakdown(id) {
        const v = this.vehicles.find((x)=>x.id === id);
        if (v) v.status = "BREAKDOWN";
        this.breakdownId = id;
    }
    repairBreakdown() {
        const id = this.breakdownId;
        const v = this.vehicles.find((x)=>x.id === id);
        if (v) v.status = "ACTIVE";
        this.breakdownId = null;
    }
    activateIdle(count) {
        let n = 0;
        for (const v of this.vehicles){
            if (v.status === "IDLE" && n < count) {
                v.status = "ACTIVE";
                n++;
            }
        }
    }
    setOptimized(value) {
        this.optimized = value;
    }
    kpis() {
        const active = this.vehicles.filter((v)=>v.status === "ACTIVE").length;
        const jamActive = !!this.congestion && Date.now() < this.congestion.until;
        const jitter = Math.sin(Date.now() / 900) * 0.05;
        const jamPenalty = jamActive ? 5.6 : 0;
        const bdPenalty = this.breakdownId ? 0.8 : 0;
        const sla = (this.optimized ? 97.3 : 96.8) - jamPenalty - bdPenalty + jitter;
        return {
            activeFleet: active,
            totalFleet: this.vehicles.length,
            distanceSaved: this.optimized ? 28.1 : 27.4,
            sla: Math.round(sla * 10) / 10,
            latency: Math.round(184 + Math.sin(Date.now() / 700) * 13 + Math.random() * 4),
            optimized: this.optimized,
            clockMin: this.clockMin,
            breakdownId: this.breakdownId,
            jamActive
        };
    }
}
let sim = null;
function getSim() {
    if (!sim) sim = new FleetSim();
    return sim;
}
function useSimTick(intervalMs = 1000) {
    _s();
    const sim = getSim();
    const [snap, setSnap] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "useSimTick.useState": ()=>sim.kpis()
    }["useSimTick.useState"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useSimTick.useEffect": ()=>{
            setSnap(sim.kpis());
            const id = setInterval({
                "useSimTick.useEffect.id": ()=>setSnap(sim.kpis())
            }["useSimTick.useEffect.id"], intervalMs);
            return ({
                "useSimTick.useEffect": ()=>clearInterval(id)
            })["useSimTick.useEffect"];
        }
    }["useSimTick.useEffect"], [
        sim,
        intervalMs
    ]);
    return snap;
}
_s(useSimTick, "GPfX9EHOiPp4eWJ+almQHX/zetE=");
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]})(),"[project]/components/MapView.tsx [app-client] (ecmascript, next/dynamic entry)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/components/MapView.tsx [app-client] (ecmascript)"));
})]);

//# sourceMappingURL=_05m7eefacp4-6._.js.map