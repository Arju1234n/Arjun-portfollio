// src/lib/serverApi.ts
// Server-side API fetching utilities for Next.js Server Components.
// Never falls back to localhost in production.

import type {
  ApiAbout,
  ApiCertification,
  ApiExperience,
  ApiHero,
  ApiProject,
  ApiResume,
  ApiSkill,
  ApiSkillCategory,
  ApiStat,
} from '@/hooks/usePortfolioData';

function resolveServerApiBase(): string | null {
  const configured = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL)?.trim();
  if (configured) {
    const clean = configured.replace(/\/$/, '');
    return clean.endsWith('/api/v1') ? clean : `${clean}/api/v1`;
  }
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:4000/api/v1';
  }
  return null;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: unknown;
}

export async function serverFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const base = resolveServerApiBase();
  if (!base) {
    throw new Error('Portfolio API URL is not configured.');
  }

  const baseUrl = `${base}${path}`;
  const sep = baseUrl.includes('?') ? '&' : '?';
  const url = `${baseUrl}${sep}_ts=${Date.now()}`;
  const res = await fetch(url, {
    ...options,
    cache: 'no-store',
    next: { revalidate: 0 },
    signal:
      typeof AbortSignal !== 'undefined' && AbortSignal.timeout
        ? AbortSignal.timeout(8000)
        : undefined,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`Unable to fetch portfolio data (HTTP ${res.status}).`);
  }

  const json: ApiResponse<T> = await res.json();
  return json.data;
}

export const serverApi = {
  getProjects: async () => serverFetch<ApiProject[]>('/projects?status=published&limit=100'),
  getFeaturedProjects: async () => serverFetch<ApiProject[]>('/projects/featured'),
  getProjectBySlug: async (slug: string) => serverFetch<ApiProject>(`/projects/slug/${slug}`),
  getHero: async () => serverFetch<ApiHero>('/hero'),
  getAbout: async () => serverFetch<ApiAbout>('/about'),
  getExperience: async () => serverFetch<ApiExperience[]>('/experience'),
  getSkills: async () => serverFetch<ApiSkill[]>('/skills'),
  getSkillCategories: async () => serverFetch<ApiSkillCategory[]>('/skills/categories'),
  getCertifications: async () => serverFetch<ApiCertification[]>('/certifications'),
  getStats: async () => serverFetch<ApiStat[]>('/stats'),
  getResume: async () => serverFetch<ApiResume[]>('/resume'),
};
