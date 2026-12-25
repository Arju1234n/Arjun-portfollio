// src/app/projects/page.tsx
// Dedicated projects page with server-side data fetching
import { Metadata } from 'next';
import ProjectDirectory from '@/components/ProjectDirectory';
import { serverApi } from '@/lib/serverApi';
import type { ApiProject } from '@/hooks/usePortfolioData';

export const metadata: Metadata = {
  title: 'Projects | Arjun Gond',
  description: 'Explore software engineering, Generative AI, and full-stack projects by Arjun Gond.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProjectsPage() {
  let projects: ApiProject[] = [];
  let error: string | null = null;

  try {
    projects = await serverApi.getProjects();
  } catch (err: unknown) {
    error = err instanceof Error ? err.message : 'Failed to load projects';
  }

  return <ProjectDirectory projects={projects} error={error} />;
}
