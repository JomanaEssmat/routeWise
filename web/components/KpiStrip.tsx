"use client";

import type { KpiState } from "@/lib/simulation";
import { StatTile } from "./ui";

const BASELINE_KM = 1842;

export default function KpiStrip({ kpi }: { kpi: KpiState }) {
  const down = kpi.breakdownId ? 1 : 0;
  const idle = kpi.totalFleet - kpi.activeFleet - down;
  const optimizedKm = Math.round(BASELINE_KM * (1 - kpi.distanceSaved / 100));

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <StatTile
        label="Vehicles on the road"
        value={kpi.activeFleet}
        unit={`of ${kpi.totalFleet}`}
        caption={
          <span className="tnum">
            {idle} idle{down ? <span className="font-medium text-critical-ink"> · {down} broken down</span> : null}
          </span>
        }
      />
      <StatTile
        label="Distance saved"
        value={`${kpi.distanceSaved.toFixed(1)}%`}
        caption={<span className="tnum">{optimizedKm.toLocaleString("en-US")} km instead of {BASELINE_KM.toLocaleString("en-US")}</span>}
      />
      <StatTile
        label="On-time deliveries"
        value={`${kpi.sla.toFixed(1)}%`}
        delta={{ text: "19 pts", direction: "up", good: true }}
        caption="vs 74.1% before"
      />
      <StatTile label="Re-route time" value={kpi.latency} unit="ms" caption="Target under 500 ms" />
    </div>
  );
}
