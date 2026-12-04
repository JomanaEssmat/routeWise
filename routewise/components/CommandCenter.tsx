"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import KpiStrip from "./KpiStrip";
import OrderQueue, { OPTIMIZER_STEPS, type QueueFilter } from "./OrderQueue";
import MlPanel from "./MlPanel";
import GanttChart from "./GanttChart";
import { ORDERS, JAM_POINT } from "@/lib/data";
import { getSim, useSimTick } from "@/lib/simulation";
import type { Disruption, Order } from "@/lib/types";
import { Badge } from "./ui";
import { IconAlert, IconCheck, IconX, IconZap } from "./icons";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center rounded-2xl border border-line bg-[#08101d]">
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-cyan/20 border-t-cyan" />
        <span className="mono text-[10px] uppercase tracking-[0.2em] text-faint">
          Loading geospatial canvas
        </span>
      </div>
    </div>
  ),
});

interface Toast {
  id: number;
  tone: "success" | "warn" | "info";
  title: string;
  desc: string;
}

const SURGE_AREAS = [
  "Downtown", "Smouha", "Lorence", "Roushdy", "Glim", "Manshiyya",
  "Stanley Bridge", "Assafra", "Miami", "Moharam Bek", "Kafr Abdo",
  "Sporting", "Cleopatra", "Sidi Gaber", "Hadaya",
];

const SURGE_ORDERS: Order[] = SURGE_AREAS.map((area, i) => ({
  id: `ORD-${831 + i}`,
  area,
  vehicleId: `V-${String((i % 24) + 1).padStart(2, "0")}`,
  etaMin: 6 + (i % 9),
  slaMin: 14 + (i % 6),
  status: i % 3 === 0 ? "AT_RISK" : "ON_TIME",
  priority: "URGENT",
  baseMin: 12 + (i % 6),
  factors: [
    { label: "Surge demand", detail: "15 orders burst", minutes: 4.5, kind: "add" },
    { label: "Peak-hour corridor", detail: "Downtown", minutes: 3.5, kind: "add" },
    { label: "Fast lane", detail: "Express segment", minutes: 2.0, kind: "sub" },
  ],
  isNew: true,
}));

export default function CommandCenter() {
  const kpi = useSimTick(1000);
  const sim = getSim();

  const [selectedId, setSelectedId] = useState("ORD-812");
  const [filter, setFilter] = useState<QueueFilter>("ALL");
  const [surgeActive, setSurgeActive] = useState(false);
  const [disruption, setDisruption] = useState<Disruption>({ type: null });
  const [detour, setDetour] = useState(false);
  const [ganttKey, setGanttKey] = useState(0);
  const [optimizer, setOptimizer] = useState({ running: false, step: 0, doneAt: null as number | null });
  const [toasts, setToasts] = useState<Toast[]>([]);

  const optTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const runningRef = useRef(false);
  const toastId = useRef(0);

  const orders = surgeActive ? [...ORDERS, ...SURGE_ORDERS] : ORDERS;
  const selectedOrder = orders.find((o) => o.id === selectedId) ?? orders[2];

  const addToast = useCallback((tone: Toast["tone"], title: string, desc: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, tone, title, desc }]);
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 5200);
  }, []);

  useEffect(() => {
    return () => {
      if (optTimer.current) clearInterval(optTimer.current);
    };
  }, []);

  const runOptimizer = () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setOptimizer({ running: true, step: 0, doneAt: null });
    let step = 0;
    optTimer.current = setInterval(() => {
      step += 1;
      if (step >= OPTIMIZER_STEPS.length) {
        if (optTimer.current) clearInterval(optTimer.current);
        optTimer.current = null;
        runningRef.current = false;
        sim.setOptimized(true);
        setOptimizer({ running: false, step: OPTIMIZER_STEPS.length, doneAt: Date.now() });
        setGanttKey((k) => k + 1);
        const finalKpi = sim.kpis();
        const finalKm = Math.round(1842 * (1 - finalKpi.distanceSaved / 100));
        addToast(
          "success",
          "Fleet optimization complete",
          `${finalKm.toLocaleString("en-US")} km (-${finalKpi.distanceSaved.toFixed(1)}%) · SLA ${finalKpi.sla.toFixed(1)}% · solve 1.24 s · 100 orders`
        );
      } else {
        setOptimizer({ running: true, step, doneAt: null });
      }
    }, 620);
  };

  const runJam = () => {
    if (disruption.type) return;
    setDisruption({ type: "jam", point: JAM_POINT, radius: 850, until: Date.now() + 9000 });
    setDetour(false);
    sim.setCongestion(JAM_POINT, 850, 0.22, 9000);
    addToast("warn", "Traffic jam detected", "Sidi Gaber square · 4 vehicles affected · ETA +6.5 min");
    window.setTimeout(() => {
      setDetour(true);
      sim.setCongestion(JAM_POINT, 850, 0.6, 5800);
      addToast("success", "AI re-route complete", "4 vehicles diverted via Assafra bypass · 182 ms · SLA contained");
    }, 3200);
    window.setTimeout(() => {
      setDisruption({ type: null });
      setDetour(false);
      sim.clearCongestion();
    }, 9000);
  };

  const runSurge = () => {
    if (disruption.type) return;
    setDisruption({ type: "surge" });
    setSurgeActive(true);
    sim.activateIdle(2);
    addToast("info", "Demand surge detected", "+15 urgent orders queued across downtown & Smouha");
    window.setTimeout(() => {
      sim.setOptimized(true);
      setGanttKey((k) => k + 1);
      setOptimizer((o) => ({ ...o, doneAt: Date.now() }));
      addToast("success", "Batch solve complete", "15 orders absorbed · +0.9 km/veh · solve 1.24 s");
    }, 2200);
    window.setTimeout(() => setDisruption({ type: null }), 7000);
  };

  const runBreakdown = () => {
    if (disruption.type) return;
    setDisruption({ type: "breakdown" });
    sim.setBreakdown("V-12");
    addToast("warn", "Vehicle breakdown", "V-12 engine fault reported · 3 stops unassigned");
    window.setTimeout(() => {
      addToast("success", "Stops reassigned", "ALNS insertion · 176 ms · nearest vehicle V-04");
    }, 1800);
    window.setTimeout(() => {
      sim.repairBreakdown();
      setDisruption({ type: null });
    }, 10000);
  };

  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  return (
    <div className="space-y-3">
      {/* title row */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[19px] font-semibold tracking-tight text-ink">
            Live Fleet Command Center
          </h1>
          <p className="mt-0.5 text-[10.5px] text-faint">
            Alexandria hub · Shift A · <span className="mono">{dateLabel}</span> · 24 vehicles en route
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="info">Geospatial canvas</Badge>
          <Badge tone="violet">Predict-then-optimize</Badge>
          <Badge tone="ok">
            <span className="pulse-dot !h-1.5 !w-1.5" /> Autopilot on
          </Badge>
        </div>
      </div>

      <KpiStrip kpi={kpi} optimizing={optimizer.running} />

      <div className="grid gap-3 lg:h-[640px] lg:grid-cols-[284px_minmax(0,1fr)_316px]">
        <OrderQueue
          orders={orders}
          selectedId={selectedId}
          onSelect={setSelectedId}
          filter={filter}
          onFilter={setFilter}
          optimizer={optimizer}
          onRun={runOptimizer}
        />

        <div className="flex min-h-0 flex-col gap-3">
          <div className="h-[380px] shrink-0 sm:h-[416px]">
            <MapView
              selectedOrder={selectedOrder}
              disruption={disruption}
              detour={detour}
              breakdownId={kpi.breakdownId}
            />
          </div>
          <div className="min-h-[206px] flex-1">
            <GanttChart clockMin={kpi.clockMin} optimizedKey={ganttKey} />
          </div>
        </div>

        <MlPanel
          order={selectedOrder}
          kpi={kpi}
          disruptionType={disruption.type}
          detour={detour}
          onJam={runJam}
          onSurge={runSurge}
          onBreakdown={runBreakdown}
        />
      </div>

      {/* toasts */}
      <div className="pointer-events-none fixed bottom-10 right-4 z-[1000] flex w-[330px] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast pointer-events-auto rounded-xl border bg-panel/95 p-3 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl ${
              t.tone === "success"
                ? "border-emerald/30"
                : t.tone === "warn"
                  ? "border-amber/30"
                  : "border-cyan/30"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span
                className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg ${
                  t.tone === "success"
                    ? "bg-emerald/10 text-emerald"
                    : t.tone === "warn"
                      ? "bg-amber/10 text-amber"
                      : "bg-cyan/10 text-cyan"
                }`}
              >
                {t.tone === "success" ? (
                  <IconCheck className="h-3.5 w-3.5" />
                ) : t.tone === "warn" ? (
                  <IconAlert className="h-3.5 w-3.5" />
                ) : (
                  <IconZap className="h-3.5 w-3.5" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-semibold text-ink">{t.title}</div>
                <p className="mt-0.5 text-[10px] leading-snug text-mute">{t.desc}</p>
              </div>
              <button
                onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}
                className="text-faint hover:text-ink"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
