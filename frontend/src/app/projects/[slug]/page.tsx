import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectDetailClient from '@/components/ProjectDetailClient';
import { withMediaVersion } from '@/lib/media';
import { serverApi } from '@/lib/serverApi';
import type { ApiProject } from '@/hooks/usePortfolioData';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = (await serverApi.getProjectBySlug(slug)) as ApiProject;
    const versionedCover = withMediaVersion(project.coverImage, project.updatedAt);
    return {
      title: project.title,
      description: project.shortDescription,
      openGraph: {
        title: project.title,
        description: project.shortDescription,
        images: versionedCover ? [versionedCover] : [],
      },
    };
  } catch {
    return { title: 'Project Not Found' };
  }
}

export default async function ProjectDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  let project: ApiProject;

  try {
    project = (await serverApi.getProjectBySlug(slug)) as ApiProject;
  } catch {
    notFound();
  }

  return <ProjectDetailClient initialProject={project} />;
}
