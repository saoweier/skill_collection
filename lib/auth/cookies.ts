import type { NextResponse } from 'next/server';

export const SESSION_COOKIE = 'sr_session';
const MAX_AGE = 60 * 60 * 24 * 30;

/**
 * HTTPS is required for production sessions by default. This opt-out exists
 * only for deployments that deliberately serve the application over HTTP.
 */
export function shouldUseSecureSessionCookie(): boolean {
  return process.env.NODE_ENV === 'production'
    && process.env.SKILLREVIEW_ALLOW_INSECURE_COOKIES !== 'true';
}

export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldUseSecureSessionCookie(),
    path: '/',
    maxAge: MAX_AGE,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}
