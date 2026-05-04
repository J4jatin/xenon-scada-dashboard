import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Machine } from '../models/machine.model';
import { Alarm } from '../models/alarm.model';

/**
 * MockApiService — simulates the .NET REST API that would be served
 * by the SCADA backend. In production this would be replaced with
 * HttpClient calls to /api/machines, /api/alarms, etc.
 *
 * The artificial delays mimic real network latency so the UI's
 * loading states are exercised during development.
 */
@Injectable({ providedIn: 'root' })
export class MockApiService {
  private readonly seedMachines: Machine[] = [
    {
      id: 'M-101',
      name: 'CNC Mill Alpha',
      line: 'Line A — Hydrogen Cell Stacking',
      type: 'CNC',
      status: 'running',
      oee: 87.4,
      cycleTime: 42.3,
      partsProduced: 1284,
      telemetry: { temperature: 62.1, pressure: 4.8, rpm: 9450, powerDraw: 18.3, vibration: 12 },
      firmwareVersion: '4.21.7',
      protocol: 'OPC UA',
      lastUpdated: new Date(),
    },
    {
      id: 'M-102',
      name: 'Robot Arm Sigma-7',
      line: 'Line A — Hydrogen Cell Stacking',
      type: 'Robot',
      status: 'running',
      oee: 92.1,
      cycleTime: 18.5,
      partsProduced: 2917,
      telemetry: { temperature: 48.0, pressure: 3.1, rpm: 0, powerDraw: 11.2, vibration: 8 },
      firmwareVersion: '7.0.3',
      protocol: 'OPC UA',
      lastUpdated: new Date(),
    },
    {
      id: 'M-201',
      name: 'Welding Station Delta',
      line: 'Line B — EV Battery Pack',
      type: 'Welding',
      status: 'warning',
      oee: 71.5,
      cycleTime: 56.8,
      partsProduced: 612,
      telemetry: { temperature: 84.6, pressure: 6.2, rpm: 0, powerDraw: 26.7, vibration: 22 },
      firmwareVersion: '3.14.0',
      protocol: 'Profinet',
      lastUpdated: new Date(),
    },
    {
      id: 'M-202',
      name: 'Assembly Press Omega',
      line: 'Line B — EV Battery Pack',
      type: 'Assembly',
      status: 'running',
      oee: 89.9,
      cycleTime: 31.2,
      partsProduced: 1548,
      telemetry: { temperature: 55.4, pressure: 7.5, rpm: 1200, powerDraw: 22.1, vibration: 14 },
      firmwareVersion: '2.8.11',
      protocol: 'Modbus TCP',
      lastUpdated: new Date(),
    },
    {
      id: 'M-301',
      name: 'Vision Inspection Theta',
      line: 'Line C — Medical Device Sub-assembly',
      type: 'Inspection',
      status: 'running',
      oee: 95.2,
      cycleTime: 7.1,
      partsProduced: 5043,
      telemetry: { temperature: 38.2, pressure: 0.0, rpm: 0, powerDraw: 4.8, vibration: 3 },
      firmwareVersion: '5.1.2',
      protocol: 'MQTT',
      lastUpdated: new Date(),
    },
    {
      id: 'M-302',
      name: 'CNC Lathe Beta',
      line: 'Line C — Medical Device Sub-assembly',
      type: 'CNC',
      status: 'fault',
      oee: 12.0,
      cycleTime: 0,
      partsProduced: 188,
      telemetry: { temperature: 91.2, pressure: 5.4, rpm: 0, powerDraw: 0.4, vibration: 38 },
      firmwareVersion: '4.18.2',
      protocol: 'OPC UA',
      lastUpdated: new Date(),
    },
    {
      id: 'M-401',
      name: 'Pick & Place Iota',
      line: 'Line D — 5G Smart-City Module',
      type: 'Robot',
      status: 'idle',
      oee: 0,
      cycleTime: 0,
      partsProduced: 0,
      telemetry: { temperature: 24.0, pressure: 0.0, rpm: 0, powerDraw: 0.6, vibration: 0 },
      firmwareVersion: '6.2.0',
      protocol: 'OPC UA',
      lastUpdated: new Date(),
    },
    {
      id: 'M-402',
      name: 'PCB Test Fixture Kappa',
      line: 'Line D — 5G Smart-City Module',
      type: 'Inspection',
      status: 'offline',
      oee: 0,
      cycleTime: 0,
      partsProduced: 0,
      telemetry: { temperature: 22.0, pressure: 0.0, rpm: 0, powerDraw: 0.0, vibration: 0 },
      firmwareVersion: '5.0.4',
      protocol: 'MQTT',
      lastUpdated: new Date(),
    },
  ];

  private readonly seedAlarms: Alarm[] = [
    {
      id: 'A-9012',
      machineId: 'M-302',
      machineName: 'CNC Lathe Beta',
      title: 'Spindle over-temperature',
      description: 'Spindle temperature exceeded the configured threshold of 85 °C. Cycle aborted.',
      severity: 'critical',
      state: 'active',
      raisedAt: new Date(Date.now() - 4 * 60 * 1000),
      sourceTag: 'TEMP_SPINDLE_HIGH',
    },
    {
      id: 'A-9011',
      machineId: 'M-201',
      machineName: 'Welding Station Delta',
      title: 'Vibration above warning threshold',
      description: 'Vibration sensor reports 22% — investigate for tool wear or improper fixture alignment.',
      severity: 'warning',
      state: 'active',
      raisedAt: new Date(Date.now() - 12 * 60 * 1000),
      sourceTag: 'VIB_WARN',
    },
    {
      id: 'A-9007',
      machineId: 'M-402',
      machineName: 'PCB Test Fixture Kappa',
      title: 'Connection lost (MQTT)',
      description: 'No telemetry received from broker for over 60 seconds.',
      severity: 'critical',
      state: 'acknowledged',
      raisedAt: new Date(Date.now() - 47 * 60 * 1000),
      acknowledgedAt: new Date(Date.now() - 38 * 60 * 1000),
      acknowledgedBy: 'operator.dresden',
      sourceTag: 'CONN_TIMEOUT',
    },
    {
      id: 'A-9001',
      machineId: 'M-101',
      machineName: 'CNC Mill Alpha',
      title: 'Tool change reminder',
      description: 'Cutting tool has reached 80% of expected lifetime — schedule replacement.',
      severity: 'info',
      state: 'active',
      raisedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      sourceTag: 'TOOL_LIFE_80',
    },
  ];

  /** GET /api/machines — replace with HttpClient.get<Machine[]>('/api/machines') in production */
  getMachines(): Observable<Machine[]> {
    return of(this.seedMachines.map((m) => ({ ...m }))).pipe(delay(220));
  }

  /** GET /api/machines/:id */
  getMachine(id: string): Observable<Machine | undefined> {
    const found = this.seedMachines.find((m) => m.id === id);
    return of(found ? { ...found } : undefined).pipe(delay(180));
  }

  /** GET /api/alarms */
  getAlarms(): Observable<Alarm[]> {
    return of(this.seedAlarms.map((a) => ({ ...a }))).pipe(delay(200));
  }
}
