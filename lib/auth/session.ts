import { randomBytes } from 'crypto';
import { mutateJson, readJsonSync } from '@/lib/store';

interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  await mutateJson<SessionRecord[]>('sessions', [], (list) => {
    list.push({ token, userId, createdAt: new Date().toISOString() });
  });
  return token;
}

export function readSession(token: string): SessionRecord | undefined {
  if (!token) return undefined;
  return readJsonSync<SessionRecord[]>('sessions', []).find((s) => s.token === token);
}

export async function destroySession(token: string): Promise<void> {
  await mutateJson<SessionRecord[]>('sessions', [], (list) => {
    const i = list.findIndex((s) => s.token === token);
    if (i >= 0) list.splice(i, 1);
  });
}
