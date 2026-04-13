'use client';
import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Sparkles, Brain, Target, Lightbulb, TrendingUp } from 'lucide-react';
import ChatBubble from '@/components/chat/ChatBubble';
import ChatInput from '@/components/chat/ChatInput';
import ChatHeader from '@/components/chat/ChatHeader';
import { useChatStore, ChatMessage } from '@/store/chatStore';
import { api, getChatWsUrl } from '@/lib/api';

const WELCOME_CARDS = [
  { icon: Brain, label: 'Brainstorm', desc: 'Generate & refine startup ideas', color: '#8B5CF6', prompt: 'Help me brainstorm innovative startup ideas in the AI/ML space' },
  { icon: Target, label: 'Analyze', desc: 'Market & competitor insights', color: '#3B82F6', prompt: 'Analyze the current market trends for B2B SaaS startups' },
  { icon: TrendingUp, label: 'Strategy', desc: 'Growth & revenue models', color: '#06B6D4', prompt: 'What are the best revenue models for an early-stage startup?' },
  { icon: Lightbulb, label: 'Advice', desc: 'Expert guidance on demand', color: '#F59E0B', prompt: 'What mistakes should first-time founders avoid?' },
];

export default function ChatPage() {
  const { messages, isLoading, isConnected, addMessage, updateStreamingMessage, finalizeStreamingMessage, setLoading, setConnected, clearMessages, setMessages } = useChatStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<NodeJS.Timeout>(undefined);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Auto-scroll to bottom
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  // Load chat history on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const history = await api.chatHistory();
        const mapped: ChatMessage[] = history.map((m) => ({
          id: m.id,
          role: m.role as 'user' | 'assistant',
          content: m.content,
          timestamp: m.created_at,
        }));
        setMessages(mapped);
      } catch {
        // Backend may be offline
      }
      setHistoryLoaded(true);
    }
    loadHistory();
  }, [setMessages]);

  // WebSocket connection
  const connectWs = useCallback(() => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('aios_token') : null;
      if (!token) return;

      const ws = new WebSocket(getChatWsUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        // Send auth token
        ws.send(JSON.stringify({ token }));

        // Ping every 20s
        const ping = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send('ping');
        }, 20000);
        ws.addEventListener('close', () => clearInterval(ping));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'connected':
              setConnected(true);
              break;

            case 'pong':
              break;

            case 'user_message':
              // Already added locally, skip
              break;

            case 'stream_start':
              // Add empty streaming message
              addMessage({
                id: `streaming-${Date.now()}`,
                role: 'assistant',
                content: '',
                timestamp: new Date().toISOString(),
                isStreaming: true,
              });
              break;

            case 'stream_chunk':
              updateStreamingMessage(data.content);
              break;

            case 'stream_end':
              finalizeStreamingMessage(data.id, data.content, data.created_at);
              break;

            case 'error':
              setLoading(false);
              break;
          }
        } catch { /* ignore parse errors */ }
      };

      ws.onclose = () => {
        setConnected(false);
        // Auto-reconnect in 3s
        reconnectRef.current = setTimeout(connectWs, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch { /* connection failed */ }
  }, [setConnected, addMessage, updateStreamingMessage, finalizeStreamingMessage, setLoading]);

  useEffect(() => {
    connectWs();
    return () => {
      clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  }, [connectWs]);

  // Send handlers
  const sendMessage = (text: string) => {
    // Add user message locally immediately
    addMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    });
    setLoading(true);

    // Send via WebSocket if connected, otherwise fall back to REST
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ message: text }));
    } else {
      // REST fallback
      api.chatSend(text).then((res) => {
        addMessage({
          id: res.id,
          role: 'assistant',
          content: res.content,
          timestamp: res.created_at,
        });
        setLoading(false);
      }).catch(() => {
        addMessage({
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: 'Sorry, I could not connect. Please check your backend server.',
          timestamp: new Date().toISOString(),
        });
        setLoading(false);
      });
    }
  };

  const handleClear = async () => {
    try {
      await api.chatClear();
    } catch { /* ignore */ }
    clearMessages();
  };

  const showWelcome = historyLoaded && messages.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto h-[calc(100vh-7rem)] flex flex-col"
    >
      {/* Glass container */}
      <div className="flex-1 flex flex-col glass-card overflow-hidden !rounded-2xl">
        {/* Header */}
        <ChatHeader
          connected={isConnected}
          isTyping={isLoading}
          onClear={handleClear}
          messageCount={messages.length}
        />

        {/* Messages area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 chat-scroll">
          <AnimatePresence mode="popLayout">
            {showWelcome && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center justify-center h-full min-h-[400px] text-center"
              >
                {/* AI Avatar */}
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-violet-500/10 flex items-center justify-center border border-white/[0.06] animate-breathe">
                    <MessageSquare className="w-9 h-9 text-cyan-400" />
                  </div>
                  <div className="absolute -inset-4 rounded-3xl border border-violet-500/10 animate-pulse-glow" />
                </div>

                <h2 className="text-2xl font-bold text-white mb-2">
                  <span className="gradient-text">How can I help you today?</span>
                </h2>
                <p className="text-sm text-slate-500 mb-8 max-w-md">
                  I&apos;m your AI strategy advisor. Ask me anything about startup ideas, market analysis, 
                  business models, tech stacks, or competitive strategy.
                </p>

                {/* Quick-start cards */}
                <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                  {WELCOME_CARDS.map((card) => (
                    <motion.button
                      key={card.label}
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => sendMessage(card.prompt)}
                      className="glass-card !p-4 text-left group cursor-pointer transition-all hover:border-white/10"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center mb-2"
                        style={{ background: `${card.color}12` }}
                      >
                        <card.icon className="w-4 h-4" style={{ color: card.color }} />
                      </div>
                      <p className="text-sm font-medium text-white">{card.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{card.desc}</p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat messages */}
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}

          {/* Loading indicator when waiting for REST response (no streaming) */}
          {isLoading && !messages.some(m => m.isStreaming) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500/15 to-violet-500/15 flex items-center justify-center shrink-0 mt-1 animate-breathe">
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="chat-bubble-ai px-4 py-3 rounded-2xl">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-2 h-2 bg-violet-400/60 rounded-full"
                      style={{ animation: 'typing-dot 1.4s infinite', animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Input */}
        <ChatInput onSend={sendMessage} disabled={isLoading} />
      </div>
    </motion.div>
  );
}
