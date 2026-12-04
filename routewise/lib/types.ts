export type OrderStatus = "ON_TIME" | "AT_RISK" | "URGENT" | "REROUTED";

export type Priority = "STANDARD" | "HIGH" | "URGENT";

export interface ShapFactor {
  label: string;
  detail: string;
  minutes: number;
  kind: "add" | "sub";
}

export interface Order {
  id: string;
  area: string;
  vehicleId: string;
  etaMin: number;
  slaMin: number;
  status: OrderStatus;
  priority: Priority;
  factors: ShapFactor[];
  baseMin: number;
  isNew?: boolean;
}

export interface Stop {
  name: string;
  point: [number, number];
}

export interface RouteDef {
  id: string;
  name: string;
  path: [number, number][];
  stops: Stop[];
}

export type VehicleStatus = "ACTIVE" | "IDLE" | "BREAKDOWN";

export interface VehicleState {
  id: string;
  driver: string;
  routeIdx: number;
  progress: number;
  speed: number;
  status: VehicleStatus;
}

export type DisruptionType = "jam" | "surge" | "breakdown" | null;

export interface Disruption {
  type: DisruptionType;
  point?: [number, number];
  radius?: number;
  until?: number;
}
