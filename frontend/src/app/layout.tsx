import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import CinematicLogoBackground from "@/components/ui/CinematicLogoBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "AI Startup OS — AI-Powered Startup Operating System",
  description: "Build, analyze, and scale your startup with multi-agent AI intelligence. Real-time execution, investor-grade reports, and interactive analytics.",
  keywords: "AI, startup, operating system, multi-agent, business plan, analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full dark`}
    >
      <body className="min-h-full flex flex-col bg-[#0A0A0F] text-slate-200 antialiased" style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        <CinematicLogoBackground />
        <div className="relative z-10 w-full h-full flex flex-col flex-1">
          {children}
        </div>
      </body>
    </html>
  );
}
