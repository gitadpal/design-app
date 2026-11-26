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
  return {
    user: safeParse<User>(localStorage.getItem(KEYS.user)),
  };
}

export function saveUser(user: User | null): void {
  if (user) localStorage.setItem(KEYS.user, JSON.stringify(user));
  else localStorage.removeItem(KEYS.user);
}

export function clearAll(): void {
  localStorage.removeItem(KEYS.user);
}
