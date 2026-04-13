'use client';
import { create } from 'zustand';

export interface AgentProgress {
  agent: string;
  status: 'pending' | 'running' | 'completed' | 'error' | 'awaiting_approval';
  message: string;
  step?: number;
  total_steps?: number;
  output_preview?: string;
  score?: number;
  sub_agents?: string[];
  report?: Record<string, unknown>;
  timestamp?: string;
}

interface AgentState {
  agents: AgentProgress[];
  currentStep: number;
  totalSteps: number;
  isRunning: boolean;
  finalReport: Record<string, unknown> | null;
  addProgress: (p: AgentProgress) => void;
  reset: () => void;
  setRunning: (r: boolean) => void;
  setFinalReport: (r: Record<string, unknown>) => void;
}

const DEFAULT_AGENTS: AgentProgress[] = [
  { agent: 'Manager Agent', status: 'pending', message: 'Waiting...' },
  { agent: 'Planner Agent', status: 'pending', message: 'Waiting...' },
  { agent: 'Executor Agent', status: 'pending', message: 'Waiting...' },
  { agent: 'Critic Agent', status: 'pending', message: 'Waiting...' },
  { agent: 'Report Generator', status: 'pending', message: 'Waiting...' },
];

export const useAgentStore = create<AgentState>((set) => ({
  agents: [...DEFAULT_AGENTS],
  currentStep: 0,
  totalSteps: 6,
  isRunning: false,
  finalReport: null,

  addProgress: (p) => set((state) => {
    const agents = state.agents.map(a =>
      a.agent === p.agent ? { ...a, ...p } : a
    );
    const step = p.step || state.currentStep;
    const report = p.report ? p.report : state.finalReport;
    return { agents, currentStep: step, finalReport: report };
  }),

  reset: () => set({
    agents: [...DEFAULT_AGENTS],
    currentStep: 0,
    isRunning: false,
    finalReport: null,
  }),

  setRunning: (isRunning) => set({ isRunning }),
  setFinalReport: (r) => set({ finalReport: r }),
}));
