"use client";

import { useState } from "react";
import { GANTT, type GanttStatus, type GanttStop } from "@/lib/data";
import { ChartTooltip, formatClock, useElementWidth } from "./ui";

const T0 = 10 * 60; // 10:00
const SPAN = 240; // minutes shown
const HOURS = [0, 60, 120, 180, 240];
const LABEL_W = 124;
const ROW_H = 40;

// Past recedes (tint), present is solid, future is outlined, risk is the warning fill.
const STATUS: Record<GanttStatus, { label: string; bar: string; swatch: string }> = {
  done: { label: "Completed", bar: "bg-good/15 text-good-ink ring-1 ring-inset ring-good/30", swatch: "bg-good/30" },
  active: { label: "En route", bar: "bg-accent-solid text-accent-fg", swatch: "bg-accent-solid" },
  pending: { label: "Planned", bar: "bg-surface text-mute ring-1 ring-inset ring-line-strong", swatch: "bg-surface ring-1 ring-inset ring-line-strong" },
  risk: { label: "At risk", bar: "bg-warning text-[#0b0b0b]", swatch: "bg-warning" },
};

export default function GanttChart({ clockMin, optimizedKey }: { clockMin: number; optimizedKey: number }) {
  const [trackRef, trackW] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<{ row: number; bar: GanttStop; start: number; dur: number } | null>(null);
  const now = Math.min(SPAN, Math.max(0, clockMin - T0));
  const pct = (m: number) => `${(m / SPAN) * 100}%`;

  // After an optimizer run the remaining plan tightens slightly (visual only).
  const place = (b: GanttStop) => {
    const optimized = optimizedKey > 0;
    const start = optimized ? b.start * 0.94 + (SPAN - b.start) * 0.012 : b.start;
    const dur = b.dur * (optimized ? 0.9 : 1);
    return { start, dur };
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-4">
        <span className="tnum text-[13px] text-faint">
          {formatClock(T0)}–{formatClock(T0 + SPAN)} · {GANTT.length} drivers
        </span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
          {(Object.keys(STATUS) as GanttStatus[]).map((s) => (
            <span key={s} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-[3px] ${STATUS[s].swatch}`} />
              {STATUS[s].label}
            </span>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto px-5 pb-4 pt-5">
        <div className="relative min-w-[560px]">
          {/* hour axis */}
          <div className="flex h-6" style={{ paddingLeft: LABEL_W }}>
            <div className="relative flex-1">
              {HOURS.map((m, i) => (
                <span
                  key={m}
                  className={`tnum absolute top-0 text-xs text-faint transition-opacity ${
                    i === 0 ? "" : i === HOURS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"
                  } ${trackW > 0 && Math.abs(((m - now) / SPAN) * trackW) < 40 ? "opacity-0" : ""}`}
                  style={{ left: pct(m) }}
                  aria-hidden={trackW > 0 && Math.abs(((m - now) / SPAN) * trackW) < 40}
                >
                  {formatClock(T0 + m)}
                </span>
              ))}
            </div>
          </div>

          {/* rows */}
          <div className="relative">
            {/* gridlines + now line, aligned to the track */}
            <div ref={trackRef} className="pointer-events-none absolute inset-y-0 right-0" style={{ left: LABEL_W }}>
              {HOURS.map((m) => (
                <span key={m} className="absolute inset-y-0 w-px bg-grid" style={{ left: pct(m) }} />
              ))}
              <span className="absolute inset-y-0 z-10 w-px bg-ink" style={{ left: pct(now) }} />
              <span
                className="tnum absolute -top-[22px] z-10 -translate-x-1/2 rounded bg-ink px-1.5 py-px text-[11px] font-medium text-surface"
                style={{ left: pct(now) }}
              >
                {formatClock(clockMin)}
              </span>
            </div>

            {GANTT.map((row, ri) => (
              <div key={row.driver} className="flex items-center" style={{ height: ROW_H }}>
                <div className="shrink-0 pr-3 leading-tight" style={{ width: LABEL_W }}>
                  <div className="text-[13px] font-medium text-ink">{row.driver}</div>
                  <div className="text-xs text-faint">
                    {row.vehicle} · {row.stops} stops
                  </div>
                </div>
                <div className="relative h-full flex-1">
                  {row.bars.map((b) => {
                    const { start, dur } = place(b);
                    const style = STATUS[b.status];
                    const widthPx = (dur / SPAN) * trackW;
                    const fits = widthPx >= b.label.length * 7 + 14;
                    return (
                      <span
                        key={`${b.label}-${b.start}`}
                        role="img"
                        aria-label={`${row.driver}, stop ${b.label}, ${style.label}, ${formatClock(T0 + start)} to ${formatClock(T0 + start + dur)}`}
                        onMouseEnter={() => setHover({ row: ri, bar: b, start, dur })}
                        onMouseLeave={() => setHover(null)}
                        className={`absolute inset-y-[10px] grid place-items-center rounded-[4px] text-[11px] font-medium transition-[left,width] duration-500 ${style.bar}`}
                        style={{ left: pct(start), width: `calc(${pct(dur)} - 2px)` }}
                      >
                        {fits ? b.label : null}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}

            {hover ? (
              <ChartTooltip x={LABEL_W + ((hover.start + hover.dur / 2) / SPAN) * trackW} y={hover.row * ROW_H + 10}>
                <div className="font-medium">
                  {GANTT[hover.row].driver} · {hover.bar.label}
                </div>
                <div className="tnum text-mute">
                  {STATUS[hover.bar.status].label} · {formatClock(T0 + hover.start)}–{formatClock(T0 + hover.start + hover.dur)}
                </div>
              </ChartTooltip>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
