import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  AuthConfig,
  LoginMethod,
  LoginOptions,
  User,
} from './types';
import {
  loadState,
  saveUser,
  clearAll,
} from './mock/state';
import { buildUser } from './mock/fake-data';
import {
  LoginPicker,
  PhoneOtpFlow,
  WeChatFlow,
  AppleFlow,
} from './mock/ui';

type LoginFlow =
  | { kind: 'idle' }
  | { kind: 'picker'; methods: LoginMethod[] }
  | { kind: 'phone' }
  | { kind: 'wechat' }
  | { kind: 'apple' };

interface AuthContextValue {
  ready: boolean;
  authenticated: boolean;
  user: User | null;
  config: AuthConfig;
  login: (options?: LoginOptions) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  config: AuthConfig;
  children: ReactNode;
}

export function AuthProvider({ config, children }: AuthProviderProps) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loginFlow, setLoginFlow] = useState<LoginFlow>({ kind: 'idle' });

  useEffect(() => {
    const persisted = loadState();
    setUser(persisted.user);
    setReady(true);
  }, []);

  const completeLogin = useCallback((method: LoginMethod, identifier: string) => {
    const nextUser = buildUser(method, identifier);
    setUser(nextUser);
    saveUser(nextUser);
    setLoginFlow({ kind: 'idle' });
  }, []);

  const handleMethodPick = useCallback((method: LoginMethod) => {
    setLoginFlow({ kind: method });
  }, []);

  const login = useCallback(
    (options?: LoginOptions) => {
      if (options?.loginMethod) {
        setLoginFlow({ kind: options.loginMethod });
        return;
      }
      setLoginFlow({ kind: 'picker', methods: config.loginMethods });
    },
    [config.loginMethods],
  );

  const logout = useCallback(() => {
    clearAll();
    setUser(null);
  }, []);

  const cancelLoginFlow = () => setLoginFlow({ kind: 'idle' });

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      authenticated: !!user,
      user,
      config,
      login,
      logout,
    }),
    [ready, user, config, login, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}

      {loginFlow.kind === 'picker' && (
        <LoginPicker
          methods={loginFlow.methods}
          onPick={handleMethodPick}
          onDismiss={cancelLoginFlow}
        />
      )}
      {loginFlow.kind === 'phone' && (
        <PhoneOtpFlow
          onSubmit={(phone) => completeLogin('phone', phone)}
          onCancel={cancelLoginFlow}
        />
      )}
      {loginFlow.kind === 'wechat' && (
        <WeChatFlow
          onComplete={(nickname) => completeLogin('wechat', nickname)}
          onCancel={cancelLoginFlow}
        />
      )}
      {loginFlow.kind === 'apple' && (
        <AppleFlow
          onComplete={(subject) => completeLogin('apple', subject)}
          onCancel={cancelLoginFlow}
        />
      )}
    </AuthContext.Provider>
  );
}
