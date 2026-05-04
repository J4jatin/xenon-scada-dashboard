/**
 * Domain model for a controlled machine on the factory floor.
 * In a real XENON-style Leitsystem (control system), this data would be
 * sourced from PLCs via OPC UA / MQTT and exposed through a .NET REST API.
 */
export type MachineStatus = 'running' | 'idle' | 'warning' | 'fault' | 'offline';

export interface Machine {
  id: string;
  name: string;
  /** Production line / cell the machine belongs to (e.g., "Line A — Hydrogen Cell Stacking") */
  line: string;
  /** Machine type — informational, used for icons and grouping */
  type: 'CNC' | 'Robot' | 'Assembly' | 'Inspection' | 'Welding';
  status: MachineStatus;
  /** Overall Equipment Effectiveness (%) — common KPI in manufacturing */
  oee: number;
  /** Current cycle time in seconds */
  cycleTime: number;
  /** Total parts produced in current shift */
  partsProduced: number;
  /** Latest telemetry snapshot — updated via WebSocket stream */
  telemetry: TelemetrySnapshot;
  /** Firmware / control software version reported by the controller */
  firmwareVersion: string;
  /** Connection protocol used to reach this machine */
  protocol: 'OPC UA' | 'MQTT' | 'Modbus TCP' | 'Profinet';
  lastUpdated: Date;
}

export interface TelemetrySnapshot {
  /** °C */
  temperature: number;
  /** bar */
  pressure: number;
  /** revolutions per minute */
  rpm: number;
  /** kW — instantaneous power draw */
  powerDraw: number;
  /** % — vibration level relative to baseline */
  vibration: number;
}
