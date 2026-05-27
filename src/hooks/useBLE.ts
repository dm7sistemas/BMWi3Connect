import { useEffect, useCallback, useRef } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import { bleManager } from '../ble/BLEManager';
import { useAppStore } from '../store/useAppStore';
import { notificationService } from '../notifications/NotificationService';
import { VeepeakDevice } from '../types';

export function useBLE() {
  const store = useAppStore();
  const initializedRef = useRef(false);

  const requestAndroidPermissions = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') { return true; }

    try {
      const apiLevel = Platform.Version;
      const targets = [];

      if (apiLevel >= 31) {
        targets.push(
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        );
      } else {
        targets.push(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
      }

      targets.push(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);

      const granted = await PermissionsAndroid.requestMultiple(targets);

      const allGranted = Object.values(granted).every(
        (status) => status === PermissionsAndroid.RESULTS.GRANTED,
      );

      return allGranted;
    } catch {
      return false;
    }
  }, []);

  const initialize = useCallback(async (): Promise<boolean> => {
    if (initializedRef.current) { return true; }

    const permissionsGranted = await requestAndroidPermissions();
    if (!permissionsGranted) {
      store.setError('Permissions not granted');
      return false;
    }

    const bluetoothOn = await bleManager.checkBluetoothState();
    if (!bluetoothOn) {
      store.setError('Bluetooth is off. Please enable Bluetooth.');
      return false;
    }

    bleManager.setOnStateChange((state) => {
      if (state !== 'PoweredOn') {
        store.setConnectionState('disconnected');
      }
    });

    bleManager.setOnDeviceFound((device: VeepeakDevice) => {
      store.addDiscoveredDevice(device);
    });

    bleManager.setOnConnection((state) => {
      store.setConnectionState(state);
      if (state === 'disconnected') {
        store.setConnectedDevice(null);
        notificationService.showDisconnectedNotification();
      }
    });

    initializedRef.current = true;
    store.setInitialized(true);
    return true;
  }, [requestAndroidPermissions, store]);

  const startScan = useCallback(() => {
    store.clearDiscoveredDevices();
    store.setScanning(true);
    bleManager.startScan();
  }, [store]);

  const stopScan = useCallback(() => {
    store.setScanning(false);
    bleManager.stopScan();
  }, [store]);

  const connect = useCallback(
    async (deviceId: string, deviceName: string | null) => {
      store.setError(null);
      const success = await bleManager.connect(deviceId);
      if (success) {
        store.setConnectedDevice({
          id: deviceId,
          name: deviceName || 'VEEPEAK',
          rssi: null,
          isConnected: true,
        });
      } else {
        store.setError('Failed to connect to device');
      }
      return success;
    },
    [store],
  );

  const disconnect = useCallback(async () => {
    await bleManager.disconnect();
    store.reset();
  }, [store]);

  useEffect(() => {
    return () => {
      bleManager.destroy();
    };
  }, []);

  return {
    initialize,
    startScan,
    stopScan,
    connect,
    disconnect,
    connectionState: store.connectionState,
    scanning: store.scanning,
    discoveredDevices: store.discoveredDevices,
    connectedDevice: store.connectedDevice,
    isInitialized: store.isInitialized,
    error: store.error,
  };
}
