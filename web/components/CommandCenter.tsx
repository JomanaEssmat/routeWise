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
import { Menu, PageHeader, Segmented, formatClock, type MenuItem } from "./ui";
import { IconAlert, IconCheck, IconPlus, IconRain, IconSparkles, IconWrench, IconX, IconZap } from "./icons";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-subtle">
      <span className="flex items-center gap-2 text-[13px] text-faint">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
        Loading map
      </span>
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

const TOAST_STYLE = {
  success: { icon: IconCheck, cls: "bg-good/10 text-good-ink" },
  warn: { icon: IconAlert, cls: "bg-warning/15 text-warning-ink" },
  info: { icon: IconZap, cls: "bg-accent/10 text-accent" },
} as const;

export default function CommandCenter() {
  const kpi = useSimTick(1000);
  const sim = getSim();

  const [selectedId, setSelectedId] = useState("ORD-812");
  const [filter, setFilter] = useState<QueueFilter>("ALL");
  const [view, setView] = useState<"map" | "schedule">("map");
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
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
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
        setOptimizer({ running: false, step: OPTIMIZER_STEPS.length, doneAt: sim.clockMin });
        setGanttKey((k) => k + 1);
        const finalKpi = sim.kpis();
        const finalKm = Math.round(1842 * (1 - finalKpi.distanceSaved / 100));
        addToast(
          "success",
          "Routes optimized",
          `${finalKm.toLocaleString("en-US")} km (−${finalKpi.distanceSaved.toFixed(1)}%) · on-time ${finalKpi.sla.toFixed(1)}% · solved in 1.24 s`,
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
      addToast("success", "Re-route applied", "4 vehicles diverted via the Assafra bypass in 182 ms");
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
    addToast("info", "Demand spike", "15 urgent orders queued across downtown and Smouha");
    window.setTimeout(() => {
      sim.setOptimized(true);
      setGanttKey((k) => k + 1);
      setOptimizer((o) => ({ ...o, doneAt: sim.clockMin }));
      addToast("success", "Orders absorbed", "15 orders inserted · +0.9 km per vehicle · solved in 1.24 s");
    }, 2200);
    window.setTimeout(() => setDisruption({ type: null }), 7000);
  };

  const runBreakdown = () => {
    if (disruption.type) return;
    setDisruption({ type: "breakdown" });
    sim.setBreakdown("V-12");
    addToast("warn", "Vehicle breakdown", "V-12 reported an engine fault · 3 stops unassigned");
    window.setTimeout(() => addToast("success", "Stops reassigned", "Nearest vehicle V-04 takes over · 176 ms"), 1800);
    window.setTimeout(() => {
      sim.repairBreakdown();
      setDisruption({ type: null });
    }, 10000);
  };

  const scenarios: MenuItem[] = [
    { key: "jam", icon: IconRain, title: "Traffic jam", description: "Sidi Gaber square slows 4 vehicles", onSelect: runJam },
    { key: "surge", icon: IconPlus, title: "15 urgent orders", description: "Demand spike in downtown and Smouha", onSelect: runSurge },
    { key: "breakdown", icon: IconWrench, title: "Vehicle breakdown", description: "V-12 stops mid-route, 3 stops to reassign", onSelect: runBreakdown },
  ];

  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  const progress = ((optimizer.step + 1) / OPTIMIZER_STEPS.length) * 100;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Command Center"
        description={
          <span className="tnum">
            Shift A · {dateLabel} ·{" "}
            {optimizer.doneAt !== null ? `routes optimized at ${formatClock(optimizer.doneAt)}` : `${orders.length} orders in the queue`}
          </span>
        }
        actions={
          <>
            <Menu label="Simulate a disruption" items={scenarios} disabled={!!disruption.type}>
              {disruption.type ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-warning/30 border-t-warning" aria-hidden />
              ) : (
                <IconZap className="h-4 w-4 text-faint" />
              )}
              {disruption.type ? "Disruption running" : "Simulate"}
            </Menu>
            <button type="button" onClick={runOptimizer} disabled={optimizer.running} className="btn btn-primary">
              {optimizer.running ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent-fg/30 border-t-accent-fg" />
              ) : (
                <IconSparkles className="h-4 w-4" />
              )}
              {optimizer.running ? "Optimizing…" : "Optimize routes"}
            </button>
          </>
        }
      />

      {optimizer.running ? (
        <div className="card flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3" role="status" aria-live="polite">
          <span className="text-[13px] font-medium text-ink">{OPTIMIZER_STEPS[Math.min(optimizer.step, OPTIMIZER_STEPS.length - 1)]}</span>
          <div className="h-1.5 min-w-[160px] flex-1 overflow-hidden rounded-full bg-subtle">
            <div className="h-full rounded-full bg-accent-solid transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="tnum text-xs text-faint">
            Step {Math.min(optimizer.step + 1, OPTIMIZER_STEPS.length)} of {OPTIMIZER_STEPS.length}
          </span>
        </div>
      ) : null}

      <KpiStrip kpi={kpi} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)] 2xl:h-[680px] 2xl:grid-cols-[320px_minmax(0,1fr)_360px]">
        <div className="min-h-0 lg:h-[680px] 2xl:h-auto">
          <OrderQueue orders={orders} selectedId={selectedOrder.id} onSelect={setSelectedId} filter={filter} onFilter={setFilter} />
        </div>

        <section className="card flex min-h-0 flex-col overflow-hidden lg:h-[680px] 2xl:h-auto">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 className="text-[15px] font-semibold text-ink">Fleet</h2>
            <Segmented
              size="sm"
              label="Fleet view"
              value={view}
              onChange={setView}
              options={[
                { value: "map", label: "Map" },
                { value: "schedule", label: "Schedule" },
              ]}
            />
          </div>
          {/* The map stays mounted under the schedule: it drives the fleet simulation. */}
          <div className="relative h-[420px] sm:h-[480px] lg:h-auto lg:min-h-0 lg:flex-1">
            <div className="absolute inset-0" aria-hidden={view !== "map"}>
              <MapView selectedOrder={selectedOrder} disruption={disruption} detour={detour} breakdownId={kpi.breakdownId} />
            </div>
            {view === "schedule" ? (
              <div className="absolute inset-0 z-[950] bg-surface">
                <GanttChart clockMin={kpi.clockMin} optimizedKey={ganttKey} />
              </div>
            ) : null}
          </div>
        </section>

        <div className="min-h-0 lg:col-span-2 2xl:col-span-1">
          <MlPanel order={selectedOrder} clockMin={kpi.clockMin} />
        </div>
      </div>

      {/* toasts */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[1000] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => {
          const s = TOAST_STYLE[t.tone];
          const Icon = s.icon;
          return (
            <div key={t.id} className="toast card pointer-events-auto flex items-start gap-3 p-4 shadow-pop">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${s.cls}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-ink">{t.title}</div>
                <p className="mt-0.5 text-[13px] leading-snug text-mute">{t.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}
                className="rounded-md p-1 text-faint hover:bg-subtle hover:text-ink"
                aria-label="Dismiss notification"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
