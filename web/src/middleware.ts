import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';

/**
 * Next.js Middleware protecting admin routes and admin API endpoints.
 * Runs on Edge runtime before page handlers.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ── Protect admin pages ──────────────────────────────────
  if (pathname.startsWith('/admin')) {
    const user = await getSessionFromRequest(req);

    if (!user) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!user.isAdmin) {
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  // ── Protect admin API routes ─────────────────────────────
  if (pathname.startsWith('/api/admin')) {
    const user = await getSessionFromRequest(req);

    if (!user || !user.isAdmin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
};
