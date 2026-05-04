import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Machine } from '../../../core/models/machine.model';

@Component({
  selector: 'app-status-tile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a class="tile tile--{{ machine.status }}" [routerLink]="['/machine', machine.id]">
      <div class="tile__top">
        <div class="tile__type">{{ machine.type }}</div>
        <div class="tile__id mono">{{ machine.id }}</div>
      </div>

      <div class="tile__name">{{ machine.name }}</div>
      <div class="tile__line">{{ machine.line }}</div>

      <div class="tile__status">
        <span class="status-dot" [ngClass]="machine.status"></span>
        <span class="tile__status-text">{{ machine.status | titlecase }}</span>
      </div>

      <div class="tile__metrics">
        <div class="metric">
          <div class="metric__label">OEE</div>
          <div class="metric__value mono">{{ machine.oee | number:'1.1-1' }}<span class="unit">%</span></div>
        </div>
        <div class="metric">
          <div class="metric__label">Temp</div>
          <div class="metric__value mono">{{ machine.telemetry.temperature | number:'1.1-1' }}<span class="unit">°C</span></div>
        </div>
        <div class="metric">
          <div class="metric__label">Parts</div>
          <div class="metric__value mono">{{ machine.partsProduced | number }}</div>
        </div>
      </div>

      <div class="tile__footer">
        <span class="tile__protocol">{{ machine.protocol }}</span>
        <span class="tile__updated">{{ machine.lastUpdated | date:'HH:mm:ss' }}</span>
      </div>
    </a>
  `,
  styleUrl: './status-tile.component.scss',
})
export class StatusTileComponent {
  @Input({ required: true }) machine!: Machine;
}
