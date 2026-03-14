import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';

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
    if (bmi < 18.5) return { label: 'Underweight', color: '#4DA3FF' };
    if (bmi < 25) return { label: 'Normal', color: '#2ECC71' };
    if (bmi < 30) return { label: 'Overweight', color: '#FF9F43' };
    return { label: 'Obese', color: '#FF4757' };
  };

  const goalLabel = (goal: string) => ({ lose_weight: 'Lose Weight', maintain: 'Maintain', gain_muscle: 'Gain Muscle' }[goal] || goal);
  const activityLabel = (a: string) => ({ sedentary: 'Sedentary', light: 'Lightly Active', moderate: 'Moderately Active', very_active: 'Very Active' }[a] || a);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#0066EE" /></View>;

  const bmiInfo = getBMILabel();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Banner */}
        <LinearGradient colors={['#0066EE', '#003F8A']} style={styles.headerBanner}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Profile</Text>
            <TouchableOpacity testID="edit-profile-btn" style={styles.editBtn} onPress={() => router.push('/profile-setup')}>
              <Ionicons name="pencil" size={15} color="#fff" />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.avatarSection} testID="profile-section">
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{profile?.name?.[0]?.toUpperCase() || 'U'}</Text>
            </View>
            <Text style={styles.profileName}>{profile?.name || 'User'}</Text>
            <Text style={styles.profileGoal}>{goalLabel(profile?.fitness_goal)} · {activityLabel(profile?.activity_level)}</Text>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats Row */}
          <View style={styles.statsRow} testID="stats-row">
            {[
              { label: 'Height', value: `${profile?.height}`, unit: 'cm', bg: '#EBF5FF', color: '#0066EE' },
              { label: 'Weight', value: `${profile?.weight}`, unit: 'kg', bg: '#E8F8F0', color: '#2ECC71' },
              { label: 'Age', value: `${profile?.age}`, unit: 'yrs', bg: '#FFF4E8', color: '#FF9F43' },
            ].map(s => (
              <View key={s.label} style={[styles.statCard, { backgroundColor: s.bg }]}>
                <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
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
              <View style={[styles.goalItem, { backgroundColor: '#EBF5FF' }]}>
                <Text style={[styles.goalValue, { color: '#0066EE' }]}>{profile?.goal_calories}</Text>
                <Text style={styles.goalUnit}>kcal</Text>
                <Text style={styles.goalLabel}>Goal Cal</Text>
              </View>
              <View style={[styles.goalItem, { backgroundColor: '#EBF5FF' }]}>
                <Text style={[styles.goalValue, { color: '#0066EE' }]}>{profile?.daily_protein}g</Text>
                <Text style={styles.goalLabel}>Protein</Text>
              </View>
              <View style={[styles.goalItem, { backgroundColor: '#FFF4E8' }]}>
                <Text style={[styles.goalValue, { color: '#FF9F43' }]}>{profile?.daily_carbs}g</Text>
                <Text style={styles.goalLabel}>Carbs</Text>
              </View>
              <View style={[styles.goalItem, { backgroundColor: '#E8F8F0' }]}>
                <Text style={[styles.goalValue, { color: '#2ECC71' }]}>{profile?.daily_fat}g</Text>
                <Text style={styles.goalLabel}>Fat</Text>
              </View>
            </View>
          </View>

          {/* Menu Items */}
          <View style={styles.menuSection}>
            <TouchableOpacity testID="progress-menu-btn" style={styles.menuItem} onPress={() => router.push('/progress')}>
              <View style={[styles.menuIcon, { backgroundColor: '#FFF4E8' }]}>
                <Ionicons name="bar-chart" size={18} color="#FF9F43" />
              </View>
              <Text style={styles.menuText}>View Progress</Text>
              <Ionicons name="chevron-forward" size={18} color="#E8ECF4" />
            </TouchableOpacity>
            <TouchableOpacity testID="meditation-menu-btn" style={styles.menuItem} onPress={() => router.push('/meditation')}>
              <View style={[styles.menuIcon, { backgroundColor: '#F3EEFF' }]}>
                <Ionicons name="leaf" size={18} color="#8B5CF6" />
              </View>
              <Text style={styles.menuText}>Meditation Sessions</Text>
              <Ionicons name="chevron-forward" size={18} color="#E8ECF4" />
            </TouchableOpacity>
            <TouchableOpacity testID="logout-btn" style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
              <View style={[styles.menuIcon, { backgroundColor: '#FFF0F1' }]}>
                <Ionicons name="log-out-outline" size={18} color="#FF4757" />
              </View>
              <Text style={[styles.menuText, { color: '#FF4757' }]}>Logout</Text>
              <Ionicons name="chevron-forward" size={18} color="#FFB3B8" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerBanner: { paddingTop: 8, paddingBottom: 30, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#fff' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  editBtnText: { fontSize: 13, fontWeight: '600', color: '#fff' },
  avatarSection: { alignItems: 'center', paddingBottom: 8 },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#fff' },
  profileName: { fontSize: 22, fontWeight: '800', color: '#fff' },
  profileGoal: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  content: { paddingHorizontal: 16, paddingBottom: 40, marginTop: -14 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statUnit: { fontSize: 10, color: '#A0A8B0', fontWeight: '500' },
  statLabel: { fontSize: 11, color: '#7A7A7A', fontWeight: '600', marginTop: 2 },
  bmiCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  bmiLeft: {},
  bmiTitle: { fontSize: 14, fontWeight: '700', color: '#333333', marginBottom: 8 },
  bmiBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start' },
  bmiLabel: { fontSize: 12, fontWeight: '700' },
  bmiValue: { fontSize: 36, fontWeight: '800' },
  goalsCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#333333', marginBottom: 12 },
  goalRow: { flexDirection: 'row', gap: 8 },
  goalItem: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center' },
  goalValue: { fontSize: 14, fontWeight: '800' },
  goalUnit: { fontSize: 9, color: '#A0A8B0' },
  goalLabel: { fontSize: 10, color: '#7A7A7A', fontWeight: '600', marginTop: 3 },
  menuSection: { gap: 8 },
  menuItem: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  logoutItem: {},
  menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  menuText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#333333' },
});
