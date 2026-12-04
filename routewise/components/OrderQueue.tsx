"use client";

import type { Order } from "@/lib/types";
import { Badge, StatusDot } from "./ui";
import { IconCheck, IconChevronDown, IconSparkles } from "./icons";

export type QueueFilter = "ALL" | "RISK" | "URGENT" | "NEW";

const STATUS_TONE = {
  ON_TIME: "ok" as const,
  AT_RISK: "warn" as const,
  URGENT: "danger" as const,
  REROUTED: "info" as const,
};

const STATUS_LABEL = {
  ON_TIME: "On time",
  AT_RISK: "At risk",
  URGENT: "Urgent",
  REROUTED: "Rerouted",
};

export default function OrderQueue({
  orders,
  selectedId,
  onSelect,
  filter,
  onFilter,
  optimizer,
  onRun,
}: {
  orders: Order[];
  selectedId: string;
  onSelect: (id: string) => void;
  filter: QueueFilter;
  onFilter: (f: QueueFilter) => void;
  optimizer: { running: boolean; step: number; doneAt: number | null };
  onRun: () => void;
}) {
  const counts = {
    ALL: orders.length,
    RISK: orders.filter((o) => o.status === "AT_RISK").length,
    URGENT: orders.filter((o) => o.priority === "URGENT").length,
    NEW: orders.filter((o) => o.isNew).length,
  };

  const filtered = orders.filter((o) => {
    if (filter === "ALL") return true;
    if (filter === "RISK") return o.status === "AT_RISK";
    if (filter === "URGENT") return o.priority === "URGENT";
    if (filter === "NEW") return o.isNew;
    return true;
  });

  return (
    <div className="card flex h-full min-h-0 flex-col overflow-hidden">
      {/* header */}
      <div className="border-b border-line/60 px-3.5 pb-2.5 pt-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="label !text-[10px] text-mute">Order Queue</span>
            <span className="mono rounded-md bg-raised px-1.5 py-0.5 text-[9.5px] text-cyan">
              {orders.length} active
            </span>
          </div>
          <button className="flex items-center gap-0.5 text-[9.5px] text-faint hover:text-mute">
            Sort: SLA <IconChevronDown className="h-3 w-3" />
          </button>
        </div>

        <div className="mt-2 flex gap-1">
          {(["ALL", "RISK", "URGENT", "NEW"] as QueueFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => onFilter(f)}
              className={`whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-semibold uppercase tracking-wider transition-colors ${
                filter === f
                  ? "bg-cyan/10 text-cyan ring-1 ring-cyan/25"
                  : "text-faint hover:bg-raised/70 hover:text-mute"
              }`}
            >
              {f === "ALL" ? "All" : f === "RISK" ? "At risk" : f === "URGENT" ? "Urgent" : "New"}
              <span className="mono ml-1 opacity-70">{counts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* list */}
      <div className="max-h-[400px] min-h-0 flex-1 overflow-y-auto px-2 py-1.5 lg:max-h-none">
        {filtered.length === 0 ? (
          <div className="grid h-24 place-items-center text-[11px] text-faint">
            No orders in this view
          </div>
        ) : (
          filtered.map((o) => {
            const selected = o.id === selectedId;
            const tone = STATUS_TONE[o.status];
            const late = o.etaMin > o.slaMin;
            return (
              <button
                key={o.id}
                onClick={() => onSelect(o.id)}
                className={`group mb-1 w-full rounded-lg border px-2.5 py-2 text-left transition-all ${
                  selected
                    ? "border-cyan/30 bg-cyan/[0.07] shadow-[inset_2px_0_0_0_#22d3ee]"
                    : "border-transparent hover:border-line/70 hover:bg-raised/40"
                }`}
              >
                <div className="flex items-center gap-2">
                  <StatusDot tone={tone} />
                  <span className="mono text-[10.5px] font-medium text-ink/90">{o.id}</span>
                  {o.isNew ? (
                    <Badge tone="violet" className="!px-1 !py-0 !text-[8px]">
                      NEW
                    </Badge>
                  ) : null}
                  {o.priority === "URGENT" ? (
                    <Badge tone="danger" className="!px-1 !py-0 !text-[8px]">
                      URGENT
                    </Badge>
                  ) : null}
                  <span className="mono ml-auto text-[11px] font-medium text-ink/80">
                    {o.etaMin}
                    <span className="text-[8.5px] text-faint"> min</span>
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between pl-3.5">
                  <span className="truncate text-[10px] text-faint">
                    {o.area} · <span className="mono">{o.vehicleId}</span>
                  </span>
                  <span
                    className={`mono text-[9px] ${
                      late ? "font-semibold text-rose" : "text-faint/80"
                    }`}
                  >
                    {late ? `SLA +${(o.etaMin - o.slaMin).toFixed(0)}m` : `SLA ${o.slaMin}m`}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* footer / optimizer */}
      <div className="border-t border-line/60 p-3">
        <button
          onClick={onRun}
          disabled={optimizer.running}
          className="btn btn-primary w-full py-2.5 text-[12.5px]"
        >
          {optimizer.running ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-900/30 border-t-slate-900" />
              Solving CVRPTW…
            </>
          ) : (
            <>
              <IconSparkles className="h-4 w-4" />
              Run AI Route Optimizer
            </>
          )}
        </button>

        <div className="mt-2 min-h-[30px]">
          {optimizer.running ? (
            <div>
              <div className="h-1 overflow-hidden rounded-full bg-raised">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan to-emerald transition-all duration-500"
                  style={{ width: `${((optimizer.step + 1) / 5) * 100}%` }}
                />
              </div>
              <p className="mono mt-1.5 truncate text-[9px] text-cyan/80">
                {OPTIMIZER_STEPS[Math.min(optimizer.step, OPTIMIZER_STEPS.length - 1)]}
              </p>
            </div>
          ) : optimizer.doneAt ? (
            <div className="flex items-center gap-1.5 text-[10px] text-emerald">
              <IconCheck className="h-3.5 w-3.5" />
              <span className="mono">Optimized in 1.24 s</span>
              <span className="text-faint">· re-solve anytime</span>
            </div>
          ) : (
            <p className="text-[9.5px] leading-snug text-faint">
              Last solve 1.24 s · 100 orders · 10 vehicles
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export const OPTIMIZER_STEPS = [
  "Snapshotting live GPS states…",
  "Building ML travel-time matrix T(i,j,t)…",
  "Solving CVRPTW · OR-Tools GLS…",
  "Validating SLA windows & capacities…",
  "Applying 24 routes to fleet…",
];
