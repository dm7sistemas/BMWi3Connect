import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BatteryData } from '../types';
import { formatVoltage, formatCurrent, formatPower, formatTemperature } from '../utils/format';

interface BatteryStatsProps {
  battery: BatteryData;
}

export function BatteryStats({ battery }: BatteryStatsProps) {
  const stats = [
    { label: 'Voltage', value: formatVoltage(battery.hvVoltage), icon: '⚡' },
    { label: 'Current', value: formatCurrent(battery.hvCurrent), icon: '🔀' },
    { label: 'Power', value: formatPower(battery.hvPower), icon: '💪' },
    { label: 'Battery Temp', value: formatTemperature(battery.batteryTemp), icon: '🌡️' },
    { label: 'Charger Temp', value: formatTemperature(battery.chargerTemp), icon: '🔌' },
    { label: 'Cell Max', value: formatVoltage(battery.cellVoltageMax), icon: '⬆️' },
    { label: 'Cell Min', value: formatVoltage(battery.cellVoltageMin), icon: '⬇️' },
    { label: 'Cell Avg', value: formatVoltage(battery.cellVoltageAvg), icon: '📊' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Battery Stats</Text>
      <View style={styles.grid}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statCard}>
            <Text style={styles.statIcon}>{stat.icon}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '23%',
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  statIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: '#8E8E93',
    marginBottom: 2,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
});
