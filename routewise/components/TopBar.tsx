"use client";

import { useEffect, useState } from "react";
import type { TabId } from "./Shell";
import {
  IconBell,
  IconBrain,
  IconCommand,
  IconFlask,
  IconPhone,
} from "./icons";

const TABS: { id: TabId; label: string; short: string; icon: typeof IconCommand }[] = [
  { id: "command", label: "Command Center", short: "Command", icon: IconCommand },
  { id: "optimize", label: "Optimization Lab", short: "Optimize", icon: IconFlask },
  { id: "ml", label: "ML Insights", short: "ML", icon: IconBrain },
  { id: "field", label: "Field Ops", short: "Field", icon: IconPhone },
];

function TabNav({
  tab,
  onChange,
  className = "",
}: {
  tab: TabId;
  onChange: (t: TabId) => void;
  className?: string;
}) {
  return (
    <nav className={`flex items-center gap-1 ${className}`}>
      {TABS.map((t) => {
        const active = tab === t.id;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`group flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-[7px] text-[12px] font-medium transition-all ${
              active
                ? "border-cyan/25 bg-raised text-cyan shadow-[0_0_24px_-8px_rgba(34,211,238,0.5)]"
                : "border-transparent text-mute hover:bg-raised/60 hover:text-ink"
            }`}
          >
            <Icon className={`h-[15px] w-[15px] ${active ? "text-cyan" : "text-faint group-hover:text-mute"}`} />
            <span className="hidden whitespace-nowrap sm:inline">{t.label}</span>
            <span className="whitespace-nowrap sm:hidden">{t.short}</span>
            {t.id === "command" ? (
              <span className="ml-0.5 h-1 w-1 rounded-full bg-cyan shadow-[0_0_6px_rgba(34,211,238,0.9)]" />
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

function useCairoClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function TopBar({
  tab,
  onChange,
}: {
  tab: TabId;
  onChange: (t: TabId) => void;
}) {
  const clock = useCairoClock();

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-base/80 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-[1760px] px-3 sm:px-4">
        <div className="flex h-[58px] items-center gap-3">
          {/* logo */}
          <div className="flex items-center gap-2.5">
            <div className="relative grid h-9 w-9 place-items-center rounded-xl border border-cyan/30 bg-gradient-to-br from-cyan/20 via-sky/10 to-transparent shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M5 17.5c3.5 0 3.5-5.5 7-5.5s3.5 5.5 7 5.5" opacity="0.9" />
                <circle cx="5" cy="17.5" r="1.7" fill="currentColor" stroke="none" />
                <circle cx="19" cy="17.5" r="1.7" fill="currentColor" stroke="none" />
                <circle cx="12" cy="12" r="1.1" fill="#a5f3fc" stroke="none" />
              </svg>
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-emerald shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            </div>
            <div className="leading-none">
              <div className="text-[15px] font-semibold tracking-tight text-ink">
                RouteWise
              </div>
              <div className="mt-[3px] text-[8.5px] font-semibold uppercase tracking-[0.18em] text-cyan/80">
                Fleet Intelligence
              </div>
            </div>
          </div>

          <div className="mx-1 hidden h-6 w-px bg-line/70 md:block" />

          <TabNav tab={tab} onChange={onChange} className="hidden lg:flex" />

          <div className="ml-auto flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-lg border border-line/70 bg-card/60 px-2.5 py-1.5 sm:flex">
              <span className="label !text-[8px] !tracking-[0.14em]">Cairo</span>
              <span className="mono text-[12px] font-medium text-ink">{clock}</span>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-emerald/25 bg-emerald/5 px-2.5 py-1.5">
              <span className="pulse-dot" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald">
                Live
              </span>
            </div>

            <button
              className="relative grid h-8 w-8 place-items-center rounded-lg border border-line/70 bg-card/60 text-mute transition-colors hover:border-cyan/30 hover:text-cyan"
              aria-label="Notifications"
            >
              <IconBell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose" />
            </button>

            <div className="flex items-center gap-2 rounded-lg border border-line/70 bg-card/60 py-1 pl-1 pr-2.5">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-sky/30 to-cyan/10 text-[10px] font-bold text-cyan">
                DK
              </span>
              <span className="hidden text-[11px] leading-tight xl:block">
                <span className="block font-medium text-ink">D. Khaled</span>
                <span className="block text-[9px] text-faint">Dispatcher</span>
              </span>
            </div>
          </div>
        </div>

        <TabNav tab={tab} onChange={onChange} className="overflow-x-auto pb-2 lg:hidden" />
      </div>
    </header>
  );
}
