'use client';
import { useState, useCallback, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Mic, Bell, User, Command, X, ChevronRight, Wifi, WifiOff } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import VoiceWave from '@/components/ui/VoiceWave';
import LiveClock from '@/components/ui/LiveClock';
import { useVoice } from '@/hooks/useVoice';

const breadcrumbLabels: Record<string, string> = {
  home: 'Dashboard',
  builder: 'AI Builder',
  agents: 'Agents',
  analytics: 'Analytics',
  reports: 'Reports',
  canvas: 'Canvas',
  settings: 'Settings',
};

export default function TopNav() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandText, setCommandText] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();
  const pathname = usePathname();

  // Backend health check
  useEffect(() => {
    async function check() {
      try {
        const res = await fetch('http://localhost:8000/api/health', { signal: AbortSignal.timeout(3000) });
        setBackendOnline(res.ok);
      } catch { setBackendOnline(false); }
    }
    check();
    const id = setInterval(check, 15000);
    return () => clearInterval(id);
  }, []);

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleVoiceResult = useCallback((text: string) => {
    setCommandText(text);
    setCommandOpen(true);
  }, []);

  const { isListening, startListening, stopListening, isSupported } = useVoice({ onResult: handleVoiceResult });

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (commandText.trim()) {
      router.push(`/builder?idea=${encodeURIComponent(commandText)}`);
      setCommandOpen(false);
      setCommandText('');
    }
  };

  // Build breadcrumbs
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = segments.map((seg, i) => ({
    label: breadcrumbLabels[seg] || (seg.match(/^\d+$/) ? `#${seg}` : seg),
    href: '/' + segments.slice(0, i + 1).join('/'),
    isLast: i === segments.length - 1,
  }));

  const notifications = [
    { id: '1', message: 'AI Builder ready for new missions', time: '2m ago', unread: true },
    { id: '2', message: 'System update: v3.0 deployed', time: '1h ago', unread: false },
  ];

  return (
    <>
      <header className="h-16 glass-strong border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-30">
        {/* Left: Breadcrumbs + Command trigger */}
        <div className="flex items-center gap-4">
          {/* Breadcrumbs */}
          <nav className="hidden md:flex items-center gap-1 text-sm">
            {breadcrumbs.map((crumb, i) => (
              <div key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="w-3 h-3 text-slate-600" />}
                <span className={crumb.isLast ? 'text-violet-400 font-medium' : 'text-slate-500 hover:text-slate-300 cursor-pointer'}
                  onClick={() => !crumb.isLast && router.push(crumb.href)}
                >
                  {crumb.label}
                </span>
              </div>
            ))}
          </nav>

          {/* Command Bar Trigger */}
          <button
            onClick={() => setCommandOpen(true)}
            className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-slate-500 hover:border-violet-500/25 hover:text-slate-400 transition-all min-w-[260px] group"
          >
            <Search className="w-4 h-4" />
            <span className="text-sm">Ask AI anything...</span>
            <kbd className="ml-auto text-[10px] bg-white/5 px-1.5 py-0.5 rounded font-mono border border-white/10">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <LiveClock className="hidden lg:flex" />

          {/* Connection Status */}
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs ${
            backendOnline ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {backendOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{backendOnline ? 'Online' : 'Offline'}</span>
          </div>

          {/* Voice */}
          {isSupported && (
            <button
              onClick={isListening ? stopListening : startListening}
              className={`relative p-2 rounded-xl transition-all ${
                isListening
                  ? 'bg-violet-500/20 text-violet-400 animate-pulse-glow'
                  : 'text-slate-400 hover:text-violet-400 hover:bg-white/5'
              }`}
            >
              <Mic className="w-4 h-4" />
              {isListening && <VoiceWave active className="absolute -bottom-3 left-1/2 -translate-x-1/2" barCount={3} />}
            </button>
          )}

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
              className="relative p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
            >
              <Bell className="w-4 h-4" />
              {notifications.some(n => n.unread) && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
              )}
            </button>
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 top-12 w-72 glass-card p-0 z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-white/5">
                    <p className="text-sm font-medium text-white">Notifications</p>
                  </div>
                  {notifications.map(n => (
                    <div key={n.id} className={`px-4 py-3 border-b border-white/5 ${n.unread ? 'bg-violet-500/5' : ''}`}>
                      <p className="text-sm text-slate-300">{n.message}</p>
                      <p className="text-xs text-slate-500 mt-1">{n.time}</p>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/5 transition-all"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #8B5CF6, #F43F5E, #F59E0B)' }}
              >
                <User className="w-4 h-4 text-white" />
              </div>
            </button>
            <AnimatePresence>
              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 top-12 w-56 glass-card p-2 z-50"
                >
                  <div className="px-3 py-2 border-b border-white/5 mb-1">
                    <p className="text-sm font-medium text-white">{user?.name}</p>
                    <p className="text-xs text-slate-400">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => { router.push('/settings'); setShowProfile(false); }}
                    className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-violet-500/10 rounded-lg transition-all"
                  >
                    Settings
                  </button>
                  <button
                    onClick={logout}
                    className="w-full text-left px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                  >
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Command Palette */}
      <AnimatePresence>
        {commandOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center pt-[18vh]"
            onClick={() => setCommandOpen(false)}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl glass-card p-0 overflow-hidden"
              style={{ border: '1px solid rgba(139, 92, 246, 0.2)' }}
            >
              <form onSubmit={handleCommand} className="flex items-center gap-3 p-4 border-b border-white/5">
                <Search className="w-5 h-5 text-violet-400 shrink-0" />
                <input
                  autoFocus
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  placeholder='Try: "Build an AI healthcare startup" or "Analyze fintech market"'
                  className="flex-1 bg-transparent text-white placeholder:text-slate-500 outline-none text-base"
                />
                <button type="button" onClick={() => setCommandOpen(false)} className="text-slate-500 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </form>
              <div className="p-3 space-y-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider px-3 py-1">Quick Actions</p>
                {[
                  { label: 'Create new startup analysis', action: () => router.push('/builder'), color: '#F43F5E' },
                  { label: 'View active agents', action: () => router.push('/agents'), color: '#3B82F6' },
                  { label: 'Open analytics dashboard', action: () => router.push('/analytics'), color: '#06B6D4' },
                  { label: 'Browse reports', action: () => router.push('/reports'), color: '#F59E0B' },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => { item.action(); setCommandOpen(false); }}
                    className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-white/5 rounded-lg transition-all flex items-center gap-2 group"
                  >
                    <Command className="w-4 h-4 transition-colors" style={{ color: `${item.color}80` }} />
                    <span className="group-hover:text-white transition-colors">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
