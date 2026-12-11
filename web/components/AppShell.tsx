"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import SystemStatus from "./SystemStatus";
import { ThemeToggle } from "./theme";
import { IconBrain, IconCommand, IconFlask, IconMenu, IconPhone, IconX } from "./icons";

const NAV = [
  { href: "/", label: "Command Center", icon: IconCommand },
  { href: "/optimization", label: "Optimization Lab", icon: IconFlask },
  { href: "/ml-insights", label: "ML Insights", icon: IconBrain },
  { href: "/field-ops", label: "Field Ops", icon: IconPhone },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-solid text-accent-fg">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M5 17.5c3.5 0 3.5-5.5 7-5.5s3.5 5.5 7 5.5" />
          <circle cx="5" cy="17.5" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="19" cy="17.5" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-ink">RouteWise</span>
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="rw-sidebar flex h-full flex-col bg-surface">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo />
      </div>

      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                active ? "bg-subtle text-ink" : "text-mute hover:bg-subtle/60 hover:text-ink"
              }`}
            >
              {active ? <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-accent" aria-hidden /> : null}
              <Icon className={`h-[18px] w-[18px] ${active ? "text-accent" : "text-faint"}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 p-3">
        <SystemStatus />
        <div className="flex items-center gap-2.5 border-t border-line px-1 pt-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-subtle text-xs font-semibold text-mute">DK</span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13px] font-medium text-ink">D. Khaled</div>
            <div className="truncate text-xs text-faint">Dispatcher · Alexandria hub</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function useCairoTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const current = NAV.find((n) => isActive(pathname, n.href))?.label ?? "";
  const time = useCairoTime();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur-md sm:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="grid h-9 w-9 place-items-center rounded-lg text-mute hover:bg-subtle hover:text-ink lg:hidden"
        aria-label="Open navigation"
      >
        <IconMenu className="h-5 w-5" />
      </button>
      <div className="lg:hidden">
        <Logo />
      </div>

      <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-sm lg:flex">
        <span className="text-faint">Alexandria hub</span>
        <span className="text-line-strong" aria-hidden>
          /
        </span>
        <span className="font-medium text-ink" aria-current="page">
          {current}
        </span>
      </nav>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
        <span
          className="hidden items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-mute md:inline-flex"
          title="Fleet, ETA and optimizer figures are simulated in the browser until the ML and optimizer services ship. System status is live."
        >
          <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden />
          Simulated data
        </span>
        {time ? (
          <span className="tnum hidden text-sm text-mute sm:inline" title="Local time in Alexandria">
            Cairo {time}
          </span>
        ) : null}
        <ThemeToggle />
      </div>
    </header>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 lg:block dark:border-r dark:border-line">
        <Sidebar />
      </aside>

      {navOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close navigation"
            onClick={() => setNavOpen(false)}
          />
          <div className="rw-sidebar absolute inset-y-0 left-0 w-72 shadow-pop">
            <button
              type="button"
              onClick={() => setNavOpen(false)}
              className="absolute right-3 top-3.5 z-10 grid h-9 w-9 place-items-center rounded-lg text-mute hover:bg-subtle hover:text-ink"
              aria-label="Close navigation"
            >
              <IconX className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setNavOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-60">
        <TopBar onMenu={() => setNavOpen(true)} />
        <main className="mx-auto w-full max-w-[1720px] px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
