import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { Alarm, AlarmSeverity } from '../models/alarm.model';
import { MockApiService } from './mock-api.service';

/**
 * AlarmService — manages the alarm list and exposes acknowledgement / clear
 * actions. In production these would POST to /api/alarms/{id}/acknowledge.
 */
@Injectable({ providedIn: 'root' })
export class AlarmService {
  private readonly api = inject(MockApiService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _alarms = signal<Alarm[]>([]);
  readonly alarms = this._alarms.asReadonly();

  readonly active = computed(() =>
    this._alarms().filter((a) => a.state === 'active'),
  );

  readonly criticalCount = computed(
    () => this.active().filter((a) => a.severity === 'critical').length,
  );

  readonly warningCount = computed(
    () => this.active().filter((a) => a.severity === 'warning').length,
  );

  constructor() {
    this.api
      .getAlarms()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((list) => this._alarms.set(list));
  }

  acknowledge(id: string, operator = 'current.user'): void {
    this._alarms.update((list) =>
      list.map((a) =>
        a.id === id && a.state === 'active'
          ? { ...a, state: 'acknowledged', acknowledgedAt: new Date(), acknowledgedBy: operator }
          : a,
      ),
    );
  }

  clear(id: string): void {
    this._alarms.update((list) =>
      list.map((a) => (a.id === id ? { ...a, state: 'cleared' } : a)),
    );
  }

  /** Filter helper used by the alarms page. */
  filterBySeverity(level: AlarmSeverity | 'all') {
    return computed(() =>
      level === 'all' ? this._alarms() : this._alarms().filter((a) => a.severity === level),
    );
  }
}
