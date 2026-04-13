'use client';
import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { ChatMessage } from '@/store/chatStore';

interface ChatBubbleProps {
  message: ChatMessage;
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  const formatTime = (ts: string) => {
    try {
      const d = new Date(ts);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  // Simple markdown-like rendering for AI responses
  const renderContent = (text: string) => {
    if (isUser) return <span>{text}</span>;

    // Process bold, bullet points, numbered lists
    const lines = text.split('\n');
    return (
      <div className="space-y-1">
        {lines.map((line, i) => {
          let processed = line;

          // Bold: **text**
          processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');

          // Bullet points
          if (processed.startsWith('• ') || processed.startsWith('- ')) {
            const content = processed.slice(2);
            return (
              <div key={i} className="flex items-start gap-2 pl-2">
                <span className="text-violet-400 mt-0.5 shrink-0">•</span>
                <span dangerouslySetInnerHTML={{ __html: content }} />
              </div>
            );
          }

          // Numbered lists
          const numMatch = processed.match(/^(\d+)\.\s/);
          if (numMatch) {
            const content = processed.slice(numMatch[0].length);
            return (
              <div key={i} className="flex items-start gap-2 pl-2">
                <span className="text-cyan-400 font-mono text-xs mt-0.5 shrink-0">{numMatch[1]}.</span>
                <span dangerouslySetInnerHTML={{ __html: content }} />
              </div>
            );
          }

          // Empty lines
          if (!processed.trim()) return <div key={i} className="h-2" />;

          return (
            <p key={i} dangerouslySetInnerHTML={{ __html: processed }} />
          );
        })}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1 ${
          isUser
            ? 'bg-violet-500/15'
            : 'bg-gradient-to-br from-cyan-500/15 to-violet-500/15 animate-breathe'
        }`}
      >
        {isUser ? (
          <User className="w-4 h-4 text-violet-400" />
        ) : (
          <Bot className="w-4 h-4 text-cyan-400" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'chat-bubble-user text-white'
            : 'chat-bubble-ai text-slate-300'
        }`}
      >
        {renderContent(message.content)}

        {/* Streaming cursor */}
        {message.isStreaming && (
          <span className="inline-block w-1.5 h-4 bg-cyan-400 rounded-sm ml-0.5 animate-pulse" />
        )}

        {/* Timestamp */}
        {!message.isStreaming && message.timestamp && (
          <p className={`text-[10px] mt-2 ${isUser ? 'text-violet-300/50 text-right' : 'text-slate-600'}`}>
            {formatTime(message.timestamp)}
          </p>
        )}
      </div>
    </motion.div>
  );
}
