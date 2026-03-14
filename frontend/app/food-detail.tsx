import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../utils/api';

const today = () => new Date().toISOString().split('T')[0];

const COOKING_METHODS = [
  { key: 'steamed', label: 'Steamed', emoji: '♨️', mult: 1.0 },
  { key: 'air_fried', label: 'Air Fried', emoji: '💨', mult: 1.05 },
  { key: 'shallow_fry', label: 'Shallow Fry', emoji: '🍳', mult: 1.15 },
  { key: 'deep_fry', label: 'Deep Fry', emoji: '🔥', mult: 1.30 },
];

const PORTIONS = [
  { label: 'Tiny', grams: 30 }, { label: 'Small', grams: 50 },
  { label: 'Medium', grams: 100 }, { label: 'Large', grams: 150 },
  { label: 'XLarge', grams: 200 }, { label: 'Custom', grams: 0 },
];

export default function FoodDetailScreen() {
  const params = useLocalSearchParams();
  const { id, name, category, calories, protein, carbs, fat } = params;

  const [cookingMethod, setCookingMethod] = useState('steamed');
  const [portion, setPortion] = useState('Medium');
  const [customGrams, setCustomGrams] = useState('100');
  const [loading, setLoading] = useState(false);

  const getGrams = () => {
    if (portion === 'Custom') return parseFloat(customGrams) || 0;
    return PORTIONS.find(p => p.label === portion)?.grams || 100;
  };

  const mult = COOKING_METHODS.find(m => m.key === cookingMethod)?.mult || 1.0;
  const ratio = getGrams() / 100;

  const calcCal = () => Math.round(parseFloat(calories as string) * ratio * mult);
  const calcMacro = (val: string) => Math.round(parseFloat(val) * ratio * 10) / 10;

  const addToDiary = async () => {
    if (getGrams() <= 0) { Alert.alert('Error', 'Please enter a valid quantity'); return; }
    setLoading(true);
    try {
      await api.post('/diary/meals', {
        food_id: id, food_name: name, quantity: getGrams(),
        cooking_method: cookingMethod, meal_type: 'meal', date: today(),
      });
      Alert.alert('Added!', `${name} added to your diary`, [
        { text: 'Log More', onPress: () => router.back() },
        { text: 'View Diary', onPress: () => { router.push('/(tabs)/diet'); } },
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
              <Ionicons name="arrow-back" size={22} color="#1E293B" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Food Details</Text>
            <View style={{ width: 36 }} />
          </View>

          {/* Food Name Card */}
          <View style={styles.foodCard} testID="food-name-card">
            <Text style={styles.foodEmoji}>🍽️</Text>
            <Text style={styles.foodName}>{name}</Text>
            <Text style={styles.foodCategory}>{category}</Text>
            <Text style={styles.per100g}>Nutrition per 100g</Text>
            <View style={styles.baseNutrition}>
              {[
                { label: 'Calories', value: calories, unit: 'kcal', color: '#34D399' },
                { label: 'Protein', value: protein, unit: 'g', color: '#60A5FA' },
                { label: 'Carbs', value: carbs, unit: 'g', color: '#FBBF24' },
                { label: 'Fat', value: fat, unit: 'g', color: '#FB7185' },
              ].map(n => (
                <View key={n.label} style={styles.baseItem}>
                  <Text style={[styles.baseVal, { color: n.color }]}>{n.value}{n.unit}</Text>
                  <Text style={styles.baseLabel}>{n.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Cooking Method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cooking Method</Text>
            <View style={styles.cookRow}>
              {COOKING_METHODS.map(m => (
                <TouchableOpacity
                  testID={`cooking-${m.key}`}
                  key={m.key}
                  style={[styles.cookBtn, cookingMethod === m.key && styles.cookBtnActive]}
                  onPress={() => setCookingMethod(m.key)}
                >
                  <Text style={styles.cookEmoji}>{m.emoji}</Text>
                  <Text style={[styles.cookLabel, cookingMethod === m.key && styles.cookLabelActive]}>{m.label}</Text>
                  <Text style={styles.cookMult}>×{m.mult}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Portion Size */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Portion Size</Text>
            <View style={styles.portionRow}>
              {PORTIONS.map(p => (
                <TouchableOpacity
                  testID={`portion-${p.label}`}
                  key={p.label}
                  style={[styles.portionBtn, portion === p.label && styles.portionBtnActive]}
                  onPress={() => setPortion(p.label)}
                >
                  <Text style={[styles.portionLabel, portion === p.label && styles.portionLabelActive]}>{p.label}</Text>
                  {p.grams > 0 && <Text style={styles.portionGrams}>{p.grams}g</Text>}
                </TouchableOpacity>
              ))}
            </View>
            {portion === 'Custom' && (
              <View style={styles.customInput}>
                <TextInput
                  testID="custom-grams-input"
                  style={styles.gramsInput}
                  placeholder="Enter grams"
                  placeholderTextColor="#94A3B8"
                  value={customGrams}
                  onChangeText={setCustomGrams}
                  keyboardType="numeric"
                />
                <Text style={styles.gramsUnit}>grams</Text>
              </View>
            )}
          </View>

          {/* Nutrition Preview */}
          <View style={[styles.section, styles.nutritionPreview]} testID="nutrition-preview">
            <Text style={styles.sectionTitle}>Nutrition for {getGrams()}g</Text>
            <View style={styles.nutritionGrid}>
              {[
                { label: 'Calories', value: calcCal(), unit: 'kcal', color: '#34D399', bg: '#ECFDF5' },
                { label: 'Protein', value: calcMacro(protein as string), unit: 'g', color: '#60A5FA', bg: '#EFF6FF' },
                { label: 'Carbs', value: calcMacro(carbs as string), unit: 'g', color: '#FBBF24', bg: '#FFFBEB' },
                { label: 'Fat', value: calcMacro(fat as string), unit: 'g', color: '#FB7185', bg: '#FFF1F2' },
              ].map(n => (
                <View key={n.label} style={[styles.nutritionItem, { backgroundColor: n.bg }]}>
                  <Text style={[styles.nutritionVal, { color: n.color }]}>{n.value}</Text>
                  <Text style={styles.nutritionUnit}>{n.unit}</Text>
                  <Text style={styles.nutritionLabel}>{n.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Add to Diary */}
          <View style={styles.addSection}>
            <TouchableOpacity
              testID="add-to-diary-btn"
              style={styles.addBtn}
              onPress={addToDiary}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="add-circle" size={22} color="#fff" />
                  <Text style={styles.addBtnText}>Add to Diary — {calcCal()} kcal</Text>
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
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  foodCard: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  foodEmoji: { fontSize: 48, marginBottom: 8 },
  foodName: { fontSize: 22, fontWeight: '800', color: '#1E293B', textAlign: 'center' },
  foodCategory: { fontSize: 13, color: '#94A3B8', marginTop: 4, marginBottom: 12 },
  per100g: { fontSize: 12, color: '#64748B', fontWeight: '500', marginBottom: 12 },
  baseNutrition: { flexDirection: 'row', gap: 12 },
  baseItem: { alignItems: 'center' },
  baseVal: { fontSize: 14, fontWeight: '800' },
  baseLabel: { fontSize: 10, color: '#94A3B8', marginTop: 2 },
  section: { marginHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  cookRow: { flexDirection: 'row', gap: 8 },
  cookBtn: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1.5, borderColor: 'transparent' },
  cookBtnActive: { backgroundColor: '#ECFDF5', borderColor: '#34D399' },
  cookEmoji: { fontSize: 18, marginBottom: 4 },
  cookLabel: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  cookLabelActive: { color: '#059669' },
  cookMult: { fontSize: 10, color: '#94A3B8', marginTop: 2 },
  portionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  portionBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, backgroundColor: '#F1F5F9', borderWidth: 1.5, borderColor: 'transparent', alignItems: 'center' },
  portionBtnActive: { backgroundColor: '#ECFDF5', borderColor: '#34D399' },
  portionLabel: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  portionLabelActive: { color: '#059669' },
  portionGrams: { fontSize: 10, color: '#94A3B8', marginTop: 1 },
  customInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', paddingHorizontal: 14, marginTop: 10 },
  gramsInput: { flex: 1, fontSize: 15, color: '#1E293B', paddingVertical: 12 },
  gramsUnit: { fontSize: 14, color: '#94A3B8', fontWeight: '500' },
  nutritionPreview: { backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  nutritionGrid: { flexDirection: 'row', gap: 10 },
  nutritionItem: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center' },
  nutritionVal: { fontSize: 18, fontWeight: '800' },
  nutritionUnit: { fontSize: 9, color: '#94A3B8' },
  nutritionLabel: { fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 4 },
  addSection: { paddingHorizontal: 16, paddingBottom: 40, marginTop: 8 },
  addBtn: { backgroundColor: '#34D399', borderRadius: 18, paddingVertical: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#34D399', shadowOpacity: 0.35, shadowRadius: 14, elevation: 5 },
  addBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
