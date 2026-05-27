import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Switch,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { APP_VERSION } from '../utils/constants';

export function SettingsScreen() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const handleChargeTargetChange = (text: string) => {
    const value = parseInt(text, 10);
    if (!isNaN(value) && value >= 10 && value <= 100) {
      updateSettings({ chargeTargetSOC: value });
    }
  };

  const handlePollingIntervalChange = (text: string) => {
    const value = parseInt(text, 10);
    if (!isNaN(value) && value >= 1000 && value <= 60000) {
      updateSettings({ pollingIntervalMs: value });
    }
  };

  const handleQuietHoursStart = (text: string) => {
    if (/^\d{2}:\d{2}$/.test(text)) {
      updateSettings({ quietHoursStart: text });
    }
  };

  const handleQuietHoursEnd = (text: string) => {
    if (/^\d{2}:\d{2}$/.test(text)) {
      updateSettings({ quietHoursEnd: text });
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Charging</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Charge Target SOC (%)</Text>
            <TextInput
              style={styles.input}
              value={settings.chargeTargetSOC.toString()}
              onChangeText={handleChargeTargetChange}
              keyboardType="number-pad"
              maxLength={3}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Notifications</Text>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(v) => updateSettings({ notificationsEnabled: v })}
              trackColor={{ false: '#3D3D3D', true: '#2196F3' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {settings.notificationsEnabled && (
            <>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Charge Complete</Text>
                <Switch
                  value={settings.notifyChargeComplete}
                  onValueChange={(v) => updateSettings({ notifyChargeComplete: v })}
                  trackColor={{ false: '#3D3D3D', true: '#4CAF50' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Charge Interrupted</Text>
                <Switch
                  value={settings.notifyChargeInterrupted}
                  onValueChange={(v) => updateSettings({ notifyChargeInterrupted: v })}
                  trackColor={{ false: '#3D3D3D', true: '#FF6B35' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Low 12V Battery</Text>
                <Switch
                  value={settings.notifyLow12V}
                  onValueChange={(v) => updateSettings({ notifyLow12V: v })}
                  trackColor={{ false: '#3D3D3D', true: '#FF9800' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Disconnection Alert</Text>
                <Switch
                  value={settings.notifyDisconnect}
                  onValueChange={(v) => updateSettings({ notifyDisconnect: v })}
                  trackColor={{ false: '#3D3D3D', true: '#9E9E9E' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Quiet Hours Start</Text>
                <TextInput
                  style={[styles.input, styles.smallInput]}
                  value={settings.quietHoursStart}
                  onChangeText={handleQuietHoursStart}
                  placeholder="22:00"
                  placeholderTextColor="#555"
                  maxLength={5}
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Quiet Hours End</Text>
                <TextInput
                  style={[styles.input, styles.smallInput]}
                  value={settings.quietHoursEnd}
                  onChangeText={handleQuietHoursEnd}
                  placeholder="07:00"
                  placeholderTextColor="#555"
                  maxLength={5}
                />
              </View>
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monitoring</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Polling Interval (ms)</Text>
            <TextInput
              style={styles.input}
              value={settings.pollingIntervalMs.toString()}
              onChangeText={handlePollingIntervalChange}
              keyboardType="number-pad"
              maxLength={5}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Theme</Text>
            <TouchableOpacity
              onPress={() => {
                const themes: Array<'light' | 'dark' | 'system'> = ['dark', 'light', 'system'];
                const currentIndex = themes.indexOf(settings.theme);
                const nextIndex = (currentIndex + 1) % themes.length;
                updateSettings({ theme: themes[nextIndex] });
              }}
            >
              <Text style={styles.themeValue}>
                {settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1)}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Unit System</Text>
            <TouchableOpacity
              onPress={() => {
                const next = settings.unitSystem === 'metric' ? 'imperial' : 'metric';
                updateSettings({ unitSystem: next });
              }}
            >
              <Text style={styles.themeValue}>
                {settings.unitSystem === 'metric' ? 'Metric (km, °C)' : 'Imperial (mi, °F)'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>App Version</Text>
            <Text style={styles.valueText}>{APP_VERSION}</Text>
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Device</Text>
            <Text style={styles.valueText}>VEEPEAK OBDCheck BLE+</Text>
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Vehicle</Text>
            <Text style={styles.valueText}>BMW i3 (2014-2021)</Text>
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
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  section: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  settingLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
  },
  input: {
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'right',
    minWidth: 60,
  },
  smallInput: {
    minWidth: 50,
    maxWidth: 80,
  },
  valueText: {
    fontSize: 14,
    color: '#8E8E93',
  },
  themeValue: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
});
