'use client';

import React, { useState, useEffect } from 'react';
import { useGameStore, INITIAL_GAMES } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import {
  Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, Share2,
  Heart, ThumbsUp, ThumbsDown, Trophy, Zap, Coins
} from 'lucide-react';
import confetti from 'canvas-confetti';

import {
  SnakeGame, FlappyGame, TetrisGame, PacmanGame, SpaceInvadersGame,
  BreakoutGame, PongGame, DinoGame, Game2048, TicTacToeGame,
  ChessGame, SudokuGame, MinesweeperGame, Connect4Game, MemoryGame,
  BrickBreakerGame, AsteroidsGame, CrossyGame, GalagaGame,
  DoomGame, SolitaireGame, FighterGame
} from './AllGames';

interface GamePlayContainerProps {
  gameId: string;
}

export default function GamePlayContainer({ gameId }: GamePlayContainerProps) {
  const game = INITIAL_GAMES.find((g) => g.id === gameId);
  const { playSelect, playPowerup, volume, changeVolume } = useSound();

  // Zustand State
  const saveScore = useGameStore((state) => state.saveScore);
  const recordPlay = useGameStore((state) => state.recordPlay);
  const favorites = useGameStore((state) => state.favorites);
  const toggleFavorite = useGameStore((state) => state.toggleFavorite);
  const highScores = useGameStore((state) => state.highScores);

  // Local State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [sessionRecord, setSessionRecord] = useState({ isNewRecord: false, coins: 0 });
  const [liked, setLiked] = useState<boolean | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(30);

  // Track page view / record play
  useEffect(() => {
    recordPlay(gameId);
    setIsPlaying(false);
    setGameOver(false);
    setIsPaused(false);
  }, [gameId, recordPlay]);

  if (!game) {
    return <div className="text-center py-20 text-red-500 font-bold">GAME DATA CORRUPTED</div>;
  }

  const isFavorite = favorites.includes(gameId);
  const highScore = highScores[gameId] || 0;

  const handleStart = () => {
    playSelect();
    setIsPlaying(true);
    setGameOver(false);
    setIsPaused(false);
  };

  const handlePauseToggle = () => {
    playSelect();
    setIsPaused(!isPaused);
  };

  const handleRestart = () => {
    playSelect();
    setGameOver(false);
    setIsPaused(false);
    setIsPlaying(true);
  };

  const handleGameOver = (score: number) => {
    setFinalScore(score);
    setIsPlaying(false);
    setGameOver(true);

    // Save score in store
    const result = saveScore(gameId, score);
    setSessionRecord({
      isNewRecord: result.isNewRecord,
      coins: result.coinsEarned
    });

    if (result.isNewRecord) {
      playPowerup();
      // Cyberpunk firework burst
      confetti({
        particleCount: 120,
        spread: 80,
        colors: ['#ff007f', '#00f0ff', '#9d4edd', '#ffd700'],
        origin: { y: 0.6 }
      });
    }
  };

  const handleShare = () => {
    playSelect();
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      alert('DECRYPTED SHARING LINK COPIED TO DATA PAD!');
    }
  };

  const toggleMute = () => {
    if (muted) {
      setMuted(false);
      changeVolume(prevVolume);
    } else {
      setPrevVolume(volume);
      setMuted(true);
      changeVolume(0);
    }
  };

  const handleFullscreen = () => {
    const element = document.getElementById('game-stage');
    if (element) {
      if (!isFullscreen) {
        element.requestFullscreen().catch(() => {});
        setIsFullscreen(true);
      } else {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  // Dynamic component switch
  const renderGameComponent = () => {
    const props = { onGameOver: handleGameOver, isPaused };
    switch (gameId) {
      case 'snake': return <SnakeGame {...props} />;
      case 'flappy': return <FlappyGame {...props} />;
      case 'tetris': return <TetrisGame {...props} />;
      case 'pacman': return <PacmanGame {...props} />;
      case 'invaders': return <SpaceInvadersGame {...props} />;
      case 'breakout': return <BreakoutGame {...props} />;
      case 'pong': return <PongGame {...props} />;
      case 'dino': return <DinoGame {...props} />;
      case '2048': return <Game2048 {...props} />;
      case 'tictactoe': return <TicTacToeGame {...props} />;
      case 'chess': return <ChessGame {...props} />;
      case 'sudoku': return <SudokuGame {...props} />;
      case 'minesweeper': return <MinesweeperGame {...props} />;
      case 'connect4': return <Connect4Game {...props} />;
      case 'memory': return <MemoryGame {...props} />;
      case 'brickbreaker': return <BrickBreakerGame {...props} />;
      case 'asteroids': return <AsteroidsGame {...props} />;
      case 'crossy': return <CrossyGame {...props} />;
      case 'galaga': return <GalagaGame {...props} />;
      case 'doom': return <DoomGame {...props} />;
      case 'solitaire': return <SolitaireGame {...props} />;
      case 'fighter': return <FighterGame {...props} />;
      default: return <div className="text-center p-12 text-zinc-500 font-mono">EMULATOR NOT BOOTED</div>;
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Game Stage Area */}
      <div
        id="game-stage"
        className="relative glass-panel rounded-2xl overflow-hidden border border-neon-blue aspect-video w-full max-w-4xl mx-auto flex items-center justify-center bg-black/90 shadow-neon-blue transition-all"
        style={{ minHeight: '400px' }}
      >
        {/* Ambient Grid overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,240,255,0.04),transparent_70%)] pointer-events-none" />

        {/* Start Game Shield */}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-zinc-950/80 backdrop-blur-md text-center z-20">
            <h3 className="text-3xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink uppercase mb-2">
              {game.name}
            </h3>
            <p className="text-zinc-400 text-sm max-w-md mb-6">{game.description}</p>
            <button
              onClick={handleStart}
              className="px-8 py-3 rounded-full font-bold uppercase tracking-wider bg-gradient-to-r from-neon-blue to-neon-pink text-white hover:scale-105 active:scale-95 transition-all shadow-neon-pink"
            >
              INITIALIZE INTERFACE
            </button>
            <div className="mt-8 text-xs text-zinc-500 max-w-xs space-y-1">
              <p className="font-semibold text-zinc-400">INPUT INSTRUCTIONS:</p>
              <p>{game.controls}</p>
            </div>
          </div>
        )}

        {/* Game Over Screen */}
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-zinc-950/90 backdrop-blur-md z-20">
            <h3 className="text-4xl font-extrabold tracking-wider text-neon-pink uppercase mb-1">
              INTERFACE CRASHED
            </h3>
            <p className="text-zinc-500 font-mono text-xs mb-6">GAME OVER</p>

            <div className="grid grid-cols-2 gap-4 max-w-xs w-full mb-8">
              <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                <p className="text-xs text-zinc-500 font-mono">FINAL SCORE</p>
                <p className="text-2xl font-bold text-white">{finalScore}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                <p className="text-xs text-zinc-500 font-mono">PERSONAL BEST</p>
                <p className="text-2xl font-bold text-neon-blue">{highScore}</p>
              </div>
            </div>

            {sessionRecord.isNewRecord && (
              <div className="flex items-center gap-2 mb-6 px-4 py-2 bg-neon-blue/10 border border-neon-blue/30 rounded-full text-neon-blue text-xs font-semibold animate-pulse">
                <Trophy className="w-4 h-4" /> NEW HIGHSCORE REACHED!
              </div>
            )}

            <div className="flex items-center gap-6 mb-8 text-xs text-zinc-400 font-mono">
              <span className="flex items-center gap-1"><Zap className="w-4 h-4 text-neon-pink" /> +{sessionRecord.coins * 2} XP</span>
              <span className="flex items-center gap-1"><Coins className="w-4 h-4 text-yellow-400" /> +{sessionRecord.coins} COINS</span>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleRestart}
                className="px-6 py-2.5 rounded-full font-bold uppercase text-xs tracking-wider bg-neon-blue text-white hover:scale-105 transition-all shadow-neon-blue"
              >
                RE-BOOT CORE
              </button>
            </div>
          </div>
        )}

        {/* Active game view */}
        {isPlaying && renderGameComponent()}
      </div>

      {/* Control Actions Deck */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 glass-panel rounded-2xl border border-white/5 max-w-4xl mx-auto w-full">
        {/* Left Side: Game controls */}
        <div className="flex items-center gap-3">
          {isPlaying && (
            <button
              onClick={handlePauseToggle}
              className="p-2.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
              title={isPaused ? 'Resume' : 'Pause'}
            >
              {isPaused ? <Play className="w-5 h-5 fill-current" /> : <Pause className="w-5 h-5" />}
            </button>
          )}
          <button
            onClick={handleRestart}
            className="p-2.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
            title="Restart Core"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 border-l border-white/10 pl-3">
            <button
              onClick={toggleMute}
              className="p-2 text-zinc-400 hover:text-white transition-all"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={muted ? 0 : volume}
              onChange={(e) => {
                const nv = Number(e.target.value);
                changeVolume(nv);
                setMuted(nv === 0);
              }}
              className="w-16 md:w-24 accent-neon-blue bg-zinc-800 rounded-lg cursor-pointer h-1"
            />
          </div>
        </div>

        {/* Right Side: Social / Meta actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playSelect();
              toggleFavorite(gameId);
            }}
            className="p-2.5 rounded-lg border border-white/10 transition-all flex items-center gap-1.5"
            style={{
              color: isFavorite ? '#ff007f' : '#a1a1aa',
              borderColor: isFavorite ? 'rgba(255,0,127,0.3)' : 'rgba(255,255,255,0.1)'
            }}
          >
            <Heart className="w-5 h-5" fill={isFavorite ? '#ff007f' : 'transparent'} />
            <span className="text-xs font-mono hidden sm:inline">FAV</span>
          </button>

          <button
            onClick={() => {
              playSelect();
              setLiked(liked === true ? null : true);
            }}
            className="p-2.5 rounded-lg border border-white/10 transition-all"
            style={{ color: liked === true ? '#39ff14' : '#a1a1aa' }}
          >
            <ThumbsUp className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              playSelect();
              setLiked(liked === false ? null : false);
            }}
            className="p-2.5 rounded-lg border border-white/10 transition-all"
            style={{ color: liked === false ? '#ff2a2a' : '#a1a1aa' }}
          >
            <ThumbsDown className="w-5 h-5" />
          </button>

          <button
            onClick={handleShare}
            className="p-2.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
            title="Decrypt Sharing Address"
          >
            <Share2 className="w-5 h-5" />
          </button>

          <button
            onClick={handleFullscreen}
            className="p-2.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
            title="Max Viewport"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
