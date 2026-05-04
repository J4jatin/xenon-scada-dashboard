/**
 * Alarm / event model — modeled after IEC 62682 alarm management conventions
 * commonly used in process control and SCADA systems.
 */
export type AlarmSeverity = 'info' | 'warning' | 'critical';
export type AlarmState = 'active' | 'acknowledged' | 'cleared';

export interface Alarm {
  id: string;
  machineId: string;
  machineName: string;
  /** Short title of the alarm — what an operator sees first */
  title: string;
  /** Human-readable detail / cause */
  description: string;
  severity: AlarmSeverity;
  state: AlarmState;
  /** When the alarm was raised */
  raisedAt: Date;
  /** When (if) the alarm was acknowledged by an operator */
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  /** Source code / tag from the controller */
  sourceTag: string;
}
