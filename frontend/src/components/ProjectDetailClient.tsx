'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ExternalLink, Github } from 'lucide-react';
import type { ApiProject } from '@/hooks/usePortfolioData';
import { apiFetch } from '@/lib/api';
import { withMediaVersion } from '@/lib/media';

const FOCUS_REFETCH_COOLDOWN_MS = 1000;
const AUTO_REFRESH_MS = 20000;

function TextSection({ title, children }: { title: string; children?: string }) {
  if (!children) return null;
  return (
    <section className="surface p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-3)' }}>{title}</h2>
      <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-2)' }}>{children}</p>
    </section>
  );
}

export default function ProjectDetailClient({ initialProject }: { initialProject: ApiProject }) {
  const [project, setProject] = useState<ApiProject>(initialProject);
  const lastFetchedAtRef = useRef(0);

  useEffect(() => {
    setProject(initialProject);
  }, [initialProject]);

  useEffect(() => {
    let cancelled = false;

    const syncProject = async () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      try {
        const latest = await apiFetch<ApiProject>(
          `/projects/slug/${encodeURIComponent(initialProject.slug)}`
        );
        if (!cancelled && latest?._id) {
          setProject(latest);
          lastFetchedAtRef.current = Date.now();
        }
      } catch {
        // Keep server-rendered project if background sync fails temporarily
      }
    };

    const onFocusOrVisible = () => {
      if (Date.now() - lastFetchedAtRef.current >= FOCUS_REFETCH_COOLDOWN_MS) {
        syncProject();
      }
    };

    syncProject();
    const interval = window.setInterval(syncProject, AUTO_REFRESH_MS);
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
  }, [initialProject.slug]);

  const gallery = [project.coverImage, ...(project.gallery ?? [])]
    .map((url) => withMediaVersion(url, project.updatedAt))
    .filter(Boolean);
  const metrics = Object.entries(project.metrics ?? {}).filter(([, value]) => Boolean(value));

  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <section className="section-pad">
        <div className="container-lg">
          <Link href="/projects" prefetch={false} className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 hover:text-sky-300 mb-6">
            <ArrowLeft size={14} /> All Projects
          </Link>
          <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
            <div>
              <p className="section-eyebrow mb-3">{project.category}</p>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight" style={{ color: 'var(--text-1)' }}>{project.title}</h1>
              <p className="mt-4 text-lg leading-relaxed max-w-3xl" style={{ color: 'var(--text-2)' }}>{project.shortDescription}</p>
              <div className="flex flex-wrap gap-2 mt-6">
                {project.techStack.map((tech) => <span key={tech} className="tech-chip">{tech}</span>)}
              </div>
            </div>

            <aside className="surface p-4">
              <div className="grid gap-2">
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn-primary"><ExternalLink size={16} /> Live Demo</a>}
                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-ghost"><Github size={16} /> GitHub</a>}
                {project.docsUrl && <a href={project.docsUrl} target="_blank" rel="noreferrer" className="btn-ghost"><BookOpen size={16} /> Documentation</a>}
              </div>
            </aside>
          </div>

          {gallery.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4 mt-10">
              {gallery.map((image, index) => (
                <div key={`${image}-${index}`} className="surface overflow-hidden aspect-[16/10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={image}
                    src={image}
                    alt={`${project.title} screenshot ${index + 1}`}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="grid lg:grid-cols-[1fr_320px] gap-6 mt-8">
            <div className="space-y-6">
              <TextSection title="Description">{project.fullDescription}</TextSection>
              {project.features?.length ? (
                <section className="surface p-6">
                  <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-3)' }}>Features</h2>
                  <ul className="grid gap-2">
                    {project.features.map((feature) => <li key={feature} className="text-sm" style={{ color: 'var(--text-2)' }}>{feature}</li>)}
                  </ul>
                </section>
              ) : null}
              <TextSection title="Problem">{project.problemStatement}</TextSection>
              <TextSection title="Solution">{project.solution}</TextSection>
              <TextSection title="My Role">{project.myRole}</TextSection>
              <TextSection title="Challenges">{project.challenges}</TextSection>
              <TextSection title="Learnings">{project.learnings}</TextSection>
            </div>

            {metrics.length > 0 && (
              <aside className="surface p-6 h-fit">
                <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-3)' }}>Metrics</h2>
                <dl className="grid gap-4">
                  {metrics.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>{label}</dt>
                      <dd className="text-lg font-semibold mt-1" style={{ color: 'var(--text-1)' }}>{value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
