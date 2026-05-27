# Research Notes: BMW i3 OBD-II

## Sources

1. **Open Vehicles Monitoring System (OVMS)** - docs.openvehicles.com
   - Open-source vehicle monitoring system
   - Supports BMW i3/i3s read-only mode
   - Source: https://github.com/openvehicles/Open-Vehicle-Monitoring-System-3

2. **The SECRET Ingredient!** - thesecretingredient.neocities.org
   - Detailed BMW CAN bus protocol analysis
   - Service 0x22 extended addressing format
   - Lua script for RaceCapture integration

3. **A Better Routeplanner Forum** - forum.abetterrouteplanner.com
   - Community decoding of i3 PIDs
   - ISO-TP init sequence for BMW i3

4. **Battery Emulator Wiki** - github.com/dalathegreat/Battery-Emulator
   - BMW i3 battery pack technical specs
   - CAN bus message analysis

## Vehicle Specifications

| Model | Battery | Capacity | Weight | Years |
|-------|---------|----------|--------|-------|
| i3 60Ah | 18.2 kWh | 60 Ah | 233 kg | 2013-2016 |
| i3 94Ah | 27.2 kWh | 94 Ah | 256 kg | 2017-2018 |
| i3 120Ah | 37.9 kWh | 120 Ah | 273 kg | 2019-2021 |

- HV Battery Voltage: 352V nominal
- 12V Battery: 20Ah AGM
- Motor: 125 kW (170 hp) hybrid synchronous

## Available Metrics (from OVMS)

### Battery
- `xi3.v.b.soc.actual` - Actual physical SOC (%)
- `xi3.v.b.soc.actual.highlimit` - Highest charge level (~93.7%)
- `xi3.v.b.soc.actual.lowlimit` - Minimum charge level (~10.5%)
- `xi3.v.b.p.ocv.avg` - Average cell OCV
- `xi3.v.b.p.ocv.max` - Max cell OCV
- `xi3.v.b.p.ocv.min` - Min cell OCV

### Charging (AC)
- `xi3.v.c.voltage.phase1/2/3` - AC input voltages
- `xi3.v.c.current.phase1/2/3` - AC input currents
- `xi3.v.c.voltage.dc` - DC charging voltage
- `xi3.v.c.current.dc` - DC charging current
- `xi3.v.c.pilotsignal` - EVSE pilot signal
- `xi3.v.c.chargecablecapacity` - Cable capacity
- `xi3.v.c.chargeplugstatus` - Plug connection status
- `xi3.v.c.readytocharge` - Ready to charge flag
- `xi3.v.c.chargeledstate` - LED ring color

### Charging (DC)
- `xi3.v.c.dc.inprogress` - DC charging flag
- `xi3.v.c.dc.plugconnected` - DC plug status
- `xi3.v.c.dc.contactorstatus` - HV contactor state
- `xi3.v.c.dc.chargevoltage` - DC charger voltage

### Errors & Interruptions
- `xi3.v.c.error` - Charging error codes
- `xi3.v.c.interruptionreasons` - Interruption reasons
- `xi3.v.c.deratingreasons` - Derating reasons
- `xi3.v.c.failsafetriggers` - Failsafe triggers

### Range
- `xi3.v.b.range.bc` - Trip computer range
- `xi3.v.b.range.comfort` - Comfort mode range
- `xi3.v.b.range.ecopro` - EcoPro mode range
- `xi3.v.b.range.ecoproplus` - EcoPro+ mode range

### General
- `xi3.s.pollermode` - 0=asleep, 1=awake, 2=driving, 3=charging
- `xi3.s.age` - Seconds since last data
- `xi3.v.p.tripconsumption` - Average consumption (Wh/km)

## VEEPEAK OBDCheck BLE+

- BLE 4.0 (Bluetooth Low Energy)
- Compatible with iOS and Android
- Works with BMW i3 (2008+)
- Service UUID: 0xFFF0
- Characteristic TX: 0xFFF1
- Characteristic RX: 0xFFF2
- Recommended apps: Car Scanner ELM OBD2, BimmerLink, OBD Fusion
- For EVs: use Car Scanner ELM OBD2 with appropriate profile

## Warnings

1. **OBD Alarm**: i3 sounds alarm if OBD adapter is plugged in when locked.
   - Fix: Disable with BimmerCode
2. **12V Battery Drain**: 20Ah AGM battery can drain if adapter left plugged in.
   - Recommendation: Unplug if car is idle for >1 week
3. **Intermittent Access**: Car only responds ~40s after ignition off.
   - During charging: wakes every ~30 minutes for brief periods
4. **ELM327 Limitations**: Standard ELM327 may not support ISO-TP multi-frame.
   - VEEPEAK BLE+ supports enhanced protocols

## Required ELM327 Configuration for BMW

```
ATZ                  → Reset (wait 2s)
ATE0                 → Echo OFF
ATL0                 → Linefeeds OFF
ATSP6                → Protocol: ISO 15765-4 CAN (11 bit ID)
ATH1                 → Show CAN headers
ATST10               → Set timeout
ATAT1                → Adaptive timing ON
```

For Service 0x22 (BMW Enhanced):
```
ATSH6F1              → Set header to 0x6F1 (0x600 + OBD address 0xF1)
12 03 22 43 00       → Send to ZGM (0x12), Service 0x22, PID 0x4300
```

## Development Commands

```bash
# Run on Android (device USB com depuração ativada)
npx react-native run-android

# Run on iOS (iPhone físico conectado via USB)
cd ios && pod install && cd ..
npx react-native run-ios --device "Nome do seu iPhone"

# Run on iOS (sem fio — marcar "Connect via network" no Xcode > Devices)
npx react-native run-ios --device "Nome do seu iPhone"

# Start Metro bundler
npm start

# Lint
npm run lint

# Test
npm test
```

### iOS — Pré-requisitos
- **Xcode 16+** (última versão da Mac App Store)
- **Apple Developer account** (gratuita; logada no Xcode > Settings > Accounts)
- **iPhone com iOS 16+** e USB confiável (aceitar "Trust This Computer")
- **CocoaPods** (`sudo gem install cocoapods` se não tiver)
- **Node 18+** e **Ruby 3+** (já vem no macOS recente)

### iOS — Primeira execução
1. `cd ios && pod install` (uma vez, instala dependências nativas)
2. Abrir `ios/BMWi3Connect.xcworkspace` no Xcode
3. Selecionar seu iPhone como scheme alvo (ao lado do botão Play)
4. Clicar Play ou executar `npx react-native run-ios --device`
5. A primeira build leva alguns minutos (compila todos os módulos nativos)

### iOS — Solução de problemas
- **"No matching provisioning profiles"**: No Xcode, vá em *Signing & Capabilities* e selecione seu Team (Apple ID gratuito)
- **App não abre / crash na inicialização**: Verificar se o Metro bundler está rodando (`npm start`)
- **"Unable to boot device"**: O `--device` só funciona com iPhone físico; sem a flag ele tenta abrir o simulador (que não tem BLE)
- **Sem fio não funciona**: Conectar via USB uma vez, marcar "Connect via network" no Xcode, depois pode desconectar
