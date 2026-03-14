import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../utils/api';

interface AuthContextType {
  token: string | null;
  userId: string | null;
  profileCompleted: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  markProfileCompleted: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [profileCompleted, setProfileCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('AuthProvider mounted, loading stored auth');
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    console.log('loadStoredAuth: starting...');
    try {
      // Use a timeout to prevent hanging if AsyncStorage is unavailable
      const loadPromise = async () => {
        const t = await AsyncStorage.getItem('auth_token');
        console.log('loadStoredAuth: got token:', !!t);
        const uid = await AsyncStorage.getItem('user_id');
        const pc = await AsyncStorage.getItem('profile_completed');
        if (t && uid) {
          setToken(t);
          setUserId(uid);
          setProfileCompleted(pc === 'true');
        }
      };
      
      const timeoutPromise = new Promise<void>((_, reject) => 
        setTimeout(() => reject(new Error('AsyncStorage timeout')), 2000)
      );
      
      await Promise.race([loadPromise(), timeoutPromise]);
    } catch (e) {
      console.error('Error loading auth:', e);
    } finally {
      console.log('loadStoredAuth: setting isLoading false');
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const data = await api.post('/auth/login', { email, password }, false);
    await AsyncStorage.setItem('auth_token', data.token);
    await AsyncStorage.setItem('user_id', data.user_id);
    await AsyncStorage.setItem('profile_completed', String(data.profile_completed));
    setToken(data.token);
    setUserId(data.user_id);
    setProfileCompleted(data.profile_completed);
    return data;
  };

  const register = async (email: string, password: string) => {
    const data = await api.post('/auth/register', { email, password }, false);
    await AsyncStorage.setItem('auth_token', data.token);
    await AsyncStorage.setItem('user_id', data.user_id);
    await AsyncStorage.setItem('profile_completed', 'false');
    setToken(data.token);
    setUserId(data.user_id);
    setProfileCompleted(false);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['auth_token', 'user_id', 'profile_completed']);
    setToken(null);
    setUserId(null);
    setProfileCompleted(false);
  };

  const markProfileCompleted = async () => {
    await AsyncStorage.setItem('profile_completed', 'true');
    setProfileCompleted(true);
  };

  return (
    <AuthContext.Provider value={{ token, userId, profileCompleted, isLoading, login, register, logout, markProfileCompleted }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
