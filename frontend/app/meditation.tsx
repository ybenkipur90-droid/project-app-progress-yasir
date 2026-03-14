import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MEDITATIONS } from '../data/meditations';

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  return `${m} min`;
};

export default function MeditationScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.headerGradient}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Meditation</Text>
            <View style={{ width: 36 }} />
          </View>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerEmoji}>🧘‍♀️</Text>
            <View>
              <Text style={styles.bannerTitle}>Daily Practice</Text>
              <Text style={styles.bannerSub}>Even 5 minutes makes a difference</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Choose a Session</Text>
          <Text style={styles.sectionSub}>{MEDITATIONS.length} guided sessions available</Text>

          {MEDITATIONS.map(session => (
            <TouchableOpacity
              testID={`meditation-${session.id}`}
              key={session.id}
              style={[styles.sessionCard, { backgroundColor: session.bgColor }]}
              onPress={() => router.push({
                pathname: '/meditation-session',
                params: {
                  id: session.id,
                  title: session.title,
                  duration: session.durationSeconds,
                  emoji: session.emoji,
                  color: session.color,
                  bgColor: session.bgColor,
                },
              })}
              activeOpacity={0.85}
            >
              <View style={[styles.emojiBox, { backgroundColor: session.color + '30' }]}>
                <Text style={styles.sessionEmoji}>{session.emoji}</Text>
              </View>
              <View style={styles.sessionInfo}>
                <Text style={styles.sessionTitle}>{session.title}</Text>
                <Text style={styles.sessionDesc}>{session.description}</Text>
                <View style={styles.sessionMeta}>
                  <View style={[styles.categoryBadge, { backgroundColor: session.color + '25' }]}>
                    <Text style={[styles.categoryText, { color: session.color }]}>{session.category}</Text>
                  </View>
                  <View style={styles.durationBadge}>
                    <Ionicons name="time-outline" size={11} color="#7A7A7A" />
                    <Text style={styles.durationText}>{formatDuration(session.durationSeconds)}</Text>
                  </View>
                </View>
              </View>
              <View style={[styles.playBtn, { backgroundColor: session.color }]}>
                <Text style={styles.playIcon}>▶</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  headerGradient: { paddingTop: 8, paddingBottom: 28, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  bannerContent: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bannerEmoji: { fontSize: 44 },
  bannerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  content: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#333333' },
  sectionSub: { fontSize: 13, color: '#A0A8B0', marginTop: 2, marginBottom: 16 },
  sessionCard: { borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  emojiBox: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  sessionEmoji: { fontSize: 26 },
  sessionInfo: { flex: 1 },
  sessionTitle: { fontSize: 15, fontWeight: '700', color: '#333333' },
  sessionDesc: { fontSize: 12, color: '#7A7A7A', marginTop: 2, lineHeight: 17 },
  sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  categoryBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  categoryText: { fontSize: 10, fontWeight: '700' },
  durationBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  durationText: { fontSize: 11, color: '#7A7A7A', fontWeight: '600' },
  playBtn: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', shadowOpacity: 0.3, shadowRadius: 6, elevation: 3 },
  playIcon: { fontSize: 14, color: '#fff', marginLeft: 3 },
});
