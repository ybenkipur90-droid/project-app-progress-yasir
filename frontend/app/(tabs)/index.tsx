import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CalorieRing } from '../../components/CalorieRing';
import { MacroBar } from '../../components/MacroBar';
import { api } from '../../utils/api';

const today = () => new Date().toISOString().split('T')[0];

const FEATURE_CARDS = [
  { id: 'diet', emoji: '🥗', title: 'Diet', subtitle: 'Log meals & track macros', color: '#EBF5FF', accent: '#0066EE', route: '/diet' },
  { id: 'workout', emoji: '🏋️', title: 'Workout', subtitle: 'Exercise routines', color: '#E8F8F0', accent: '#2ECC71', route: '/workout' },
  { id: 'meditation', emoji: '🧘', title: 'Meditation', subtitle: 'Guided sessions', color: '#F3EEFF', accent: '#8B5CF6', route: '/meditation' },
  { id: 'progress', emoji: '📊', title: 'Progress', subtitle: 'View your analytics', color: '#FFF4E8', accent: '#FF9F43', route: '/progress' },
];

export default function Dashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [diary, setDiary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [p, d] = await Promise.all([
        api.get('/profile'),
        api.get(`/diary?date=${today()}`),
      ]);
      setProfile(p);
      setDiary(d);
    } catch (e) {
      console.log('Dashboard load error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  const goalCal = profile?.goal_calories || 2000;
  const consumed = diary?.totals?.calories || 0;
  const burned = diary?.totals?.calories_burned || 0;
  const remaining = Math.max(goalCal - consumed + burned, 0);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor="#0066EE" />}
      >
        {/* Header with gradient */}
        <LinearGradient colors={['#0066EE', '#003F8A']} style={styles.headerGradient}>
          <View style={styles.headerRow} testID="dashboard-header">
            <TouchableOpacity testID="notification-btn" style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={22} color="rgba(255,255,255,0.9)" />
            </TouchableOpacity>
            <Text style={styles.appTitle}>FitMetrics</Text>
            <TouchableOpacity testID="avatar-btn" style={styles.avatar} onPress={() => router.push('/(tabs)/profile')}>
              <Text style={styles.avatarText}>{profile?.name?.[0]?.toUpperCase() || 'U'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.greetRow}>
            <Text style={styles.greetText}>{greeting()}{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''} 👋</Text>
            <Text style={styles.dateText}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</Text>
          </View>
        </LinearGradient>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#0066EE" />
          </View>
        ) : (
          <>
            {/* Calorie Ring Card */}
            <View style={styles.ringCard} testID="calorie-ring-section">
              <CalorieRing consumed={consumed} goal={goalCal} burned={burned} />

              {/* Summary Row */}
              <View style={styles.summaryRow}>
                {[
                  { label: 'Goal', value: Math.round(goalCal), color: '#7A7A7A' },
                  { label: 'Food', value: Math.round(consumed), color: '#0066EE' },
                  { label: 'Burned', value: Math.round(burned), color: '#FF4757' },
                  { label: 'Left', value: Math.round(remaining), color: '#FF9F43' },
                ].map(item => (
                  <View key={item.label} style={styles.summaryItem}>
                    <Text style={[styles.summaryValue, { color: item.color }]}>{item.value}</Text>
                    <Text style={styles.summaryLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Macro Quick View */}
            {profile && diary && (
              <View style={styles.macroCard} testID="macro-quick-view">
                <Text style={styles.sectionTitle}>Today's Macros</Text>
                <MacroBar label="Protein" consumed={diary.totals?.protein || 0} goal={profile.daily_protein} color="#0066EE" />
                <MacroBar label="Carbs" consumed={diary.totals?.carbs || 0} goal={profile.daily_carbs} color="#FF9F43" />
                <MacroBar label="Fat" consumed={diary.totals?.fat || 0} goal={profile.daily_fat} color="#2ECC71" />
              </View>
            )}

            {/* Feature Cards */}
            <View style={styles.cardsSection}>
              <Text style={styles.sectionTitle}>Explore</Text>
              <View style={styles.cardsGrid}>
                {FEATURE_CARDS.map(card => (
                  <TouchableOpacity
                    testID={`feature-card-${card.id}`}
                    key={card.id}
                    style={[styles.featureCard, { backgroundColor: card.color }]}
                    onPress={() => router.push(card.route as any)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.featureEmoji}>{card.emoji}</Text>
                    <Text style={styles.featureTitle}>{card.title}</Text>
                    <Text style={styles.featureSub}>{card.subtitle}</Text>
                    <View style={[styles.featureArrow, { backgroundColor: card.accent }]}>
                      <Ionicons name="arrow-forward" size={14} color="#fff" />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  headerGradient: { paddingTop: 8, paddingBottom: 28, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  appTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  avatarText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  greetRow: { paddingTop: 4 },
  greetText: { fontSize: 20, fontWeight: '700', color: '#fff' },
  dateText: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  loadingBox: { height: 300, justifyContent: 'center', alignItems: 'center' },
  ringCard: { marginHorizontal: 16, marginTop: -16, backgroundColor: '#fff', borderRadius: 24, padding: 16, alignItems: 'center', shadowColor: '#0066EE', shadowOpacity: 0.08, shadowRadius: 16, elevation: 4, marginBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', paddingHorizontal: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F5F6FA' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 18, fontWeight: '800' },
  summaryLabel: { fontSize: 11, color: '#A0A8B0', marginTop: 2, fontWeight: '600' },
  macroCard: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333333', marginBottom: 12 },
  cardsSection: { paddingHorizontal: 16, paddingBottom: 20 },
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  featureCard: { width: '47.5%', borderRadius: 20, padding: 16, minHeight: 130, justifyContent: 'space-between' },
  featureEmoji: { fontSize: 28, marginBottom: 4 },
  featureTitle: { fontSize: 15, fontWeight: '700', color: '#333333' },
  featureSub: { fontSize: 11, color: '#7A7A7A', marginTop: 2, lineHeight: 15 },
  featureArrow: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 8, alignSelf: 'flex-end' },
});
