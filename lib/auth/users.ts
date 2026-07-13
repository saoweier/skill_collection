import type { SafeUser, User } from '@/lib/types';
import { mutateJson, newId, readJsonSync } from '@/lib/store';
import { hashPassword } from './password';

function toSafe(u: User): SafeUser {
  return { id: u.id, username: u.username, displayName: u.displayName ?? u.username, avatarUrl: u.avatarUrl };
}

function allUsers(): User[] {
  return readJsonSync<User[]>('users', []);
}

export function findUserByEmail(email: string): User | undefined {
  const norm = email.trim().toLowerCase();
  return allUsers().find((u) => u.email === norm);
}

export function findUserByUsername(username: string): User | undefined {
  const norm = username.trim().toLowerCase();
  return allUsers().find((u) => u.username.toLowerCase() === norm);
}

export function findUserById(id: string): User | undefined {
  return allUsers().find((u) => u.id === id);
}

export async function createUser(input: {
  email: string;
  username: string;
  password: string;
}): Promise<SafeUser> {
  const { salt, hash } = hashPassword(input.password);
  const user: User = {
    id: newId('usr'),
    email: input.email.trim().toLowerCase(),
    username: input.username.trim(),
    salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  await mutateJson<User[]>('users', [], (list) => {
    list.push(user);
  });
  return toSafe(user);
}

export function safeUser(user: User): SafeUser {
  return toSafe(user);
}

export async function updateUserProfile(
  userId: string,
  patch: { displayName?: string; avatarUrl?: string },
): Promise<SafeUser | null> {
  let updated: User | undefined;
  await mutateJson<User[]>('users', [], (list) => {
    const user = list.find((item) => item.id === userId);
    if (!user) return;
    if (patch.displayName !== undefined) user.displayName = patch.displayName;
    if (patch.avatarUrl !== undefined) user.avatarUrl = patch.avatarUrl || undefined;
    updated = user;
  });
  return updated ? toSafe(updated) : null;
}

export async function updateUserPassword(userId: string, password: string): Promise<boolean> {
  const { salt, hash } = hashPassword(password);
  let changed = false;
  await mutateJson<User[]>('users', [], (list) => {
    const user = list.find((item) => item.id === userId);
    if (!user) return;
    user.salt = salt;
    user.passwordHash = hash;
    changed = true;
  });
  return changed;
}
