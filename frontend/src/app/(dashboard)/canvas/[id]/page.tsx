'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Rocket, Target, Users, DollarSign, Brain, Grid3X3, ArrowLeft, Download
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import NeonButton from '@/components/ui/NeonButton';
import ProgressRing from '@/components/ui/ProgressRing';
import { api } from '@/lib/api';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function CanvasDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const startupId = parseInt(id);
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [report, setReport] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeNode, setActiveNode] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getReport(startupId);
        setReport(data);
      } catch { setReport(null); }
      setLoading(false);
    }
    load();
  }, [startupId]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="skeleton h-96 rounded-2xl" />
      </div>
    );
  }

  if (!report || report.status === 'processing') {
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <Grid3X3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Canvas not available</h2>
        <p className="text-slate-400 mb-6">Complete a startup analysis to view the visual strategy map.</p>
        <NeonButton onClick={() => router.push('/home')}>Go Home</NeonButton>
      </div>
    );
  }

  const nodes = [
    { id: 'executive_summary', label: 'Executive Summary', icon: Brain, color: '#38bdf8', position: { x: '50%', y: '10%' } },
    { id: 'market_research', label: 'Market Res', icon: Target, color: '#818cf8', position: { x: '20%', y: '35%' } },
    { id: 'product_plan', label: 'Product', icon: Rocket, color: '#c084fc', position: { x: '80%', y: '35%' } },
    { id: 'tech_architecture', label: 'Architecture', icon: Grid3X3, color: '#10b981', position: { x: '20%', y: '75%' } },
    { id: 'marketing_plan', label: 'Marketing', icon: Users, color: '#f59e0b', position: { x: '80%', y: '75%' } },
    { id: 'finance_plan', label: 'Financials', icon: DollarSign, color: '#ef4444', position: { x: '50%', y: '90%' } },
  ];

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-120px)] flex flex-col relative">
      <div className="flex items-center justify-between mb-4 z-10 relative">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white mb-0.5">Strategy Canvas</h1>
            <p className="text-slate-400 text-sm max-w-lg truncate">{report.idea}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <NeonButton variant="ghost" icon={<Download className="w-4 h-4" />} size="sm">Export PNG</NeonButton>
          <NeonButton onClick={() => router.push(`/reports/${startupId}`)} icon={<FileText className="w-4 h-4" />} size="sm">Full Report</NeonButton>
        </div>
      </div>

      <div className="flex-1 border border-white/5 rounded-2xl bg-[#0f172a]/40 relative overflow-hidden backdrop-blur-sm">
        {/* Connection Lines (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            {nodes.map(n => (
              <linearGradient key={`grad-${n.id}`} id={`grad-${n.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={n.color} stopOpacity="0.4" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
              </linearGradient>
            ))}
          </defs>
          <path d="M 50% 10% L 50% 50%" stroke="url(#grad-executive_summary)" strokeWidth="2" strokeDasharray="6 6" className="animate-pulse" />
          <path d="M 20% 35% L 50% 50%" stroke="url(#grad-market_research)" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M 80% 35% L 50% 50%" stroke="url(#grad-product_plan)" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M 20% 75% L 50% 50%" stroke="url(#grad-tech_architecture)" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M 80% 75% L 50% 50%" stroke="url(#grad-marketing_plan)" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M 50% 90% L 50% 50%" stroke="url(#grad-finance_plan)" strokeWidth="2" strokeDasharray="6 6" />
        </svg>

        {/* Central Hub */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-sky-500/20 bg-[#0f172a]/80 backdrop-blur-md flex flex-col items-center justify-center p-4 shadow-[0_0_50px_rgba(56,189,248,0.1)] z-10">
          <ProgressRing progress={report.score || 0} size={100} strokeWidth={6} />
          <p className="mt-3 text-sm font-semibold text-white">Viability Score</p>
        </div>

        {/* Nodes */}
        {nodes.map(node => (
          <motion.div
            key={node.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer ${activeNode === node.id ? 'z-30' : ''}`}
            style={{ left: node.position.x, top: node.position.y }}
            onClick={() => setActiveNode(activeNode === node.id ? null : node.id)}
          >
            <div
              className={`flex flex-col items-center gap-2 p-3 rounded-2xl border backdrop-blur-md transition-all duration-300 w-32 ${
                activeNode === node.id ? 'bg-[#1e293b]/90 scale-110 shadow-xl' : 'bg-[#0f172a]/60 hover:bg-[#1e293b]/60 hover:scale-105'
              }`}
              style={{
                borderColor: activeNode === node.id ? node.color : `${node.color}40`,
                boxShadow: activeNode === node.id ? `0 0 30px ${node.color}40` : 'none',
              }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${node.color}20` }}>
                <node.icon className="w-6 h-6" style={{ color: node.color }} />
              </div>
              <span className="text-xs font-medium text-center leading-tight">{node.label}</span>
            </div>
          </motion.div>
        ))}

        {/* Slide-out panel */}
        <AnimatePresence>
          {activeNode && (
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 bottom-0 w-96 glass-strong border-l border-white/10 z-40 p-6 overflow-y-auto"
            >
              <button
                onClick={() => setActiveNode(null)}
                className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                aria-label="Close"
              >
                ✕
              </button>
              
              {(() => {
                const node = nodes.find(n => n.id === activeNode);
                return (
                  <>
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${node?.color}20` }}>
                        {node && <node.icon className="w-5 h-5" style={{ color: node?.color }} />}
                      </div>
                      <h3 className="text-lg font-bold text-white">{node?.label}</h3>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {report[activeNode] || 'No detailed analysis found for this section.'}
                    </div>
                  </>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
