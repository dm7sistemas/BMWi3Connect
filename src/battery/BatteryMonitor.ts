import { BatteryData, ChargingData, VehicleData } from '../types';
import { readBatteryData, readChargingData, readVehicleData } from '../obd/BMWEnhancedPIDs';
import { DEFAULT_POLLING_INTERVAL_MS } from '../utils/constants';

type BatteryUpdateListener = (data: {
  battery: Partial<BatteryData>;
  charging: Partial<ChargingData>;
  vehicle: Partial<VehicleData>;
}) => void;

class BatteryMonitorSingleton {
  private pollingInterval: ReturnType<typeof setInterval> | null = null;
  private onUpdateListener: BatteryUpdateListener | null = null;
  private isRunning = false;
  private intervalMs = DEFAULT_POLLING_INTERVAL_MS;

  setOnUpdate(listener: BatteryUpdateListener): void {
    this.onUpdateListener = listener;
  }

  setPollingInterval(ms: number): void {
    this.intervalMs = ms;
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }

  start(): void {
    if (this.isRunning) { return; }
    this.isRunning = true;

    this.pollOnce();
    this.pollingInterval = setInterval(() => this.pollOnce(), this.intervalMs);
  }

  stop(): void {
    this.isRunning = false;
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  isActive(): boolean {
    return this.isRunning;
  }

  private async pollOnce(): Promise<void> {
    try {
      const [battery, charging, vehicle] = await Promise.all([
        readBatteryData(),
        readChargingData(),
        readVehicleData(),
      ]);

      if (this.onUpdateListener) {
        this.onUpdateListener({ battery, charging, vehicle });
      }
    } catch {}
  }
}

export const batteryMonitor = new BatteryMonitorSingleton();
