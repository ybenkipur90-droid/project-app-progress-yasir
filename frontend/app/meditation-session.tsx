import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, G } from 'react-native-svg';
import { api } from '../utils/api';
import { MEDITATIONS } from '../data/meditations';

const today = () => new Date().toISOString().split('T')[0];

const SIZE = 220;
const RADIUS = 85;
const STROKE_WIDTH = 14;
const CENTER = SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function MeditationSessionScreen() {
  const params = useLocalSearchParams<{ id: string; title: string; duration: string; emoji: string; color: string; bgColor: string }>();
  const { id, title, duration, emoji, color, bgColor } = params;

  const totalSeconds = parseInt(duration) || 300;
  const session = MEDITATIONS.find(m => m.id === id);

  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsComplete(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && session?.instructions) {
      const elapsed = totalSeconds - timeLeft;
      const stepDuration = totalSeconds / session.instructions.length;
      const step = Math.floor(elapsed / stepDuration);
      setCurrentStep(Math.min(step, session.instructions.length - 1));
    }
  }, [timeLeft]);

  const progress = 1 - timeLeft / totalSeconds;
  const offset = CIRCUMFERENCE * (1 - progress);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      await api.post('/diary/meditation', {
        session_title: title, duration_seconds: totalSeconds - timeLeft, date: today(),
      });
      Alert.alert('Session Complete! 🧘', 'Great job! Your meditation has been logged.', [
        { text: 'Back to Meditation', onPress: () => router.replace('/meditation') },
        { text: 'Go Home', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const sessionColor = color || '#8B5CF6';
  const sessionBg = bgColor || '#F3EEFF';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="back-btn" style={styles.backBtn} onPress={() => { setIsRunning(false); router.back(); }}>
            <Ionicons name="arrow-back" size={22} color="#333333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Meditation</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Title */}
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.totalDuration}>{Math.floor(totalSeconds / 60)} min guided session</Text>

        {/* Timer Ring */}
        <View style={[styles.timerSection, { backgroundColor: sessionBg }]} testID="timer-section">
          <Svg width={SIZE} height={SIZE}>
            <G rotation="-90" origin={`${CENTER}, ${CENTER}`}>
              <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke="#E8ECF4" strokeWidth={STROKE_WIDTH} fill="none" />
              <Circle
                cx={CENTER} cy={CENTER} r={RADIUS}
                stroke={sessionColor} strokeWidth={STROKE_WIDTH} fill="none"
                strokeDasharray={`${CIRCUMFERENCE}`}
                strokeDashoffset={`${offset}`}
                strokeLinecap="round"
              />
            </G>
          </Svg>
          <View style={styles.timerCenter}>
            <Text style={styles.timerEmoji}>{emoji}</Text>
            <Text style={[styles.timerText, { color: sessionColor }]} testID="timer-display">
              {formatTime(timeLeft)}
            </Text>
            <Text style={styles.timerLabel}>{isComplete ? '✨ Complete!' : isRunning ? 'Breathe...' : 'Ready to start'}</Text>
          </View>
        </View>

        {/* Instruction */}
        {session?.instructions && (
          <View style={[styles.instructionCard, { borderLeftColor: sessionColor }]} testID="instruction-card">
            <Text style={styles.stepNumber}>Step {currentStep + 1} of {session.instructions.length}</Text>
            <Text style={styles.instructionText}>{session.instructions[currentStep]}</Text>
          </View>
        )}

        {/* Controls */}
        <View style={styles.controls}>
          {!isComplete ? (
            <>
              <TouchableOpacity
                testID="toggle-btn"
                style={[styles.mainBtn, { backgroundColor: sessionColor }]}
                onPress={() => setIsRunning(!isRunning)}
                activeOpacity={0.85}
              >
                <Ionicons name={isRunning ? 'pause' : 'play'} size={20} color="#fff" />
                <Text style={styles.mainBtnText}>{isRunning ? 'Pause' : 'Start'}</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="reset-btn" style={styles.resetBtn} onPress={() => { setIsRunning(false); setTimeLeft(totalSeconds); setCurrentStep(0); }}>
                <Ionicons name="refresh" size={18} color="#7A7A7A" />
                <Text style={styles.resetBtnText}>Reset</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              testID="complete-btn"
              style={[styles.mainBtn, { backgroundColor: sessionColor }]}
              onPress={handleComplete}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.mainBtnText}>Log Session</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* All Steps */}
        {session?.instructions && (
          <View style={styles.stepsSection}>
            <Text style={styles.stepsTitle}>Session Guide</Text>
            {session.instructions.map((inst, i) => (
              <View key={i} style={[styles.stepItem, i === currentStep && isRunning && { backgroundColor: sessionBg }]}>
                <View style={[styles.stepDot, { backgroundColor: i <= currentStep && isRunning ? sessionColor : '#E8ECF4' }]}>
                  <Text style={styles.stepDotText}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepText, i === currentStep && isRunning && { color: '#333333', fontWeight: '600' }]}>{inst}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { paddingTop: 8, paddingBottom: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#333333' },
  title: { fontSize: 26, fontWeight: '800', color: '#333333', marginTop: 12 },
  totalDuration: { fontSize: 13, color: '#A0A8B0', marginTop: 2, marginBottom: 20 },
  timerSection: { borderRadius: 28, alignItems: 'center', paddingVertical: 20, marginBottom: 16, position: 'relative' },
  timerCenter: { position: 'absolute', alignItems: 'center', top: '50%', marginTop: -50 },
  timerEmoji: { fontSize: 28, marginBottom: 4 },
  timerText: { fontSize: 44, fontWeight: '800', letterSpacing: -2 },
  timerLabel: { fontSize: 13, color: '#7A7A7A', fontWeight: '500', marginTop: 4 },
  instructionCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderLeftWidth: 4, marginBottom: 20 },
  stepNumber: { fontSize: 11, fontWeight: '700', color: '#A0A8B0', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 },
  instructionText: { fontSize: 15, color: '#333333', lineHeight: 22 },
  controls: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  mainBtn: { flex: 1, paddingVertical: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  mainBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  resetBtn: { paddingVertical: 16, paddingHorizontal: 20, borderRadius: 16, borderWidth: 1.5, borderColor: '#E8ECF4', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, backgroundColor: '#fff' },
  resetBtnText: { fontSize: 14, fontWeight: '600', color: '#7A7A7A' },
  stepsSection: {},
  stepsTitle: { fontSize: 15, fontWeight: '700', color: '#333333', marginBottom: 12 },
  stepItem: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 12, marginBottom: 6, alignItems: 'flex-start' },
  stepDot: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 1 },
  stepDotText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  stepText: { flex: 1, fontSize: 13, color: '#7A7A7A', lineHeight: 20 },
});
