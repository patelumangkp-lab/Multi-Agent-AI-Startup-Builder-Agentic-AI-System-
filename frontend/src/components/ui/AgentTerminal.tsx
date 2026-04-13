'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Copy, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TerminalLog {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

export default function AgentTerminal({ logs = [] }: { logs?: TerminalLog[] }) {
  const [autoScroll, setAutoScroll] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleCopy = () => {
    const text = logs.map(l => `[${l.timestamp.toLocaleTimeString()}] ${l.level.toUpperCase()} - ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getColor = (level: string) => {
    switch(level) {
      case 'info': return 'text-slate-300';
      case 'warn': return 'text-amber-400';
      case 'error': return 'text-red-400';
      case 'success': return 'text-emerald-400';
      default: return 'text-slate-300';
    }
  };

  return (
    <div className="glass-card flex flex-col h-[300px] border-l-4 border-l-blue-500/50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/20">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-mono text-slate-300">Agent Logic Stream</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setAutoScroll(!autoScroll)}
            className={cn("text-xs font-mono transition-colors", autoScroll ? "text-blue-400" : "text-slate-500")}
          >
            Auto-scroll {autoScroll ? 'ON' : 'OFF'}
          </button>
          <button onClick={handleCopy} className="text-slate-400 hover:text-white transition-colors" title="Copy Logs">
            {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-xs md:text-sm space-y-1 relative"
      >
        <div className="absolute inset-0 bg-[linear-gradient(rgba(56,189,248,0.03)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
        
        {logs.length === 0 ? (
          <div className="text-slate-500 italic">Waiting for agent activity...</div>
        ) : (
          <AnimatePresence initial={false}>
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 whitespace-pre-wrap word-break"
              >
                <span className="text-slate-600 shrink-0">
                  {log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second:'2-digit' })}
                </span>
                <span className={cn(getColor(log.level))}>
                  {log.message}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
