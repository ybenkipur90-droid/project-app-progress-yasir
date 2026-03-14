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
  const { login, register, profileCompleted } = useAuth();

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
        // Navigate based on profile completion status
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
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <LinearGradient colors={['#34D399', '#059669']} style={styles.header}>
            <Text style={styles.appIcon}>💪</Text>
            <Text style={styles.appName}>FitMetrics</Text>
            <Text style={styles.tagline}>Your personal fitness companion</Text>
          </LinearGradient>

          {/* Card */}
          <View style={styles.card}>
            {/* Tab Switcher */}
            <View style={styles.tabRow} testID="auth-tab-row">
              <TouchableOpacity
                testID="login-tab-btn"
                style={[styles.tabBtn, tab === 'login' && styles.tabBtnActive]}
                onPress={() => setTab('login')}
              >
                <Text style={[styles.tabBtnText, tab === 'login' && styles.tabBtnTextActive]}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="register-tab-btn"
                style={[styles.tabBtn, tab === 'register' && styles.tabBtnActive]}
                onPress={() => setTab('register')}
              >
                <Text style={[styles.tabBtnText, tab === 'register' && styles.tabBtnTextActive]}>Register</Text>
              </TouchableOpacity>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <Text style={styles.fieldLabel}>Email Address</Text>
              <TextInput
                testID="email-input"
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Text style={styles.fieldLabel}>Password</Text>
              <TextInput
                testID="password-input"
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#94A3B8"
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
                    placeholderTextColor="#94A3B8"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                  />
                </>
              )}

              <TouchableOpacity
                testID="auth-submit-btn"
                style={styles.submitBtn}
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>
                    {tab === 'login' ? 'Login' : 'Create Account'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setTab(tab === 'login' ? 'register' : 'login')} style={styles.switchLink}>
                <Text style={styles.switchLinkText}>
                  {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <Text style={styles.switchLinkBold}>{tab === 'login' ? 'Register' : 'Login'}</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#34D399' },
  header: { paddingTop: 40, paddingBottom: 40, alignItems: 'center' },
  appIcon: { fontSize: 52, marginBottom: 8 },
  appName: { fontSize: 36, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  card: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 24, paddingTop: 28, paddingBottom: 40 },
  tabRow: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 14, padding: 4, marginBottom: 28 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  tabBtnText: { fontSize: 15, fontWeight: '600', color: '#94A3B8' },
  tabBtnTextActive: { color: '#1E293B' },
  form: { gap: 0 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#1E293B' },
  submitBtn: { backgroundColor: '#34D399', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 24, shadowColor: '#34D399', shadowOpacity: 0.35, shadowRadius: 12, elevation: 4 },
  submitBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  switchLink: { alignItems: 'center', marginTop: 20 },
  switchLinkText: { fontSize: 14, color: '#94A3B8' },
  switchLinkBold: { color: '#34D399', fontWeight: '700' },
});
