'use client';

interface VoiceWaveProps {
  active?: boolean;
  className?: string;
  barCount?: number;
}

export default function VoiceWave({ active = false, className = '', barCount = 5 }: VoiceWaveProps) {
  return (
    <div className={`flex items-center gap-1 h-6 ${className}`}>
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          className="voice-bar"
          style={{
            height: '100%',
            animationPlayState: active ? 'running' : 'paused',
            animationDelay: `${i * 0.12}s`,
            opacity: active ? 1 : 0.3,
          }}
        />
      ))}
    </div>
  );
}
