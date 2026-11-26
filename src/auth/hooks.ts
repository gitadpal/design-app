import { useContext } from 'react';
import { AuthContext } from './provider';
import type { LoginOptions, User } from './types';

function useCtx() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthProvider missing from component tree');
  return ctx;
}

export interface UseAuthResult {
  ready: boolean;
  authenticated: boolean;
  user: User | null;
  login: (options?: LoginOptions) => void;
  logout: () => void;
}

export function useAuth(): UseAuthResult {
  const { ready, authenticated, user, login, logout } = useCtx();
  return { ready, authenticated, user, login, logout };
}

export interface UseLoginResult {
  login: (options?: LoginOptions) => void;
}

export function useLogin(): UseLoginResult {
  const { login } = useCtx();
  return { login };
}
