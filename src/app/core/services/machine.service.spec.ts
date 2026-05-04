import { TestBed } from '@angular/core/testing';
import { MachineService } from './machine.service';
import { MockApiService } from './mock-api.service';
import { WebSocketService } from './websocket.service';
import { of, Subject } from 'rxjs';
import { Machine } from '../models/machine.model';
import { TelemetryPoint } from '../models/telemetry.model';

describe('MachineService', () => {
  let service: MachineService;
  let stream$: Subject<TelemetryPoint>;

  const seed: Machine[] = [
    {
      id: 'M-101', name: 'CNC Mill Alpha', line: 'Line A', type: 'CNC',
      status: 'running', oee: 90, cycleTime: 30, partsProduced: 100,
      telemetry: { temperature: 60, pressure: 4, rpm: 9000, powerDraw: 15, vibration: 10 },
      firmwareVersion: '1.0', protocol: 'OPC UA', lastUpdated: new Date(),
    },
    {
      id: 'M-102', name: 'Welder', line: 'Line B', type: 'Welding',
      status: 'fault', oee: 30, cycleTime: 0, partsProduced: 50,
      telemetry: { temperature: 85, pressure: 5, rpm: 0, powerDraw: 20, vibration: 25 },
      firmwareVersion: '1.0', protocol: 'Profinet', lastUpdated: new Date(),
    },
  ];

  beforeEach(() => {
    stream$ = new Subject<TelemetryPoint>();
    const apiSpy = jasmine.createSpyObj('MockApiService', ['getMachines']);
    apiSpy.getMachines.and.returnValue(of(seed));
    const wsSpy = jasmine.createSpyObj('WebSocketService', ['connect', 'disconnect'], {
      stream$: stream$.asObservable(),
    });

    TestBed.configureTestingModule({
      providers: [
        MachineService,
        { provide: MockApiService, useValue: apiSpy },
        { provide: WebSocketService, useValue: wsSpy },
      ],
    });
    service = TestBed.inject(MachineService);
  });

  it('loads machines and clears the loading flag', () => {
    expect(service.machines().length).toBe(2);
    expect(service.loading()).toBeFalse();
  });

  it('computes summary KPIs correctly', () => {
    const s = service.summary();
    expect(s.total).toBe(2);
    expect(s.running).toBe(1);
    expect(s.faulted).toBe(1);
    expect(s.totalParts).toBe(150);
    expect(s.avgOee).toBe(60);
  });

  it('updates telemetry on a stream emission and stamps lastUpdated', () => {
    const ts = new Date();
    stream$.next({ machineId: 'M-101', timestamp: ts, metric: 'temperature', value: 72.5 });
    const m = service.machines().find((x) => x.id === 'M-101')!;
    expect(m.telemetry.temperature).toBe(72.5);
    expect(m.lastUpdated).toEqual(ts);
  });

  it('does not modify other machines when one machine streams', () => {
    const before = service.machines().find((x) => x.id === 'M-102')!.telemetry.temperature;
    stream$.next({ machineId: 'M-101', timestamp: new Date(), metric: 'temperature', value: 99 });
    const after = service.machines().find((x) => x.id === 'M-102')!.telemetry.temperature;
    expect(after).toBe(before);
  });

  it('exposes a reactive view via machineById()', () => {
    const m = service.machineById('M-102')();
    expect(m?.name).toBe('Welder');
  });
});
