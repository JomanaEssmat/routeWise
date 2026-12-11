"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { ACCURACY_DAYS, CALIBRATION, HEAT_TIMES, ORDERS, heatmap } from "@/lib/data";
import {
  Badge,
  Card,
  CardHeader,
  ChartTooltip,
  PageHeader,
  Segmented,
  ShapWaterfall,
  SimulatedBadge,
  StatTile,
  formatClock,
  useElementWidth,
} from "./ui";
import { orderP90 } from "./MlPanel";
import { IconCheck } from "./icons";

const SELECTABLE = ["ORD-804", "ORD-809", "ORD-812", "ORD-815"];
const pct = (v: number) => `${Math.round(v * 100)}%`;

/* ------------------------------------------------------------------ */
/* Prediction error over time: single series, crosshair + tooltip       */
/* ------------------------------------------------------------------ */

function AccuracyChart() {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const n = ACCURACY_DAYS.length;
  const H = 220;
  const pad = { l: 40, r: 44, t: 16, b: 30 };
  const W = Math.max(width, 320);
  const [min, max] = [2.0, 3.0];
  const x = (i: number) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const pts = ACCURACY_DAYS.map((d, i) => `${x(i).toFixed(1)},${y(d.mae).toFixed(1)}`).join(" ");
  const area = `${x(0)},${y(min)} ${pts} ${x(n - 1)},${y(min)}`;
  const last = ACCURACY_DAYS[n - 1];
  const dayLabel = (i: number) => (i === n - 1 ? "Today" : `${n - 1 - i}d ago`);

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? n - 1) - 1));
    if (e.key === "ArrowRight") setHover((h) => Math.min(n - 1, (h ?? n - 1) + 1));
  };

  return (
    <div ref={ref} className="relative px-5 pb-4 pt-2">
      {width > 0 ? (
        <svg
          width={W}
          height={H}
          className="block overflow-visible outline-none"
          role="img"
          aria-label={`Mean absolute error over 14 days, from ${ACCURACY_DAYS[0].mae} to ${last.mae} minutes. Target is under 2.5 minutes.`}
          tabIndex={0}
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
          onFocus={() => setHover(n - 1)}
          onBlur={() => setHover(null)}
          onKeyDown={onKey}
        >
          {[2.0, 2.25, 2.5, 2.75, 3.0].map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="stroke-grid" strokeWidth="1" />
              <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" className="fill-faint text-xs tabular-nums">
                {v.toFixed(2)}
              </text>
            </g>
          ))}
          <line x1={pad.l} x2={W - pad.r} y1={y(2.5)} y2={y(2.5)} className="stroke-mute" strokeWidth="1" strokeDasharray="4 4" />
          <text x={W - pad.r - 4} y={y(2.5) - 6} textAnchor="end" className="fill-mute text-xs">
            Target 2.5 min
          </text>

          <polygon points={area} className="fill-series-1" opacity="0.1" />
          <polyline points={pts} fill="none" className="stroke-series-1" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

          {[0, 4, 9, n - 1].map((i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 8}
              textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
              className="fill-faint text-xs"
            >
              {dayLabel(i)}
            </text>
          ))}

          {hover !== null ? (
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} className="stroke-line-strong" strokeWidth="1" />
          ) : null}
          <circle
            cx={x(hover ?? n - 1)}
            cy={y(ACCURACY_DAYS[hover ?? n - 1].mae)}
            r="4"
            className="fill-series-1 stroke-surface"
            strokeWidth="2"
          />
          <text x={x(n - 1) + 8} y={y(last.mae) + 4} className="fill-ink text-xs font-medium tabular-nums">
            {last.mae.toFixed(2)}
          </text>
        </svg>
      ) : (
        <div style={{ height: H }} />
      )}
      {hover !== null ? (
        <ChartTooltip x={x(hover) + 20} y={y(ACCURACY_DAYS[hover].mae) + 8}>
          <div className="text-mute">{dayLabel(hover)}</div>
          <div className="tnum font-medium">MAE {ACCURACY_DAYS[hover].mae.toFixed(2)} min</div>
        </ChartTooltip>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Interval calibration: grouped columns vs nominal 50% / 90%           */
/* ------------------------------------------------------------------ */

/** Column with a 4px rounded data end and a square baseline. */
function columnPath(x: number, top: number, w: number, base: number) {
  const r = Math.min(4, w / 2, base - top);
  return `M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${base}Z`;
}

function CalibrationChart() {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = 220;
  const pad = { l: 40, r: 8, t: 12, b: 30 };
  const W = Math.max(width, 300);
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
  const groupW = (W - pad.l - pad.r) / CALIBRATION.length;
  const bw = Math.min(16, (groupW - 10) / 2);
  const gx = (i: number) => pad.l + i * groupW + groupW / 2;

  return (
    <div ref={ref} className="relative px-5 pb-2 pt-2">
      {width > 0 ? (
        <svg width={W} height={H} className="block" role="img" aria-label="Observed coverage of the P50 and P90 predictions per predicted-ETA bin">
          {[0, 0.25, 0.75, 1].map((v) => (
            <line key={v} x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className={v === 0 ? "stroke-axis" : "stroke-grid"} strokeWidth="1" />
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <text key={v} x={pad.l - 8} y={y(v) + 4} textAnchor="end" className="fill-faint text-xs tabular-nums">
              {pct(v)}
            </text>
          ))}

          {CALIBRATION.map((c, i) => (
            <g key={c.bin} opacity={hover === null || hover === i ? 1 : 0.45}>
              <path d={columnPath(gx(i) - bw - 1, y(c.p50), bw, y(0))} className="fill-series-1" />
              <path d={columnPath(gx(i) + 1, y(c.p90), bw, y(0))} className="fill-series-2" />
              <text x={gx(i)} y={H - 8} textAnchor="middle" className="fill-faint text-xs">
                {c.bin}
              </text>
              <rect
                x={gx(i) - groupW / 2}
                y={pad.t}
                width={groupW}
                height={H - pad.t - pad.b}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          ))}

          {[0.5, 0.9].map((v) => (
            <line key={v} x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="pointer-events-none stroke-mute" strokeWidth="1" strokeDasharray="4 4" />
          ))}
        </svg>
      ) : (
        <div style={{ height: H }} />
      )}
      {hover !== null ? (
        <ChartTooltip x={gx(hover) + 20} y={y(CALIBRATION[hover].p90) + 8}>
          <div className="text-mute">Predicted ETA {CALIBRATION[hover].bin} min</div>
          <div className="tnum">
            P50 coverage <span className="font-medium">{pct(CALIBRATION[hover].p50)}</span> · P90 coverage{" "}
            <span className="font-medium">{pct(CALIBRATION[hover].p90)}</span>
          </div>
        </ChartTooltip>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Congestion heatmap: one sequential hue, light to dark                */
/* ------------------------------------------------------------------ */

const HEAT_COLS = 14;

function Heatmap() {
  const [timeIdx, setTimeIdx] = useState(2);
  const [hover, setHover] = useState<{ r: number; c: number; v: number } | null>(null);
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const data = heatmap(timeIdx);
  const cell = width / HEAT_COLS;
  const heat = (v: number) => `color-mix(in oklab, var(--series-2) ${Math.round(Math.min(1, v) * 100)}%, var(--subtle))`;

  return (
    <Card>
      <CardHeader
        title="Congestion by area"
        description="Observed speed vs free flow, per H3 cell"
        actions={
          <Segmented
            size="sm"
            label="Time of day"
            value={String(timeIdx)}
            onChange={(v) => setTimeIdx(Number(v))}
            options={HEAT_TIMES.map((t, i) => ({ value: String(i), label: t }))}
          />
        }
      />
      <div className="px-5 py-4">
        <div className="relative">
          <div
            ref={ref}
            className="grid gap-[2px]"
            style={{ gridTemplateColumns: `repeat(${HEAT_COLS}, minmax(0, 1fr))` }}
            role="img"
            aria-label={`Congestion heatmap at ${HEAT_TIMES[timeIdx]}`}
            onMouseLeave={() => setHover(null)}
          >
            {data.flatMap((row, r) =>
              row.map((v, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`aspect-square rounded-[3px] transition-colors duration-500 ${
                    hover?.r === r && hover?.c === c ? "ring-2 ring-ink" : ""
                  }`}
                  style={{ background: heat(v) }}
                  onMouseEnter={() => setHover({ r, c, v })}
                />
              )),
            )}
          </div>
          {hover && cell > 0 ? (
            <ChartTooltip x={(hover.c + 0.5) * cell} y={hover.r * cell}>
              <div className="text-mute">
                Cell {hover.r + 1}-{hover.c + 1} · {HEAT_TIMES[timeIdx]}
              </div>
              <div className="tnum font-medium">Congestion {pct(Math.min(1, hover.v))}</div>
            </ChartTooltip>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-faint">
          <span className="flex items-center gap-2">
            Free flow
            <span className="h-2 w-24 rounded-full" style={{ background: `linear-gradient(90deg, ${heat(0.05)}, ${heat(1)})` }} />
            Jammed
          </span>
          <span className="ml-auto">
            <SimulatedBadge />
          </span>
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */

export default function MlInsights() {
  const [tab, setTab] = useState<"accuracy" | "explain">("accuracy");
  const [orderId, setOrderId] = useState("ORD-812");
  const order = ORDERS.find((o) => o.id === orderId) ?? ORDERS[2];
  const p90 = orderP90(order);
  const p50 = p90 - 2.5;
  const dispatchMin = 12 * 60 + 5;

  return (
    <div className="space-y-6">
      <PageHeader
        title="ML Insights"
        description="ETA model health, explanations and congestion patterns"
        actions={
          <>
            <Badge>LightGBM · 28 features</Badge>
            <Badge tone="good">
              <IconCheck className="h-3 w-3" /> Healthy
            </Badge>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="ETA error (MAE)" value="2.41" unit="min" caption="Target under 2.5 min" />
        <StatTile label="P90 coverage" value="91.2%" caption="Arrivals before the P90 · nominal 90%" />
        <StatTile label="Predictions today" value="4,812" caption="P50 and P90 for every stop" />
        <StatTile label="Feature drift (PSI)" value="0.03" caption="Stable · retrain above 0.10" />
      </div>

      <Segmented
        label="Section"
        value={tab}
        onChange={setTab}
        options={[
          { value: "accuracy", label: "Accuracy" },
          { value: "explain", label: "Explanations" },
        ]}
      />

      {tab === "accuracy" ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader
              title="Prediction error, last 14 days"
              description="Mean absolute error on held-out deliveries, in minutes"
              actions={<SimulatedBadge />}
            />
            <AccuracyChart />
          </Card>

          <Card>
            <CardHeader
              title="Interval calibration"
              description="Share of deliveries that arrived before each predicted quantile"
              actions={<SimulatedBadge />}
            />
            <CalibrationChart />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 pb-4 text-xs text-faint">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-series-1" /> P50 coverage
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-series-2" /> P90 coverage
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 border-t border-dashed border-mute" /> Nominal 50% / 90%
              </span>
              <span className="w-full sm:ml-auto sm:w-auto">Predicted ETA bin, minutes</span>
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader
              title="Why the model predicted this ETA"
              description="SHAP contribution of each factor to the P90 arrival time"
              actions={
                <Segmented
                  size="sm"
                  label="Order"
                  value={orderId}
                  onChange={setOrderId}
                  options={SELECTABLE.map((id) => ({ value: id, label: id.replace("ORD-", "#") }))}
                />
              }
            />
            <div className="grid gap-6 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_170px] sm:items-center">
              <ShapWaterfall base={order.baseMin} factors={order.factors} />
              <dl className="rounded-lg bg-subtle p-4">
                <dt className="text-xs text-faint">P90 arrival</dt>
                <dd className="mt-1 flex items-baseline gap-1">
                  <span className="text-[28px] font-semibold leading-none tracking-tight text-ink">{p90.toFixed(1)}</span>
                  <span className="text-sm font-medium text-faint">min</span>
                </dd>
                <dt className="mt-4 text-xs text-faint">P50 (median)</dt>
                <dd className="tnum text-sm font-medium text-ink">{p50.toFixed(1)} min</dd>
                <dt className="mt-3 text-xs text-faint">Arrival window</dt>
                <dd className="tnum text-sm font-medium text-ink">
                  {formatClock(dispatchMin + p50)}–{formatClock(dispatchMin + p90)}
                </dd>
              </dl>
            </div>
          </Card>

          <Heatmap />
        </div>
      )}
    </div>
  );
}
