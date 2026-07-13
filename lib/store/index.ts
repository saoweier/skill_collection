import { promises as fsp } from 'fs';
import * as fs from 'fs';
import * as path from 'path';
import { DATA_DIR } from '../data-path';


function fileFor(name: string): string {
  return path.join(DATA_DIR, `${name}.json`);
}

function ensureDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readJsonSync<T>(name: string, fallback: T): T {
  try {
    const raw = fs.readFileSync(fileFor(name), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(fallback)
      ? Array.isArray(parsed)
        ? (parsed as T)
        : fallback
      : parsed && typeof parsed === 'object'
        ? { ...(fallback as object), ...(parsed as object) } as T
        : fallback;
  } catch {
    return fallback;
  }
}

const locks = new Map<string, Promise<unknown>>();

function withLock<T>(name: string, task: () => Promise<T>): Promise<T> {
  const prev = locks.get(name) ?? Promise.resolve();
  const next = prev.then(task, task);
  locks.set(
    name,
    next.finally(() => {
      if (locks.get(name) === next) locks.delete(name);
    }),
  );
  return next;
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  return withLock(name, async () => {
    ensureDir();
    const target = fileFor(name);
    const tmp = `${target}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
    await fsp.rename(tmp, target);
  });
}

export async function mutateJson<T>(
  name: string,
  fallback: T,
  fn: (draft: T) => T | void,
): Promise<T> {
  return withLock(name, async () => {
    ensureDir();
    let current = readJsonSync<T>(name, fallback);
    const returned = fn(current);
    if (returned !== undefined) current = returned;
    const target = fileFor(name);
    const tmp = `${target}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(current, null, 2), 'utf8');
    await fsp.rename(tmp, target);
    return current;
  });
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
