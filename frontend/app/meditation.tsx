import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MEDITATIONS } from '../../data/meditations';

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  return `${m} min`;
};

export default function MeditationScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.title}>Meditation</Text>
        <Text style={styles.subtitle}>Find your calm and focus</Text>

        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerEmoji}>🧘‍♀️</Text>
          <View>
            <Text style={styles.bannerTitle}>Daily Practice</Text>
            <Text style={styles.bannerSub}>Even 5 minutes makes a difference</Text>
          </View>
        </View>

        {/* Sessions */}
        <Text style={styles.sectionTitle}>Choose a Session</Text>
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
                <Text style={styles.durationText}>{formatDuration(session.durationSeconds)}</Text>
              </View>
            </View>
            <View style={[styles.playBtn, { backgroundColor: session.color }]}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF9' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { paddingTop: 8 },
  backBtn: { paddingVertical: 4 },
  backText: { fontSize: 16, color: '#34D399', fontWeight: '600' },
  title: { fontSize: 28, fontWeight: '800', color: '#1E293B', marginTop: 8 },
  subtitle: { fontSize: 14, color: '#64748B', marginTop: 4, marginBottom: 20 },
  banner: { backgroundColor: '#ECFDF5', borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 },
  bannerEmoji: { fontSize: 44 },
  bannerTitle: { fontSize: 17, fontWeight: '700', color: '#1E293B' },
  bannerSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  sessionCard: { borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  emojiBox: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  sessionEmoji: { fontSize: 26 },
  sessionInfo: { flex: 1 },
  sessionTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B' },
  sessionDesc: { fontSize: 12, color: '#64748B', marginTop: 2, lineHeight: 17 },
  sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  categoryBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  categoryText: { fontSize: 10, fontWeight: '700' },
  durationText: { fontSize: 12, color: '#94A3B8', fontWeight: '600' },
  playBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  playIcon: { fontSize: 14, color: '#fff', marginLeft: 2 },
});
