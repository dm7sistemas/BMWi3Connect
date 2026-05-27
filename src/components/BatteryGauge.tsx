import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

interface BatteryGaugeProps {
  soc: number;
  size?: number;
  showLabel?: boolean;
}

export function BatteryGauge({ soc, size = 200, showLabel = true }: BatteryGaugeProps) {
  const clampedSOC = Math.max(0, Math.min(100, soc));
  const radius = size / 2 - 20;
  const circumference = 2 * Math.PI * radius;
  const filledLength = (clampedSOC / 100) * circumference;

  const getColor = (value: number): string => {
    if (value <= 20) { return '#FF4444'; }
    if (value <= 50) { return '#FFBB33'; }
    return '#4CAF50';
  };

  const color = getColor(clampedSOC);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          styles.gaugeBackground,
          { width: radius * 2, height: radius * 2, borderRadius: radius },
        ]}
      >
        <View style={styles.innerCircle}>
          <Text style={[styles.socValue, { fontSize: size * 0.15 }]}>
            {Math.round(clampedSOC)}%
          </Text>
          {showLabel && (
            <Text style={[styles.socLabel, { fontSize: size * 0.06 }]}>
              State of Charge
            </Text>
          )}
        </View>
      </View>
      <View style={styles.batteryBody}>
        <View
          style={[
            styles.batteryFill,
            {
              height: `${clampedSOC}%` as any,
              backgroundColor: color,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeBackground: {
    backgroundColor: '#2C2C2E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#3A3A3C',
  },
  innerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  socValue: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  socLabel: {
    color: '#8E8E93',
    marginTop: 2,
  },
  batteryBody: {
    position: 'absolute',
    bottom: 20,
    width: '30%',
    height: '40%',
    backgroundColor: '#1C1C1E',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#3A3A3C',
    overflow: 'hidden',
  },
  batteryFill: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderRadius: 2,
  },
});
