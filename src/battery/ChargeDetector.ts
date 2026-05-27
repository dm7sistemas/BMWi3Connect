import { ChargeState, ChargingData, BatteryData } from '../types';

type ChargeStateListener = (
  state: ChargeState,
  previousState: ChargeState,
  details: { soc: number; isPluggedIn: boolean },
) => void;

class ChargeDetectorSingleton {
  private currentState: ChargeState = 'unknown';
  private onStateChangeListener: ChargeStateListener | null = null;
  private lastSOC = 0;
  private chargingStartSOC = 0;
  private chargeTarget = 80;

  setOnStateChange(listener: ChargeStateListener): void {
    this.onStateChangeListener = listener;
  }

  setChargeTarget(soc: number): void {
    this.chargeTarget = soc;
  }

  getCurrentState(): ChargeState {
    return this.currentState;
  }

  getChargingStartSOC(): number {
    return this.chargingStartSOC;
  }

  getLastSOC(): number {
    return this.lastSOC;
  }

  update(
    battery: Partial<BatteryData>,
    charging: Partial<ChargingData>,
  ): void {
    const soc = battery.socActual ?? this.lastSOC;
    const isCharging = charging.isCharging ?? false;
    const isPluggedIn = charging.isPluggedIn ?? false;
    const dcCurrent = charging.dcCurrent ?? 0;

    this.lastSOC = soc;

    let newState: ChargeState;
    const hasCurrent = Math.abs(dcCurrent) > 0.5;

    if (isPluggedIn && (isCharging || hasCurrent)) {
      newState = 'charging';

      if (this.currentState !== 'charging') {
        this.chargingStartSOC = soc;
      }

      if (soc >= this.chargeTarget) {
        newState = 'complete';
      }
    } else if (isPluggedIn && !isCharging && !hasCurrent) {
      if (this.currentState === 'charging') {
        if (soc >= this.chargeTarget) {
          newState = 'complete';
        } else {
          newState = 'interrupted';
        }
      } else {
        newState = 'idle';
      }
    } else {
      newState = 'idle';
    }

    if (newState !== this.currentState) {
      const previousState = this.currentState;
      this.currentState = newState;

      if (this.onStateChangeListener) {
        this.onStateChangeListener(newState, previousState, {
          soc,
          isPluggedIn,
        });
      }
    }
  }

  reset(): void {
    this.currentState = 'unknown';
    this.lastSOC = 0;
    this.chargingStartSOC = 0;
  }
}

export const chargeDetector = new ChargeDetectorSingleton();
