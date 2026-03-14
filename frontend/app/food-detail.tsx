import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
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
      Alert.alert('Added! 🎉', `${name} added to your diary`, [
        { text: 'Log More', onPress: () => router.back() },
        { text: 'View Diary', onPress: () => { router.replace('/(tabs)/diet'); } },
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
              <Ionicons name="arrow-back" size={22} color="#333333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Food Details</Text>
            <View style={{ width: 36 }} />
          </View>

          {/* Food Hero Card */}
          <LinearGradient colors={['#0066EE', '#003F8A']} style={styles.foodHero} testID="food-name-card">
            <Text style={styles.foodEmoji}>🍽️</Text>
            <Text style={styles.foodName}>{name}</Text>
            <Text style={styles.foodCategory}>{category}</Text>
            <Text style={styles.per100g}>Nutrition per 100g</Text>
            <View style={styles.baseNutrition}>
              {[
                { label: 'Cal', value: calories, unit: 'kcal', bg: 'rgba(255,159,67,0.25)', color: '#FF9F43' },
                { label: 'Protein', value: protein, unit: 'g', bg: 'rgba(255,255,255,0.2)', color: '#fff' },
                { label: 'Carbs', value: carbs, unit: 'g', bg: 'rgba(255,255,255,0.2)', color: '#fff' },
                { label: 'Fat', value: fat, unit: 'g', bg: 'rgba(46,204,113,0.25)', color: '#2ECC71' },
              ].map(n => (
                <View key={n.label} style={[styles.baseItem, { backgroundColor: n.bg }]}>
                  <Text style={[styles.baseVal, { color: n.color }]}>{n.value}{n.unit}</Text>
                  <Text style={styles.baseLabel}>{n.label}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>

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
                  placeholderTextColor="#A0A8B0"
                  value={customGrams}
                  onChangeText={setCustomGrams}
                  keyboardType="numeric"
                />
                <Text style={styles.gramsUnit}>grams</Text>
              </View>
            )}
          </View>

          {/* Nutrition Preview */}
          <View style={[styles.section, styles.nutritionCard]} testID="nutrition-preview">
            <Text style={styles.sectionTitle}>Nutrition for {getGrams()}g</Text>
            <View style={styles.nutritionGrid}>
              {[
                { label: 'Calories', value: calcCal(), unit: 'kcal', color: '#FF9F43', bg: '#FFF4E8' },
                { label: 'Protein', value: calcMacro(protein as string), unit: 'g', color: '#0066EE', bg: '#EBF5FF' },
                { label: 'Carbs', value: calcMacro(carbs as string), unit: 'g', color: '#FF9F43', bg: '#FFF4E8' },
                { label: 'Fat', value: calcMacro(fat as string), unit: 'g', color: '#2ECC71', bg: '#E8F8F0' },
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
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#333333' },
  foodHero: { marginHorizontal: 16, borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 16 },
  foodEmoji: { fontSize: 48, marginBottom: 8 },
  foodName: { fontSize: 22, fontWeight: '800', color: '#fff', textAlign: 'center' },
  foodCategory: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4, marginBottom: 12 },
  per100g: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: '500', marginBottom: 12 },
  baseNutrition: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  baseItem: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12 },
  baseVal: { fontSize: 13, fontWeight: '800' },
  baseLabel: { fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  section: { marginHorizontal: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#333333', marginBottom: 10 },
  cookRow: { flexDirection: 'row', gap: 8 },
  cookBtn: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1.5, borderColor: '#E8ECF4' },
  cookBtnActive: { backgroundColor: '#EBF5FF', borderColor: '#0066EE' },
  cookEmoji: { fontSize: 18, marginBottom: 4 },
  cookLabel: { fontSize: 10, fontWeight: '600', color: '#7A7A7A' },
  cookLabelActive: { color: '#0066EE' },
  cookMult: { fontSize: 9, color: '#A0A8B0', marginTop: 2 },
  portionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  portionBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8ECF4', alignItems: 'center' },
  portionBtnActive: { backgroundColor: '#EBF5FF', borderColor: '#0066EE' },
  portionLabel: { fontSize: 13, fontWeight: '600', color: '#7A7A7A' },
  portionLabelActive: { color: '#0066EE' },
  portionGrams: { fontSize: 10, color: '#A0A8B0', marginTop: 1 },
  customInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, borderWidth: 1.5, borderColor: '#E8ECF4', paddingHorizontal: 14, marginTop: 10 },
  gramsInput: { flex: 1, fontSize: 15, color: '#333333', paddingVertical: 12 },
  gramsUnit: { fontSize: 14, color: '#A0A8B0', fontWeight: '500' },
  nutritionCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  nutritionGrid: { flexDirection: 'row', gap: 8 },
  nutritionItem: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center' },
  nutritionVal: { fontSize: 18, fontWeight: '800' },
  nutritionUnit: { fontSize: 9, color: '#A0A8B0' },
  nutritionLabel: { fontSize: 10, color: '#7A7A7A', fontWeight: '600', marginTop: 4 },
  addSection: { paddingHorizontal: 16, paddingBottom: 40, marginTop: 8 },
  addBtn: { backgroundColor: '#0066EE', borderRadius: 18, paddingVertical: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#0066EE', shadowOpacity: 0.35, shadowRadius: 14, elevation: 5 },
  addBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
