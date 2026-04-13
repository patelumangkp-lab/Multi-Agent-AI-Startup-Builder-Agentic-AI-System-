'use client';
import { create } from 'zustand';

export interface Startup {
  id: number;
  idea: string;
  market: string;
  budget: string;
  status: string;
  created_at: string;
}

interface ProjectState {
  startups: Startup[];
  activeStartup: Startup | null;
  isLoading: boolean;
  setStartups: (s: Startup[]) => void;
  setActiveStartup: (s: Startup | null) => void;
  setLoading: (l: boolean) => void;
  addStartup: (s: Startup) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  startups: [],
  activeStartup: null,
  isLoading: false,
  setStartups: (startups) => set({ startups }),
  setActiveStartup: (s) => set({ activeStartup: s }),
  setLoading: (isLoading) => set({ isLoading }),
  addStartup: (s) => set((state) => ({ startups: [s, ...state.startups] })),
}));
