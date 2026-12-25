// src/lib/api.ts
// Shared client-side fetch helper for the portfolio frontend.
// Never falls back to or exposes localhost URLs in production builds.

function normalizeApiBase(raw: string): string {
  const clean = raw.trim().replace(/\/$/, '');
  return clean.endsWith('/api/v1') ? clean : `${clean}/api/v1`;
}

function resolveClientApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return normalizeApiBase(configured);
  }
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:4000/api/v1';
  }
  // Matches root vercel.json rewrite `/api/backend(/.*)?` -> backend service
  return '/api/backend/api/v1';
}

export const API_BASE_URL = resolveClientApiBase();

export async function apiFetch<T>(path: string, retries = 1): Promise<T> {
  const base = `${API_BASE_URL}${path}`;
  const sep = base.includes('?') ? '&' : '?';
  const url = `${base}${sep}_ts=${Date.now()}`;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal:
        typeof AbortSignal !== 'undefined' && AbortSignal.timeout
          ? AbortSignal.timeout(25000)
          : undefined,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`Unable to load data from server (HTTP ${res.status}).`);
    }
    const json = await res.json();
    if (json && json.success === false) {
      throw new Error(json.message || 'Server returned an unsuccessful response.');
    }
    return json.data as T;
  } catch (err: unknown) {
    const isTransient =
      err instanceof Error && (err.name === 'TimeoutError' || err instanceof TypeError);
    if (isTransient && retries > 0) {
      await new Promise((r) => setTimeout(r, 800));
      return apiFetch<T>(path, retries - 1);
    }
    if (err instanceof Error && err.name === 'TimeoutError') {
      throw new Error('Request timed out while connecting to the portfolio API. Please retry.', {
        cause: err,
      });
    }
    if (err instanceof TypeError) {
      throw new Error(
        'Unable to connect to the portfolio backend right now. Please try again in a moment.',
        { cause: err }
      );
    }
    throw err;
  }
}
