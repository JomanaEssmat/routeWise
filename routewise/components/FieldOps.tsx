"use client";

import { DRIVER_STOPS, FLEET_STATUS } from "@/lib/data";
import { Badge, StatusDot } from "./ui";
import {
  IconBell,
  IconCheck,
  IconPackage,
  IconPhone,
  IconPin,
  IconTruck,
  IconZap,
} from "./icons";

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-[296px] rounded-[40px] border border-line/80 bg-[#040a12] p-[7px] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95)]">
      <div className="relative overflow-hidden rounded-[33px] bg-[#0a1322]">
        {/* notch */}
        <div className="absolute left-1/2 top-1.5 z-10 h-[18px] w-[86px] -translate-x-1/2 rounded-full bg-[#040a12]" />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pb-1 pt-2.5">
      <span className="mono text-[9px] font-semibold text-ink">12:04</span>
      <div className="flex items-center gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan/70" />
        <span className="h-1.5 w-1.5 rounded-full bg-cyan/50" />
        <span className="mono text-[8px] text-faint">5G</span>
        <span className="ml-1 h-2 w-4 rounded-[2px] border border-faint/60 p-[1px]">
          <span className="block h-full w-3/4 rounded-[1px] bg-emerald" />
        </span>
      </div>
    </div>
  );
}

function DriverApp() {
  return (
    <div className="pb-3">
      <StatusBar />
      <div className="px-4 pt-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cyan/30 to-sky/10 text-[11px] font-bold text-cyan">
            AH
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-semibold text-ink">Ahmed Hassan</div>
            <div className="mono text-[8.5px] text-faint">V-01 · Shift A · 6 stops</div>
          </div>
          <button className="relative grid h-8 w-8 place-items-center rounded-full border border-line/70 text-mute">
            <IconBell className="h-3.5 w-3.5" />
            <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-rose" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-cyan/25 bg-cyan/[0.07] px-2.5 py-2">
          <IconZap className="h-3.5 w-3.5 shrink-0 text-cyan" />
          <p className="text-[9px] leading-snug text-cyan/90">
            Route updated · <span className="font-semibold">ORD-812</span> inserted · +3 min
          </p>
        </div>

        <div className="mt-3 rounded-2xl border border-line/70 bg-card/70 p-3">
          <div className="flex items-center justify-between">
            <span className="label !text-[8px] text-cyan/80">Next stop</span>
            <Badge tone="info" className="!px-1.5 !py-0 !text-[7.5px]">
              1 of 6
            </Badge>
          </div>
          <div className="mt-1.5 text-[14px] font-semibold text-ink">Sporting · S-117</div>
          <div className="mt-0.5 flex items-center gap-1 text-[9px] text-faint">
            <IconPin className="h-3 w-3" /> 12 Gameat El Dowal St · window 12:05 – 12:25
          </div>
          <div className="mt-2.5 flex items-end justify-between">
            <div>
              <div className="mono text-[26px] font-semibold leading-none text-cyan glow-cyan">12</div>
              <div className="text-[8.5px] text-faint">minutes away</div>
            </div>
            <div className="text-right">
              <div className="mono text-[10px] text-emerald">P50 12.0</div>
              <div className="mono text-[8.5px] text-faint">P90 14.5 min</div>
            </div>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-raised">
            <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-cyan to-emerald" />
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          <button className="btn btn-primary h-[46px] !rounded-xl !text-[10.5px]">
            <IconCheck className="h-4 w-4" /> Arrived
          </button>
          <button className="btn h-[46px] !rounded-xl border border-emerald/30 bg-emerald/[0.08] !text-[10.5px] text-emerald">
            <IconPackage className="h-4 w-4" /> Delivered
          </button>
          <button className="btn h-[46px] !rounded-xl border border-rose/25 bg-rose/[0.06] !text-[10.5px] text-rose">
            <IconZap className="h-4 w-4" /> Issue
          </button>
        </div>

        <div className="mt-3">
          <div className="label !text-[8px]">Up next</div>
          <div className="mt-1.5 space-y-1">
            {DRIVER_STOPS.slice(1).map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-2 rounded-lg border border-line/50 bg-card/40 px-2.5 py-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-faint" />
                <span className="text-[9.5px] text-mute">{s.area}</span>
                <span className="mono ml-auto text-[8.5px] text-faint">{s.window}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-line/50 px-2 pt-2">
          {[
            { icon: IconTruck, label: "Route", active: true },
            { icon: IconPin, label: "Map", active: false },
            { icon: IconBell, label: "Alerts", active: false },
            { icon: IconPhone, label: "Help", active: false },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <span
                key={t.label}
                className={`flex flex-col items-center gap-0.5 ${t.active ? "text-cyan" : "text-faint"}`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="text-[6.5px] font-medium">{t.label}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CustomerApp() {
  return (
    <div className="pb-3">
      <StatusBar />
      <div className="px-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-ink">Track your order</div>
            <div className="mono mt-0.5 text-[8.5px] text-faint">ORD-812 · Cleopatra</div>
          </div>
          <Badge tone="ok" className="!px-1.5 !py-0.5 !text-[7.5px]">
            Arriving
          </Badge>
        </div>

        {/* mini map */}
        <div className="relative mt-3 h-[150px] overflow-hidden rounded-2xl border border-line/60 bg-[#08101d]">
          <svg viewBox="0 0 260 150" className="h-full w-full">
            <defs>
              <linearGradient id="routeGlow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
            {/* streets */}
            <g stroke="rgba(148,163,184,0.12)" strokeWidth="1">
              <path d="M0 35 H260 M0 78 H260 M0 118 H260" />
              <path d="M45 0 V150 M110 0 V150 M180 0 V150 M235 0 V150" />
              <path d="M0 12 L260 60 M0 140 L260 95" />
            </g>
            <g stroke="rgba(148,163,184,0.07)" strokeWidth="4">
              <path d="M0 78 H260 M110 0 V150" />
            </g>
            {/* route */}
            <path
              d="M35 125 C70 118 78 92 108 88 S160 70 176 48 S225 30 238 22"
              fill="none"
              stroke="url(#routeGlow)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="35" cy="125" r="4" fill="#34d399" stroke="#04121a" strokeWidth="2" />
            <circle cx="238" cy="22" r="5" fill="#22d3ee" stroke="#04121a" strokeWidth="2" />
            <circle r="5" fill="#ffffff" stroke="#22d3ee" strokeWidth="2">
              <animateMotion
                dur="7s"
                repeatCount="indefinite"
                path="M35 125 C70 118 78 92 108 88 S160 70 176 48 S225 30 238 22"
              />
            </circle>
          </svg>
          <div className="absolute left-2 top-2 rounded-md border border-line/60 bg-base/80 px-1.5 py-0.5 backdrop-blur">
            <span className="mono text-[7.5px] text-faint">LIVE · 10 Hz</span>
          </div>
          <div className="absolute bottom-2 right-2 rounded-md border border-cyan/25 bg-base/80 px-1.5 py-0.5 backdrop-blur">
            <span className="mono text-[7.5px] text-cyan">ETA 12:25 – 12:28</span>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-line/70 bg-card/70 p-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-cyan/30 to-sky/10 text-[10px] font-bold text-cyan">
              AH
            </span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold text-ink">Ahmed · V-01</div>
              <div className="mono text-[8px] text-faint">4.9 ★ · 1,240 deliveries</div>
            </div>
            <button className="ml-auto grid h-7 w-7 place-items-center rounded-full border border-cyan/25 bg-cyan/10 text-cyan">
              <IconPhone className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-2.5 flex items-end justify-between border-t border-line/50 pt-2">
            <div>
              <div className="label !text-[7.5px]">Arriving in</div>
              <div className="mono mt-0.5 text-[20px] font-semibold leading-none text-ink">21 min</div>
            </div>
            <div className="text-right">
              <div className="label !text-[7.5px]">ETA window</div>
              <div className="mono mt-0.5 text-[10px] text-emerald">12:25 – 12:28</div>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1">
            {["Picked up", "On the way", "Arriving", "Delivered"].map((s, i) => (
              <div key={s} className="flex-1">
                <div className={`h-[3px] rounded-full ${i < 2 ? "bg-cyan" : i === 2 ? "bg-cyan/40" : "bg-line"}`} />
                <div className={`mt-1 text-center text-[6.5px] ${i < 3 ? "text-mute" : "text-faint"}`}>{s}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-center gap-1.5 border-t border-line/50 pt-2 text-[7px] text-faint">
          <span className="h-1 w-1 rounded-full bg-emerald" />
          Powered by RouteWise · live ETA by LightGBM
        </div>
      </div>
    </div>
  );
}

const EVENTS = [
  { time: "12:01", text: "ORD-806 flagged at risk · SLA 24 min", tone: "warn" as const },
  { time: "11:58", text: "Traffic jam cleared at Sidi Gaber", tone: "ok" as const },
  { time: "11:52", text: "V-03 re-routed · 182 ms · Assafra bypass", tone: "info" as const },
  { time: "11:48", text: "Urgent order ORD-812 inserted", tone: "danger" as const },
];

export default function FieldOps() {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[19px] font-semibold tracking-tight text-ink">Field Ops</h1>
          <p className="mt-0.5 text-[10.5px] text-faint">
            Driver companion PWA · customer live tracking · shift communication
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="info">PWA · offline-ready</Badge>
          <Badge tone="ok">24 drivers online</Badge>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[300px_300px_minmax(0,1fr)] 2xl:grid-cols-[320px_320px_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="card p-3">
            <div className="mb-2 flex items-center justify-between px-1 pt-0.5">
              <div className="flex items-center gap-1.5">
                <IconTruck className="h-3.5 w-3.5 text-cyan" />
                <span className="label !text-[9px]">Driver companion</span>
              </div>
              <Badge tone="info" className="!text-[7.5px]">
                PWA
              </Badge>
            </div>
            <Phone>
              <DriverApp />
            </Phone>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-ink">Driver performance</h2>
              <Badge tone="ok" className="!text-[7.5px]">
                Shift A
              </Badge>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                ["On-time", "98.2%"],
                ["Rating", "4.9 ★"],
                ["Stops", "6 / 6"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-line/50 bg-card/40 px-2 py-1.5">
                  <div className="label !text-[7px]">{k}</div>
                  <div className="mono mt-0.5 text-[12px] font-medium text-ink">{v}</div>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-[9px] text-faint">
                <span>Shift completion</span>
                <span className="mono">58%</span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-raised">
                <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-cyan to-emerald" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="card p-3">
            <div className="mb-2 flex items-center justify-between px-1 pt-0.5">
              <div className="flex items-center gap-1.5">
                <IconPin className="h-3.5 w-3.5 text-emerald" />
                <span className="label !text-[9px]">Customer tracking</span>
              </div>
              <Badge tone="ok" className="!text-[7.5px]">
                Public link
              </Badge>
            </div>
            <Phone>
              <CustomerApp />
            </Phone>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-ink">Customer promise</h2>
              <Badge tone="info" className="!text-[7.5px]">
                SLA 96.8%
              </Badge>
            </div>
            <div className="mt-2.5 space-y-1.5 text-[9.5px]">
              {[
                ["ETA window", "12:25 – 12:28"],
                ["P90 ETA", "19.0 min"],
                ["Live updates", "3 sent"],
                ["Proof of delivery", "OTP + photo"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <span className="text-faint">{k}</span>
                  <span className="mono text-mute">{v}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 border-t border-line/50 pt-2 text-[8.5px] leading-snug text-faint">
              Tracking link expires 30 minutes after delivery. No login required.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">Fleet status</h2>
                <p className="mt-0.5 text-[10px] text-faint">Live driver states · 6 of 24 shown</p>
              </div>
              <button className="text-[9.5px] font-medium text-cyan hover:text-sky">View all</button>
            </div>
            <div className="mt-2.5 space-y-1">
              {FLEET_STATUS.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center gap-2.5 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-line/60 hover:bg-card/50"
                >
                  <StatusDot tone={v.tone === "ok" ? "ok" : "warn"} />
                  <span className="mono w-[34px] text-[10px] text-ink/90">{v.id}</span>
                  <span className="w-[72px] truncate text-[10px] text-mute">{v.driver}</span>
                  <span className="ml-auto truncate text-[9.5px] text-faint">{v.state}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-ink">Shift log</h2>
                <p className="mt-0.5 text-[10px] text-faint">Automated dispatcher events</p>
              </div>
              <Badge tone="neutral" className="!text-[7.5px]">
                Live
              </Badge>
            </div>
            <div className="mt-3 space-y-2.5">
              {EVENTS.map((e, i) => (
                <div key={i} className="flex gap-2.5">
                  <div className="flex flex-col items-center">
                    <span
                      className={`mt-[3px] h-1.5 w-1.5 rounded-full ${
                        e.tone === "ok"
                          ? "bg-emerald"
                          : e.tone === "warn"
                            ? "bg-amber"
                            : e.tone === "danger"
                              ? "bg-rose"
                              : "bg-cyan"
                      }`}
                    />
                    {i < EVENTS.length - 1 ? <span className="mt-1 h-full w-px bg-line/60" /> : null}
                  </div>
                  <div className="pb-1">
                    <span className="mono text-[8.5px] text-faint">{e.time}</span>
                    <p className="mt-0.5 text-[9.5px] leading-snug text-mute">{e.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-4">
            <h2 className="text-[13px] font-semibold text-ink">SLA risk watchlist</h2>
            <div className="mt-2.5 space-y-1.5">
              {[
                { id: "ORD-809", area: "Stanley Bridge", note: "ETA 26m · SLA 22m", tone: "warn" as const },
                { id: "ORD-826", area: "Kafr Abdo", note: "ETA 27m · SLA 26m", tone: "warn" as const },
                { id: "ORD-812", area: "Cleopatra", note: "Re-routed · recovering", tone: "info" as const },
              ].map((o) => (
                <div
                  key={o.id}
                  className="flex items-center gap-2 rounded-lg border border-line/50 bg-card/40 px-2.5 py-2"
                >
                  <StatusDot tone={o.tone} />
                  <span className="mono text-[9.5px] text-ink/90">{o.id}</span>
                  <span className="ml-auto text-[9px] text-faint">{o.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
