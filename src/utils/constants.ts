export const APP_NAME = 'BMW i3 Connect';
export const APP_VERSION = '0.1.0';

export const VEEPEAK_BLE_SERVICE_UUID = '0000fff0-0000-1000-8000-00805f9b34fb';
export const VEEPEAK_BLE_CHARACTERISTIC_UUID_TX = '0000fff1-0000-1000-8000-00805f9b34fb';
export const VEEPEAK_BLE_CHARACTERISTIC_UUID_RX = '0000fff2-0000-1000-8000-00805f9b34fb';

export const VEEPEAK_DEVICE_NAME = 'VEEPEAK';
export const SCAN_TIMEOUT_MS = 10000;
export const RECONNECT_INTERVAL_MS = 5000;
export const DEFAULT_POLLING_INTERVAL_MS = 5000;

export const OBD_SUCCESS = 'OK';
export const ELM327_PROTOCOL_AUTO = 'ATSP0';
export const ELM327_PROTOCOL_ISO_15765_11BIT = 'ATSP6';
export const ELM327_PROTOCOL_ISO_15765_29BIT = 'ATSP7';
export const ELM327_HEADER_OFF = 'ATH0';
export const ELM327_HEADER_ON = 'ATH1';
export const ELM327_ECHO_OFF = 'ATE0';
export const ELM327_LINEFEED_OFF = 'ATL0';
export const ELM327_TIMEOUT = 'ATST10';
export const ELM327_ADAPTIVE_TIMING = 'ATAT1';
export const ELM327_RESET = 'ATZ';

export const BMW_CAN_ID_BASE = 0x600;
export const BMW_ZGM_ADDRESS = 0x12;
export const BMW_OBD_ADDRESS = 0xF1;

export const SERVICE_OBD_STANDARD = 0x01;
export const SERVICE_OBD_ENHANCED = 0x22;

export const STANDARD_PIDS = {
  supportedPIDs01: { id: '00', name: 'Supported PIDs 0-31', bytes: 4, formula: 'hex' },
  monitorStatus: { id: '01', name: 'Monitor Status', bytes: 4, formula: 'bitmask' },
  coolantTemp: { id: '05', name: 'Engine Coolant Temp', bytes: 1, formula: 'A-40', unit: '°C' },
  engineRPM: { id: '0C', name: 'Engine RPM', bytes: 2, formula: '((A*256)+B)/4', unit: 'rpm' },
  vehicleSpeed: { id: '0D', name: 'Vehicle Speed', bytes: 1, formula: 'A', unit: 'km/h' },
  intakeAirTemp: { id: '0F', name: 'Intake Air Temp', bytes: 1, formula: 'A-40', unit: '°C' },
  throttlePosition: { id: '11', name: 'Throttle Position', bytes: 1, formula: 'A*100/255', unit: '%' },
  batteryVoltage: { id: '42', name: 'Battery Voltage', bytes: 2, formula: '((A*256)+B)/1000', unit: 'V' },
};

export const BMW_ENHANCED_PIDS_LIST = [
  {
    id: 'DC_voltage',
    name: 'DC Charging Voltage',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x43',
    bytes: 2,
    formula: '((A*256)+B)*0.1',
    unit: 'V',
  },
  {
    id: 'DC_current',
    name: 'DC Charging Current',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x44',
    bytes: 2,
    formula: '((A*256)+B)*0.1',
    unit: 'A',
  },
  {
    id: 'SOC_actual',
    name: 'Actual State of Charge',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x45',
    bytes: 1,
    formula: 'A*0.5',
    unit: '%',
  },
  {
    id: 'HV_battery_voltage',
    name: 'HV Battery Voltage',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x46',
    bytes: 2,
    formula: '((A*256)+B)*0.1',
    unit: 'V',
  },
  {
    id: 'HV_battery_current',
    name: 'HV Battery Current',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x47',
    bytes: 2,
    formula: '((A*256)+B)*0.1',
    unit: 'A',
  },
  {
    id: 'battery_temp',
    name: 'Battery Temperature',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x48',
    bytes: 1,
    formula: 'A-40',
    unit: '°C',
  },
  {
    id: 'charger_temp',
    name: 'Charger Temperature',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x49',
    bytes: 1,
    formula: 'A-40',
    unit: '°C',
  },
  {
    id: 'range_bc',
    name: 'Range (Trip Computer)',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x4A',
    bytes: 2,
    formula: '((A*256)+B)*0.1',
    unit: 'km',
  },
  {
    id: 'charge_plug_status',
    name: 'Charge Plug Status',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x4B',
    bytes: 1,
    formula: 'A',
    unit: '',
  },
  {
    id: 'charging_status',
    name: 'Charging Status',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x4C',
    bytes: 1,
    formula: 'A',
    unit: '',
  },
  {
    id: 'cell_voltage_max',
    name: 'Max Cell Voltage',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x4D',
    bytes: 2,
    formula: '((A*256)+B)/10000',
    unit: 'V',
  },
  {
    id: 'cell_voltage_min',
    name: 'Min Cell Voltage',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x4E',
    bytes: 2,
    formula: '((A*256)+B)/10000',
    unit: 'V',
  },
  {
    id: 'cell_voltage_avg',
    name: 'Avg Cell Voltage',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x4F',
    bytes: 2,
    formula: '((A*256)+B)/10000',
    unit: 'V',
  },
  {
    id: 'soc_high_limit',
    name: 'SOC High Limit',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x50',
    bytes: 1,
    formula: 'A*0.5',
    unit: '%',
  },
  {
    id: 'soc_low_limit',
    name: 'SOC Low Limit',
    sourceAddress: 0xF1,
    destinationAddress: 0x12,
    dataIdentifier: '0x51',
    bytes: 1,
    formula: 'A*0.5',
    unit: '%',
  },
];

export const DEFAULT_SETTINGS = {
  chargeTargetSOC: 80,
  notificationsEnabled: true,
  notifyChargeComplete: true,
  notifyChargeInterrupted: true,
  notifyLow12V: true,
  notifyDisconnect: true,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  pollingIntervalMs: 5000,
  theme: 'system' as const,
  unitSystem: 'metric' as const,
};
