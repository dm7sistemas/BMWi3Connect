import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { ConnectionCard } from '../components/ConnectionCard';
import { ChargingStatus } from '../components/ChargingStatus';
import { BatteryGauge } from '../components/BatteryGauge';
import { BatteryStats } from '../components/BatteryStats';
import { useBLE } from '../hooks/useBLE';
import { useOBD } from '../hooks/useOBD';
import { useAppStore } from '../store/useAppStore';
import { useBatteryStore } from '../store/useBatteryStore';

export function HomeScreen() {
  const {
    initialize,
    startScan,
    connect,
    disconnect,
    connectionState,
    scanning,
    discoveredDevices,
    connectedDevice,
    isInitialized,
    error,
  } = useBLE();

  const { initialize: initOBD, startMonitoring, stopMonitoring, isMonitoring } = useOBD();
  const settings = useAppStore((s) => s.settings);
  const batteryStore = useBatteryStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (connectionState === 'connected' && !isMonitoring()) {
      initOBD().then((success) => {
        if (success) {
          startMonitoring();
        }
      });
    } else if (connectionState === 'disconnected' && isMonitoring()) {
      stopMonitoring();
    }
  }, [connectionState, initOBD, startMonitoring, stopMonitoring, isMonitoring]);

  const handleConnect = () => {
    if (connectionState === 'disconnected') {
      startScan();
      setTimeout(async () => {
        if (discoveredDevices.length > 0) {
          await connect(discoveredDevices[0].id, discoveredDevices[0].name);
        }
      }, 3000);
    }
  };

  const handleDisconnect = () => {
    stopMonitoring();
    disconnect();
  };

  const { battery, charging, chargeState } = batteryStore;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>BMW i3 Connect</Text>
        <Text style={styles.subtitle}>Vehicle Monitor</Text>

        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <ConnectionCard
          connectionState={connectionState}
          deviceName={connectedDevice?.name || null}
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
          discoveredCount={discoveredDevices.length}
        />

        {connectionState === 'connected' && (
          <>
            <View style={styles.gaugeSection}>
              <BatteryGauge soc={battery.socActual} size={180} />
            </View>

            <ChargingStatus
              chargeState={chargeState}
              isPluggedIn={charging.isPluggedIn}
              soc={battery.socActual}
              chargeTarget={settings.chargeTargetSOC}
              current={charging.dcCurrent}
              voltage={charging.dcVoltage}
            />

            <BatteryStats battery={battery} />

            {battery.socHighLimit > 0 && (
              <View style={styles.limitsContainer}>
                <View style={styles.limitBox}>
                  <Text style={styles.limitLabel}>SOC High Limit</Text>
                  <Text style={styles.limitValue}>{Math.round(battery.socHighLimit)}%</Text>
                </View>
                <View style={styles.limitBox}>
                  <Text style={styles.limitLabel}>SOC Low Limit</Text>
                  <Text style={styles.limitValue}>{Math.round(battery.socLowLimit)}%</Text>
                </View>
                <View style={styles.limitBox}>
                  <Text style={styles.limitLabel}>Range</Text>
                  <Text style={styles.limitValue}>{Math.round(batteryStore.vehicle.rangeBC)} km</Text>
                </View>
              </View>
            )}
          </>
        )}

        {connectionState === 'disconnected' && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔌</Text>
            <Text style={styles.emptyText}>
              Connect to VEEPEAK OBDCheck BLE to start monitoring your BMW i3
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 16,
  },
  gaugeSection: {
    alignItems: 'center',
    marginVertical: 16,
  },
  limitsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  limitBox: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  limitLabel: {
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 4,
  },
  limitValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  errorBanner: {
    backgroundColor: '#3D0000',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 40,
  },
});
