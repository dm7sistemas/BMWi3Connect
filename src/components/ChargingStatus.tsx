import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChargeState } from '../types';

interface ChargingStatusProps {
  chargeState: ChargeState;
  isPluggedIn: boolean;
  soc: number;
  chargeTarget: number;
  current?: number;
  voltage?: number;
}

export function ChargingStatus({
  chargeState,
  isPluggedIn,
  soc,
  chargeTarget,
  current = 0,
  voltage = 0,
}: ChargingStatusProps) {
  const getStatusInfo = () => {
    switch (chargeState) {
      case 'charging':
        return {
          icon: '🔋',
          label: 'Charging',
          color: '#4CAF50',
          detail: `${current.toFixed(1)}A ${(current * voltage / 1000).toFixed(1)}kW`,
        };
      case 'complete':
        return {
          icon: '✅',
          label: 'Complete',
          color: '#4CAF50',
          detail: `Target reached: ${chargeTarget}%`,
        };
      case 'interrupted':
        return {
          icon: '⚠️',
          label: 'Interrupted',
          color: '#FF6B35',
          detail: `Stopped at ${Math.round(soc)}% (target: ${chargeTarget}%)`,
        };
      case 'idle':
        return {
          icon: isPluggedIn ? '🔌' : '⚡',
          label: isPluggedIn ? 'Plugged In' : 'Not Charging',
          color: '#8E8E93',
          detail: isPluggedIn ? 'Waiting for charge schedule' : 'Vehicle is idle',
        };
      default:
        return {
          icon: '❓',
          label: 'Unknown',
          color: '#8E8E93',
          detail: 'Waiting for data...',
        };
    }
  };

  const info = getStatusInfo();

  return (
    <View style={[styles.container, { borderColor: info.color }]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{info.icon}</Text>
        <View style={styles.headerText}>
          <Text style={[styles.label, { color: info.color }]}>{info.label}</Text>
          <Text style={styles.detail}>{info.detail}</Text>
        </View>
      </View>
      {chargeState === 'charging' && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(100, (soc / chargeTarget) * 100)}%` as any },
                { backgroundColor: info.color },
              ]}
            />
          </View>
          <Text style={styles.progressLabel}>
            {Math.round(soc)}% / {chargeTarget}%
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 32,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
  },
  detail: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 2,
  },
  progressContainer: {
    marginTop: 12,
  },
  progressBackground: {
    height: 8,
    backgroundColor: '#2C2C2E',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'right',
    marginTop: 4,
  },
});
