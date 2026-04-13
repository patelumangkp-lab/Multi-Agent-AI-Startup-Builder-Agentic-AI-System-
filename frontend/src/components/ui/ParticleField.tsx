'use client';
import { useMemo } from 'react';

interface ParticleFieldProps {
  count?: number;
  className?: string;
}

export default function ParticleField({ count = 40, className = '' }: ParticleFieldProps) {
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: 1 + Math.random() * 2,
      duration: 8 + Math.random() * 12,
      delay: Math.random() * 8,
      opacity: 0.1 + Math.random() * 0.3,
    }));
  }, [count]);

  return (
    <div className={`particle-field ${className}`}>
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
      {/* Ambient glow orbs */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-[120px] animate-breathe"
        style={{
          top: '10%',
          left: '15%',
          background: 'radial-gradient(circle, rgba(56,189,248,0.04) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full blur-[100px] animate-breathe"
        style={{
          bottom: '20%',
          right: '10%',
          background: 'radial-gradient(circle, rgba(129,140,248,0.03) 0%, transparent 70%)',
          animationDelay: '2s',
        }}
      />
    </div>
  );
}
