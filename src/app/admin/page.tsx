'use client';

import React, { useState } from 'react';
import { useGameStore, INITIAL_GAMES } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import {
  Settings, Users, MessageSquare, BarChart3, ShieldCheck,
  TrendingUp, Trash2, Heart, RefreshCw, AlertTriangle
} from 'lucide-react';

export default function AdminPanel() {
  const { playSelect } = useSound();
  
  // Zustand State
  const comments = useGameStore((state) => state.comments);
  const deleteComment = (id: string) => {
    useGameStore.setState((state) => ({
      comments: state.comments.filter((c) => c.id !== id)
    }));
  };

  // Local state
  const [activeTab, setActiveTab] = useState<'analytics' | 'comments' | 'requests'>('analytics');
  const [gameRequests, setGameRequests] = useState([
    { id: 1, title: 'Mega Man DX', console: 'NES', votes: 142, status: 'approved' },
    { id: 2, title: 'Super Mario World', console: 'SNES', votes: 98, status: 'pending' },
    { id: 3, title: 'Sonic The Hedgehog', console: 'Sega Genesis', votes: 120, status: 'pending' }
  ]);

  const handleVote = (id: number) => {
    playSelect();
    setGameRequests(prev => prev.map(r => r.id === id ? { ...r, votes: r.votes + 1 } : r));
  };

  return (
    <div className="flex flex-col gap-8 pb-16">
      
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink">
          CORE ANALYTICS
        </h2>
        <p className="text-xs text-zinc-500 font-mono">SYSTEM MONITOR AND DECISION DECK</p>
      </div>

      {/* Tabs Row */}
      <div className="flex gap-4 border-b border-white/5 pb-2 font-mono text-xs">
        {[
          { id: 'analytics', label: 'TELEMETRY GRAPH', icon: BarChart3 },
          { id: 'comments', label: 'MODERATION LOG', icon: MessageSquare },
          { id: 'requests', label: 'MODULE REQUESTS', icon: ShieldCheck }
        ].map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playSelect();
                setActiveTab(tab.id as any);
              }}
              className={`flex items-center gap-2 pb-2 transition-all border-b-2 uppercase font-bold tracking-wider ${
                active
                  ? 'border-neon-blue text-neon-blue'
                  : 'border-transparent text-zinc-500 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Output viewport */}
      <div className="w-full">
        {activeTab === 'analytics' && (
          <div className="flex flex-col gap-6">
            
            {/* Top Cards row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="glass-panel p-5 rounded-xl border border-white/5">
                <span className="text-[9px] text-zinc-500 font-mono uppercase">TOTAL USERS SYNCED</span>
                <p className="text-2xl font-bold text-white mt-1">42,910</p>
                <span className="text-[8px] text-green-500 font-mono flex items-center gap-0.5 mt-1">
                  <TrendingUp className="w-3 h-3" /> +12% INCREASE WEEKLY
                </span>
              </div>
              <div className="glass-panel p-5 rounded-xl border border-white/5">
                <span className="text-[9px] text-zinc-500 font-mono uppercase">EMULATOR CORES RUNS</span>
                <p className="text-2xl font-bold text-white mt-1">112,084</p>
                <span className="text-[8px] text-zinc-600 font-mono mt-1 block">ACTIVE INJECT DATA</span>
              </div>
              <div className="glass-panel p-5 rounded-xl border border-white/5">
                <span className="text-[9px] text-zinc-500 font-mono uppercase">SYSTEM ERROR LOGS</span>
                <p className="text-2xl font-bold text-neon-pink mt-1">0 ERROR</p>
                <span className="text-[8px] text-neon-blue font-mono mt-1 block">ALL NODES SECURE</span>
              </div>
            </div>

            {/* SVG Graph chart */}
            <div className="glass-panel p-6 rounded-2xl border border-neon-blue flex flex-col gap-4">
              <h3 className="text-xs font-bold font-mono text-neon-blue uppercase tracking-widest">LOBBY CPU TELEMETRY (PLAY TIMES)</h3>
              
              <div className="w-full h-64 relative bg-zinc-950/60 rounded-xl overflow-hidden p-4 border border-zinc-900 flex flex-col justify-between">
                
                {/* SVG path chart representation */}
                <svg className="w-full h-full absolute inset-0 pt-8 px-2" viewBox="0 0 500 100" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="500" y2="20" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                  <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                  <line x1="0" y1="80" x2="500" y2="80" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                  
                  {/* Neon Glow Chart Path */}
                  <path
                    d="M 0 80 Q 50 60 100 70 T 200 40 T 300 30 T 400 45 T 500 20"
                    fill="none"
                    stroke="#00f0ff"
                    strokeWidth="3"
                    className="drop-shadow-[0_0_8px_#00f0ff]"
                  />
                  <path
                    d="M 0 80 Q 50 60 100 70 T 200 40 T 300 30 T 400 45 T 500 20 L 500 100 L 0 100 Z"
                    fill="url(#gradient)"
                    opacity="0.1"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#00f0ff" />
                      <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Y Axis labels */}
                <div className="h-full flex flex-col justify-between text-[8px] font-mono text-zinc-600 relative z-10 select-none">
                  <span>100% BAND</span>
                  <span>50% LOAD</span>
                  <span>0% COMP</span>
                </div>

                {/* X Axis labels */}
                <div className="flex justify-between text-[8px] font-mono text-zinc-600 border-t border-white/5 pt-2 relative z-10 select-none">
                  <span>00:00 SYNC</span>
                  <span>06:00 SCAN</span>
                  <span>12:00 NODE</span>
                  <span>18:00 HIGH</span>
                  <span>24:00 SYNC</span>
                </div>

              </div>
            </div>

          </div>
        )}

        {activeTab === 'comments' && (
          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
            <h3 className="text-xs font-bold font-mono text-zinc-400 uppercase tracking-widest border-b border-white/5 pb-3">MODERATION MATRIX</h3>
            
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-center text-zinc-600 text-xs font-mono py-10 uppercase">NO COMMENTS LOADED IN SYSTEM STORAGE</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex justify-between items-center bg-zinc-950 p-4 rounded border border-white/5 hover:border-neon-pink/20 transition-all gap-4">
                    <div className="font-mono text-[10px]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white uppercase">{c.username}</span>
                        <span className="text-zinc-600">SECTOR: {c.gameId} • {c.date}</span>
                      </div>
                      <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed">{c.text}</p>
                    </div>

                    <button
                      onClick={() => {
                        playSelect();
                        deleteComment(c.id);
                      }}
                      className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded transition-all shrink-0"
                      title="Shatter comment node"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
            <h3 className="text-xs font-bold font-mono text-zinc-400 uppercase tracking-widest border-b border-white/5 pb-3">MODULE REGISTRY REQUESTS</h3>
            
            <div className="space-y-4">
              {gameRequests.map((req) => (
                <div key={req.id} className="flex justify-between items-center bg-zinc-950 p-4 rounded border border-white/5 font-mono text-[10px]">
                  <div>
                    <h4 className="font-bold text-white uppercase text-xs">{req.title}</h4>
                    <span className="text-zinc-500 uppercase mt-0.5 block">SYSTEM: {req.console} • STATUS: {req.status}</span>
                  </div>

                  <button
                    onClick={() => handleVote(req.id)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-neon-blue/10 text-neon-blue border border-neon-blue/20 hover:border-neon-blue rounded transition-all"
                  >
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span>{req.votes} VOTES</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
