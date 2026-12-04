"use client";

import { useState } from "react";
import {
  ACCURACY_DAYS,
  CALIBRATION,
  HEAT_TIMES,
  ORDERS,
  heatmap,
} from "@/lib/data";
import { Badge, ShapWaterfall, formatClock } from "./ui";
import { orderP90 } from "./MlPanel";
import { IconBrain, IconCheck, IconRadar, IconRoute } from "./icons";

const SELECTABLE = ["ORD-804", "ORD-809", "ORD-812", "ORD-815"];

function StatCard({
  label,
  value,
  unit,
  delta,
  tone = "ink",
  icon,
}: {
  label: string;
  value: string;
  unit?: string;
  delta: string;
  tone?: "ink" | "emerald" | "cyan" | "amber";
  icon: React.ReactNode;
}) {
  const tones = {
    ink: "text-ink",
    emerald: "text-emerald",
    cyan: "text-cyan",
    amber: "text-amber",
  } as const;
  return (
    <div className="card p-3.5">
      <div className="flex items-center gap-1.5">
        <span className="text-faint">{icon}</span>
        <span className="label">{label}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className={`mono text-[24px] font-semibold leading-none ${tones[tone]}`}>{value}</span>
        {unit ? <span className="text-[10px] text-faint">{unit}</span> : null}
      </div>
      <div className="mt-1.5 flex items-center gap-1 text-[9.5px] text-faint">
        <IconCheck className="h-3 w-3 text-emerald" />
        {delta}
      </div>
    </div>
  );
}

function AccuracyChart() {
  const W = 520;
  const H = 150;
  const padL = 30;
  const padR = 12;
  const padT = 14;
  const padB = 22;
  const min = 2.0;
  const max = 3.0;
  const x = (i: number) => padL + (i / (ACCURACY_DAYS.length - 1)) * (W - padL - padR);
  const y = (v: number) => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);
  const pts = ACCURACY_DAYS.map((d, i) => `${x(i)},${y(d.mae)}`);
  const area = `${x(0)},${y(min)} ${pts.join(" ")} ${x(ACCURACY_DAYS.length - 1)},${y(min)}`;
  const targetY = y(2.5);
  const last = ACCURACY_DAYS[ACCURACY_DAYS.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      <defs>
        <linearGradient id="accFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[2.0, 2.25, 2.5, 2.75, 3.0].map((v) => (
        <g key={v}>
          <line
            x1={padL}
            y1={y(v)}
            x2={W - padR}
            y2={y(v)}
            stroke="rgba(148,163,184,0.08)"
            strokeWidth="1"
          />
          <text x={padL - 6} y={y(v) + 3} textAnchor="end" fontSize="8" fill="#647a94" className="mono">
            {v.toFixed(2)}
          </text>
        </g>
      ))}
      <line
        x1={padL}
        y1={targetY}
        x2={W - padR}
        y2={targetY}
        stroke="#fbbf24"
        strokeWidth="1"
        strokeDasharray="4 4"
        opacity="0.65"
      />
      <text x={padL + 6} y={targetY + 12} textAnchor="start" fontSize="8" fill="#fbbf24" className="mono">
        target &lt; 2.5
      </text>
      <polygon points={area} fill="url(#accFill)" />
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke="#22d3ee"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {ACCURACY_DAYS.map((d, i) => (
        <circle key={d.day} cx={x(i)} cy={y(d.mae)} r="1.6" fill="#0b1424" stroke="#22d3ee" strokeWidth="1" />
      ))}
      <circle
        cx={x(ACCURACY_DAYS.length - 1)}
        cy={y(last.mae)}
        r="3"
        fill="#22d3ee"
        stroke="#0b1424"
        strokeWidth="1.5"
      />
      <text
        x={x(ACCURACY_DAYS.length - 1) - 6}
        y={y(last.mae) - 10}
        textAnchor="end"
        fontSize="9"
        fill="#67e8f9"
        className="mono"
        fontWeight="600"
      >
        {last.mae.toFixed(2)}
      </text>
      {[0, 4, 9, 13].map((i) => (
        <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="8" fill="#647a94" className="mono">
          {ACCURACY_DAYS[i].day}
        </text>
      ))}
    </svg>
  );
}

function CalibrationChart() {
  const W = 420;
  const H = 150;
  const padL = 26;
  const padB = 20;
  const padT = 10;
  const bw = 11;
  const gap = 4;
  const groupW = (W - padL - 12) / CALIBRATION.length;
  const y = (v: number) => padT + (1 - (v - 0.75) / 0.25) * (H - padT - padB);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      {[0.8, 0.85, 0.9, 0.95, 1.0].map((v) => (
        <g key={v}>
          <line x1={padL} y1={y(v)} x2={W - 10} y2={y(v)} stroke="rgba(148,163,184,0.08)" />
          <text x={padL - 4} y={y(v) + 3} textAnchor="end" fontSize="7.5" fill="#647a94" className="mono">
            {Math.round(v * 100)}%
          </text>
        </g>
      ))}
      <line
        x1={padL}
        y1={y(0.95)}
        x2={W - 10}
        y2={y(0.95)}
        stroke="#fbbf24"
        strokeWidth="1"
        strokeDasharray="4 4"
        opacity="0.55"
      />
      {CALIBRATION.map((c, i) => {
        const gx = padL + i * groupW + groupW / 2;
        return (
          <g key={c.bin}>
            <rect
              x={gx - bw - gap / 2}
              y={y(c.p50)}
              width={bw}
              height={y(0.75) - y(c.p50)}
              rx="2.5"
              fill="#22d3ee"
              opacity="0.75"
            />
            <rect
              x={gx + gap / 2}
              y={y(c.p90)}
              width={bw}
              height={y(0.75) - y(c.p90)}
              rx="2.5"
              fill="#34d399"
              opacity="0.8"
            />
            <text x={gx} y={H - 6} textAnchor="middle" fontSize="7.5" fill="#647a94" className="mono">
              {c.bin}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Heatmap() {
  const [timeIdx, setTimeIdx] = useState(2);
  const data = heatmap(timeIdx);
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[13px] font-semibold text-ink">Congestion heatmap</h2>
          <p className="mt-0.5 text-[10px] text-faint">H3 res-8 cells · observed speed vs free-flow</p>
        </div>
        <div className="flex rounded-lg border border-line/70 bg-card/60 p-0.5">
          {HEAT_TIMES.map((t, i) => (
            <button
              key={t}
              onClick={() => setTimeIdx(i)}
              className={`rounded-md px-2 py-1 font-mono text-[9px] transition-colors ${
                timeIdx === i ? "bg-cyan/15 text-cyan" : "text-faint hover:text-mute"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-14 gap-1.5" style={{ gridTemplateColumns: "repeat(14, minmax(0,1fr))" }}>
        {data.flatMap((row, r) =>
          row.map((v, c) => (
            <div
              key={`${r}-${c}`}
              className="hex aspect-square w-full transition-all duration-500"
              style={{
                background: `rgba(251,113,133,${(0.06 + v * 0.85).toFixed(3)})`,
                boxShadow: v > 0.75 ? `0 0 12px rgba(251,113,133,${(v * 0.5).toFixed(2)})` : "none",
              }}
              title={`H3 cell · congestion ${(v * 100).toFixed(0)}%`}
            />
          ))
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[8.5px] text-faint">
          <span>Free flow</span>
          <span
            className="h-1.5 w-20 rounded-full"
            style={{
              background: "linear-gradient(90deg, rgba(251,113,133,0.08), rgba(251,113,133,0.9))",
            }}
          />
          <span>Jammed</span>
        </div>
        <span className="mono text-[8.5px] text-faint">peak 18:00 · Corniche</span>
      </div>
    </div>
  );
}

export default function MlInsights() {
  const [orderId, setOrderId] = useState("ORD-812");
  const order = ORDERS.find((o) => o.id === orderId) ?? ORDERS[2];
  const p90 = orderP90(order);
  const p50 = p90 - 2.5;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[19px] font-semibold tracking-tight text-ink">ML Insights</h1>
          <p className="mt-0.5 text-[10.5px] text-faint">
            LightGBM ETA engine · model health, explainability and spatial drift
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="info">LightGBM 4.0</Badge>
          <Badge tone="violet">28 features</Badge>
          <Badge tone="ok">
            <IconCheck className="h-2.5 w-2.5" /> Healthy
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={<IconRadar className="h-3.5 w-3.5" />}
          label="ETA MAE"
          value="2.41"
          unit="min"
          delta="Target &lt; 2.5 · passing"
          tone="emerald"
        />
        <StatCard
          icon={<IconRoute className="h-3.5 w-3.5" />}
          label="P90 coverage"
          value="91.2"
          unit="%"
          delta="Real ETA inside band"
          tone="cyan"
        />
        <StatCard
          icon={<IconBrain className="h-3.5 w-3.5" />}
          label="Predictions today"
          value="4,812"
          delta="P50 + P90 per stop"
        />
        <StatCard
          icon={<IconRadar className="h-3.5 w-3.5" />}
          label="Feature drift PSI"
          value="0.03"
          delta="Stable · no retrain"
          tone="amber"
        />
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          {/* SHAP */}
          <div className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">SHAP explainability</h2>
                <p className="mt-0.5 text-[10px] text-faint">
                  Additive contribution to the P90 ETA · minutes
                </p>
              </div>
              <div className="flex rounded-lg border border-line/70 bg-card/60 p-0.5">
                {SELECTABLE.map((id) => (
                  <button
                    key={id}
                    onClick={() => setOrderId(id)}
                    className={`rounded-md px-2 py-1 font-mono text-[9px] transition-colors ${
                      orderId === id ? "bg-cyan/15 text-cyan" : "text-faint hover:text-mute"
                    }`}
                  >
                    {id.replace("ORD-", "#")}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <ShapWaterfall base={order.baseMin} factors={order.factors} />
              </div>
              <div className="shrink-0 rounded-xl border border-cyan/20 bg-cyan/[0.04] px-4 py-3 text-center sm:w-[132px]">
                <div className="label !text-[8px]">P90 ETA</div>
                <div className="mono mt-1 text-[26px] font-semibold leading-none text-cyan glow-cyan">
                  {p90.toFixed(1)}
                </div>
                <div className="mt-0.5 text-[9px] text-faint">minutes</div>
                <div className="mono mt-2 text-[10px] text-emerald">P50 {p50.toFixed(1)} m</div>
                <div className="mt-1 text-[8.5px] text-faint">
                  window {formatClock(725 + p50)}–{formatClock(725 + p90)}
                </div>
              </div>
            </div>
          </div>

          {/* accuracy */}
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">Model accuracy · 14 days</h2>
                <p className="mt-0.5 text-[10px] text-faint">Rolling MAE on held-out deliveries</p>
              </div>
              <Badge tone="ok">Passing</Badge>
            </div>
            <div className="mt-2">
              <AccuracyChart />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Heatmap />

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">P50 / P90 calibration</h2>
                <p className="mt-0.5 text-[10px] text-faint">Empirical coverage by ETA bin</p>
              </div>
            </div>
            <div className="mt-2">
              <CalibrationChart />
            </div>
            <div className="mt-1 flex items-center gap-3 text-[8.5px] text-faint">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-cyan/80" /> P50 coverage
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-emerald/80" /> P90 coverage
              </span>
              <span className="ml-auto flex items-center gap-1">
                <span className="h-0 w-4 border-t border-dashed border-amber" /> 95% target
              </span>
            </div>
          </div>

          <div className="card p-4">
            <h2 className="text-[13px] font-semibold text-ink">Model card</h2>
            <div className="mt-2 space-y-1.5 text-[10px]">
              {[
                ["Training data", "50,000 trips · 60 days"],
                ["Features", "28 spatio-temporal"],
                ["Spatial index", "H3 res 8 & 9"],
                ["Quantiles", "alpha 0.50 / 0.90"],
                ["Serving latency", "38 ms p95"],
                ["Retraining", "Weekly · MLflow"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <span className="text-faint">{k}</span>
                  <span className="mono text-mute">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
