"use client";

import { useEffect, useState } from "react";
import { ROUTE_COMPARE } from "@/lib/data";
import { Card, CardHeader, PageHeader, Segmented, SimulatedBadge, StatTile } from "./ui";
import { IconBrain, IconRefresh, IconRoute, IconZap } from "./icons";

type ScenarioId = "clear" | "storm" | "surge";

interface Metrics {
  km: number;
  sla: number;
  late: number;
  mae: number;
  fuel: number;
}

const SCENARIOS: Record<ScenarioId, { label: string; note: string; naive: Metrics; ai: Metrics }> = {
  clear: {
    label: "Normal day",
    note: "Standard weekday shift · 100 orders",
    naive: { km: 1842, sla: 74.1, late: 42, mae: 8.5, fuel: 3120 },
    ai: { km: 1341, sla: 96.8, late: 7, mae: 2.4, fuel: 2270 },
  },
  storm: {
    label: "Heavy traffic",
    note: "Corniche jam · travel speed down 35%",
    naive: { km: 1921, sla: 68.4, late: 57, mae: 9.6, fuel: 3310 },
    ai: { km: 1402, sla: 95.2, late: 9, mae: 2.7, fuel: 2380 },
  },
  surge: {
    label: "Demand spike",
    note: "15 extra urgent orders · 115 on the board",
    naive: { km: 2054, sla: 71.2, late: 49, mae: 8.9, fuel: 3420 },
    ai: { km: 1488, sla: 95.9, late: 8, mae: 2.5, fuel: 2490 },
  },
};

const nf = new Intl.NumberFormat("en-US");

const METRICS: { key: keyof Metrics; label: string; format: (v: number) => string }[] = [
  { key: "km", label: "Total distance", format: (v) => `${nf.format(v)} km` },
  { key: "sla", label: "On-time rate", format: (v) => `${v.toFixed(1)}%` },
  { key: "late", label: "Late deliveries", format: (v) => nf.format(v) },
  { key: "mae", label: "ETA error (MAE)", format: (v) => `${v.toFixed(1)} min` },
  { key: "fuel", label: "Fuel cost", format: (v) => `${nf.format(v)} EGP` },
];

/** Bar that grows from the baseline on mount and animates between values. */
function GrowBar({ pct, className }: { pct: number; className: string }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setW(pct));
    return () => cancelAnimationFrame(id);
  }, [pct]);
  return <div className={`h-full rounded-r-[4px] transition-[width] duration-700 ease-out ${className}`} style={{ width: `${w}%` }} />;
}

function ComparisonChart({ naive, ai }: { naive: Metrics; ai: Metrics }) {
  return (
    <div className="space-y-5 px-5 py-5">
      {METRICS.map((m) => {
        const max = Math.max(naive[m.key], ai[m.key]);
        return (
          <div key={m.key} className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-x-4 sm:grid-cols-[150px_minmax(0,1fr)]">
            <span className="text-[13px] font-medium text-ink">{m.label}</span>
            <div className="space-y-[2px]">
              {[
                { v: naive[m.key], cls: "bg-axis", text: "text-mute", who: "Baseline" },
                { v: ai[m.key], cls: "bg-series-1", text: "font-medium text-ink", who: "RouteWise" },
              ].map((b) => (
                <div key={b.who} className="flex items-center gap-3" title={`${b.who}: ${m.format(b.v)}`}>
                  <div className="h-3 flex-1">
                    <GrowBar pct={(b.v / max) * 100} className={b.cls} />
                  </div>
                  <span className={`tnum w-[84px] shrink-0 text-right text-[13px] ${b.text}`}>{m.format(b.v)}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const STEPS = [
  {
    icon: IconBrain,
    title: "Predict",
    desc: "LightGBM quantile models estimate P50 and P90 travel times for every pair of stops at each hour.",
    stat: "MAE 2.4 min",
  },
  {
    icon: IconRoute,
    title: "Optimize",
    desc: "OR-Tools solves the vehicle routing problem with capacities and delivery time windows.",
    stat: "1,341 km",
  },
  {
    icon: IconZap,
    title: "React",
    desc: "Cheapest-insertion repairs absorb urgent orders and road closures without a full re-solve.",
    stat: "< 500 ms",
  },
];

export default function OptimizationLab() {
  const [scenario, setScenario] = useState<ScenarioId>("clear");
  const [rerun, setRerun] = useState(0);
  const { naive, ai, note } = SCENARIOS[scenario];

  const pctChange = (a: number, b: number) => Math.abs(Math.round((1 - a / b) * 1000) / 10);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Optimization Lab"
        description="Nearest-neighbour baseline vs RouteWise (predict, then optimize) · 100 orders · 10 vehicles"
        actions={
          <button type="button" onClick={() => setRerun((r) => r + 1)} className="btn btn-secondary">
            <IconRefresh className="h-4 w-4" /> Re-run benchmark
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-[13px] font-medium text-mute">Scenario</span>
        <Segmented
          label="Scenario"
          value={scenario}
          onChange={setScenario}
          options={(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => ({ value: id, label: SCENARIOS[id].label }))}
        />
        <span className="text-[13px] text-faint">{note}</span>
        <span className="sm:ml-auto">
          <SimulatedBadge />
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Total distance"
          value={nf.format(ai.km)}
          unit="km"
          delta={{ text: `${pctChange(ai.km, naive.km)}%`, direction: "down", good: true }}
          caption={`vs ${nf.format(naive.km)} km`}
        />
        <StatTile
          label="On-time rate"
          value={`${ai.sla.toFixed(1)}%`}
          delta={{ text: `${(ai.sla - naive.sla).toFixed(1)} pts`, direction: "up", good: true }}
          caption={`vs ${naive.sla.toFixed(1)}%`}
        />
        <StatTile
          label="Late deliveries"
          value={ai.late}
          delta={{ text: `${pctChange(ai.late, naive.late)}%`, direction: "down", good: true }}
          caption={`vs ${naive.late}`}
        />
        <StatTile
          label="ETA error (MAE)"
          value={ai.mae.toFixed(1)}
          unit="min"
          delta={{ text: `${pctChange(ai.mae, naive.mae)}%`, direction: "down", good: true }}
          caption={`vs ${naive.mae.toFixed(1)} min`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader
            title="Baseline vs RouteWise"
            description="Lower is better, except on-time rate"
            actions={
              <div className="flex items-center gap-4 text-xs text-faint">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-axis" /> Baseline
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-series-1" /> RouteWise
                </span>
              </div>
            }
          />
          <ComparisonChart key={rerun} naive={naive} ai={ai} />
        </Card>

        <Card>
          <CardHeader title="How it works" />
          <ol className="space-y-5 px-5 py-5">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-subtle text-mute">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">
                        {i + 1}. {s.title}
                      </span>
                      <span className="tnum rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-mute">{s.stat}</span>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-mute">{s.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>

      <Card>
        <CardHeader title="Savings by corridor" description="Optimized route length compared with the baseline route" />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-xs font-medium text-faint">
                <th scope="col" className="px-5 py-2.5 font-medium">Corridor</th>
                <th scope="col" className="hidden w-[38%] px-3 py-2.5 font-medium md:table-cell">
                  <span className="sr-only">Route length chart</span>
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Baseline</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">RouteWise</th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ROUTE_COMPARE.map((r) => (
                <tr key={r.route} className="hover:bg-subtle/60">
                  <th scope="row" className="px-5 py-3 text-left font-medium text-ink">
                    {r.route}
                  </th>
                  <td className="hidden px-3 py-3 md:table-cell">
                    <div className="h-2 rounded-full bg-subtle" key={rerun}>
                      <GrowBar pct={(r.aiKm / r.naiveKm) * 100} className="rounded-full bg-series-1" />
                    </div>
                  </td>
                  <td className="tnum px-3 py-3 text-right text-mute">{r.naiveKm} km</td>
                  <td className="tnum px-3 py-3 text-right text-ink">{r.aiKm} km</td>
                  <td className="tnum px-5 py-3 text-right font-medium text-good-ink">−{pctChange(r.aiKm, r.naiveKm).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
