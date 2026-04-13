'use client';
import { useEffect, useState } from 'react';

interface LiveClockProps {
  className?: string;
}

export default function LiveClock({ className = '' }: LiveClockProps) {
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');

  useEffect(() => {
    function tick() {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
      setDate(now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!time) return null;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="text-sm font-mono text-slate-400 tracking-wider">{date}</span>
      <div className="w-px h-4 bg-white/10" />
      <span className="text-sm font-mono text-sky-400 tracking-wider animate-text-glow">{time}</span>
    </div>
  );
}
