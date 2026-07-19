'use client';

import React from 'react';
import Link from 'next/link';
import { useGameStore, INITIAL_GAMES } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import {
  Gamepad2, Play, Cpu, Trophy, Terminal, Bell, Users, Clock,
  ArrowRight, Sparkles, Star, ChevronRight, Zap, Coins
} from 'lucide-react';

export default function Home() {
  const { playSelect } = useSound();
  const username = useGameStore((state) => state.username);
  const challenges = useGameStore((state) => state.challenges);
  const highScores = useGameStore((state) => state.highScores);

  // Take first 4 games as featured
  const featuredGames = INITIAL_GAMES.slice(0, 4);
  const trendingGames = INITIAL_GAMES.slice(4, 8);
  const boardGames = INITIAL_GAMES.filter(g => g.genre === 'Board Games' || g.genre === 'Sports');

  const consoles = [
    { name: 'Nintendo NES', desc: '8-Bit Retro Classic', year: 1983, color: 'from-zinc-700 to-zinc-500' },
    { name: 'Super Nintendo', desc: '16-Bit Super Power', year: 1990, color: 'from-purple-800 to-purple-600' },
    { name: 'Game Boy Advance', desc: 'Portable Powerhouse', year: 2001, color: 'from-blue-700 to-indigo-600' },
    { name: 'Sega Genesis', desc: 'High Speed Blast Processing', year: 1988, color: 'from-zinc-900 to-zinc-800' },
    { name: 'Nintendo 64', desc: 'First 3D Polygon Frontiers', year: 1996, color: 'from-red-600 to-green-600' },
    { name: 'PlayStation 1', desc: 'CD-ROM High Fidelity System', year: 1994, color: 'from-gray-400 to-gray-300' }
  ];

  return (
    <div className="flex flex-col gap-12 w-full pb-16">
      
      {/* 1. Animated Hero */}
      <section className="relative glass-panel rounded-3xl p-8 md:p-12 overflow-hidden border border-neon-pink shadow-neon-pink">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,0,127,0.12),transparent_60%)] pointer-events-none" />
        
        <div className="max-w-2xl flex flex-col gap-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-pink/10 border border-neon-pink/30 rounded-full text-neon-pink text-xs font-mono font-bold animate-pulse">
            <Sparkles className="w-3.5 h-3.5" /> LOBBY INTERFACE ONLINE
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight uppercase">
            PLAY EVERY CLASSIC GAME <br className="hidden md:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink text-neon-pink">
              YOU LOVED.
            </span>
          </h1>
          
          <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
            RetroVerse is a premium gaming terminal. Launch 19 built-in classic HTML5 games with glowing vector graphics or load your custom ROM cards to play retro console titles in real time.
          </p>

          <div className="flex flex-wrap gap-4 mt-2">
            <Link
              href="/games"
              onClick={playSelect}
              className="px-8 py-3 rounded-full font-bold uppercase tracking-wider bg-gradient-to-r from-neon-blue to-neon-pink text-white hover:scale-105 active:scale-95 transition-all shadow-neon-pink flex items-center gap-2 text-xs"
            >
              <Play className="w-4 h-4 fill-current" /> PLAY CLASSIC LOBBY
            </Link>
            <Link
              href="/emulator"
              onClick={playSelect}
              className="px-8 py-3 rounded-full font-bold uppercase tracking-wider border border-neon-blue text-neon-blue hover:bg-neon-blue/10 active:scale-95 transition-all shadow-neon-blue flex items-center gap-2 text-xs"
            >
              <Cpu className="w-4 h-4" /> INJECT CUSTOM ROM
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Real-time Telemetry Stats Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'OPERATORS ONLINE', val: '8,421', desc: 'Syncing grid', color: 'text-neon-blue' },
          { label: 'ACTIVE SYSTEM NODES', val: '128', desc: 'CDN edge latency', color: 'text-neon-pink' },
          { label: 'GAMES PLAYED TODAY', val: '3,842', desc: 'Score entries', color: 'text-yellow-400' },
          { label: 'LOBBY HIGHSCORE', val: '4,129k', desc: 'Tetris grandmaster', color: 'text-purple-400' }
        ].map((stat, idx) => (
          <div key={idx} className="glass-panel p-4 rounded-2xl border border-white/5 font-mono text-center">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{stat.label}</p>
            <p className={`text-2xl md:text-3xl font-bold my-1 ${stat.color}`}>{stat.val}</p>
            <p className="text-[9px] text-zinc-600 uppercase">{stat.desc}</p>
          </div>
        ))}
      </section>

      {/* 3. Featured Games Carousel */}
      <section className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-neon-blue" />
            <h2 className="text-lg font-bold uppercase tracking-widest">FEATURED SCHEMATICS</h2>
          </div>
          <Link href="/games" onClick={playSelect} className="text-zinc-500 hover:text-white text-xs flex items-center gap-1 font-mono uppercase">
            All Games <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredGames.map((game) => (
            <Link
              key={game.id}
              href={`/games/${game.id}`}
              onClick={playSelect}
              className="group glass-panel rounded-2xl overflow-hidden border border-white/5 hover:border-neon-blue transition-all flex flex-col hover:shadow-neon-blue"
            >
              {/* Thumbnail backdrop banner */}
              <div className="h-32 w-full bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 flex items-center justify-center relative">
                <Gamepad2 className="w-12 h-12 text-neon-blue opacity-50 group-hover:scale-110 transition-all duration-300" />
                <div className="absolute top-3 right-3 bg-black/60 px-2 py-0.5 rounded text-[9px] font-mono text-zinc-400 border border-white/5 uppercase">
                  {game.genre}
                </div>
              </div>
              <div className="p-4 flex flex-col gap-2">
                <h3 className="font-bold text-white group-hover:text-neon-blue transition-all truncate">{game.name}</h3>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{game.description}</p>
                <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 mt-2 border-t border-white/5 pt-2">
                  <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> {game.rating}</span>
                  <span className="uppercase">{game.difficulty}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Console Section & Challenges Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Middle Column: Console showcase */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-neon-pink" />
            <h2 className="text-lg font-bold uppercase tracking-widest">INJECTOR INTERFACES</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {consoles.map((c, idx) => (
              <Link
                key={idx}
                href="/emulator"
                onClick={playSelect}
                className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-neon-pink transition-all flex flex-col gap-2 group hover:shadow-neon-pink"
              >
                <span className="text-zinc-600 text-[10px] font-mono">CORE ID_0{idx+1}</span>
                <h3 className="font-bold text-white group-hover:text-neon-pink transition-all text-sm">{c.name}</h3>
                <p className="text-xs text-zinc-400">{c.desc}</p>
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 mt-2">
                  <span>RELEASED {c.year}</span>
                  <span className="flex items-center gap-1 text-neon-pink group-hover:translate-x-1 transition-all">
                    BOOT DECK <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right Column: Challenges & Leaderboards */}
        <div className="flex flex-col gap-6">
          
          {/* Daily Missions */}
          <div className="glass-panel p-6 rounded-2xl border border-neon-blue flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Terminal className="w-5 h-5 text-neon-blue" />
              <h2 className="text-sm font-bold uppercase tracking-wider font-mono">DAILY DECK MISSIONS</h2>
            </div>
            
            <div className="space-y-4">
              {challenges.map((ch) => (
                <div key={ch.id} className="flex flex-col gap-2 bg-zinc-950 p-3 rounded border border-white/5">
                  <div className="flex justify-between items-start gap-2">
                    <p className={`text-xs font-semibold ${ch.completed ? 'text-zinc-500 line-through' : 'text-white'}`}>
                      {ch.description}
                    </p>
                    {ch.completed && (
                      <span className="text-[8px] bg-green-500/10 text-green-500 border border-green-500/20 px-1.5 py-0.5 rounded uppercase font-mono">
                        SYNCED
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono mt-1">
                    <span className="text-zinc-500">BOUNTY:</span>
                    <span className="flex items-center gap-2">
                      <span className="text-neon-blue flex items-center gap-0.5">+{ch.xpReward}xp</span>
                      <span className="text-yellow-400 flex items-center gap-0.5">+{ch.coinsReward}c</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Leaderboard Preview */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono border-b border-white/5 pb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-400" /> HALL OF OPERATORS
            </h3>
            
            <div className="space-y-3 font-mono text-xs">
              {[
                { rank: 1, name: 'ByteMaster_99', score: '1,429k pts', color: 'text-yellow-400' },
                { rank: 2, name: 'GridStalker', score: '984k pts', color: 'text-zinc-300' },
                { rank: 3, name: 'NetRunner_01', score: '820k pts', color: 'text-amber-600' },
                { rank: 4, name: 'ChipCollector', score: '674k pts', color: 'text-zinc-500' }
              ].map((leader) => (
                <div key={leader.rank} className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <span className={`w-4 font-bold ${leader.color}`}>#{leader.rank}</span>
                    <span className="text-zinc-300">{leader.name}</span>
                  </span>
                  <span className="text-zinc-500">{leader.score}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
