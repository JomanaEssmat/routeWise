"use client";

import { GANTT, type GanttStatus } from "@/lib/data";
import { formatClock } from "./ui";

const T0 = 10 * 60;
const SPAN = 240;

const BAR_STYLE: Record<GanttStatus, { fill: string; opacity: number; text: string }> = {
  done: { fill: "#34d399", opacity: 0.34, text: "#d1fae5" },
  active: { fill: "#22d3ee", opacity: 0.95, text: "#041018" },
  pending: { fill: "#647a94", opacity: 0.24, text: "#cbd5e1" },
  risk: { fill: "#fbbf24", opacity: 0.85, text: "#1a1206" },
};

export default function GanttChart({
  clockMin,
  optimizedKey,
}: {
  clockMin: number;
  optimizedKey: number;
}) {
  const W = 760;
  const H = 172;
  const labelW = 96;
  const chartX = labelW;
  const chartW = W - labelW - 10;
  const top = 26;
  const rowH = 23;
  const now = Math.min(SPAN, Math.max(0, clockMin - T0));

  return (
    <div className="card flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-line/60 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="label !text-[10px] text-mute">Shift Gantt</span>
          <span className="mono text-[9px] text-faint">10:00 – 14:00 · 6 drivers</span>
        </div>
        <div className="flex items-center gap-3">
          {(
            [
              ["done", "Done"],
              ["active", "En route"],
              ["pending", "Planned"],
              ["risk", "At risk"],
            ] as [GanttStatus, string][]
          ).map(([s, label]) => (
            <span key={s} className="flex items-center gap-1.5 text-[9px] text-faint">
              <span
                className="h-2 w-2 rounded-[2px]"
                style={{ background: BAR_STYLE[s].fill, opacity: BAR_STYLE[s].opacity + 0.15 }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 px-2 pb-1 pt-1">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
          {/* time axis */}
          {[0, 60, 120, 180, 240].map((m) => {
            const x = chartX + (m / SPAN) * chartW;
            return (
              <g key={m}>
                <line x1={x} y1={top - 6} x2={x} y2={H - 6} stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                <text x={x} y={12} textAnchor="middle" className="mono" fontSize="8.5" fill="#647a94">
                  {formatClock(T0 + m)}
                </text>
              </g>
            );
          })}

          {/* now line */}
          <line
            x1={chartX + (now / SPAN) * chartW}
            y1={top - 4}
            x2={chartX + (now / SPAN) * chartW}
            y2={H - 8}
            stroke="#22d3ee"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.7"
          />
          <text
            x={chartX + (now / SPAN) * chartW + 3}
            y={top - 7}
            fontSize="7.5"
            fill="#22d3ee"
            className="mono"
          >
            SIM {formatClock(clockMin)}
          </text>

          {/* rows */}
          {GANTT.map((row, i) => {
            const y = top + 4 + i * rowH;
            return (
              <g key={row.driver}>
                <text x={0} y={y + 8} fontSize="9" fill="#cbd5e1" fontWeight="500">
                  {row.driver}
                </text>
                <text x={0} y={y + 17} fontSize="7" fill="#647a94" className="mono">
                  {row.vehicle} · {row.stops} stops
                </text>

                {row.bars.map((b, bi) => {
                  const compress = optimizedKey > 0 ? 0.94 : 1;
                  const start = b.start * compress + (optimizedKey > 0 ? (240 - b.start) * 0.012 : 0);
                  const dur = b.dur * (optimizedKey > 0 ? 0.9 : 1);
                  const x = chartX + (start / SPAN) * chartW;
                  const w = Math.max(6, (dur / SPAN) * chartW);
                  const style = BAR_STYLE[b.status];
                  return (
                    <g key={bi}>
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={14}
                        rx={3.5}
                        fill={style.fill}
                        opacity={style.opacity}
                        style={{ transition: "x .5s ease, width .5s ease" }}
                      />
                      {w > 34 ? (
                        <text
                          x={x + w / 2}
                          y={y + 9.5}
                          textAnchor="middle"
                          fontSize="7"
                          fill={style.text}
                          className="mono"
                          opacity={0.9}
                        >
                          {b.label}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
