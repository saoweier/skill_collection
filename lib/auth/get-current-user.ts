import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import type { SafeUser } from '@/lib/types';
import { SESSION_COOKIE } from './cookies';
import { readSession } from './session';
import { findUserById, safeUser } from './users';

export async function resolveUser(token: string | undefined | null): Promise<SafeUser | null> {
  if (!token) return null;
  const session = readSession(token);
  if (!session) return null;
  const user = findUserById(session.userId);
  return user ? safeUser(user) : null;
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return resolveUser(token);
}

export async function getCurrentUserFromRequest(req: NextRequest): Promise<SafeUser | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  return resolveUser(token);
}
