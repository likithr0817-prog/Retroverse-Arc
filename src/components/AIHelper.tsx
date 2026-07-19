'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useGameStore, INITIAL_GAMES } from '@/store/useGameStore';
import { MessageSquare, Send, X, Bot, User, Sparkles } from 'lucide-react';
import { useSound } from '@/hooks/useSound';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

export default function AIHelper() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: 'SYSTEM BOOTED. I AM RETRO_AI v1.0. PROMPT ME FOR GAME TIPS, CHEATS, OR PERSONALIZED RECOMMENDATIONS.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const { playSelect } = useSound();
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const getAIResponse = (userText: string) => {
    const text = userText.toLowerCase();
    
    // 1. Check for recommendations
    if (text.includes('recommend') || text.includes('suggest') || text.includes('what should i play') || text.includes('best game')) {
      const topRated = [...INITIAL_GAMES].sort((a, b) => b.rating - a.rating).slice(0, 3);
      const recs = topRated.map(g => `${g.name} (${g.genre} - ${g.rating}★)`).join(', ');
      return `RECOMMENDED SYSTEM LINKAGES: I suggest playing ${recs}. They are currently registering top activity ratings in the lobby database!`;
    }

    // 2. Check for cheats/hacks
    if (text.includes('cheat') || text.includes('hack') || text.includes('code') || text.includes('konami')) {
      return `CHEAT LOG LOADED: Try entering the legendary Konami code on the deck: '↑ ↑ ↓ ↓ ← → ← → B A' to unlock hidden configurations in classic emulators! In Tetris Neon, try rotation slides at the last millisecond to slide pieces underneath ledges (T-Spin!).`;
    }

    // 3. Game specific hints
    if (text.includes('snake')) {
      return `SNAKE STRATEGY INJECTED: Keep close to the grid perimeter to maximize your turning margin. Do not chase food directly through your body folds; wrap around instead.`;
    }
    if (text.includes('tetris')) {
      return `TETRIS PROTOCOL: Keep your stacks flat, leaving only the rightmost column empty for 4-line clearing (Tetris) using the long line block.`;
    }
    if (text.includes('pacman') || text.includes('maze')) {
      return `MAZE HACK DIRECTIVE: Ghosts follow specific paths. The red daemon (Blinky) chases you directly, whereas pink (Pinky) tries to cut you off. Use this to steer them in loops!`;
    }
    if (text.includes('dino') || text.includes('runner')) {
      return `VOXEL RUNNER DRIFT: Obstacle speeds scale exponentially. Time your jumps early, and tap Down arrow to snap back to the ground faster after jumping over flying drone obstacles.`;
    }

    // 4. Default retro chatter
    return `RETRO PROTOCOL ENCRYPTION: Did you know Pac-Man was originally named Puckman in 1980? I can recommend games by genre (try typing 'puzzle' or 'arcade') or supply strategic data logs!`;
  };

  const handleSend = () => {
    if (!input.trim()) return;
    playSelect();

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // AI thinking delay
    setTimeout(() => {
      const replyText = getAIResponse(input);
      const aiMsg: Message = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="w-[330px] md:w-[360px] h-[450px] rounded-2xl glass-panel border border-neon-blue flex flex-col overflow-hidden mb-4 shadow-neon-blue">
          {/* Header */}
          <div className="bg-zinc-950 p-4 border-b border-neon-blue flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-neon-blue" />
              <div>
                <h4 className="font-bold text-xs text-white uppercase tracking-wider">RETRO_AI v1.0</h4>
                <p className="text-[9px] text-neon-blue font-mono uppercase animate-pulse">ON-LINE COGNITIVE UNIT</p>
              </div>
            </div>
            <button
              onClick={() => {
                playSelect();
                setIsOpen(false);
              }}
              className="p-1 rounded text-zinc-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/60 font-mono text-[11px] leading-relaxed">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border ${
                    msg.sender === 'user' ? 'border-neon-pink bg-neon-pink/10' : 'border-neon-blue bg-neon-blue/10'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <User className="w-3.5 h-3.5 text-neon-pink" />
                  ) : (
                    <Bot className="w-3.5 h-3.5 text-neon-blue" />
                  )}
                </div>
                <div
                  className={`p-3 rounded-xl border ${
                    msg.sender === 'user'
                      ? 'border-neon-pink/20 bg-neon-pink/5 text-neon-pink'
                      : 'border-neon-blue/20 bg-neon-blue/5 text-zinc-300'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span className="block text-[8px] text-zinc-600 mt-1.5 text-right">{msg.timestamp}</span>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-zinc-950 border-t border-white/5 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              placeholder="ASK RETRO_AI FOR RECOMMENDATIONS..."
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white placeholder-zinc-600 text-xs focus:outline-none focus:border-neon-blue transition-all"
            />
            <button
              onClick={handleSend}
              className="p-2 bg-neon-blue hover:bg-neon-blue/80 text-black rounded-lg transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => {
          playSelect();
          setIsOpen(!isOpen);
        }}
        className="w-14 h-14 rounded-full bg-gradient-to-r from-neon-blue to-neon-pink flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all shadow-neon-pink relative group"
      >
        <Sparkles className="w-6 h-6 animate-pulse" />
        <span className="absolute right-16 scale-0 group-hover:scale-100 bg-zinc-950 text-neon-blue border border-neon-blue px-3 py-1 rounded text-[10px] font-mono whitespace-nowrap tracking-wider uppercase transition-all duration-200">
          PROMPT RETRO_AI
        </span>
      </button>
    </div>
  );
}
