"use client";

import type { Order } from "@/lib/types";
import type { KpiState } from "@/lib/simulation";
import { Badge, ShapWaterfall, formatClock } from "./ui";
import { IconBrain, IconPlus, IconRain, IconWrench } from "./icons";

export function orderP90(o: Order): number {
  return (
    o.baseMin +
    o.factors.reduce((s, f) => s + (f.kind === "add" ? f.minutes : -f.minutes), 0)
  );
}

const STATUS_BADGE = {
  ON_TIME: { tone: "ok" as const, label: "On time" },
  AT_RISK: { tone: "warn" as const, label: "At risk" },
  URGENT: { tone: "danger" as const, label: "Urgent" },
  REROUTED: { tone: "info" as const, label: "Rerouted" },
};

export default function MlPanel({
  order,
  kpi,
  disruptionType,
  detour,
  onJam,
  onSurge,
  onBreakdown,
}: {
  order: Order;
  kpi: KpiState;
  disruptionType: string | null;
  detour: boolean;
  onJam: () => void;
  onSurge: () => void;
  onBreakdown: () => void;
}) {
  const p90 = orderP90(order);
  const p50 = p90 - 2.5;
  const badge = STATUS_BADGE[order.status];
  const busy = !!disruptionType;

  return (
    <div className="card flex h-full min-h-0 flex-col overflow-hidden">
      <div className="border-b border-line/60 px-3.5 pb-3 pt-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <IconBrain className="h-3.5 w-3.5 text-cyan" />
            <span className="label !text-[10px] text-mute">ML ETA Engine</span>
          </div>
          <Badge tone="info" className="!text-[8px]">
            LightGBM · P50/P90
          </Badge>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="mono text-[13px] font-semibold text-ink">{order.id}</span>
              <Badge tone={badge.tone} className="!px-1.5 !py-[1px] !text-[8px]">
                {badge.label}
              </Badge>
            </div>
            <p className="mt-1 truncate text-[10px] text-faint">
              {order.area} · <span className="mono">{order.vehicleId}</span> · {order.priority} priority
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="mono text-[30px] font-semibold leading-none text-ink glow-cyan">
                {p90.toFixed(1)}
              </span>
              <span className="text-[11px] text-mute">min</span>
            </div>
            <div className="mt-1 text-[9.5px] text-faint">Predicted P90 · worst-case arrival</div>
          </div>
          <div className="text-right">
            <div className="mono text-[12px] font-medium text-emerald">
              P50 {p50.toFixed(1)}
              <span className="text-[8.5px] text-faint"> min</span>
            </div>
            <div className="mt-1 text-[9.5px] text-faint">
              window {formatClock(kpi.clockMin + p50)}–{formatClock(kpi.clockMin + p90)}
            </div>
          </div>
        </div>

        {/* confidence band */}
        <div className="mt-2.5">
          <div className="relative h-1.5 rounded-full bg-raised">
            <div
              className="absolute inset-y-0 rounded-full bg-gradient-to-r from-emerald/40 to-cyan/70"
              style={{ left: "18%", width: "64%" }}
            />
            <span
              className="absolute -top-[3px] h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#0b1424] bg-emerald"
              style={{ left: "58%" }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[8.5px] text-faint">
            <span>P10 {Math.max(0, p50 - 4).toFixed(0)}m</span>
            <span className="text-cyan/70">confidence 91%</span>
            <span>P90 {p90.toFixed(0)}m</span>
          </div>
        </div>
      </div>

      {/* SHAP */}
      <div className="border-b border-line/60 px-3.5 py-3">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="label !text-[9px]">SHAP contribution</span>
          <span className="mono text-[8.5px] text-faint">target: P90 ETA</span>
        </div>
        <ShapWaterfall base={order.baseMin} factors={order.factors} compact />
      </div>

      {/* What-if lab */}
      <div className="flex min-h-0 flex-1 flex-col px-3.5 py-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <IconBrain className="h-3 w-3 text-violet" />
              <span className="label !text-[9px]">What-If Disruption Lab</span>
            </div>
            <p className="mt-1 text-[9px] leading-snug text-faint">
              Stress-test the live plan. The AI re-optimizes affected routes only.
            </p>
          </div>
        </div>

        <div className="mt-2.5 space-y-1.5">
          <button
            onClick={onJam}
            disabled={busy}
            className="group w-full rounded-lg border border-line/70 bg-card/40 p-2 text-left transition-all hover:border-amber/40 hover:bg-amber/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <div className="flex items-center gap-2">
              <IconRain className="h-3.5 w-3.5 text-amber" />
              <span className="text-[10.5px] font-medium text-ink/90">Inject traffic jam</span>
              <span className="mono ml-auto text-[8.5px] text-amber/80">+6.5 min</span>
            </div>
            <p className="mt-0.5 pl-[22px] text-[8.5px] leading-snug text-faint">
              Sidi Gaber square · 4 vehicles slowed
            </p>
          </button>

          <button
            onClick={onSurge}
            disabled={busy}
            className="group w-full rounded-lg border border-line/70 bg-card/40 p-2 text-left transition-all hover:border-violet/40 hover:bg-violet/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <div className="flex items-center gap-2">
              <IconPlus className="h-3.5 w-3.5 text-violet" />
              <span className="text-[10.5px] font-medium text-ink/90">+15 urgent orders</span>
              <span className="mono ml-auto text-[8.5px] text-violet/80">batch</span>
            </div>
            <p className="mt-0.5 pl-[22px] text-[8.5px] leading-snug text-faint">
              Surge demand across downtown &amp; Smouha
            </p>
          </button>

          <button
            onClick={onBreakdown}
            disabled={busy}
            className="group w-full rounded-lg border border-line/70 bg-card/40 p-2 text-left transition-all hover:border-rose/40 hover:bg-rose/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <div className="flex items-center gap-2">
              <IconWrench className="h-3.5 w-3.5 text-rose" />
              <span className="text-[10.5px] font-medium text-ink/90">Vehicle breakdown</span>
              <span className="mono ml-auto text-[8.5px] text-rose/80">V-12</span>
            </div>
            <p className="mt-0.5 pl-[22px] text-[8.5px] leading-snug text-faint">
              Disable mid-route · reassign 3 stops
            </p>
          </button>
        </div>

        <div className="mt-auto pt-2">
          {busy ? (
            <div className="rounded-lg border border-amber/25 bg-amber/[0.06] px-2.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber" />
                <span className="mono text-[9px] font-medium text-amber">
                  {detour ? "AI RE-ROUTE COMPLETE · 182 ms" : "DISRUPTION ACTIVE · ANALYZING…"}
                </span>
              </div>
              <p className="mt-1 text-[8.5px] leading-snug text-amber/70">
                {detour
                  ? "4 vehicles diverted via Assafra bypass. SLA impact contained."
                  : "Recomputing T(i,j,t) for affected corridors…"}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[8.5px] text-faint">
              <span className="h-1 w-1 rounded-full bg-emerald" />
              Fleet stable · no active disruptions
            </div>
          )}
        </div>
      </div>

      {/* model health */}
      <div className="grid grid-cols-3 gap-2 border-t border-line/60 px-3.5 py-2.5">
        <div>
          <div className="label !text-[8px]">MAE</div>
          <div className="mono mt-0.5 text-[13px] font-medium text-emerald">
            2.41<span className="text-[8px] text-faint"> min</span>
          </div>
        </div>
        <div>
          <div className="label !text-[8px]">P90 cover</div>
          <div className="mono mt-0.5 text-[13px] font-medium text-ink">
            91.2<span className="text-[8px] text-faint"> %</span>
          </div>
        </div>
        <div>
          <div className="label !text-[8px]">Drift PSI</div>
          <div className="mono mt-0.5 text-[13px] font-medium text-ink">
            0.03<span className="ml-1 text-[8px] font-semibold text-emerald">STABLE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
