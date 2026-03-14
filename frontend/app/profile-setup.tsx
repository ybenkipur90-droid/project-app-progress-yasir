import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise', emoji: '🪑' },
  { key: 'light', label: 'Lightly Active', desc: '1-3 days/week', emoji: '🚶' },
  { key: 'moderate', label: 'Moderately Active', desc: '3-5 days/week', emoji: '🏃' },
  { key: 'very_active', label: 'Very Active', desc: '6-7 days/week', emoji: '🏋️' },
];
const GOALS = [
  { key: 'lose_weight', label: 'Lose Weight', emoji: '📉', desc: 'Burn fat & slim down', color: '#FF9F43', bg: '#FFF4E8' },
  { key: 'maintain', label: 'Maintain Weight', emoji: '⚖️', desc: 'Stay at current weight', color: '#0066EE', bg: '#EBF5FF' },
  { key: 'gain_muscle', label: 'Gain Muscle', emoji: '💪', desc: 'Build strength & mass', color: '#2ECC71', bg: '#E8F8F0' },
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

  const stepTitles = ['Basic Info', 'Body Metrics', 'Your Goal'];

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          {/* Progress Header */}
          {step <= 3 && (
            <LinearGradient colors={['#0066EE', '#003F8A']} style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Step {step} of 3</Text>
              <Text style={styles.progressStepTitle}>{stepTitles[step - 1]}</Text>
              <View style={styles.progressBarRow}>
                {[1, 2, 3].map(s => (
                  <View key={s} style={styles.progressBarSegment}>
                    <View style={[styles.progressBarFill, { backgroundColor: step >= s ? '#fff' : 'rgba(255,255,255,0.3)' }]} />
                  </View>
                ))}
              </View>
            </LinearGradient>
          )}

          {step === 1 && (
            <View style={styles.stepContainer} testID="step-1">
              <Text style={styles.stepEmoji}>👤</Text>
              <Text style={styles.stepTitle}>Basic Info</Text>
              <Text style={styles.stepSub}>Let's get to know you</Text>

              <Text style={styles.label}>Full Name</Text>
              <TextInput testID="name-input" style={styles.input} placeholder="Your name" placeholderTextColor="#A0A8B0" value={name} onChangeText={setName} />

              <Text style={styles.label}>Age</Text>
              <TextInput testID="age-input" style={styles.input} placeholder="e.g. 22" placeholderTextColor="#A0A8B0" value={age} onChangeText={setAge} keyboardType="numeric" />

              <Text style={styles.label}>Gender</Text>
              <View style={styles.genderRow}>
                {[{ key: 'male', label: '👨 Male', color: '#0066EE', bg: '#EBF5FF' }, { key: 'female', label: '👩 Female', color: '#8B5CF6', bg: '#F3EEFF' }].map(g => (
                  <TouchableOpacity testID={`gender-${g.key}`} key={g.key}
                    style={[styles.genderBtn, gender === g.key && { borderColor: g.color, backgroundColor: g.bg }]}
                    onPress={() => setGender(g.key)}
                  >
                    <Text style={[styles.genderText, gender === g.key && { color: g.color, fontWeight: '700' }]}>{g.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContainer} testID="step-2">
              <Text style={styles.stepEmoji}>📏</Text>
              <Text style={styles.stepTitle}>Body Metrics</Text>
              <Text style={styles.stepSub}>Used to calculate your calorie needs</Text>

              <Text style={styles.label}>Height (cm)</Text>
              <TextInput testID="height-input" style={styles.input} placeholder="e.g. 175" placeholderTextColor="#A0A8B0" value={height} onChangeText={setHeight} keyboardType="numeric" />

              <Text style={styles.label}>Weight (kg)</Text>
              <TextInput testID="weight-input" style={styles.input} placeholder="e.g. 70" placeholderTextColor="#A0A8B0" value={weight} onChangeText={setWeight} keyboardType="numeric" />

              <Text style={styles.label}>Activity Level</Text>
              {ACTIVITY_LEVELS.map(a => (
                <TouchableOpacity testID={`activity-${a.key}`} key={a.key}
                  style={[styles.listOption, activityLevel === a.key && styles.listOptionActive]}
                  onPress={() => setActivityLevel(a.key)}
                >
                  <Text style={styles.activityEmoji}>{a.emoji}</Text>
                  <View style={{ flex: 1 }}>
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
              <Text style={styles.stepEmoji}>🎯</Text>
              <Text style={styles.stepTitle}>Your Goal</Text>
              <Text style={styles.stepSub}>What do you want to achieve?</Text>
              {GOALS.map(g => (
                <TouchableOpacity testID={`goal-${g.key}`} key={g.key}
                  style={[styles.goalCard, fitnessGoal === g.key && { borderColor: g.color, backgroundColor: g.bg }]}
                  onPress={() => setFitnessGoal(g.key)}
                >
                  <Text style={styles.goalEmoji}>{g.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.goalLabel, fitnessGoal === g.key && { color: g.color }]}>{g.label}</Text>
                    <Text style={styles.goalDesc}>{g.desc}</Text>
                  </View>
                  {fitnessGoal === g.key && <Text style={[styles.check, { color: g.color }]}>✓</Text>}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {step === 4 && calculated && (
            <View style={styles.stepContainer} testID="step-4-results">
              <Text style={styles.stepEmoji}>🎉</Text>
              <Text style={styles.stepTitle}>Your Plan</Text>
              <Text style={styles.stepSub}>Calculated just for you, {name}!</Text>

              <View style={[styles.metricCard, { backgroundColor: '#EBF5FF', borderColor: '#0066EE' }]}>
                <Text style={styles.metricLabel}>Daily Goal Calories</Text>
                <Text style={[styles.metricValue, { color: '#0066EE' }]}>{calculated.goal_calories} kcal</Text>
              </View>
              <View style={[styles.metricCard, { backgroundColor: '#F5F6FA' }]}>
                <Text style={styles.metricLabel}>BMR (Base Metabolic Rate)</Text>
                <Text style={styles.metricValue}>{calculated.bmr} kcal</Text>
              </View>

              <View style={styles.macroRow}>
                <View style={[styles.macroCard, { backgroundColor: '#EBF5FF' }]}>
                  <Text style={[styles.macroValue, { color: '#0066EE' }]}>{calculated.daily_protein}g</Text>
                  <Text style={styles.macroLabel}>Protein</Text>
                </View>
                <View style={[styles.macroCard, { backgroundColor: '#FFF4E8' }]}>
                  <Text style={[styles.macroValue, { color: '#FF9F43' }]}>{calculated.daily_carbs}g</Text>
                  <Text style={styles.macroLabel}>Carbs</Text>
                </View>
                <View style={[styles.macroCard, { backgroundColor: '#E8F8F0' }]}>
                  <Text style={[styles.macroValue, { color: '#2ECC71' }]}>{calculated.daily_fat}g</Text>
                  <Text style={styles.macroLabel}>Fat</Text>
                </View>
              </View>
            </View>
          )}

          {/* Nav Buttons */}
          <View style={styles.navBtns}>
            {step > 1 && step < 4 && (
              <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)}>
                <Text style={styles.backBtnText}>← Back</Text>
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
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  progressHeader: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20 },
  progressLabel: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.7)', letterSpacing: 1, textTransform: 'uppercase' },
  progressStepTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 4, marginBottom: 16 },
  progressBarRow: { flexDirection: 'row', gap: 6 },
  progressBarSegment: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { flex: 1, borderRadius: 3 },
  stepContainer: { paddingHorizontal: 24, paddingTop: 24 },
  stepEmoji: { fontSize: 36, marginBottom: 6 },
  stepTitle: { fontSize: 26, fontWeight: '800', color: '#333333', marginBottom: 4 },
  stepSub: { fontSize: 14, color: '#7A7A7A', marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#555770', marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8ECF4', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#333333' },
  genderRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  genderBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#E8ECF4', alignItems: 'center', backgroundColor: '#fff' },
  genderText: { fontSize: 14, fontWeight: '600', color: '#7A7A7A' },
  activityEmoji: { fontSize: 22, marginRight: 4 },
  listOption: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#E8ECF4', backgroundColor: '#fff', marginBottom: 8, gap: 10 },
  listOptionActive: { borderColor: '#0066EE', backgroundColor: '#EBF5FF' },
  listOptionTitle: { fontSize: 14, fontWeight: '600', color: '#333333' },
  listOptionTitleActive: { color: '#0066EE' },
  listOptionDesc: { fontSize: 12, color: '#A0A8B0', marginTop: 2 },
  goalCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: 16, borderWidth: 1.5, borderColor: '#E8ECF4', backgroundColor: '#fff', marginBottom: 10 },
  goalEmoji: { fontSize: 28 },
  goalLabel: { fontSize: 15, fontWeight: '600', color: '#333333' },
  goalDesc: { fontSize: 12, color: '#A0A8B0', marginTop: 2 },
  check: { fontSize: 18, color: '#0066EE', fontWeight: '700' },
  metricCard: { borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#E8ECF4' },
  metricLabel: { fontSize: 13, color: '#7A7A7A', fontWeight: '500' },
  metricValue: { fontSize: 26, fontWeight: '800', color: '#333333', marginTop: 4 },
  macroRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  macroCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center' },
  macroValue: { fontSize: 20, fontWeight: '800', color: '#333333' },
  macroLabel: { fontSize: 11, color: '#7A7A7A', marginTop: 2, fontWeight: '600' },
  navBtns: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginTop: 32 },
  backBtn: { flex: 1, paddingVertical: 16, borderRadius: 16, borderWidth: 1.5, borderColor: '#E8ECF4', alignItems: 'center', backgroundColor: '#fff' },
  backBtnText: { fontSize: 15, fontWeight: '600', color: '#7A7A7A' },
  nextBtn: { flex: 1, backgroundColor: '#0066EE', paddingVertical: 16, borderRadius: 16, alignItems: 'center', shadowColor: '#0066EE', shadowOpacity: 0.35, shadowRadius: 10, elevation: 4 },
  nextBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
