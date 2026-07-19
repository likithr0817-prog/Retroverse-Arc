'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useGameStore, INITIAL_GAMES, Game } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import { Search, Star, Gamepad2, SlidersHorizontal, Heart, ShieldAlert } from 'lucide-react';

export default function GamesDirectory() {
  const { playSelect } = useSound();
  
  // Zustand States
  const favorites = useGameStore((state) => state.favorites);
  const toggleFavorite = useGameStore((state) => state.toggleFavorite);

  // Filter & Search local state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [showControllerOnly, setShowControllerOnly] = useState(false);
  const [sortBy, setSortBy] = useState<string>('plays');

  const genres = useMemo(() => {
    const list = new Set(INITIAL_GAMES.map(g => g.genre));
    return ['All', ...Array.from(list)];
  }, []);

  const filteredGames = useMemo(() => {
    let result = [...INITIAL_GAMES];

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(g => g.name.toLowerCase().includes(q) || g.description.toLowerCase().includes(q));
    }

    // Genre Filter
    if (selectedGenre !== 'All') {
      result = result.filter(g => g.genre === selectedGenre);
    }

    // Difficulty Filter
    if (selectedDifficulty !== 'All') {
      result = result.filter(g => g.difficulty === selectedDifficulty);
    }

    // Favorites Filter
    if (showOnlyFavorites) {
      result = result.filter(g => favorites.includes(g.id));
    }

    // Controller Filter
    if (showControllerOnly) {
      result = result.filter(g => g.hasControllerSupport);
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'year') return b.year - a.year;
      return b.plays - a.plays; // default plays (popularity)
    });

    return result;
  }, [searchQuery, selectedGenre, selectedDifficulty, showOnlyFavorites, showControllerOnly, sortBy, favorites]);

  return (
    <div className="flex flex-col gap-8 pb-16">
      
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink">
          SCHEMATICS LOBBY
        </h2>
        <p className="text-xs text-zinc-500 font-mono">SELECT PROTOCOL AND COMMENCE EMULATION</p>
      </div>

      {/* Advanced search & filters deck */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-6">
        
        {/* Search & Sort Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH DATA SCHEMATICS BY CODE OR KEYWORD..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-neon-blue transition-all uppercase tracking-wider"
            />
          </div>

          <div className="flex flex-col gap-1 text-xs">
            <select
              value={sortBy}
              onChange={(e) => {
                playSelect();
                setSortBy(e.target.value);
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neon-blue transition-all"
            >
              <option value="plays">SORT BY: POPULARITY</option>
              <option value="name">SORT BY: ALPHABETICAL (A-Z)</option>
              <option value="rating">SORT BY: HIGH RATING</option>
              <option value="year">SORT BY: RELEASE YEAR</option>
            </select>
          </div>
        </div>

        {/* Filter Selection Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
          {/* Genre Dropdown */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">GENRE CLASSIFICATION</span>
            <select
              value={selectedGenre}
              onChange={(e) => {
                playSelect();
                setSelectedGenre(e.target.value);
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-blue"
            >
              {genres.map(genre => (
                <option key={genre} value={genre}>{genre.toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* Difficulty Dropdown */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">DIFFICULTY THRESHOLD</span>
            <select
              value={selectedDifficulty}
              onChange={(e) => {
                playSelect();
                setSelectedDifficulty(e.target.value);
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-blue"
            >
              <option value="All">ALL SPECTRUMS</option>
              <option value="Easy">EASY - SECURE</option>
              <option value="Medium">MEDIUM - CAUTION</option>
              <option value="Hard">HARD - THREAT</option>
            </select>
          </div>

          {/* Toggle Favorites Checkbox */}
          <div className="flex items-center gap-2 mt-4 select-none">
            <input
              type="checkbox"
              id="fav-toggle"
              checked={showOnlyFavorites}
              onChange={(e) => {
                playSelect();
                setShowOnlyFavorites(e.target.checked);
              }}
              className="rounded bg-zinc-950 border-zinc-800 text-neon-pink focus:ring-0 focus:ring-offset-0 accent-neon-pink"
            />
            <label htmlFor="fav-toggle" className="text-[10px] text-zinc-400 uppercase tracking-widest cursor-pointer">
              SHOW FAVORITES
            </label>
          </div>

          {/* Toggle Controller Checkbox */}
          <div className="flex items-center gap-2 mt-4 select-none">
            <input
              type="checkbox"
              id="controller-toggle"
              checked={showControllerOnly}
              onChange={(e) => {
                playSelect();
                setShowControllerOnly(e.target.checked);
              }}
              className="rounded bg-zinc-950 border-zinc-800 text-neon-blue focus:ring-0 focus:ring-offset-0 accent-neon-blue"
            />
            <label htmlFor="controller-toggle" className="text-[10px] text-zinc-400 uppercase tracking-widest cursor-pointer">
              PAD COMPATIBLE
            </label>
          </div>

        </div>

      </div>

      {/* Games Catalog Grid */}
      {filteredGames.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-dashed border-zinc-800 text-center flex flex-col items-center gap-4">
          <ShieldAlert className="w-10 h-10 text-zinc-600" />
          <p className="font-mono text-xs text-zinc-500 uppercase tracking-wider">NO GAME SCHEMATICS LOADED UNDER ACTIVE SPECIFICATIONS</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.map((game) => {
            const isFav = favorites.includes(game.id);
            return (
              <div
                key={game.id}
                className="group glass-panel rounded-2xl overflow-hidden border border-white/5 hover:border-neon-blue transition-all flex flex-col hover:shadow-neon-blue"
              >
                {/* Image / Gradient Header */}
                <div className="h-36 w-full bg-gradient-to-br from-neon-blue/10 via-neon-purple/10 to-transparent flex items-center justify-center relative">
                  <Gamepad2 className="w-12 h-12 text-neon-blue opacity-50 group-hover:scale-115 transition-all duration-300" />
                  
                  {/* Genre Tag */}
                  <div className="absolute top-3 right-3 bg-black/60 px-2 py-0.5 rounded text-[8px] font-mono text-zinc-400 border border-white/5 uppercase">
                    {game.genre}
                  </div>
                  
                  {/* Favorite heart action */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      playSelect();
                      toggleFavorite(game.id);
                    }}
                    className="absolute top-3 left-3 p-1.5 rounded bg-black/60 hover:bg-black text-zinc-500 hover:text-neon-pink transition-all border border-white/5"
                  >
                    <Heart className="w-3.5 h-3.5" fill={isFav ? '#ff007f' : 'transparent'} style={{ color: isFav ? '#ff007f' : '#888' }} />
                  </button>
                </div>

                {/* Body details */}
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <h3 className="font-bold text-white group-hover:text-neon-blue transition-all text-sm">{game.name}</h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed flex-1">{game.description}</p>
                  
                  <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 mt-4 border-t border-white/5 pt-3">
                    <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> {game.rating}</span>
                    <span className="uppercase">{game.difficulty}</span>
                    <span className="uppercase text-neon-blue">{game.platform}</span>
                  </div>

                  <Link
                    href={`/games/${game.id}`}
                    onClick={playSelect}
                    className="w-full mt-4 py-2 bg-white/5 hover:bg-neon-blue hover:text-black border border-white/10 hover:border-transparent rounded-lg font-bold text-xs uppercase tracking-wider text-center transition-all"
                  >
                    LAUNCH INTERFACE
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
