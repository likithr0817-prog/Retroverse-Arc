'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGameStore } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import { toggleCrt } from '@/components/CRTOverlay';
import CRTOverlay from '@/components/CRTOverlay';
import MouseEffect from '@/components/MouseEffect';
import AIHelper from '@/components/AIHelper';
import ThemeProvider from '@/components/ThemeProvider';
import {
  Gamepad2, User as UserIcon, Settings, Terminal, LayoutDashboard,
  Tv, Volume2, VolumeX, Menu, X, Coins, Zap, Trophy, Flame
} from 'lucide-react';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isPlaying, volume, toggleMusic, changeVolume, playSelect } = useSound();
  
  // Zustand store properties
  const username = useGameStore((state) => state.username);
  const level = useGameStore((state) => state.level);
  const xp = useGameStore((state) => state.xp);
  const coins = useGameStore((state) => state.coins);
  const claimDaily = useGameStore((state) => state.claimDailyReward);
  const loginStreak = useGameStore((state) => state.loginStreak);

  // Local UI states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Claim daily reward automatically on load
  useEffect(() => {
    if (!mounted) return;
    const claimRes = claimDaily();
    if (claimRes.success) {
      alert(`DAILY SYSTEM SYNCED! STREAK: ${loginStreak} DAYS. REWARDED +${claimRes.coins} COINS AND +${claimRes.xp} XP!`);
    }
  }, [claimDaily, loginStreak, mounted]);

  const navLinks = [
    { href: '/', label: 'ARCADE LOBBY', icon: Gamepad2 },
    { href: '/games', label: 'ALL SCHEMATICS', icon: Terminal },
    { href: '/emulator', label: 'SYSTEM INJECTOR', icon: Tv },
    { href: '/dashboard', label: 'DATA PAD', icon: LayoutDashboard },
    { href: '/admin', label: 'CORE ANALYTICS', icon: Settings }
  ];

  if (!mounted) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-zinc-950 font-mono z-50 text-neon-blue">
        <div className="w-10 h-10 border-2 border-neon-blue border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-[10px] uppercase tracking-widest animate-pulse">SYNCING DECK TERMINAL CORE...</span>
      </div>
    );
  }

  return (
    <ThemeProvider>
      {/* Background Neon Grid Backdrop */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none bg-[#09090b] z-0">
        <div className="absolute inset-x-0 bottom-0 h-[250px] synthwave-grid-bg opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b] opacity-80" />
      </div>

      {/* Screen Overlay components */}
      <CRTOverlay />
      <MouseEffect />
      <AIHelper />

      {/* Global Interface container */}
      <div className="relative z-10 flex flex-col min-h-screen text-white">
        
        {/* Header Bar */}
        <header className="sticky top-0 z-30 w-full border-b border-neon-blue/20 bg-zinc-950/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            
            {/* Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-1 rounded text-zinc-400 hover:text-white md:hidden transition-all"
              >
                <Menu className="w-6 h-6" />
              </button>
              <Link href="/" className="flex items-center gap-2 group" onClick={playSelect}>
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-blue to-neon-pink flex items-center justify-center font-bold text-lg shadow-neon-pink group-hover:scale-105 transition-all">
                  R
                </div>
                <span className="font-extrabold tracking-widest text-lg text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink group-hover:text-neon-blue transition-all uppercase">
                  RETROVERSE
                </span>
              </Link>
            </div>

            {/* Middle: Theme/Sound Utilities */}
            <div className="hidden md:flex items-center gap-6">
              {/* Music Widget */}
              <div className="flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-1.5 rounded-full text-xs font-mono">
                <button
                  onClick={toggleMusic}
                  className="text-neon-pink hover:scale-110 active:scale-95 transition-all"
                  title="Synthesize Beat"
                >
                  {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">SYNTH_CORE</span>
              </div>

              {/* CRT Monitor Effect Trigger */}
              <button
                onClick={() => {
                  playSelect();
                  toggleCrt();
                }}
                className="px-3.5 py-1.5 rounded-full border border-neon-blue/40 text-neon-blue text-[10px] uppercase font-mono hover:bg-neon-blue/10 active:scale-95 transition-all tracking-wider shadow-neon-blue"
              >
                TOGGLE CRT SCANLINES
              </button>
            </div>

            {/* Right Side: Player Profile Summary */}
            <div className="flex items-center gap-4 bg-zinc-900/60 border border-white/5 px-4 py-1.5 rounded-full select-none">
              <div className="flex items-center gap-1.5" title="Login Streak">
                <Flame className="w-4 h-4 text-neon-pink" />
                <span className="text-xs font-bold text-white font-mono">{loginStreak}d</span>
              </div>
              <div className="flex items-center gap-1.5" title="Decrypted Coins">
                <Coins className="w-4 h-4 text-yellow-400" />
                <span className="text-xs font-bold text-white font-mono">{coins}</span>
              </div>
              <div className="h-4 w-px bg-white/10" />
              <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-all" onClick={playSelect}>
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-bold tracking-wide truncate max-w-[100px]">{username}</p>
                  <p className="text-[8px] font-mono text-neon-blue uppercase">LEVEL {level}</p>
                </div>
                <div className="w-7 h-7 rounded-full bg-neon-blue/10 border border-neon-blue flex items-center justify-center text-xs font-bold text-neon-blue">
                  {username.charAt(0).toUpperCase()}
                </div>
              </Link>
            </div>

          </div>
        </header>

        {/* Workspace Layout */}
        <div className="flex-1 max-w-7xl w-full mx-auto flex">
          
          {/* Desktop Left Sidebar */}
          <aside className="hidden md:flex flex-col w-64 border-r border-white/5 p-4 gap-2 shrink-0">
            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest px-3 mb-2">INTERFACE SELECT</p>
            {navLinks.map((link) => {
              const active = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={playSelect}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border ${
                    active
                      ? 'bg-neon-pink/10 border-neon-pink/30 text-neon-pink shadow-neon-pink'
                      : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </aside>

          {/* Mobile Drawer Sidebar */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-40 flex md:hidden bg-black/80 backdrop-blur-md">
              <div className="w-64 bg-zinc-950 p-6 flex flex-col gap-4 border-r border-neon-blue/20">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-extrabold text-neon-blue tracking-widest text-xs uppercase font-mono">MENU MODULE</span>
                  <button
                    onClick={() => {
                      playSelect();
                      setSidebarOpen(false);
                    }}
                    className="p-1 rounded text-zinc-400 hover:text-white transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {navLinks.map((link) => {
                  const active = pathname === link.href;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => {
                        playSelect();
                        setSidebarOpen(false);
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border ${
                        active
                          ? 'bg-neon-pink/10 border-neon-pink/30 text-neon-pink'
                          : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
                <div className="mt-auto pt-6 border-t border-white/5 space-y-4">
                  {/* CRT overlay switch mobile */}
                  <button
                    onClick={() => {
                      playSelect();
                      toggleCrt();
                    }}
                    className="w-full py-2.5 rounded-xl border border-neon-blue/40 text-neon-blue text-xs uppercase font-mono text-center hover:bg-neon-blue/10 transition-all"
                  >
                    SCANLINES EFFECT
                  </button>

                  <button
                    onClick={toggleMusic}
                    className="w-full py-2.5 rounded-xl border border-neon-pink/40 text-neon-pink text-xs uppercase font-mono text-center hover:bg-neon-pink/10 transition-all"
                  >
                    {isPlaying ? 'PAUSE AMBIENT AUDIO' : 'START RETRO AUDIO'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Core Page Output viewport */}
          <main className="flex-1 p-4 md:p-8 overflow-x-hidden min-h-[calc(100vh-4rem)]">
            {children}
          </main>

        </div>

        {/* Global Footer */}
        <footer className="border-t border-white/5 bg-zinc-950/40 py-6 text-center text-xs text-zinc-600 font-mono tracking-wider">
          <p>© {new Date().getFullYear()} RETROVERSE MODULE SYSTEM. ALL CONSOLE DECK LOGS SECURED.</p>
        </footer>

      </div>
    </ThemeProvider>
  );
}
