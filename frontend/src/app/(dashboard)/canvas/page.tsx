'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Grid3X3, ArrowRight, Calendar } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import NeonButton from '@/components/ui/NeonButton';
import { api } from '@/lib/api';

export default function CanvasIndexPage() {
  const [startups, setStartups] = useState<Array<{ id: number; idea: string; market: string; status: string; created_at: string }>>([]);
  const router = useRouter();

  useEffect(() => {
    api.getStartups().then(data => setStartups(data.filter((s: { status: string }) => s.status === 'completed'))).catch(() => {});
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F43F5E, #8B5CF6)' }}>
              <Grid3X3 className="w-5 h-5 text-white" />
            </div>
            Startup Canvas
          </h1>
          <p className="text-slate-400">Visual strategy maps for your startups</p>
        </div>
        <NeonButton onClick={() => router.push('/builder')} size="sm">New Analysis</NeonButton>
      </div>

      {startups.length === 0 ? (
        <GlassCard hover={false}>
          <div className="text-center py-16">
            <Grid3X3 className="w-14 h-14 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-medium mb-2">No canvases available</p>
            <p className="text-slate-500 text-sm mb-6">Complete a startup analysis to view the strategy canvas</p>
            <NeonButton onClick={() => router.push('/builder')} size="sm">Create Startup</NeonButton>
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {startups.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <GlassCard onClick={() => router.push(`/canvas/${s.id}`)} className="cursor-pointer glow-border group relative overflow-hidden">
                {/* Rose → Violet gradient top bar */}
                <div className="absolute top-0 left-0 right-0 h-[2px]" style={{
                  background: 'linear-gradient(90deg, #F43F5E, #8B5CF6, #3B82F6)'
                }} />
                <span className="badge badge-rose mb-3">{s.market}</span>
                <p className="text-white font-medium line-clamp-2 mb-3 min-h-[40px]">{s.idea}</p>
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(s.created_at).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-rose-400 flex items-center gap-1 group-hover:gap-2 transition-all">
                    View Canvas <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
