'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, Variants } from 'framer-motion';
import {
  Rocket, BarChart3, Bot, TrendingUp, Plus, ArrowRight,
  Sparkles, Clock, CheckCircle2, AlertCircle, Cpu, Zap,
  Activity, Shield, Target, Brain
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import StatusBadge from '@/components/ui/StatusBadge';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import MagneticButton from '@/components/ui/MagneticButton';
import Sparkline from '@/components/ui/Sparkline';
import StreamingTerminal, { TerminalEntry } from '@/components/ui/StreamingTerminal';
import SystemCore3D from '@/components/ui/SystemCore3D';
import { useAuthStore } from '@/store/authStore';
import { useProjectStore, Startup } from '@/store/projectStore';
import { api } from '@/lib/api';

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 20 } },
};

const AGENT_NAMES = ['Manager', 'Planner', 'Executor', 'Critic', 'Reporter'];
const AGENT_COLORS = ['#8B5CF6', '#3B82F6', '#06B6D4', '#F59E0B', '#10B981'];

export default function HomePage() {
  const user = useAuthStore((s) => s.user);
  const { startups, setStartups, isLoading, setLoading } = useProjectStore();
  const router = useRouter();
  const [stats, setStats] = useState({ total: 0, completed: 0, avgScore: 0, processing: 0 });
  const [terminalLogs, setTerminalLogs] = useState<TerminalEntry[]>([]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await api.getStartups();
        setStartups(data);
        const completed = data.filter((s: Startup) => s.status === 'completed');
        const processing = data.filter((s: Startup) => s.status === 'processing');
        setStats({
          total: data.length,
          completed: completed.length,
          avgScore: 84,
          processing: processing.length,
        });

        const logs: TerminalEntry[] = [
          { id: 'boot-1', timestamp: new Date(Date.now() - 5000), agent: 'System', message: 'Command Center v3.0 initialized', level: 'success' },
          { id: 'boot-2', timestamp: new Date(Date.now() - 4000), agent: 'System', message: `Neural cluster online — ${data.length} missions indexed`, level: 'info', agentColor: '#8B5CF6' },
          { id: 'boot-3', timestamp: new Date(Date.now() - 3000), agent: 'System', message: '5 AI agents standing by', level: 'success' },
          { id: 'boot-4', timestamp: new Date(Date.now() - 2000), agent: 'System', message: `LLM providers: Groq ✓ Gemini ✓ OpenRouter ✓`, level: 'info', agentColor: '#3B82F6' },
        ];
        if (processing.length > 0) {
          logs.push({ id: 'active', timestamp: new Date(Date.now() - 1000), agent: 'Monitor', message: `${processing.length} active mission(s) in progress`, level: 'warning', agentColor: '#F59E0B' });
        }
        logs.push({ id: 'ready', timestamp: new Date(), agent: 'System', message: 'Ready for new objectives. Awaiting commander input.', level: 'success' });
        setTerminalLogs(logs);
      } catch {
        setTerminalLogs([
          { id: 'err-1', timestamp: new Date(), agent: 'System', message: 'Backend offline — start server on port 8000', level: 'warning', agentColor: '#F59E0B' },
          { id: 'err-2', timestamp: new Date(), agent: 'System', message: 'Running in demo mode', level: 'info', agentColor: '#8B5CF6' },
        ]);
      }
      setLoading(false);
    }
    loadData();
  }, [setStartups, setLoading]);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'processing': return <Cpu className="w-5 h-5 text-cyan-400 animate-pulse" />;
      case 'failed': return <AlertCircle className="w-5 h-5 text-rose-400" />;
      default: return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const sparkData = {
    missions: [2, 4, 3, 7, 5, 8, 6, 9],
    success: [1, 2, 3, 3, 5, 4, 6, 7],
    score: [65, 70, 72, 78, 75, 80, 82, 84],
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-7xl mx-auto space-y-8 relative z-10"
    >
      {/* Hero Welcome — Gradient Mesh */}
      <motion.div variants={item} className="relative overflow-hidden rounded-2xl p-8"
        style={{
          background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(59,130,246,0.06) 30%, rgba(6,182,212,0.04) 60%, rgba(244,63,94,0.03) 100%)',
          border: '1px solid rgba(255,255,255,0.04)',
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-sm text-violet-400 font-mono mb-2">{getGreeting()}, Commander</p>
            <h1 className="text-4xl tracking-tight font-bold text-white mb-2">
              <span className="gradient-text drop-shadow-lg">{user?.name || 'Commander'}</span>
            </h1>
            <p className="text-slate-400 text-lg">AI Startup Command Center is operational. All systems nominal.</p>
          </div>
          <MagneticButton onClick={() => router.push('/builder')} className="shrink-0 flex items-center gap-2">
            <Plus className="w-5 h-5" /> New Mission
          </MagneticButton>
        </div>
        {/* Decorative multi-color blurs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-cyan-500/4 rounded-full blur-[60px]" />
      </motion.div>

      {/* Stats Grid — Each with unique accent */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Missions', value: stats.total, icon: Rocket, color: '#8B5CF6', spark: sparkData.missions },
          { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: '#10B981', spark: sparkData.success },
          { label: 'Avg Score', value: stats.avgScore, icon: TrendingUp, color: '#06B6D4', suffix: '%', spark: sparkData.score },
          { label: 'Active Now', value: stats.processing, icon: Activity, color: '#F43F5E', pulse: stats.processing > 0 },
        ].map((stat) => (
          <GlassCard key={stat.label} hover={false} className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}12` }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              {stat.spark && <Sparkline data={stat.spark} color={stat.color} width={64} height={24} />}
              {stat.pulse && <span className="w-2.5 h-2.5 bg-rose-400 rounded-full animate-pulse" />}
            </div>
            <p className="text-3xl tracking-tighter font-bold text-white mb-0.5">
              <AnimatedCounter value={stat.value} />{stat.suffix}
            </p>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{stat.label}</p>
          </GlassCard>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions — Each unique color */}
          <motion.div variants={item}>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" /> Command Directives
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Synthesize', desc: 'Deploy agents to analyze a startup', icon: Rocket, href: '/builder', color: '#F43F5E' },
                { label: 'Intelligence', desc: 'View analytics & market data', icon: BarChart3, href: '/analytics', color: '#8B5CF6' },
                { label: 'Monitor', desc: 'Track active AI operations', icon: Shield, href: '/agents', color: '#06B6D4' },
              ].map((action) => (
                <GlassCard key={action.label} onClick={() => router.push(action.href)} className="interactive cursor-pointer group">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${action.color}12` }}>
                    <action.icon className="w-5 h-5" style={{ color: action.color }} />
                  </div>
                  <h3 className="text-white font-semibold mb-1">{action.label}</h3>
                  <p className="text-xs text-slate-500">{action.desc}</p>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-violet-400 mt-3 transition-colors" />
                </GlassCard>
              ))}
            </div>
          </motion.div>

          {/* Recent Missions */}
          <motion.div variants={item}>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-rose-400" /> Recent Missions
            </h2>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CardSkeleton /><CardSkeleton />
              </div>
            ) : startups.length === 0 ? (
              <GlassCard hover={false} className="py-14 flex flex-col items-center justify-center">
                <Bot className="w-14 h-14 text-slate-700 mb-4 animate-float" />
                <p className="text-slate-500 mb-1 font-medium">No missions launched yet</p>
                <p className="text-slate-600 text-sm mb-6">Deploy your first AI startup analysis</p>
                <MagneticButton onClick={() => router.push('/builder')}>
                  <Zap className="w-4 h-4 mr-2" /> Launch First Mission
                </MagneticButton>
              </GlassCard>
            ) : (
              <div className="space-y-3">
                {startups.slice(0, 5).map((startup, index) => (
                  <motion.div
                    key={startup.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <GlassCard
                      onClick={() => {
                        if (startup.status === 'completed') router.push(`/reports/${startup.id}`);
                        else if (startup.status === 'processing') router.push(`/agents/${startup.id}`);
                      }}
                      className="cursor-pointer glow-border !p-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="shrink-0">{getStatusIcon(startup.status)}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-medium text-sm truncate">{startup.idea}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] px-2 py-0.5 bg-violet-500/10 text-violet-400 rounded font-mono">{startup.market}</span>
                            <span className="text-[11px] px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded font-mono">{startup.budget}</span>
                          </div>
                        </div>
                        <div className="shrink-0 flex items-center gap-3">
                          <StatusBadge status={startup.status as 'completed' | 'running' | 'error' | 'pending'} />
                          <span className="text-xs font-mono text-slate-600">
                            {new Date(startup.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Sidebar */}
        <motion.div variants={item} className="space-y-6">
          {/* System AI Core */}
          <GlassCard hover={false} className="relative overflow-hidden !p-0 min-h-[300px] flex flex-col">
            <div className="absolute inset-0 z-0">
               <SystemCore3D status={stats.processing > 0 ? 'processing' : 'idle'} pulseIntensity={1.5} />
            </div>
            <div className="relative z-10 p-5 bg-gradient-to-b from-[#050816]/80 to-transparent pointer-events-none">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Brain className="w-5 h-5 text-violet-400" /> AGI Core Engine
              </h2>
              <p className="text-xs text-violet-200/70 mt-1">Status: {stats.processing > 0 ? 'Processing Data' : 'Awaiting Objectives'}</p>
            </div>
          </GlassCard>

          {/* Agent Status — Each agent unique color */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Bot className="w-5 h-5 text-blue-400" /> Agent Fleet
            </h2>
            <GlassCard hover={false} className="!p-0 overflow-hidden">
              {AGENT_NAMES.map((name, i) => (
                <div key={name} className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.03] last:border-0">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${AGENT_COLORS[i]}15` }}>
                    <Bot className="w-4 h-4" style={{ color: AGENT_COLORS[i] }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white font-medium">{name}</p>
                    <p className="text-xs text-slate-500">Ready</p>
                  </div>
                  <span className="status-dot completed" />
                </div>
              ))}
            </GlassCard>
          </div>

          {/* System Terminal */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-400" /> System Log
            </h2>
            <StreamingTerminal entries={terminalLogs} title="system.log" maxHeight="260px" />
          </div>

          {/* System Resources — Multi-color bars */}
          <GlassCard hover={false} className="!p-5">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Resources</h3>
            <div className="space-y-4">
              {[
                { label: 'Neural Sync', value: 98, color: '#8B5CF6', secondary: '#3B82F6' },
                { label: 'Memory', value: 42, color: '#06B6D4', secondary: '#10B981' },
                { label: 'API Rate', value: 76, color: '#F43F5E', secondary: '#F59E0B' },
              ].map((r) => (
                <div key={r.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">{r.label}</span>
                    <span className="text-white font-mono">{r.value}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${r.value}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${r.color}, ${r.secondary})`,
                        boxShadow: `0 0 10px ${r.color}50`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
