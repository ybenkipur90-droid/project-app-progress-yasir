import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../utils/api';

const CATEGORIES = ['All', 'Poultry & Meat', 'Seafood', 'Eggs & Dairy', 'Grains & Carbohydrates', 'Legumes', 'Vegetables', 'Fruits', 'Nuts & Fats', 'Indian Foods'];

const CATEGORY_EMOJIS: Record<string, string> = {
  'All': '🍽️', 'Poultry & Meat': '🍗', 'Seafood': '🐟', 'Eggs & Dairy': '🥛',
  'Grains & Carbohydrates': '🍚', 'Legumes': '🫘', 'Vegetables': '🥦',
  'Fruits': '🍎', 'Nuts & Fats': '🥜', 'Indian Foods': '🍛',
};

export default function FoodSearchScreen() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [foods, setFoods] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFoods = async (q = '', cat = 'All') => {
    setLoading(true);
    try {
      let url = '/foods?';
      if (q) url += `search=${encodeURIComponent(q)}&`;
      if (cat !== 'All') url += `category=${encodeURIComponent(cat)}`;
      const data = await api.get(url);
      setFoods(data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFoods(); }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchFoods(search, category), 300);
    return () => clearTimeout(t);
  }, [search, category]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.title}>Food Database</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
        <TextInput
          testID="food-search-input"
          style={styles.searchInput}
          placeholder="Search 100+ foods..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
        {CATEGORIES.map(c => (
          <TouchableOpacity
            testID={`food-cat-${c}`}
            key={c}
            style={[styles.catPill, category === c && styles.catPillActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={styles.catEmoji}>{CATEGORY_EMOJIS[c]}</Text>
            <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Food List */}
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#34D399" /></View>
      ) : (
        <FlatList
          data={foods}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyText}>No foods found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              testID={`food-item-${item.id}`}
              style={styles.foodCard}
              onPress={() => router.push({
                pathname: '/food-detail',
                params: {
                  id: item.id, name: item.name, category: item.category,
                  calories: item.calories, protein: item.protein,
                  carbs: item.carbs, fat: item.fat,
                },
              })}
              activeOpacity={0.8}
            >
              <View style={styles.foodEmoji}>
                <Text style={styles.foodEmojiText}>{CATEGORY_EMOJIS[item.category] || '🍽️'}</Text>
              </View>
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{item.name}</Text>
                <Text style={styles.foodCategory}>{item.category}</Text>
              </View>
              <View style={styles.foodMacros}>
                <Text style={styles.foodCal}>{item.calories}</Text>
                <Text style={styles.foodCalUnit}>kcal/100g</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 8, borderWidth: 1.5, borderColor: '#E2E8F0' },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#1E293B' },
  catRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F1F5F9' },
  catPillActive: { backgroundColor: '#34D399' },
  catEmoji: { fontSize: 13 },
  catText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  catTextActive: { color: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyEmoji: { fontSize: 40 },
  emptyText: { fontSize: 15, color: '#94A3B8' },
  list: { paddingHorizontal: 16, paddingBottom: 100, gap: 8 },
  foodCard: { backgroundColor: '#fff', borderRadius: 14, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  foodEmoji: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center' },
  foodEmojiText: { fontSize: 22 },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 14, fontWeight: '600', color: '#1E293B' },
  foodCategory: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  foodMacros: { alignItems: 'flex-end' },
  foodCal: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  foodCalUnit: { fontSize: 9, color: '#94A3B8' },
});
