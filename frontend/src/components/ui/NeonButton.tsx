'use client';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface NeonButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  icon?: ReactNode;
  accent?: 'violet' | 'blue' | 'cyan' | 'rose';
}

export default function NeonButton({
  children, onClick, type = 'button', variant = 'primary',
  size = 'md', disabled = false, loading = false, className = '', icon,
  accent = 'violet',
}: NeonButtonProps) {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const base = variant === 'primary'
    ? 'btn-neon'
    : variant === 'ghost'
      ? 'btn-ghost'
      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl hover:bg-rose-500/30';

  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${sizeClasses[size]} font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${className}`}
    >
      {loading ? (
        <span className="w-5 h-5 rounded-full animate-spin"
          style={{
            border: '2px solid rgba(255,255,255,0.2)',
            borderTopColor: '#8B5CF6',
            borderRightColor: '#3B82F6',
          }}
        />
      ) : icon}
      <span>{children}</span>
    </motion.button>
  );
}
