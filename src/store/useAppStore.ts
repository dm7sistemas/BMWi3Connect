import { create } from 'zustand';
import { ConnectionState, VeepeakDevice, AppSettings } from '../types';
import { DEFAULT_SETTINGS } from '../utils/constants';

interface AppState {
  connectionState: ConnectionState;
  scanning: boolean;
  discoveredDevices: VeepeakDevice[];
  connectedDevice: VeepeakDevice | null;
  settings: AppSettings;
  isInitialized: boolean;
  error: string | null;

  setConnectionState: (state: ConnectionState) => void;
  setScanning: (scanning: boolean) => void;
  addDiscoveredDevice: (device: VeepeakDevice) => void;
  clearDiscoveredDevices: () => void;
  setConnectedDevice: (device: VeepeakDevice | null) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  setInitialized: (value: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  connectionState: 'disconnected',
  scanning: false,
  discoveredDevices: [],
  connectedDevice: null,
  settings: DEFAULT_SETTINGS,
  isInitialized: false,
  error: null,

  setConnectionState: (state) => set({ connectionState: state }),

  setScanning: (scanning) => set({ scanning }),

  addDiscoveredDevice: (device) => {
    const devices = get().discoveredDevices;
    const exists = devices.some((d) => d.id === device.id);
    if (!exists) {
      set({ discoveredDevices: [...devices, device] });
    }
  },

  clearDiscoveredDevices: () => set({ discoveredDevices: [] }),

  setConnectedDevice: (device) => set({ connectedDevice: device }),

  updateSettings: (newSettings) =>
    set((state) => ({
      settings: { ...state.settings, ...newSettings },
    })),

  setInitialized: (value) => set({ isInitialized: value }),

  setError: (error) => set({ error }),

  reset: () =>
    set({
      connectionState: 'disconnected',
      scanning: false,
      discoveredDevices: [],
      connectedDevice: null,
      error: null,
    }),
}));
