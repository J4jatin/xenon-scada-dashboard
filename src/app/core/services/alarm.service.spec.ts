import { TestBed } from '@angular/core/testing';
import { AlarmService } from './alarm.service';
import { MockApiService } from './mock-api.service';
import { of } from 'rxjs';
import { Alarm } from '../models/alarm.model';

describe('AlarmService', () => {
  let service: AlarmService;
  const seed: Alarm[] = [
    {
      id: 'A-1', machineId: 'M-101', machineName: 'CNC Mill Alpha',
      title: 'Tool wear', description: '', severity: 'info', state: 'active',
      raisedAt: new Date(), sourceTag: 'TOOL_LIFE',
    },
    {
      id: 'A-2', machineId: 'M-302', machineName: 'CNC Lathe Beta',
      title: 'Over-temperature', description: '', severity: 'critical', state: 'active',
      raisedAt: new Date(), sourceTag: 'TEMP_HIGH',
    },
    {
      id: 'A-3', machineId: 'M-201', machineName: 'Welding Station Delta',
      title: 'Vibration', description: '', severity: 'warning', state: 'acknowledged',
      raisedAt: new Date(), sourceTag: 'VIB_WARN',
    },
  ];

  beforeEach(() => {
    const apiSpy = jasmine.createSpyObj('MockApiService', ['getAlarms']);
    apiSpy.getAlarms.and.returnValue(of(seed));

    TestBed.configureTestingModule({
      providers: [
        AlarmService,
        { provide: MockApiService, useValue: apiSpy },
      ],
    });
    service = TestBed.inject(AlarmService);
  });

  it('loads alarms on construction', () => {
    expect(service.alarms().length).toBe(3);
  });

  it('counts critical alarms among active alarms only', () => {
    expect(service.criticalCount()).toBe(1);
  });

  it('counts warning alarms among active alarms only (acknowledged is not active)', () => {
    expect(service.warningCount()).toBe(0);
  });

  it('moves an alarm to acknowledged state and stamps operator', () => {
    service.acknowledge('A-2', 'tester');
    const updated = service.alarms().find((a) => a.id === 'A-2')!;
    expect(updated.state).toBe('acknowledged');
    expect(updated.acknowledgedBy).toBe('tester');
    expect(updated.acknowledgedAt).toBeTruthy();
  });

  it('does not re-acknowledge an already acknowledged alarm', () => {
    const before = service.alarms().find((a) => a.id === 'A-3')!;
    const beforeStamp = before.acknowledgedAt;
    service.acknowledge('A-3', 'someone-else');
    const after = service.alarms().find((a) => a.id === 'A-3')!;
    expect(after.acknowledgedAt).toBe(beforeStamp); // unchanged
  });

  it('clears an alarm regardless of prior state', () => {
    service.clear('A-1');
    expect(service.alarms().find((a) => a.id === 'A-1')!.state).toBe('cleared');
  });

  it('decrements criticalCount once a critical alarm is cleared', () => {
    expect(service.criticalCount()).toBe(1);
    service.clear('A-2');
    expect(service.criticalCount()).toBe(0);
  });
});
