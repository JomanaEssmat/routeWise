"use client";

import { DRIVER_STOPS, FLEET_STATUS } from "@/lib/data";
import { Badge, Card, CardHeader, PageHeader, StatusDot, type Tone } from "./ui";
import { IconAlert, IconBell, IconCheck, IconPackage, IconPhone, IconPin, IconTruck, IconZap } from "./icons";

/* ------------------------------------------------------------------ */
/* Device frame: the bezel is always dark; the screen follows the theme */
/* ------------------------------------------------------------------ */

function Phone({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="mx-auto w-[300px] rounded-[44px] bg-[#0b0c0e] p-2 shadow-pop ring-1 ring-black/10" role="img" aria-label={label}>
      <div className="relative overflow-hidden rounded-[36px] bg-bg">
        <div className="absolute left-1/2 top-2 z-10 h-[22px] w-[90px] -translate-x-1/2 rounded-full bg-[#0b0c0e]" />
        <div className="flex items-center justify-between px-6 pb-1 pt-3 text-[11px] font-semibold text-ink">
          <span className="tnum">12:04</span>
          <span className="flex items-center gap-1 text-faint">
            5G
            <span className="ml-1 h-2.5 w-5 rounded-[3px] border border-faint p-[1px]">
              <span className="block h-full w-3/4 rounded-[1px] bg-ink" />
            </span>
          </span>
        </div>
        <div className="px-4 pb-4 pt-3">{children}</div>
      </div>
    </div>
  );
}

function DriverApp() {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/10 text-sm font-semibold text-accent">AH</span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-sm font-semibold text-ink">Ahmed Hassan</div>
          <div className="text-xs text-faint">V-01 · Shift A · 6 stops</div>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-full border border-line text-mute">
          <IconBell className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl bg-accent/10 px-3 py-2 text-xs text-ink">
        <IconZap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
        <span>
          Route updated: <span className="font-semibold">ORD-812</span> added, +3 min
        </span>
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-faint">Next stop</span>
          <span className="tnum text-xs text-faint">1 of 6</span>
        </div>
        <div className="mt-1 text-base font-semibold text-ink">Sporting · S-117</div>
        <div className="mt-1 flex items-center gap-1 text-xs text-mute">
          <IconPin className="h-3.5 w-3.5 shrink-0" /> 12 Gameat El Dowal St
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-[28px] font-semibold leading-none text-ink">12</span>
              <span className="text-sm text-faint">min</span>
            </div>
            <div className="mt-1 text-xs text-faint">Window 12:05–12:25</div>
          </div>
          <div className="tnum text-right text-xs text-mute">
            <div>P50 12.0 min</div>
            <div>P90 14.5 min</div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <span className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-accent-solid text-xs font-medium text-accent-fg">
          <IconCheck className="h-4 w-4" /> Arrived
        </span>
        <span className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl border border-line bg-surface text-xs font-medium text-ink">
          <IconPackage className="h-4 w-4" /> Delivered
        </span>
        <span className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl border border-line bg-surface text-xs font-medium text-ink">
          <IconAlert className="h-4 w-4" /> Issue
        </span>
      </div>

      <div className="mt-4 text-xs font-medium text-faint">Up next</div>
      <ul className="mt-1.5 divide-y divide-line rounded-xl border border-line bg-surface">
        {DRIVER_STOPS.slice(1).map((s) => (
          <li key={s.id} className="flex items-center justify-between px-3 py-2 text-xs">
            <span className="text-ink">{s.area}</span>
            <span className="tnum text-faint">{s.window}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-around border-t border-line pt-2.5">
        {[
          { icon: IconTruck, label: "Route", active: true },
          { icon: IconPin, label: "Map", active: false },
          { icon: IconBell, label: "Alerts", active: false },
          { icon: IconPhone, label: "Support", active: false },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <span key={t.label} className={`flex flex-col items-center gap-0.5 ${t.active ? "text-accent" : "text-faint"}`}>
              <Icon className="h-4 w-4" />
              <span className="text-[10px] font-medium">{t.label}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

const ROUTE_D = "M35 125 C70 118 78 92 108 88 S160 70 176 48 S225 30 238 22";

function CustomerApp() {
  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm font-semibold text-ink">Track your order</div>
          <div className="mt-0.5 text-xs text-faint">ORD-812 · Cleopatra</div>
        </div>
        <Badge tone="good">Arriving</Badge>
      </div>

      <div className="relative mt-3 h-[150px] overflow-hidden rounded-2xl border border-line bg-subtle">
        <svg viewBox="0 0 260 150" className="h-full w-full" aria-hidden>
          <g className="stroke-line-strong" strokeWidth="1" fill="none">
            <path d="M0 35 H260 M0 78 H260 M0 118 H260 M45 0 V150 M110 0 V150 M180 0 V150 M235 0 V150 M0 12 L260 60 M0 140 L260 95" />
          </g>
          <g className="stroke-line" strokeWidth="5" fill="none">
            <path d="M0 78 H260 M110 0 V150" />
          </g>
          <path d={ROUTE_D} fill="none" className="stroke-series-1" strokeWidth="3" strokeLinecap="round" />
          <circle cx="35" cy="125" r="5" className="fill-ink stroke-surface" strokeWidth="2" />
          <circle cx="238" cy="22" r="6" className="fill-series-1 stroke-surface" strokeWidth="2" />
          <circle r="5" className="fill-surface stroke-series-1" strokeWidth="2.5">
            <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE_D} />
          </circle>
        </svg>
        <span className="tnum absolute bottom-2 right-2 rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink">
          ETA 12:25–12:28
        </span>
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent/10 text-xs font-semibold text-accent">AH</span>
          <div className="min-w-0 leading-tight">
            <div className="text-sm font-medium text-ink">Ahmed · V-01</div>
            <div className="text-xs text-faint">Your driver</div>
          </div>
          <span className="ml-auto grid h-9 w-9 place-items-center rounded-full border border-line text-mute">
            <IconPhone className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
          <div>
            <div className="text-xs text-faint">Arriving in</div>
            <div className="mt-0.5 text-xl font-semibold text-ink">21 min</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-faint">Window</div>
            <div className="tnum mt-0.5 text-sm font-medium text-ink">12:25–12:28</div>
          </div>
        </div>
        <ol className="mt-3 grid grid-cols-4 gap-1">
          {["Picked up", "On the way", "Arriving", "Delivered"].map((s, i) => (
            <li key={s}>
              <div className={`h-1 rounded-full ${i < 2 ? "bg-series-1" : i === 2 ? "bg-series-1/40" : "bg-line"}`} />
              <div className={`mt-1 text-center text-[10px] ${i < 3 ? "text-mute" : "text-faint"}`}>{s}</div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Operations lists                                                     */
/* ------------------------------------------------------------------ */

const WATCHLIST = [
  { id: "ORD-809", area: "Stanley Bridge", note: "ETA 26 min · SLA 22 min", tone: "critical" as Tone, label: "Late" },
  { id: "ORD-826", area: "Kafr Abdo", note: "ETA 27 min · SLA 26 min", tone: "warning" as Tone, label: "At risk" },
  { id: "ORD-812", area: "Cleopatra", note: "Re-routed · recovering", tone: "accent" as Tone, label: "Rerouted" },
];

export default function FieldOps() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Field Ops"
        description="What drivers and customers see, and the live state of the fleet"
        actions={
          <>
            <Badge>Driver app · PWA</Badge>
            <Badge tone="good">24 drivers online</Badge>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)]">
        <Card className="flex flex-col overflow-hidden">
          <CardHeader title="Driver app" description="Next stop, live ETA and one-tap status updates" />
          <div className="flex-1 bg-subtle/50 px-5 py-6">
            <Phone label="Driver app preview">
              <DriverApp />
            </Phone>
          </div>
        </Card>

        <Card className="flex flex-col overflow-hidden">
          <CardHeader title="Customer tracking" description="Public link, no login · expires 30 min after delivery" />
          <div className="flex-1 bg-subtle/50 px-5 py-6">
            <Phone label="Customer tracking page preview">
              <CustomerApp />
            </Phone>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0 2xl:col-span-1 2xl:block 2xl:space-y-4">
          <Card>
            <CardHeader
              title="Fleet status"
              description={`${FLEET_STATUS.length} of 24 drivers shown`}
              actions={<button type="button" className="text-[13px] font-medium text-accent hover:underline">View all</button>}
            />
            <ul className="divide-y divide-line">
              {FLEET_STATUS.map((v) => (
                <li key={v.id} className="flex items-center gap-3 px-5 py-2.5 text-[13px]">
                  <StatusDot tone={v.tone === "ok" ? "good" : "warning"} label={v.tone === "ok" ? "On schedule" : "Needs attention"} />
                  <span className="w-12 font-mono font-medium text-ink">{v.id}</span>
                  <span className="w-20 truncate text-mute">{v.driver}</span>
                  <span className={`ml-auto truncate ${v.tone === "ok" ? "text-faint" : "font-medium text-warning-ink"}`}>{v.state}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Orders needing attention" />
            <ul className="divide-y divide-line">
              {WATCHLIST.map((o) => (
                <li key={o.id} className="flex items-center gap-3 px-5 py-3 text-[13px]">
                  <span className="font-mono font-medium text-ink">{o.id}</span>
                  <span className="hidden truncate text-mute sm:inline">{o.area}</span>
                  <span className="tnum ml-auto hidden text-faint md:inline">{o.note}</span>
                  <Badge tone={o.tone}>{o.label}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
