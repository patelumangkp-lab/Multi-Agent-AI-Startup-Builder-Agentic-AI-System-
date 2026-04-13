'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { PageSkeleton } from '@/components/ui/LoadingSkeleton';
import SpatialBackground from '@/components/ui/SpatialBackground';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, loadSession } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050816]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl animate-pulse-glow flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6, #06B6D4)' }}
          >
            <svg className="w-7 h-7 text-white animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M13 2L3 14h9l-1 10 10-12h-9l1-10z" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-slate-300 text-sm font-medium">Initializing Command Center</p>
            <p className="text-slate-500 text-xs mt-1 font-mono">Loading neural interfaces...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <PageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-transparent relative overflow-hidden">
      {/* 3D Spatial Background */}
      <SpatialBackground />

      {/* Scanline — multi-color */}
      <div className="scanline" />

      <div className="relative z-10 flex">
        <Sidebar />
        <div className="ml-[260px] flex flex-col min-h-screen w-full transition-all duration-300">
          <TopNav />
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
