import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Alarm } from '../../../core/models/alarm.model';

@Component({
  selector: 'app-alarm-row',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="row row--{{ alarm.severity }} row--{{ alarm.state }}">
      <div class="row__sev">
        <span class="sev sev--{{ alarm.severity }}">{{ alarm.severity }}</span>
      </div>
      <div class="row__main">
        <div class="row__title">{{ alarm.title }}</div>
        <div class="row__desc">{{ alarm.description }}</div>
        <div class="row__meta">
          <span class="meta-tag mono">{{ alarm.machineId }}</span>
          <span class="meta-sep">·</span>
          <span>{{ alarm.machineName }}</span>
          <span class="meta-sep">·</span>
          <span class="mono">{{ alarm.sourceTag }}</span>
        </div>
      </div>
      <div class="row__time">
        <div class="time-label">Raised</div>
        <div class="time-value mono">{{ alarm.raisedAt | date:'HH:mm:ss' }}</div>
        @if (alarm.acknowledgedAt) {
          <div class="time-label" style="margin-top:4px">Ack by {{ alarm.acknowledgedBy }}</div>
        }
      </div>
      <div class="row__actions">
        @if (alarm.state === 'active') {
          <button class="btn btn--ack" (click)="ack.emit(alarm.id)">Acknowledge</button>
        }
        @if (alarm.state !== 'cleared') {
          <button class="btn btn--clear" (click)="clear.emit(alarm.id)">Clear</button>
        }
        @if (alarm.state === 'cleared') {
          <span class="cleared-tag">Cleared</span>
        }
      </div>
    </div>
  `,
  styleUrl: './alarm-row.component.scss',
})
export class AlarmRowComponent {
  @Input({ required: true }) alarm!: Alarm;
  @Output() ack = new EventEmitter<string>();
  @Output() clear = new EventEmitter<string>();
}
