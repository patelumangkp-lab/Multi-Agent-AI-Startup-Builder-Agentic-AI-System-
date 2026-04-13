'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Rocket, Bot, Grid3X3, BarChart3, FileText,
  Settings, ChevronLeft, ChevronRight, Zap, LogOut, Activity, MessageSquare
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const navGroups = [
  {
    label: 'Command',
    color: '#8B5CF6', // violet
    items: [
      { href: '/home', icon: LayoutDashboard, label: 'Dashboard', color: '#8B5CF6' },
      { href: '/builder', icon: Rocket, label: 'AI Builder', color: '#F43F5E' },
    ],
  },
  {
    label: 'Intelligence',
    color: '#06B6D4', // cyan
    items: [
      { href: '/agents', icon: Bot, label: 'Agents', badge: 'LIVE', color: '#3B82F6' },
      { href: '/canvas', icon: Grid3X3, label: 'Canvas', color: '#EC4899' },
      { href: '/chat', icon: MessageSquare, label: 'Chat', badge: 'NEW', color: '#10B981' },
      { href: '/analytics', icon: BarChart3, label: 'Analytics', color: '#06B6D4' },
      { href: '/reports', icon: FileText, label: 'Reports', color: '#F59E0B' },
    ],
  },
  {
    label: 'System',
    color: '#10B981', // emerald
    items: [
      { href: '/settings', icon: Settings, label: 'Settings', color: '#64748B' },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const logout = useAuthStore((s) => s.logout);
  const [runningCount, setRunningCount] = useState(0);

  useEffect(() => {
    async function checkRunning() {
      try {
        const res = await fetch('http://localhost:8000/api/startups');
        if (res.ok) {
          const data = await res.json();
          setRunningCount(data.filter((s: { status: string }) => s.status === 'processing').length);
        }
      } catch { /* backend might not be running */ }
    }
    checkRunning();
    const id = setInterval(checkRunning, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 h-screen glass-strong z-40 flex flex-col"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/5">
        <motion.div
          className="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 animate-breathe"
          whileHover={{ scale: 1.1, filter: 'drop-shadow(0 0 15px rgba(0, 255, 255, 0.6))' }}
          whileTap={{ scale: 0.95 }}
        >
          <img src="/images/hanulux-ai-logo.png" alt="HANULUX AI" className="w-full h-full object-contain mix-blend-screen" />
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <span className="text-lg font-bold" style={{ background: 'linear-gradient(to right, #8A2BE2, #00FFFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>HANULUX AI</span>
              <span className="block text-[10px] text-[#00FFFF] opacity-80 font-mono -mt-0.5">v3.0 COMMAND CENTER</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-3 space-y-1 overflow-y-auto">
        {navGroups.map((group, gi) => (
          <div key={group.label}>
            {/* Section label */}
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-semibold uppercase tracking-wider px-3 pt-4 pb-2"
                  style={{ color: `${group.color}90` }}
                >
                  {group.label}
                </motion.p>
              )}
            </AnimatePresence>
            {collapsed && gi > 0 && (
              <div className="divider mx-3 my-2" />
            )}

            {group.items.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const badgeValue = item.label === 'Agents' && runningCount > 0 ? runningCount : item.badge;

              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    whileHover={{ x: 3 }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                    style={isActive ? { background: `${item.color}15` } : undefined}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-7 rounded-r-full"
                        style={{
                          background: item.color,
                          boxShadow: `0 0 12px ${item.color}80`,
                        }}
                        transition={{ duration: 0.3 }}
                      />
                    )}
                    <item.icon className={`w-5 h-5 shrink-0 transition-colors ${
                      isActive ? '' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                    style={isActive ? { color: item.color, filter: `drop-shadow(0 0 6px ${item.color}80)` } : undefined}
                    />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-sm font-medium whitespace-nowrap flex-1"
                          style={isActive ? { color: item.color } : undefined}
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {badgeValue && !collapsed && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        typeof badgeValue === 'number'
                          ? 'bg-cyan-500/20 text-cyan-400 animate-pulse'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {typeof badgeValue === 'number' ? (
                          <span className="flex items-center gap-1">
                            <Activity className="w-3 h-3" />{badgeValue}
                          </span>
                        ) : badgeValue}
                      </span>
                    )}
                    {badgeValue && collapsed && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-violet-400 rounded-full animate-pulse" />
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/5 p-3 space-y-1">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all w-full"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm font-medium"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full py-2 rounded-xl text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>
    </motion.aside>
  );
}
