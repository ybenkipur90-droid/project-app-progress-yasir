import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EXERCISES } from '../data/exercises';
import { api } from '../utils/api';

const today = () => new Date().toISOString().split('T')[0];

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: '#2ECC71', intermediate: '#FF9F43', advanced: '#FF4757',
};

const CAT_COLORS: Record<string, string> = { stretching: '#2ECC71', bodyweight: '#0066EE', dumbbell: '#FF9F43' };
const CAT_BG: Record<string, [string, string]> = {
  stretching: ['#2ECC71', '#1aad61'],
  bodyweight: ['#0066EE', '#003F8A'],
  dumbbell: ['#FF9F43', '#e68930'],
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
  const catColor = CAT_COLORS[exercise.category] || '#0066EE';
  const catGradient = CAT_BG[exercise.category] || ['#0066EE', '#003F8A'];

  const logWorkout = async () => {
    if (!setsCompleted || !repsCompleted) { Alert.alert('Required', 'Please enter sets and reps'); return; }
    setLoading(true);
    try {
      await api.post('/diary/workouts', {
        exercise_name: exercise.name, category: exercise.category,
        sets_completed: parseInt(setsCompleted), reps_completed: parseInt(repsCompleted),
        calories_burned: estCalories, date: today(),
      });
      Alert.alert('Workout Logged! 💪', `${exercise.name} completed!\n${estCalories} kcal burned`, [
        { text: 'Log Another', onPress: () => router.back() },
        { text: 'View Dashboard', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity testID="back-btn" style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={22} color="#333333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Exercise</Text>
            <View style={{ width: 36 }} />
          </View>

          {/* Exercise Hero */}
          <LinearGradient colors={catGradient as [string, string]} style={styles.exerciseHero} testID="exercise-card">
            <Text style={styles.exerciseEmoji}>{exercise.emoji}</Text>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.catBadge}>
                <Text style={styles.catBadgeText}>{exercise.category.charAt(0).toUpperCase() + exercise.category.slice(1)}</Text>
              </View>
              <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLORS[exercise.difficulty] + '30' }]}>
                <Text style={[styles.diffText, { color: '#fff' }]}>{exercise.difficulty}</Text>
              </View>
            </View>
            <Text style={styles.muscleGroup}>{exercise.muscleGroup}</Text>
          </LinearGradient>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>How to do it</Text>
            <View style={styles.descCard}>
              <Text style={styles.descText}>{exercise.description}</Text>
            </View>
          </View>

          {/* Recommended Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recommended</Text>
            <View style={styles.recRow}>
              <View style={styles.recItem}>
                <Text style={[styles.recValue, { color: catColor }]}>{exercise.sets}</Text>
                <Text style={styles.recLabel}>Sets</Text>
              </View>
              <View style={styles.recDivider} />
              <View style={styles.recItem}>
                <Text style={[styles.recValue, { color: catColor }]}>{exercise.reps}</Text>
                <Text style={styles.recLabel}>Reps/Duration</Text>
              </View>
              <View style={styles.recDivider} />
              <View style={styles.recItem}>
                <Text style={[styles.recValue, { color: '#FF9F43' }]}>~{exercise.caloriesPerSession}</Text>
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
                <Text style={styles.estCalLabel}>Estimated calories burned</Text>
                <View style={styles.estCalBadge}>
                  <Ionicons name="flame" size={14} color="#FF9F43" />
                  <Text style={styles.estCalValue}>{estCalories} kcal</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Log Button */}
          <View style={styles.btnSection}>
            <TouchableOpacity
              testID="log-workout-btn"
              style={[styles.logBtn, { backgroundColor: catColor }]}
              onPress={logWorkout}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="checkmark-circle" size={22} color="#fff" />
                  <Text style={styles.logBtnText}>Mark as Complete 💪</Text>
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
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#333333' },
  exerciseHero: { marginHorizontal: 16, borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 16 },
  exerciseEmoji: { fontSize: 60, marginBottom: 10 },
  exerciseName: { fontSize: 24, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  catBadge: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  catBadgeText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  diffBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  diffText: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  muscleGroup: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  section: { marginHorizontal: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#333333', marginBottom: 10 },
  descCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  descText: { fontSize: 14, color: '#555770', lineHeight: 22 },
  recRow: { backgroundColor: '#fff', borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-around' },
  recItem: { alignItems: 'center' },
  recValue: { fontSize: 18, fontWeight: '800' },
  recLabel: { fontSize: 11, color: '#A0A8B0', marginTop: 4, fontWeight: '500', textAlign: 'center' },
  recDivider: { width: 1, backgroundColor: '#E8ECF4' },
  logCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  inputRow: { flexDirection: 'row', gap: 12 },
  inputGroup: { flex: 1 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: '#7A7A7A', marginBottom: 6 },
  input: { backgroundColor: '#F5F6FA', borderWidth: 1.5, borderColor: '#E8ECF4', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 18, fontWeight: '700', color: '#333333', textAlign: 'center' },
  estCal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F5F6FA' },
  estCalLabel: { fontSize: 13, color: '#7A7A7A' },
  estCalBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF4E8', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  estCalValue: { fontSize: 15, fontWeight: '800', color: '#FF9F43' },
  btnSection: { paddingHorizontal: 16, paddingBottom: 40 },
  logBtn: { borderRadius: 18, paddingVertical: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowOpacity: 0.35, shadowRadius: 14, elevation: 5 },
  logBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
