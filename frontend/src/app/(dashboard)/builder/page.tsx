'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket, Mic, Sparkles, TrendingUp, DollarSign, ArrowRight, ArrowLeft,
  Lightbulb, Check, Zap, Target, Globe, Brain, MapPin, Search
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import NeonButton from '@/components/ui/NeonButton';
import VoiceWave from '@/components/ui/VoiceWave';
import { useVoice } from '@/hooks/useVoice';
import { api } from '@/lib/api';

const markets = [
  { name: 'Technology', icon: '💻' },
  { name: 'Healthcare', icon: '🏥' },
  { name: 'FinTech', icon: '💰' },
  { name: 'EdTech', icon: '📚' },
  { name: 'E-Commerce', icon: '🛒' },
  { name: 'SaaS', icon: '☁️' },
  { name: 'AI/ML', icon: '🤖' },
  { name: 'CleanTech', icon: '🌱' },
  { name: 'FoodTech', icon: '🍕' },
  { name: 'PropTech', icon: '🏠' },
];

const budgetRanges = [
  { range: '$5K - $10K', tier: 'Bootstrap' },
  { range: '$10K - $50K', tier: 'Pre-Seed' },
  { range: '$50K - $100K', tier: 'Seed' },
  { range: '$100K - $500K', tier: 'Seed+' },
  { range: '$500K - $1M', tier: 'Series A' },
  { range: '$1M+', tier: 'Growth' },
];

const countries = [
  { name: 'Global', flag: '🌍', desc: 'All Markets' },
  { name: 'India', flag: '🇮🇳', desc: 'IN' },
  { name: 'United States', flag: '🇺🇸', desc: 'US' },
  { name: 'United Kingdom', flag: '🇬🇧', desc: 'UK' },
  { name: 'Germany', flag: '🇩🇪', desc: 'DE' },
  { name: 'Japan', flag: '🇯🇵', desc: 'JP' },
  { name: 'Australia', flag: '🇦🇺', desc: 'AU' },
  { name: 'Canada', flag: '🇨🇦', desc: 'CA' },
  { name: 'Singapore', flag: '🇸🇬', desc: 'SG' },
  { name: 'UAE', flag: '🇦🇪', desc: 'AE' },
  { name: 'France', flag: '🇫🇷', desc: 'FR' },
  { name: 'Brazil', flag: '🇧🇷', desc: 'BR' },
];

const suggestions = [
  { idea: 'AI-powered personal finance coach for Gen Z', market: 'FinTech', icon: '💸' },
  { idea: 'Sustainable food delivery using drone technology', market: 'FoodTech', icon: '🚁' },
  { idea: 'Blockchain-based medical records platform', market: 'Healthcare', icon: '🔗' },
  { idea: 'AR-powered remote collaboration workspace', market: 'Technology', icon: '🥽' },
  { idea: 'AI tutoring system that adapts to learning style', market: 'EdTech', icon: '🧠' },
  { idea: 'Carbon credit marketplace for small businesses', market: 'CleanTech', icon: '🌍' },
];

function BuilderContent() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [idea, setIdea] = useState(searchParams.get('idea') || '');
  const [market, setMarket] = useState('');
  const [budget, setBudget] = useState('');
  const [country, setCountry] = useState('');
  const [customCountry, setCustomCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const { isListening, startListening, stopListening, isSupported } = useVoice({
    onResult: (text) => setIdea(text),
  });

  useEffect(() => {
    const ideaParam = searchParams.get('idea');
    if (ideaParam) setIdea(ideaParam);
  }, [searchParams]);

  const canProceed = () => {
    if (step === 1) return idea.trim().length >= 10;
    if (step === 2) return market && budget;
    return true;
  };

  const handleSubmit = async () => {
    if (!idea.trim() || !market || !budget) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const selectedCountry = country === 'Global' || !country ? '' : (country === 'Custom' ? customCountry.trim() : country);
      const res = await api.generateStartup({ idea, market, budget, country: selectedCountry || undefined });
      router.push(`/agents/${res.startup_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start analysis');
      setLoading(false);
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? 300 : -300, opacity: 0 }),
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F43F5E, #8B5CF6)' }}>
            <Rocket className="w-5 h-5 text-white" />
          </div>
          AI Startup Builder
        </h1>
        <p className="text-slate-400">Describe your idea and let our AI agents analyze it in real-time</p>
      </div>

      {/* Wizard Steps */}
      <div className="flex items-center gap-0 mb-8 px-4">
        {['Describe Idea', 'Market & Budget', 'Review & Launch'].map((label, i) => (
          <div key={label} className="flex items-center" style={{ flex: i < 2 ? 1 : 'none' }}>
            <div className="flex items-center gap-2">
              <div className={`wizard-step-dot ${step > i + 1 ? 'completed' : step === i + 1 ? 'active' : ''}`}>
                {step > i + 1 ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:inline ${
                step === i + 1 ? (i === 0 ? 'text-violet-400' : i === 1 ? 'text-cyan-400' : 'text-emerald-400') : step > i + 1 ? 'text-emerald-400' : 'text-slate-500'
              }`}>{label}</span>
            </div>
            {i < 2 && <div className={`wizard-step-line mx-3 ${step > i + 1 ? 'completed' : ''}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <GlassCard hover={false}>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <AnimatePresence mode="wait" custom={step}>
              {/* Step 1: Idea */}
              {step === 1 && (
                <motion.div key="step1" custom={1} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                  <label className="block text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-yellow-400" />
                    Describe your startup idea
                  </label>
                  <div className="relative">
                    <textarea
                      value={idea}
                      onChange={(e) => setIdea(e.target.value)}
                      placeholder="Describe your startup idea in detail... e.g., 'AI-powered personal finance coach that helps Gen Z users save money and invest wisely using behavioral nudges and gamification'"
                      className="input-dark min-h-[160px] pr-12 resize-none text-base leading-relaxed"
                      required
                      minLength={10}
                    />
                    {isSupported && (
                      <button
                        type="button"
                        onClick={isListening ? stopListening : startListening}
                        className={`absolute right-3 top-3 p-2.5 rounded-xl transition-all ${
                          isListening ? 'bg-sky-500/20 text-sky-400 animate-pulse-glow' : 'text-slate-500 hover:text-sky-400 hover:bg-white/5'
                        }`}
                      >
                        <Mic className="w-5 h-5" />
                        {isListening && <VoiceWave active className="absolute -bottom-2 left-1/2 -translate-x-1/2" barCount={3} />}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-2">{idea.length} characters • minimum 10</p>
                </motion.div>
              )}

              {/* Step 2: Market & Budget */}
              {step === 2 && (
                <motion.div key="step2" custom={1} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-400" />
                      Target Market
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {markets.map((m) => (
                        <button
                          key={m.name}
                          type="button"
                          onClick={() => setMarket(m.name)}
                          className={`flex flex-col items-center gap-1.5 px-3 py-3 rounded-xl text-sm font-medium transition-all ${
                            market === m.name
                              ? 'bg-violet-500/15 text-violet-400 border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.1)]'
                              : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:border-white/10 hover:text-slate-300'
                          }`}
                        >
                          <span className="text-lg">{m.icon}</span>
                          <span className="text-xs">{m.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-yellow-400" />
                      Budget Range
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {budgetRanges.map((b) => (
                        <button
                          key={b.range}
                          type="button"
                          onClick={() => setBudget(b.range)}
                          className={`flex flex-col items-center gap-1 px-3 py-3 rounded-xl text-sm font-medium transition-all ${
                            budget === b.range
                              ? 'bg-rose-500/12 text-rose-400 border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                              : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:border-white/10 hover:text-slate-300'
                          }`}
                        >
                          <span className="text-sm font-bold">{b.range}</span>
                          <span className="text-[10px] text-slate-500 uppercase">{b.tier}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-sky-400" />
                      Target Country
                      <span className="text-[10px] text-slate-500 font-normal ml-1">(optional — defaults to Global)</span>
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {countries.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => { setCountry(c.name); if (c.name !== 'Custom') setCustomCountry(''); }}
                          className={`flex flex-col items-center gap-1 px-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            country === c.name
                              ? 'bg-sky-500/12 text-sky-400 border border-sky-500/30 shadow-[0_0_15px_rgba(14,165,233,0.1)]'
                              : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:border-white/10 hover:text-slate-300'
                          }`}
                        >
                          <span className="text-lg">{c.flag}</span>
                          <span className="text-[10px] leading-tight text-center">{c.name === 'Global' ? 'Global' : c.name}</span>
                        </button>
                      ))}
                      {/* Custom country option */}
                      <button
                        type="button"
                        onClick={() => setCountry('Custom')}
                        className={`flex flex-col items-center gap-1 px-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          country === 'Custom'
                            ? 'bg-sky-500/12 text-sky-400 border border-sky-500/30 shadow-[0_0_15px_rgba(14,165,233,0.1)]'
                            : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:border-white/10 hover:text-slate-300'
                        }`}
                      >
                        <Search className="w-4 h-4" />
                        <span className="text-[10px] leading-tight text-center">Other</span>
                      </button>
                    </div>
                    {country === 'Custom' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3">
                        <input
                          type="text"
                          value={customCountry}
                          onChange={(e) => setCustomCountry(e.target.value)}
                          placeholder="Type country name (e.g., South Korea, Nigeria, Mexico...)"
                          className="input-dark text-sm"
                          autoFocus
                        />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <motion.div key="step3" custom={1} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2" >
                    <Brain className="w-5 h-5 text-violet-400" /> Mission Brief
                  </h3>
                  <div className="space-y-4 mb-6">
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Startup Idea</p>
                      <p className="text-white text-sm leading-relaxed">{idea}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Market</p>
                        <p className="text-violet-400 font-medium">{market}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Budget</p>
                        <p className="text-rose-400 font-medium">{budget}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Country</p>
                        <p className="text-sky-400 font-medium">
                          {country === 'Custom' ? (customCountry || 'Global') : (country || 'Global')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/15">
                    <h4 className="text-sm font-medium text-violet-400 mb-2 flex items-center gap-2">
                      <Zap className="w-4 h-4" /> Execution Pipeline
                    </h4>
                    <div className="space-y-2">
                      {['Manager analyzes your idea', 'Planner creates execution strategy', '5 specialist agents run in parallel', 'Critic evaluates & scores viability', 'Full report generated'].map((s, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <div className="w-5 h-5 rounded-full bg-violet-500/10 flex items-center justify-center text-[10px] text-violet-400 font-mono">{i + 1}</div>
                          <span className="text-slate-400">{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
              <div>
                {step > 1 && (
                  <button
                    onClick={() => setStep(step - 1)}
                    className="btn-ghost flex items-center gap-2 text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                )}
              </div>
              {step < 3 ? (
                <NeonButton
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  icon={<ArrowRight className="w-5 h-5" />}
                >
                  Continue
                </NeonButton>
              ) : (
                <NeonButton
                  onClick={handleSubmit}
                  loading={loading}
                  icon={<Rocket className="w-5 h-5" />}
                  className="shadow-[0_0_30px_rgba(139,92,246,0.2)]"
                >
                  Launch Analysis
                </NeonButton>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <GlassCard hover={false}>
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" />
              Idea Templates
            </h3>
            <div className="space-y-2">
              {suggestions.map((s) => (
                <button
                  key={s.idea}
                  onClick={() => { setIdea(s.idea); setMarket(s.market); setStep(1); }}
                  className="w-full text-left p-3 rounded-xl text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-white/[0.03] hover:border-violet-500/15 transition-all group"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-base">{s.icon}</span>
                    <div>
                      <p className="text-sm leading-snug">{s.idea}</p>
                      <p className="text-[10px] text-slate-600 mt-1 uppercase">{s.market}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard hover={false}>
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <Target className="w-5 h-5 text-rose-400" />
              Analysis Includes
            </h3>
            <div className="space-y-2">
              {[
                { icon: TrendingUp, label: 'Market Research & TAM Analysis', color: '#3B82F6' },
                { icon: Lightbulb, label: 'Product Vision & Roadmap', color: '#8B5CF6' },
                { icon: Brain, label: 'Technical Architecture', color: '#06B6D4' },
                { icon: Target, label: 'Go-to-Market Strategy', color: '#F59E0B' },
                { icon: DollarSign, label: 'Financial Projections', color: '#10B981' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 py-1.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${item.color}12` }}>
                    <item.icon className="w-3.5 h-3.5" style={{ color: item.color }} />
                  </div>
                  <span className="text-xs text-slate-400">{item.label}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </motion.div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="text-slate-400 p-8">Loading builder...</div>}>
      <BuilderContent />
    </Suspense>
  );
}
