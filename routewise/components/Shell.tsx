"use client";

import { useState } from "react";
import TopBar from "./TopBar";
import CommandCenter from "./CommandCenter";
import OptimizationLab from "./OptimizationLab";
import MlInsights from "./MlInsights";
import FieldOps from "./FieldOps";

export type TabId = "command" | "optimize" | "ml" | "field";

export default function Shell() {
  const [tab, setTab] = useState<TabId>("command");

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar tab={tab} onChange={setTab} />

      <main className="mx-auto w-full max-w-[1760px] flex-1 px-3 pb-2 pt-3 sm:px-4">
        {tab === "command" ? <CommandCenter /> : null}
        {tab === "optimize" ? <OptimizationLab /> : null}
        {tab === "ml" ? <MlInsights /> : null}
        {tab === "field" ? <FieldOps /> : null}
      </main>

      <footer className="mx-auto w-full max-w-[1760px] px-3 sm:px-4">
        <div className="flex h-7 items-center justify-between gap-4 border-t border-line/40 text-[9px] uppercase tracking-[0.12em] text-faint/80">
          <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
            <span className="text-emerald/80">● Telemetry 10 Hz</span>
            <span className="hidden sm:inline">Kafka rw.telemetry</span>
            <span className="hidden md:inline">PostGIS 16</span>
            <span className="hidden lg:inline">Redis GEO</span>
            <span className="hidden xl:inline">OR-Tools 9.8 · LightGBM 4.0</span>
          </div>
          <div className="hidden items-center gap-3 whitespace-nowrap sm:flex">
            <span>SLA target 95%</span>
            <span>P90 coverage 91.2%</span>
            <span className="text-cyan/70">Alexandria · EG</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
