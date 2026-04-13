'use client';
import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Copy, Check, ArrowDown, Search, X } from 'lucide-react';

export interface TerminalEntry {
  id: string;
  timestamp: Date;
  agent: string;
  message: string;
  level: 'info' | 'success' | 'warning' | 'error' | 'agent';
  agentColor?: string;
}

interface StreamingTerminalProps {
  entries: TerminalEntry[];
  title?: string;
  maxHeight?: string;
  className?: string;
}

export default function StreamingTerminal({
  entries,
  title = 'Live Terminal',
  maxHeight = '500px',
  className = '',
}: StreamingTerminalProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [entries, autoScroll]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    setAutoScroll(scrollHeight - scrollTop - clientHeight < 80);
  };

  const copyLogs = () => {
    const text = entries.map(e =>
      `[${e.timestamp.toLocaleTimeString()}] [${e.agent}] ${e.message}`
    ).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredEntries = filter
    ? entries.filter(e =>
        e.message.toLowerCase().includes(filter.toLowerCase()) ||
        e.agent.toLowerCase().includes(filter.toLowerCase())
      )
    : entries;

  return (
    <div className={`terminal ${className}`}>
      {/* Header */}
      <div className="terminal-header">
        <div className="terminal-dot red" />
        <div className="terminal-dot yellow" />
        <div className="terminal-dot green" />
        <span className="ml-2 text-xs text-slate-500 flex items-center gap-1.5 flex-1">
          <Terminal className="w-3.5 h-3.5" />
          {title}
        </span>
        <span className="text-xs text-slate-600 font-mono">{entries.length} events</span>
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className="p-1 text-slate-500 hover:text-slate-300 transition-colors rounded"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={copyLogs}
            className="p-1 text-slate-500 hover:text-slate-300 transition-colors rounded"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Search */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-white/5"
          >
            <div className="flex items-center gap-2 px-4 py-2">
              <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <input
                value={filter}
                onChange={e => setFilter(e.target.value)}
                placeholder="Filter logs..."
                className="flex-1 bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none"
                autoFocus
              />
              {filter && (
                <button onClick={() => setFilter('')} className="text-slate-500 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Body */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="terminal-body"
        style={{ maxHeight, overflowY: 'auto' }}
      >
        {filteredEntries.length === 0 && entries.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-600">
            <Terminal className="w-6 h-6 mb-2 animate-pulse" />
            <span className="text-xs">Waiting for output...</span>
          </div>
        )}

        <AnimatePresence initial={false}>
          {filteredEntries.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="terminal-line"
            >
              <span className="text-slate-600 text-xs w-[60px] shrink-0 pt-px">
                {entry.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
              </span>
              <span className="terminal-prompt">›</span>
              <span
                className="text-xs font-medium px-1.5 py-0.5 rounded shrink-0"
                style={{
                  background: entry.agentColor ? `${entry.agentColor}15` : 'rgba(56,189,248,0.1)',
                  color: entry.agentColor || '#38bdf8',
                }}
              >
                {entry.agent}
              </span>
              <span className={`terminal-output ${entry.level}`}>{entry.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Scroll to bottom */}
      <AnimatePresence>
        {!autoScroll && entries.length > 0 && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => {
              setAutoScroll(true);
              bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="absolute bottom-4 right-4 p-2 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30 hover:bg-sky-500/30 transition-all"
          >
            <ArrowDown className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
