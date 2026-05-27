import { useEffect, useCallback, useRef } from 'react';
import { obdService } from '../obd/OBDService';
import { batteryMonitor } from '../battery/BatteryMonitor';
import { chargeDetector } from '../battery/ChargeDetector';
import { chargeAlerts } from '../notifications/ChargeAlerts';
import { useAppStore } from '../store/useAppStore';
import { useBatteryStore } from '../store/useBatteryStore';
import { connectionState } from '../types';

export function useOBD() {
  const appStore = useAppStore();
  const batteryStore = useBatteryStore();
  const initializedRef = useRef(false);

  const initialize = useCallback(async (): Promise<boolean> => {
    if (initializedRef.current) { return true; }

    const success = await obdService.initialize();
    if (!success) {
      appStore.setError('Failed to initialize OBD connection');
      return false;
    }

    chargeDetector.setChargeTarget(appStore.settings.chargeTargetSOC);

    chargeDetector.setOnStateChange((newState, previousState, details) => {
      batteryStore.setChargeState(newState);
      chargeAlerts.handleChargeStateChange(newState, previousState, details.soc);
    });

    batteryMonitor.setOnUpdate(({ battery, charging, vehicle }) => {
      if (battery.socActual !== undefined) {
        batteryStore.updateBattery(battery);
      }
      if (charging.dcCurrent !== undefined) {
        batteryStore.updateCharging(charging);
      }
      if (vehicle.speed !== undefined) {
        batteryStore.updateVehicle(vehicle);
      }

      chargeDetector.update(battery, charging);
    });

    initializedRef.current = true;
    return true;
  }, [appStore, batteryStore]);

  const startMonitoring = useCallback(() => {
    batteryMonitor.setPollingInterval(appStore.settings.pollingIntervalMs);
    batteryMonitor.start();
  }, [appStore.settings.pollingIntervalMs]);

  const stopMonitoring = useCallback(() => {
    batteryMonitor.stop();
  }, []);

  const toggleMonitoring = useCallback(
    (start: boolean) => {
      if (start) {
        startMonitoring();
      } else {
        stopMonitoring();
      }
    },
    [startMonitoring, stopMonitoring],
  );

  const isMonitoring = useCallback((): boolean => {
    return batteryMonitor.isActive();
  }, []);

  const readDTC = useCallback(async (): Promise<string | null> => {
    return obdService.readDTCs();
  }, []);

  const clearDTC = useCallback(async (): Promise<string | null> => {
    return obdService.clearDTCs();
  }, []);

  const getVehicleInfo = useCallback(async () => {
    return obdService.getVehicleInfo();
  }, []);

  useEffect(() => {
    return () => {
      batteryMonitor.stop();
    };
  }, []);

  return {
    initialize,
    startMonitoring,
    stopMonitoring,
    toggleMonitoring,
    isMonitoring,
    readDTC,
    clearDTC,
    getVehicleInfo,
  };
}
