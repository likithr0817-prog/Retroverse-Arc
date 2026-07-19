'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { useGameStore, INITIAL_GAMES } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import GamePlayContainer from '@/components/games/GamePlayContainer';
import { Star, MessageSquare, Trophy, Calendar, Sparkles, ChevronLeft } from 'lucide-react';

export default function GamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id: gameId } = use(params);
  const { playSelect } = useSound();
  
  // Find current game details
  const game = INITIAL_GAMES.find((g) => g.id === gameId);

  // Zustand State
  const allComments = useGameStore((state) => state.comments);
  const addComment = useGameStore((state) => state.addComment);
  const highScores = useGameStore((state) => state.highScores);

  // Memoize filtered comments to prevent infinite re-renders in Zustand/React 19
  const comments = React.useMemo(() => {
    return allComments.filter((c) => c.gameId === gameId);
  }, [allComments, gameId]);

  // Local review input states
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);

  if (!game) {
    return (
      <div className="text-center py-20 text-red-500 font-bold uppercase tracking-wider">
        <h2>DECK FAILURE: DATA BLOCK NOT FOUND</h2>
        <Link href="/games" className="text-neon-blue mt-4 underline inline-block text-xs font-mono">BACK TO DIRECTORY</Link>
      </div>
    );
  }

  const highScore = highScores[gameId] || 0;

  // Suggest 3 similar games (excluding current one)
  const similarGames = INITIAL_GAMES.filter(g => g.id !== gameId && g.genre === game.genre).slice(0, 3);
  const fallbackSimilar = similarGames.length > 0 ? similarGames : INITIAL_GAMES.filter(g => g.id !== gameId).slice(0, 3);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    playSelect();
    addComment(gameId, reviewText, rating);
    setReviewText('');
    setRating(5);
  };

  return (
    <div className="flex flex-col gap-8 pb-16">
      
      {/* Back button */}
      <div>
        <Link
          href="/games"
          onClick={playSelect}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white font-mono uppercase tracking-wider transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> Exit to lobby
        </Link>
      </div>

      {/* Main Game Interface Container */}
      <section>
        <GamePlayContainer gameId={gameId} />
      </section>

      {/* Details deck split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Game Meta details & comments */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Game Schematics Profile */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">{game.name} SYSTEM PROFILE</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">{game.description}</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/5 pt-4 mt-2 font-mono text-[10px] text-zinc-400 uppercase">
              <div>
                <span className="block text-zinc-600">GENRE CODE</span>
                <span className="font-semibold text-white">{game.genre}</span>
              </div>
              <div>
                <span className="block text-zinc-600">SOURCE YEAR</span>
                <span className="font-semibold text-white">{game.year}</span>
              </div>
              <div>
                <span className="block text-zinc-600">RATING RAMP</span>
                <span className="font-semibold text-neon-pink flex items-center gap-0.5">
                  <Star className="w-3.5 h-3.5 fill-neon-pink text-neon-pink" /> {game.rating}
                </span>
              </div>
              <div>
                <span className="block text-zinc-600">LOBBY PLAYS</span>
                <span className="font-semibold text-white">{game.plays} RUNS</span>
              </div>
            </div>
          </div>

          {/* Comments and Reviews section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-neon-blue" />
              <h3 className="text-sm font-bold uppercase tracking-wider font-mono">ENCRYPTED COMMENT DATA</h3>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleReviewSubmit} className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-3">
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="WRITE REVIEW FEED..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-neon-blue font-mono"
                rows={3}
              />
              
              <div className="flex justify-between items-center">
                {/* Star selectors */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase mr-1">RATING:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        playSelect();
                        setRating(star);
                      }}
                      className="p-1"
                    >
                      <Star
                        className="w-4 h-4"
                        fill={star <= rating ? '#ffd700' : 'transparent'}
                        style={{ color: star <= rating ? '#ffd700' : '#4b5563' }}
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-neon-blue hover:bg-neon-blue/80 text-black font-bold text-xs uppercase tracking-wider transition-all"
                >
                  TRANSMIT
                </button>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-zinc-600 text-xs font-mono py-6 text-center uppercase">NO TRANSMISSIONS LOGGED IN THIS GAME SECTOR</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-2 font-mono text-[10px]">
                    <div className="flex justify-between items-center text-zinc-400">
                      <span className="font-bold text-neon-blue flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full border border-neon-blue flex items-center justify-center text-[9px] bg-neon-blue/10">
                          {c.username.charAt(0).toUpperCase()}
                        </span>
                        {c.username}
                      </span>
                      <span className="text-zinc-600">{c.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className="w-3 h-3"
                          fill={star <= c.rating ? '#ff007f' : 'transparent'}
                          style={{ color: star <= c.rating ? '#ff007f' : '#374151' }}
                        />
                      ))}
                    </div>
                    <p className="text-zinc-300 leading-relaxed text-xs mt-1">{c.text}</p>
                  </div>
                ))
              )}
            </div>

          </div>

        </div>

        {/* Right Column: High scores & Suggestions */}
        <div className="flex flex-col gap-6">
          
          {/* Sector High Scores */}
          <div className="glass-panel p-6 rounded-2xl border border-neon-blue flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono border-b border-white/5 pb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-neon-blue" /> SECTOR HIGH RECORD
            </h3>
            <div className="bg-zinc-950 p-4 rounded-xl border border-white/5 text-center">
              <span className="block text-[9px] text-zinc-500 font-mono uppercase">YOUR DECRYPTED RECORD</span>
              <span className="text-3xl font-extrabold text-white font-mono mt-1 block">
                {highScore} <span className="text-xs font-normal text-zinc-500">PTS</span>
              </span>
            </div>
          </div>

          {/* Similar Suggestions */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-widest font-mono text-zinc-500">SIMILAR SCHEMATICS</h3>
            <div className="flex flex-col gap-4">
              {fallbackSimilar.map((g) => (
                <Link
                  key={g.id}
                  href={`/games/${g.id}`}
                  onClick={playSelect}
                  className="glass-panel p-4 rounded-xl border border-white/5 hover:border-neon-pink transition-all flex items-center justify-between group hover:shadow-neon-pink"
                >
                  <div>
                    <h4 className="font-bold text-xs text-white group-hover:text-neon-pink transition-all">{g.name}</h4>
                    <span className="text-[9px] text-zinc-500 font-mono uppercase mt-0.5 block">{g.genre} • {g.difficulty}</span>
                  </div>
                  <span className="text-[10px] text-neon-pink font-mono flex items-center gap-1">
                    RUN <Sparkles className="w-3 h-3 animate-pulse" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
