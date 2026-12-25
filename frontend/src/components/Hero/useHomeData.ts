'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch, API_BASE_URL } from '@/lib/api';
import type { ApiProfile, ApiProject, ApiResume } from '@/hooks/usePortfolioData';

const FOCUS_REFETCH_COOLDOWN_MS = 1000;
const AUTO_REFRESH_MS = 20000;

export interface HomeDataState {
  featuredProjects: ApiProject[];
  projectsLoading: boolean;
  projectsError: string | null;
  retryProjects: () => void;
  resumeUrl: string;
  resumeName: string;
  resumeId: string | null;
  resumeLoading: boolean;
  hasResume: boolean;
  trackResumeDownload: () => void;
}

const PREFERRED_SLOTS: RegExp[] = [
  /smartclass/i,
  /codex|ai\s*dev\s*team/i,
  /hospital/i,
];

function selectFeaturedPreviewProjects(projects: ApiProject[]): ApiProject[] {
  const published = projects.filter((p) => p.status === 'published');
  const chosen: ApiProject[] = [];
  const seenIds = new Set<string>();

  for (const pattern of PREFERRED_SLOTS) {
    const match = published.find(
      (p) => !seenIds.has(p._id) && (pattern.test(p.title) || pattern.test(p.slug))
    );
    if (match) {
      chosen.push(match);
      seenIds.add(match._id);
    }
  }

  for (const p of published) {
    if (chosen.length >= 3) break;
    if (p.featured && !seenIds.has(p._id)) {
      chosen.push(p);
      seenIds.add(p._id);
    }
  }

  for (const p of published) {
    if (chosen.length >= 3) break;
    if (!seenIds.has(p._id)) {
      chosen.push(p);
      seenIds.add(p._id);
    }
  }

  return chosen.slice(0, 3);
}

export function useHomeData(): HomeDataState {
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [projectsRetryTick, setProjectsRetryTick] = useState(0);

  const [resumes, setResumes] = useState<ApiResume[]>([]);
  const [profile, setProfile] = useState<ApiProfile | null>(null);
  const [resumeLoading, setResumeLoading] = useState(true);
  const lastProjectsFetchRef = useRef(0);
  const lastResumeFetchRef = useRef(0);

  const retryProjects = useCallback(() => {
    setProjectsRetryTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadProjects = async (silent = false) => {
      try {
        if (!silent) setProjectsLoading(true);
        setProjectsError(null);
        const list = await apiFetch<ApiProject[]>('/projects?status=published&limit=24');
        if (!cancelled) {
          setProjects(Array.isArray(list) ? list : []);
          lastProjectsFetchRef.current = Date.now();
        }
      } catch (err: unknown) {
        if (!cancelled && !silent) {
          setProjectsError(
            err instanceof Error
              ? err.message
              : 'Unable to connect to the portfolio backend right now.'
          );
        }
      } finally {
        if (!cancelled && !silent) {
          setProjectsLoading(false);
        }
      }
    };

    const onFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (Date.now() - lastProjectsFetchRef.current >= FOCUS_REFETCH_COOLDOWN_MS) {
        loadProjects(true);
      }
    };

    loadProjects(false);
    const interval = window.setInterval(() => loadProjects(true), AUTO_REFRESH_MS);
    window.addEventListener('focus', onFocusOrVisible);
    window.addEventListener('pageshow', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocusOrVisible);
      window.removeEventListener('pageshow', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [projectsRetryTick]);

  useEffect(() => {
    let cancelled = false;

    const loadResumeAndProfile = async (silent = false) => {
      try {
        if (!silent) setResumeLoading(true);
        const [resumeRes, profileRes] = await Promise.allSettled([
          apiFetch<ApiResume[]>('/resume'),
          apiFetch<ApiProfile>('/profile'),
        ]);

        if (!cancelled) {
          if (resumeRes.status === 'fulfilled' && Array.isArray(resumeRes.value)) {
            setResumes(resumeRes.value);
          }
          if (profileRes.status === 'fulfilled' && profileRes.value) {
            setProfile(profileRes.value);
          }
          lastResumeFetchRef.current = Date.now();
        }
      } finally {
        if (!cancelled && !silent) {
          setResumeLoading(false);
        }
      }
    };

    const onFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (Date.now() - lastResumeFetchRef.current >= FOCUS_REFETCH_COOLDOWN_MS) {
        loadResumeAndProfile(true);
      }
    };

    loadResumeAndProfile(false);
    const interval = window.setInterval(() => loadResumeAndProfile(true), AUTO_REFRESH_MS);
    window.addEventListener('focus', onFocusOrVisible);
    window.addEventListener('pageshow', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocusOrVisible);
      window.removeEventListener('pageshow', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, []);

  const activeResume = useMemo(
    () => resumes.find((r) => r.isActive) ?? resumes[0] ?? null,
    [resumes]
  );

  const resumeUrl = activeResume?._id
    ? `${API_BASE_URL}/resume/file?v=${activeResume.version}`
    : profile?.resumeUrl || '';
  const resumeName = activeResume?.fileName || '';
  const resumeId = activeResume?._id ?? null;
  const hasResume = Boolean(resumeUrl);

  const featuredProjects = useMemo(
    () => selectFeaturedPreviewProjects(projects),
    [projects]
  );

  const trackResumeDownload = useCallback(() => {
    if (!resumeId) return;
    fetch(`${API_BASE_URL}/resume/${resumeId}/download`, {
      method: 'POST',
    }).catch(() => {});
  }, [resumeId]);

  return {
    featuredProjects,
    projectsLoading,
    projectsError,
    retryProjects,
    resumeUrl,
    resumeName,
    resumeId,
    resumeLoading,
    hasResume,
    trackResumeDownload,
  };
}
