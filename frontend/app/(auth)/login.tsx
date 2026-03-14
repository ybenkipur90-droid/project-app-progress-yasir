import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async () => {
    if (!email || !password) { Alert.alert('Error', 'Please fill all fields'); return; }
    if (tab === 'register' && password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match'); return;
    }
    if (password.length < 6) { Alert.alert('Error', 'Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      if (tab === 'login') {
        const data = await login(email.trim(), password);
        if (data?.profile_completed) {
          router.replace('/(tabs)');
        } else {
          router.replace('/profile-setup');
        }
      } else {
        await register(email.trim(), password);
        router.replace('/profile-setup');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
          {/* Header */}
          <LinearGradient colors={['#0066EE', '#003F8A']} style={styles.header}>
            <Text style={styles.heroEmoji}>💪</Text>
            <Text style={styles.appName}>FitMetrics</Text>
            <Text style={styles.tagline}>Your personal fitness companion</Text>
          </LinearGradient>

          <View style={styles.card}>
            {/* Tab Switcher */}
            <View style={styles.tabRow}>
              {['login', 'register'].map(t => (
                <TouchableOpacity
                  testID={`${t}-tab-btn`}
                  key={t}
                  style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
                  onPress={() => setTab(t as any)}
                >
                  <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                    {t === 'login' ? 'Login' : 'Register'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Form */}
            <Text style={styles.fieldLabel}>Email address</Text>
            <TextInput
              testID="email-input"
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#A0A8B0"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              testID="password-input"
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#A0A8B0"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {tab === 'register' && (
              <>
                <Text style={styles.fieldLabel}>Confirm Password</Text>
                <TextInput
                  testID="confirm-password-input"
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#A0A8B0"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </>
            )}

            <TouchableOpacity
              testID="submit-btn"
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {tab === 'login' ? 'Login' : 'Create Account'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              testID="switch-tab-btn"
              style={styles.switchRow}
              onPress={() => setTab(tab === 'login' ? 'register' : 'login')}
            >
              <Text style={styles.switchText}>
                {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
              </Text>
              <Text style={styles.switchLinkBold}>
                {tab === 'login' ? 'Register' : 'Login'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F6FA' },
  header: { paddingTop: 50, paddingBottom: 50, alignItems: 'center' },
  heroEmoji: { fontSize: 52, marginBottom: 10 },
  appName: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  tagline: { fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 6, fontWeight: '300' },
  card: { marginHorizontal: 20, marginTop: -24, backgroundColor: '#fff', borderRadius: 24, padding: 24, shadowColor: '#0066EE', shadowOpacity: 0.08, shadowRadius: 20, elevation: 8, marginBottom: 40 },
  tabRow: { flexDirection: 'row', backgroundColor: '#F5F6FA', borderRadius: 14, padding: 4, marginBottom: 24 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#fff', shadowColor: '#0066EE', shadowOpacity: 0.1, shadowRadius: 6, elevation: 2 },
  tabText: { fontSize: 14, fontWeight: '600', color: '#A0A8B0' },
  tabTextActive: { color: '#0066EE', fontWeight: '700' },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#555770', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#F5F6FA', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#333333', borderWidth: 1.5, borderColor: '#E8ECF4' },
  submitBtn: { backgroundColor: '#0066EE', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 24, shadowColor: '#0066EE', shadowOpacity: 0.35, shadowRadius: 12, elevation: 5 },
  submitBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  switchText: { fontSize: 14, color: '#7A7A7A' },
  switchLinkBold: { fontSize: 14, color: '#0066EE', fontWeight: '700' },
});
