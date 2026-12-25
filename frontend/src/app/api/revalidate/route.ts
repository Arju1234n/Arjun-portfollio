import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(req: NextRequest) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json(
      { success: false, message: 'Revalidation secret is not configured.' },
      { status: 503 }
    );
  }

  const headerSecret =
    req.headers.get('x-revalidate-secret')?.trim() ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
    '';

  if (headerSecret !== configuredSecret) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  let slug = '';
  try {
    const body = await req.json();
    if (typeof body?.slug === 'string') {
      slug = body.slug.trim();
    }
  } catch {
    // Optional JSON body
  }

  revalidatePath('/');
  revalidatePath('/projects');
  if (slug) {
    revalidatePath(`/projects/${slug}`);
  } else {
    revalidatePath('/projects/[slug]', 'page');
  }

  return NextResponse.json({
    success: true,
    revalidated: ['/', '/projects', slug ? `/projects/${slug}` : '/projects/[slug]'],
  });
}
