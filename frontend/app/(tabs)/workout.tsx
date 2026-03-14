import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { EXERCISES, Exercise } from '../../data/exercises';

const CATEGORIES = [
  { key: 'stretching', label: 'Stretching', emoji: '🤸', color: '#ECFDF5', accent: '#34D399' },
  { key: 'bodyweight', label: 'Bodyweight', emoji: '💪', color: '#EFF6FF', accent: '#60A5FA' },
  { key: 'dumbbell', label: 'Dumbbell', emoji: '🏋️', color: '#FFF7ED', accent: '#FB923C' },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: '#34D399',
  intermediate: '#FBBF24',
  advanced: '#FB7185',
};

export default function WorkoutScreen() {
  const [activeCategory, setActiveCategory] = useState('stretching');
  const filtered = EXERCISES.filter(e => e.category === activeCategory);

  const cat = CATEGORIES.find(c => c.key === activeCategory)!;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Workout</Text>
        <Text style={styles.subtitle}>{filtered.length} exercises</Text>
      </View>

      {/* Category Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
        {CATEGORIES.map(c => (
          <TouchableOpacity
            testID={`category-${c.key}`}
            key={c.key}
            style={[styles.catPill, activeCategory === c.key && { backgroundColor: c.accent }]}
            onPress={() => setActiveCategory(c.key)}
          >
            <Text style={styles.catEmoji}>{c.emoji}</Text>
            <Text style={[styles.catLabel, activeCategory === c.key && styles.catLabelActive]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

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
            <View style={styles.exerciseLeft}>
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
              <Text style={styles.exerciseCalVal}>~{item.caloriesPerSession}</Text>
              <Text style={styles.exerciseCalUnit}>kcal</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  title: { fontSize: 26, fontWeight: '800', color: '#1E293B' },
  subtitle: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
  catRow: { paddingHorizontal: 20, gap: 10, paddingBottom: 12 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: '#F1F5F9' },
  catEmoji: { fontSize: 16 },
  catLabel: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  catLabelActive: { color: '#fff' },
  list: { paddingHorizontal: 20, paddingBottom: 100, gap: 10 },
  exerciseCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderLeftWidth: 4, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  exerciseLeft: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center' },
  exerciseEmoji: { fontSize: 22 },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  exerciseMuscle: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  exerciseMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  diffText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  exerciseSets: { fontSize: 11, color: '#64748B', fontWeight: '500' },
  exerciseCal: { alignItems: 'center' },
  exerciseCalVal: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  exerciseCalUnit: { fontSize: 9, color: '#94A3B8' },
});
