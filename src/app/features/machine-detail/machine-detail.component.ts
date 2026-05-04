import { Component, DestroyRef, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MachineService } from '../../core/services/machine.service';
import { WebSocketService } from '../../core/services/websocket.service';
import { TelemetryMetric } from '../../core/models/telemetry.model';
import { LiveChartComponent } from '../../shared/components/live-chart/live-chart.component';
import { GaugeComponent } from '../../shared/components/gauge/gauge.component';

interface Series {
  metric: TelemetryMetric;
  values: { t: Date; v: number }[];
}

@Component({
  selector: 'app-machine-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LiveChartComponent, GaugeComponent],
  templateUrl: './machine-detail.component.html',
  styleUrl: './machine-detail.component.scss',
})
export class MachineDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly machineService = inject(MachineService);
  private readonly ws = inject(WebSocketService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly machineId = signal<string>('');
  protected readonly machine = computed(() =>
    this.machineService.machines().find((m) => m.id === this.machineId()),
  );

  /** Sliding window of telemetry — 30 latest points per metric. */
  private readonly WINDOW = 30;
  private readonly seriesMap = signal<Record<TelemetryMetric, { t: Date; v: number }[]>>({
    temperature: [],
    pressure: [],
    rpm: [],
    powerDraw: [],
    vibration: [],
  });

  protected readonly temperatureSeries = computed(() => this.seriesMap().temperature);
  protected readonly pressureSeries    = computed(() => this.seriesMap().pressure);
  protected readonly rpmSeries         = computed(() => this.seriesMap().rpm);
  protected readonly powerSeries       = computed(() => this.seriesMap().powerDraw);
  protected readonly vibrationSeries   = computed(() => this.seriesMap().vibration);

  protected isRunning = false;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id') ?? '';
      this.machineId.set(id);
      // Reset windows when the user navigates between machines
      this.seriesMap.set({ temperature: [], pressure: [], rpm: [], powerDraw: [], vibration: [] });
    });

    this.ws.stream$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((point) => {
      if (point.machineId !== this.machineId()) return;
      this.seriesMap.update((curr) => {
        const arr = [...curr[point.metric], { t: point.timestamp, v: point.value }];
        if (arr.length > this.WINDOW) arr.splice(0, arr.length - this.WINDOW);
        return { ...curr, [point.metric]: arr };
      });
    });

    // Reflect machine.status as a UI flag for the start/stop button
    effect(() => {
      const m = this.machine();
      this.isRunning = m?.status === 'running';
    });
  }

  /** Operator action — would POST to /api/machines/:id/start */
  start(): void {
    console.info('[control] Start command sent to', this.machineId());
    this.isRunning = true;
  }

  stop(): void {
    console.info('[control] Stop command sent to', this.machineId());
    this.isRunning = false;
  }

  reset(): void {
    console.info('[control] Reset command sent to', this.machineId());
  }
}
