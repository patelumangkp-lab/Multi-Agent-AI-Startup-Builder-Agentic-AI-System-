'use client';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

const accentColors: Record<string, { border: string; shadow: string; shimmer: string }> = {
  violet: {
    border: 'rgba(139, 92, 246, 0.25)',
    shadow: '0 8px 32px -8px rgba(139, 92, 246, 0.15), 0 0 0 1px rgba(139, 92, 246, 0.08)',
    shimmer: 'linear-gradient(90deg, transparent 5%, rgba(139, 92, 246, 0.2) 50%, transparent 95%)',
  },
  blue: {
    border: 'rgba(59, 130, 246, 0.25)',
    shadow: '0 8px 32px -8px rgba(59, 130, 246, 0.15), 0 0 0 1px rgba(59, 130, 246, 0.08)',
    shimmer: 'linear-gradient(90deg, transparent 5%, rgba(59, 130, 246, 0.2) 50%, transparent 95%)',
  },
  cyan: {
    border: 'rgba(6, 182, 212, 0.25)',
    shadow: '0 8px 32px -8px rgba(6, 182, 212, 0.15), 0 0 0 1px rgba(6, 182, 212, 0.08)',
    shimmer: 'linear-gradient(90deg, transparent 5%, rgba(6, 182, 212, 0.2) 50%, transparent 95%)',
  },
  rose: {
    border: 'rgba(244, 63, 94, 0.25)',
    shadow: '0 8px 32px -8px rgba(244, 63, 94, 0.15), 0 0 0 1px rgba(244, 63, 94, 0.08)',
    shimmer: 'linear-gradient(90deg, transparent 5%, rgba(244, 63, 94, 0.2) 50%, transparent 95%)',
  },
  amber: {
    border: 'rgba(245, 158, 11, 0.25)',
    shadow: '0 8px 32px -8px rgba(245, 158, 11, 0.15), 0 0 0 1px rgba(245, 158, 11, 0.08)',
    shimmer: 'linear-gradient(90deg, transparent 5%, rgba(245, 158, 11, 0.2) 50%, transparent 95%)',
  },
  emerald: {
    border: 'rgba(16, 185, 129, 0.25)',
    shadow: '0 8px 32px -8px rgba(16, 185, 129, 0.15), 0 0 0 1px rgba(16, 185, 129, 0.08)',
    shimmer: 'linear-gradient(90deg, transparent 5%, rgba(16, 185, 129, 0.2) 50%, transparent 95%)',
  },
  none: {
    border: 'rgba(139, 92, 246, 0.2)',
    shadow: '0 8px 32px -8px rgba(139, 92, 246, 0.1), 0 4px 16px rgba(59, 130, 246, 0.05)',
    shimmer: '',
  },
};

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: 'violet' | 'blue' | 'cyan' | 'rose' | 'amber' | 'emerald' | 'none';
  accent?: 'violet' | 'blue' | 'cyan' | 'rose' | 'amber' | 'emerald' | 'none';
  onClick?: () => void;
  delay?: number;
}

export default function GlassCard({
  children,
  className = '',
  hover = true,
  glow = 'none',
  accent = 'none',
  onClick,
  delay = 0
}: GlassCardProps) {
  const glowClass = glow !== 'none' ? `glow-${glow}` : '';
  const effectiveAccent = accent || glow || 'none';
  const accentStyle = accentColors[effectiveAccent] || accentColors.none;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={hover ? {
        y: -4,
        scale: 1.01,
        borderColor: accentStyle.border,
        boxShadow: accentStyle.shadow,
      } : undefined}
      onClick={onClick}
      className={`glass-card p-6 ${glowClass} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}
