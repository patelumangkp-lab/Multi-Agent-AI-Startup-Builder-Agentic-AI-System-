'use client';
import { create } from 'zustand';
import { api } from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loadSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const res = await api.login({ email, password });
      localStorage.setItem('aios_token', res.access_token);
      localStorage.setItem('aios_user', JSON.stringify(res.user));
      set({ user: res.user, token: res.access_token, isAuthenticated: true, isLoading: false });
      return true;
    } catch {
      set({ isLoading: false });
      return false;
    }
  },

  register: async (name: string, email: string, password: string) => {
    set({ isLoading: true });
    try {
      const res = await api.register({ name, email, password });
      localStorage.setItem('aios_token', res.access_token);
      localStorage.setItem('aios_user', JSON.stringify(res.user));
      set({ user: res.user, token: res.access_token, isAuthenticated: true, isLoading: false });
      return true;
    } catch {
      set({ isLoading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('aios_token');
    localStorage.removeItem('aios_user');
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  loadSession: () => {
    try {
      const token = localStorage.getItem('aios_token');
      const userData = localStorage.getItem('aios_user');
      if (token && userData) {
        set({ user: JSON.parse(userData), token, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },
}));
