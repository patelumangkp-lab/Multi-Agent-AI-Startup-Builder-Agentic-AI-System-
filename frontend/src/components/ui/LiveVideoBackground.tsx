'use client';

import { useState, useEffect } from 'react';

const VIDEO_SOURCES = [
  "https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-connection-with-nodes-and-lines-27415-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-a-blue-and-pink-abstract-background-of-a-wave-tunnel-42614-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-abstract-geometric-shapes-looping-animation-19349-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-glowing-neon-fluid-waves-in-the-dark-32127-large.mp4"
];

export default function LiveVideoBackground() {
  const [currentVideo, setCurrentVideo] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const randomIdx = Math.floor(Math.random() * VIDEO_SOURCES.length);
    setCurrentVideo(VIDEO_SOURCES[randomIdx]);
  }, []);

  if (!currentVideo) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#050816]">
      <video
        src={currentVideo}
        autoPlay
        muted
        loop
        playsInline
        onLoadedData={() => setIsLoaded(true)}
        className={`absolute w-full h-full object-cover transition-opacity duration-[2000ms] ease-in-out ${
          isLoaded ? 'opacity-25' : 'opacity-0'
        }`}
        style={{ filter: 'hue-rotate(15deg) saturate(1.3)' }}
      />
      {/* Multi-color overlay gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-[#050816]/40 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050816]/80 via-transparent to-[#050816]/80 pointer-events-none" />
      {/* Subtle color tint overlays */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 30% 30%, rgba(139, 92, 246, 0.05) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(6, 182, 212, 0.04) 0%, transparent 60%)',
        }}
      />
    </div>
  );
}
