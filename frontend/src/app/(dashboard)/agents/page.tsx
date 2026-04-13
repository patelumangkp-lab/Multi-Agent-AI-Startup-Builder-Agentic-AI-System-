'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Bot, ArrowRight, Filter, Grid3X3, List, Activity, CheckCircle2 } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import StatusBadge from '@/components/ui/StatusBadge';
import NeonButton from '@/components/ui/NeonButton';
import { api } from '@/lib/api';

interface Startup {
  id: number;
  idea: string;
  market: string;
  budget: string;
  status: string;
  created_at: string;
}

export default function AgentsIndexPage() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const router = useRouter();

  useEffect(() => {
    api.getStartups().then(setStartups).catch(() => {});
  }, []);

  const filtered = filter === 'all' ? startups : startups.filter(s => s.status === filter);
  const processing = startups.filter(s => s.status === 'processing');
  const completed = startups.filter(s => s.status === 'completed');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6, #06B6D4)' }}>
              <Bot className="w-5 h-5 text-white" />
            </div>
            Agent Dashboard
          </h1>
          <p className="text-slate-400">Monitor and manage your AI agent executions</p>
        </div>
        <NeonButton onClick={() => router.push('/builder')} size="sm">New Analysis</NeonButton>
      </div>

      {/* Stats row — Multi-color accents */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <GlassCard hover={false} accent="violet" className="!p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{startups.length}</p>
            <p className="text-xs text-slate-500">Total Executions</p>
          </div>
        </GlassCard>
        <GlassCard hover={false} accent="amber" className="!p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <Activity className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{processing.length}</p>
            <p className="text-xs text-slate-500">Running Now</p>
          </div>
        </GlassCard>
        <GlassCard hover={false} accent="emerald" className="!p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{completed.length}</p>
            <p className="text-xs text-slate-500">Completed</p>
          </div>
        </GlassCard>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between mb-6">
        <div className="tab-bar">
          {['all', 'processing', 'completed', 'failed'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`tab-item ${filter === f ? 'active' : ''}`}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setView('grid')} className={`p-2 rounded-lg ${view === 'grid' ? 'bg-violet-500/10 text-violet-400' : 'text-slate-500'}`}>
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button onClick={() => setView('list')} className={`p-2 rounded-lg ${view === 'list' ? 'bg-violet-500/10 text-violet-400' : 'text-slate-500'}`}>
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <GlassCard hover={false}>
          <p className="text-slate-400 text-center py-12">
            {filter === 'all' ? 'No agent executions yet. Create a startup to get started.' : `No ${filter} executions found.`}
          </p>
        </GlassCard>
      ) : (
        <div className={view === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
          {filtered.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <GlassCard
                onClick={() => router.push(s.status === 'completed' ? `/reports/${s.id}` : `/agents/${s.id}`)}
                className="glow-border"
              >
                <div className={view === 'list' ? 'flex items-center gap-4' : ''}>
                  <div className={`flex items-start justify-between ${view === 'list' ? 'flex-1' : 'mb-3'}`}>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium line-clamp-1">{s.idea}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] px-1.5 py-0.5 bg-violet-500/10 text-violet-400 rounded">{s.market}</span>
                        <span className="text-[10px] px-1.5 py-0.5 bg-cyan-500/10 text-cyan-400 rounded">{s.budget}</span>
                      </div>
                    </div>
                    <StatusBadge status={s.status as 'completed' | 'running' | 'pending' | 'error'} size="sm" />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-600 font-mono">{new Date(s.created_at).toLocaleDateString()}</span>
                    <span className="text-xs text-violet-400 flex items-center gap-1">
                      {s.status === 'processing' ? 'View live' : s.status === 'completed' ? 'View report' : 'Details'}
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
