import { create } from 'zustand';
import { BatteryData, ChargingData, VehicleData, ChargeState, ChargeSession } from '../types';

interface BatteryState {
  battery: BatteryData;
  charging: ChargingData;
  vehicle: VehicleData;
  chargeState: ChargeState;
  chargeSessions: ChargeSession[];
  currentSessionStart: Date | null;
  is12VLow: boolean;
  lastUpdated: Date | null;

  updateBattery: (data: Partial<BatteryData>) => void;
  updateCharging: (data: Partial<ChargingData>) => void;
  updateVehicle: (data: Partial<VehicleData>) => void;
  setChargeState: (state: ChargeState) => void;
  setCurrentSessionStart: (date: Date | null) => void;
  addChargeSession: (session: ChargeSession) => void;
  updateLastChargeSession: (updates: Partial<ChargeSession>) => void;
  set12VLow: (value: boolean) => void;
  reset: () => void;
}

const defaultBattery: BatteryData = {
  socActual: 0,
  socHighLimit: 100,
  socLowLimit: 0,
  hvVoltage: 0,
  hvCurrent: 0,
  hvPower: 0,
  cellVoltageMax: 0,
  cellVoltageMin: 0,
  cellVoltageAvg: 0,
  batteryTemp: 0,
  chargerTemp: 0,
};

const defaultCharging: ChargingData = {
  isCharging: false,
  isPluggedIn: false,
  isReadyToCharge: false,
  chargeMode: 'none',
  acVoltagePhase1: 0,
  acCurrentPhase1: 0,
  dcVoltage: 0,
  dcCurrent: 0,
  dcVoltageLimit: 0,
  dcCurrentLimit: 0,
  chargeCableCapacity: 0,
  pilotSignal: 0,
  chargeError: 0,
  interruptionReason: 0,
  deratingReason: 0,
};

const defaultVehicle: VehicleData = {
  speed: 0,
  rangeBC: 0,
  rangeComfort: 0,
  rangeEcoPro: 0,
  rangeEcoProPlus: 0,
  odometer: 0,
  outsideTemp: 0,
  cabinTemp: 0,
  motorTemp: 0,
  coolantTemp: 0,
  tripConsumption: 0,
};

export const useBatteryStore = create<BatteryState>((set, get) => ({
  battery: defaultBattery,
  charging: defaultCharging,
  vehicle: defaultVehicle,
  chargeState: 'unknown',
  chargeSessions: [],
  currentSessionStart: null,
  is12VLow: false,
  lastUpdated: null,

  updateBattery: (data) =>
    set((state) => ({
      battery: { ...state.battery, ...data },
      lastUpdated: new Date(),
    })),

  updateCharging: (data) =>
    set((state) => ({
      charging: { ...state.charging, ...data },
      lastUpdated: new Date(),
    })),

  updateVehicle: (data) =>
    set((state) => ({
      vehicle: { ...state.vehicle, ...data },
      lastUpdated: new Date(),
    })),

  setChargeState: (chargeState) => set({ chargeState }),

  setCurrentSessionStart: (date) => set({ currentSessionStart: date }),

  addChargeSession: (session) =>
    set((state) => ({
      chargeSessions: [session, ...state.chargeSessions].slice(0, 100),
    })),

  updateLastChargeSession: (updates) =>
    set((state) => {
      const sessions = [...state.chargeSessions];
      if (sessions.length > 0) {
        sessions[0] = { ...sessions[0], ...updates };
      }
      return { chargeSessions: sessions };
    }),

  set12VLow: (value) => set({ is12VLow: value }),

  reset: () =>
    set({
      battery: defaultBattery,
      charging: defaultCharging,
      vehicle: defaultVehicle,
      chargeState: 'unknown',
      is12VLow: false,
      lastUpdated: null,
    }),
}));
