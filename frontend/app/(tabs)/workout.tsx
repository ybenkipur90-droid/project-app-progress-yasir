import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { EXERCISES, Exercise } from '../../data/exercises';

const CATEGORIES = [
  { key: 'stretching', label: 'Stretching', emoji: '🤸', color: '#E8F8F0', accent: '#2ECC71' },
  { key: 'bodyweight', label: 'Bodyweight', emoji: '💪', color: '#EBF5FF', accent: '#0066EE' },
  { key: 'dumbbell', label: 'Dumbbell', emoji: '🏋️', color: '#FFF4E8', accent: '#FF9F43' },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: '#2ECC71',
  intermediate: '#FF9F43',
  advanced: '#FF4757',
};

export default function WorkoutScreen() {
  const [activeCategory, setActiveCategory] = useState('stretching');
  const filtered = EXERCISES.filter(e => e.category === activeCategory);
  const cat = CATEGORIES.find(c => c.key === activeCategory)!;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Workout</Text>
          <Text style={styles.subtitle}>{filtered.length} exercises available</Text>
        </View>
      </View>

      {/* Category Tabs */}
      <View style={styles.catRow}>
        {CATEGORIES.map(c => (
          <TouchableOpacity
            testID={`category-${c.key}`}
            key={c.key}
            style={[styles.catTab, activeCategory === c.key && styles.catTabActive, activeCategory === c.key && { borderBottomColor: c.accent }]}
            onPress={() => setActiveCategory(c.key)}
          >
            <Text style={styles.catEmoji}>{c.emoji}</Text>
            <Text style={[styles.catLabel, activeCategory === c.key && { color: c.accent, fontWeight: '700' }]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Active Category Banner */}
      <View style={[styles.catBanner, { backgroundColor: cat.color }]}>
        <Text style={{ fontSize: 28 }}>{cat.emoji}</Text>
        <View style={{ marginLeft: 12 }}>
          <Text style={[styles.catBannerTitle, { color: cat.accent }]}>{cat.label} Exercises</Text>
          <Text style={styles.catBannerSub}>Tap an exercise to see instructions & log</Text>
        </View>
      </View>

      {/* Exercise List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }: { item: Exercise }) => (
          <TouchableOpacity
            testID={`exercise-${item.id}`}
            style={[styles.exerciseCard, { borderLeftColor: cat.accent }]}
            onPress={() => router.push({ pathname: '/exercise-detail', params: { id: item.id } })}
            activeOpacity={0.8}
          >
            <View style={[styles.exerciseLeft, { backgroundColor: cat.color }]}>
              <Text style={styles.exerciseEmoji}>{item.emoji}</Text>
            </View>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{item.name}</Text>
              <Text style={styles.exerciseMuscle}>{item.muscleGroup}</Text>
              <View style={styles.exerciseMeta}>
                <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLORS[item.difficulty] + '20' }]}>
                  <Text style={[styles.diffText, { color: DIFFICULTY_COLORS[item.difficulty] }]}>{item.difficulty}</Text>
                </View>
                <Text style={styles.exerciseSets}>{item.sets} sets · {item.reps}</Text>
              </View>
            </View>
            <View style={styles.exerciseCal}>
              <Text style={[styles.exerciseCalVal, { color: cat.accent }]}>~{item.caloriesPerSession}</Text>
              <Text style={styles.exerciseCalUnit}>kcal</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', color: '#333333' },
  subtitle: { fontSize: 13, color: '#A0A8B0', fontWeight: '500', marginTop: 2 },
  catRow: { flexDirection: 'row', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#E8ECF4', backgroundColor: '#fff', marginBottom: 8 },
  catTab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  catTabActive: {},
  catEmoji: { fontSize: 18, marginBottom: 3 },
  catLabel: { fontSize: 12, fontWeight: '600', color: '#A0A8B0' },
  catBanner: { marginHorizontal: 16, marginBottom: 8, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center' },
  catBannerTitle: { fontSize: 15, fontWeight: '700' },
  catBannerSub: { fontSize: 11, color: '#7A7A7A', marginTop: 2 },
  list: { paddingHorizontal: 16, paddingBottom: 100, gap: 8 },
  exerciseCard: { backgroundColor: '#fff', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderLeftWidth: 4, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  exerciseLeft: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  exerciseEmoji: { fontSize: 22 },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 14, fontWeight: '700', color: '#333333' },
  exerciseMuscle: { fontSize: 11, color: '#A0A8B0', marginTop: 2 },
  exerciseMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  diffText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  exerciseSets: { fontSize: 11, color: '#7A7A7A', fontWeight: '500' },
  exerciseCal: { alignItems: 'center' },
  exerciseCalVal: { fontSize: 16, fontWeight: '800' },
  exerciseCalUnit: { fontSize: 9, color: '#A0A8B0' },
});
