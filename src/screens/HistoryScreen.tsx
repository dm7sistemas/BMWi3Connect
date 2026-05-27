import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useBatteryStore } from '../store/useBatteryStore';
import { formatDate, formatTimestamp, formatDuration, formatPower } from '../utils/format';

export function HistoryScreen() {
  const { chargeSessions } = useBatteryStore();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Charge History</Text>

        {chargeSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyText}>
              No charge sessions recorded yet.{'\n'}Sessions will appear here once charging starts.
            </Text>
          </View>
        ) : (
          chargeSessions.map((session) => (
            <View key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <View style={styles.sessionDateBadge}>
                  <Text style={styles.sessionDate}>{formatDate(new Date(session.startTime))}</Text>
                </View>
                <Text
                  style={[
                    styles.sessionStatus,
                    { color: session.completed ? '#4CAF50' : '#FF6B35' },
                  ]}
                >
                  {session.completed ? 'Complete' : 'Interrupted'}
                </Text>
              </View>

              <View style={styles.sessionStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Duration</Text>
                  <Text style={styles.statValue}>
                    {formatDuration(new Date(session.startTime), session.endTime ? new Date(session.endTime) : null)}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Start SOC</Text>
                  <Text style={styles.statValue}>{Math.round(session.startSOC)}%</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>End SOC</Text>
                  <Text style={styles.statValue}>
                    {session.endSOC !== null ? `${Math.round(session.endSOC)}%` : '--'}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Peak Power</Text>
                  <Text style={styles.statValue}>{formatPower(session.peakPower)}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Max Current</Text>
                  <Text style={styles.statValue}>{session.maxCurrent.toFixed(1)}A</Text>
                </View>
                {(session.interruptions > 0) && (
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Interruptions</Text>
                    <Text style={[styles.statValue, { color: '#FF6B35' }]}>
                      {session.interruptions}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))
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
  sessionCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sessionDateBadge: {
    backgroundColor: '#2C2C2E',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  sessionDate: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '600',
  },
  sessionStatus: {
    fontSize: 13,
    fontWeight: '700',
  },
  sessionStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '33%',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
