import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, interval, Subscription } from 'rxjs';
import { TelemetryPoint, TelemetryMetric } from '../models/telemetry.model';

/**
 * WebSocketService — emulates the real-time push channel that, in
 * production, would be served by a SignalR hub or raw WebSocket
 * endpoint from the .NET backend.
 *
 * Calling code subscribes to `stream$` to receive a continuous feed
 * of TelemetryPoint events. This mirrors the contract you'd implement
 * against `HubConnectionBuilder().withUrl('/hubs/telemetry').build()`
 * — only the transport differs, not the data shape.
 */
@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private readonly subject = new Subject<TelemetryPoint>();
  private tick?: Subscription;
  private machineIds: string[] = [];

  /** Lossless time-series of every point that has flowed through the stream. */
  readonly stream$: Observable<TelemetryPoint> = this.subject.asObservable();

  /** Begin emitting simulated telemetry for the given machine IDs. */
  connect(machineIds: string[], intervalMs = 1500): void {
    this.machineIds = machineIds;
    this.disconnect();
    this.tick = interval(intervalMs).subscribe(() => this.emitBatch());
    // Emit an initial batch so subscribers see data immediately.
    setTimeout(() => this.emitBatch(), 50);
  }

  disconnect(): void {
    this.tick?.unsubscribe();
    this.tick = undefined;
  }

  ngOnDestroy(): void {
    this.disconnect();
    this.subject.complete();
  }

  /**
   * Generate a synthetic telemetry batch — one point per metric per machine.
   * Values walk randomly within plausible bounds, with occasional spikes
   * to exercise the alarm thresholds.
   */
  private emitBatch(): void {
    const metrics: TelemetryMetric[] = ['temperature', 'pressure', 'rpm', 'powerDraw', 'vibration'];
    const now = new Date();

    for (const machineId of this.machineIds) {
      for (const metric of metrics) {
        this.subject.next({
          machineId,
          timestamp: now,
          metric,
          value: this.synthValue(machineId, metric),
        });
      }
    }
  }

  /** Generate plausible values per metric. Faulted machines (M-302) skew hot. */
  private cache: Record<string, number> = {};
  private synthValue(machineId: string, metric: TelemetryMetric): number {
    const key = `${machineId}:${metric}`;
    const previous = this.cache[key] ?? this.baseFor(machineId, metric);
    const drift = (Math.random() - 0.5) * this.stepFor(metric);
    const next = this.clamp(previous + drift, this.boundsFor(machineId, metric));
    this.cache[key] = next;
    return Math.round(next * 100) / 100;
  }

  private baseFor(machineId: string, metric: TelemetryMetric): number {
    const fault = machineId === 'M-302';
    switch (metric) {
      case 'temperature': return fault ? 90 : 55;
      case 'pressure':    return 4.5;
      case 'rpm':         return machineId.startsWith('M-1') ? 9000 : 0;
      case 'powerDraw':   return 15;
      case 'vibration':   return fault ? 35 : 10;
    }
  }

  private stepFor(metric: TelemetryMetric): number {
    switch (metric) {
      case 'temperature': return 1.2;
      case 'pressure':    return 0.15;
      case 'rpm':         return 60;
      case 'powerDraw':   return 0.6;
      case 'vibration':   return 0.8;
    }
  }

  private boundsFor(machineId: string, metric: TelemetryMetric): [number, number] {
    switch (metric) {
      case 'temperature': return [20, 100];
      case 'pressure':    return [0, 10];
      case 'rpm':         return machineId.startsWith('M-1') ? [8500, 10000] : [0, 1500];
      case 'powerDraw':   return [0, 30];
      case 'vibration':   return [0, 50];
    }
  }

  private clamp(v: number, [lo, hi]: [number, number]): number {
    return Math.max(lo, Math.min(hi, v));
  }
}
