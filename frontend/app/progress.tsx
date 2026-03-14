import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import { api } from '../utils/api';

const { width } = Dimensions.get('window');
const chartWidth = width - 40;

const CHART_CONFIG = {
  backgroundColor: '#fff',
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(52, 211, 153, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
  propsForDots: { r: '4', strokeWidth: '2', stroke: '#34D399' },
};

const BAR_CHART_CONFIG = {
  ...CHART_CONFIG,
  color: (opacity = 1) => `rgba(96, 165, 250, ${opacity})`,
};

export default function ProgressScreen() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  const loadProgress = async () => {
    try {
      const [p, prog] = await Promise.all([api.get('/profile'), api.get('/progress?days=7')]);
      setProfile(p);
      setData(prog);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  useFocusEffect(useCallback(() => { loadProgress(); }, []));

  if (loading) return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}><ActivityIndicator size="large" color="#34D399" /></View>
    </SafeAreaView>
  );

  const calorieLabels = data?.calorie_data?.map((d: any) => d.label) || [];
  const calorieValues = data?.calorie_data?.map((d: any) => Math.max(d.consumed, 0)) || [];
  const workoutCounts = data?.workout_data?.map((d: any) => d.count) || [];

  const hasCalData = calorieValues.some((v: number) => v > 0);
  const hasWorkoutData = workoutCounts.some((v: number) => v > 0);

  const macroData = data?.macro_data || { protein: 0, carbs: 0, fat: 0 };
  const totalMacros = macroData.protein + macroData.carbs + macroData.fat;
  const hasMacroData = totalMacros > 0;

  const pieData = [
    { name: 'Protein', population: macroData.protein || 0.1, color: '#34D399', legendFontColor: '#64748B', legendFontSize: 12 },
    { name: 'Carbs', population: macroData.carbs || 0.1, color: '#60A5FA', legendFontColor: '#64748B', legendFontSize: 12 },
    { name: 'Fat', population: macroData.fat || 0.1, color: '#FB7185', legendFontColor: '#64748B', legendFontSize: 12 },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="back-btn" style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.title}>Progress</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow} testID="stats-row">
          <View style={[styles.statCard, { backgroundColor: '#ECFDF5' }]}>
            <Text style={styles.statValue}>{data?.total_meditations || 0}</Text>
            <Text style={styles.statLabel}>Meditations</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#EFF6FF' }]}>
            <Text style={styles.statValue}>{workoutCounts.reduce((a: number, b: number) => a + b, 0)}</Text>
            <Text style={styles.statLabel}>Workouts (7d)</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#FFF7ED' }]}>
            <Text style={styles.statValue}>{profile?.goal_calories || 0}</Text>
            <Text style={styles.statLabel}>Daily Goal</Text>
          </View>
        </View>

        {/* Calorie Chart */}
        <View style={styles.chartCard} testID="calorie-chart">
          <Text style={styles.chartTitle}>Calorie Intake — Last 7 Days</Text>
          {hasCalData ? (
            <LineChart
              data={{ labels: calorieLabels, datasets: [{ data: calorieValues.length ? calorieValues : [0] }] }}
              width={chartWidth - 32}
              height={180}
              chartConfig={CHART_CONFIG}
              bezier
              style={styles.chart}
              withInnerLines={false}
            />
          ) : (
            <View style={styles.noData}>
              <Text style={styles.noDataEmoji}>📊</Text>
              <Text style={styles.noDataText}>Log meals to see your calorie trend</Text>
            </View>
          )}
        </View>

        {/* Workout Chart */}
        <View style={styles.chartCard} testID="workout-chart">
          <Text style={styles.chartTitle}>Workouts Completed — Last 7 Days</Text>
          {hasWorkoutData ? (
            <BarChart
              data={{ labels: calorieLabels, datasets: [{ data: workoutCounts.length ? workoutCounts : [0] }] }}
              width={chartWidth - 32}
              height={180}
              chartConfig={BAR_CHART_CONFIG}
              style={styles.chart}
              yAxisLabel=""
              yAxisSuffix=""
              withInnerLines={false}
              showValuesOnTopOfBars
            />
          ) : (
            <View style={styles.noData}>
              <Text style={styles.noDataEmoji}>💪</Text>
              <Text style={styles.noDataText}>Log workouts to see your activity</Text>
            </View>
          )}
        </View>

        {/* Macro Pie Chart */}
        <View style={styles.chartCard} testID="macro-chart">
          <Text style={styles.chartTitle}>Today's Macro Distribution</Text>
          {hasMacroData ? (
            <PieChart
              data={pieData}
              width={chartWidth - 32}
              height={180}
              chartConfig={CHART_CONFIG}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="0"
              center={[0, 0]}
            />
          ) : (
            <View style={styles.noData}>
              <Text style={styles.noDataEmoji}>🥗</Text>
              <Text style={styles.noDataText}>Log food to see your macro split</Text>
            </View>
          )}
          {hasMacroData && (
            <View style={styles.macroLegend}>
              {[
                { label: 'Protein', value: macroData.protein, color: '#34D399' },
                { label: 'Carbs', value: macroData.carbs, color: '#60A5FA' },
                { label: 'Fat', value: macroData.fat, color: '#FB7185' },
              ].map(m => (
                <View key={m.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: m.color }]} />
                  <Text style={styles.legendLabel}>{m.label}</Text>
                  <Text style={styles.legendValue}>{Math.round(m.value)}g</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, paddingBottom: 16 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: '#1E293B' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800', color: '#1E293B' },
  statLabel: { fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 3, textAlign: 'center' },
  chartCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  chartTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  chart: { borderRadius: 12, marginLeft: -8 },
  noData: { height: 120, justifyContent: 'center', alignItems: 'center', gap: 8 },
  noDataEmoji: { fontSize: 36 },
  noDataText: { fontSize: 13, color: '#94A3B8', textAlign: 'center' },
  macroLegend: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 12, color: '#64748B' },
  legendValue: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
});
