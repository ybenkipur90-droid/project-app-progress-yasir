import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CalorieRing } from '../../components/CalorieRing';
import { api } from '../../utils/api';

const today = () => new Date().toISOString().split('T')[0];

const FEATURE_CARDS = [
  { id: 'diet', emoji: '🥗', title: 'Diet', subtitle: 'Log meals & track macros', color: '#ECFDF5', accent: '#34D399', route: '/diet' },
  { id: 'workout', emoji: '🏋️', title: 'Workout', subtitle: 'Exercise routines', color: '#EFF6FF', accent: '#60A5FA', route: '/workout' },
  { id: 'meditation', emoji: '🧘', title: 'Meditation', subtitle: 'Guided sessions', color: '#F5F3FF', accent: '#A78BFA', route: '/meditation' },
  { id: 'progress', emoji: '📊', title: 'Progress', subtitle: 'View your analytics', color: '#FFF7ED', accent: '#FB923C', route: '/progress' },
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor="#34D399" />}
      >
        {/* Header */}
        <View style={styles.header} testID="dashboard-header">
          <TouchableOpacity testID="notification-btn" style={styles.iconBtn}>
            <Ionicons name="notifications-outline" size={22} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.appTitle}>FitMetrics</Text>
          <TouchableOpacity testID="avatar-btn" style={styles.avatar} onPress={() => router.push('/(tabs)/profile')}>
            <Text style={styles.avatarText}>{profile?.name?.[0]?.toUpperCase() || 'U'}</Text>
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <View style={styles.greetRow}>
          <Text style={styles.greetText}>{greeting()}{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''} 👋</Text>
          <Text style={styles.dateText}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#34D399" />
          </View>
        ) : (
          <>
            {/* Calorie Ring */}
            <View style={styles.ringSection} testID="calorie-ring-section">
              <CalorieRing consumed={consumed} goal={goalCal} burned={burned} />

              {/* Summary Row */}
              <View style={styles.summaryRow}>
                {[
                  { label: 'Goal', value: Math.round(goalCal), color: '#64748B' },
                  { label: 'Food', value: Math.round(consumed), color: '#34D399' },
                  { label: 'Burned', value: Math.round(burned), color: '#FB7185' },
                  { label: 'Left', value: Math.round(remaining), color: '#60A5FA' },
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
                <View style={styles.macroRow}>
                  {[
                    { label: 'Protein', consumed: diary.totals?.protein || 0, goal: profile.daily_protein, color: '#34D399' },
                    { label: 'Carbs', consumed: diary.totals?.carbs || 0, goal: profile.daily_carbs, color: '#60A5FA' },
                    { label: 'Fat', consumed: diary.totals?.fat || 0, goal: profile.daily_fat, color: '#FB7185' },
                  ].map(m => (
                    <View key={m.label} style={styles.macroItem}>
                      <Text style={styles.macroConsumed}>{Math.round(m.consumed)}g</Text>
                      <Text style={styles.macroGoal}>/{Math.round(m.goal)}g</Text>
                      <View style={styles.macroTrack}>
                        <View style={[styles.macroFill, { width: `${Math.min((m.consumed / m.goal) * 100, 100)}%`, backgroundColor: m.color }]} />
                      </View>
                      <Text style={styles.macroLabel}>{m.label}</Text>
                    </View>
                  ))}
                </View>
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
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  appTitle: { fontSize: 22, fontWeight: '800', color: '#1E293B', letterSpacing: -0.5 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#34D399', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  greetRow: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  greetText: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
  dateText: { fontSize: 13, color: '#94A3B8', marginTop: 2 },
  loadingBox: { height: 300, justifyContent: 'center', alignItems: 'center' },
  ringSection: { alignItems: 'center', paddingVertical: 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', paddingHorizontal: 24, marginTop: 16 },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 18, fontWeight: '800' },
  summaryLabel: { fontSize: 11, color: '#94A3B8', marginTop: 2, fontWeight: '600' },
  macroCard: { marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  macroRow: { flexDirection: 'row', gap: 12 },
  macroItem: { flex: 1, alignItems: 'center' },
  macroConsumed: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  macroGoal: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
  macroTrack: { height: 6, width: '100%', backgroundColor: '#F1F5F9', borderRadius: 3, marginVertical: 6, overflow: 'hidden' },
  macroFill: { height: '100%', borderRadius: 3 },
  macroLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  cardsSection: { paddingHorizontal: 20, paddingBottom: 20 },
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  featureCard: { width: '47.5%', borderRadius: 20, padding: 16, minHeight: 130, justifyContent: 'space-between' },
  featureEmoji: { fontSize: 28, marginBottom: 4 },
  featureTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B' },
  featureSub: { fontSize: 11, color: '#64748B', marginTop: 2, lineHeight: 15 },
  featureArrow: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 8, alignSelf: 'flex-end' },
});
