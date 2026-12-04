import { useEffect, useState } from "react";
import { JAM_POINT, ROUTES, VEHICLES } from "./data";
import { haversine, pointAlong } from "./geo";

export interface KpiState {
  activeFleet: number;
  totalFleet: number;
  distanceSaved: number;
  sla: number;
  latency: number;
  optimized: boolean;
  clockMin: number;
  breakdownId: string | null;
  jamActive: boolean;
}

interface Congestion {
  point: [number, number];
  radius: number;
  factor: number;
  until: number;
}

class FleetSim {
  vehicles = VEHICLES.map((v) => ({ ...v }));
  clockMin = 12 * 60 + 4; // simulated dispatch clock
  optimized = false;
  breakdownId: string | null = null;
  congestion: Congestion | null = null;

  tick(dt: number) {
    this.clockMin += dt / 15; // 1 sim minute every 15 real seconds
    const now = Date.now();
    for (const v of this.vehicles) {
      if (v.status !== "ACTIVE") continue;
      let speed = v.speed;
      if (this.congestion && now < this.congestion.until) {
        const p = pointAlong(ROUTES[v.routeIdx].path, v.progress);
        if (haversine(p, this.congestion.point) < this.congestion.radius) {
          speed *= this.congestion.factor;
        }
      }
      v.progress = (v.progress + speed * dt) % 1;
    }
  }

  setCongestion(point: [number, number], radius: number, factor: number, durationMs: number) {
    this.congestion = { point, radius, factor, until: Date.now() + durationMs };
  }

  clearCongestion() {
    this.congestion = null;
  }

  setBreakdown(id: string) {
    const v = this.vehicles.find((x) => x.id === id);
    if (v) v.status = "BREAKDOWN";
    this.breakdownId = id;
  }

  repairBreakdown() {
    const id = this.breakdownId;
    const v = this.vehicles.find((x) => x.id === id);
    if (v) v.status = "ACTIVE";
    this.breakdownId = null;
  }

  activateIdle(count: number) {
    let n = 0;
    for (const v of this.vehicles) {
      if (v.status === "IDLE" && n < count) {
        v.status = "ACTIVE";
        n++;
      }
    }
  }

  setOptimized(value: boolean) {
    this.optimized = value;
  }

  kpis(): KpiState {
    const active = this.vehicles.filter((v) => v.status === "ACTIVE").length;
    const jamActive = !!this.congestion && Date.now() < this.congestion.until;
    const jitter = Math.sin(Date.now() / 900) * 0.05;
    const jamPenalty = jamActive ? 5.6 : 0;
    const bdPenalty = this.breakdownId ? 0.8 : 0;
    const sla = (this.optimized ? 97.3 : 96.8) - jamPenalty - bdPenalty + jitter;
    return {
      activeFleet: active,
      totalFleet: this.vehicles.length,
      distanceSaved: this.optimized ? 28.1 : 27.4,
      sla: Math.round(sla * 10) / 10,
      latency: Math.round(184 + Math.sin(Date.now() / 700) * 13 + Math.random() * 4),
      optimized: this.optimized,
      clockMin: this.clockMin,
      breakdownId: this.breakdownId,
      jamActive,
    };
  }
}

let sim: FleetSim | null = null;

export function getSim(): FleetSim {
  if (!sim) sim = new FleetSim();
  return sim;
}

export function useSimTick(intervalMs = 1000): KpiState {
  const sim = getSim();
  const [snap, setSnap] = useState<KpiState>(() => sim.kpis());
  useEffect(() => {
    setSnap(sim.kpis());
    const id = setInterval(() => setSnap(sim.kpis()), intervalMs);
    return () => clearInterval(id);
  }, [sim, intervalMs]);
  return snap;
}

export { JAM_POINT };
