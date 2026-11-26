'use client';
// src/hooks/usePortfolioData.ts
// One custom hook per portfolio section.
// Each hook fetches from the backend API and returns { data, loading }.
// Components keep small fallback data so they render immediately while the API
// call completes. Project data itself stays API-only.

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

// Re-export for convenience
export { apiFetch } from '@/lib/api';

// ─── Shared helper ────────────────────────────────────────────────────────────

function useFetch<T>(path: string, fallback: T, options: { refreshMs?: number } = {}) {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    
    const fetchData = async () => {
      try {
        setLoad(true);
        setError(null);
        
        const result = await apiFetch<T>(path);
        
        if (!cancelled) {
          setData(result);
          setError(null);
          setLoad(false);
        }
      } catch (err: any) {
        if (!cancelled) {
          const errorMsg = err?.message || 'Unknown error';
          setError(errorMsg);
          setLoad(false);
        }
      }
    };
    
    fetchData();
    const onFocus = () => fetchData();
    window.addEventListener('focus', onFocus);
    const interval = options.refreshMs ? window.setInterval(fetchData, options.refreshMs) : undefined;
    
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      if (interval) window.clearInterval(interval);
    };
  }, [options.refreshMs, path, reloadTick]);

  return { data, loading, error, refetch };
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
  institution: string;
  location: string;
  startDate: string;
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

const EXPERIENCE_FALLBACK: ApiExperience[] = [
  {
    _id: 'cdac-mern',
    company: 'CDAC Patna',
    position: 'MERN Stack Training & Capstone Project',
    location: 'Patna, India',
    startDate: 'June 2025',
    endDate: 'July 2025',
    current: false,
    description:
      'Completed hands-on MERN Stack training and collaborated on a Hospital Management System as a capstone project.',
    achievements: [
      'Developed backend APIs using Node.js and Express.js.',
      'Implemented authentication and role-based access.',
      'Worked with MongoDB for application data management.',
      'Collaborated on dashboard and appointment-management features.',
    ],
    techStack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'REST APIs', 'Authentication & RBAC', 'Git'],
    color: 'from-sky-500 to-violet-500',
    displayOrder: 0,
  },
];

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

export function useProfile()        { return useFetch<ApiProfile>('/profile', PROFILE_FALLBACK); }
export function useHero()           { return useFetch<ApiHero>('/hero', HERO_FALLBACK); }
export function useAbout()          { return useFetch<ApiAbout>('/about', ABOUT_FALLBACK); }
export function useExperience()     { return useFetch<ApiExperience[]>('/experience', EXPERIENCE_FALLBACK); }
export function useEducation()      { return useFetch<ApiEducation[]>('/education', EDUCATION_FALLBACK); }
export function useProjects()        { return useFetch<ApiProject[]>('/projects?status=published&limit=100', PROJECT_FALLBACK, { refreshMs: 30000 }); }
export function useFeaturedProjects(){ return useFetch<ApiProject[]>('/projects/featured', PROJECT_FALLBACK, { refreshMs: 30000 }); }
export function useSkillCategories(){ return useFetch<ApiSkillCategory[]>('/skills/categories', SKILL_CATEGORY_FALLBACK); }
export function useSkills()         { return useFetch<ApiSkill[]>('/skills', SKILL_FALLBACK); }
export function useCertifications() { return useFetch<ApiCertification[]>('/certifications', CERTIFICATION_FALLBACK); }
export function useStats()          { return useFetch<ApiStat[]>('/stats', STAT_FALLBACK); }
export function useResume()         { return useFetch<ApiResume[]>('/resume', RESUME_FALLBACK); }
