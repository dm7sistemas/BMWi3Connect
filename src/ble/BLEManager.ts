import { BleManager, Device, Characteristic } from 'react-native-ble-plx';

import { VeepeakDevice, ConnectionState } from '../types';
import { VEEPEAK_DEVICE_NAME, SCAN_TIMEOUT_MS, RECONNECT_INTERVAL_MS } from '../utils/constants';

type BLEStateListener = (state: string) => void;
type DeviceFoundListener = (device: VeepeakDevice) => void;
type ConnectionListener = (state: ConnectionState) => void;

class BLEManagerSingleton {
  private manager: BleManager;
  private connectedDevice: Device | null = null;
  private txCharacteristic: Characteristic | null = null;
  private rxCharacteristic: Characteristic | null = null;
  private onStateChangeListener: BLEStateListener | null = null;
  private onDeviceFoundListener: DeviceFoundListener | null = null;
  private onConnectionListener: ConnectionListener | null = null;
  private isScanning = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.manager = new BleManager();
  }

  getManager(): BleManager {
    return this.manager;
  }

  getConnectedDevice(): Device | null {
    return this.connectedDevice;
  }

  getCharacteristics() {
    return { tx: this.txCharacteristic, rx: this.rxCharacteristic };
  }

  setOnStateChange(listener: BLEStateListener): void {
    this.onStateChangeListener = listener;
    this.manager.onStateChange((state) => {
      if (this.onStateChangeListener) {
        this.onStateChangeListener(state);
      }
    }, true);
  }

  setOnDeviceFound(listener: DeviceFoundListener): void {
    this.onDeviceFoundListener = listener;
  }

  setOnConnection(listener: ConnectionListener): void {
    this.onConnectionListener = listener;
  }

  async checkBluetoothState(): Promise<boolean> {
    const state = await this.manager.state();
    return state === 'PoweredOn';
  }

  async requestPermissions(): Promise<boolean> {
    try {
      const granted = await this.manager.requestMTUForDevice(512);
      return !!granted;
    } catch {
      return false;
    }
  }

  startScan(): void {
    if (this.isScanning) { return; }
    this.isScanning = true;

    if (this.onConnectionListener) {
      this.onConnectionListener('scanning');
    }

    this.manager.startDeviceScan(
      null,
      null,
      (error, scannedDevice) => {
        if (error) {
          this.stopScan();
          return;
        }

        if (scannedDevice && scannedDevice.name && scannedDevice.name.includes(VEEPEAK_DEVICE_NAME)) {
          const device: VeepeakDevice = {
            id: scannedDevice.id,
            name: scannedDevice.name,
            rssi: scannedDevice.rssi,
            isConnected: false,
          };

          if (this.onDeviceFoundListener) {
            this.onDeviceFoundListener(device);
          }
        }
      },
    );

    setTimeout(() => this.stopScan(), SCAN_TIMEOUT_MS);
  }

  stopScan(): void {
    this.isScanning = false;
    this.manager.stopDeviceScan();
  }

  async connect(deviceId: string): Promise<boolean> {
    try {
      if (this.onConnectionListener) {
        this.onConnectionListener('connecting');
      }

      const device = await this.manager.connectToDevice(deviceId);
      this.connectedDevice = device;

      await device.discoverAllServicesAndCharacteristics();

      const services = await device.services();
      for (const service of services) {
        const characteristics = await service.characteristics();
        for (const char of characteristics) {
          if (char.uuid.toUpperCase().includes('FFF1')) {
            this.txCharacteristic = char;
          }
          if (char.uuid.toUpperCase().includes('FFF2')) {
            this.rxCharacteristic = char;
          }
        }
      }

      if (this.onConnectionListener) {
        this.onConnectionListener('connected');
      }

      this.startMonitoringDisconnection(device);
      return true;
    } catch (error) {
      if (this.onConnectionListener) {
        this.onConnectionListener('disconnected');
      }
      return false;
    }
  }

  async disconnect(): Promise<void> {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.connectedDevice) {
      try {
        await this.connectedDevice.cancelConnection();
      } catch {}
      this.connectedDevice = null;
      this.txCharacteristic = null;
      this.rxCharacteristic = null;

      if (this.onConnectionListener) {
        this.onConnectionListener('disconnected');
      }
    }
  }

  private startMonitoringDisconnection(device: Device): void {
    device.onDisconnected((_err, _dev) => {
      this.connectedDevice = null;
      this.txCharacteristic = null;
      this.rxCharacteristic = null;

      if (this.onConnectionListener) {
        this.onConnectionListener('disconnected');
      }

      this.scheduleReconnect(device.id);
    });
  }

  private scheduleReconnect(deviceId: string): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    this.reconnectTimer = setTimeout(() => {
      this.connect(deviceId);
    }, RECONNECT_INTERVAL_MS);
  }

  async sendCommand(command: string): Promise<string | null> {
    if (!this.txCharacteristic || !this.connectedDevice) {
      return null;
    }

    try {
      const base64 = btoa(command);
      await this.txCharacteristic.writeWithResponse(base64);
      return command;
    } catch {
      return null;
    }
  }

  async readResponse(timeoutMs = 1000): Promise<string | null> {
    if (!this.rxCharacteristic || !this.connectedDevice) {
      return null;
    }

    try {
      const characteristic = await this.rxCharacteristic.read();
      if (characteristic.value) {
        const raw = atob(characteristic.value);
        let hex = '';
        for (let i = 0; i < raw.length; i++) {
          hex += raw.charCodeAt(i).toString(16).padStart(2, '0');
        }
        return hex.toUpperCase();
      }
      return null;
    } catch {
      return null;
    }
  }

  async sendOBDCommand(command: string): Promise<string | null> {
    await this.sendCommand(command + '\r');
    await new Promise((r) => setTimeout(r, 100));
    return this.readResponse();
  }

  destroy(): void {
    this.stopScan();
    this.disconnect();
    this.manager.destroy();
  }
}

export const bleManager = new BLEManagerSingleton();
