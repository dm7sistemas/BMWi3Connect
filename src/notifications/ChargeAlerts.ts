import { ChargeState } from '../types';
import { chargeDetector } from '../battery/ChargeDetector';
import { notificationService } from './NotificationService';
import { isQuietHours } from '../utils/format';

interface ChargeAlertConfig {
  enabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  chargeTarget: number;
  notifyChargeComplete: boolean;
  notifyChargeInterrupted: boolean;
}

class ChargeAlertsManagerSingleton {
  private config: ChargeAlertConfig = {
    enabled: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
    chargeTarget: 80,
    notifyChargeComplete: true,
    notifyChargeInterrupted: true,
  };
  private alertedStates = new Set<ChargeState>();
  private lastAlertedSOC = 0;

  setConfig(config: Partial<ChargeAlertConfig>): void {
    this.config = { ...this.config, ...config };
  }

  handleChargeStateChange(
    newState: ChargeState,
    previousState: ChargeState,
    soc: number,
  ): void {
    if (!this.config.enabled) { return; }

    if (isQuietHours(this.config.quietHoursStart, this.config.quietHoursEnd)) {
      if (newState !== 'interrupted') { return; }
    }

    if (newState === 'started' && previousState === 'charging') { return; }

    if (newState === 'charging' && previousState !== 'charging') {
      this.alertedStates.clear();
      notificationService.showChargeStartedNotification(soc);
    }

    if (newState === 'interrupted') {
      if (soc < this.config.chargeTarget && this.config.notifyChargeInterrupted) {
        if (!this.alertedStates.has('interrupted')) {
          this.alertedStates.add('interrupted');
          notificationService.showChargingInterruptedNotification(
            soc,
            this.config.chargeTarget,
          );
        }
      }
    }

    if (newState === 'complete') {
      if (this.config.notifyChargeComplete) {
        if (!this.alertedStates.has('complete')) {
          this.alertedStates.add('complete');
          notificationService.showChargeCompleteNotification(soc);
        }
      }
    }

    this.lastAlertedSOC = soc;
  }

  reset(): void {
    this.alertedStates.clear();
    this.lastAlertedSOC = 0;
  }
}

export const chargeAlerts = new ChargeAlertsManagerSingleton();
