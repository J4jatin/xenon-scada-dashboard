import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartOptions } from 'chart.js';

/**
 * LiveChartComponent — a real-time line chart that displays a sliding
 * window of telemetry. Bind a TelemetrySeries-like array; the component
 * keeps the latest N points and repaints whenever the input changes.
 */
@Component({
  selector: 'app-live-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="chart-card">
      <div class="chart-card__header">
        <div class="chart-card__title">{{ title }}</div>
        <div class="chart-card__current mono">
          {{ currentValue | number:'1.1-2' }}<span class="unit">{{ unit }}</span>
        </div>
      </div>
      <div class="chart-card__body">
        <canvas
          baseChart
          [type]="'line'"
          [data]="chartData"
          [options]="chartOptions"
        ></canvas>
      </div>
    </div>
  `,
  styleUrl: './live-chart.component.scss',
})
export class LiveChartComponent implements OnChanges {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) unit!: string;
  @Input({ required: true }) values: { t: Date; v: number }[] = [];
  @Input() color: string = '#00d1ff';

  protected currentValue = 0;

  protected chartData: ChartData<'line'> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: '',
        fill: true,
        tension: 0.35,
        borderColor: this.color,
        backgroundColor: this.colorWithAlpha(this.color, 0.12),
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
      },
    ],
  };

  protected chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 250 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#131826',
        borderColor: '#2e384f',
        borderWidth: 1,
        titleColor: '#e8eaf0',
        bodyColor: '#a0a8bc',
        padding: 8,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(46, 56, 79, 0.4)' },
        ticks: { color: '#6b7488', font: { size: 10 } },
      },
      y: {
        grid: { color: 'rgba(46, 56, 79, 0.4)' },
        ticks: { color: '#6b7488', font: { size: 10 } },
      },
    },
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['values'] || changes['color']) {
      const labels = this.values.map((p) => this.formatTime(p.t));
      const data = this.values.map((p) => p.v);
      this.currentValue = data[data.length - 1] ?? 0;
      this.chartData = {
        labels,
        datasets: [
          {
            data,
            label: this.title,
            fill: true,
            tension: 0.35,
            borderColor: this.color,
            backgroundColor: this.colorWithAlpha(this.color, 0.12),
            pointRadius: 0,
            pointHoverRadius: 4,
            borderWidth: 2,
          },
        ],
      };
    }
  }

  private formatTime(d: Date): string {
    return d.toTimeString().slice(0, 8);
  }

  private colorWithAlpha(hex: string, alpha: number): string {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
