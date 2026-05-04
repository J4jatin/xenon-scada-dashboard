/**
 * A single point of telemetry data — what would arrive over a WebSocket
 * or SignalR hub from the backend telemetry service.
 */
export interface TelemetryPoint {
  machineId: string;
  timestamp: Date;
  metric: TelemetryMetric;
  value: number;
}

export type TelemetryMetric = 'temperature' | 'pressure' | 'rpm' | 'powerDraw' | 'vibration';

/** Time-series buffer used by the live charts. */
export interface TelemetrySeries {
  metric: TelemetryMetric;
  unit: string;
  values: { t: Date; v: number }[];
}
