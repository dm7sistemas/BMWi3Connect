# BMW i3 Connect - Development Plan

## Overview

React Native app for iOS/Android that communicates with VEEPEAK OBDCheck BLE+ to monitor BMW i3 battery and charging status in real time.

## Features

### Phase 1 - Core OBD & BLE (Implemented)
- [x] BLE scanning, connection, and management
- [x] ELM327 protocol initialization
- [x] ISO-TP extended addressing for BMW Service 0x22
- [x] Standard OBD-II PIDs (speed, RPM, coolant temp)
- [x] Automatic reconnection on disconnect

### Phase 2 - HV Battery Monitoring (Implemented)
- [x] Actual State of Charge (SOC)
- [x] HV battery voltage & current
- [x] Cell voltage max/min/avg
- [x] Battery & charger temperature
- [x] SOC high/low limits

### Phase 3 - NOTIFICATIONS (Implemented)
- [x] **Charge interrupted** alert (critical!)
- [x] Charge complete notification
- [x] Charging started notification
- [x] Low 12V battery alert
- [x] BLE disconnection alert
- [x] Quiet hours support

### Phase 4 - Dashboard & Diagnostics (Implemented)
- [x] Real-time dashboard with key metrics
- [x] Charging screen with ETA
- [x] DTC reading and clearing
- [x] Charge session history
- [x] Settings configuration

### Phase 5 - Future Ideas (Not Yet Implemented)
- [ ] Vehicle tracking with GPS
- [ ] Export data to CSV/JSON
- [ ] Apple Watch / Wear OS companion
- [ ] Widget for iOS/Android home screen
- [ ] Dark/light theme toggle
- [ ] Pre-conditioning control
- [ ] Battery health over time (degradation tracking)
- [ ] Cloud sync for multiple vehicles
- [ ] Voice commands via Siri/Google Assistant
- [ ] Charging cost calculator
- [ ] Automated charge scheduling

## Technical Stack

| Component | Library |
|-----------|---------|
| BLE | react-native-ble-plx 3.5.1 |
| Navigation | @react-navigation 7.x |
| Notifications | @notifee/react-native |
| State | zustand |
| Storage | @react-native-async-storage |
| Charts | react-native-chart-kit |
| Icons | react-native-vector-icons |
| Animations | react-native-reanimated |

## BMW OBD Protocol

### Standard PIDs (Service 0x01)
Works through ZGM, standard CAN IDs 0x7DF/0x7E8.

### Enhanced PIDs (Service 0x22 / UDS)
- CAN ID base: 0x600
- Extended addressing: Source + Destination address in payload
- Multi-frame ISO-TP for responses > 24 bits
- Requires header configuration: ATSH

## Hardware

### VEEPEAK OBDCheck BLE+
- BLE 4.0, service UUID 0xFFF0
- Characteristics: TX 0xFFF1, RX 0xFFF2
- Compatible with BMW i3 (2008+)

### BMW i3
- 60Ah (18.2 kWh), 94Ah (27.2 kWh), or 120Ah (37.9 kWh)
- 12V AGM battery (20Ah) - prone to drain
- OBD port active ~40s after ignition off
- Wakes every ~30 min during charging

## Important Warnings

1. **OBD Alarm**: The i3 sounds alarm if adapter is plugged when locked.
   Solution: Disable via BimmerCode.
2. **12V Battery**: Unplug adapter if car idle >1 week to prevent drain.
3. **Charging Access**: Car only provides data intermittently during charging (every ~30 min).
4. **Multi-frame**: Standard ELM327 may not support ISO-TP multi-frame responses.

## Development

```bash
# Install dependencies
npm install

# Run on Android (device/emulator)
npx react-native run-android

# Run on iOS
npx react-native run-ios

# Start Metro
npm start
```
