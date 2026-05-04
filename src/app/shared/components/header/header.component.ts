import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AlarmService } from '../../../core/services/alarm.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="hdr">
      <div class="hdr__brand">
        <div class="hdr__logo">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="2" y="2" width="24" height="24" rx="4" stroke="currentColor" stroke-width="2"/>
            <path d="M8 8L20 20M20 8L8 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="hdr__title">
          <div class="hdr__name">XENON SCADA</div>
          <div class="hdr__sub">Industrial Control · HMI</div>
        </div>
      </div>

      <nav class="hdr__nav">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a>
        <a routerLink="/alarms" routerLinkActive="active">
          Alarms
          @if (alarmService.criticalCount() > 0) {
            <span class="badge badge--critical">{{ alarmService.criticalCount() }}</span>
          } @else if (alarmService.warningCount() > 0) {
            <span class="badge badge--warning">{{ alarmService.warningCount() }}</span>
          }
        </a>
      </nav>

      <div class="hdr__status">
        <span class="status-dot running"></span>
        <span class="hdr__status-text">Connected · WebSocket</span>
        <span class="hdr__time mono">{{ now | date:'HH:mm:ss' }}</span>
      </div>
    </header>
  `,
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  protected readonly alarmService = inject(AlarmService);
  protected now = new Date();

  constructor() {
    setInterval(() => (this.now = new Date()), 1000);
  }
}
