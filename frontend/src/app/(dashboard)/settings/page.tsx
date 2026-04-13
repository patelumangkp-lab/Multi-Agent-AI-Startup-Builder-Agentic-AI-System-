'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings, User, Globe, Bell, Database, Info,
  Save, Check, Zap, Palette, Shield
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import NeonButton from '@/components/ui/NeonButton';
import { useAuthStore } from '@/store/authStore';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'api', label: 'API Config', icon: Globe },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'data', label: 'Data', icon: Database },
  { id: 'about', label: 'About', icon: Info },
];

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState('profile');
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [apiUrl, setApiUrl] = useState('http://localhost:8000');
  const [notifications, setNotifications] = useState({
    agentComplete: true,
    reportReady: true,
    systemUpdates: false,
    weeklyDigest: false,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #64748B, #475569)' }}>
            <Settings className="w-5 h-5 text-white" />
          </div>
          Settings
        </h1>
        <p className="text-slate-400">Configure your AI Startup OS experience</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-violet-500/10 text-violet-400 border border-violet-500/15'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03] border border-transparent'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <GlassCard hover={false}>
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-violet-400" /> Profile Settings
              </h2>
              <div className="space-y-5">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/5">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white" style={{ background: 'linear-gradient(135deg, #8B5CF6, #F43F5E)' }}>
                    {name ? name[0].toUpperCase() : 'U'}
                  </div>
                  <div>
                    <p className="text-white font-medium">{name || 'User'}</p>
                    <p className="text-sm text-slate-400">{email}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Display Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} className="input-dark" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Email Address</label>
                  <input value={email} onChange={e => setEmail(e.target.value)} className="input-dark" />
                </div>
                <NeonButton onClick={handleSave} icon={saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}>
                  {saved ? 'Saved!' : 'Save Changes'}
                </NeonButton>
              </div>
            </GlassCard>
          )}

          {activeTab === 'api' && (
            <GlassCard hover={false}>
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" /> API Configuration
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Backend URL</label>
                  <input value={apiUrl} onChange={e => setApiUrl(e.target.value)} className="input-dark font-mono text-sm" />
                  <p className="text-xs text-slate-600 mt-1.5">The URL where your FastAPI backend is running</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <h4 className="text-sm font-medium text-emerald-400 mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4" /> LLM Providers
                  </h4>
                  <div className="space-y-2">
                    {['Groq (Primary)', 'Gemini (Planning)', 'OpenRouter (Fallback)', 'Together AI (Backup)'].map(p => (
                      <div key={p} className="flex items-center justify-between py-1">
                        <span className="text-sm text-slate-400">{p}</span>
                        <span className="text-xs text-emerald-400 font-mono">Configured</span>
                      </div>
                    ))}
                  </div>
                </div>
                <NeonButton onClick={handleSave} icon={saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}>
                  {saved ? 'Saved!' : 'Save Settings'}
                </NeonButton>
              </div>
            </GlassCard>
          )}

          {activeTab === 'notifications' && (
            <GlassCard hover={false}>
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" /> Notification Preferences
              </h2>
              <div className="space-y-4">
                {[
                  { key: 'agentComplete', label: 'Agent Execution Complete', desc: 'Get notified when an analysis finishes' },
                  { key: 'reportReady', label: 'Report Ready', desc: 'Notification when your report is generated' },
                  { key: 'systemUpdates', label: 'System Updates', desc: 'Receive updates about new features' },
                  { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'Summary of your startup analyses' },
                ].map(n => (
                  <div key={n.key} className="flex items-center justify-between py-3 border-b border-white/[0.03] last:border-0">
                    <div>
                      <p className="text-sm text-white font-medium">{n.label}</p>
                      <p className="text-xs text-slate-500">{n.desc}</p>
                    </div>
                    <button
                      onClick={() => setNotifications(prev => ({ ...prev, [n.key]: !prev[n.key as keyof typeof prev] }))}
                      className={`relative w-11 h-6 rounded-full transition-all ${
                        notifications[n.key as keyof typeof notifications] ? 'bg-violet-500' : 'bg-slate-700'
                      }`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                        notifications[n.key as keyof typeof notifications] ? 'left-6' : 'left-1'
                      }`} />
                    </button>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {activeTab === 'data' && (
            <GlassCard hover={false}>
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400" /> Data Management
              </h2>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white font-medium">Export All Data</p>
                    <p className="text-xs text-slate-500">Download all your startup data as JSON</p>
                  </div>
                  <NeonButton onClick={() => {}} size="sm" variant="ghost">Export</NeonButton>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white font-medium">Clear Cache</p>
                    <p className="text-xs text-slate-500">Remove locally stored cache data</p>
                  </div>
                  <NeonButton onClick={() => { localStorage.clear(); }} size="sm" variant="ghost">Clear</NeonButton>
                </div>
                <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/15 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-rose-400 font-medium">Delete Account</p>
                    <p className="text-xs text-slate-500">Permanently delete your account and all data</p>
                  </div>
                  <button className="text-xs text-rose-400 hover:text-rose-300 font-medium px-3 py-1.5 rounded-lg border border-rose-500/20 hover:bg-rose-500/10 transition-all">
                    Delete
                  </button>
                </div>
              </div>
            </GlassCard>
          )}

          {activeTab === 'about' && (
            <GlassCard hover={false}>
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-400" /> About AI Startup OS
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center animate-breathe" style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6, #06B6D4)' }}>
                    <Zap className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-bold gradient-text">AI Startup OS</p>
                    <p className="text-sm text-slate-400">Command Center v3.0</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Frontend', value: 'Next.js 16 + React 19 + Tailwind CSS 4' },
                    { label: 'Backend', value: 'Python + FastAPI + LangGraph' },
                    { label: 'LLM Providers', value: 'Groq, Gemini, OpenRouter, Together AI' },
                    { label: 'Database', value: 'PostgreSQL / SQLite' },
                    { label: 'Animations', value: 'Framer Motion + CSS Animations' },
                    { label: 'Charts', value: 'Recharts' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
                      <span className="text-sm text-slate-400">{item.label}</span>
                      <span className="text-sm text-white font-mono">{item.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-4 rounded-xl bg-violet-500/5 border border-violet-500/15">
                  <div className="flex items-center gap-2 text-sm text-violet-400">
                    <Palette className="w-4 h-4" />
                    <span className="font-medium">Multi-Agent Architecture</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    5 specialized AI agents work collaboratively: Manager, Planner, Executor, Critic, and Report Generator.
                    Skills run in parallel for market research, product planning, tech architecture, marketing strategy, and financial projections.
                  </p>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </motion.div>
  );
}
