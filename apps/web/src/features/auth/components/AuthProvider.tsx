'use client';

import type { LoginInput, UserDto, UserRole } from '@smart-waste/shared';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { tokenStore } from '@/lib/api/auth-token-store';
import { getRoleDashboardPath } from '@/lib/auth/role-redirect';
import { authService } from '../services/auth.service';

export type AuthStatus = 'initializing' | 'authenticated' | 'unauthenticated';

interface AuthContextType {
  user: UserDto | null;
  token: string | null;
  status: AuthStatus;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [status, setStatus] = useState<AuthStatus>('initializing');

  const bootstrapAuth = useCallback(async () => {
    try {
      const { accessToken } = await authService.refreshToken();
      if (accessToken) {
        tokenStore.setToken(accessToken);
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
        setStatus('authenticated');
        return;
      }
    } catch {
      tokenStore.clearToken();
    }
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  useEffect(() => {
    bootstrapAuth();
  }, [bootstrapAuth]);

  const login = async (input: LoginInput) => {
    const session = await authService.login(input);
    tokenStore.setToken(session.accessToken);
    setUser(session.user);
    setStatus('authenticated');
    const redirectPath = getRoleDashboardPath(session.user.role as UserRole);
    window.location.href = redirectPath;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore logout API errors
    } finally {
      tokenStore.clearToken();
      setUser(null);
      setStatus('unauthenticated');
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token: tokenStore.getToken(),
        status,
        isLoading: status === 'initializing',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
