'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export type UserRole =
  | 'MAYOR'
  | 'AREA_HEAD'
  | 'STS_MANAGER'
  | 'LANDFILL_MANAGER'
  | 'HOUSE_OWNER'
  | 'VAN_DRIVER'
  | 'TRUCK_DRIVER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string | null;
  areaId?: string | null;
  stsId?: string | null;
  landfillId?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
  getRoleRedirectPath: (role: UserRole) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export function getRoleRedirectPath(role: UserRole): string {
  switch (role) {
    case 'MAYOR':
    case 'AREA_HEAD':
      return '/dashboard/admin';
    case 'STS_MANAGER':
      return '/dashboard/sts';
    case 'LANDFILL_MANAGER':
      return '/dashboard/landfill';
    case 'VAN_DRIVER':
      return '/dashboard/van';
    case 'TRUCK_DRIVER':
      return '/dashboard/truck';
    case 'HOUSE_OWNER':
    default:
      return '/dashboard/citizen';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    const savedToken = localStorage.getItem('wasteflow_token');
    const savedUser = localStorage.getItem('wasteflow_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('wasteflow_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (identifier: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed. Please check credentials.');
      }

      const userObj: User = data.data.user;
      const accessToken: string = data.data.accessToken;

      setUser(userObj);
      setToken(accessToken);

      localStorage.setItem('wasteflow_token', accessToken);
      localStorage.setItem('wasteflow_user', JSON.stringify(userObj));

      const redirectPath = getRoleRedirectPath(userObj.role);
      router.push(redirectPath);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('wasteflow_token');
    localStorage.removeItem('wasteflow_user');
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        getRoleRedirectPath,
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
