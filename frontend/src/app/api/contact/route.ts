// frontend/src/app/api/contact/route.ts
// Thin proxy — forwards contact form submissions to the backend API.
import { NextRequest, NextResponse } from 'next/server';

function resolveBackendRoot(): string | null {
  const configured = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL)?.trim();
  if (configured) {
    return configured.replace(/\/$/, '').replace(/\/api\/v1$/, '');
  }
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:4000';
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const backendRoot = resolveBackendRoot();
    if (!backendRoot) {
      return NextResponse.json(
        { success: false, error: 'Backend API URL is not configured.' },
        { status: 503 }
      );
    }

    const body = await req.json();

    const backendRes = await fetch(`${backendRoot}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await backendRes.json();
    return NextResponse.json(data, { status: backendRes.status });
  } catch (err) {
    console.error('[Contact Proxy Error]', err);
    return NextResponse.json(
      { success: false, error: 'Could not reach the server. Please try again.' },
      { status: 502 }
    );
  }
}
