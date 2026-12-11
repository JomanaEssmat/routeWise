"use client";

import { useEffect, useState } from "react";
import { fetchHealth, type HealthReport } from "@/lib/api";
import { StatusDot, type Tone } from "./ui";

const POLL_MS = 15_000;
const TIMEOUT_MS = 4_000;

const LABELS: Record<string, string> = { database: "PostGIS", redis: "Redis" };

type State =
  | { kind: "loading" }
  | { kind: "offline" }
  | { kind: "online"; report: HealthReport };

/** Live readout of the backend's dependency checks, polled from GET /api/v1/health. */
export default function SystemStatus() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        const report = await fetchHealth(AbortSignal.timeout(TIMEOUT_MS));
        if (!cancelled) setState({ kind: "online", report });
      } catch {
        if (!cancelled) setState({ kind: "offline" });
      }
    };

    poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const summary: { tone: Tone; text: string } =
    state.kind === "loading"
      ? { tone: "neutral", text: "Checking…" }
      : state.kind === "offline"
        ? { tone: "critical", text: "API offline" }
        : state.report.status === "ok"
          ? { tone: "good", text: "Operational" }
          : { tone: "warning", text: "Degraded" };

  const rows: { name: string; tone: Tone; value: string; detail?: string }[] =
    state.kind === "online"
      ? [
          { name: "API", tone: "good", value: `v${state.report.version}` },
          ...Object.entries(state.report.checks).map(([name, c]) => ({
            name: LABELS[name] ?? name,
            tone: (c.status === "ok" ? "good" : "critical") as Tone,
            value: c.status === "ok" ? `${c.latency_ms?.toFixed(1)} ms` : "down",
            detail: c.detail ?? undefined,
          })),
        ]
      : [
          { name: "API", tone: state.kind === "offline" ? "critical" : "neutral", value: state.kind === "offline" ? "unreachable" : "—" },
          { name: "PostGIS", tone: "neutral", value: "—" },
          { name: "Redis", tone: "neutral", value: "—" },
        ];

  return (
    <section aria-label="System status" className="rounded-lg border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-faint">System status</span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-ink" aria-live="polite">
          <StatusDot tone={summary.tone} />
          {summary.text}
        </span>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center justify-between gap-2 text-[13px]" title={r.detail}>
            <span className="flex items-center gap-2 text-mute">
              <StatusDot tone={r.tone} label={`${r.name}: ${r.value}`} />
              {r.name}
            </span>
            <span className="tnum text-faint">{r.value}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
