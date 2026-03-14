import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EXERCISES } from '../data/exercises';
import { api } from '../utils/api';

const today = () => new Date().toISOString().split('T')[0];

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: '#34D399', intermediate: '#FBBF24', advanced: '#FB7185',
};

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = EXERCISES.find(e => e.id === id);

  const [setsCompleted, setSetsCompleted] = useState(exercise?.sets?.toString() || '3');
  const [repsCompleted, setRepsCompleted] = useState('12');
  const [loading, setLoading] = useState(false);

  if (!exercise) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}><Text>Exercise not found</Text></View>
      </SafeAreaView>
    );
  }

  const estCalories = Math.round(exercise.caloriesPerSession * (parseInt(setsCompleted) / exercise.sets));

  const logWorkout = async () => {
    if (!setsCompleted || !repsCompleted) { Alert.alert('Required', 'Please enter sets and reps'); return; }
    setLoading(true);
    try {
      await api.post('/diary/workouts', {
        exercise_name: exercise.name, category: exercise.category,
        sets_completed: parseInt(setsCompleted), reps_completed: parseInt(repsCompleted),
        calories_burned: estCalories, date: today(),
      });
      Alert.alert('Workout Logged! 💪', `${exercise.name} completed! ${estCalories} kcal burned`, [
        { text: 'Log Another', onPress: () => router.back() },
        { text: 'View Dashboard', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const catColors: Record<string, string> = { stretching: '#34D399', bodyweight: '#60A5FA', dumbbell: '#FB923C' };
  const catBg: Record<string, string> = { stretching: '#ECFDF5', bodyweight: '#EFF6FF', dumbbell: '#FFF7ED' };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity testID="back-btn" style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={22} color="#1E293B" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Exercise</Text>
            <View style={{ width: 36 }} />
          </View>

          {/* Exercise Card */}
          <View style={[styles.exerciseCard, { backgroundColor: catBg[exercise.category] }]} testID="exercise-card">
            <Text style={styles.exerciseEmoji}>{exercise.emoji}</Text>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.catBadge, { backgroundColor: catColors[exercise.category] }]}>
                <Text style={styles.catBadgeText}>{exercise.category}</Text>
              </View>
              <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLORS[exercise.difficulty] + '25' }]}>
                <Text style={[styles.diffText, { color: DIFFICULTY_COLORS[exercise.difficulty] }]}>{exercise.difficulty}</Text>
              </View>
            </View>
            <Text style={styles.muscleGroup}>{exercise.muscleGroup}</Text>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>How to do it</Text>
            <View style={styles.descCard}>
              <Text style={styles.descText}>{exercise.description}</Text>
            </View>
          </View>

          {/* Recommended */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recommended</Text>
            <View style={styles.recRow}>
              <View style={styles.recItem}>
                <Text style={styles.recValue}>{exercise.sets}</Text>
                <Text style={styles.recLabel}>Sets</Text>
              </View>
              <View style={styles.recDivider} />
              <View style={styles.recItem}>
                <Text style={styles.recValue}>{exercise.reps}</Text>
                <Text style={styles.recLabel}>Reps / Duration</Text>
              </View>
              <View style={styles.recDivider} />
              <View style={styles.recItem}>
                <Text style={styles.recValue}>~{exercise.caloriesPerSession}</Text>
                <Text style={styles.recLabel}>Cal burned</Text>
              </View>
            </View>
          </View>

          {/* Log Workout */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Log This Workout</Text>
            <View style={styles.logCard}>
              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Sets completed</Text>
                  <TextInput
                    testID="sets-input"
                    style={styles.input}
                    value={setsCompleted}
                    onChangeText={setSetsCompleted}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Reps per set</Text>
                  <TextInput
                    testID="reps-input"
                    style={styles.input}
                    value={repsCompleted}
                    onChangeText={setRepsCompleted}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={styles.estCal}>
                <Text style={styles.estCalLabel}>Estimated calories burned:</Text>
                <Text style={styles.estCalValue}>{estCalories} kcal</Text>
              </View>
            </View>
          </View>

          {/* Log Button */}
          <View style={styles.btnSection}>
            <TouchableOpacity
              testID="log-workout-btn"
              style={styles.logBtn}
              onPress={logWorkout}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="checkmark-circle" size={22} color="#fff" />
                  <Text style={styles.logBtnText}>Mark as Complete</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  exerciseCard: { marginHorizontal: 16, borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 16 },
  exerciseEmoji: { fontSize: 56, marginBottom: 10 },
  exerciseName: { fontSize: 24, fontWeight: '800', color: '#1E293B', textAlign: 'center', marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  catBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  catBadgeText: { fontSize: 12, fontWeight: '700', color: '#fff', textTransform: 'capitalize' },
  diffBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  diffText: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  muscleGroup: { fontSize: 14, color: '#64748B', fontWeight: '500', textAlign: 'center' },
  section: { marginHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  descCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  descText: { fontSize: 14, color: '#475569', lineHeight: 22 },
  recRow: { backgroundColor: '#fff', borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-around' },
  recItem: { alignItems: 'center' },
  recValue: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
  recLabel: { fontSize: 11, color: '#94A3B8', marginTop: 4, fontWeight: '500', textAlign: 'center' },
  recDivider: { width: 1, backgroundColor: '#F1F5F9' },
  logCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  inputRow: { flexDirection: 'row', gap: 12 },
  inputGroup: { flex: 1 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 18, fontWeight: '700', color: '#1E293B', textAlign: 'center' },
  estCal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  estCalLabel: { fontSize: 13, color: '#64748B' },
  estCalValue: { fontSize: 18, fontWeight: '800', color: '#34D399' },
  btnSection: { paddingHorizontal: 16, paddingBottom: 40 },
  logBtn: { backgroundColor: '#34D399', borderRadius: 18, paddingVertical: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#34D399', shadowOpacity: 0.35, shadowRadius: 14, elevation: 5 },
  logBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
