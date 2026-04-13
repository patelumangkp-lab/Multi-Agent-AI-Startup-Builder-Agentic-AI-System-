'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import {
  Zap, Rocket, Brain, Bot, BarChart3, Shield, ChevronRight,
  Sparkles, Target, Globe, Cpu, ArrowRight, Star, Check,
  Play, Users, TrendingUp, FileText, Grid3X3, Activity,
  Layers, Lock, Eye, Code2, Workflow, LineChart
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

/* ──────────────────────── Animated Counter ──────────────────────── */
function CountUp({ end, suffix = '', duration = 2000 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

/* ──────────────────────── Seeded RNG (mulberry32) ──────────────────────── */
function seededRandom(seed: number) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Pre-compute particle data at module level (deterministic, same on server & client) */
const PARTICLE_DATA = (() => {
  const rng = seededRandom(42);
  return Array.from({ length: 40 }, (_, i) => ({
    width: rng() * 3 + 1,
    height: rng() * 3 + 1,
    left: rng() * 100,
    top: rng() * 100,
    background: ['rgba(139,92,246,0.3)', 'rgba(59,130,246,0.25)', 'rgba(6,182,212,0.25)', 'rgba(244,63,94,0.2)'][i % 4],
    duration: 8 + rng() * 12,
    delay: rng() * 5,
  }));
})();

/* ──────────────────────── Floating Particle ──────────────────────── */
function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {PARTICLE_DATA.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: `${p.width}px`,
            height: `${p.height}px`,
            left: `${p.left}%`,
            top: `${p.top}%`,
            background: p.background,
            animation: `particle-float ${p.duration}s linear infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ──────────────────────── Orbital Ring ──────────────────────── */
function OrbitalRing({ radius, duration, color, children }: { radius: number; duration: number; color: string; children?: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center" style={{ animation: `spin-slow ${duration}s linear infinite` }}>
      <div
        className="absolute rounded-full border"
        style={{
          width: radius * 2,
          height: radius * 2,
          borderColor: `${color}20`,
        }}
      />
      {children && (
        <div className="absolute" style={{ transform: `translateX(${radius}px)`, animation: `counter-spin ${duration}s linear infinite` }}>
          {children}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────── Section Wrapper ──────────────────────── */
function Section({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <motion.section
      ref={ref}
      id={id}
      initial={{ opacity: 0, y: 60 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`relative ${className}`}
    >
      {children}
    </motion.section>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
/*  MAIN LANDING PAGE                                                */
/* ══════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const { isAuthenticated, loadSession } = useAuthStore();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  useEffect(() => { loadSession(); }, [loadSession]);
  useEffect(() => {
    if (isAuthenticated) router.push('/home');
  }, [isAuthenticated, router]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => setActiveFeature(p => (p + 1) % 6), 4000);
    return () => clearInterval(interval);
  }, []);

  const agents = [
    { name: 'Manager', role: 'Orchestrates the entire pipeline', icon: Brain, color: '#8B5CF6', gradient: 'from-violet-500/20 to-purple-600/10' },
    { name: 'Planner', role: 'Designs execution strategies', icon: Target, color: '#3B82F6', gradient: 'from-blue-500/20 to-indigo-600/10' },
    { name: 'Executor', role: 'Runs market & competitor research', icon: Rocket, color: '#06B6D4', gradient: 'from-cyan-500/20 to-teal-600/10' },
    { name: 'Critic', role: 'Validates & scores every output', icon: Shield, color: '#F43F5E', gradient: 'from-rose-500/20 to-pink-600/10' },
    { name: 'Reporter', role: 'Generates investor-grade reports', icon: FileText, color: '#10B981', gradient: 'from-emerald-500/20 to-green-600/10' },
  ];

  const features = [
    { icon: Brain, title: 'Multi-Agent AI', desc: 'Five specialized AI agents collaborate in real-time, each with unique expertise.', color: '#8B5CF6' },
    { icon: BarChart3, title: 'Market Intelligence', desc: 'Deep competitive analysis with real-time data from multiple industry sources.', color: '#3B82F6' },
    { icon: LineChart, title: 'Financial Modeling', desc: 'Auto-generated revenue projections, unit economics, and burn rate analysis.', color: '#06B6D4' },
    { icon: FileText, title: 'Investor Reports', desc: 'Publication-ready pitch decks and business plans with actionable insights.', color: '#F43F5E' },
    { icon: Workflow, title: 'Live Agent Canvas', desc: 'Watch AI agents think, debate, and build your startup strategy in real-time.', color: '#F59E0B' },
    { icon: Globe, title: 'Global Scalability', desc: 'Multi-market expansion planning with localization and regulatory insights.', color: '#10B981' },
  ];

  const steps = [
    { num: '01', title: 'Describe Your Vision', desc: 'Enter your startup idea, target market, and budget. Our AI understands context.', icon: Sparkles, color: '#8B5CF6' },
    { num: '02', title: 'Agents Activate', desc: 'Five AI agents begin parallel research, analysis, and strategy synthesis.', icon: Cpu, color: '#3B82F6' },
    { num: '03', title: 'Real-Time Intelligence', desc: 'Watch live as agents research competitors, model finances, and build strategy.', icon: Activity, color: '#06B6D4' },
    { num: '04', title: 'Get Your Blueprint', desc: 'Receive a comprehensive startup blueprint with actionable execution roadmap.', icon: Rocket, color: '#F43F5E' },
  ];

  const stats = [
    { value: 500, suffix: '+', label: 'Startups Analyzed' },
    { value: 98, suffix: '%', label: 'Accuracy Rate' },
    { value: 5, suffix: '', label: 'AI Agents' },
    { value: 24, suffix: '/7', label: 'Availability' },
  ];

  const testimonials = [
    { name: 'Sarah Chen', role: 'Founder, NexusAI', text: 'This platform generated insights that would have taken our team weeks. Absolutely revolutionary.', avatar: 'SC' },
    { name: 'Marcus Williams', role: 'VC Partner, Horizon Capital', text: 'The quality of the investor reports rivals top-tier consulting firms. Incredible AI capabilities.', avatar: 'MW' },
    { name: 'Priya Sharma', role: 'CTO, DataFlow', text: 'The multi-agent architecture produces analysis with depth I\'ve never seen in any AI tool.', avatar: 'PS' },
  ];

  return (
    <div className="min-h-screen bg-[#050816] text-white overflow-x-hidden">
      <FloatingParticles />

      {/* ═══════════ NAV ═══════════ */}
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'py-3' : 'py-5'
          }`}
        style={{
          background: scrolled ? 'rgba(5,8,22,0.85)' : 'transparent',
          backdropFilter: scrolled ? 'blur(24px) saturate(1.2)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.04)' : '1px solid transparent',
        }}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:drop-shadow-[0_0_15px_rgba(138,43,226,0.8)] duration-500">
              <img src="/images/hanulux-ai-logo.png" alt="HANULUX AI" className="w-full h-full object-contain mix-blend-screen" />
            </div>
            <div>
              <span className="text-lg font-bold" style={{ background: 'linear-gradient(to right, #8A2BE2, #00FFFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>HANULUX AI</span>
              <span className="block text-[9px] text-[#00FFFF] font-mono -mt-0.5 tracking-widest opacity-80">COMMAND CENTER v3.0</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Agents', 'How it Works', 'Pricing'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                className="text-sm text-slate-400 hover:text-white transition-colors font-medium"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-slate-300 hover:text-white font-medium transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="relative text-sm font-semibold px-5 py-2.5 rounded-xl overflow-hidden group transition-all"
              style={{
                background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.15))',
                border: '1px solid rgba(139,92,246,0.3)',
              }}
            >
              <span className="relative z-10 gradient-text">Get Started</span>
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500/30 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ═══════════ HERO ═══════════ */}
      <motion.div ref={heroRef} style={{ opacity: heroOpacity, scale: heroScale }}>
        <section className="relative min-h-screen flex items-center justify-center pt-20 pb-32 overflow-hidden">
          {/* Background Orbs */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/4 left-[10%] w-[600px] h-[600px] bg-violet-500/[0.06] rounded-full blur-[150px] animate-float" />
            <div className="absolute bottom-1/4 right-[10%] w-[500px] h-[500px] bg-blue-500/[0.05] rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-500/[0.04] rounded-full blur-[100px] animate-breathe" />
            <div className="absolute bottom-1/3 left-1/4 w-[300px] h-[300px] bg-rose-500/[0.03] rounded-full blur-[80px] animate-float" style={{ animationDelay: '4s' }} />
          </div>

          {/* Grid Overlay */}
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: 'linear-gradient(rgba(139,92,246,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.15) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }} />

          <div className="relative z-10 max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Left: Text Content */}
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Badge */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8"
                  style={{
                    background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(59,130,246,0.08))',
                    border: '1px solid rgba(139,92,246,0.2)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                  <span className="text-xs font-semibold text-violet-300 tracking-wide">POWERED BY MULTI-AGENT AI</span>
                </motion.div>

                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-6">
                  <span className="block text-white">Build Your</span>
                  <span className="block" style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #3B82F6 35%, #06B6D4 65%, #F43F5E 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundSize: '200% 200%',
                    animation: 'gradient-shift 6s ease infinite',
                  }}>
                    Startup Empire
                  </span>
                  <span className="block text-white">With AI Agents</span>
                </h1>

                <p className="text-lg text-slate-400 max-w-lg mb-10 leading-relaxed">
                  Deploy 5 specialized AI agents to research, analyze, and generate
                  investor-grade startup blueprints in minutes—not months.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href="/register"
                    className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-white overflow-hidden transition-all hover:translate-y-[-2px]"
                    style={{
                      background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
                      boxShadow: '0 0 30px rgba(139,92,246,0.3), 0 10px 40px rgba(59,130,246,0.2)',
                    }}
                  >
                    <span className="relative z-10">Launch Command Center</span>
                    <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-400 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>

                  <a
                    href="#how-it-works"
                    className="group inline-flex items-center gap-2 px-6 py-4 rounded-2xl font-semibold text-slate-300 transition-all hover:text-white"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <Play className="w-4 h-4 text-violet-400" />
                    See How It Works
                  </a>
                </div>

                {/* Trust Indicators */}
                <div className="flex items-center gap-6 mt-10 pt-8 border-t border-white/5">
                  <div className="flex -space-x-2">
                    {['#8B5CF6', '#3B82F6', '#06B6D4', '#F43F5E'].map((c, i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-[#050816] flex items-center justify-center text-[10px] font-bold" style={{ background: c }}>
                        {['A', 'B', 'C', 'D'][i]}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      {Array(5).fill(0).map((_, i) => <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />)}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Trusted by 500+ founders</p>
                  </div>
                </div>
              </motion.div>

              {/* Right: Orbital Visualization */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                className="relative hidden lg:flex items-center justify-center"
                style={{ height: 520 }}
              >
                {/* Center Core */}
                <div className="absolute w-24 h-24 rounded-2xl flex items-center justify-center z-10"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6, #3B82F6, #06B6D4)',
                    boxShadow: '0 0 50px rgba(139,92,246,0.4), 0 0 100px rgba(59,130,246,0.2)',
                  }}
                >
                  <Brain className="w-12 h-12 text-white" />
                </div>
                <div className="absolute w-24 h-24 rounded-2xl animate-pulse-glow" style={{ background: 'transparent' }} />

                {/* Orbital Rings */}
                <OrbitalRing radius={100} duration={15} color="#8B5CF6">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', boxShadow: '0 0 15px rgba(139,92,246,0.2)' }}>
                    <Target className="w-6 h-6 text-violet-400" />
                  </div>
                </OrbitalRing>

                <OrbitalRing radius={160} duration={20} color="#3B82F6">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', boxShadow: '0 0 15px rgba(59,130,246,0.2)' }}>
                    <BarChart3 className="w-6 h-6 text-blue-400" />
                  </div>
                </OrbitalRing>

                <OrbitalRing radius={220} duration={25} color="#06B6D4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)', boxShadow: '0 0 15px rgba(6,182,212,0.2)' }}>
                    <Rocket className="w-6 h-6 text-cyan-400" />
                  </div>
                </OrbitalRing>

                {/* Orbiting ring borders */}
                <div className="absolute rounded-full border border-violet-500/10" style={{ width: 200, height: 200 }} />
                <div className="absolute rounded-full border border-blue-500/8" style={{ width: 320, height: 320 }} />
                <div className="absolute rounded-full border border-cyan-500/6" style={{ width: 440, height: 440 }} />
              </motion.div>
            </div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-[10px] text-slate-500 font-mono tracking-widest">SCROLL TO EXPLORE</span>
            <ChevronRight className="w-4 h-4 text-slate-600 rotate-90" />
          </motion.div>
        </section>
      </motion.div>

      {/* ═══════════ STATS BAR ═══════════ */}
      <Section className="py-12 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <p className="text-4xl md:text-5xl font-black tracking-tight mb-2" style={{
                  background: `linear-gradient(135deg, ${['#8B5CF6', '#3B82F6', '#06B6D4', '#F43F5E'][i]}, ${['#3B82F6', '#06B6D4', '#F43F5E', '#F59E0B'][i]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  <CountUp end={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════ FEATURES ═══════════ */}
      <Section id="features" className="py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
              style={{
                background: 'rgba(59,130,246,0.08)',
                border: '1px solid rgba(59,130,246,0.2)',
              }}
            >
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-semibold text-blue-300 tracking-wide">CAPABILITIES</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              <span className="text-white">Everything You Need to </span>
              <span className="gradient-text">Validate & Launch</span>
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              From idea validation to investor-ready reports — our AI agents handle every aspect of startup intelligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
                onMouseEnter={() => setActiveFeature(i)}
                className="group relative rounded-2xl p-7 cursor-pointer transition-all duration-500"
                style={{
                  background: activeFeature === i
                    ? `linear-gradient(165deg, ${feature.color}12 0%, rgba(12,17,35,0.6) 100%)`
                    : 'linear-gradient(165deg, rgba(25,32,55,0.3) 0%, rgba(12,17,35,0.5) 100%)',
                  border: `1px solid ${activeFeature === i ? `${feature.color}30` : 'rgba(255,255,255,0.05)'}`,
                  boxShadow: activeFeature === i ? `0 8px 40px ${feature.color}10` : 'none',
                }}
              >
                {/* Shimmer top line */}
                <div className="absolute top-0 left-0 right-0 h-px transition-opacity duration-500" style={{
                  background: `linear-gradient(90deg, transparent, ${feature.color}30, transparent)`,
                  opacity: activeFeature === i ? 1 : 0,
                }} />

                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-all duration-500"
                  style={{
                    background: `${feature.color}12`,
                    boxShadow: activeFeature === i ? `0 0 20px ${feature.color}15` : 'none',
                  }}
                >
                  <feature.icon className="w-6 h-6 transition-colors" style={{ color: feature.color }} />
                </div>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:translate-x-1 transition-transform">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>

                <div className="mt-5 flex items-center gap-1 text-xs font-semibold transition-all group-hover:gap-2" style={{ color: feature.color }}>
                  Learn more <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════ AI AGENTS ═══════════ */}
      <Section id="agents" className="py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: Agent Cards */}
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
                style={{
                  background: 'rgba(139,92,246,0.08)',
                  border: '1px solid rgba(139,92,246,0.2)',
                }}
              >
                <Bot className="w-3.5 h-3.5 text-violet-400" />
                <span className="text-xs font-semibold text-violet-300 tracking-wide">AGENT FLEET</span>
              </motion.div>

              <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
                <span className="text-white">5 Specialized</span><br />
                <span className="gradient-text">AI Agents</span>
              </h2>
              <p className="text-lg text-slate-400 max-w-md mb-8">
                Each agent is an expert in its domain, collaborating in real-time to produce comprehensive startup intelligence.
              </p>

              <div className="space-y-3">
                {agents.map((agent, i) => (
                  <motion.div
                    key={agent.name}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="group flex items-center gap-4 p-4 rounded-xl transition-all duration-400 cursor-pointer hover:translate-x-2"
                    style={{
                      background: 'linear-gradient(135deg, rgba(25,32,55,0.3), rgba(12,17,35,0.5))',
                      border: '1px solid rgba(255,255,255,0.05)',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.borderColor = `${agent.color}30`;
                      (e.currentTarget as HTMLDivElement).style.background = `linear-gradient(135deg, ${agent.color}08, rgba(12,17,35,0.5))`;
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.05)';
                      (e.currentTarget as HTMLDivElement).style.background = 'linear-gradient(135deg, rgba(25,32,55,0.3), rgba(12,17,35,0.5))';
                    }}
                  >
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all"
                      style={{ background: `${agent.color}15`, boxShadow: `0 0 0 0 ${agent.color}00` }}
                    >
                      <agent.icon className="w-5 h-5" style={{ color: agent.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-semibold text-sm">{agent.name} Agent</h4>
                      <p className="text-xs text-slate-500 truncate">{agent.role}</p>
                    </div>
                    <div className="w-2 h-2 rounded-full animate-pulse shrink-0" style={{ background: agent.color, boxShadow: `0 0 8px ${agent.color}` }} />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right: Agent Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden p-8"
                style={{
                  background: 'linear-gradient(165deg, rgba(25,32,55,0.4), rgba(12,17,35,0.8))',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                {/* Terminal-like header */}
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="ml-3 text-xs text-slate-500 font-mono">agent_orchestrator.py</span>
                </div>

                {/* Simulated Agent Activity */}
                <div className="space-y-3 font-mono text-xs">
                  {[
                    { agent: 'Manager', msg: 'Initializing pipeline for "AI Health Coach"', color: '#8B5CF6' },
                    { agent: 'Planner', msg: 'Decomposing into 12 research tasks...', color: '#3B82F6' },
                    { agent: 'Executor', msg: 'Analyzing 847 competitors in health-tech', color: '#06B6D4' },
                    { agent: 'Executor', msg: 'TAM calculated: $42.3B by 2028', color: '#06B6D4' },
                    { agent: 'Critic', msg: 'Validation score: 94/100 ✓', color: '#F43F5E' },
                    { agent: 'Reporter', msg: 'Generating investor deck — 23 pages', color: '#10B981' },
                    { agent: 'System', msg: '█████████████████████ 100% Complete', color: '#F59E0B' },
                  ].map((line, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + i * 0.15 }}
                      viewport={{ once: true }}
                      className="flex gap-3 items-start"
                    >
                      <span style={{ color: line.color }} className="shrink-0 w-16">[{line.agent}]</span>
                      <span className="text-slate-400">{line.msg}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Active cursor line */}
                <div className="mt-4 flex items-center gap-2 font-mono text-xs">
                  <span className="text-emerald-400">❯</span>
                  <span className="text-emerald-400/60 animate-pulse">_</span>
                </div>

                {/* Accent glow */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-violet-500/5 rounded-full blur-[60px]" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-[50px]" />
              </div>
            </motion.div>
          </div>
        </div>
      </Section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <Section id="how-it-works" className="py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
              style={{
                background: 'rgba(6,182,212,0.08)',
                border: '1px solid rgba(6,182,212,0.2)',
              }}
            >
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-semibold text-cyan-300 tracking-wide">WORKFLOW</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              <span className="text-white">From Idea to </span>
              <span className="gradient-text-emerald">Blueprint</span>
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Four simple steps. Five AI agents. One comprehensive startup strategy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.12 }}
                viewport={{ once: true }}
                className="relative group"
              >
                {/* Connector line */}
                {i < 3 && (
                  <div className="hidden lg:block absolute top-10 left-full w-full h-px z-0"
                    style={{
                      background: `linear-gradient(90deg, ${step.color}30, transparent)`,
                    }}
                  />
                )}

                <div className="relative rounded-2xl p-7 transition-all duration-500 hover:translate-y-[-4px]"
                  style={{
                    background: 'linear-gradient(165deg, rgba(25,32,55,0.3), rgba(12,17,35,0.6))',
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div className="flex items-center gap-4 mb-5">
                    <span className="text-3xl font-black" style={{
                      background: `linear-gradient(135deg, ${step.color}, ${step.color}60)`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}>
                      {step.num}
                    </span>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${step.color}12` }}>
                      <step.icon className="w-5 h-5" style={{ color: step.color }} />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <Section className="py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
              style={{
                background: 'rgba(244,63,94,0.08)',
                border: '1px solid rgba(244,63,94,0.2)',
              }}
            >
              <Users className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-xs font-semibold text-rose-300 tracking-wide">TESTIMONIALS</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              <span className="text-white">Trusted by </span>
              <span className="gradient-text-rose">Innovators</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="rounded-2xl p-7 relative overflow-hidden group"
                style={{
                  background: 'linear-gradient(165deg, rgba(25,32,55,0.3), rgba(12,17,35,0.6))',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                {/* Top shimmer */}
                <div className="absolute top-0 left-0 right-0 h-px" style={{
                  background: `linear-gradient(90deg, transparent, ${['#8B5CF6', '#3B82F6', '#06B6D4'][i]}20, transparent)`,
                }} />

                <div className="flex items-center gap-1 mb-4">
                  {Array(5).fill(0).map((_, j) => <Star key={j} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />)}
                </div>

                <p className="text-sm text-slate-300 leading-relaxed mb-6 italic">&ldquo;{t.text}&rdquo;</p>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold" style={{
                    background: `linear-gradient(135deg, ${['#8B5CF6', '#3B82F6', '#06B6D4'][i]}, ${['#3B82F6', '#06B6D4', '#F43F5E'][i]})`,
                  }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════ PRICING ═══════════ */}
      <Section id="pricing" className="py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
              style={{
                background: 'rgba(245,158,11,0.08)',
                border: '1px solid rgba(245,158,11,0.2)',
              }}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-semibold text-amber-300 tracking-wide">PRICING</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              <span className="text-white">Choose Your </span>
              <span className="gradient-text-warm">Mission Tier</span>
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Start free. Scale when you&apos;re ready.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Explorer', price: 'Free', period: 'forever', desc: 'Perfect for testing ideas',
                color: '#64748B', features: ['2 startup analyses/month', '3 AI agents', 'Basic reports', 'Community support'],
                cta: 'Get Started', popular: false,
              },
              {
                name: 'Commander', price: '$49', period: '/month', desc: 'For serious founders',
                color: '#8B5CF6', features: ['Unlimited analyses', 'All 5 AI agents', 'Investor-grade reports', 'Live agent canvas', 'Priority support', 'API access'],
                cta: 'Start Free Trial', popular: true,
              },
              {
                name: 'Enterprise', price: '$199', period: '/month', desc: 'For teams & accelerators',
                color: '#06B6D4', features: ['Everything in Commander', 'Team collaboration', 'Custom AI models', 'White-label reports', 'Dedicated support', 'SSO & SOC-2'],
                cta: 'Contact Sales', popular: false,
              },
            ].map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.12 }}
                viewport={{ once: true }}
                className={`relative rounded-2xl p-8 transition-all duration-500 hover:translate-y-[-4px] ${plan.popular ? 'ring-1' : ''}`}
                style={{
                  background: plan.popular
                    ? 'linear-gradient(165deg, rgba(139,92,246,0.1), rgba(12,17,35,0.8))'
                    : 'linear-gradient(165deg, rgba(25,32,55,0.3), rgba(12,17,35,0.6))',
                  border: `1px solid ${plan.popular ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.05)'}`,
                  boxShadow: plan.popular ? '0 8px 40px rgba(139,92,246,0.15)' : 'none',
                }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold"
                    style={{
                      background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
                      boxShadow: '0 0 20px rgba(139,92,246,0.4)',
                    }}
                  >
                    MOST POPULAR
                  </div>
                )}

                <h3 className="text-lg font-bold mb-1" style={{ color: plan.color }}>{plan.name}</h3>
                <p className="text-xs text-slate-500 mb-6">{plan.desc}</p>

                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-white">{plan.price}</span>
                  <span className="text-sm text-slate-500">{plan.period}</span>
                </div>

                <div className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-3">
                      <Check className="w-4 h-4 shrink-0" style={{ color: plan.color }} />
                      <span className="text-sm text-slate-300">{f}</span>
                    </div>
                  ))}
                </div>

                <Link
                  href="/register"
                  className="block w-full text-center py-3 rounded-xl font-semibold text-sm transition-all hover:translate-y-[-1px]"
                  style={{
                    background: plan.popular
                      ? `linear-gradient(135deg, ${plan.color}, #3B82F6)`
                      : `${plan.color}15`,
                    color: plan.popular ? 'white' : plan.color,
                    border: plan.popular ? 'none' : `1px solid ${plan.color}30`,
                    boxShadow: plan.popular ? `0 4px 20px ${plan.color}30` : 'none',
                  }}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════ FINAL CTA ═══════════ */}
      <Section className="py-28">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-3xl p-12 md:p-16 overflow-hidden"
            style={{
              background: 'linear-gradient(165deg, rgba(139,92,246,0.1), rgba(59,130,246,0.06), rgba(12,17,35,0.8))',
              border: '1px solid rgba(139,92,246,0.15)',
            }}
          >
            {/* Ambient orbs */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-violet-500/10 rounded-full blur-[80px]" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/8 rounded-full blur-[60px]" />
            <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-cyan-500/6 rounded-full blur-[50px]" />

            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-8 flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6, #3B82F6, #06B6D4)',
                  boxShadow: '0 0 40px rgba(139,92,246,0.3)',
                }}
              >
                <Rocket className="w-8 h-8 text-white" />
              </div>

              <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
                <span className="text-white">Ready to Build the </span>
                <span className="gradient-text">Future?</span>
              </h2>
              <p className="text-lg text-slate-400 max-w-xl mx-auto mb-10">
                Join 500+ founders who have already accelerated their startup journey with AI-powered intelligence.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/register"
                  className="group relative inline-flex items-center gap-2 px-10 py-4 rounded-2xl font-bold text-white overflow-hidden transition-all hover:translate-y-[-2px]"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
                    boxShadow: '0 0 30px rgba(139,92,246,0.3), 0 10px 40px rgba(59,130,246,0.2)',
                  }}
                >
                  <span className="relative z-10">Start Building Now — It&apos;s Free</span>
                  <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-400 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </div>

              {/* Trust bar */}
              <div className="flex items-center justify-center gap-6 mt-8 text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> SOC-2 Compliant</span>
                <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Enterprise Security</span>
                <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> GDPR Ready</span>
              </div>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6, #06B6D4)' }}
                >
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold gradient-text">AI Startup OS</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                Build, analyze, and scale your startup with multi-agent AI intelligence.
              </p>
            </div>

            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Agents', 'API Docs', 'Changelog'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact', 'Press'] },
              { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Security', 'GDPR'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold text-white mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-600">© 2026 AI Startup OS. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {['Twitter', 'GitHub', 'Discord', 'LinkedIn'].map((social) => (
                <a key={social} href="#" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">{social}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
