import axios, { type InternalAxiosRequestConfig } from 'axios';

const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:4000/api/v1' : '/api/backend/api/v1');
const API_URL = rawApiUrl.replace(/\/$/, '').endsWith('/api/v1')
  ? rawApiUrl.replace(/\/$/, '')
  : `${rawApiUrl.replace(/\/$/, '')}/api/v1`;

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Single-flight refresh lock prevents parallel 401s from reusing the same refresh token
let refreshPromise: Promise<string | null> | null = null;

function clearStoredSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_refresh_token');
  localStorage.removeItem('arjunos-auth');
}

function readAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  const direct = localStorage.getItem('admin_token');
  if (direct) return direct;
  try {
    const raw = localStorage.getItem('arjunos-auth');
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed?.state?.token ?? null;
    }
  } catch {
    // ignore malformed cache
  }
  return null;
}

async function performSingleRefresh(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const refreshToken =
        typeof window !== 'undefined' ? localStorage.getItem('admin_refresh_token') : null;
      const { data } = await axios.post(
        `${API_URL}/auth/refresh`,
        refreshToken ? { refreshToken } : {},
        { withCredentials: true }
      );
      const token: string | undefined = data.data?.accessToken;
      const nextRefresh: string | undefined = data.data?.refreshToken;
      if (token && typeof window !== 'undefined') {
        localStorage.setItem('admin_token', token);
        if (nextRefresh) localStorage.setItem('admin_refresh_token', nextRefresh);
        try {
          const raw = localStorage.getItem('arjunos-auth');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.state) {
              parsed.state.token = token;
              localStorage.setItem('arjunos-auth', JSON.stringify(parsed));
            }
          }
        } catch {
          // ignore
        }
        return token;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

// Attach token
api.interceptors.request.use((config) => {
  const token = readAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401 (never on auth endpoints, and never race refresh tokens)
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config as RetryableConfig | undefined;
    const url = original?.url ?? '';
    const isAuthRoute =
      url.includes('/auth/login') || url.includes('/auth/refresh') || url.includes('/auth/logout');

    if (err.response?.status === 401 && original && !original._retry && !isAuthRoute) {
      original._retry = true;
      const nextToken = await performSingleRefresh();
      if (nextToken) {
        original.headers.Authorization = `Bearer ${nextToken}`;
        return api(original);
      }

      clearStoredSession();
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;
