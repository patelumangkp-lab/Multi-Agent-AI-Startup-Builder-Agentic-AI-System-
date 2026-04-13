'use client';
import { useEffect, useState, use, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, BarChart3, Printer, Grid3X3,
  TrendingUp, Cpu, DollarSign, Target, Megaphone, Award, ArrowRight,
  Download, FileDown, ChevronDown, MapPin
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import NeonButton from '@/components/ui/NeonButton';
import ProgressRing from '@/components/ui/ProgressRing';
import { api } from '@/lib/api';

const sections = [
  { key: 'executive_summary', label: 'Executive Summary', icon: Award, color: '#3B82F6' },
  { key: 'market_research', label: 'Market Research', icon: TrendingUp, color: '#8B5CF6' },
  { key: 'product_plan', label: 'Product Plan', icon: Cpu, color: '#06B6D4' },
  { key: 'tech_architecture', label: 'Tech Architecture', icon: Target, color: '#10B981' },
  { key: 'marketing_plan', label: 'Marketing Strategy', icon: Megaphone, color: '#F59E0B' },
  { key: 'finance_plan', label: 'Financial Projections', icon: DollarSign, color: '#EF4444' },
];

/* eslint-enable @typescript-eslint/no-explicit-any */

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ReportPage({ params }: PageProps) {
  const { id } = use(params);
  const startupId = parseInt(id);
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [report, setReport] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('executive_summary');
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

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

  // Close export dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleExport = async (format: 'pdf' | 'docx' | 'print') => {
    if (format === 'print') {
      window.print();
      setExportOpen(false);
      return;
    }

    setExporting(format);
    try {
      if (format === 'pdf') {
        await api.downloadPdf(startupId);
      } else {
        await api.downloadDocx(startupId);
      }
    } catch (err) {
      console.error(`${format.toUpperCase()} download failed:`, err);
    }
    setExporting(null);
    setExportOpen(false);
  };

  // ─── Render section content ──────
  const renderSectionContent = (sectionKey: string) => {
    const content = report?.[sectionKey];
    if (!content) return <p className="text-slate-500">No data available for this section.</p>;

    return (
      <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
        {typeof content === 'string' ? content : JSON.stringify(content, null, 2)}
      </div>
    );
  };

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
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto text-center py-20">
        <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">
          {report?.status === 'processing' ? 'Report is being generated...' : 'Report not found'}
        </h2>
        <p className="text-slate-400 mb-6">
          {report?.status === 'processing'
            ? 'The AI agents are still working. Check the agent execution page.'
            : 'This startup report could not be found.'}
        </p>
        <NeonButton onClick={() => router.push(report?.status === 'processing' ? `/agents/${startupId}` : '/home')}>
          {report?.status === 'processing' ? 'View Agent Progress' : 'Go Home'}
        </NeonButton>
      </motion.div>
    );
  }

  const activeSection = sections.find(s => s.key === activeTab);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 no-print">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}>
              <FileText className="w-5 h-5 text-white" />
            </div>
            Startup Report
          </h1>
          <p className="text-slate-400 mt-1 max-w-xl truncate">{report.idea}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="badge badge-purple">{report.market}</span>
            <span className="badge badge-cyan">{report.budget}</span>
            {report.country && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <MapPin className="w-3 h-3" />
                {report.country}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <NeonButton variant="ghost" onClick={() => router.push(`/canvas/${startupId}`)} icon={<Grid3X3 className="w-4 h-4" />} size="sm">
            Canvas
          </NeonButton>
          <NeonButton variant="ghost" onClick={() => router.push(`/analytics/${startupId}`)} icon={<BarChart3 className="w-4 h-4" />} size="sm">
            Analytics
          </NeonButton>

          {/* Export Dropdown */}
          <div className="relative" ref={exportRef}>
            <NeonButton
              onClick={() => setExportOpen(!exportOpen)}
              icon={<Download className="w-4 h-4" />}
              size="sm"
            >
              Export <ChevronDown className="w-3 h-3 ml-1" />
            </NeonButton>

            <AnimatePresence>
              {exportOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-52 rounded-xl border border-white/10 bg-[#1a1d2e]/95 backdrop-blur-xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="py-1">
                    <button
                      onClick={() => handleExport('pdf')}
                      disabled={exporting === 'pdf'}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors disabled:opacity-50"
                    >
                      <FileDown className="w-4 h-4 text-red-400" />
                      {exporting === 'pdf' ? 'Generating PDF...' : 'Download as PDF'}
                    </button>
                    <button
                      onClick={() => handleExport('docx')}
                      disabled={exporting === 'docx'}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors disabled:opacity-50"
                    >
                      <FileDown className="w-4 h-4 text-blue-400" />
                      {exporting === 'docx' ? 'Generating DOCX...' : 'Download as DOCX'}
                    </button>
                    <div className="border-t border-white/5 my-1" />
                    <button
                      onClick={() => handleExport('print')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                    >
                      <Printer className="w-4 h-4 text-slate-400" />
                      Print
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Tabs + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar — Tab Navigation Only */}
        <div className="no-print space-y-1">
          {sections.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveTab(s.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === s.key
                ? 'bg-violet-500/10 text-violet-400 border border-violet-500/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03] border border-transparent'
                }`}
            >
              <s.icon className="w-4 h-4 shrink-0" style={{ color: s.color }} />
              <span className="truncate">{s.label}</span>
            </button>
          ))}
        </div>

        {/* Report Content */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <GlassCard hover={false}>
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                  {activeSection && (
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${activeSection.color}12`, color: activeSection.color }}
                    >
                      <activeSection.icon className="w-5 h-5" />
                    </div>
                  )}
                  <h2 className="text-xl font-semibold text-white">{activeSection?.label}</h2>
                </div>
                {renderSectionContent(activeTab)}
              </GlassCard>
            </motion.div>
          </AnimatePresence>

          {/* Navigate */}
          <div className="flex items-center justify-between mt-4">
            {sections.findIndex(s => s.key === activeTab) > 0 && (
              <button
                onClick={() => {
                  const idx = sections.findIndex(s => s.key === activeTab);
                  setActiveTab(sections[idx - 1].key);
                }}
                className="btn-ghost text-sm"
              >
                ← Previous
              </button>
            )}
            <div className="flex-1" />
            {sections.findIndex(s => s.key === activeTab) < sections.length - 1 && (
              <button
                onClick={() => {
                  const idx = sections.findIndex(s => s.key === activeTab);
                  setActiveTab(sections[idx + 1].key);
                }}
                className="btn-ghost text-sm flex items-center gap-1"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
