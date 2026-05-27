# Architecture

## Project Structure

```
BMWi3Connect/
├── src/
│   ├── ble/                 # BLE communication layer
│   │   ├── BLEManager.ts    # Singleton BLE manager (scan, connect, disconnect)
│   │
│   ├── obd/                 # OBD-II protocol layer
│   │   ├── OBDService.ts        # ELM327 AT commands + ISO-TP protocol
│   │   ├── PIDParser.ts         # Parse raw OBD responses into values
│   │   └── BMWEnhancedPIDs.ts   # BMW-specific Service 0x22 PIDs
│   │
│   ├── battery/             # Battery & charging monitoring
│   │   ├── BatteryMonitor.ts    # Polling loop for periodic data reads
│   │   └── ChargeDetector.ts    # Charge state machine (idle/charging/interrupted/complete)
│   │
│   ├── notifications/       # Local notification system
│   │   ├── NotificationService.ts  # @notifee setup and display functions
│   │   └── ChargeAlerts.ts        # Alert logic (when to notify)
│   │
│   ├── screens/             # UI Screens
│   │   ├── HomeScreen.tsx       # Main screen with connection + battery overview
│   │   ├── DashboardScreen.tsx  # Detailed vehicle statistics
│   │   ├── ChargingScreen.tsx   # Charging-specific view with ETA
│   │   ├── DiagnosticsScreen.tsx # DTC reader/clearer
│   │   ├── HistoryScreen.tsx    # Past charge sessions
│   │   └── SettingsScreen.tsx   # App configuration
│   │
│   ├── components/          # Reusable UI components
│   │   ├── BatteryGauge.tsx     # SOC circular gauge
│   │   ├── ChargingStatus.tsx   # Status card (charging/interrupted/complete)
│   │   ├── BatteryStats.tsx     # Grid of battery metrics
│   │   └── ConnectionCard.tsx   # BLE connection status + connect/disconnect
│   │
│   ├── hooks/               # Custom React hooks
│   │   ├── useBLE.ts           # BLE lifecycle (permissions, scan, connect)
│   │   └── useOBD.ts           # OBD lifecycle (init, monitor, stop)
│   │
│   ├── store/               # Zustand state management
│   │   ├── useAppStore.ts      # Connection state, settings, errors
│   │   └── useBatteryStore.ts  # Battery, charging, vehicle data
│   │
│   ├── utils/               # Utilities
│   │   ├── constants.ts        # App constants, PIDs, defaults
│   │   └── format.ts           # Formatting helpers
│   │
│   ├── types/               # TypeScript interfaces
│   │   └── index.ts
│   │
│   └── navigation/
│       └── AppNavigator.tsx    # Bottom tab navigation
│
├── docs/                    # Documentation
├── App.tsx                  # Root component with providers
├── index.js                 # Entry point
└── package.json
```

## Data Flow

```
VEEPEAK OBDCheck BLE+
        │
        ▼  (BLE 4.0)
┌─────────────────┐
│  BLEManager.ts  │  (react-native-ble-plx)
│  scan, connect, │
│  read, write    │
└────────┬────────┘
         │
         ▼  (raw hex strings)
┌─────────────────┐
│  OBDService.ts  │  (ELM327 AT commands)
│  ATZ, ATSP0,    │
│  AT H, ISO-TP   │
└────────┬────────┘
         │
         ▼  (ISO-TP frames)
┌─────────────────────────┐
│  BMWEnhancedPIDs.ts     │
│  Service 0x22 requests  │
│  CAN ID: 0x600 + addr   │
└────────┬────────────────┘
         │
         ▼  (parsed PID values)
┌──────────────────────────────┐
│  BatteryMonitor.ts           │  ← polling loop
│  ChargeDetector.ts           │  ← state machine
└────────┬─────────────────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌─────────┐ ┌────────────────┐
│ Zustand │ │ Notification   │
│ Stores  │ │ Service        │
└────┬────┘ └────────────────┘
     │
     ▼
┌─────────┐
│ Screens │
└─────────┘
```

## BMW i3 OBD-II Communication Protocol

### Standard OBD-II (Service 0x01)
- Works through ZGM (Central Gateway Module)
- CAN ID: 0x7DF (request), 0x7E8 (response)
- Example: Request coolant temp → `01 05` → Response: `41 05 79` → 81°C

### BMW Enhanced (Service 0x22 / UDS)
- Uses ISO 15765-2 (ISO-TP) with extended addressing
- CAN ID base: 0x600
- Request: 0x600 + Source Address (0xF1 for OBD)
- Response: 0x600 + Destination Address (0x12 for ZGM)
- Destination address prepended to payload:
  ```
  Request:  CAN ID 0x6F1  Payload: 12 03 22 43 00
  Response: CAN ID 0x612  Payload: F1 05 62 43 00 0D BA
  ```

### ELM327 Initialization Sequence
```
ATZ          → Reset
ATE0         → Echo off
ATL0         → Linefeeds off
ATS0         → Spaces off
ATST10       → Timeout
ATAT1        → Adaptive timing
ATSP6        → Protocol: ISO 15765-4 CAN (11 bit)
ATH1         → Headers on
```

## Charge Detection State Machine

```
         ┌──────────────────────────────────────┐
         │                                      │
         ▼                                      │
    ┌─────────┐     current > 0.5A      ┌───────────┐
    │  IDLE   │ ───────────────────────► │ CHARGING  │
    │         │                          │           │
    └────┬────┘                          └─────┬─────┘
         │                                    │
         │ current = 0 & soc < target         │ soc >= target
         ▼                                    ▼
    ┌─────────────┐                    ┌───────────┐
    │ INTERRUPTED │                    │ COMPLETE  │
    │ NOTIFY!     │                    │ NOTIFY    │
    └─────────────┘                    └───────────┘
```

## Key BMW i3 CAN IDs (from OVMS project)

- **BMS (Battery Management System)**: CAN ID 0x61A
- **SME (Battery Monitoring Unit)**: CAN ID 0x660, 0x662
- **LIM (Charge Control)**: CAN ID 0x59C, 0x596
- **ZGM (Gateway)**: Address 0x12
- **OBD Port**: Address 0xF1

> Note: The exact Service 0x22 data identifiers need to be confirmed with experimental testing on the actual vehicle. The values in `constants.ts` are based on OVMS documentation and may require adjustment.
