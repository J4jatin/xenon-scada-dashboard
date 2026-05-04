import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlarmService } from '../../core/services/alarm.service';
import { AlarmRowComponent } from '../../shared/components/alarm-row/alarm-row.component';
import { AlarmSeverity } from '../../core/models/alarm.model';

type Filter = 'all' | AlarmSeverity;

@Component({
  selector: 'app-alarms',
  standalone: true,
  imports: [CommonModule, AlarmRowComponent],
  templateUrl: './alarms.component.html',
  styleUrl: './alarms.component.scss',
})
export class AlarmsComponent {
  protected readonly alarmService = inject(AlarmService);

  protected readonly filter = signal<Filter>('all');
  protected readonly hideCleared = signal<boolean>(true);

  protected readonly filtered = computed(() => {
    let list = this.alarmService.alarms();
    if (this.filter() !== 'all') {
      list = list.filter((a) => a.severity === this.filter());
    }
    if (this.hideCleared()) {
      list = list.filter((a) => a.state !== 'cleared');
    }
    // Newest first
    return [...list].sort((a, b) => b.raisedAt.getTime() - a.raisedAt.getTime());
  });

  protected setFilter(f: Filter): void {
    this.filter.set(f);
  }

  protected toggleHideCleared(): void {
    this.hideCleared.update((v) => !v);
  }

  protected onAck(id: string): void {
    this.alarmService.acknowledge(id);
  }

  protected onClear(id: string): void {
    this.alarmService.clear(id);
  }
}
