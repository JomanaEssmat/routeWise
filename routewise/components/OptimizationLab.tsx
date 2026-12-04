"use client";

import { useState } from "react";
import { BENCHMARK, ROUTE_COMPARE } from "@/lib/data";
import { Badge } from "./ui";
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconBrain,
  IconCar,
  IconPlus,
  IconRefresh,
  IconRoute,
  IconSparkles,
  IconZap,
} from "./icons";

type ScenarioId = "clear" | "storm" | "surge";

interface ScenarioData {
  naive: { km: number; sla: number; late: number; mae: number; fuel: number };
  ai: { km: number; sla: number; late: number; mae: number; fuel: number };
  label: string;
  note: string;
}

const SCENARIOS: Record<ScenarioId, ScenarioData> = {
  clear: {
    naive: { km: 1842, sla: 74.1, late: 42, mae: 8.5, fuel: 3120 },
    ai: { km: 1341, sla: 96.8, late: 7, mae: 2.4, fuel: 2270 },
    label: "Clear conditions",
    note: "Baseline replay · standard weekday shift",
  },
  storm: {
    naive: { km: 1921, sla: 68.4, late: 57, mae: 9.6, fuel: 3310 },
    ai: { km: 1402, sla: 95.2, late: 9, mae: 2.7, fuel: 2380 },
    label: "Traffic storm",
    note: "Corniche jam · 18 min/km speed drop",
  },
  surge: {
    naive: { km: 2054, sla: 71.2, late: 49, mae: 8.9, fuel: 3420 },
    ai: { km: 1488, sla: 95.9, late: 8, mae: 2.5, fuel: 2490 },
    label: "+15 urgent orders",
    note: "Demand burst · 115 orders on the board",
  },
};

const nf = new Intl.NumberFormat("en-US");

function SavingsChip({
  value,
  label,
  tone = "emerald",
  icon,
}: {
  value: string;
  label: string;
  tone?: "emerald" | "cyan" | "amber" | "violet";
  icon: "down" | "up";
}) {
  const tones = {
    emerald: "border-emerald/25 bg-emerald/[0.06] text-emerald",
    cyan: "border-cyan/25 bg-cyan/[0.06] text-cyan",
    amber: "border-amber/25 bg-amber/[0.06] text-amber",
    violet: "border-violet/25 bg-violet/[0.06] text-violet",
  } as const;
  return (
    <div className={`rounded-xl border p-2.5 ${tones[tone]}`}>
      <div className="flex items-center gap-1">
        <span className="mono text-[17px] font-semibold leading-none">{value}</span>
        {icon === "down" ? (
          <IconArrowDownRight className="h-3.5 w-3.5 opacity-70" />
        ) : (
          <IconArrowUpRight className="h-3.5 w-3.5 opacity-70" />
        )}
      </div>
      <div className="mt-1 text-[9px] uppercase tracking-wider opacity-80">{label}</div>
    </div>
  );
}

function MetricRow({
  label,
  naive,
  ai,
  unit,
  format = "int",
}: {
  label: string;
  naive: number;
  ai: number;
  unit: string;
  format?: "int" | "pct" | "money";
}) {
  const max = Math.max(naive, ai);
  const fmt = (v: number) =>
    format === "pct" ? `${v.toFixed(1)}%` : format === "money" ? `${nf.format(v)} EGP` : `${nf.format(v)} ${unit}`;
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-[118px] shrink-0 text-[10px] text-mute">{label}</div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-raised">
            <div
              className="h-full rounded-full bg-slate/45 transition-all duration-700"
              style={{ width: `${(naive / max) * 100}%` }}
            />
          </div>
          <span className="mono w-[64px] shrink-0 text-right text-[9px] text-faint">{fmt(naive)}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-raised">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan to-emerald transition-all duration-700"
              style={{ width: `${(ai / max) * 100}%` }}
            />
          </div>
          <span className="mono w-[64px] shrink-0 text-right text-[9px] text-cyan">{fmt(ai)}</span>
        </div>
      </div>
    </div>
  );
}

export default function OptimizationLab() {
  const [scenario, setScenario] = useState<ScenarioId>("clear");
  const [rerun, setRerun] = useState(0);
  const data = SCENARIOS[scenario];
  const distSaved = ((data.ai.km / data.naive.km - 1) * 100).toFixed(1);
  const slaGain = (data.ai.sla - data.naive.sla).toFixed(1);
  const lateCut = Math.round((1 - data.ai.late / data.naive.late) * 100);
  const maeCut = Math.round((1 - data.ai.mae / data.naive.mae) * 100);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[19px] font-semibold tracking-tight text-ink">Optimization Lab</h1>
          <p className="mt-0.5 text-[10.5px] text-faint">
            Naive nearest-neighbour vs RouteWise AI · 100 orders · 10 vehicles · live shift replay
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="violet">CVRPTW · OR-Tools</Badge>
          <Badge tone="info">GLS + Tabu</Badge>
          <button
            onClick={() => setRerun((r) => r + 1)}
            className="btn btn-ghost px-2.5 py-1.5 !text-[10.5px]"
          >
            <IconRefresh className="h-3.5 w-3.5" /> Re-run benchmark
          </button>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_356px]">
        {/* scoreboard */}
        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">Shift scoreboard</h2>
                <p className="mt-0.5 text-[10px] text-faint">{data.note}</p>
              </div>
              <div className="flex items-center gap-3 text-[9px] text-faint">
                <span className="flex items-center gap-1.5">
                  <span className="h-[7px] w-3 rounded-sm bg-slate/45" /> Naive
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-[7px] w-3 rounded-sm bg-cyan" /> RouteWise AI
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {/* naive */}
              <div className="rounded-xl border border-line/70 bg-card/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="label !text-[9px] text-faint">Naive baseline</span>
                  <Badge tone="neutral" className="!text-[8px]">
                    Nearest neighbour
                  </Badge>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="mono text-[26px] font-semibold text-mute">
                    {nf.format(data.naive.km)}
                  </span>
                  <span className="text-[10px] text-faint">km total</span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[9.5px]">
                  <span className="text-faint">SLA</span>
                  <span className="mono text-right text-mute">{data.naive.sla.toFixed(1)}%</span>
                  <span className="text-faint">Late orders</span>
                  <span className="mono text-right text-mute">{data.naive.late}</span>
                  <span className="text-faint">ETA MAE</span>
                  <span className="mono text-right text-mute">{data.naive.mae.toFixed(1)} min</span>
                  <span className="text-faint">Fuel</span>
                  <span className="mono text-right text-mute">{nf.format(data.naive.fuel)} EGP</span>
                </div>
              </div>

              {/* ai */}
              <div className="rounded-xl border border-cyan/25 bg-cyan/[0.04] p-3.5 shadow-[0_0_40px_-18px_rgba(34,211,238,0.5)]">
                <div className="flex items-center justify-between">
                  <span className="label !text-[9px] text-cyan/80">RouteWise AI</span>
                  <Badge tone="info" className="!text-[8px]">
                    Predict-then-optimize
                  </Badge>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="mono text-[26px] font-semibold text-cyan glow-cyan">
                    {nf.format(data.ai.km)}
                  </span>
                  <span className="text-[10px] text-faint">km total</span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[9.5px]">
                  <span className="text-faint">SLA</span>
                  <span className="mono text-right text-emerald">{data.ai.sla.toFixed(1)}%</span>
                  <span className="text-faint">Late orders</span>
                  <span className="mono text-right text-emerald">{data.ai.late}</span>
                  <span className="text-faint">ETA MAE</span>
                  <span className="mono text-right text-emerald">{data.ai.mae.toFixed(1)} min</span>
                  <span className="text-faint">Fuel</span>
                  <span className="mono text-right text-emerald">{nf.format(data.ai.fuel)} EGP</span>
                </div>
              </div>
            </div>

            {/* savings chips */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <SavingsChip value={`${distSaved}%`} label="Distance" tone="emerald" icon="down" />
              <SavingsChip value={`+${slaGain} pts`} label="On-time SLA" tone="cyan" icon="up" />
              <SavingsChip value={`−${lateCut}%`} label="Late deliveries" tone="violet" icon="down" />
              <SavingsChip value={`−${maeCut}%`} label="ETA error" tone="amber" icon="down" />
            </div>

            {/* metric bars */}
            <div className="mt-4 border-t border-line/60 pt-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="label !text-[9px]">Metric comparison</span>
                <span className="mono text-[8.5px] text-faint">lower is better except SLA</span>
              </div>
              <div className="space-y-2.5" key={rerun}>
                <MetricRow label="Total fleet distance" naive={data.naive.km} ai={data.ai.km} unit="km" />
                <MetricRow label="On-time SLA" naive={data.naive.sla} ai={data.ai.sla} unit="%" format="pct" />
                <MetricRow label="Late deliveries" naive={data.naive.late} ai={data.ai.late} unit="" />
                <MetricRow label="ETA error (MAE)" naive={data.naive.mae} ai={data.ai.mae} unit="min" format="pct" />
                <MetricRow label="Fuel cost" naive={data.naive.fuel} ai={data.ai.fuel} unit="EGP" format="money" />
              </div>
            </div>
          </div>

          {/* route-level */}
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">Route-level savings</h2>
                <p className="mt-0.5 text-[10px] text-faint">Optimized sequence vs baseline, per corridor</p>
              </div>
              <Badge tone="ok">All 6 corridors improved</Badge>
            </div>
            <div className="mt-3 space-y-2">
              {ROUTE_COMPARE.map((r) => {
                const saved = Math.round((1 - r.aiKm / r.naiveKm) * 100);
                const ratio = r.aiKm / r.naiveKm;
                return (
                  <div key={r.route} className="flex items-center gap-3">
                    <span className="w-[118px] shrink-0 truncate text-[10.5px] text-mute">{r.route}</span>
                    <div className="relative h-[10px] flex-1 overflow-hidden rounded-full bg-raised">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-slate/30"
                        style={{ width: "100%" }}
                      />
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan/80 to-emerald/80 transition-all duration-700"
                        style={{ width: `${ratio * 100}%` }}
                      />
                    </div>
                    <span className="mono w-[104px] shrink-0 text-right text-[9px] text-faint">
                      {r.naiveKm} → <span className="text-cyan">{r.aiKm}</span> km
                    </span>
                    <span className="mono w-[38px] shrink-0 text-right text-[9.5px] font-semibold text-emerald">
                      −{saved}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* right column */}
        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center gap-2">
              <IconSparkles className="h-4 w-4 text-violet" />
              <h2 className="text-[13px] font-semibold text-ink">Scenario Lab</h2>
            </div>
            <p className="mt-1 text-[10px] leading-snug text-faint">
              Replay the shift under stress. The solver absorbs each scenario in under 2 seconds.
            </p>

            <div className="mt-3 space-y-1.5">
              {(
                [
                  { id: "clear" as const, label: "Clear conditions", desc: "Standard weekday · 100 orders", icon: IconRoute },
                  { id: "storm" as const, label: "Traffic storm", desc: "Corniche jam · speed −35%", icon: IconCar },
                  { id: "surge" as const, label: "+15 urgent orders", desc: "Demand burst · 115 orders", icon: IconPlus },
                ]
              ).map((s) => {
                const active = scenario === s.id;
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    onClick={() => setScenario(s.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-all ${
                      active
                        ? "border-violet/40 bg-violet/[0.07] shadow-[0_0_30px_-14px_rgba(167,139,250,0.7)]"
                        : "border-line/70 bg-card/40 hover:border-violet/25 hover:bg-card/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${active ? "text-violet" : "text-faint"}`} />
                      <span className={`text-[11.5px] font-medium ${active ? "text-ink" : "text-mute"}`}>
                        {s.label}
                      </span>
                      {active ? (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
                      ) : null}
                    </div>
                    <p className="mt-1 pl-6 text-[9.5px] text-faint">{s.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-line/60 pt-3">
              <div className="label !text-[8.5px]">Solve telemetry</div>
              <div className="mt-2 space-y-1.5 text-[10px]">
                {[
                  ["Solve time", "1.24 s"],
                  ["Matrix build", "100 × 100"],
                  ["Constraints", "1,842"],
                  ["Search", "GLS + Tabu"],
                  ["Re-route p95", "182 ms"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between">
                    <span className="text-faint">{k}</span>
                    <span className="mono text-mute">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card p-4">
            <h2 className="text-[13px] font-semibold text-ink">How the AI wins</h2>
            <div className="mt-3 space-y-3">
              {[
                {
                  n: "01",
                  icon: IconBrain,
                  title: "Predict",
                  desc: "LightGBM quantile models produce P50/P90 travel times T(i,j,t) per corridor and hour.",
                  stat: "MAE 2.4 min",
                },
                {
                  n: "02",
                  icon: IconRoute,
                  title: "Optimize",
                  desc: "OR-Tools CVRPTW with Guided Local Search sequences every stop under capacity & SLA windows.",
                  stat: "1,341 km",
                },
                {
                  n: "03",
                  icon: IconZap,
                  title: "React",
                  desc: "ALNS cheapest-insertion absorbs urgent orders or closures without a full re-solve.",
                  stat: "< 500 ms",
                },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.n} className="flex gap-3">
                    <span className="mono text-[10px] font-semibold text-cyan/60">{s.n}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5 text-cyan" />
                        <span className="text-[11.5px] font-semibold text-ink">{s.title}</span>
                        <span className="mono ml-auto rounded-md bg-raised px-1.5 py-0.5 text-[8.5px] text-cyan">
                          {s.stat}
                        </span>
                      </div>
                      <p className="mt-1 text-[9.5px] leading-snug text-faint">{s.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
