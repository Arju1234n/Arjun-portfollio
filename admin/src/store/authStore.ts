'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'editor';
  avatar?: string;
}

interface AuthStore {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  hasHydrated: boolean;
  setHasHydrated: (v: boolean) => void;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  setToken: (token: string) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      hasHydrated: false,

      setHasHydrated: (v) => set({ hasHydrated: v }),

      setToken: (token) => {
        set({ token });
        if (typeof window !== 'undefined') localStorage.setItem('admin_token', token);
      },

      clearSession: () => {
        set({ user: null, token: null, loading: false });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_refresh_token');
        }
      },

      login: async (email, password, rememberMe = false) => {
        const { data } = await api.post('/auth/login', { email, password, rememberMe });
        const { accessToken, refreshToken, user } = data.data;
        get().setToken(accessToken);
        if (typeof window !== 'undefined') {
          if (refreshToken) localStorage.setItem('admin_refresh_token', refreshToken);
          else localStorage.removeItem('admin_refresh_token');
        }
        set({ user });
      },

      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch {
          // ignore network errors on logout
        }
        get().clearSession();
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
          window.location.href = '/login';
        }
      },

      fetchMe: async () => {
        set({ loading: true });
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.data, loading: false });
        } catch {
          get().clearSession();
        }
      },
    }),
    {
      name: 'arjunos-auth',
      partialize: (s) => ({ token: s.token, user: s.user }),
      onRehydrateStorage: () => (state) => {
        if (state && typeof window !== 'undefined') {
          const lsToken = localStorage.getItem('admin_token');
          if (state.token && !lsToken) {
            localStorage.setItem('admin_token', state.token);
          } else if (!state.token && lsToken) {
            state.setToken(lsToken);
          }
          state.setHasHydrated(true);
        }
      },
    }
  )
);
