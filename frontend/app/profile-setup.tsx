import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
  { key: 'light', label: 'Lightly Active', desc: '1-3 days/week' },
  { key: 'moderate', label: 'Moderately Active', desc: '3-5 days/week' },
  { key: 'very_active', label: 'Very Active', desc: '6-7 days/week' },
];
const GOALS = [
  { key: 'lose_weight', label: 'Lose Weight', emoji: '📉' },
  { key: 'maintain', label: 'Maintain Weight', emoji: '⚖️' },
  { key: 'gain_muscle', label: 'Gain Muscle', emoji: '💪' },
];

export default function ProfileSetup() {
  const { markProfileCompleted } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [activityLevel, setActivityLevel] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [calculated, setCalculated] = useState<any>(null);

  const nextStep = () => {
    if (step === 1) {
      if (!name || !age || !gender) { Alert.alert('Required', 'Please fill all fields'); return; }
    } else if (step === 2) {
      if (!height || !weight || !activityLevel) { Alert.alert('Required', 'Please fill all fields'); return; }
    }
    setStep(s => s + 1);
  };

  const submit = async () => {
    if (!fitnessGoal) { Alert.alert('Required', 'Please select a fitness goal'); return; }
    setLoading(true);
    try {
      const result = await api.post('/profile', {
        name, age: parseInt(age), gender, height: parseFloat(height),
        weight: parseFloat(weight), activity_level: activityLevel, fitness_goal: fitnessGoal,
      });
      setCalculated(result);
      setStep(4);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const finish = async () => {
    await markProfileCompleted();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          {/* Progress */}
          <View style={styles.progressRow}>
            {[1, 2, 3].map(s => (
              <View key={s} style={[styles.progressDot, step >= s && styles.progressDotActive]} />
            ))}
          </View>

          {step === 1 && (
            <View style={styles.stepContainer} testID="step-1">
              <Text style={styles.stepTitle}>👤 Basic Info</Text>
              <Text style={styles.stepSub}>Let's get to know you</Text>
              <Text style={styles.label}>Full Name</Text>
              <TextInput testID="name-input" style={styles.input} placeholder="Your name" placeholderTextColor="#94A3B8" value={name} onChangeText={setName} />
              <Text style={styles.label}>Age</Text>
              <TextInput testID="age-input" style={styles.input} placeholder="e.g. 22" placeholderTextColor="#94A3B8" value={age} onChangeText={setAge} keyboardType="numeric" />
              <Text style={styles.label}>Gender</Text>
              <View style={styles.optionRow}>
                {['male', 'female'].map(g => (
                  <TouchableOpacity testID={`gender-${g}`} key={g} style={[styles.optionBtn, gender === g && styles.optionBtnActive]} onPress={() => setGender(g)}>
                    <Text style={[styles.optionText, gender === g && styles.optionTextActive]}>{g === 'male' ? '👨 Male' : '👩 Female'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContainer} testID="step-2">
              <Text style={styles.stepTitle}>📏 Body Metrics</Text>
              <Text style={styles.stepSub}>Used to calculate your calorie needs</Text>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput testID="height-input" style={styles.input} placeholder="e.g. 175" placeholderTextColor="#94A3B8" value={height} onChangeText={setHeight} keyboardType="numeric" />
              <Text style={styles.label}>Weight (kg)</Text>
              <TextInput testID="weight-input" style={styles.input} placeholder="e.g. 70" placeholderTextColor="#94A3B8" value={weight} onChangeText={setWeight} keyboardType="numeric" />
              <Text style={styles.label}>Activity Level</Text>
              {ACTIVITY_LEVELS.map(a => (
                <TouchableOpacity testID={`activity-${a.key}`} key={a.key} style={[styles.listOption, activityLevel === a.key && styles.listOptionActive]} onPress={() => setActivityLevel(a.key)}>
                  <View>
                    <Text style={[styles.listOptionTitle, activityLevel === a.key && styles.listOptionTitleActive]}>{a.label}</Text>
                    <Text style={styles.listOptionDesc}>{a.desc}</Text>
                  </View>
                  {activityLevel === a.key && <Text style={styles.check}>✓</Text>}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepContainer} testID="step-3">
              <Text style={styles.stepTitle}>🎯 Your Goal</Text>
              <Text style={styles.stepSub}>What do you want to achieve?</Text>
              {GOALS.map(g => (
                <TouchableOpacity testID={`goal-${g.key}`} key={g.key} style={[styles.goalCard, fitnessGoal === g.key && styles.goalCardActive]} onPress={() => setFitnessGoal(g.key)}>
                  <Text style={styles.goalEmoji}>{g.emoji}</Text>
                  <Text style={[styles.goalLabel, fitnessGoal === g.key && styles.goalLabelActive]}>{g.label}</Text>
                  {fitnessGoal === g.key && <Text style={styles.check}>✓</Text>}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {step === 4 && calculated && (
            <View style={styles.stepContainer} testID="step-4-results">
              <Text style={styles.stepTitle}>🎉 Your Plan</Text>
              <Text style={styles.stepSub}>Calculated just for you, {name}!</Text>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Daily Goal Calories</Text>
                <Text style={styles.metricValue}>{calculated.goal_calories} kcal</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>BMR (Base Metabolic Rate)</Text>
                <Text style={styles.metricValue}>{calculated.bmr} kcal</Text>
              </View>
              <View style={styles.macroRow}>
                <View style={[styles.macroCard, { backgroundColor: '#ECFDF5' }]}>
                  <Text style={styles.macroValue}>{calculated.daily_protein}g</Text>
                  <Text style={styles.macroLabel}>Protein</Text>
                </View>
                <View style={[styles.macroCard, { backgroundColor: '#EFF6FF' }]}>
                  <Text style={styles.macroValue}>{calculated.daily_carbs}g</Text>
                  <Text style={styles.macroLabel}>Carbs</Text>
                </View>
                <View style={[styles.macroCard, { backgroundColor: '#FFF1F2' }]}>
                  <Text style={styles.macroValue}>{calculated.daily_fat}g</Text>
                  <Text style={styles.macroLabel}>Fat</Text>
                </View>
              </View>
            </View>
          )}

          {/* Nav Buttons */}
          <View style={styles.navBtns}>
            {step > 1 && step < 4 && (
              <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)}>
                <Text style={styles.backBtnText}>Back</Text>
              </TouchableOpacity>
            )}
            {step < 3 && (
              <TouchableOpacity testID="next-btn" style={styles.nextBtn} onPress={nextStep}>
                <Text style={styles.nextBtnText}>Next →</Text>
              </TouchableOpacity>
            )}
            {step === 3 && (
              <TouchableOpacity testID="save-profile-btn" style={styles.nextBtn} onPress={submit} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.nextBtnText}>Calculate My Plan ✨</Text>}
              </TouchableOpacity>
            )}
            {step === 4 && (
              <TouchableOpacity testID="start-app-btn" style={styles.nextBtn} onPress={finish}>
                <Text style={styles.nextBtnText}>Start FitMetrics 🚀</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  progressRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 20, paddingBottom: 8 },
  progressDot: { width: 32, height: 6, borderRadius: 3, backgroundColor: '#E2E8F0' },
  progressDotActive: { backgroundColor: '#34D399' },
  stepContainer: { paddingHorizontal: 24, paddingTop: 20 },
  stepTitle: { fontSize: 28, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
  stepSub: { fontSize: 14, color: '#64748B', marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#1E293B' },
  optionRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  optionBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center', backgroundColor: '#fff' },
  optionBtnActive: { borderColor: '#34D399', backgroundColor: '#ECFDF5' },
  optionText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  optionTextActive: { color: '#059669' },
  listOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#fff', marginBottom: 8 },
  listOptionActive: { borderColor: '#34D399', backgroundColor: '#ECFDF5' },
  listOptionTitle: { fontSize: 14, fontWeight: '600', color: '#1E293B' },
  listOptionTitleActive: { color: '#059669' },
  listOptionDesc: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  goalCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: 16, borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#fff', marginBottom: 10 },
  goalCardActive: { borderColor: '#34D399', backgroundColor: '#ECFDF5' },
  goalEmoji: { fontSize: 28 },
  goalLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1E293B' },
  goalLabelActive: { color: '#059669' },
  check: { fontSize: 18, color: '#34D399', fontWeight: '700' },
  metricCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  metricLabel: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  metricValue: { fontSize: 26, fontWeight: '800', color: '#1E293B', marginTop: 4 },
  macroRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  macroCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center' },
  macroValue: { fontSize: 20, fontWeight: '800', color: '#1E293B' },
  macroLabel: { fontSize: 11, color: '#64748B', marginTop: 2, fontWeight: '600' },
  navBtns: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginTop: 32 },
  backBtn: { flex: 1, paddingVertical: 16, borderRadius: 16, borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center' },
  backBtnText: { fontSize: 15, fontWeight: '600', color: '#64748B' },
  nextBtn: { flex: 1, backgroundColor: '#34D399', paddingVertical: 16, borderRadius: 16, alignItems: 'center', shadowColor: '#34D399', shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 },
  nextBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
