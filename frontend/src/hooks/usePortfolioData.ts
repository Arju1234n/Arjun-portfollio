'use client';
// src/hooks/usePortfolioData.ts
// One custom hook per portfolio section.
// Each hook fetches from the backend API and returns { data, loading }.
// Components keep small fallback data so they render immediately while the API
// call completes. Project data itself stays API-only.

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

// Re-export for convenience
export { apiFetch } from '@/lib/api';

// ─── Shared helper ────────────────────────────────────────────────────────────

const FOCUS_REFETCH_COOLDOWN_MS = 1000;

function useFetch<T>(path: string, fallback: T, options: { refreshMs?: number } = {}) {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const lastFetchedAtRef = useRef(0);
  const isFetchingRef = useRef(false);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async (silent = false) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      try {
        if (!silent) {
          setLoad(true);
        }
        setError(null);

        const result = await apiFetch<T>(path);

        if (!cancelled) {
          setData(result);
          setHasLoaded(true);
          setError(null);
          setLoad(false);
          lastFetchedAtRef.current = Date.now();
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const errorMsg = err instanceof Error ? err.message : 'Unknown error';
          setError(errorMsg);
          setLoad(false);
        }
      } finally {
        isFetchingRef.current = false;
      }
    };

    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (Date.now() - lastFetchedAtRef.current >= FOCUS_REFETCH_COOLDOWN_MS) {
        fetchData(true);
      }
    };

    fetchData(false);
    const interval = options.refreshMs
      ? window.setInterval(() => fetchData(true), options.refreshMs)
      : undefined;
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('pageshow', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      cancelled = true;
      if (interval) window.clearInterval(interval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('pageshow', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [options.refreshMs, path, reloadTick]);

  return { data, loading, error, hasLoaded, refetch };
}

// ─── API types (mirrors backend models) ──────────────────────────────────────

export interface ApiHero {
  name: string;
  tagline: string;
  roles: string[];
  bio: string;
  location: string;
  openToWork: boolean;
  stats: { value: string; label: string }[];
  terminalLines: string[];
}

export interface ApiAbout {
  bio: string;
  technicalPhilosophy: string;
  careerGoals: string;
  learningJourney: string;
  timeline: { year: string; event: string }[];
}

export interface ApiExperience {
  _id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements: string[];
  techStack: string[];
  companyUrl?: string;
  color: string;
  displayOrder: number;
}

export interface ApiProject {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  status: 'draft' | 'published' | 'archived';
  featured: boolean;
  coverImage?: string;
  gallery?: string[];
  githubUrl?: string;
  liveUrl?: string;
  docsUrl?: string;
  techStack: string[];
  features?: string[];
  problemStatement?: string;
  solution?: string;
  myRole?: string;
  challenges?: string;
  learnings?: string;
  metrics?: Record<string, string>;
  displayOrder: number;
  updatedAt?: string;
}

export interface ApiSkillCategory {
  _id: string;
  name: string;
  emoji: string;
  color: string;
  displayOrder: number;
}

export interface ApiSkill {
  _id: string;
  categoryId: { _id: string; name: string; emoji: string; color: string } | string;
  name: string;
  level: string;
  percentage: number;
  displayOrder: number;
}

export interface ApiCertification {
  _id: string;
  name: string;
  organization: string;
  year: number;
  verifyUrl?: string;
  displayOrder: number;
}

export interface ApiStat {
  _id: string;
  label: string;
  value: string;
  suffix?: string;
  displayOrder: number;
}

export interface ApiResume {
  _id: string;
  fileUrl: string;
  fileName: string;
  version: number;
  isActive: boolean;
  uploadedAt?: string;
}

export interface ApiProfile {
  name: string;
  headline: string;
  bio: string;
  avatar?: string;
  location?: string;
  available?: boolean;
  resumeUrl?: string;
  socials?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
}

export interface ApiEducation {
  _id: string;
  degree: string;
  field?: string;
  institution: string;
  location?: string;
  startYear?: string;
  endYear?: string;
  startDate?: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements?: string[];
  relevantCourses?: string[];
}

// ─── Fallback data (mirrors src/data/ static files) ──────────────────────────

const HERO_FALLBACK: ApiHero = {
  name: 'Arjun Gond',
  tagline: 'Building the Future with Code & AI.',
  roles: ['Software Engineer', 'Generative AI & Agents', 'Cloud & Full-Stack'],
  bio: "I'm a Computer Science Engineering student passionate about Software Engineering, Generative AI and Cloud Technologies. I enjoy turning ideas into real-world products.",
  location: 'Bihar, India',
  openToWork: false,
  stats: [
    { value: '4+', label: 'Featured Systems' },
    { value: 'AI + Cloud', label: 'Core Focus' },
    { value: 'B.Tech CSE', label: 'GEC Bhojpur' },
  ],
  terminalLines: [],
};

const ABOUT_FALLBACK: ApiAbout = {
  bio: "Hi, I'm Arjun Gond — a final-year Computer Science Engineering student at Government Engineering College, Bhojpur (2023–2027), building full-stack web products, Generative AI systems, AI Agents, and cloud deployments.",
  technicalPhilosophy: '',
  careerGoals: 'Building scalable software systems, Generative AI products, and reliable cloud deployments.',
  learningJourney: 'Generative AI & AI Agents (RAG, MCP), Cloud & DevOps (AWS, Docker, CI/CD), Distributed Systems & REST APIs, TypeScript & Next.js',
  timeline: [
    { year: '2023', event: 'Started B.Tech in Computer Science Engineering at Government Engineering College, Bhojpur.' },
    { year: '2024', event: 'Built full-stack web applications using React, Node.js, Express, and MongoDB.' },
    { year: 'Jun 2025', event: 'Completed MERN Stack Training at CDAC Patna and delivered Hospital Management System capstone.' },
    { year: 'Now', event: 'Final-year CSE student engineering AI-native applications, LLM/RAG workflows, and cloud deployments.' },
  ],
};

const EXPERIENCE_FALLBACK: ApiExperience[] = [];

const PROJECT_FALLBACK: ApiProject[] = [];

const SKILL_CATEGORY_FALLBACK: ApiSkillCategory[] = [];
const SKILL_FALLBACK: ApiSkill[] = [];
const CERTIFICATION_FALLBACK: ApiCertification[] = [];
const STAT_FALLBACK: ApiStat[] = [];
const RESUME_FALLBACK: ApiResume[] = [];
const EDUCATION_FALLBACK: ApiEducation[] = [];
const PROFILE_FALLBACK: ApiProfile = {
  name: 'Arjun Gond',
  headline: 'Building the Future with Code & AI.',
  bio: "I'm a Computer Science Engineering student passionate about Software Engineering, Generative AI and Cloud Technologies. I enjoy turning ideas into real-world products.",
  location: 'Bihar, India',
  available: false,
  socials: {
    github: 'https://github.com/Arju1234n',
    linkedin: 'https://www.linkedin.com/in/arjun-k-35990b21b/',
    twitter: 'https://x.com/ArjunGondDev',
    email: 'kumararjun5230@gmail.com',
  },
};

// ─── Exported hooks ───────────────────────────────────────────────────────────

export function useProfile()        { return useFetch<ApiProfile>('/profile', PROFILE_FALLBACK, { refreshMs: 60000 }); }
export function useHero()           { return useFetch<ApiHero>('/hero', HERO_FALLBACK, { refreshMs: 60000 }); }
export function useAbout()          { return useFetch<ApiAbout>('/about', ABOUT_FALLBACK, { refreshMs: 60000 }); }
export function useExperience()     { return useFetch<ApiExperience[]>('/experience', EXPERIENCE_FALLBACK, { refreshMs: 60000 }); }
export function useEducation()      { return useFetch<ApiEducation[]>('/education', EDUCATION_FALLBACK, { refreshMs: 60000 }); }
export function useProjects()        { return useFetch<ApiProject[]>('/projects?status=published&limit=100', PROJECT_FALLBACK, { refreshMs: 20000 }); }
export function useFeaturedProjects(){ return useFetch<ApiProject[]>('/projects/featured', PROJECT_FALLBACK, { refreshMs: 20000 }); }
export function useSkillCategories(){ return useFetch<ApiSkillCategory[]>('/skills/categories', SKILL_CATEGORY_FALLBACK, { refreshMs: 60000 }); }
export function useSkills()         { return useFetch<ApiSkill[]>('/skills', SKILL_FALLBACK, { refreshMs: 60000 }); }
export function useCertifications() { return useFetch<ApiCertification[]>('/certifications', CERTIFICATION_FALLBACK, { refreshMs: 60000 }); }
export function useStats()          { return useFetch<ApiStat[]>('/stats', STAT_FALLBACK, { refreshMs: 60000 }); }
export function useResume()         { return useFetch<ApiResume[]>('/resume', RESUME_FALLBACK, { refreshMs: 60000 }); }
