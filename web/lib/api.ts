// Typed client for the RouteWise FastAPI backend.
// NEXT_PUBLIC_API_URL is inlined at build time (see web/Dockerfile).

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export type CheckStatus = "ok" | "error";

export interface DependencyCheck {
  status: CheckStatus;
  latency_ms: number | null;
  detail: string | null;
}

export interface HealthReport {
  status: "ok" | "degraded";
  version: string;
  checks: Record<string, DependencyCheck>;
}

/** GET /api/v1/health. The API answers 503 with a full report when a dependency is down. */
export async function fetchHealth(signal?: AbortSignal): Promise<HealthReport> {
  const res = await fetch(`${API_URL}/api/v1/health`, { signal, cache: "no-store" });
  if (!res.ok && res.status !== 503) {
    throw new Error(`health check failed: HTTP ${res.status}`);
  }
  return (await res.json()) as HealthReport;
}
