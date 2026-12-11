"use client";

import type { Order, OrderStatus } from "@/lib/types";
import { Badge, Segmented, StatusDot, type Tone } from "./ui";

export type QueueFilter = "ALL" | "RISK" | "URGENT" | "NEW";

const STATUS: Record<OrderStatus, { tone: Tone; label: string }> = {
  ON_TIME: { tone: "good", label: "On time" },
  AT_RISK: { tone: "warning", label: "At risk" },
  URGENT: { tone: "critical", label: "Urgent" },
  REROUTED: { tone: "accent", label: "Rerouted" },
};

export default function OrderQueue({
  orders,
  selectedId,
  onSelect,
  filter,
  onFilter,
}: {
  orders: Order[];
  selectedId: string;
  onSelect: (id: string) => void;
  filter: QueueFilter;
  onFilter: (f: QueueFilter) => void;
}) {
  const counts: Record<QueueFilter, number> = {
    ALL: orders.length,
    RISK: orders.filter((o) => o.status === "AT_RISK").length,
    URGENT: orders.filter((o) => o.priority === "URGENT").length,
    NEW: orders.filter((o) => o.isNew).length,
  };

  const filtered = orders.filter((o) => {
    if (filter === "RISK") return o.status === "AT_RISK";
    if (filter === "URGENT") return o.priority === "URGENT";
    if (filter === "NEW") return o.isNew;
    return true;
  });

  const option = (value: QueueFilter, label: string) => ({
    value,
    label: (
      <>
        {label} <span className="tnum ml-0.5 text-faint">{counts[value]}</span>
      </>
    ),
  });

  return (
    <section className="card flex h-full min-h-0 flex-col overflow-hidden">
      <div className="border-b border-line px-4 pb-3 pt-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold text-ink">Orders</h2>
          <span className="tnum text-[13px] text-faint">{orders.length} active</span>
        </div>
        <div className="mt-3">
          <Segmented
            size="sm"
            label="Filter orders"
            value={filter}
            onChange={onFilter}
            options={[option("ALL", "All"), option("RISK", "At risk"), option("URGENT", "Urgent"), option("NEW", "New")]}
          />
        </div>
      </div>

      <ul className="max-h-[440px] min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2 lg:max-h-none">
        {filtered.length === 0 ? (
          <li className="grid h-28 place-items-center text-[13px] text-faint">No orders in this view</li>
        ) : (
          filtered.map((o) => {
            const selected = o.id === selectedId;
            const status = STATUS[o.status];
            const lateBy = o.etaMin - o.slaMin;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => onSelect(o.id)}
                  aria-pressed={selected}
                  className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors ${
                    selected ? "bg-accent/[0.07] ring-1 ring-inset ring-accent/30" : "hover:bg-subtle"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <StatusDot tone={status.tone} label={status.label} />
                    <span className="font-mono text-[13px] font-medium text-ink">{o.id}</span>
                    {o.priority === "URGENT" ? <Badge tone="critical">Urgent</Badge> : null}
                    {o.isNew ? <Badge tone="accent">New</Badge> : null}
                    <span className="tnum ml-auto text-[13px] font-medium text-ink">{o.etaMin} min</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 pl-4 text-[13px]">
                    <span className="truncate text-mute">
                      {o.area} · {o.vehicleId}
                    </span>
                    {lateBy > 0 ? (
                      <span className="tnum shrink-0 font-medium text-critical-ink">{lateBy} min late</span>
                    ) : o.status === "AT_RISK" || o.status === "REROUTED" ? (
                      <span className={`shrink-0 font-medium ${o.status === "AT_RISK" ? "text-warning-ink" : "text-accent"}`}>
                        {status.label}
                      </span>
                    ) : (
                      <span className="tnum shrink-0 text-faint">SLA {o.slaMin} min</span>
                    )}
                  </div>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}

export const OPTIMIZER_STEPS = [
  "Snapshotting vehicle positions",
  "Building the travel-time matrix from ETA predictions",
  "Solving the routing problem (OR-Tools, guided local search)",
  "Checking time windows and capacities",
  "Applying 24 routes to the fleet",
];
