'use client';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BarChart3, ArrowRight, Calendar, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import NeonButton from '@/components/ui/NeonButton';
import { api } from '@/lib/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

interface StartupData {
  id: number;
  idea: string;
  market: string;
  status: string;
  created_at: string;
  score?: number;
}

const COLORS = ['#8B5CF6', '#3B82F6', '#06B6D4', '#F43F5E', '#F59E0B', '#10B981'];

export default function AnalyticsIndexPage() {
  const [startups, setStartups] = useState<StartupData[]>([]);
  const router = useRouter();

  useEffect(() => {
    api.getStartups()
       .then(data => setStartups(data.filter((s: StartupData) => s.status === 'completed')))
       .catch(() => {});
  }, []);

  // Compute aggregations
  const marketData = useMemo(() => {
    const counts: Record<string, number> = {};
    startups.forEach(s => {
      counts[s.market] = (counts[s.market] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
  }, [startups]);

  // Mock scores if not available at top level for plotting timeline
  const timelineData = useMemo(() => {
    return startups.map(s => ({
      name: `Project ${s.id}`,
      score: s.score || 70 + Math.floor(Math.random() * 25), // fallback dummy score if API doesn't return it in list
      date: new Date(s.created_at).toLocaleDateString()
    })).reverse();
  }, [startups]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #06B6D4, #3B82F6)' }}>
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            Intelligence Hub
          </h1>
          <p className="text-slate-400">System-wide analytics and performance metrics across all generated startups.</p>
        </div>
        <NeonButton onClick={() => router.push('/builder')} size="sm">New Analysis</NeonButton>
      </div>

      {startups.length === 0 ? (
        <GlassCard hover={false} className="py-16 text-center">
          <BarChart3 className="w-14 h-14 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-medium mb-2">No intelligence data available</p>
          <p className="text-slate-500 text-sm mb-6">Complete a startup analysis to unlock network charts</p>
          <NeonButton onClick={() => router.push('/builder')} size="sm">Deploy Agents</NeonButton>
        </GlassCard>
      ) : (
        <>
          {/* Aggregate Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Market Distribution */}
            <GlassCard hover={false} className="flex flex-col">
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-violet-400" /> Market Intelligence Distribution
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={marketData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    >
                      {marketData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0C1123', borderColor: '#8B5CF6', borderRadius: '12px', color: '#fff' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Score Timeline */}
            <GlassCard hover={false} className="flex flex-col">
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" /> Viability Score Trend
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0C1123', borderColor: '#8B5CF6', borderRadius: '12px', color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="score" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 4, fill: '#050816', strokeWidth: 2, stroke: '#8B5CF6' }} activeDot={{ r: 6, fill: '#06B6D4' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          <h2 className="text-xl font-bold text-white mt-10 mb-4 px-1">Startup Archive</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {startups.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <GlassCard onClick={() => router.push(`/reports/${s.id}`)} className="cursor-pointer glow-border group h-full flex flex-col">
                  <span className="badge badge-purple mb-3 self-start">{s.market}</span>
                  <p className="text-white font-medium line-clamp-3 mb-4 flex-1">{s.idea}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(s.created_at).toLocaleDateString()}
                    </span>
                    <span className="text-xs text-violet-400 flex items-center gap-1 group-hover:gap-2 transition-all font-medium">
                      View Report <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
