'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, User } from '@/lib/api';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const fetchMe = async () => {
    const token = localStorage.getItem('voicescript_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const userData = await api.me();
      setUser(userData);
    } catch (error) {
      console.error('Failed to fetch user', error);
      localStorage.removeItem('voicescript_token');
      document.cookie = 'voicescript_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (data: any) => {
    const result = await api.login(data);
    localStorage.setItem('voicescript_token', result.token);
    // Set cookie for middleware
    document.cookie = `voicescript_token=${result.token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
    setUser(result.user);
    router.push('/dashboard');
  };

  const register = async (data: any) => {
    const result = await api.register(data);
    localStorage.setItem('voicescript_token', result.token);
    document.cookie = `voicescript_token=${result.token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
    setUser(result.user);
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('voicescript_token');
    document.cookie = 'voicescript_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
