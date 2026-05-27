import notifee, {
  AndroidImportance,
  AndroidCategory,
  AndroidVisibility,
  EventType,
  TriggerType,
} from '@notifee/react-native';
import { Platform } from 'react-native';

type NotificationTapHandler = (event: { type: string; data?: Record<string, string> }) => void;

class NotificationServiceSingleton {
  private onNotificationTap: NotificationTapHandler | null = null;
  private initialized = false;
  private channelId: string | null = null;

  setOnTap(handler: NotificationTapHandler): void {
    this.onNotificationTap = handler;
  }

  async initialize(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        await this.createChannels();
      }

      notifee.onForegroundEvent(({ type, detail }) => {
        if (type === EventType.PRESS && detail.notification?.data) {
          this.onNotificationTap?.({
            type: detail.notification.data.type as string,
            data: detail.notification.data as Record<string, string>,
          });
        }
      });

      notifee.onBackgroundEvent(async ({ type, detail }) => {
        if (type === EventType.PRESS) {
          this.onNotificationTap?.({
            type: (detail.notification?.data?.type as string) || 'unknown',
            data: (detail.notification?.data || {}) as Record<string, string>,
          });
        }
      });

      this.initialized = true;
      return true;
    } catch {
      return false;
    }
  }

  private async createChannels(): Promise<void> {
    const channel = await notifee.createChannel({
      id: 'charging',
      name: 'Charging Alerts',
      description: 'Notifications about charging status changes',
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
    });
    this.channelId = channel;

    await notifee.createChannel({
      id: 'diagnostic',
      name: 'Diagnostic Alerts',
      description: 'Vehicle diagnostic notifications',
      importance: AndroidImportance.DEFAULT,
      visibility: AndroidVisibility.PUBLIC,
    });

    await notifee.createChannel({
      id: 'connection',
      name: 'Connection Alerts',
      description: 'BLE connection status notifications',
      importance: AndroidImportance.LOW,
      visibility: AndroidVisibility.PUBLIC,
    });
  }

  async showChargingInterruptedNotification(
    socAtInterruption: number,
    chargeTarget: number,
  ): Promise<void> {
    await notifee.displayNotification({
      title: '⚠️ Charging Interrupted',
      body: `Charging stopped at ${Math.round(socAtInterruption)}% (target: ${chargeTarget}%). Please check the vehicle.`,
      android: {
        channelId: this.channelId || 'charging',
        importance: AndroidImportance.HIGH,
        category: AndroidCategory.ALARM,
        visibility: AndroidVisibility.PUBLIC,
        pressAction: { id: 'default' },
        smallIcon: 'ic_notification',
        color: '#FF6B35',
      },
      ios: {
        categoryId: 'charging',
        sound: 'default',
        critical: true,
      },
      data: {
        type: 'charge_interrupted',
        soc: socAtInterruption.toString(),
        target: chargeTarget.toString(),
      },
    });
  }

  async showChargeCompleteNotification(soc: number): Promise<void> {
    await notifee.displayNotification({
      title: '✅ Charging Complete',
      body: `Battery charged to ${Math.round(soc)}%. Ready to go!`,
      android: {
        channelId: this.channelId || 'charging',
        importance: AndroidImportance.HIGH,
        category: AndroidCategory.ALARM,
        visibility: AndroidVisibility.PUBLIC,
        pressAction: { id: 'default' },
        smallIcon: 'ic_notification',
        color: '#4CAF50',
      },
      ios: {
        categoryId: 'charging',
        sound: 'default',
      },
      data: {
        type: 'charge_complete',
        soc: soc.toString(),
      },
    });
  }

  async showChargeStartedNotification(soc: number): Promise<void> {
    await notifee.displayNotification({
      title: '🔋 Charging Started',
      body: `Battery at ${Math.round(soc)}%. Charging in progress.`,
      android: {
        channelId: this.channelId || 'charging',
        importance: AndroidImportance.LOW,
        category: AndroidCategory.STATUS,
        visibility: AndroidVisibility.PUBLIC,
        pressAction: { id: 'default' },
        smallIcon: 'ic_notification',
        color: '#2196F3',
      },
      ios: {
        categoryId: 'charging',
        sound: 'default',
      },
      data: {
        type: 'charge_started',
        soc: soc.toString(),
      },
    });
  }

  async show12VLowNotification(voltage: number): Promise<void> {
    await notifee.displayNotification({
      title: '⚠️ 12V Battery Low',
      body: `12V battery at ${voltage.toFixed(1)}V. Consider driving to recharge.`,
      android: {
        channelId: 'diagnostic',
        importance: AndroidImportance.HIGH,
        category: AndroidCategory.ALARM,
        visibility: AndroidVisibility.PUBLIC,
        pressAction: { id: 'default' },
        smallIcon: 'ic_notification',
        color: '#FF9800',
      },
      ios: {
        categoryId: 'diagnostic',
        sound: 'default',
      },
      data: {
        type: 'low_12v',
        voltage: voltage.toString(),
      },
    });
  }

  async showDisconnectedNotification(): Promise<void> {
    await notifee.displayNotification({
      title: '🔌 Disconnected',
      body: 'The OBD adapter has been disconnected. The app will try to reconnect.',
      android: {
        channelId: 'connection',
        importance: AndroidImportance.DEFAULT,
        category: AndroidCategory.STATUS,
        visibility: AndroidVisibility.PUBLIC,
        pressAction: { id: 'default' },
        smallIcon: 'ic_notification',
        color: '#9E9E9E',
      },
      ios: {
        categoryId: 'connection',
        sound: 'default',
      },
      data: {
        type: 'disconnected',
      },
    });
  }

  async showErrorNotification(title: string, body: string): Promise<void> {
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: 'diagnostic',
        importance: AndroidImportance.DEFAULT,
        category: AndroidCategory.ALARM,
        visibility: AndroidVisibility.PUBLIC,
        pressAction: { id: 'default' },
        smallIcon: 'ic_notification',
        color: '#F44336',
      },
      ios: {
        categoryId: 'diagnostic',
        sound: 'default',
      },
      data: {
        type: 'error',
      },
    });
  }

  async cancelAll(): Promise<void> {
    await notifee.cancelAllNotifications();
  }
}

export const notificationService = new NotificationServiceSingleton();
