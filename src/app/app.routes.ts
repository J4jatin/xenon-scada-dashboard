import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Dashboard | XENON SCADA',
  },
  {
    path: 'machine/:id',
    loadComponent: () =>
      import('./features/machine-detail/machine-detail.component').then((m) => m.MachineDetailComponent),
    title: 'Machine Detail | XENON SCADA',
  },
  {
    path: 'alarms',
    loadComponent: () =>
      import('./features/alarms/alarms.component').then((m) => m.AlarmsComponent),
    title: 'Alarms | XENON SCADA',
  },
  { path: '**', redirectTo: '' },
];
