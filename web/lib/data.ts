import type { Order, RouteDef, VehicleState } from "./types";

/* ------------------------------------------------------------------ */
/* Depot & road network — stylised Alexandria, Egypt                    */
/* ------------------------------------------------------------------ */

export const DEPOT: [number, number] = [31.2015, 29.916];
export const MAP_CENTER: [number, number] = [31.2135, 29.936];
export const MAP_ZOOM = 12.75;

export const ROUTES: RouteDef[] = [
  {
    id: "R1",
    name: "Corniche East",
    path: [
      [31.2015, 29.916],
      [31.204, 29.9215],
      [31.2075, 29.927],
      [31.211, 29.9325],
      [31.215, 29.938],
      [31.2195, 29.943],
      [31.224, 29.9475],
      [31.2285, 29.952],
      [31.233, 29.956],
    ],
    stops: [
      { name: "Roushdy", point: [31.2075, 29.927] },
      { name: "Sporting", point: [31.2195, 29.943] },
      { name: "Sidi Gaber", point: [31.2285, 29.952] },
    ],
  },
  {
    id: "R2",
    name: "Stanley Coast",
    path: [
      [31.2015, 29.916],
      [31.202, 29.922],
      [31.205, 29.927],
      [31.209, 29.93],
      [31.214, 29.931],
      [31.219, 29.932],
      [31.224, 29.9325],
      [31.2285, 29.9335],
    ],
    stops: [
      { name: "Stanley Bridge", point: [31.219, 29.932] },
      { name: "Miami", point: [31.2285, 29.9335] },
    ],
  },
  {
    id: "R3",
    name: "Smouha Inland",
    path: [
      [31.2015, 29.916],
      [31.203, 29.923],
      [31.205, 29.93],
      [31.2065, 29.938],
      [31.2075, 29.946],
      [31.208, 29.954],
      [31.2075, 29.962],
      [31.2065, 29.968],
    ],
    stops: [
      { name: "Smouha", point: [31.2075, 29.946] },
      { name: "Kafr Abdo", point: [31.2065, 29.968] },
    ],
  },
  {
    id: "R4",
    name: "West Corniche",
    path: [
      [31.2015, 29.916],
      [31.2, 29.909],
      [31.1985, 29.902],
      [31.1965, 29.895],
      [31.1935, 29.888],
      [31.19, 29.882],
    ],
    stops: [
      { name: "Manshiyya", point: [31.1965, 29.895] },
      { name: "Bahary", point: [31.19, 29.882] },
    ],
  },
  {
    id: "R5",
    name: "Downtown Loop",
    path: [
      [31.2015, 29.916],
      [31.1995, 29.919],
      [31.1975, 29.917],
      [31.1965, 29.912],
      [31.1975, 29.907],
      [31.2, 29.905],
      [31.203, 29.908],
      [31.2045, 29.912],
    ],
    stops: [
      { name: "Lorence", point: [31.1975, 29.907] },
      { name: "Saad Zaghloul", point: [31.2, 29.905] },
    ],
  },
  {
    id: "R6",
    name: "Cleopatra Branch",
    path: [
      [31.2015, 29.916],
      [31.207, 29.925],
      [31.213, 29.935],
      [31.22, 29.943],
      [31.227, 29.95],
      [31.234, 29.956],
      [31.24, 29.962],
    ],
    stops: [
      { name: "Assafra", point: [31.227, 29.95] },
      { name: "Cleopatra", point: [31.24, 29.962] },
    ],
  },
  {
    id: "R7",
    name: "South Industrial",
    path: [
      [31.2015, 29.916],
      [31.2035, 29.924],
      [31.205, 29.933],
      [31.204, 29.942],
      [31.201, 29.95],
      [31.198, 29.956],
    ],
    stops: [
      { name: "Moharam Bek", point: [31.204, 29.942] },
      { name: "Hadaya", point: [31.198, 29.956] },
    ],
  },
  {
    id: "R8",
    name: "East Corridor",
    path: [
      [31.2015, 29.916],
      [31.205, 29.923],
      [31.21, 29.932],
      [31.216, 29.941],
      [31.223, 29.95],
      [31.23, 29.958],
      [31.237, 29.966],
    ],
    stops: [
      { name: "Glim", point: [31.216, 29.941] },
      { name: "Sidi Gaber", point: [31.223, 29.95] },
      { name: "Cleopatra", point: [31.237, 29.966] },
    ],
  },
];

export const JAM_POINT: [number, number] = [31.2135, 29.9465];

/* ------------------------------------------------------------------ */
/* Fleet                                                                */
/* ------------------------------------------------------------------ */

const DRIVER_NAMES = [
  "Ahmed", "Omar", "Mohamed", "Karim", "Hassan", "Youssef",
  "Mustafa", "Tarek", "Waleed", "Adel", "Sherif", "Nabil",
  "Fady", "Hossam", "Ayman", "Rami", "Sameh", "Khaled",
  "Loay", "Marwan", "Ziad", "Amr", "Tamer", "Basem",
  "Hany", "Diaa", "Ehab", "Saif",
];

/* Vehicles that carry named orders are pinned to the corridor serving that
   drop-off area, so the selected-order highlight is geographically coherent. */
const VEHICLE_ROUTE_OVERRIDE: Record<string, number> = {
  "V-03": 5, // Cleopatra Branch
  "V-05": 7, // East Corridor (Glim)
  "V-07": 0, // Corniche East (Sidi Gaber)
  "V-08": 6, // South Industrial (Moharam Bek)
  "V-09": 4, // Downtown Loop (Lorence)
  "V-11": 0, // Corniche East (Roushdy)
  "V-12": 1, // Stanley Coast
  "V-14": 3, // West Corniche (Manshiyya)
  "V-16": 5, // Cleopatra Branch (Assafra)
  "V-19": 2, // Smouha Inland
  "V-22": 1, // Stanley Coast (Miami)
  "V-24": 2, // Smouha Inland (Kafr Abdo)
};

export const VEHICLES: VehicleState[] = Array.from({ length: 28 }, (_, i) => {
  const id = `V-${String(i + 1).padStart(2, "0")}`;
  const routeIdx = VEHICLE_ROUTE_OVERRIDE[id] ?? i % ROUTES.length;
  return {
    id,
    driver: DRIVER_NAMES[i],
    routeIdx,
    progress: (i * 0.137 + 0.03) % 1,
    speed: 0.0042 + (i % 5) * 0.0009,
    status: i < 24 ? "ACTIVE" : "IDLE",
  };
});

/* ------------------------------------------------------------------ */
/* Orders                                                               */
/* ------------------------------------------------------------------ */

export const ORDERS: Order[] = [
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
      { label: "Peak-hour corridor", detail: "Corniche · 17:40–18:25", minutes: 7.5, kind: "add" },
      { label: "Heavy unload", detail: "18 kg · no elevator", minutes: 3.0, kind: "add" },
      { label: "Fast lane", detail: "R1 express segment", minutes: 2.5, kind: "sub" },
    ],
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
      { label: "Rain / low visibility", detail: "14 mm/h · coastal", minutes: 5.5, kind: "add" },
      { label: "Parking search", detail: "Stanley · 6 min avg", minutes: 4.0, kind: "add" },
      { label: "Highway segment", detail: "R2 clear", minutes: 1.0, kind: "sub" },
    ],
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
      { label: "Evening peak", detail: "Cleopatra · +6 min", minutes: 6.0, kind: "add" },
      { label: "Elevator wait", detail: "Tower · 12 floors", minutes: 2.5, kind: "add" },
      { label: "Highway bypass", detail: "R6 express", minutes: 2.0, kind: "sub" },
    ],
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
      { label: "Peak-hour corridor", detail: "Smouha Rd", minutes: 4.0, kind: "add" },
      { label: "Service time", detail: "Office drop · sign-off", minutes: 3.5, kind: "add" },
      { label: "Arterial", detail: "R3 clear", minutes: 1.5, kind: "sub" },
    ],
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
      { label: "Moderate traffic", detail: "Roushdy · +3.5", minutes: 3.5, kind: "add" },
      { label: "Fast lane", detail: "R1 express", minutes: 2.0, kind: "sub" },
    ],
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
      { label: "School pickup surge", detail: "15:45–16:20", minutes: 6.5, kind: "add" },
      { label: "Parking density", detail: "Glym high", minutes: 3.0, kind: "add" },
      { label: "Fast lane", detail: "R8 express", minutes: 2.0, kind: "sub" },
    ],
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
      { label: "Coastal wind", detail: "Corniche · light", minutes: 1.5, kind: "add" },
      { label: "Fast lane", detail: "R2 clear", minutes: 3.0, kind: "sub" },
    ],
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
      { label: "Market crowding", detail: "Souk · Saturday", minutes: 5.0, kind: "add" },
      { label: "West corridor", detail: "R4 clear", minutes: 1.0, kind: "sub" },
    ],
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
      { label: "Moderate traffic", detail: "Downtown · +2.5", minutes: 2.5, kind: "add" },
      { label: "Fast lane", detail: "R5 loop", minutes: 2.0, kind: "sub" },
    ],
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
      { label: "Evening peak", detail: "Kafr Abdo · +8", minutes: 8.0, kind: "add" },
      { label: "Loading bay queue", detail: "Mall · 4 min", minutes: 4.0, kind: "add" },
      { label: "Fast lane", detail: "R3 express", minutes: 1.5, kind: "sub" },
    ],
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
      { label: "Peak-hour corridor", detail: "Assafra · +4", minutes: 4.0, kind: "add" },
      { label: "Fast lane", detail: "R6 clear", minutes: 2.5, kind: "sub" },
    ],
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
      { label: "Evening peak", detail: "Moharam Bek · +5", minutes: 5.0, kind: "add" },
      { label: "Fast lane", detail: "R7 clear", minutes: 1.5, kind: "sub" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Gantt / shift plan                                                   */
/* ------------------------------------------------------------------ */

export type GanttStatus = "done" | "active" | "pending" | "risk";

export interface GanttStop {
  start: number; // minutes after 10:00
  dur: number;
  status: GanttStatus;
  label: string;
}

export interface GanttRow {
  driver: string;
  vehicle: string;
  stops: number;
  bars: GanttStop[];
}

export const GANTT: GanttRow[] = [
  {
    driver: "Driver 01",
    vehicle: "V-01",
    stops: 6,
    bars: [
      { start: 12, dur: 20, status: "done", label: "S-104" },
      { start: 44, dur: 22, status: "done", label: "S-108" },
      { start: 78, dur: 26, status: "done", label: "S-112" },
      { start: 118, dur: 24, status: "active", label: "S-117" },
      { start: 158, dur: 20, status: "pending", label: "S-121" },
      { start: 196, dur: 24, status: "pending", label: "S-126" },
    ],
  },
  {
    driver: "Driver 02",
    vehicle: "V-02",
    stops: 5,
    bars: [
      { start: 8, dur: 22, status: "done", label: "S-201" },
      { start: 40, dur: 24, status: "done", label: "S-205" },
      { start: 74, dur: 18, status: "done", label: "S-209" },
      { start: 112, dur: 28, status: "active", label: "S-214" },
      { start: 156, dur: 22, status: "pending", label: "S-218" },
    ],
  },
  {
    driver: "Driver 03",
    vehicle: "V-03",
    stops: 6,
    bars: [
      { start: 15, dur: 18, status: "done", label: "S-302" },
      { start: 42, dur: 26, status: "done", label: "S-306" },
      { start: 80, dur: 22, status: "done", label: "S-311" },
      { start: 110, dur: 20, status: "risk", label: "ORD-812" },
      { start: 150, dur: 26, status: "pending", label: "S-320" },
      { start: 190, dur: 18, status: "pending", label: "S-324" },
    ],
  },
  {
    driver: "Driver 04",
    vehicle: "V-04",
    stops: 5,
    bars: [
      { start: 10, dur: 24, status: "done", label: "S-401" },
      { start: 48, dur: 20, status: "done", label: "S-405" },
      { start: 86, dur: 30, status: "done", label: "S-410" },
      { start: 132, dur: 22, status: "pending", label: "S-415" },
      { start: 172, dur: 26, status: "pending", label: "S-420" },
    ],
  },
  {
    driver: "Driver 05",
    vehicle: "V-05",
    stops: 6,
    bars: [
      { start: 18, dur: 20, status: "done", label: "S-501" },
      { start: 50, dur: 24, status: "done", label: "S-505" },
      { start: 84, dur: 18, status: "done", label: "S-509" },
      { start: 122, dur: 26, status: "active", label: "ORD-806" },
      { start: 164, dur: 22, status: "pending", label: "S-516" },
      { start: 204, dur: 20, status: "pending", label: "S-520" },
    ],
  },
  {
    driver: "Driver 06",
    vehicle: "V-06",
    stops: 5,
    bars: [
      { start: 6, dur: 22, status: "done", label: "S-601" },
      { start: 36, dur: 26, status: "done", label: "S-605" },
      { start: 72, dur: 20, status: "done", label: "S-609" },
      { start: 108, dur: 24, status: "active", label: "S-613" },
      { start: 150, dur: 22, status: "pending", label: "S-617" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Benchmark data — Naive vs RouteWise AI                                */
/* ------------------------------------------------------------------ */

export interface MetricRow {
  label: string;
  naive: number;
  ai: number;
  unit: string;
  better: "lower" | "higher";
  format?: "int" | "pct" | "money";
}

export const BENCHMARK: MetricRow[] = [
  { label: "Total fleet distance", naive: 1842, ai: 1341, unit: "km", better: "lower", format: "int" },
  { label: "On-time SLA", naive: 74.1, ai: 96.8, unit: "%", better: "higher", format: "pct" },
  { label: "Late deliveries", naive: 42, ai: 7, unit: "orders", better: "lower", format: "int" },
  { label: "ETA error (MAE)", naive: 8.5, ai: 2.4, unit: "min", better: "lower" },
  { label: "Fuel cost", naive: 3120, ai: 2270, unit: "EGP", better: "lower", format: "money" },
  { label: "CO₂ emitted", naive: 486, ai: 354, unit: "kg", better: "lower", format: "int" },
];

export interface RouteCompare {
  route: string;
  naiveKm: number;
  aiKm: number;
}

export const ROUTE_COMPARE: RouteCompare[] = [
  { route: "Corniche East", naiveKm: 318, aiKm: 226 },
  { route: "Stanley Coast", naiveKm: 244, aiKm: 181 },
  { route: "Smouha Inland", naiveKm: 296, aiKm: 214 },
  { route: "West Corniche", naiveKm: 271, aiKm: 198 },
  { route: "Downtown Loop", naiveKm: 388, aiKm: 281 },
  { route: "Cleopatra Branch", naiveKm: 325, aiKm: 241 },
];

/* ------------------------------------------------------------------ */
/* ML Insights                                                          */
/* ------------------------------------------------------------------ */

export const ACCURACY_DAYS = Array.from({ length: 14 }, (_, i) => {
  const base = 2.42 + Math.sin(i * 0.9) * 0.18 + (i % 5 === 0 ? 0.22 : 0);
  return {
    day: `D-${13 - i}`,
    mae: Number((i === 13 ? 2.41 : base).toFixed(2)),
  };
});

/**
 * Interval calibration: the share of deliveries that arrived before the predicted
 * quantile, per predicted-ETA bin. A calibrated model sits near 0.50 for P50 and
 * 0.90 for P90; long trips under-cover here, which is the realistic failure mode.
 */
export const CALIBRATION = [
  { bin: "0–5", p50: 0.52, p90: 0.93 },
  { bin: "5–10", p50: 0.51, p90: 0.92 },
  { bin: "10–15", p50: 0.49, p90: 0.91 },
  { bin: "15–20", p50: 0.5, p90: 0.91 },
  { bin: "20–25", p50: 0.48, p90: 0.89 },
  { bin: "25–30", p50: 0.47, p90: 0.88 },
  { bin: "30–40", p50: 0.45, p90: 0.86 },
  { bin: "40+", p50: 0.42, p90: 0.83 },
];

export const HEAT_TIMES = ["08:00", "13:00", "18:00"] as const;

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Congestion heatmap 14 x 8 for a given time slice (0,1,2). */
export function heatmap(timeIdx: number): number[][] {
  const cols = 14;
  const rows = 8;
  const blobs: [number, number, number][] =
    timeIdx === 0
      ? [[4, 3, 1.0], [10, 2, 0.8], [7, 5, 0.6]]
      : timeIdx === 1
        ? [[7, 4, 0.7], [11, 5, 0.75], [3, 2, 0.5]]
        : [[5, 4, 0.95], [9, 3, 1.0], [12, 6, 0.7]];
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      let v = 0.08 + seeded(r * 31 + c * 17 + timeIdx * 7) * 0.1;
      for (const [bc, br, amp] of blobs) {
        const d = Math.hypot((c - bc) * 1.0, (r - br) * 1.35);
        v += amp * Math.exp(-(d * d) / 3.4);
      }
      return Math.min(1, v);
    })
  );
}

/* ------------------------------------------------------------------ */
/* Field ops                                                            */
/* ------------------------------------------------------------------ */

export const DRIVER_STOPS = [
  { id: "S-117", area: "Sporting", window: "12:05 – 12:25", eta: 12, status: "next" },
  { id: "S-121", area: "Sidi Gaber", window: "12:45 – 13:05", eta: 34, status: "queued" },
  { id: "S-126", area: "Cleopatra", window: "13:20 – 13:40", eta: 62, status: "queued" },
];

export const FLEET_STATUS = [
  { id: "V-01", driver: "Ahmed", state: "En route · 6 stops", tone: "ok" },
  { id: "V-02", driver: "Omar", state: "En route · 5 stops", tone: "ok" },
  { id: "V-03", driver: "Mohamed", state: "Rerouted · urgent", tone: "warn" },
  { id: "V-04", driver: "Karim", state: "Delivering", tone: "ok" },
  { id: "V-05", driver: "Hassan", state: "At risk · 2 stops", tone: "warn" },
  { id: "V-06", driver: "Youssef", state: "En route · 5 stops", tone: "ok" },
];
