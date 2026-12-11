"use client";

import type { Order, OrderStatus } from "@/lib/types";
import { Badge, ShapWaterfall, formatClock, type Tone } from "./ui";

export function orderP90(o: Order): number {
  return o.baseMin + o.factors.reduce((s, f) => s + (f.kind === "add" ? f.minutes : -f.minutes), 0);
}

const STATUS: Record<OrderStatus, { tone: Tone; label: string }> = {
  ON_TIME: { tone: "good", label: "On time" },
  AT_RISK: { tone: "warning", label: "At risk" },
  URGENT: { tone: "critical", label: "Urgent" },
  REROUTED: { tone: "accent", label: "Rerouted" },
};

/** Interval bar: P10–P90 band with the P50 marker, on a 0-based minutes scale. */
function IntervalBar({ p10, p50, p90 }: { p10: number; p50: number; p90: number }) {
  const max = p90 * 1.2;
  const pos = (v: number) => `${(v / max) * 100}%`;
  return (
    <div className="mt-5">
      <div
        className="relative h-2 rounded-full bg-subtle"
        role="img"
        aria-label={`Likely between ${p10.toFixed(0)} and ${p90.toFixed(1)} minutes, most likely ${p50.toFixed(1)}`}
      >
        <span className="absolute inset-y-0 rounded-full bg-series-1/30" style={{ left: pos(p10), width: `${((p90 - p10) / max) * 100}%` }} />
        <span
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-series-1 ring-2 ring-surface"
          style={{ left: pos(p50) }}
        />
      </div>
      <div className="tnum mt-2 flex justify-between text-xs text-faint">
        <span>Best case {p10.toFixed(0)} min</span>
        <span>Worst case {p90.toFixed(1)} min</span>
      </div>
    </div>
  );
}

/** Details for the selected order: predicted arrival and the factors behind it. */
export default function MlPanel({ order, clockMin }: { order: Order; clockMin: number }) {
  const p90 = orderP90(order);
  const p50 = p90 - 2.5;
  const p10 = Math.max(0, p50 - 4);
  const status = STATUS[order.status];

  return (
    <section className="card flex h-full min-h-0 flex-col overflow-hidden" aria-label={`Order ${order.id}`}>
      <div className="border-b border-line px-5 py-4">
        <div className="flex items-center gap-2">
          <h2 className="font-mono text-[15px] font-semibold text-ink">{order.id}</h2>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <p className="mt-1 truncate text-[13px] text-mute">
          {order.area} · {order.vehicleId}
          {order.priority === "URGENT" ? " · urgent" : ""}
        </p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 content-start divide-y divide-line overflow-y-auto lg:grid-cols-2 lg:divide-x lg:divide-y-0 2xl:grid-cols-1 2xl:divide-x-0 2xl:divide-y">
        <div className="px-5 py-5">
          <h3 className="text-[13px] font-medium text-mute">Expected arrival</h3>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div className="tnum text-[28px] font-semibold leading-none tracking-tight text-ink">
              {formatClock(clockMin + p50)}–{formatClock(clockMin + p90)}
            </div>
          </div>
          <p className="mt-2 text-[13px] text-faint">
            In about {p50.toFixed(0)} min · at the latest {p90.toFixed(0)} min
          </p>
          <IntervalBar p10={p10} p50={p50} p90={p90} />
        </div>

        <div className="px-5 py-5">
          <h3 className="text-[13px] font-medium text-mute">Why this estimate</h3>
          <p className="mb-4 mt-0.5 text-xs text-faint">How each factor changes the worst-case time, in minutes</p>
          <ShapWaterfall base={order.baseMin} factors={order.factors} />
        </div>
      </div>
    </section>
  );
}
