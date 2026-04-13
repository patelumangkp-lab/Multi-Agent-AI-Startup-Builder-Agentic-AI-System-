'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

/* ──────────────────────── Seeded RNG for Particles ──────────────────────── */
function seededRandom(seed: number) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const PARTICLE_DATA = (() => {
  const rng = seededRandom(1337);
  return Array.from({ length: 60 }, (_, i) => ({
    width: rng() * 4 + 1,
    height: rng() * 4 + 1,
    left: rng() * 100,
    top: rng() * 100,
    background: ['rgba(138, 43, 226, 0.6)', 'rgba(0, 255, 255, 0.5)', 'rgba(139, 92, 246, 0.4)'][i % 3], // Neon Purple & Electric Cyan
    duration: 10 + rng() * 20,
    delay: rng() * 10,
  }));
})();

export default function CinematicLogoBackground() {
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#0A0A0F]">
      {/* ──────────────────────── 1. Particle Effects ──────────────────────── */}
      <div className="absolute inset-0 z-0">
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
              boxShadow: `0 0 ${p.width * 2}px ${p.background}`,
              animation: `particle-float ${p.duration}s linear infinite`,
              animationDelay: `${p.delay}s`,
              opacity: isLoaded ? 0.3 : 0,
              transition: 'opacity 2s ease-in-out'
            }}
          />
        ))}
      </div>

      {/* ──────────────────────── 2. Energy Core Rings ──────────────────────── */}
      <div className="absolute inset-0 flex items-center justify-center z-10 opacity-30">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 40, ease: "linear", repeat: Infinity }}
          className="absolute w-[60vh] h-[60vh] rounded-full border border-dashed border-[#00FFFF]/20"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 60, ease: "linear", repeat: Infinity }}
          className="absolute w-[80vh] h-[80vh] rounded-full border border-[#8A2BE2]/10"
        />
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.05, 1] }}
          transition={{ rotate: { duration: 25, ease: "linear", repeat: Infinity }, scale: { duration: 8, ease: "easeInOut", repeat: Infinity } }}
          className="absolute w-[95vh] h-[95vh] rounded-full border-2 border-dotted border-[#8A2BE2]/5"
        />
      </div>

      {/* ──────────────────────── 3. The AI Nucleus (HANULUX AI Logo) ──────────────────────── */}
      <motion.div 
        className="absolute inset-0 flex items-center justify-center z-20"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 3, ease: "easeOut" }}
      >
        <motion.div
          animate={{ 
            filter: [
              'drop-shadow(0 0 30px rgba(138,43,226,0.3)) drop-shadow(0 0 60px rgba(0,255,255,0.1)) drop-shadow(0 0 120px rgba(138,43,226,0.05))',
              'drop-shadow(0 0 50px rgba(138,43,226,0.5)) drop-shadow(0 0 90px rgba(0,255,255,0.2)) drop-shadow(0 0 150px rgba(138,43,226,0.1))',
              'drop-shadow(0 0 30px rgba(138,43,226,0.3)) drop-shadow(0 0 60px rgba(0,255,255,0.1)) drop-shadow(0 0 120px rgba(138,43,226,0.05))'
            ],
            scale: [1, 1.02, 1]
          }}
          transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
          className="relative opacity-20 Mix-blend-screen" // Keep opacity low so it remains a background!
          style={{ width: '50vh', height: '50vh' }}
        >
          <img 
            src="/images/hanulux-ai-logo.png" 
            alt="HANULUX AI Core" 
            className="w-full h-full object-contain"
            style={{ filter: "brightness(1.5) contrast(1.2)" }}
          />
          
          {/* Central Reactor Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/4 h-1/4 bg-[#00FFFF] rounded-full blur-[80px] opacity-40 mix-blend-screen animate-pulse" />
        </motion.div>
      </motion.div>

      {/* ──────────────────────── 4. Fog & Depth Gradients ──────────────────────── */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/50 to-transparent z-30 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0A0A0F_80%)] z-30 pointer-events-none" />
      
      {/* Light Leaks */}
      <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#8A2BE2] blur-[150px] opacity-10 pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-[#00FFFF] blur-[180px] opacity-10 pointer-events-none" />
    </div>
  );
}
