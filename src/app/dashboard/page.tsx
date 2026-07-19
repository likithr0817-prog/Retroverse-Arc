'use client';

import React from 'react';
import Link from 'next/link';
import { useGameStore, INITIAL_GAMES } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import {
  User as UserIcon, Coins, Zap, Trophy, Shield,
  Gamepad2, Star, ShoppingBag, Eye, Lock, CheckCircle, Database
} from 'lucide-react';

export default function UserDashboard() {
  const { playSelect, playPowerup } = useSound();

  // Zustand State
  const username = useGameStore((state) => state.username);
  const setUsername = useGameStore((state) => state.setUsername);
  const level = useGameStore((state) => state.level);
  const xp = useGameStore((state) => state.xp);
  const coins = useGameStore((state) => state.coins);
  const currentTheme = useGameStore((state) => state.currentTheme);
  const setTheme = useGameStore((state) => state.setTheme);
  
  const favorites = useGameStore((state) => state.favorites);
  const recentlyPlayed = useGameStore((state) => state.recentlyPlayed);
  const achievements = useGameStore((state) => state.achievements);
  const unlockedAvatars = useGameStore((state) => state.unlockedAvatars);
  const unlockedThemes = useGameStore((state) => state.unlockedThemes);
  const purchaseItem = useGameStore((state) => state.purchaseItem);
  const activeAvatar = useGameStore((state) => state.avatar);
  const setAvatar = (av: string) => useGameStore.setState({ avatar: av });

  // Shop configurations
  const shopAvatars = [
    { id: 'neon_cyber_hacker', name: 'Cyber Hacker', cost: 100, icon: '👾' },
    { id: 'glitch_hologram', name: 'Glitch Hologram', cost: 150, icon: '🌐' },
    { id: 'neon_cyber_samurai', name: 'Neo Samurai', cost: 200, icon: '⚔️' },
    { id: 'coin_king', name: 'Coin King', cost: 500, icon: '👑' }
  ];

  const shopThemes = [
    { id: 'arcade', name: 'Retro Arcade', cost: 150, desc: 'Golden era arcade styling' },
    { id: 'matrix', name: 'Matrix Terminal', cost: 200, desc: 'Pure hacker green matrix screen' },
    { id: 'pixel', name: 'Classic Pocket', cost: 250, desc: 'Vintage Game Boy shades' },
    { id: 'light', name: 'Neon Light', cost: 100, desc: 'High brightness tech colors' }
  ];

  const handlePurchase = (item: any, type: 'avatar' | 'theme') => {
    playSelect();
    const success = purchaseItem(item.id, item.cost, type);
    if (success) {
      playPowerup();
      alert(`PURCHASE SYSTEM COMMITTED: ${item.name} UNLOCKED!`);
    } else {
      alert(`PURCHASE REFUSED: INSUFFICIENT RETRO COINS.`);
    }
  };

  const handleThemeApply = (themeId: string) => {
    playSelect();
    setTheme(themeId);
  };

  const handleAvatarApply = (avatarId: string) => {
    playSelect();
    setAvatar(avatarId);
  };

  // Convert recently played ids to game objects
  const recentGames = recentlyPlayed
    .map(id => INITIAL_GAMES.find(g => g.id === id))
    .filter(g => g !== undefined) as typeof INITIAL_GAMES;

  return (
    <div className="flex flex-col gap-8 pb-16">
      
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink">
          DATA PAD
        </h2>
        <p className="text-xs text-zinc-500 font-mono">PLAYER DATA LOG AND UPGRADES PANEL</p>
      </div>

      {/* Grid: 1. Profile Panel & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Player Card */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-neon-blue flex flex-col gap-6 relative">
            
            {/* Hologram details */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full border-2 border-neon-blue bg-neon-blue/10 flex items-center justify-center text-3xl shadow-neon-blue">
                {activeAvatar === 'cyber_punk_guy' ? '👤' : 
                 activeAvatar === 'cyber_punk_girl' ? '👩‍🎤' : 
                 shopAvatars.find(a => a.id === activeAvatar)?.icon || '👤'}
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-transparent border-b border-zinc-800 focus:border-neon-blue focus:outline-none font-bold text-lg text-white w-full uppercase tracking-wider font-mono"
                  title="Rename Operator"
                />
                <span className="text-[10px] text-zinc-500 font-mono block mt-1">OPERATOR NET ID</span>
              </div>
            </div>

            {/* Level and XP progress bar */}
            <div className="flex flex-col gap-2 font-mono text-xs">
              <div className="flex justify-between font-bold">
                <span>SYSTEM LEVEL: {level}</span>
                <span className="text-neon-blue">{xp} / {level * 1000} XP</span>
              </div>
              <div className="w-full bg-zinc-950 rounded-full h-2.5 overflow-hidden border border-white/5">
                <div
                  className="bg-gradient-to-r from-neon-blue to-neon-pink h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (xp / (level * 1000)) * 100)}%` }}
                />
              </div>
            </div>

            {/* Stats list */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 mt-2 font-mono text-[10px] text-zinc-500 uppercase">
              <div className="bg-zinc-950 p-3 rounded border border-white/5 text-center">
                <span>COINS BALANCE</span>
                <span className="block text-xl font-bold text-yellow-400 mt-1 flex items-center justify-center gap-1">
                  <Coins className="w-4 h-4" /> {coins}
                </span>
              </div>
              <div className="bg-zinc-950 p-3 rounded border border-white/5 text-center">
                <span>SECTORS PLAYED</span>
                <span className="block text-xl font-bold text-neon-pink mt-1">{recentlyPlayed.length} SECTORS</span>
              </div>
            </div>

            {/* Cloud Sync info */}
            <div className="flex items-center gap-2.5 bg-neon-blue/10 border border-neon-blue/20 p-3 rounded-lg text-[10px] font-mono text-zinc-400">
              <Database className="w-5 h-5 text-neon-blue shrink-0" />
              <div>
                <span className="font-bold text-neon-blue block uppercase">LOCAL-FIRST STORAGE ACTIVE</span>
                <span>Profiles, ROMs, and scores are syncing locally. Inject Supabase keys to connect cloud databases.</span>
              </div>
            </div>

          </div>

          {/* Quick List Favorites */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
            <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-zinc-500">FAVORITE CHIPS</h3>
            <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto pr-1">
              {favorites.length === 0 ? (
                <p className="text-zinc-600 text-xs font-mono py-6 text-center uppercase">NO FAVORITES SAVED</p>
              ) : (
                favorites.map(fid => {
                  const g = INITIAL_GAMES.find(game => game.id === fid);
                  if (!g) return null;
                  return (
                    <Link
                      key={g.id}
                      href={`/games/${g.id}`}
                      onClick={playSelect}
                      className="flex justify-between items-center bg-zinc-950 p-2.5 rounded border border-white/5 hover:border-neon-blue transition-all"
                    >
                      <span className="text-xs font-bold text-white truncate">{g.name}</span>
                      <span className="text-[10px] text-zinc-500 font-mono uppercase">{g.genre}</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Columns: Achievements & Upgrades */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Achievements shelf */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono border-b border-white/5 pb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-400" /> ACHIEVEMENT BADGES
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`flex gap-3 p-3 rounded-xl border transition-all ${
                    ach.unlocked
                      ? 'bg-neon-pink/5 border-neon-pink/20 text-white'
                      : 'bg-zinc-950/40 border-zinc-900 text-zinc-600'
                  }`}
                >
                  <div className="text-2xl shrink-0 select-none">
                    {ach.unlocked ? ach.icon : '🔒'}
                  </div>
                  <div className="font-mono text-[10px]">
                    <h4 className={`font-bold ${ach.unlocked ? 'text-neon-pink' : 'text-zinc-500'}`}>{ach.title}</h4>
                    <p className="text-[9px] text-zinc-500 mt-0.5">{ach.description}</p>
                    {ach.unlocked && (
                      <span className="text-[8px] text-neon-blue block mt-1 uppercase">UNLOCKED (+{ach.coinsReward} coins)</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upgrades Shop */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-6">
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono border-b border-white/5 pb-3 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-neon-blue" /> UPGRADES SHOP
            </h3>
            
            {/* Buy Avatars */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest font-mono">AVATARS SYSTEM</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {shopAvatars.map((av) => {
                  const unlocked = unlockedAvatars.includes(av.id);
                  const active = activeAvatar === av.id;

                  return (
                    <div key={av.id} className="bg-zinc-950 p-4 rounded-xl border border-white/5 flex flex-col items-center gap-2">
                      <span className="text-3xl">{av.icon}</span>
                      <span className="text-[10px] font-bold font-mono text-center text-white">{av.name}</span>
                      
                      {unlocked ? (
                        <button
                          onClick={() => handleAvatarApply(av.id)}
                          className={`w-full py-1 text-[9px] font-bold uppercase rounded font-mono ${
                            active
                              ? 'bg-neon-pink text-white'
                              : 'bg-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {active ? 'APPIED' : 'EQUIP'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePurchase(av, 'avatar')}
                          className="w-full py-1 bg-neon-blue text-black hover:bg-neon-blue/80 text-[9px] font-extrabold uppercase rounded font-mono flex items-center justify-center gap-0.5"
                        >
                          <Coins className="w-3 h-3" /> {av.cost}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Buy Themes */}
            <div className="flex flex-col gap-3 mt-4">
              <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest font-mono">UI THEMES MODULE</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {shopThemes.map((th) => {
                  const unlocked = unlockedThemes.includes(th.id) || th.id === 'cyberpunk'; // default unlocked
                  const active = currentTheme === th.id;

                  return (
                    <div key={th.id} className="bg-zinc-950 p-4 rounded-xl border border-white/5 flex justify-between items-center gap-4">
                      <div>
                        <h5 className="text-[11px] font-bold text-white uppercase font-mono">{th.name}</h5>
                        <p className="text-[9px] text-zinc-500 mt-0.5 font-mono">{th.desc}</p>
                      </div>

                      {unlocked ? (
                        <button
                          onClick={() => handleThemeApply(th.id)}
                          className={`px-4 py-1.5 text-[9px] font-bold uppercase rounded font-mono shrink-0 ${
                            active
                              ? 'bg-neon-blue text-black'
                              : 'bg-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {active ? 'ACTIVE' : 'RUN'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePurchase(th, 'theme')}
                          className="px-4 py-1.5 bg-neon-pink text-white hover:bg-neon-pink/85 text-[9px] font-bold uppercase rounded font-mono flex items-center gap-1 shrink-0"
                        >
                          <Coins className="w-3.5 h-3.5" /> {th.cost}
                        </button>
                      )}
                    </div>
                  );
                })}
                
                {/* Default Cyberpunk theme option */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-white/5 flex justify-between items-center gap-4">
                  <div>
                    <h5 className="text-[11px] font-bold text-white uppercase font-mono">CYBERPUNK GLOW</h5>
                    <p className="text-[9px] text-zinc-500 mt-0.5 font-mono">Default neon layout</p>
                  </div>
                  <button
                    onClick={() => handleThemeApply('cyberpunk')}
                    className={`px-4 py-1.5 text-[9px] font-bold uppercase rounded font-mono shrink-0 ${
                      currentTheme === 'cyberpunk'
                        ? 'bg-neon-blue text-black'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {currentTheme === 'cyberpunk' ? 'ACTIVE' : 'RUN'}
                  </button>
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
