export interface VeepeakDevice {
  id: string;
  name: string | null;
  rssi: number | null;
  isConnected: boolean;
}

export interface OBDCommand {
  service: number;
  pid: string;
  name: string;
  bytes: number;
  formula: string;
  header?: string;
}

export interface BMWEnhancedPID {
  id: string;
  name: string;
  sourceAddress: number;
  destinationAddress: number;
  dataIdentifier: string;
  bytes: number;
  formula: string;
  unit: string;
}

export interface BatteryData {
  socActual: number;
  socHighLimit: number;
  socLowLimit: number;
  hvVoltage: number;
  hvCurrent: number;
  hvPower: number;
  cellVoltageMax: number;
  cellVoltageMin: number;
  cellVoltageAvg: number;
  batteryTemp: number;
  chargerTemp: number;
}

export interface ChargingData {
  isCharging: boolean;
  isPluggedIn: boolean;
  isReadyToCharge: boolean;
  chargeMode: 'AC' | 'DC' | 'none';
  acVoltagePhase1: number;
  acCurrentPhase1: number;
  dcVoltage: number;
  dcCurrent: number;
  dcVoltageLimit: number;
  dcCurrentLimit: number;
  chargeCableCapacity: number;
  pilotSignal: number;
  chargeError: number;
  interruptionReason: number;
  deratingReason: number;
}

export interface VehicleData {
  speed: number;
  rangeBC: number;
  rangeComfort: number;
  rangeEcoPro: number;
  rangeEcoProPlus: number;
  odometer: number;
  outsideTemp: number;
  cabinTemp: number;
  motorTemp: number;
  coolantTemp: number;
  tripConsumption: number;
}

export interface DiagnosticTroubleCode {
  code: string;
  description: string;
  module: string;
}

export interface ChargeSession {
  id: string;
  startTime: Date;
  endTime: Date | null;
  startSOC: number;
  endSOC: number | null;
  peakPower: number;
  totalEnergy: number;
  avgCurrent: number;
  maxCurrent: number;
  interruptions: number;
  completed: boolean;
}

export type ChargeState = 'idle' | 'charging' | 'interrupted' | 'complete' | 'unknown';

export type ConnectionState = 'disconnected' | 'scanning' | 'connecting' | 'connected';

export interface AppSettings {
  chargeTargetSOC: number;
  notificationsEnabled: boolean;
  notifyChargeComplete: boolean;
  notifyChargeInterrupted: boolean;
  notifyLow12V: boolean;
  notifyDisconnect: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  pollingIntervalMs: number;
  theme: 'light' | 'dark' | 'system';
  unitSystem: 'metric' | 'imperial';
}
