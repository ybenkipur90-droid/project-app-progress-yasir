import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/AuthContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="profile-setup" />
          <Stack.Screen name="food-search" options={{ presentation: 'modal' }} />
          <Stack.Screen name="food-detail" />
          <Stack.Screen name="exercise-detail" />
          <Stack.Screen name="meditation" />
          <Stack.Screen name="meditation-session" />
          <Stack.Screen name="progress" />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}



