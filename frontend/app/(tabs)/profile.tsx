import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import { useState } from 'react';

export default function ProfileScreen() {
  const { logout } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const p = await api.get('/profile');
      setProfile(p);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  useFocusEffect(useCallback(() => { loadProfile(); }, []));

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const getBMI = () => {
    if (!profile) return '—';
    const bmi = profile.weight / ((profile.height / 100) ** 2);
    return bmi.toFixed(1);
  };

  const getBMILabel = () => {
    const bmi = parseFloat(getBMI());
    if (bmi < 18.5) return { label: 'Underweight', color: '#60A5FA' };
    if (bmi < 25) return { label: 'Normal', color: '#34D399' };
    if (bmi < 30) return { label: 'Overweight', color: '#FBBF24' };
    return { label: 'Obese', color: '#FB7185' };
  };

  const goalLabel = (goal: string) => ({ lose_weight: 'Lose Weight', maintain: 'Maintain', gain_muscle: 'Gain Muscle' }[goal] || goal);
  const activityLabel = (a: string) => ({ sedentary: 'Sedentary', light: 'Lightly Active', moderate: 'Moderately Active', very_active: 'Very Active' }[a] || a);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#34D399" /></View>;

  const bmiInfo = getBMILabel();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity testID="edit-profile-btn" style={styles.editBtn} onPress={() => router.push('/profile-setup')}>
            <Ionicons name="pencil" size={16} color="#34D399" />
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Avatar & Name */}
        <View style={styles.avatarSection} testID="profile-section">
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{profile?.name?.[0]?.toUpperCase() || 'U'}</Text>
          </View>
          <Text style={styles.profileName}>{profile?.name || 'User'}</Text>
          <Text style={styles.profileGoal}>{goalLabel(profile?.fitness_goal)} · {activityLabel(profile?.activity_level)}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow} testID="stats-row">
          {[
            { label: 'Height', value: `${profile?.height}`, unit: 'cm', color: '#ECFDF5' },
            { label: 'Weight', value: `${profile?.weight}`, unit: 'kg', color: '#EFF6FF' },
            { label: 'Age', value: `${profile?.age}`, unit: 'yrs', color: '#FFF7ED' },
          ].map(s => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: s.color }]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statUnit}>{s.unit}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* BMI */}
        <View style={styles.bmiCard} testID="bmi-card">
          <View style={styles.bmiLeft}>
            <Text style={styles.bmiTitle}>Body Mass Index (BMI)</Text>
            <View style={[styles.bmiBadge, { backgroundColor: bmiInfo.color + '20' }]}>
              <Text style={[styles.bmiLabel, { color: bmiInfo.color }]}>{bmiInfo.label}</Text>
            </View>
          </View>
          <Text style={[styles.bmiValue, { color: bmiInfo.color }]}>{getBMI()}</Text>
        </View>

        {/* Calorie Goals */}
        <View style={styles.goalsCard} testID="calorie-goals">
          <Text style={styles.sectionTitle}>Daily Targets</Text>
          <View style={styles.goalRow}>
            <View style={[styles.goalItem, { backgroundColor: '#ECFDF5' }]}>
              <Text style={styles.goalValue}>{profile?.goal_calories}</Text>
              <Text style={styles.goalUnit}>kcal</Text>
              <Text style={styles.goalLabel}>Goal Cal</Text>
            </View>
            <View style={[styles.goalItem, { backgroundColor: '#EFF6FF' }]}>
              <Text style={styles.goalValue}>{profile?.daily_protein}g</Text>
              <Text style={styles.goalLabel}>Protein</Text>
            </View>
            <View style={[styles.goalItem, { backgroundColor: '#F5F3FF' }]}>
              <Text style={styles.goalValue}>{profile?.daily_carbs}g</Text>
              <Text style={styles.goalLabel}>Carbs</Text>
            </View>
            <View style={[styles.goalItem, { backgroundColor: '#FFF1F2' }]}>
              <Text style={styles.goalValue}>{profile?.daily_fat}g</Text>
              <Text style={styles.goalLabel}>Fat</Text>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          <TouchableOpacity testID="progress-menu-btn" style={styles.menuItem} onPress={() => router.push('/progress')}>
            <View style={[styles.menuIcon, { backgroundColor: '#FFF7ED' }]}>
              <Ionicons name="bar-chart" size={18} color="#FB923C" />
            </View>
            <Text style={styles.menuText}>View Progress</Text>
            <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
          </TouchableOpacity>
          <TouchableOpacity testID="meditation-menu-btn" style={styles.menuItem} onPress={() => router.push('/meditation')}>
            <View style={[styles.menuIcon, { backgroundColor: '#F5F3FF' }]}>
              <Ionicons name="leaf" size={18} color="#A78BFA" />
            </View>
            <Text style={styles.menuText}>Meditation Sessions</Text>
            <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
          </TouchableOpacity>
          <TouchableOpacity testID="logout-btn" style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
            <View style={[styles.menuIcon, { backgroundColor: '#FFF1F2' }]}>
              <Ionicons name="log-out-outline" size={18} color="#FB7185" />
            </View>
            <Text style={[styles.menuText, { color: '#FB7185' }]}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color="#FECDD3" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: '#1E293B' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ECFDF5', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  editBtnText: { fontSize: 13, fontWeight: '600', color: '#34D399' },
  avatarSection: { alignItems: 'center', paddingVertical: 20 },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#34D399', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#fff' },
  profileName: { fontSize: 22, fontWeight: '800', color: '#1E293B' },
  profileGoal: { fontSize: 13, color: '#64748B', marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: '#1E293B' },
  statUnit: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
  statLabel: { fontSize: 11, color: '#64748B', fontWeight: '600', marginTop: 2 },
  bmiCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  bmiLeft: {},
  bmiTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  bmiBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start' },
  bmiLabel: { fontSize: 12, fontWeight: '700' },
  bmiValue: { fontSize: 36, fontWeight: '800' },
  goalsCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  goalRow: { flexDirection: 'row', gap: 8 },
  goalItem: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center' },
  goalValue: { fontSize: 14, fontWeight: '800', color: '#1E293B' },
  goalUnit: { fontSize: 9, color: '#94A3B8' },
  goalLabel: { fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 3 },
  menuSection: { gap: 8 },
  menuItem: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  logoutItem: {},
  menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  menuText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#1E293B' },
});
