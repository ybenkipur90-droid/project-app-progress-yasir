import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const getHeaders = async (needAuth: boolean = true): Promise<Record<string, string>> => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (needAuth) {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  async get(path: string) {
    const headers = await getHeaders();
    const res = await fetch(`${BASE_URL}/api${path}`, { headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(err.detail || 'Request failed');
    }
    return res.json();
  },

  async post(path: string, body: any, needAuth: boolean = true) {
    const headers = await getHeaders(needAuth);
    const res = await fetch(`${BASE_URL}/api${path}`, {
      method: 'POST', headers, body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(err.detail || 'Request failed');
    }
    return res.json();
  },

  async put(path: string, body: any) {
    const headers = await getHeaders();
    const res = await fetch(`${BASE_URL}/api${path}`, {
      method: 'PUT', headers, body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(err.detail || 'Request failed');
    }
    return res.json();
  },

  async delete(path: string) {
    const headers = await getHeaders();
    const res = await fetch(`${BASE_URL}/api${path}`, { method: 'DELETE', headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(err.detail || 'Request failed');
    }
    return res.json();
  },
};
