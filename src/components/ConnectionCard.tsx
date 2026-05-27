import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { ConnectionState } from '../types';

interface ConnectionCardProps {
  connectionState: ConnectionState;
  deviceName: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
  discoveredCount: number;
}

export function ConnectionCard({
  connectionState,
  deviceName,
  onConnect,
  onDisconnect,
  discoveredCount,
}: ConnectionCardProps) {
  const getStateInfo = () => {
    switch (connectionState) {
      case 'connected':
        return {
          icon: '🟢',
          label: 'Connected',
          detail: deviceName || 'VEEPEAK OBDCheck',
          color: '#4CAF50',
        };
      case 'connecting':
        return {
          icon: '🔄',
          label: 'Connecting...',
          detail: 'Establishing BLE connection',
          color: '#FFBB33',
        };
      case 'scanning':
        return {
          icon: '🔍',
          label: 'Scanning...',
          detail: `${discoveredCount} device(s) found`,
          color: '#2196F3',
        };
      case 'disconnected':
      default:
        return {
          icon: '⚫',
          label: 'Disconnected',
          detail: 'Tap Connect to start',
          color: '#8E8E93',
        };
    }
  };

  const info = getStateInfo();
  const isLoading = connectionState === 'scanning' || connectionState === 'connecting';

  return (
    <View style={[styles.container, { borderColor: info.color }]}>
      <View style={styles.leftSection}>
        <Text style={styles.icon}>{info.icon}</Text>
        <View>
          <Text style={[styles.label, { color: info.color }]}>{info.label}</Text>
          <Text style={styles.detail}>{info.detail}</Text>
        </View>
      </View>
      <View style={styles.rightSection}>
        {isLoading ? (
          <ActivityIndicator size="small" color={info.color} />
        ) : connectionState === 'connected' ? (
          <TouchableOpacity style={[styles.button, styles.disconnectButton]} onPress={onDisconnect}>
            <Text style={styles.buttonText}>Disconnect</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.button, styles.connectButton]} onPress={onConnect}>
            <Text style={styles.buttonText}>Connect</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginVertical: 8,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
  },
  detail: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  rightSection: {
    marginLeft: 12,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  connectButton: {
    backgroundColor: '#2196F3',
  },
  disconnectButton: {
    backgroundColor: '#FF4444',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
