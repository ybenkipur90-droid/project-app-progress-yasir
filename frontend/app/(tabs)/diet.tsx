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

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Diet</Text>
        <TouchableOpacity testID="add-meal-btn" style={styles.addBtn} onPress={() => router.push('/food-search')}>
          <Ionicons name="add" size={22} color="#fff" />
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
        <View style={styles.center}><ActivityIndicator size="large" color="#34D399" /></View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor="#34D399" />}
        >
          {tab === 'log' && (
            <View style={styles.content}>
              {/* Macro Summary */}
              {profile && diary && (
                <View style={styles.macroCard} testID="macro-summary">
                  <Text style={styles.sectionTitle}>Macros Today</Text>
                  <MacroBar label="Protein" consumed={diary.totals?.protein || 0} goal={profile.daily_protein} color="#34D399" />
                  <MacroBar label="Carbs" consumed={diary.totals?.carbs || 0} goal={profile.daily_carbs} color="#60A5FA" />
                  <MacroBar label="Fat" consumed={diary.totals?.fat || 0} goal={profile.daily_fat} color="#FB7185" />
                  <View style={styles.calRow}>
                    <Text style={styles.calLabel}>Calories consumed</Text>
                    <Text style={styles.calValue}>{Math.round(diary.totals?.calories || 0)} / {Math.round(profile.goal_calories)} kcal</Text>
                  </View>
                </View>
              )}

              {/* Meal List */}
              {diary?.meals?.length > 0 ? (
                <View style={styles.mealSection}>
                  <Text style={styles.sectionTitle}>Logged Meals</Text>
                  {diary.meals.map((meal: any) => (
                    <View key={meal.id} style={styles.mealCard} testID={`meal-item-${meal.id}`}>
                      <View style={styles.mealLeft}>
                        <Text style={styles.mealName}>{meal.food_name}</Text>
                        <Text style={styles.mealMeta}>{meal.quantity}g · {meal.cooking_method?.replace('_', ' ')}</Text>
                        <Text style={styles.mealMacros}>P: {meal.protein}g · C: {meal.carbs}g · F: {meal.fat}g</Text>
                      </View>
                      <View style={styles.mealRight}>
                        <Text style={styles.mealCal}>{Math.round(meal.calories)}</Text>
                        <Text style={styles.mealCalUnit}>kcal</Text>
                        <TouchableOpacity testID={`delete-meal-${meal.id}`} onPress={() => deleteMeal(meal.id)} style={styles.deleteBtn}>
                          <Ionicons name="trash-outline" size={16} color="#FB7185" />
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
                    <Text style={styles.emptyBtnText}>+ Log Food</Text>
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
                  <Text style={styles.recipeEmoji}>{r.emoji}</Text>
                  <View style={styles.recipeInfo}>
                    <Text style={styles.recipeName}>{r.name}</Text>
                    <Text style={styles.recipeDesc}>{r.desc}</Text>
                    <View style={styles.recipeStats}>
                      <Text style={styles.recipeStat}>{r.cal} kcal</Text>
                      <Text style={styles.recipeDot}>·</Text>
                      <Text style={styles.recipeStat}>P: {r.protein}g</Text>
                      <Text style={styles.recipeDot}>·</Text>
                      <Text style={styles.recipeStat}>C: {r.carbs}g</Text>
                      <Text style={styles.recipeDot}>·</Text>
                      <Text style={styles.recipeStat}>{r.time}</Text>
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
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: '#1E293B' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#34D399', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  tabRow: { flexDirection: 'row', marginHorizontal: 20, backgroundColor: '#F1F5F9', borderRadius: 12, padding: 3, marginBottom: 4 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#fff' },
  tabBtnText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
  tabBtnTextActive: { color: '#1E293B' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 100 },
  macroCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  calRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  calLabel: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  calValue: { fontSize: 13, fontWeight: '700', color: '#34D399' },
  mealSection: { gap: 10 },
  mealCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  mealLeft: { flex: 1 },
  mealName: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  mealMeta: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  mealMacros: { fontSize: 11, color: '#64748B', marginTop: 3 },
  mealRight: { alignItems: 'flex-end', gap: 2 },
  mealCal: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
  mealCalUnit: { fontSize: 10, color: '#94A3B8' },
  deleteBtn: { marginTop: 4, padding: 4 },
  emptyBox: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  emptyEmoji: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  emptySub: { fontSize: 14, color: '#94A3B8', textAlign: 'center' },
  emptyBtn: { marginTop: 24, backgroundColor: '#34D399', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  recipeCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  recipeEmoji: { fontSize: 36, marginTop: 4 },
  recipeInfo: { flex: 1 },
  recipeName: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  recipeDesc: { fontSize: 12, color: '#64748B', marginTop: 2 },
  recipeStats: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, flexWrap: 'wrap' },
  recipeStat: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },
  recipeDot: { fontSize: 11, color: '#CBD5E1' },
});
