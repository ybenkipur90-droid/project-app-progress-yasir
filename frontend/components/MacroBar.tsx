import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  label: string;
  consumed: number;
  goal: number;
  color: string;
  unit?: string;
}

export const MacroBar = ({ label, consumed, goal, color, unit = 'g' }: Props) => {
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const pct = Math.round(progress * 100);

  return (
    <View style={styles.container} testID={`macro-bar-${label.toLowerCase()}`}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {Math.round(consumed)}<Text style={styles.goal}>/{Math.round(goal)}{unit}</Text>
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#475569' },
  value: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
  goal: { fontWeight: '400', color: '#94A3B8' },
  track: { height: 8, backgroundColor: '#F1F5F9', borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
