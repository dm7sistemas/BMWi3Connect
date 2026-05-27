import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useBatteryStore } from '../store/useBatteryStore';
import {
  formatVoltage,
  formatCurrent,
  formatPower,
  formatTemperature,
  formatRange,
  formatSpeed,
} from '../utils/format';

const screenWidth = Dimensions.get('window').width;

export function DashboardScreen() {
  const { battery, charging, vehicle, chargeState } = useBatteryStore();

  const gaugeData = [
    { label: 'SOC', value: battery.socActual, unit: '%', color: '#4CAF50' },
    { label: 'Voltage', value: battery.hvVoltage, unit: 'V', color: '#2196F3' },
    { label: 'Current', value: battery.hvCurrent, unit: 'A', color: '#FF9800' },
    { label: 'Power', value: battery.hvPower / 1000, unit: 'kW', color: '#E040FB' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Dashboard</Text>

        <View style={styles.gaugeRow}>
          {gaugeData.map((item, index) => (
            <View key={index} style={[styles.gaugeCard, { borderColor: item.color }]}>
              <Text style={styles.gaugeValue}>
                {item.value.toFixed(1)}
              </Text>
              <Text style={styles.gaugeUnit}>{item.unit}</Text>
              <Text style={styles.gaugeLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.rangeSection}>
          <Text style={styles.sectionTitle}>Range</Text>
          <View style={styles.rangeRow}>
            <View style={styles.rangeCard}>
              <Text style={styles.rangeLabel}>Trip Computer</Text>
              <Text style={styles.rangeValue}>{formatRange(vehicle.rangeBC)}</Text>
            </View>
            <View style={styles.rangeCard}>
              <Text style={styles.rangeLabel}>Comfort</Text>
              <Text style={styles.rangeValue}>{formatRange(vehicle.rangeComfort)}</Text>
            </View>
          </View>
          <View style={styles.rangeRow}>
            <View style={styles.rangeCard}>
              <Text style={styles.rangeLabel}>Eco Pro</Text>
              <Text style={styles.rangeValue}>{formatRange(vehicle.rangeEcoPro)}</Text>
            </View>
            <View style={styles.rangeCard}>
              <Text style={styles.rangeLabel}>Eco Pro+</Text>
              <Text style={styles.rangeValue}>{formatRange(vehicle.rangeEcoProPlus)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.temperaturesSection}>
          <Text style={styles.sectionTitle}>Temperatures</Text>
          <View style={styles.tempRow}>
            <View style={styles.tempCard}>
              <Text style={styles.tempIcon}>🔋</Text>
              <Text style={styles.tempLabel}>Battery</Text>
              <Text style={styles.tempValue}>{formatTemperature(battery.batteryTemp)}</Text>
            </View>
            <View style={styles.tempCard}>
              <Text style={styles.tempIcon}>🔌</Text>
              <Text style={styles.tempLabel}>Charger</Text>
              <Text style={styles.tempValue}>{formatTemperature(battery.chargerTemp)}</Text>
            </View>
            <View style={styles.tempCard}>
              <Text style={styles.tempIcon}>🛞</Text>
              <Text style={styles.tempLabel}>Motor</Text>
              <Text style={styles.tempValue}>{formatTemperature(vehicle.motorTemp)}</Text>
            </View>
            <View style={styles.tempCard}>
              <Text style={styles.tempIcon}>🌡️</Text>
              <Text style={styles.tempLabel}>Coolant</Text>
              <Text style={styles.tempValue}>{formatTemperature(vehicle.coolantTemp)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.cellSection}>
          <Text style={styles.sectionTitle}>Cell Voltages</Text>
          <View style={styles.cellRow}>
            <View style={styles.cellCard}>
              <Text style={styles.cellLabel}>Max</Text>
              <Text style={styles.cellValue}>{formatVoltage(battery.cellVoltageMax)}</Text>
            </View>
            <View style={styles.cellCard}>
              <Text style={styles.cellLabel}>Min</Text>
              <Text style={styles.cellValue}>{formatVoltage(battery.cellVoltageMin)}</Text>
            </View>
            <View style={styles.cellCard}>
              <Text style={styles.cellLabel}>Avg</Text>
              <Text style={styles.cellValue}>{formatVoltage(battery.cellVoltageAvg)}</Text>
            </View>
            <View style={styles.cellCard}>
              <Text style={styles.cellLabel}>Delta</Text>
              <Text style={styles.cellValue}>
                {formatVoltage(battery.cellVoltageMax - battery.cellVoltageMin)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Vehicle Info</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Speed</Text>
            <Text style={styles.infoValue}>{formatSpeed(vehicle.speed)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Consumption</Text>
            <Text style={styles.infoValue}>{vehicle.tripConsumption} Wh/km</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Charge Target</Text>
            <Text style={styles.infoValue}>{Math.round(battery.socHighLimit)}%</Text>
          </View>
        </View>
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
  gaugeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  gaugeCard: {
    width: (screenWidth - 48) / 4,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  gaugeValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  gaugeUnit: {
    fontSize: 11,
    color: '#8E8E93',
  },
  gaugeLabel: {
    fontSize: 10,
    color: '#8E8E93',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  rangeSection: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  rangeCard: {
    width: '48%',
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  rangeLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  rangeValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  temperaturesSection: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  tempRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tempCard: {
    width: '23%',
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  tempIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  tempLabel: {
    fontSize: 10,
    color: '#8E8E93',
    marginBottom: 2,
  },
  tempValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cellSection: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cellRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cellCard: {
    width: '23%',
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  cellLabel: {
    fontSize: 10,
    color: '#8E8E93',
    marginBottom: 2,
  },
  cellValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  infoSection: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  infoLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
