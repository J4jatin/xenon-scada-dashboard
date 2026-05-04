import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * GaugeComponent — semi-circle SVG gauge for at-a-glance KPIs
 * (OEE, temperature, etc.). Pure SVG so it's lightweight and crisp.
 */
@Component({
  selector: 'app-gauge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gauge">
      <svg viewBox="0 0 100 60" class="gauge__svg">
        <!-- Track -->
        <path d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke="var(--border-subtle)"
              stroke-width="8"
              stroke-linecap="round"/>
        <!-- Value arc -->
        <path [attr.d]="arcPath()"
              fill="none"
              [attr.stroke]="color()"
              stroke-width="8"
              stroke-linecap="round"
              [style.filter]="'drop-shadow(0 0 6px ' + color() + ')'"/>
      </svg>
      <div class="gauge__value mono">
        {{ value | number:'1.0-1' }}<span class="unit">{{ unit }}</span>
      </div>
      <div class="gauge__label">{{ label }}</div>
    </div>
  `,
  styles: [`
    .gauge {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      min-width: 130px;
    }
    .gauge__svg {
      width: 130px;
      height: 78px;
    }
    .gauge__value {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin-top: -16px;

      .unit {
        font-size: 11px;
        font-weight: 400;
        color: var(--text-muted);
        margin-left: 2px;
      }
    }
    .gauge__label {
      font-size: 11px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.7px;
      margin-top: 4px;
    }
  `],
})
export class GaugeComponent {
  @Input({ required: true }) value!: number;
  @Input({ required: true }) max!: number;
  @Input({ required: true }) label!: string;
  @Input() unit: string = '';
  /** Optional thresholds (low, high) for amber / red coloring */
  @Input() warnAbove?: number;
  @Input() critAbove?: number;

  protected arcPath(): string {
    const ratio = Math.max(0, Math.min(1, this.value / this.max));
    const angle = Math.PI - ratio * Math.PI;
    const x = 50 - 40 * Math.cos(angle);
    const y = 50 - 40 * Math.sin(angle);
    const largeArc = ratio > 0.5 ? 1 : 0;
    return `M 10 50 A 40 40 0 0 ${largeArc === 1 ? 1 : 1} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }

  protected color(): string {
    if (this.critAbove !== undefined && this.value >= this.critAbove) return 'var(--accent-red)';
    if (this.warnAbove !== undefined && this.value >= this.warnAbove) return 'var(--accent-amber)';
    return 'var(--accent-green)';
  }
}
