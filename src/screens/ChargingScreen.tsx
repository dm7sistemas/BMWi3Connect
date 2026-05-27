import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useBatteryStore } from '../store/useBatteryStore';
import { useAppStore } from '../store/useAppStore';
import { ChargingStatus } from '../components/ChargingStatus';
import { BatteryGauge } from '../components/BatteryGauge';
import { formatCurrent, formatVoltage, formatPower, formatTimeRemaining } from '../utils/format';

export function ChargingScreen() {
  const { battery, charging, chargeState, vehicle } = useBatteryStore();
  const settings = useAppStore((s) => s.settings);

  const estimatedTimeRemaining = (): number | null => {
    if (chargeState !== 'charging' || charging.dcCurrent <= 0) { return null; }
    const batteryCapacityWh = 37900;
    const remainingSOC = (settings.chargeTargetSOC - battery.socActual) / 100;
    const remainingEnergyWh = batteryCapacityWh * remainingSOC;
    const powerW = charging.dcVoltage * charging.dcCurrent;
    if (powerW <= 0) { return null; }
    return (remainingEnergyWh / powerW) * 60;
  };

  const timeRemaining = estimatedTimeRemaining();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Charging</Text>

        <View style={styles.gaugeSection}>
          <BatteryGauge soc={battery.socActual} size={200} />
        </View>

        <ChargingStatus
          chargeState={chargeState}
          isPluggedIn={charging.isPluggedIn}
          soc={battery.socActual}
          chargeTarget={settings.chargeTargetSOC}
          current={charging.dcCurrent}
          voltage={charging.dcVoltage}
        />

        {chargeState === 'charging' && (
          <>
            {timeRemaining && (
              <View style={styles.etaCard}>
                <Text style={styles.etaLabel}>Estimated Time Remaining</Text>
                <Text style={styles.etaValue}>{formatTimeRemaining(timeRemaining)}</Text>
              </View>
            )}

            <View style={styles.chargingStats}>
              <Text style={styles.sectionTitle}>Charging Stats</Text>
              <View style={styles.statRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statIcon}>⚡</Text>
                  <Text style={styles.statValue}>{formatCurrent(charging.dcCurrent)}</Text>
                  <Text style={styles.statLabel}>Current (DC)</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statIcon}>🔋</Text>
                  <Text style={styles.statValue}>{formatVoltage(charging.dcVoltage)}</Text>
                  <Text style={styles.statLabel}>Voltage (DC)</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statIcon}>💪</Text>
                  <Text style={styles.statValue}>
                    {formatPower(charging.dcVoltage * charging.dcCurrent)}
                  </Text>
                  <Text style={styles.statLabel}>Power</Text>
                </View>
              </View>
              <View style={styles.statRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statIcon}>🔌</Text>
                  <Text style={styles.statValue}>{charging.chargeCableCapacity.toFixed(0)}A</Text>
                  <Text style={styles.statLabel}>Cable Capacity</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statIcon}>🎯</Text>
                  <Text style={styles.statValue}>{settings.chargeTargetSOC}%</Text>
                  <Text style={styles.statLabel}>Target SOC</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statIcon}>📈</Text>
                  <Text style={styles.statValue}>
                    +{Math.round(battery.socActual - batteryStore.currentSessionStart ? 0 : 0)}%
                  </Text>
                  <Text style={styles.statLabel}>Gained</Text>
                </View>
              </View>
            </View>
          </>
        )}

        {chargeState === 'complete' && (
          <View style={styles.completeCard}>
            <Text style={styles.completeIcon}>✅</Text>
            <Text style={styles.completeText}>
              Battery charged to {Math.round(battery.socActual)}%!
            </Text>
            <Text style={styles.completeSubtext}>
              Range: {Math.round(vehicle.rangeBC)} km
            </Text>
          </View>
        )}

        {chargeState === 'interrupted' && (
          <View style={styles.interruptedCard}>
            <Text style={styles.interruptedIcon}>⚠️</Text>
            <Text style={styles.interruptedText}>
              Charging stopped at {Math.round(battery.socActual)}%
            </Text>
            <Text style={styles.interruptedSubtext}>
              Target was {settings.chargeTargetSOC}%. Please check the vehicle.
            </Text>
          </View>
        )}

        {chargeState === 'idle' && charging.isPluggedIn && (
          <View style={styles.standbyCard}>
            <Text style={styles.standbyIcon}>🔌</Text>
            <Text style={styles.standbyText}>Plugged In - Standby</Text>
            <Text style={styles.standbySubtext}>
              Vehicle is plugged in but not actively charging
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
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  gaugeSection: {
    alignItems: 'center',
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  etaCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  etaLabel: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
  },
  etaValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#4CAF50',
  },
  chargingStats: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statCard: {
    width: '31%',
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 10,
    color: '#8E8E93',
    marginTop: 2,
    textAlign: 'center',
  },
  completeCard: {
    backgroundColor: '#1B3D1B',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  completeIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  completeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4CAF50',
  },
  completeSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  interruptedCard: {
    backgroundColor: '#3D1B00',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  interruptedIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  interruptedText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF6B35',
  },
  interruptedSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
    textAlign: 'center',
  },
  standbyCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginVertical: 8,
  },
  standbyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  standbyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  standbySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
    textAlign: 'center',
  },
});
