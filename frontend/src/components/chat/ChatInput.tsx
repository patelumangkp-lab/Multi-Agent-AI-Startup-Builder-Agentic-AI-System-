'use client';
import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

const SUGGESTIONS = [
  'Analyze my market',
  'Revenue model ideas',
  'Tech stack advice',
  'Competitor analysis',
  'Scale strategy',
  'Pitch deck tips',
];

export default function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
    }
  }, [text]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    setShowSuggestions(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (s: string) => {
    onSend(s);
    setShowSuggestions(false);
  };

  return (
    <div className="border-t border-white/[0.04] bg-[#050816]/80 backdrop-blur-xl">
      {/* Suggestion chips */}
      <AnimatePresence>
        {showSuggestions && !disabled && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pt-3 pb-1 overflow-hidden"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3 h-3 text-violet-400" />
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Quick prompts</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSuggestion(s)}
                  className="text-xs px-3 py-1.5 rounded-full bg-violet-500/8 border border-violet-500/15 text-violet-400 hover:bg-violet-500/15 hover:border-violet-500/30 transition-all duration-200 hover:scale-[1.03]"
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input area */}
      <div className="flex items-end gap-3 p-4">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? 'HANULUX AI is thinking...' : 'Ask HANULUX AI anything...'}
            disabled={disabled}
            rows={1}
            className="chat-input w-full resize-none"
            maxLength={4000}
          />
          {text.length > 3000 && (
            <span className="absolute right-3 bottom-2 text-[10px] text-slate-600 font-mono">
              {text.length}/4000
            </span>
          )}
        </div>

        <motion.button
          whileHover={!disabled && text.trim() ? { scale: 1.05 } : undefined}
          whileTap={!disabled && text.trim() ? { scale: 0.95 } : undefined}
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${
            text.trim() && !disabled
              ? 'bg-gradient-to-br from-violet-500/30 to-cyan-500/20 border border-violet-500/40 text-violet-400 shadow-lg shadow-violet-500/10 hover:shadow-violet-500/20'
              : 'bg-white/[0.03] border border-white/[0.06] text-slate-600'
          }`}
        >
          {disabled ? (
            <div className="flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1 h-1 bg-violet-400 rounded-full"
                  style={{ animation: 'typing-dot 1.4s infinite', animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
          ) : (
            <Send className="w-4 h-4" />
          )}
        </motion.button>
      </div>
    </div>
  );
}
