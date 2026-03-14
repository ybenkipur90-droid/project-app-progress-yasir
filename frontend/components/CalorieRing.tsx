import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

interface Props {
  consumed: number;
  goal: number;
  burned: number;
}

const SIZE = 220;
const RADIUS = 85;
const STROKE_WIDTH = 18;
const CENTER = SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const CalorieRing = ({ consumed, goal, burned }: Props) => {
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const offset = CIRCUMFERENCE * (1 - progress);
  const remaining = Math.max(goal - consumed + burned, 0);

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE}>
        <G rotation="-90" origin={`${CENTER}, ${CENTER}`}>
          <Circle
            cx={CENTER} cy={CENTER} r={RADIUS}
            stroke="#E2E8F0" strokeWidth={STROKE_WIDTH} fill="none"
          />
          <Circle
            cx={CENTER} cy={CENTER} r={RADIUS}
            stroke="#34D399" strokeWidth={STROKE_WIDTH} fill="none"
            strokeDasharray={`${CIRCUMFERENCE}`}
            strokeDashoffset={`${offset}`}
            strokeLinecap="round"
          />
        </G>
      </Svg>
      <View style={styles.center}>
        <Text style={styles.label}>Remaining</Text>
        <Text style={styles.value}>{Math.round(remaining)}</Text>
        <Text style={styles.unit}>kcal</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center' },
  label: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  value: { fontSize: 38, fontWeight: '800', color: '#1E293B', marginVertical: 2 },
  unit: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
});
