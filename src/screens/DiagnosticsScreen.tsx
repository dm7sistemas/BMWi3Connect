import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { obdService } from '../obd/OBDService';
import { parseDTCResponse } from '../obd/PIDParser';
import { useAppStore } from '../store/useAppStore';

const DTC_DESCRIPTIONS: Record<string, string> = {
  P0A80: 'Replace hybrid battery pack',
  P0AA6: 'Hybrid battery voltage system isolation fault',
  P1E00: 'Motor electronics malfunction',
  P1E01: 'Motor electronics overheat',
  P1E02: 'High voltage battery overheat',
  P1E03: 'Charger malfunction',
  P1E04: 'Charger communication error',
  P1E05: 'DC-DC converter malfunction',
  P1E06: 'Coolant circulation pump malfunction',
  P1E07: 'High voltage interlock circuit fault',
  P1E08: 'Battery contactor stuck open',
  P1E09: 'Battery contactor stuck closed',
  P1E10: 'Insulation fault detected',
  P1E11: 'Pre-charge circuit fault',
  U1000: 'CAN bus communication failure',
  U1001: 'CAN bus off',
  U1002: 'Module communication failure',
  U1100: 'Lost communication with battery management module',
  U1101: 'Lost communication with charging module',
  U1102: 'Lost communication with inverter module',
};

function getDTCDescription(code: string): string {
  return DTC_DESCRIPTIONS[code] || 'Unknown fault code. Consult a BMW technician.';
}

function getDTCModule(code: string): string {
  const prefix = code.charAt(0);
  switch (prefix) {
    case 'P': return 'Powertrain';
    case 'C': return 'Chassis';
    case 'B': return 'Body';
    case 'U': return 'Network/Communication';
    default: return 'Unknown';
  }
}

export function DiagnosticsScreen() {
  const [dtcs, setDtcs] = useState<string[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [vehicleInfo, setVehicleInfo] = useState<Record<string, string> | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const connectionState = useAppStore((s) => s.connectionState);
  const isConnected = connectionState === 'connected';

  const handleReadDTCs = useCallback(async () => {
    if (!isConnected) {
      Alert.alert('Not Connected', 'Please connect to the OBD adapter first.');
      return;
    }

    setIsReading(true);
    setDtcs([]);

    try {
      const response = await obdService.readDTCs();
      if (response) {
        const parsed = parseDTCResponse(response);
        setDtcs(parsed);
      }
    } catch {
      Alert.alert('Error', 'Failed to read diagnostic codes.');
    } finally {
      setIsReading(false);
    }
  }, [isConnected]);

  const handleClearDTCs = useCallback(async () => {
    if (!isConnected) { return; }
    if (dtcs.length === 0) {
      Alert.alert('No Codes', 'No diagnostic codes to clear.');
      return;
    }

    Alert.alert(
      'Clear Codes',
      'Are you sure you want to clear all diagnostic codes?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setIsClearing(true);
            try {
              await obdService.clearDTCs();
              setDtcs([]);
              Alert.alert('Success', 'Diagnostic codes cleared.');
            } catch {
              Alert.alert('Error', 'Failed to clear diagnostic codes.');
            } finally {
              setIsClearing(false);
            }
          },
        },
      ],
    );
  }, [isConnected, dtcs]);

  const handleReadVehicleInfo = useCallback(async () => {
    if (!isConnected) { return; }
    try {
      const info = await obdService.getVehicleInfo();
      setVehicleInfo(info);
      setShowInfo(true);
    } catch {
      Alert.alert('Error', 'Failed to read vehicle information.');
    }
  }, [isConnected]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Diagnostics</Text>

        <TouchableOpacity
          style={[styles.actionButton, !isConnected && styles.actionButtonDisabled]}
          onPress={handleReadDTCs}
          disabled={!isConnected || isReading}
        >
          {isReading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.actionIcon}>🔍</Text>
              <Text style={styles.actionText}>Read Diagnostic Codes</Text>
            </>
          )}
        </TouchableOpacity>

        {dtcs.length > 0 && (
          <View style={styles.dtcSection}>
            <View style={styles.dtcHeader}>
              <Text style={styles.dtcTitle}>
                {dtcs.length} Code{dtcs.length !== 1 ? 's' : ''} Found
              </Text>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearDTCs}
                disabled={isClearing}
              >
                {isClearing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.clearButtonText}>Clear All</Text>
                )}
              </TouchableOpacity>
            </View>
            {dtcs.map((code, index) => (
              <View key={index} style={styles.dtcItem}>
                <View style={styles.dtcCodeRow}>
                  <Text style={styles.dtcCode}>{code}</Text>
                  <View style={styles.dtcModuleBadge}>
                    <Text style={styles.dtcModuleText}>{getDTCModule(code)}</Text>
                  </View>
                </View>
                <Text style={styles.dtcDescription}>{getDTCDescription(code)}</Text>
              </View>
            ))}
          </View>
        )}

        {dtcs.length === 0 && !isReading && (
          <View style={styles.noCodes}>
            <Text style={styles.noCodesIcon}>✅</Text>
            <Text style={styles.noCodesText}>
              {isConnected ? 'No diagnostic codes found' : 'Connect to read codes'}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.actionButton, styles.infoButton, !isConnected && styles.actionButtonDisabled]}
          onPress={handleReadVehicleInfo}
          disabled={!isConnected}
        >
          <Text style={styles.actionIcon}>🚗</Text>
          <Text style={styles.actionText}>Read Vehicle Information</Text>
        </TouchableOpacity>

        {showInfo && vehicleInfo && Object.keys(vehicleInfo).length > 0 && (
          <View style={styles.vehicleInfoSection}>
            {Object.entries(vehicleInfo).map(([key, value]) => (
              <View key={key} style={styles.infoRow}>
                <Text style={styles.infoKey}>{key}</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            ))}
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
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  infoButton: {
    backgroundColor: '#2C2C2E',
    marginTop: 8,
  },
  dtcSection: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  dtcHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dtcTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B35',
  },
  clearButton: {
    backgroundColor: '#FF4444',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  dtcItem: {
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  dtcCodeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  dtcCode: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FF6B35',
    fontVariant: ['tabular-nums'],
  },
  dtcModuleBadge: {
    backgroundColor: '#3D3D40',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  dtcModuleText: {
    fontSize: 10,
    color: '#8E8E93',
    fontWeight: '600',
  },
  dtcDescription: {
    fontSize: 13,
    color: '#C7C7CC',
    lineHeight: 18,
  },
  noCodes: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#1B3D1B',
    borderRadius: 12,
    marginBottom: 12,
  },
  noCodesIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  noCodesText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  vehicleInfoSection: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  infoKey: {
    fontSize: 13,
    color: '#8E8E93',
  },
  infoValue: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
