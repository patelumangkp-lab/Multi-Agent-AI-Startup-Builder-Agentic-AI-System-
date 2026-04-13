'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Trash2, Wifi, WifiOff, X, Check } from 'lucide-react';

interface ChatHeaderProps {
  connected: boolean;
  isTyping: boolean;
  onClear: () => void;
  messageCount: number;
}

export default function ChatHeader({ connected, isTyping, onClear, messageCount }: ChatHeaderProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClear = () => {
    if (confirmClear) {
      onClear();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  return (
    <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.04] bg-[#050816]/60 backdrop-blur-xl">
      {/* Left — Identity */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/15 to-violet-500/15 flex items-center justify-center animate-breathe">
            <Bot className="w-5 h-5 text-cyan-400" />
          </div>
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#050816] ${
              connected ? 'bg-emerald-400' : 'bg-slate-600'
            }`}
          />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            HANULUX AI
            <span className="text-[10px] font-mono text-cyan-400/60 font-normal">v3.0</span>
          </h2>
          <div className="flex items-center gap-2">
            <AnimatePresence mode="wait">
              {isTyping ? (
                <motion.span
                  key="typing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[11px] text-cyan-400 flex items-center gap-1"
                >
                  <span className="flex gap-0.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1 h-1 bg-cyan-400 rounded-full"
                        style={{ animation: 'typing-dot 1.4s infinite', animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </span>
                  typing...
                </motion.span>
              ) : (
                <motion.span
                  key="status"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[11px] text-slate-500"
                >
                  AI Strategy Advisor
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Right — Actions */}
      <div className="flex items-center gap-3">
        {/* Connection status */}
        <div className={`flex items-center gap-1.5 text-[11px] ${connected ? 'text-emerald-400/70' : 'text-slate-600'}`}>
          {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          <span className="hidden sm:inline">{connected ? 'Connected' : 'Offline'}</span>
        </div>

        {/* Clear chat */}
        {messageCount > 0 && (
          <button
            onClick={handleClear}
            className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg transition-all duration-200 ${
              confirmClear
                ? 'bg-rose-500/15 border border-rose-500/30 text-rose-400'
                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
            }`}
          >
            {confirmClear ? (
              <>
                <Check className="w-3 h-3" /> Confirm
              </>
            ) : (
              <>
                <Trash2 className="w-3 h-3" /> Clear
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
