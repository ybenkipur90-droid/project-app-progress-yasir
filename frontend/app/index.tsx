import { useEffect } from 'react';
import { router } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function Index() {
  const { token, profileCompleted, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!token) {
      router.replace('/(auth)/login');
    } else if (!profileCompleted) {
      router.replace('/profile-setup');
    } else {
      router.replace('/(tabs)');
    }
  }, [token, profileCompleted, isLoading]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#34D399" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFAF9' },
});
