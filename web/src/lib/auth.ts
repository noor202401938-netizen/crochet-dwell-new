import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/* ─── Config ───────────────────────────────────────────────── */

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'CHANGE_ME_IN_PRODUCTION_32_CHARS!'
);
const COOKIE_NAME = 'crochet-session';
const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/* ─── Types ────────────────────────────────────────────────── */

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  isAdmin: boolean;
}

interface TokenPayload extends JWTPayload {
  sub: string;
  email: string;
  fullName: string;
  isAdmin: boolean;
}

/* ─── JWT Helpers ──────────────────────────────────────────── */

export async function signToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    fullName: user.fullName,
    isAdmin: user.isAdmin,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_MAX_AGE}s`)
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as TokenPayload;
  } catch {
    return null;
  }
}

/* ─── Cookie Helpers ───────────────────────────────────────── */

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await signToken(user);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: TOKEN_MAX_AGE,
    path: '/',
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
}

/* ─── Session Readers ──────────────────────────────────────── */

/** Read session from cookies() — works in Server Components and Route Handlers. */
export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload || !payload.sub) return null;

  return {
    id: payload.sub,
    email: payload.email,
    fullName: payload.fullName,
    isAdmin: payload.isAdmin,
  };
}

/** Read session from a NextRequest — works in Middleware. */
export async function getSessionFromRequest(
  req: NextRequest
): Promise<SessionUser | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload || !payload.sub) return null;

  return {
    id: payload.sub,
    email: payload.email,
    fullName: payload.fullName,
    isAdmin: payload.isAdmin,
  };
}

/* ─── Auth Guards for Route Handlers ──────────────────────── */

/** Require any authenticated user. Returns user or a 401 response. */
export async function requireAuth(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getSession();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      ),
    };
  }
  return { user };
}

/** Require an admin user. Returns user or a 401/403 response. */
export async function requireAdmin(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const result = await requireAuth();
  if (result.error) return result;

  if (!result.user.isAdmin) {
    return {
      error: NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      ),
    };
  }
  return { user: result.user };
}
