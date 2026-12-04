"use client";

import type { ReactNode } from "react";
import type { ShapFactor } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Primitives                                                           */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  className = "",
  bodyClassName = "",
}: {
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`card ${className}`}>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export function SectionTitle({
  title,
  subtitle,
  right,
  className = "",
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold tracking-wide text-ink">{title}</h2>
        {subtitle ? (
          <p className="mt-0.5 text-[10.5px] leading-tight text-faint">{subtitle}</p>
        ) : null}
      </div>
      {right}
    </div>
  );
}

type Tone = "ok" | "warn" | "danger" | "info" | "neutral" | "violet";

const toneClasses: Record<Tone, string> = {
  ok: "bg-emerald/10 text-emerald border-emerald/25",
  warn: "bg-amber/10 text-amber border-amber/25",
  danger: "bg-rose/10 text-rose border-rose/25",
  info: "bg-cyan/10 text-cyan border-cyan/25",
  neutral: "bg-slate/10 text-mute border-line",
  violet: "bg-violet/10 text-violet border-violet/25",
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusDot({ tone, className = "" }: { tone: Tone; className?: string }) {
  const colors: Record<Tone, string> = {
    ok: "bg-emerald",
    warn: "bg-amber",
    danger: "bg-rose",
    info: "bg-cyan",
    neutral: "bg-faint",
    violet: "bg-violet",
  };
  return (
    <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${colors[tone]} ${className}`} />
  );
}

/* ------------------------------------------------------------------ */
/* Data viz primitives                                                  */
/* ------------------------------------------------------------------ */

export function Sparkline({
  data,
  color = "#22d3ee",
  width = 96,
  height = 26,
  fill = true,
}: {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  fill?: boolean;
}) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - 3 - ((v - min) / span) * (height - 6);
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `0,${height} ${line} ${width},${height}`;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden
    >
      {fill ? (
        <polygon points={area} fill={color} opacity="0.12" />
      ) : null}
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2" fill={color} />
    </svg>
  );
}

export function Gauge({
  value,
  size = 46,
  stroke = 4,
  color = "#34d399",
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (value / 100) * c;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(148,163,184,0.14)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${filled} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* SHAP waterfall                                                       */
/* ------------------------------------------------------------------ */

interface Row {
  key: string;
  label: string;
  value: number;
  start: number;
  width: number;
  kind: "base" | "add" | "sub" | "final";
}

export function ShapWaterfall({
  base,
  factors,
  compact = false,
}: {
  base: number;
  factors: ShapFactor[];
  compact?: boolean;
}) {
  const rows: Row[] = [{ key: "base", label: "Base route", value: base, start: 0, width: base, kind: "base" }];
  let cum = base;
  factors.forEach((f) => {
    if (f.kind === "add") {
      rows.push({ key: f.label, label: f.label, value: f.minutes, start: cum, width: f.minutes, kind: "add" });
      cum += f.minutes;
    } else {
      cum -= f.minutes;
      rows.push({ key: f.label, label: f.label, value: f.minutes, start: cum, width: f.minutes, kind: "sub" });
    }
  });
  rows.push({ key: "final", label: "P90 ETA", value: cum, start: 0, width: cum, kind: "final" });
  const max = Math.max(...rows.map((r) => r.start + r.width)) * 1.12;

  const fill: Record<Row["kind"], string> = {
    base: "rgba(148,163,184,0.28)",
    add: "rgba(251,113,133,0.75)",
    sub: "rgba(52,211,153,0.75)",
    final: "#22d3ee",
  };

  return (
    <div className="space-y-[7px]">
      {rows.map((r) => (
        <div key={r.key} className={`flex items-center gap-2.5 ${compact ? "" : ""}`}>
          <div className="w-[104px] shrink-0 truncate text-[10.5px] text-mute">{r.label}</div>
          <div className="relative h-[14px] flex-1 rounded-sm bg-slate/5">
            <div
              className="absolute inset-y-0 rounded-[3px] transition-all duration-500"
              style={{
                left: `${(r.start / max) * 100}%`,
                width: `${(r.width / max) * 100}%`,
                background: fill[r.kind],
                boxShadow:
                  r.kind === "final"
                    ? "0 0 14px rgba(34,211,238,0.45)"
                    : r.kind === "add"
                      ? "0 0 10px rgba(251,113,133,0.18)"
                      : "0 0 10px rgba(52,211,153,0.18)",
              }}
            />
          </div>
          <div
            className={`mono w-[46px] shrink-0 text-right text-[10.5px] ${
              r.kind === "final"
                ? "font-semibold text-cyan"
                : r.kind === "add"
                  ? "text-rose"
                  : r.kind === "sub"
                    ? "text-emerald"
                    : "text-mute"
            }`}
          >
            {r.kind === "add" ? `+${r.value.toFixed(1)}` : r.kind === "sub" ? `−${r.value.toFixed(1)}` : r.value.toFixed(1)}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                   */
/* ------------------------------------------------------------------ */

export function formatClock(minutes: number): string {
  const m = Math.floor(minutes) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function formatDelta(v: number, suffix = "%"): string {
  return `${v > 0 ? "+" : ""}${v.toFixed(1)}${suffix}`;
}
