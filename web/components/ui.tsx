"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ShapFactor } from "@/lib/types";
import { IconArrowDown, IconArrowUp, IconChevronDown, IconInfo } from "./icons";

/** Content-box width of an element, kept current with ResizeObserver (charts draw at real pixel size). */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/* ------------------------------------------------------------------ */
/* Layout primitives                                                    */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1 text-sm text-mute">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  children,
  className = "",
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div";
}) {
  return <Tag className={`card ${className}`}>{children}</Tag>;
}

export function CardHeader({
  title,
  description,
  actions,
  className = "",
  border = true,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  border?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between gap-3 px-5 py-4 ${border ? "border-b border-line" : ""} ${className}`}
    >
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        {description ? <p className="mt-0.5 text-[13px] text-faint">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Badges & status                                                      */
/* ------------------------------------------------------------------ */

export type Tone = "neutral" | "accent" | "good" | "warning" | "critical";

const badgeTone: Record<Tone, string> = {
  neutral: "bg-subtle text-mute ring-line",
  accent: "bg-accent/10 text-accent ring-accent/25",
  good: "bg-good/10 text-good-ink ring-good/25",
  warning: "bg-warning/15 text-warning-ink ring-warning/35",
  critical: "bg-critical/10 text-critical-ink ring-critical/25",
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
  title,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeTone[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const dotTone: Record<Tone, string> = {
  neutral: "bg-faint",
  accent: "bg-series-1",
  good: "bg-good",
  warning: "bg-warning",
  critical: "bg-critical",
};

/** A colored dot never carries meaning alone: pass `label` for screen readers and tooltips. */
export function StatusDot({ tone, label, className = "" }: { tone: Tone; label?: string; className?: string }) {
  return (
    <span
      className={`inline-block h-2 w-2 shrink-0 rounded-full ${dotTone[tone]} ${className}`}
      title={label}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

/** Marks figures that come from the mock simulation rather than a measured run. */
export function SimulatedBadge() {
  return (
    <Badge
      tone="neutral"
      title="These figures are simulated in the browser. Measured values replace them once the ML and optimizer services ship."
    >
      <IconInfo className="h-3 w-3" />
      Simulated
    </Badge>
  );
}

/* ------------------------------------------------------------------ */
/* Controls                                                             */
/* ------------------------------------------------------------------ */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-subtle p-0.5 ring-1 ring-inset ring-line">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`whitespace-nowrap rounded-md font-medium transition-colors ${
              size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-[13px]"
            } ${active ? "bg-surface text-ink shadow-card ring-1 ring-line" : "text-mute hover:text-ink"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Menu: a button that opens a short list of actions                    */
/* ------------------------------------------------------------------ */

export interface MenuItem {
  key: string;
  icon?: (p: { className?: string }) => ReactNode;
  title: string;
  description?: string;
  onSelect: () => void;
}

export function Menu({
  label,
  items,
  disabled = false,
  align = "right",
  children,
}: {
  label: string;
  items: MenuItem[];
  disabled?: boolean;
  align?: "left" | "right";
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="btn btn-secondary"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
      >
        {children}
        <IconChevronDown className={`h-4 w-4 text-faint transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={label}
          className={`absolute top-full z-[1100] mt-2 w-[300px] rounded-xl border border-line bg-surface p-1.5 shadow-pop ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-subtle focus-visible:bg-subtle"
              >
                {Icon ? (
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md bg-subtle text-mute">
                    <Icon className="h-4 w-4" />
                  </span>
                ) : null}
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-ink">{item.title}</span>
                  {item.description ? <span className="block text-xs text-faint">{item.description}</span> : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Figures                                                              */
/* ------------------------------------------------------------------ */

export interface Delta {
  text: string;
  direction: "up" | "down";
  /** whether this direction is an improvement */
  good: boolean;
}

export function DeltaText({ delta }: { delta: Delta }) {
  const Icon = delta.direction === "up" ? IconArrowUp : IconArrowDown;
  return (
    <span className={`inline-flex items-center gap-0.5 font-medium ${delta.good ? "text-good-ink" : "text-critical-ink"}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {delta.text}
    </span>
  );
}

/** Stat tile: label · value · optional delta and caption. */
export function StatTile({
  label,
  value,
  unit,
  delta,
  caption,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: Delta;
  caption?: ReactNode;
}) {
  return (
    <div className="card flex min-w-0 flex-col p-5">
      <div className="text-[13px] font-medium text-mute">{label}</div>
      <div className="mt-2 flex min-w-0 items-baseline gap-1">
        <span className="text-[28px] font-semibold leading-none tracking-tight text-ink">{value}</span>
        {unit ? <span className="text-sm font-medium text-faint">{unit}</span> : null}
      </div>
      {delta || caption ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-faint">
          {delta ? <DeltaText delta={delta} /> : null}
          {caption}
        </div>
      ) : null}
    </div>
  );
}

/** Floating label for chart hover; position is relative to the nearest positioned parent. */
export function ChartTooltip({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink shadow-pop"
      style={{ left: x, top: y - 8 }}
    >
      {children}
    </div>
  );
}

export function KeyValueList({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-4 py-2.5 text-[13px]">
          <dt className="text-mute">{k}</dt>
          <dd className="tnum text-right font-medium text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/* SHAP waterfall (diverging: red raises the ETA, blue lowers it)       */
/* ------------------------------------------------------------------ */

interface Row {
  key: string;
  label: string;
  detail?: string;
  value: number;
  start: number;
  width: number;
  kind: "base" | "add" | "sub" | "final";
}

const shapFill: Record<Row["kind"], string> = {
  base: "bg-axis",
  add: "bg-diverge-up",
  sub: "bg-diverge-down",
  final: "bg-mute",
};

export function ShapWaterfall({ base, factors, legend = true }: { base: number; factors: ShapFactor[]; legend?: boolean }) {
  const rows: Row[] = [{ key: "base", label: "Baseline route", value: base, start: 0, width: base, kind: "base" }];
  let cum = base;
  for (const f of factors) {
    if (f.kind === "add") {
      rows.push({ key: f.label, label: f.label, detail: f.detail, value: f.minutes, start: cum, width: f.minutes, kind: "add" });
      cum += f.minutes;
    } else {
      cum -= f.minutes;
      rows.push({ key: f.label, label: f.label, detail: f.detail, value: f.minutes, start: cum, width: f.minutes, kind: "sub" });
    }
  }
  rows.push({ key: "final", label: "P90 ETA", value: cum, start: 0, width: cum, kind: "final" });
  const max = Math.max(...rows.map((r) => r.start + r.width)) * 1.05;

  return (
    <div>
      <ul className="space-y-1.5">
        {rows.map((r) => (
          <li
            key={r.key}
            className="flex items-center gap-3"
            title={r.detail ? `${r.label}: ${r.detail}` : undefined}
          >
            <span className={`w-[118px] shrink-0 truncate text-[13px] ${r.kind === "final" ? "font-medium text-ink" : "text-mute"}`}>
              {r.label}
            </span>
            <span className="relative h-5 flex-1">
              <span
                className={`absolute inset-y-[3px] rounded-[4px] transition-all duration-500 ${shapFill[r.kind]}`}
                style={{ left: `${(r.start / max) * 100}%`, width: `${Math.max((r.width / max) * 100, 0.8)}%` }}
              />
            </span>
            <span className={`tnum w-12 shrink-0 text-right text-[13px] ${r.kind === "final" ? "font-semibold text-ink" : "text-ink"}`}>
              {r.kind === "add" ? `+${r.value.toFixed(1)}` : r.kind === "sub" ? `−${r.value.toFixed(1)}` : r.value.toFixed(1)}
            </span>
          </li>
        ))}
      </ul>
      {legend ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-faint">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-diverge-up" /> Adds time
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-diverge-down" /> Saves time
          </span>
          <span className="ml-auto">minutes</span>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Formatting                                                           */
/* ------------------------------------------------------------------ */

export function formatClock(minutes: number): string {
  const m = Math.floor(minutes) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
