'use client';
import { useEffect, useState, use } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, PieChart, Users, DollarSign, Target, AlertTriangle } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart as RPieChart, Pie, Cell,
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import GlassCard from '@/components/ui/GlassCard';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import { api } from '@/lib/api';

const COLORS = ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string; color?: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card !p-3 !rounded-lg text-xs !bg-[#0f172a]/95 border border-white/10">
      <p className="text-slate-300 mb-1 font-medium">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AnalyticsPage({ params }: PageProps) {
  const { id } = use(params);
  const startupId = parseInt(id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const analytics = await api.getAnalytics(startupId);
        setData(analytics);
      } catch {
        setData({
          overall_score: 72,
          score_breakdown: { 'Market Opportunity': 78, 'Product Viability': 72, 'Technical Feasibility': 75, 'Business Model': 68, 'Team Readiness': 65 },
          revenue_projection: { labels: ['Month 1', 'Month 3', 'Month 6', 'Month 9', 'Month 12', 'Year 2', 'Year 3'], values: [0, 5000, 25000, 75000, 150000, 500000, 1200000] },
          customer_growth: { labels: ['Month 1', 'Month 3', 'Month 6', 'Month 9', 'Month 12'], values: [10, 100, 500, 2000, 5000] },
          budget_allocation: { labels: ['Product Dev', 'Marketing', 'Operations', 'Hiring', 'Reserve'], values: [40, 25, 15, 10, 10] },
          market_segments: { labels: ['Primary', 'Secondary', 'Tertiary'], values: [55, 30, 15] },
        });
      }
      setLoading(false);
    }
    load();
  }, [startupId]);

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-72 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const revenueData = data.revenue_projection?.labels?.map((l: string, i: number) => ({ name: l, revenue: data.revenue_projection.values[i] })) || [];
  const customerData = data.customer_growth?.labels?.map((l: string, i: number) => ({ name: l, customers: data.customer_growth.values[i] })) || [];
  const budgetData = data.budget_allocation?.labels?.map((l: string, i: number) => ({ name: l, value: data.budget_allocation.values[i] })) || [];
  const marketData = data.market_segments?.labels?.map((l: string, i: number) => ({ name: l, value: data.market_segments.values[i] })) || [];
  const radarData = Object.entries(data.score_breakdown || {}).map(([key, val]) => ({ subject: key, score: val as number, benchmark: 70 }));

  const kpis = [
    { label: 'Viability Score', value: data.overall_score, suffix: '/100', color: '#3B82F6', icon: Target },
    { label: 'Year 3 Revenue', value: 1200, suffix: 'K', prefix: '$', color: '#10B981', icon: DollarSign },
    { label: '12-mo Customers', value: 5000, color: '#8B5CF6', icon: Users },
    { label: 'Risk Level', value: data.overall_score > 70 ? 'Low' : 'Medium', isText: true, color: data.overall_score > 70 ? '#10B981' : '#F59E0B', icon: AlertTriangle },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          Analytics
          <span className="text-lg font-normal text-slate-500 font-mono">#{startupId}</span>
        </h1>
        <p className="text-slate-400 mt-1">Data-driven insights and projections for your startup</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <GlassCard hover={false} className="!p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${kpi.color}12` }}>
                  <kpi.icon className="w-5 h-5" style={{ color: kpi.color }} />
                </div>
              </div>
              <p className="text-3xl font-bold text-white">
                {kpi.isText ? kpi.value : (
                  <>{kpi.prefix}<AnimatedCounter value={kpi.value as number} />{kpi.suffix}</>
                )}
              </p>
              <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">{kpi.label}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue */}
        <GlassCard hover={false}>
          <h3 className="text-white font-medium mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-400" /> Revenue Projection
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" stroke="#334155" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis stroke="#334155" tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fill="url(#revGrad)" strokeWidth={2} dot={{ fill: '#3B82F6', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: '#3B82F6', stroke: '#1E293B', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Customer Growth */}
        <GlassCard hover={false}>
          <h3 className="text-white font-medium mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" /> Customer Growth
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={customerData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" stroke="#334155" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis stroke="#334155" tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="customers" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#8B5CF6', stroke: '#1E293B', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Budget Allocation */}
        <GlassCard hover={false}>
          <h3 className="text-white font-medium mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-cyan-400" /> Budget Allocation
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <RPieChart>
              <Pie data={budgetData} cx="50%" cy="50%" outerRadius={95} innerRadius={55} dataKey="value" paddingAngle={3} strokeWidth={0}>
                {budgetData.map((_: unknown, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={(value) => <span className="text-xs text-slate-300">{value}</span>} />
            </RPieChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Score Radar */}
        <GlassCard hover={false}>
          <h3 className="text-white font-medium mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-yellow-400" /> Score Breakdown vs Benchmark
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1E293B" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <Radar name="Benchmark" dataKey="benchmark" stroke="#475569" fill="#475569" fillOpacity={0.1} strokeWidth={1} strokeDasharray="4 4" />
              <Radar name="Score" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.15} strokeWidth={2} />
              <Legend formatter={(value) => <span className="text-xs text-slate-300">{value}</span>} />
            </RadarChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Market Segments */}
        <GlassCard hover={false} className="lg:col-span-2">
          <h3 className="text-white font-medium mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" /> Market Segments (TAM/SAM/SOM)
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={marketData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis type="number" stroke="#334155" tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" stroke="#334155" tick={{ fontSize: 11, fill: '#64748B' }} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                {marketData.map((_: unknown, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>
    </motion.div>
  );
}
