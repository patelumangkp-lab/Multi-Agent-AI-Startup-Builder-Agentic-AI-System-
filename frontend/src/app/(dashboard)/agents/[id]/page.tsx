'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Brain, ClipboardList, Cpu, ShieldCheck, FileText,
  Activity, ArrowRight, AlertCircle, Timer, Sparkles
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressRing from '@/components/ui/ProgressRing';
import NeonButton from '@/components/ui/NeonButton';
import WorkflowGraph from '@/components/ui/WorkflowGraph';
import StreamingTerminal, { TerminalEntry } from '@/components/ui/StreamingTerminal';
import { useAgentStore, AgentProgress } from '@/store/agentStore';
import { useWebSocket } from '@/hooks/useWebSocket';

const agentMeta: Record<string, { icon: React.ReactNode; color: string }> = {
  'Manager Agent': { icon: <Brain className="w-5 h-5" />, color: '#3B82F6' },
  'Planner Agent': { icon: <ClipboardList className="w-5 h-5" />, color: '#8B5CF6' },
  'Executor Agent': { icon: <Cpu className="w-5 h-5" />, color: '#06B6D4' },
  'Critic Agent': { icon: <ShieldCheck className="w-5 h-5" />, color: '#F59E0B' },
  'Report Generator': { icon: <FileText className="w-5 h-5" />, color: '#10B981' },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AgentExecutionPage({ params }: PageProps) {
  const { id } = use(params);
  const startupId = parseInt(id);
  const router = useRouter();
  const { agents, currentStep, totalSteps, isRunning, finalReport, addProgress, setRunning, reset } = useAgentStore();
  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>([]);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isAwaitingApproval, setIsAwaitingApproval] = useState(false);

  useEffect(() => {
    reset();
    setRunning(true);
    setTerminalEntries([
      { id: 'init', timestamp: new Date(), agent: 'System', message: `Initializing workflow for startup #${startupId}...`, level: 'info', agentColor: '#38bdf8' },
    ]);
  }, [reset, setRunning, startupId]);

  // Elapsed timer
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  const handleMessage = (data: Record<string, unknown>) => {
    if (data.status === 'error') {
      setError(data.message as string);
      setRunning(false);
      setTerminalEntries(prev => [...prev, {
        id: `err-${Date.now()}`,
        timestamp: new Date(),
        agent: 'System',
        message: data.message as string,
        level: 'error',
      }]);
      return;
    }

    const agentName = data.agent as string;
    const status = data.status as AgentProgress['status'];
    const message = data.message as string;

    if (status === 'awaiting_approval') {
      setIsAwaitingApproval(true);
    }

    addProgress({
      agent: agentName,
      status,
      message,
      step: data.step as number,
      total_steps: data.total_steps as number,
      output_preview: data.output_preview as string,
      score: data.score as number,
      sub_agents: data.sub_agents as string[],
      report: data.report as Record<string, unknown>,
    });

    const meta = agentMeta[agentName];
    setTerminalEntries(prev => [...prev, {
      id: `${agentName}-${status}-${Date.now()}`,
      timestamp: new Date(),
      agent: agentName,
      message,
      level: status === 'completed' ? 'success' : status === 'error' ? 'error' : 'info',
      agentColor: meta?.color,
    }]);

    if (data.report) {
      setRunning(false);
      setShowCelebration(true);
      setTerminalEntries(prev => [...prev, {
        id: `complete-${Date.now()}`,
        timestamp: new Date(),
        agent: 'System',
        message: `✨ Analysis complete! Score: ${(data.report as Record<string, unknown>)?.score || 'N/A'}/100`,
        level: 'success',
      }]);
      setTimeout(() => setShowCelebration(false), 4000);
    }
  };

  const { connected } = useWebSocket({
    startupId,
    onMessage: handleMessage,
    enabled: isRunning,
  });

  const progress = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  // Build workflow nodes
  const workflowNodes = [
    { id: 'analyze', label: 'Analyze' },
    { id: 'plan', label: 'Plan' },
    { id: 'execute', label: 'Execute' },
    { id: 'critique', label: 'Critique' },
    { id: 'report', label: 'Report' },
  ].map((node, i) => ({
    ...node,
    status: (currentStep > i + 1 ? 'completed' : currentStep === i + 1 ? 'running' : 'pending') as 'pending' | 'running' | 'completed' | 'error',
  }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto">
      {/* Celebration */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              className="text-center"
            >
              <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <p className="text-3xl font-bold gradient-text">Analysis Complete!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            Agent Execution
            <span className="text-sm font-normal text-slate-500 font-mono">#{startupId}</span>
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <span className={`flex items-center gap-1.5 text-sm ${connected ? 'text-emerald-400' : 'text-slate-500'}`}>
              <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
              {connected ? 'Connected' : 'Connecting...'}
            </span>
            {isRunning && (
              <span className="flex items-center gap-1.5 text-sm text-sky-400">
                <Activity className="w-4 h-4 animate-pulse" /> Running
              </span>
            )}
            <span className="flex items-center gap-1.5 text-sm text-slate-400 font-mono">
              <Timer className="w-4 h-4" /> {formatTime(elapsed)}
            </span>
          </div>
        </div>
        {finalReport && (
          <NeonButton onClick={() => router.push(`/reports/${startupId}`)} icon={<ArrowRight className="w-5 h-5" />}>
            View Report
          </NeonButton>
        )}
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-red-400 text-sm">{error}</p>
        </motion.div>
      )}

      {/* Workflow Graph */}
      <GlassCard hover={false} className="mb-6 !p-4">
        <WorkflowGraph nodes={workflowNodes} />
      </GlassCard>

      {/* Three Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT — Agent Cards */}
        <div className="lg:col-span-3 space-y-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Agents</h2>
          {agents.map((agent, i) => {
            const meta = agentMeta[agent.agent] || { icon: <Bot className="w-5 h-5" />, color: '#3B82F6' };
            return (
              <motion.div
                key={agent.agent}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`agent-card ${agent.status === 'running' ? 'active' : ''} ${agent.status === 'completed' ? 'completed' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${meta.color}12`, color: meta.color }}
                  >
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{agent.agent}</p>
                    <p className="text-xs text-slate-500 truncate">{agent.message}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <StatusBadge status={agent.status} size="sm" />
                  {agent.score && (
                    <span className="text-xs font-bold text-yellow-400">{agent.score}/100</span>
                  )}
                </div>
                {agent.output_preview && (
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 font-mono">{agent.output_preview}</p>
                )}
                {agent.sub_agents && agent.status === 'running' && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {agent.sub_agents.map(s => (
                      <span key={s} className="text-[10px] px-1.5 py-0.5 bg-cyan-500/10 text-cyan-400 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* CENTER — Terminal */}
        <div className="lg:col-span-6">
          <div className="relative">
            <StreamingTerminal
              entries={terminalEntries}
              title="agent-output.log"
              maxHeight="520px"
            />
            {isRunning && terminalEntries.length > 1 && !isAwaitingApproval && (
              <div className="flex items-center gap-2 px-4 py-2 text-sky-400 border-t border-white/5">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <span key={i} className="w-1.5 h-1.5 bg-sky-400 rounded-full" style={{ animation: 'typing-dot 1.4s infinite', animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
                <span className="text-xs">AI is thinking...</span>
              </div>
            )}

            {isAwaitingApproval && (
              <div className="flex items-center justify-between px-4 py-3 bg-yellow-500/10 border-t border-yellow-500/20">
                <div className="flex items-center gap-2 text-yellow-400">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-semibold">Waiting for human review of execution plan...</span>
                </div>
                <NeonButton 
                  onClick={async () => {
                    try {
                      const { api } = await import('@/lib/api');
                      await api.continueStartup(startupId);
                      setIsAwaitingApproval(false);
                      setTerminalEntries(prev => [...prev, {
                        id: `sys-approved-${Date.now()}`,
                        timestamp: new Date(),
                        agent: 'System',
                        message: 'Execution plan approved. Resuming workflow...',
                        level: 'success',
                      }]);
                    } catch (err: any) {
                       setTerminalEntries(prev => [...prev, {
                        id: `sys-err-${Date.now()}`,
                        timestamp: new Date(),
                        agent: 'System',
                        message: 'Failed to approve plan: ' + err.message,
                        level: 'error',
                      }]);
                    }
                  }}>
                   Approve Plan
                </NeonButton>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Metrics */}
        <div className="lg:col-span-3 space-y-4">
          <GlassCard hover={false}>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Progress</h3>
            <div className="flex justify-center mb-4">
              <ProgressRing progress={progress} size={100} strokeWidth={6} />
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-300">Step {currentStep} of {totalSteps}</p>
              <p className="text-xs text-slate-500 mt-1">
                {progress >= 100 ? '✨ Complete!' : isRunning ? 'Analysis in progress...' : 'Waiting for connection...'}
              </p>
            </div>
          </GlassCard>

          <GlassCard hover={false}>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Metrics</h3>
            <div className="space-y-3">
              {[
                { label: 'Elapsed', value: formatTime(elapsed), color: '#38bdf8' },
                { label: 'Events', value: terminalEntries.length.toString(), color: '#8B5CF6' },
                { label: 'Status', value: isRunning ? 'Active' : finalReport ? 'Done' : 'Idle', color: isRunning ? '#F59E0B' : '#10B981' },
              ].map(m => (
                <div key={m.label} className="flex items-center justify-between py-1 border-b border-white/[0.03] last:border-0">
                  <span className="text-xs text-slate-500">{m.label}</span>
                  <span className="text-sm font-mono font-medium" style={{ color: m.color }}>{m.value}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          {agents.find(a => a.score) && (
            <GlassCard hover={false} glow="blue">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Viability Score</h3>
              <p className="text-4xl font-bold gradient-text">
                {agents.find(a => a.score)?.score}/100
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </motion.div>
  );
}
