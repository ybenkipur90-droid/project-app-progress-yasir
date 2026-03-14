import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MacroBar } from '../../components/MacroBar';
import { api } from '../../utils/api';

const today = () => new Date().toISOString().split('T')[0];

const RECIPES = [
  { id: 1, name: 'High Protein Bowl', emoji: '🥗', cal: 420, protein: 38, carbs: 35, fat: 12, time: '15 min', desc: 'Grilled chicken, brown rice, broccoli & chickpeas' },
  { id: 2, name: 'Oats Power Breakfast', emoji: '🥣', cal: 320, protein: 18, carbs: 52, fat: 6, time: '10 min', desc: 'Oats with banana, almonds & Greek yogurt' },
  { id: 3, name: 'Egg Veggie Stir Fry', emoji: '🍳', cal: 280, protein: 22, carbs: 18, fat: 14, time: '12 min', desc: 'Scrambled eggs with bell peppers, spinach & onions' },
  { id: 4, name: 'Salmon Quinoa Bowl', emoji: '🐟', cal: 510, protein: 42, carbs: 44, fat: 16, time: '20 min', desc: 'Baked salmon with quinoa, cucumber & tomato' },
  { id: 5, name: 'Paneer Tikka Wrap', emoji: '🫓', cal: 380, protein: 24, carbs: 42, fat: 13, time: '18 min', desc: 'Grilled paneer with chapati, curd & salad' },
  { id: 6, name: 'Banana Peanut Smoothie', emoji: '🥤', cal: 290, protein: 14, carbs: 38, fat: 9, time: '5 min', desc: 'Banana, peanut butter, low fat milk & chia seeds' },
];

export default function DietScreen() {
  const [tab, setTab] = useState<'log' | 'recipes'>('log');
  const [diary, setDiary] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [d, p] = await Promise.all([api.get(`/diary?date=${today()}`), api.get('/profile')]);
      setDiary(d);
      setProfile(p);
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  const deleteMeal = async (mealId: string) => {
    Alert.alert('Remove Meal', 'Remove this from your diary?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          try { await api.delete(`/diary/meals/${mealId}`); loadData(); }
          catch (e: any) { Alert.alert('Error', e.message); }
        },
      },
    ]);
  };

  const calPct = profile ? Math.min(Math.round(((diary?.totals?.calories || 0) / profile.goal_calories) * 100), 100) : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Diet</Text>
        <TouchableOpacity testID="add-meal-btn" style={styles.addBtn} onPress={() => router.push('/food-search')}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addBtnText}>Log Food</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {['log', 'recipes'].map(t => (
          <TouchableOpacity testID={`diet-tab-${t}`} key={t} style={[styles.tabBtn, tab === t && styles.tabBtnActive]} onPress={() => setTab(t as any)}>
            <Text style={[styles.tabBtnText, tab === t && styles.tabBtnTextActive]}>{t === 'log' ? "Today's Log" : 'Recipes'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#0066EE" /></View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor="#0066EE" />}
        >
          {tab === 'log' && (
            <View style={styles.content}>
              {/* Macro Summary */}
              {profile && diary && (
                <View style={styles.macroCard} testID="macro-summary">
                  <View style={styles.calHeader}>
                    <Text style={styles.sectionTitle}>Macros Today</Text>
                    <View style={styles.calBadge}>
                      <Text style={styles.calBadgeText}>{calPct}% of goal</Text>
                    </View>
                  </View>
                  <MacroBar label="Protein" consumed={diary.totals?.protein || 0} goal={profile.daily_protein} color="#0066EE" />
                  <MacroBar label="Carbs" consumed={diary.totals?.carbs || 0} goal={profile.daily_carbs} color="#FF9F43" />
                  <MacroBar label="Fat" consumed={diary.totals?.fat || 0} goal={profile.daily_fat} color="#2ECC71" />
                  <View style={styles.calRow}>
                    <Text style={styles.calLabel}>Calories consumed</Text>
                    <Text style={styles.calValue}>{Math.round(diary.totals?.calories || 0)} / {Math.round(profile.goal_calories)} kcal</Text>
                  </View>
                </View>
              )}

              {/* Meal List */}
              {diary?.meals?.length > 0 ? (
                <View style={styles.mealSection}>
                  <Text style={styles.sectionTitle}>Logged Meals ({diary.meals.length})</Text>
                  {diary.meals.map((meal: any) => (
                    <View key={meal.id} style={styles.mealCard} testID={`meal-item-${meal.id}`}>
                      <View style={styles.mealEmoji}>
                        <Text style={{ fontSize: 22 }}>🍽️</Text>
                      </View>
                      <View style={styles.mealLeft}>
                        <Text style={styles.mealName}>{meal.food_name}</Text>
                        <Text style={styles.mealMeta}>{meal.quantity}g · {meal.cooking_method?.replace('_', ' ')}</Text>
                        <View style={styles.macroPills}>
                          <View style={[styles.macroPill, { backgroundColor: '#EBF5FF' }]}>
                            <Text style={[styles.macroPillText, { color: '#0066EE' }]}>P: {meal.protein}g</Text>
                          </View>
                          <View style={[styles.macroPill, { backgroundColor: '#FFF4E8' }]}>
                            <Text style={[styles.macroPillText, { color: '#FF9F43' }]}>C: {meal.carbs}g</Text>
                          </View>
                          <View style={[styles.macroPill, { backgroundColor: '#E8F8F0' }]}>
                            <Text style={[styles.macroPillText, { color: '#2ECC71' }]}>F: {meal.fat}g</Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.mealRight}>
                        <Text style={styles.mealCal}>{Math.round(meal.calories)}</Text>
                        <Text style={styles.mealCalUnit}>kcal</Text>
                        <TouchableOpacity testID={`delete-meal-${meal.id}`} onPress={() => deleteMeal(meal.id)} style={styles.deleteBtn}>
                          <Ionicons name="trash-outline" size={16} color="#FF4757" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyBox} testID="empty-diary">
                  <Text style={styles.emptyEmoji}>🍽️</Text>
                  <Text style={styles.emptyTitle}>No meals logged yet</Text>
                  <Text style={styles.emptySub}>Tap "Log Food" to add your first meal</Text>
                  <TouchableOpacity testID="empty-add-meal-btn" style={styles.emptyBtn} onPress={() => router.push('/food-search')}>
                    <Ionicons name="add-circle" size={18} color="#fff" />
                    <Text style={styles.emptyBtnText}>Log Food</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {tab === 'recipes' && (
            <View style={styles.content}>
              <Text style={styles.sectionTitle}>Healthy Recipes</Text>
              {RECIPES.map(r => (
                <View key={r.id} style={styles.recipeCard} testID={`recipe-${r.id}`}>
                  <View style={styles.recipeEmojiBox}>
                    <Text style={{ fontSize: 32 }}>{r.emoji}</Text>
                  </View>
                  <View style={styles.recipeInfo}>
                    <Text style={styles.recipeName}>{r.name}</Text>
                    <Text style={styles.recipeDesc}>{r.desc}</Text>
                    <View style={styles.recipeStats}>
                      <View style={styles.recipeStatBadge}>
                        <Text style={styles.recipeStatText}>{r.cal} kcal</Text>
                      </View>
                      <Text style={styles.recipeDot}>·</Text>
                      <Text style={styles.recipeStat}>🔵 {r.protein}g P</Text>
                      <Text style={styles.recipeDot}>·</Text>
                      <Text style={styles.recipeStat}>⏱ {r.time}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: '#333333' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#0066EE', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, shadowColor: '#0066EE', shadowOpacity: 0.3, shadowRadius: 8, elevation: 3 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  tabRow: { flexDirection: 'row', marginHorizontal: 20, backgroundColor: '#E8ECF4', borderRadius: 12, padding: 3, marginBottom: 4 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#fff', shadowColor: '#0066EE', shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  tabBtnText: { fontSize: 13, fontWeight: '600', color: '#A0A8B0' },
  tabBtnTextActive: { color: '#0066EE', fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 100 },
  macroCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333333' },
  calBadge: { backgroundColor: '#EBF5FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  calBadgeText: { fontSize: 11, fontWeight: '700', color: '#0066EE' },
  calRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F5F6FA' },
  calLabel: { fontSize: 13, color: '#7A7A7A', fontWeight: '500' },
  calValue: { fontSize: 13, fontWeight: '700', color: '#0066EE' },
  mealSection: { gap: 10 },
  mealCard: { backgroundColor: '#fff', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  mealEmoji: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#F5F6FA', justifyContent: 'center', alignItems: 'center' },
  mealLeft: { flex: 1 },
  mealName: { fontSize: 14, fontWeight: '700', color: '#333333' },
  mealMeta: { fontSize: 11, color: '#A0A8B0', marginTop: 2 },
  macroPills: { flexDirection: 'row', gap: 4, marginTop: 5 },
  macroPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  macroPillText: { fontSize: 10, fontWeight: '700' },
  mealRight: { alignItems: 'flex-end', gap: 2 },
  mealCal: { fontSize: 18, fontWeight: '800', color: '#333333' },
  mealCalUnit: { fontSize: 10, color: '#A0A8B0' },
  deleteBtn: { marginTop: 4, padding: 4 },
  emptyBox: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  emptyEmoji: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#333333', marginBottom: 6 },
  emptySub: { fontSize: 14, color: '#A0A8B0', textAlign: 'center' },
  emptyBtn: { marginTop: 24, backgroundColor: '#0066EE', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 8, shadowColor: '#0066EE', shadowOpacity: 0.3, shadowRadius: 8, elevation: 3 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  recipeCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  recipeEmojiBox: { width: 56, height: 56, borderRadius: 14, backgroundColor: '#F5F6FA', justifyContent: 'center', alignItems: 'center' },
  recipeInfo: { flex: 1 },
  recipeName: { fontSize: 14, fontWeight: '700', color: '#333333' },
  recipeDesc: { fontSize: 12, color: '#7A7A7A', marginTop: 2 },
  recipeStats: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, flexWrap: 'wrap' },
  recipeStatBadge: { backgroundColor: '#EBF5FF', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  recipeStatText: { fontSize: 11, color: '#0066EE', fontWeight: '700' },
  recipeStat: { fontSize: 11, color: '#A0A8B0', fontWeight: '500' },
  recipeDot: { fontSize: 11, color: '#E8ECF4' },
});
