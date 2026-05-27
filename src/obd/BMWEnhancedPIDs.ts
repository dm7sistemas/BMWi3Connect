import { obdService } from './OBDService';
import { parseEnhancedPID } from './PIDParser';
import { BMW_ENHANCED_PIDS_LIST } from '../utils/constants';
import { BatteryData, ChargingData, VehicleData } from '../types';
import { calculatePower } from '../utils/format';

export async function readBatteryData(): Promise<Partial<BatteryData>> {
  const data: Partial<BatteryData> = {};

  const pidResults = await Promise.allSettled(
    BMW_ENHANCED_PIDS_LIST.map(async (pid) => {
      const response = await obdService.requestEnhancedPID(
        pid.sourceAddress,
        pid.destinationAddress,
        pid.dataIdentifier,
      );
      if (response) {
        const result = parseEnhancedPID(response, pid.dataIdentifier, pid.bytes, pid.formula);
        return { id: pid.id, result };
      }
      return { id: pid.id, result: null };
    }),
  );

  for (const result of pidResults) {
    if (result.status === 'fulfilled' && result.value.result) {
      const { id } = result.value;
      const value = result.value.result.value;

      switch (id) {
        case 'SOC_actual':
          data.socActual = value;
          break;
        case 'HV_battery_voltage':
          data.hvVoltage = value;
          break;
        case 'HV_battery_current':
          data.hvCurrent = value;
          break;
        case 'battery_temp':
          data.batteryTemp = value;
          break;
        case 'charger_temp':
          data.chargerTemp = value;
          break;
        case 'cell_voltage_max':
          data.cellVoltageMax = value;
          break;
        case 'cell_voltage_min':
          data.cellVoltageMin = value;
          break;
        case 'cell_voltage_avg':
          data.cellVoltageAvg = value;
          break;
        case 'soc_high_limit':
          data.socHighLimit = value;
          break;
        case 'soc_low_limit':
          data.socLowLimit = value;
          break;
      }
    }
  }

  if (data.hvVoltage && data.hvCurrent) {
    data.hvPower = calculatePower(data.hvVoltage, data.hvCurrent);
  }

  return data;
}

export async function readChargingData(): Promise<Partial<ChargingData>> {
  const data: Partial<ChargingData> = {};

  const pidResults = await Promise.allSettled(
    BMW_ENHANCED_PIDS_LIST.map(async (pid) => {
      const response = await obdService.requestEnhancedPID(
        pid.sourceAddress,
        pid.destinationAddress,
        pid.dataIdentifier,
      );
      if (response) {
        const result = parseEnhancedPID(response, pid.dataIdentifier, pid.bytes, pid.formula);
        return { id: pid.id, result };
      }
      return { id: pid.id, result: null };
    }),
  );

  for (const result of pidResults) {
    if (result.status === 'fulfilled' && result.value.result) {
      const { id } = result.value;
      const value = result.value.result.value;

      switch (id) {
        case 'DC_voltage':
          data.dcVoltage = value;
          break;
        case 'DC_current':
          data.dcCurrent = value;
          break;
        case 'charge_plug_status':
          data.isPluggedIn = value === 1;
          break;
        case 'charging_status':
          data.isCharging = value === 1;
          break;
      }
    }
  }

  return data;
}

export async function readVehicleData(): Promise<Partial<VehicleData>> {
  const data: Partial<VehicleData> = {};

  try {
    const speedResponse = await obdService.requestStandardPID('0D');
    if (speedResponse) {
      const parsed = parseEnhancedPID(speedResponse, '0D', 1, 'A');
      if (parsed) { data.speed = parsed.value; }
    }
  } catch {}

  const pidResults = await Promise.allSettled(
    BMW_ENHANCED_PIDS_LIST.map(async (pid) => {
      const response = await obdService.requestEnhancedPID(
        pid.sourceAddress,
        pid.destinationAddress,
        pid.dataIdentifier,
      );
      if (response) {
        const result = parseEnhancedPID(response, pid.dataIdentifier, pid.bytes, pid.formula);
        return { id: pid.id, result };
      }
      return { id: pid.id, result: null };
    }),
  );

  for (const result of pidResults) {
    if (result.status === 'fulfilled' && result.value.result) {
      const { id } = result.value;
      const value = result.value.result.value;

      switch (id) {
        case 'range_bc':
          data.rangeBC = value;
          break;
      }
    }
  }

  return data;
}
