import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { Machine } from '../models/machine.model';
import { MockApiService } from './mock-api.service';
import { WebSocketService } from './websocket.service';

/**
 * MachineService — the consumer-facing facade for machine state.
 *
 * - Loads the initial machine list from the REST API
 * - Subscribes to the WebSocket telemetry stream
 * - Merges live telemetry into reactive `signals` so any component
 *   that reads them re-renders automatically.
 *
 * Components only need to read `machines()` — they never touch
 * the transport layer directly.
 */
@Injectable({ providedIn: 'root' })
export class MachineService {
  private readonly api = inject(MockApiService);
  private readonly ws = inject(WebSocketService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _machines = signal<Machine[]>([]);
  readonly machines = this._machines.asReadonly();
  readonly loading = signal<boolean>(true);

  /** Aggregate KPIs derived from live machine state. */
  readonly summary = computed(() => {
    const list = this._machines();
    return {
      total: list.length,
      running: list.filter((m) => m.status === 'running').length,
      faulted: list.filter((m) => m.status === 'fault').length,
      warning: list.filter((m) => m.status === 'warning').length,
      offline: list.filter((m) => m.status === 'offline').length,
      avgOee: list.length
        ? Math.round(list.reduce((s, m) => s + m.oee, 0) / list.length * 10) / 10
        : 0,
      totalParts: list.reduce((s, m) => s + m.partsProduced, 0),
    };
  });

  constructor() {
    this.loadInitial();
  }

  /** Resolve a single machine reactively. */
  machineById(id: string) {
    return computed(() => this._machines().find((m) => m.id === id));
  }

  private loadInitial(): void {
    this.api
      .getMachines()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((list) => {
        this._machines.set(list);
        this.loading.set(false);
        // Begin streaming telemetry for every loaded machine
        this.ws.connect(list.map((m) => m.id));
        this.subscribeToStream();
      });
  }

  private subscribeToStream(): void {
    this.ws.stream$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((point) => {
        this._machines.update((current) =>
          current.map((m) => {
            if (m.id !== point.machineId) return m;
            return {
              ...m,
              telemetry: { ...m.telemetry, [point.metric]: point.value },
              lastUpdated: point.timestamp,
            };
          }),
        );
      });
  }
}
