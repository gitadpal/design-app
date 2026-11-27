import type { User } from '../types';

const KEYS = {
  user: 'adpal.cn.auth.user',
} as const;

export interface PersistedState {
  user: User | null;
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadState(): PersistedState {
  if (typeof window === 'undefined') {
    return { user: null };
  }
  const user = safeParse<User>(localStorage.getItem(KEYS.user));
  if (
    user &&
    user.method === 'apple' &&
    (!user.appleEmail?.includes('@') || !user.displayName.includes('@'))
  ) {
    const raw = (user.appleEmail || user.id.slice(-8)).replace(/^apple_/, '').trim() || 'member';
    const normalizedEmail = raw.includes('@')
      ? raw
      : `${raw}@privaterelay.appleid.com`;
    const normalizedUser: User = {
      ...user,
      displayName: normalizedEmail,
      appleEmail: normalizedEmail,
    };
    saveUser(normalizedUser);
    return { user: normalizedUser };
  }
  return { user };
}

export function saveUser(user: User | null): void {
  if (user) localStorage.setItem(KEYS.user, JSON.stringify(user));
  else localStorage.removeItem(KEYS.user);
}

export function clearAll(): void {
  localStorage.removeItem(KEYS.user);
}
