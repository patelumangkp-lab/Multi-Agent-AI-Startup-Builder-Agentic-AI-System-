'use client';

import dynamic from 'next/dynamic';

// Dynamically import the background to avoid SSR issues
const AuthBackground3D = dynamic(
  () => import('@/components/auth/AuthBackground3D'),
  { ssr: false }
);

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* ══════ Animated Particle Mesh Background ══════ */}
      <AuthBackground3D />

      {/* ══════ Subtle atmospheric overlay ══════ */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 50% 50%, rgba(5, 8, 22, 0.1) 0%, rgba(5, 8, 22, 0.35) 100%)
          `,
          zIndex: 2,
        }}
      />

      {/* ══════ Scanline effect ══════ */}
      <div className="scanline" />

      {/* ══════ Content ══════ */}
      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}
