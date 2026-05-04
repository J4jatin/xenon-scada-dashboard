import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MachineService } from '../../core/services/machine.service';
import { AlarmService } from '../../core/services/alarm.service';
import { StatusTileComponent } from '../../shared/components/status-tile/status-tile.component';
import { GaugeComponent } from '../../shared/components/gauge/gauge.component';
import { Machine } from '../../core/models/machine.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusTileComponent, GaugeComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  protected readonly machineService = inject(MachineService);
  protected readonly alarmService = inject(AlarmService);

  /** Group machines by line for the production-line view */
  protected readonly groupedByLine = computed(() => {
    const groups = new Map<string, Machine[]>();
    for (const m of this.machineService.machines()) {
      const list = groups.get(m.line) ?? [];
      list.push(m);
      groups.set(m.line, list);
    }
    return Array.from(groups.entries()).map(([line, machines]) => ({ line, machines }));
  });
}
