"use client";

import type { KpiState } from "@/lib/simulation";
import { Gauge, Sparkline } from "./ui";
import { IconArrowDownRight, IconGauge, IconRoute, IconTruck } from "./icons";

const DIST_TREND = [22.1, 22.8, 23.5, 24.2, 24.9, 25.6, 26.1, 26.8, 27.4];
const LAT_TREND = [212, 205, 198, 190, 186, 192, 181, 176, 185];

function KpiCard({
  icon,
  label,
  children,
  className = "",
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`card relative min-w-0 overflow-hidden p-3.5 ${className}`}>
      <div className="flex items-center gap-1.5">
        <span className="text-faint">{icon}</span>
        <span className="label">{label}</span>
      </div>
      {children}
    </div>
  );
}

export default function KpiStrip({
  kpi,
  optimizing,
}: {
  kpi: KpiState;
  optimizing: boolean;
}) {
  const segments = Array.from({ length: kpi.totalFleet }, (_, i) => i);

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <KpiCard
        icon={<IconTruck className="h-3.5 w-3.5" />}
        label="Active fleet"
        className="scanline"
      >
        <div className="mt-2 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="mono text-[27px] font-semibold leading-none text-ink">
              {kpi.activeFleet}
            </span>
            <span className="mono text-[13px] text-faint">/ {kpi.totalFleet}</span>
          </div>
          <span className="rounded-md border border-emerald/20 bg-emerald/5 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald">
            En route
          </span>
        </div>
        <div className="mt-3 flex gap-[3px]">
          {segments.map((i) => (
            <span
              key={i}
              className={`h-[5px] flex-1 rounded-full transition-colors duration-300 ${
                i < kpi.activeFleet
                  ? kpi.breakdownId && `V-${String(i + 1).padStart(2, "0")}` === kpi.breakdownId
                    ? "bg-rose"
                    : "bg-cyan/80"
                  : "bg-line/70"
              }`}
            />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[9.5px] text-faint">
          <span>{kpi.totalFleet - kpi.activeFleet} idle / charging</span>
          <span className="mono">24 routes live</span>
        </div>
      </KpiCard>

      <KpiCard
        icon={<IconRoute className="h-3.5 w-3.5" />}
        label="Distance saved"
        className="scanline"
      >
        <div className="mt-2 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-1">
            <span className="mono text-[27px] font-semibold leading-none text-emerald glow-emerald">
              {kpi.distanceSaved.toFixed(1)}
            </span>
            <span className="text-[12px] font-medium text-emerald/80">%</span>
            <IconArrowDownRight className="mb-0.5 h-3.5 w-3.5 text-emerald/70" />
          </div>
          <div className="hidden sm:block">
            <Sparkline data={DIST_TREND} color="#34d399" width={84} height={24} />
          </div>
        </div>
        <div className="mt-2 text-[10px] text-faint">
          vs nearest-neighbour baseline · 1,842 km →{" "}
          {Math.round(1842 * (1 - kpi.distanceSaved / 100)).toLocaleString("en-US")} km
        </div>
      </KpiCard>

      <KpiCard
        icon={<IconGauge className="h-3.5 w-3.5" />}
        label="On-time SLA"
      >
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="mono text-[27px] font-semibold leading-none text-ink">
                {kpi.sla.toFixed(1)}
              </span>
              <span className="text-[12px] font-medium text-mute">%</span>
            </div>
            <div className="mt-1.5 text-[10px] text-faint">
              <span className="font-semibold text-emerald">+19 pts</span> vs naive 74.1%
            </div>
          </div>
          <div className="relative">
            <Gauge value={Math.min(100, kpi.sla)} size={54} stroke={5} color="#34d399" />
            <span className="mono absolute inset-0 grid place-items-center text-[8px] text-faint">
              SLA
            </span>
          </div>
        </div>
      </KpiCard>

      <KpiCard
        icon={<IconGauge className="h-3.5 w-3.5" />}
        label="Re-route latency"
        className={optimizing ? "ring-1 ring-cyan/30" : ""}
      >
        <div className="mt-2 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="mono text-[27px] font-semibold leading-none text-cyan glow-cyan">
              {kpi.latency}
            </span>
            <span className="text-[11px] font-medium text-mute">ms</span>
          </div>
          <div className="hidden sm:block">
            <Sparkline data={LAT_TREND} color="#22d3ee" width={84} height={24} />
          </div>
        </div>
        <div className="mt-2 text-[10px] text-faint">sub-500 ms target · p95 across 1,204 re-routes</div>
      </KpiCard>
    </div>
  );
}
