'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSound } from '@/hooks/useSound';

interface GameProps {
  onGameOver: (score: number) => void;
  isPaused: boolean;
}

// -------------------------------------------------------------
// 1. SNAKE GAME
// -------------------------------------------------------------
export const SnakeGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playHurt } = useSound();
  const stateRef = useRef({
    snake: [{ x: 10, y: 10 }],
    food: { x: 5, y: 5 },
    dir: { x: 1, y: 0 },
    score: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let timer: any;
    const gridCount = 20;

    const spawnFood = () => {
      stateRef.current.food = {
        x: Math.floor(Math.random() * gridCount),
        y: Math.floor(Math.random() * gridCount)
      };
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const { dir } = stateRef.current;
      switch (e.key) {
        case 'ArrowUp': if (dir.y !== 1) stateRef.current.dir = { x: 0, y: -1 }; break;
        case 'ArrowDown': if (dir.y !== -1) stateRef.current.dir = { x: 0, y: 1 }; break;
        case 'ArrowLeft': if (dir.x !== 1) stateRef.current.dir = { x: -1, y: 0 }; break;
        case 'ArrowRight': if (dir.x !== -1) stateRef.current.dir = { x: 1, y: 0 }; break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const update = () => {
      if (isPaused) return;

      const { snake, food, dir } = stateRef.current;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

      // Collision check
      if (head.x < 0 || head.x >= gridCount || head.y < 0 || head.y >= gridCount ||
          snake.some(s => s.x === head.x && s.y === head.y)) {
        playHurt();
        clearInterval(timer);
        onGameOver(stateRef.current.score);
        return;
      }

      snake.unshift(head);

      // Eat food
      if (head.x === food.x && head.y === food.y) {
        stateRef.current.score += 10;
        playSelect();
        spawnFood();
      } else {
        snake.pop();
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid helper lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= gridCount; i++) {
        const pos = (canvas.width / gridCount) * i;
        ctx.beginPath(); ctx.moveTo(pos, 0); ctx.lineTo(pos, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, pos); ctx.lineTo(canvas.width, pos); ctx.stroke();
      }

      const size = canvas.width / gridCount;

      // Draw Food
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff007f';
      ctx.fillStyle = '#ff007f';
      ctx.beginPath();
      ctx.arc((food.x + 0.5) * size, (food.y + 0.5) * size, size / 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw Snake
      snake.forEach((part, i) => {
        ctx.save();
        ctx.shadowBlur = i === 0 ? 15 : 5;
        ctx.shadowColor = '#00f0ff';
        ctx.fillStyle = i === 0 ? '#00f0ff' : 'rgba(0, 240, 255, 0.7)';
        ctx.fillRect(part.x * size + 1, part.y * size + 1, size - 2, size - 2);
        ctx.restore();
      });
    };

    timer = setInterval(update, 100);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playSelect, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full aspect-square max-w-md mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 2. FLAPPY BIRD (CYBER PROBE)
// -------------------------------------------------------------
export const FlappyGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playLaser, playHurt } = useSound();
  const stateRef = useRef({
    probeY: 200,
    velocity: 0,
    pipes: [] as Array<{ x: number; top: number; bottom: number }>,
    score: 0,
    frame: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const handleJump = () => {
      if (isPaused) return;
      stateRef.current.velocity = -6.5;
      playLaser();
    };

    window.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') handleJump(); });
    canvas.addEventListener('mousedown', handleJump);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;
      state.frame++;

      // Physics
      state.velocity += 0.35; // Gravity
      state.probeY += state.velocity;

      // Spawn pipes
      if (state.frame % 90 === 0) {
        const gap = 120;
        const minHeight = 40;
        const maxHeight = canvas.height - gap - minHeight;
        const topHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;
        state.pipes.push({
          x: canvas.width,
          top: topHeight,
          bottom: canvas.height - topHeight - gap
        });
      }

      // Move pipes
      state.pipes.forEach(p => p.x -= 2.5);

      // Score
      state.pipes.forEach(p => {
        if (p.x === 97.5) { // Crossed probe X (probe is at X=100)
          state.score++;
        }
      });

      // Collision checks
      if (state.probeY < 0 || state.probeY > canvas.height) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      const hit = state.pipes.some(p => {
        const pipeWidth = 50;
        const probeRadius = 12;
        const inX = 100 + probeRadius > p.x && 100 - probeRadius < p.x + pipeWidth;
        const hitTop = state.probeY - probeRadius < p.top;
        const hitBottom = state.probeY + probeRadius > canvas.height - p.bottom;
        return inX && (hitTop || hitBottom);
      });

      if (hit) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      // Filter offscreen pipes
      state.pipes = state.pipes.filter(p => p.x > -60);

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw pipes
      state.pipes.forEach(p => {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff007f';
        ctx.fillStyle = '#ff007f';
        ctx.fillRect(p.x, 0, 50, p.top);
        ctx.fillRect(p.x, canvas.height - p.bottom, 50, p.bottom);
        ctx.restore();
      });

      // Draw Cyber Probe
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00f0ff';
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(100, state.probeY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleJump);
    };
  }, [isPaused, onGameOver, playLaser, playHurt]);

  return <canvas ref={canvasRef} width={400} height={500} className="w-full h-full max-w-md mx-auto border-2 border-neon-pink rounded-lg bg-black cursor-pointer" />;
};

// -------------------------------------------------------------
// 3. TETRIS
// -------------------------------------------------------------
const SHAPES = [
  [[1, 1, 1, 1]], // I
  [[1, 1, 1], [0, 1, 0]], // T
  [[1, 1, 1], [1, 0, 0]], // L
  [[1, 1, 1], [0, 0, 1]], // J
  [[1, 1], [1, 1]], // O
  [[1, 1, 0], [0, 1, 1]], // Z
  [[0, 1, 1], [1, 1, 0]]  // S
];
const SHAPE_COLORS = ['#00f0ff', '#ff007f', '#9d4edd', '#ffd700', '#39ff14', '#ff8c00', '#ff0055'];

export const TetrisGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playExplosion, playHurt } = useSound();

  const stateRef = useRef({
    board: Array(20).fill(null).map(() => Array(10).fill(0)),
    score: 0,
    currentPiece: SHAPES[0],
    pieceColor: SHAPE_COLORS[0],
    x: 3,
    y: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let timer: any;

    const checkCollision = (bx: number, by: number, piece: number[][]) => {
      const state = stateRef.current;
      for (let r = 0; r < piece.length; r++) {
        for (let c = 0; c < piece[r].length; c++) {
          if (piece[r][c]) {
            const nextX = bx + c;
            const nextY = by + r;
            if (nextX < 0 || nextX >= 10 || nextY >= 20) return true;
            if (nextY >= 0 && state.board[nextY][nextX]) return true;
          }
        }
      }
      return false;
    };

    const mergePiece = () => {
      const state = stateRef.current;
      state.currentPiece.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val) {
            const ny = state.y + r;
            const nx = state.x + c;
            if (ny >= 0) state.board[ny][nx] = state.pieceColor;
          }
        });
      });
    };

    const clearLines = () => {
      const state = stateRef.current;
      let linesCleared = 0;
      for (let r = 20 - 1; r >= 0; r--) {
        if (state.board[r].every(val => val !== 0)) {
          state.board.splice(r, 1);
          state.board.unshift(Array(10).fill(0));
          linesCleared++;
          r++; // Check same row index again
        }
      }
      if (linesCleared > 0) {
        state.score += linesCleared * 100;
        playExplosion();
      }
    };

    const spawnNewPiece = () => {
      const state = stateRef.current;
      const randIdx = Math.floor(Math.random() * SHAPES.length);
      state.currentPiece = SHAPES[randIdx];
      state.pieceColor = SHAPE_COLORS[randIdx];
      state.x = 3;
      state.y = 0;

      if (checkCollision(state.x, state.y, state.currentPiece)) {
        playHurt();
        clearInterval(timer);
        onGameOver(state.score);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const state = stateRef.current;
      if (e.key === 'ArrowLeft') {
        if (!checkCollision(state.x - 1, state.y, state.currentPiece)) state.x--;
      } else if (e.key === 'ArrowRight') {
        if (!checkCollision(state.x + 1, state.y, state.currentPiece)) state.x++;
      } else if (e.key === 'ArrowDown') {
        if (!checkCollision(state.x, state.y + 1, state.currentPiece)) state.y++;
      } else if (e.key === 'ArrowUp') {
        // Rotate
        const rotated = state.currentPiece[0].map((_, i) =>
          state.currentPiece.map(row => row[i]).reverse()
        );
        if (!checkCollision(state.x, state.y, rotated)) {
          state.currentPiece = rotated;
          playSelect();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const step = () => {
      if (isPaused) return;
      const state = stateRef.current;
      if (!checkCollision(state.x, state.y + 1, state.currentPiece)) {
        state.y++;
      } else {
        mergePiece();
        clearLines();
        spawnNewPiece();
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const size = canvas.width / 10;

      // Draw Board
      for (let r = 0; r < 20; r++) {
        for (let c = 0; c < 10; c++) {
          if (state.board[r][c]) {
            ctx.fillStyle = state.board[r][c] as string;
            ctx.fillRect(c * size + 1, r * size + 1, size - 2, size - 2);
          }
        }
      }

      // Draw Current Piece
      ctx.fillStyle = state.pieceColor;
      state.currentPiece.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val) {
            ctx.fillRect((state.x + c) * size + 1, (state.y + r) * size + 1, size - 2, size - 2);
          }
        });
      });
    };

    spawnNewPiece();
    timer = setInterval(step, 500);

    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playSelect, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={240} height={480} className="w-full h-full max-w-[240px] mx-auto border-2 border-neon-purple rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 4. PAC-MAN (MAZE HACKER)
// -------------------------------------------------------------
export const PacmanGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playHurt } = useSound();
  const stateRef = useRef({
    px: 1, py: 1,
    ghosts: [
      { x: 8, y: 8, color: '#ff007f', vx: 1, vy: 0 },
      { x: 8, y: 1, color: '#00f0ff', vx: 0, vy: 1 }
    ],
    score: 0,
    dots: Array(10).fill(null).map(() => Array(10).fill(true))
  });

  const maze = [
    [1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,1],
    [1,0,1,0,1,0,1,1,0,1],
    [1,0,1,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1]
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let timer: any;
    const size = canvas.width / 10;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const state = stateRef.current;
      let nx = state.px;
      let ny = state.py;
      if (e.key === 'ArrowUp') ny--;
      else if (e.key === 'ArrowDown') ny++;
      else if (e.key === 'ArrowLeft') nx--;
      else if (e.key === 'ArrowRight') nx++;

      if (maze[ny] && maze[ny][nx] === 0) {
        state.px = nx;
        state.py = ny;
        if (state.dots[ny][nx]) {
          state.dots[ny][nx] = false;
          state.score += 10;
          playSelect();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const step = () => {
      if (isPaused) return;
      const state = stateRef.current;

      // Move Ghosts
      state.ghosts.forEach(g => {
        let nx = g.x + g.vx;
        let ny = g.y + g.vy;
        if (maze[ny] && maze[ny][nx] === 0) {
          g.x = nx;
          g.y = ny;
        } else {
          // Choose random new direction
          const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
          const valid = dirs.filter(d => maze[g.y + d.y] && maze[g.y + d.y][g.x + d.x] === 0);
          if (valid.length > 0) {
            const selected = valid[Math.floor(Math.random() * valid.length)];
            g.vx = selected.x;
            g.vy = selected.y;
          }
        }

        // Collision Check
        if (g.x === state.px && g.y === state.py) {
          playHurt();
          clearInterval(timer);
          onGameOver(state.score);
        }
      });

      // Win Condition check
      let remainingDots = 0;
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          if (maze[r][c] === 0 && state.dots[r][c]) remainingDots++;
        }
      }

      if (remainingDots === 0) {
        clearInterval(timer);
        onGameOver(state.score + 500); // Win bonus!
        return;
      }

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          if (maze[r][c] === 1) {
            ctx.fillStyle = '#1e1e24';
            ctx.fillRect(c * size, r * size, size, size);
          } else if (state.dots[r][c]) {
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.arc((c + 0.5) * size, (r + 0.5) * size, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw Pac-man
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc((state.px + 0.5) * size, (state.py + 0.5) * size, size / 2.5, 0.2 * Math.PI, 1.8 * Math.PI);
      ctx.lineTo((state.px + 0.5) * size, (state.py + 0.5) * size);
      ctx.fill();

      // Draw Ghosts
      state.ghosts.forEach(g => {
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.arc((g.x + 0.5) * size, (g.y + 0.4) * size, size / 2.6, Math.PI, 0);
        ctx.lineTo((g.x + 0.5 + size / 2.6) * size, (g.y + 0.8) * size);
        ctx.lineTo((g.x + 0.5 - size / 2.6) * size, (g.y + 0.8) * size);
        ctx.fill();
      });
    };

    timer = setInterval(step, 250);

    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playSelect, playHurt]);

  return <canvas ref={canvasRef} width={350} height={350} className="w-full h-full aspect-square max-w-sm mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 5. SPACE INVADERS
// -------------------------------------------------------------
export const SpaceInvadersGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playLaser, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    playerX: 200,
    lasers: [] as Array<{ x: number; y: number }>,
    invaders: [] as Array<{ x: number; y: number; id: number }>,
    direction: 1,
    score: 0,
    gameOver: false
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    // Build Invaders
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 7; c++) {
        stateRef.current.invaders.push({
          x: 40 + c * 45,
          y: 40 + r * 35,
          id: r * 7 + c
        });
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key === 'ArrowLeft' && stateRef.current.playerX > 25) {
        stateRef.current.playerX -= 15;
      } else if (e.key === 'ArrowRight' && stateRef.current.playerX < canvas.width - 25) {
        stateRef.current.playerX += 15;
      } else if (e.key === ' ' || e.key === 'ArrowUp') {
        stateRef.current.lasers.push({ x: stateRef.current.playerX, y: canvas.height - 40 });
        playLaser();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;

      // Update Lasers
      state.lasers.forEach(l => l.y -= 5);
      state.lasers = state.lasers.filter(l => l.y > 0);

      // Move Invaders
      let edge = false;
      state.invaders.forEach(inv => {
        inv.x += state.direction * 1.2;
        if (inv.x < 15 || inv.x > canvas.width - 25) edge = true;
      });

      if (edge) {
        state.direction *= -1;
        state.invaders.forEach(inv => {
          inv.y += 12;
          if (inv.y > canvas.height - 70) {
            state.gameOver = true;
          }
        });
      }

      // Check Lasers Collision
      state.lasers.forEach((l, lIdx) => {
        state.invaders.forEach((inv, iIdx) => {
          if (l.x > inv.x - 10 && l.x < inv.x + 20 && l.y > inv.y - 10 && l.y < inv.y + 15) {
            state.invaders.splice(iIdx, 1);
            state.lasers.splice(lIdx, 1);
            state.score += 20;
            playExplosion();
          }
        });
      });

      if (state.gameOver || state.invaders.length === 0) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Invaders
      ctx.fillStyle = '#9d4edd';
      state.invaders.forEach(inv => {
        ctx.fillRect(inv.x, inv.y, 22, 16);
      });

      // Draw Player
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(state.playerX - 15, canvas.height - 30, 30, 15);
      ctx.fillRect(state.playerX - 4, canvas.height - 38, 8, 8);

      // Draw Lasers
      ctx.fillStyle = '#ff007f';
      state.lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y, 2, 8);
      });

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playLaser, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-purple rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 6. BREAKOUT
// -------------------------------------------------------------
export const BreakoutGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    px: 160,
    ball: { x: 200, y: 300, vx: 3, vy: -3 },
    bricks: [] as Array<{ x: number; y: number; hit: boolean }>,
    score: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    // Create Bricks
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        stateRef.current.bricks.push({ x: 10 + c * 48, y: 40 + r * 20, hit: false });
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const rootX = e.clientX - rect.left;
      stateRef.current.px = Math.max(0, Math.min(canvas.width - 70, rootX - 35));
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;

      // Move Ball
      state.ball.x += state.ball.vx;
      state.ball.y += state.ball.vy;

      // Wall bounces
      if (state.ball.x < 5 || state.ball.x > canvas.width - 5) {
        state.ball.vx *= -1;
        playSelect();
      }
      if (state.ball.y < 5) {
        state.ball.vy *= -1;
        playSelect();
      }

      // Paddle Collision
      if (state.ball.y >= canvas.height - 35 && state.ball.y <= canvas.height - 25 &&
          state.ball.x >= state.px && state.ball.x <= state.px + 70) {
        state.ball.vy *= -1;
        state.ball.y = canvas.height - 36;
        playSelect();
      }

      // Brick Collisions
      state.bricks.forEach(b => {
        if (!b.hit && state.ball.x > b.x && state.ball.x < b.x + 44 && state.ball.y > b.y && state.ball.y < b.y + 16) {
          b.hit = true;
          state.ball.vy *= -1;
          state.score += 25;
          playExplosion();
        }
      });

      // Death check
      if (state.ball.y > canvas.height) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      // Win Check
      if (state.bricks.every(b => b.hit)) {
        onGameOver(state.score + 1000);
        return;
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Bricks
      state.bricks.forEach(b => {
        if (!b.hit) {
          ctx.fillStyle = '#ff8c00';
          ctx.fillRect(b.x, b.y, 44, 16);
        }
      });

      // Paddle
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(state.px, canvas.height - 25, 70, 10);

      // Ball
      ctx.fillStyle = '#ff007f';
      ctx.beginPath();
      ctx.arc(state.ball.x, state.ball.y, 6, 0, Math.PI * 2);
      ctx.fill();

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isPaused, onGameOver, playSelect, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-blue rounded-lg bg-black cursor-none" />;
};

// -------------------------------------------------------------
// 7. PONG (VS COMPUTER)
// -------------------------------------------------------------
export const PongGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playHurt } = useSound();
  const stateRef = useRef({
    p1: 150,
    p2: 150,
    ball: { x: 200, y: 200, vx: 4, vy: 2 },
    score: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const handleMouseMove = (e: MouseEvent) => {
      if (isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const relativeY = e.clientY - rect.top;
      stateRef.current.p1 = Math.max(10, Math.min(canvas.height - 70, relativeY - 30));
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;

      // Ball Move
      state.ball.x += state.ball.vx;
      state.ball.y += state.ball.vy;

      // Wall Bounce y
      if (state.ball.y < 10 || state.ball.y > canvas.height - 10) {
        state.ball.vy *= -1;
        playSelect();
      }

      // AI Logic
      const diff = state.ball.y - (state.p2 + 30);
      if (diff > 5) state.p2 += 3.5;
      else if (diff < -5) state.p2 -= 3.5;
      state.p2 = Math.max(10, Math.min(canvas.height - 70, state.p2));

      // Left paddle collision
      if (state.ball.x < 30 && state.ball.x > 18 &&
          state.ball.y > state.p1 && state.ball.y < state.p1 + 60) {
        state.ball.vx *= -1.05; // speed up slightly
        state.ball.x = 31;
        state.score += 5;
        playSelect();
      }

      // Right paddle collision
      if (state.ball.x > canvas.width - 30 && state.ball.x < canvas.width - 18 &&
          state.ball.y > state.p2 && state.ball.y < state.p2 + 60) {
        state.ball.vx *= -1.05;
        state.ball.x = canvas.width - 31;
        playSelect();
      }

      // Point missed check
      if (state.ball.x < 0) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      if (state.ball.x > canvas.width) {
        state.ball = { x: 200, y: 200, vx: 4, vy: 2 };
        state.score += 50; // Win point bonus!
        playSelect();
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Middle Line
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(200, 0); ctx.lineTo(200, 400);
      ctx.stroke();
      ctx.setLineDash([]);

      // Paddles
      ctx.fillStyle = '#ff007f';
      ctx.fillRect(20, state.p1, 10, 60);

      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(canvas.width - 30, state.p2, 10, 60);

      // Ball
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(state.ball.x - 4, state.ball.y - 4, 8, 8);

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isPaused, onGameOver, playSelect, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 8. DINO RUNNER (VOXEL WASTELAND RUNNER)
// -------------------------------------------------------------
export const DinoGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playHurt } = useSound();
  const stateRef = useRef({
    dinoY: 0,
    dinoVy: 0,
    isJumping: false,
    obstacles: [] as Array<{ x: number; w: number; h: number }>,
    score: 0,
    speed: 4.5
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const handleJump = () => {
      if (isPaused) return;
      const state = stateRef.current;
      if (!state.isJumping) {
        state.dinoVy = -11;
        state.isJumping = true;
        playSelect();
      }
    };

    window.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') handleJump(); });
    canvas.addEventListener('mousedown', handleJump);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;

      // Gravity and Jump update
      state.dinoY += state.dinoVy;
      state.dinoVy += 0.55; // Gravity
      
      const ground = canvas.height - 60;
      if (state.dinoY >= ground) {
        state.dinoY = ground;
        state.dinoVy = 0;
        state.isJumping = false;
      }

      // Spawn Obstacles
      if (state.obstacles.length === 0 || state.obstacles[state.obstacles.length - 1].x < canvas.width - 200 - Math.random() * 100) {
        state.obstacles.push({
          x: canvas.width,
          w: Math.random() * 15 + 15,
          h: Math.random() * 20 + 20
        });
      }

      // Update Obstacles
      state.obstacles.forEach(o => o.x -= state.speed);
      state.obstacles = state.obstacles.filter(o => o.x > -50);

      // Collision checks
      const hit = state.obstacles.some(o => {
        const dX = o.x < 80 + 20 && o.x + o.w > 80;
        const dY = state.dinoY + 30 > canvas.height - 60 - o.h; // Dino feet bottom check
        return dX && dY;
      });

      if (hit) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      state.score += 1;
      state.speed += 0.001; // Accelerate

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Floor line
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 60); ctx.lineTo(canvas.width, canvas.height - 60);
      ctx.stroke();

      // Dino
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(80, state.dinoY - 30, 20, 30);

      // Obstacles
      ctx.fillStyle = '#ff007f';
      state.obstacles.forEach(o => {
        ctx.fillRect(o.x, canvas.height - 60 - o.h, o.w, o.h);
      });

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleJump);
    };
  }, [isPaused, onGameOver, playSelect, playHurt]);

  return <canvas ref={canvasRef} width={500} height={300} className="w-full h-full max-w-lg mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 9. 2048
// -------------------------------------------------------------
export const Game2048: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const [board, setBoard] = useState<number[][]>(() => {
    const b = Array(4).fill(0).map(() => Array(4).fill(0));
    b[Math.floor(Math.random() * 4)][Math.floor(Math.random() * 4)] = 2;
    return b;
  });
  const [score, setScore] = useState(0);
  const { playSelect, playHurt } = useSound();

  const spawnRandom = (b: number[][]) => {
    const empty: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (b[r][c] === 0) empty.push({ r, c });
      }
    }
    if (empty.length > 0) {
      const selected = empty[Math.floor(Math.random() * empty.length)];
      b[selected.r][selected.c] = Math.random() < 0.9 ? 2 : 4;
    }
  };

  const checkGameOver = (b: number[][]) => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (b[r][c] === 0) return false;
        if (r < 3 && b[r][c] === b[r + 1][c]) return false;
        if (c < 3 && b[r][c] === b[r][c + 1]) return false;
      }
    }
    return true;
  };

  const slide = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (isPaused) return;
    const newBoard = board.map(row => [...row]);
    let moved = false;
    let scoreGained = 0;

    const rotate = (b: number[][]) => {
      const rotated = Array(4).fill(0).map(() => Array(4).fill(0));
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          rotated[c][3 - r] = b[r][c];
        }
      }
      return rotated;
    };

    // Standardize movements to left shift
    let rotatedCount = 0;
    if (direction === 'up') { rotatedCount = 3; }
    else if (direction === 'right') { rotatedCount = 2; }
    else if (direction === 'down') { rotatedCount = 1; }

    let tempBoard = newBoard;
    for (let i = 0; i < rotatedCount; i++) tempBoard = rotate(tempBoard);

    // Left shift slide logic
    for (let r = 0; r < 4; r++) {
      const row = tempBoard[r].filter(val => val !== 0);
      const newRow = Array(4).fill(0);
      let idx = 0;
      for (let c = 0; c < row.length; c++) {
        if (c < row.length - 1 && row[c] === row[c + 1]) {
          newRow[idx] = row[c] * 2;
          scoreGained += row[c] * 2;
          c++;
          moved = true;
        } else {
          newRow[idx] = row[c];
        }
        idx++;
      }
      if (tempBoard[r].join(',') !== newRow.join(',')) moved = true;
      tempBoard[r] = newRow;
    }

    // Revert rotation
    for (let i = 0; i < (4 - rotatedCount) % 4; i++) tempBoard = rotate(tempBoard);

    if (moved) {
      spawnRandom(tempBoard);
      setBoard(tempBoard);
      setScore(prev => prev + scoreGained);
      playSelect();

      if (checkGameOver(tempBoard)) {
        playHurt();
        onGameOver(score + scoreGained);
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') slide('up');
      else if (e.key === 'ArrowDown') slide('down');
      else if (e.key === 'ArrowLeft') slide('left');
      else if (e.key === 'ArrowRight') slide('right');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [board, score, isPaused]);

  return (
    <div className="flex flex-col items-center gap-4 bg-zinc-950 p-6 rounded-xl border border-neon-blue w-full max-w-sm mx-auto">
      <div className="flex justify-between w-full">
        <span className="text-neon-blue font-bold tracking-wider">MATRIX 2048</span>
        <span className="text-white">SCORE: {score}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 bg-zinc-900 p-2 rounded-lg aspect-square w-full">
        {board.map((row, r) =>
          row.map((val, c) => (
            <div
              key={`${r}-${c}`}
              className="flex items-center justify-center font-bold text-lg aspect-square rounded transition-all duration-150"
              style={{
                background: val ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                border: val ? '2px solid #00f0ff' : '1px solid rgba(255, 255, 255, 0.05)',
                color: val ? '#00f0ff' : '#4b5563',
                boxShadow: val ? '0 0 10px rgba(0, 240, 255, 0.3)' : 'none'
              }}
            >
              {val || ''}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 10. TIC TAC TOE
// -------------------------------------------------------------
export const TicTacToeGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const { playSelect, playHurt } = useSound();

  const checkWinner = (squares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const handleClick = (index: number) => {
    if (isPaused || board[index] || checkWinner(board)) return;
    playSelect();

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);

    // AI Move
    const winner = checkWinner(newBoard);
    if (winner) {
      onGameOver(100); // Won!
      return;
    }

    if (newBoard.every(sq => sq !== null)) {
      onGameOver(50); // Draw
      return;
    }

    // AI Play
    setTimeout(() => {
      const empty = newBoard.map((sq, i) => sq === null ? i : null).filter(val => val !== null) as number[];
      if (empty.length > 0) {
        const choice = empty[Math.floor(Math.random() * empty.length)];
        newBoard[choice] = 'O';
        setBoard([...newBoard]);
        playSelect();

        const currentWinner = checkWinner(newBoard);
        if (currentWinner === 'O') {
          playHurt();
          onGameOver(0); // Lost
        } else if (newBoard.every(sq => sq !== null)) {
          onGameOver(50); // Draw
        }
      }
    }, 400);
  };

  return (
    <div className="flex flex-col items-center gap-6 bg-zinc-950 p-6 rounded-xl border border-neon-pink w-full max-w-sm mx-auto">
      <h2 className="text-neon-pink font-bold tracking-widest text-center">NEON GRID-MATCH</h2>
      <div className="grid grid-cols-3 gap-2 w-full aspect-square">
        {board.map((cell, idx) => (
          <button
            key={idx}
            onClick={() => handleClick(idx)}
            className="flex items-center justify-center text-3xl font-extrabold aspect-square rounded bg-zinc-900 border border-zinc-800 transition-all hover:bg-zinc-800"
            style={{
              borderColor: cell === 'X' ? '#ff007f' : cell === 'O' ? '#00f0ff' : 'rgba(255, 255, 255, 0.05)',
              color: cell === 'X' ? '#ff007f' : '#00f0ff',
              textShadow: cell ? `0 0 8px ${cell === 'X' ? '#ff007f' : '#00f0ff'}` : 'none'
            }}
          >
            {cell}
          </button>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 11. CHESS
// -------------------------------------------------------------
export const ChessGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const [board, setBoard] = useState<(string | null)[]>(() => [
    'r', 'n', 'b', 'q', 'k', 'b', 'n', 'r',
    'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p',
    null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null,
    'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P',
    'R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'
  ]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const { playSelect, playHurt } = useSound();

  const handleCellClick = (idx: number) => {
    if (isPaused) return;

    if (selectedIdx === null) {
      // Select White piece (Uppercase pieces are white)
      if (board[idx] && board[idx] === board[idx]!.toUpperCase()) {
        setSelectedIdx(idx);
        playSelect();
      }
    } else {
      if (idx === selectedIdx) {
        setSelectedIdx(null);
        return;
      }

      // Move piece
      const newBoard = [...board];
      newBoard[idx] = board[selectedIdx];
      newBoard[selectedIdx] = null;
      setBoard(newBoard);
      setSelectedIdx(null);
      playSelect();

      // Trigger AI Move
      setTimeout(() => {
        const blackPieces = newBoard.map((p, i) => p && p === p.toLowerCase() ? i : null).filter(p => p !== null) as number[];
        if (blackPieces.length > 0) {
          const randPieceIdx = blackPieces[Math.floor(Math.random() * blackPieces.length)];
          // Find target spots (simple random move)
          const validMoves: number[] = [];
          for (let i = 0; i < 64; i++) {
            if (!newBoard[i] || newBoard[i] === newBoard[i]!.toUpperCase()) validMoves.push(i);
          }
          if (validMoves.length > 0) {
            const destIdx = validMoves[Math.floor(Math.random() * validMoves.length)];
            
            // Check if king captured
            if (newBoard[destIdx] === 'K') {
              playHurt();
              onGameOver(50); // Loss score
            }
            if (newBoard[randPieceIdx] === 'k') {
              // black king check?
            }

            newBoard[destIdx] = newBoard[randPieceIdx];
            newBoard[randPieceIdx] = null;
            setBoard(newBoard);
            playSelect();
          }
        }
      }, 500);
    }
  };

  const getUnicodePiece = (p: string | null) => {
    if (!p) return '';
    const map: Record<string, string> = {
      'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
      'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
    };
    return map[p] || '';
  };

  return (
    <div className="flex flex-col items-center gap-4 bg-zinc-950 p-4 rounded-xl border border-neon-blue w-full max-w-sm mx-auto">
      <h2 className="text-neon-blue font-bold text-center tracking-widest text-sm">NEON CHESS</h2>
      <div className="grid grid-cols-8 gap-0.5 w-full border-2 border-neon-blue rounded overflow-hidden aspect-square">
        {board.map((cell, idx) => {
          const row = Math.floor(idx / 8);
          const col = idx % 8;
          const isDark = (row + col) % 2 === 1;
          const isSelected = idx === selectedIdx;

          return (
            <button
              key={idx}
              onClick={() => handleCellClick(idx)}
              className="flex items-center justify-center text-2xl font-bold transition-all"
              style={{
                backgroundColor: isSelected ? 'rgba(0, 240, 255, 0.4)' : isDark ? '#111827' : '#374151',
                color: cell && cell === cell.toUpperCase() ? '#00f0ff' : '#ff007f',
                textShadow: cell ? `0 0 5px ${cell === cell.toUpperCase() ? '#00f0ff' : '#ff007f'}` : 'none'
              }}
            >
              {getUnicodePiece(cell)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 12. SUDOKU
// -------------------------------------------------------------
export const SudokuGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const [board, setBoard] = useState<number[]>(() => {
    // Basic pre-defined puzzle with blanks (0)
    return [
      5, 3, 0, 0, 7, 0, 0, 0, 0,
      6, 0, 0, 1, 9, 5, 0, 0, 0,
      0, 9, 8, 0, 0, 0, 0, 6, 0,
      8, 0, 0, 0, 6, 0, 0, 0, 3,
      4, 0, 0, 8, 0, 3, 0, 0, 1,
      7, 0, 0, 0, 2, 0, 0, 0, 6,
      0, 6, 0, 0, 0, 0, 2, 8, 0,
      0, 0, 0, 4, 1, 9, 0, 0, 5,
      0, 0, 0, 0, 8, 0, 0, 7, 9
    ];
  });
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const { playSelect } = useSound();

  const handleCellClick = (idx: number) => {
    if (isPaused) return;
    setSelectedCell(idx);
    playSelect();
  };

  const handleInput = (num: number) => {
    if (selectedCell === null || isPaused) return;
    const newBoard = [...board];
    newBoard[selectedCell] = num;
    setBoard(newBoard);
    playSelect();
    
    // Check solved condition (basic check sum for simplicity)
    const emptyCount = newBoard.filter(v => v === 0).length;
    if (emptyCount === 0) {
      onGameOver(300); // Solved!
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 bg-zinc-950 p-4 rounded-xl border border-neon-purple w-full max-w-sm mx-auto">
      <h2 className="text-neon-purple font-bold text-center tracking-widest text-sm">CYBER SUDOKU</h2>
      <div className="grid grid-cols-9 gap-0.5 w-full aspect-square border border-neon-purple">
        {board.map((cell, idx) => {
          const isSelected = idx === selectedCell;
          return (
            <button
              key={idx}
              onClick={() => handleCellClick(idx)}
              className="flex items-center justify-center text-xs md:text-sm font-semibold aspect-square bg-zinc-900 border border-zinc-800 transition-all"
              style={{
                color: cell ? '#9d4edd' : '#6b7280',
                border: isSelected ? '2px solid #9d4edd' : '1px solid rgba(255,255,255,0.02)'
              }}
            >
              {cell !== 0 ? cell : ''}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-9 gap-1 w-full mt-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <button
            key={num}
            onClick={() => handleInput(num)}
            className="bg-zinc-900 border border-zinc-800 rounded py-2 text-white font-bold hover:bg-neon-purple hover:text-black transition-all text-xs"
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 13. MINESWEEPER
// -------------------------------------------------------------
export const MinesweeperGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const size = 8;
  const mineCount = 10;
  const { playSelect, playExplosion, playHurt } = useSound();
  
  const [grid, setGrid] = useState<Array<{ value: number; revealed: boolean; flagged: boolean }>>(() => {
    // Generate mines
    const g = Array(size * size).fill(null).map(() => ({ value: 0, revealed: false, flagged: false }));
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const idx = Math.floor(Math.random() * g.length);
      if (g[idx].value !== -1) {
        g[idx].value = -1;
        minesPlaced++;
      }
    }
    
    // Count neighbor mines
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const idx = r * size + c;
        if (g[idx].value === -1) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
              if (g[nr * size + nc].value === -1) count++;
            }
          }
        }
        g[idx].value = count;
      }
    }
    return g;
  });

  const handleSweep = (idx: number) => {
    if (isPaused || grid[idx].revealed || grid[idx].flagged) return;

    if (grid[idx].value === -1) {
      // Exploded!
      playExplosion();
      playHurt();
      // Reveal all mines
      setGrid(prev => prev.map(c => c.value === -1 ? { ...c, revealed: true } : c));
      setTimeout(() => onGameOver(0), 1000);
      return;
    }

    playSelect();
    const newGrid = [...grid];
    
    const reveal = (i: number) => {
      if (newGrid[i].revealed) return;
      newGrid[i].revealed = true;
      if (newGrid[i].value === 0) {
        const r = Math.floor(i / size);
        const col = i % size;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
              reveal(nr * size + nc);
            }
          }
        }
      }
    };

    reveal(idx);
    setGrid(newGrid);

    // Win condition check
    const safeCells = grid.length - mineCount;
    const revealedSafeCount = newGrid.filter(c => c.value !== -1 && c.revealed).length;
    if (revealedSafeCount === safeCells) {
      onGameOver(250); // Win!
    }
  };

  const handleFlag = (e: React.MouseEvent, idx: number) => {
    e.preventDefault();
    if (isPaused || grid[idx].revealed) return;
    playSelect();
    setGrid(prev => prev.map((c, i) => i === idx ? { ...c, flagged: !c.flagged } : c));
  };

  return (
    <div className="flex flex-col items-center gap-4 bg-zinc-950 p-4 rounded-xl border border-neon-blue w-full max-w-sm mx-auto">
      <h2 className="text-neon-blue font-bold text-center tracking-widest text-sm">GRID DECRYPTER</h2>
      <div className="grid grid-cols-8 gap-1 w-full aspect-square">
        {grid.map((cell, idx) => (
          <button
            key={idx}
            onClick={() => handleSweep(idx)}
            onContextMenu={(e) => handleFlag(e, idx)}
            className="flex items-center justify-center font-bold text-xs aspect-square rounded transition-all"
            style={{
              backgroundColor: cell.revealed ? '#1f2937' : '#111827',
              border: '1px solid rgba(0, 240, 255, 0.05)',
              color: cell.value === -1 ? '#ff007f' : '#00f0ff'
            }}
          >
            {cell.revealed ? (cell.value === -1 ? '💣' : cell.value || '') : (cell.flagged ? '🚩' : '')}
          </button>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 14. CONNECT FOUR
// -------------------------------------------------------------
export const Connect4Game: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const cols = 7;
  const rows = 6;
  const [board, setBoard] = useState<(string | null)[]>(Array(cols * rows).fill(null));
  const [isRedNext, setIsRedNext] = useState(true);
  const { playSelect, playHurt } = useSound();

  const checkWinner = (grid: (string | null)[]) => {
    // Check horizontal, vertical, and diagonals
    const checkLine = (a: number, b: number, c: number, d: number) => {
      return grid[a] && grid[a] === grid[b] && grid[a] === grid[c] && grid[a] === grid[d];
    };
    
    // Horizontal
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 3; c++) {
        const start = r * cols + c;
        if (checkLine(start, start + 1, start + 2, start + 3)) return grid[start];
      }
    }
    // Vertical
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows - 3; r++) {
        const start = r * cols + c;
        if (checkLine(start, start + cols, start + cols * 2, start + cols * 3)) return grid[start];
      }
    }
    // Diagonals
    for (let r = 0; r < rows - 3; r++) {
      for (let c = 0; c < cols - 3; c++) {
        const start = r * cols + c;
        if (checkLine(start, start + cols + 1, start + cols * 2 + 2, start + cols * 3 + 3)) return grid[start];
      }
      for (let c = 3; c < cols; c++) {
        const start = r * cols + c;
        if (checkLine(start, start + cols - 1, start + cols * 2 - 2, start + cols * 3 - 3)) return grid[start];
      }
    }
    return null;
  };

  const handleDrop = (colIdx: number) => {
    if (isPaused || checkWinner(board)) return;
    playSelect();

    const newBoard = [...board];
    // Find lowest available row in this column
    let targetIdx = -1;
    for (let r = rows - 1; r >= 0; r--) {
      const idx = r * cols + colIdx;
      if (newBoard[idx] === null) {
        targetIdx = idx;
        break;
      }
    }

    if (targetIdx === -1) return; // Column full

    newBoard[targetIdx] = 'R'; // Player Red is Pink
    setBoard(newBoard);

    if (checkWinner(newBoard)) {
      onGameOver(150); // Won!
      return;
    }

    // AI Move (Drop yellow/cyan piece)
    setTimeout(() => {
      const validCols = [];
      for (let c = 0; c < cols; c++) {
        if (newBoard[c] === null) validCols.push(c);
      }
      if (validCols.length > 0) {
        const choice = validCols[Math.floor(Math.random() * validCols.length)];
        let aiIdx = -1;
        for (let r = rows - 1; r >= 0; r--) {
          const idx = r * cols + choice;
          if (newBoard[idx] === null) {
            aiIdx = idx;
            break;
          }
        }
        if (aiIdx !== -1) {
          newBoard[aiIdx] = 'Y';
          setBoard([...newBoard]);
          playSelect();

          if (checkWinner(newBoard)) {
            playHurt();
            onGameOver(0); // Lost
          }
        }
      }
    }, 450);
  };

  return (
    <div className="flex flex-col items-center gap-4 bg-zinc-950 p-4 rounded-xl border border-neon-blue w-full max-w-sm mx-auto">
      <h2 className="text-neon-blue font-bold text-center tracking-widest text-sm">GRAVITY ROWS</h2>
      <div className="grid grid-cols-7 gap-1.5 p-2 bg-zinc-900 border border-zinc-800 rounded-lg w-full">
        {board.map((cell, idx) => {
          const colIdx = idx % cols;
          return (
            <button
              key={idx}
              onClick={() => handleDrop(colIdx)}
              className="aspect-square rounded-full transition-all border border-zinc-950"
              style={{
                backgroundColor: cell === 'R' ? '#ff007f' : cell === 'Y' ? '#00f0ff' : '#111827',
                boxShadow: cell ? `0 0 8px ${cell === 'R' ? '#ff007f' : '#00f0ff'}` : 'none'
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 15. MEMORY GAME
// -------------------------------------------------------------
export const MemoryGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const icons = ['🕹️', '👾', '🎮', '💾', '💿', '🔌', '📡', '🖥️'];
  const [cards, setCards] = useState<Array<{ id: number; icon: string; flipped: boolean; matched: boolean }>>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const { playSelect, playExplosion } = useSound();

  useEffect(() => {
    // Generate Shuffled Cards
    const list = [...icons, ...icons]
      .map((icon, idx) => ({ id: idx, icon, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5);
    setCards(list);
  }, []);

  const handleClick = (idx: number) => {
    if (isPaused || cards[idx].flipped || cards[idx].matched || selected.length >= 2) return;
    playSelect();

    const newCards = [...cards];
    newCards[idx].flipped = true;
    setCards(newCards);

    const nextSelected = [...selected, idx];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      const [first, second] = nextSelected;
      if (cards[first].icon === cards[second].icon) {
        setTimeout(() => {
          newCards[first].matched = true;
          newCards[second].matched = true;
          setCards([...newCards]);
          setSelected([]);
          playExplosion();

          if (newCards.every(c => c.matched)) {
            onGameOver(200); // Complete
          }
        }, 500);
      } else {
        setTimeout(() => {
          newCards[first].flipped = false;
          newCards[second].flipped = false;
          setCards([...newCards]);
          setSelected([]);
        }, 1000);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 bg-zinc-950 p-4 rounded-xl border border-neon-pink w-full max-w-sm mx-auto">
      <h2 className="text-neon-pink font-bold text-center tracking-widest text-sm">VRAM MATCHER</h2>
      <div className="grid grid-cols-4 gap-2 w-full aspect-square">
        {cards.map((card, idx) => (
          <button
            key={card.id}
            onClick={() => handleClick(idx)}
            className="flex items-center justify-center text-2xl font-bold aspect-square rounded transition-all bg-zinc-900 border border-zinc-800"
            style={{
              borderColor: card.flipped || card.matched ? '#ff007f' : 'rgba(255,255,255,0.03)',
              backgroundColor: card.flipped || card.matched ? 'rgba(255,0,127,0.1)' : '#111827'
            }}
          >
            {card.flipped || card.matched ? card.icon : '❓'}
          </button>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 16. BRICK BREAKER DX
// -------------------------------------------------------------
export const BrickBreakerGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    px: 160,
    ball: { x: 200, y: 300, vx: 3.5, vy: -3.5 },
    bricks: [] as Array<{ x: number; y: number; hp: number }>,
    lasers: [] as Array<{ x: number; y: number }>,
    laserCharge: 0,
    score: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    // Create HP bricks
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        stateRef.current.bricks.push({ x: 10 + c * 48, y: 40 + r * 20, hp: r === 0 ? 2 : 1 });
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      stateRef.current.px = Math.max(0, Math.min(canvas.width - 80, relativeX - 40));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key === ' ' && stateRef.current.laserCharge >= 100) {
        stateRef.current.lasers.push({ x: stateRef.current.px + 10, y: canvas.height - 30 });
        stateRef.current.lasers.push({ x: stateRef.current.px + 70, y: canvas.height - 30 });
        stateRef.current.laserCharge = 0;
        playSelect();
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;

      // Charge Lasers
      state.laserCharge = Math.min(100, state.laserCharge + 0.15);

      // Move Ball
      state.ball.x += state.ball.vx;
      state.ball.y += state.ball.vy;

      if (state.ball.x < 5 || state.ball.x > canvas.width - 5) {
        state.ball.vx *= -1;
        playSelect();
      }
      if (state.ball.y < 5) {
        state.ball.vy *= -1;
        playSelect();
      }

      // Paddle hit
      if (state.ball.y >= canvas.height - 35 && state.ball.y <= canvas.height - 25 &&
          state.ball.x >= state.px && state.ball.x <= state.px + 80) {
        state.ball.vy *= -1;
        state.ball.y = canvas.height - 36;
        playSelect();
      }

      // Move Lasers
      state.lasers.forEach(l => l.y -= 6);
      state.lasers = state.lasers.filter(l => l.y > 0);

      // Laser Collisions
      state.lasers.forEach((l, lIdx) => {
        state.bricks.forEach(b => {
          if (b.hp > 0 && l.x > b.x && l.x < b.x + 44 && l.y > b.y && l.y < b.y + 16) {
            b.hp--;
            state.lasers.splice(lIdx, 1);
            state.score += 15;
            playExplosion();
          }
        });
      });

      // Ball Brick Collision
      state.bricks.forEach(b => {
        if (b.hp > 0 && state.ball.x > b.x && state.ball.x < b.x + 44 && state.ball.y > b.y && state.ball.y < b.y + 16) {
          b.hp--;
          state.ball.vy *= -1;
          state.score += 30;
          playExplosion();
        }
      });

      // Death check
      if (state.ball.y > canvas.height) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      // Win check
      if (state.bricks.every(b => b.hp <= 0)) {
        onGameOver(state.score + 1500);
        return;
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Bricks
      state.bricks.forEach(b => {
        if (b.hp > 0) {
          ctx.fillStyle = b.hp === 2 ? '#9d4edd' : '#00f0ff';
          ctx.fillRect(b.x, b.y, 44, 16);
        }
      });

      // Paddle
      ctx.fillStyle = '#ff007f';
      ctx.fillRect(state.px, canvas.height - 25, 80, 10);

      // Laser charge bar
      ctx.fillStyle = '#374151';
      ctx.fillRect(10, canvas.height - 10, canvas.width - 20, 4);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(10, canvas.height - 10, (canvas.width - 20) * (state.laserCharge / 100), 4);

      // Lasers
      ctx.fillStyle = '#ffd700';
      state.lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y, 2, 8);
      });

      // Ball
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(state.ball.x, state.ball.y, 6, 0, Math.PI * 2);
      ctx.fill();

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playSelect, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-blue rounded-lg bg-black cursor-none" />;
};

// -------------------------------------------------------------
// 17. VECTOR ASTEROIDS
// -------------------------------------------------------------
export const AsteroidsGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playLaser, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    ship: { x: 200, y: 200, angle: 0, vx: 0, vy: 0 },
    asteroids: [] as Array<{ x: number; y: number; r: number; vx: number; vy: number }>,
    lasers: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number }>,
    score: 0,
    keys: {} as Record<string, boolean>
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    // Spawn initial Asteroids
    for (let i = 0; i < 4; i++) {
      stateRef.current.asteroids.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 30,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key] = true;
      if (e.key === ' ' && !isPaused) {
        // shoot laser
        const angle = stateRef.current.ship.angle;
        stateRef.current.lasers.push({
          x: stateRef.current.ship.x + Math.cos(angle) * 12,
          y: stateRef.current.ship.y + Math.sin(angle) * 12,
          vx: Math.cos(angle) * 5,
          vy: Math.sin(angle) * 5,
          life: 60
        });
        playLaser();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;
      const { ship, keys, asteroids, lasers } = state;

      // Handle input
      if (keys['ArrowLeft'] || keys['a']) ship.angle -= 0.08;
      if (keys['ArrowRight'] || keys['d']) ship.angle += 0.08;
      if (keys['ArrowUp'] || keys['w']) {
        ship.vx += Math.cos(ship.angle) * 0.12;
        ship.vy += Math.sin(ship.angle) * 0.12;
      }

      // Physics
      ship.x += ship.vx;
      ship.y += ship.vy;
      ship.vx *= 0.99; // drag
      ship.vy *= 0.99;

      // Wrap edges
      if (ship.x < 0) ship.x = canvas.width;
      if (ship.x > canvas.width) ship.x = 0;
      if (ship.y < 0) ship.y = canvas.height;
      if (ship.y > canvas.height) ship.y = 0;

      // Update Asteroids
      asteroids.forEach(a => {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < -a.r) a.x = canvas.width + a.r;
        if (a.x > canvas.width + a.r) a.x = -a.r;
        if (a.y < -a.r) a.y = canvas.height + a.r;
        if (a.y > canvas.height + a.r) a.y = -a.r;
      });

      // Update Lasers
      lasers.forEach(l => {
        l.x += l.vx;
        l.y += l.vy;
        l.life--;
      });
      state.lasers = lasers.filter(l => l.life > 0);

      // Collisions
      lasers.forEach((l, lIdx) => {
        asteroids.forEach((a, aIdx) => {
          const dist = Math.hypot(l.x - a.x, l.y - a.y);
          if (dist < a.r) {
            // hit
            playExplosion();
            lasers.splice(lIdx, 1);
            if (a.r > 15) {
              // split
              asteroids.push({ x: a.x, y: a.y, r: a.r / 2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3 });
              asteroids.push({ x: a.x, y: a.y, r: a.r / 2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3 });
            }
            asteroids.splice(aIdx, 1);
            state.score += 50;
          }
        });
      });

      // Check crash
      const crashed = asteroids.some(a => Math.hypot(ship.x - a.x, ship.y - a.y) < a.r + 8);
      if (crashed) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      // Win Condition
      if (asteroids.length === 0) {
        onGameOver(state.score + 1000);
        return;
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ship
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-8, -8);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Asteroids
      ctx.strokeStyle = '#ff007f';
      ctx.lineWidth = 1.5;
      asteroids.forEach(a => {
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Lasers
      ctx.fillStyle = '#ffd700';
      lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y - 1, 3, 3);
      });

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPaused, onGameOver, playLaser, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 18. CYBER HIGHWAY CROSSING (CROSSY ROAD)
// -------------------------------------------------------------
export const CrossyGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playHurt } = useSound();
  const stateRef = useRef({
    px: 4, py: 9, // Grid coords (10x10 grid)
    cars: [] as Array<{ r: number; x: number; speed: number; w: number; color: string }>,
    score: 0,
    maxRow: 9
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const size = canvas.width / 10;

    // Define lanes: rows 1 to 8 are traffic lanes
    const colors = ['#ff007f', '#00f0ff', '#9d4edd', '#ffd700'];
    const cars = stateRef.current.cars;
    for (let r = 1; r <= 8; r++) {
      cars.push({
        r,
        x: Math.random() * canvas.width,
        speed: (Math.random() * 2 + 1) * (r % 2 === 0 ? 1 : -1),
        w: Math.random() * 20 + 30,
        color: colors[r % colors.length]
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const state = stateRef.current;
      if (e.key === 'ArrowUp') { state.py--; playSelect(); }
      else if (e.key === 'ArrowDown') { state.py = Math.min(9, state.py + 1); playSelect(); }
      else if (e.key === 'ArrowLeft') { state.px = Math.max(0, state.px - 1); playSelect(); }
      else if (e.key === 'ArrowRight') { state.px = Math.min(9, state.px + 1); playSelect(); }

      const rowScore = (9 - state.py) * 10;
      if (rowScore > state.score) {
        state.score = rowScore;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;

      // Update Cars position
      state.cars.forEach(c => {
        c.x += c.speed;
        if (c.x > canvas.width + 50) c.x = -60;
        if (c.x < -60) c.x = canvas.width + 50;

        // Collision Check (Convert player grid coords to pixels)
        const pX = state.px * size + size / 2;
        const pY = state.py * size + size / 2;

        const cY = c.r * size;
        const hitX = pX > c.x && pX < c.x + c.w;
        const hitY = pY > cY && pY < cY + size;

        if (hitX && hitY) {
          playHurt();
          onGameOver(state.score);
        }
      });

      // Win level bonus
      if (state.py === 0) {
        onGameOver(state.score + 500); // Won Level!
        return;
      }

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Safe Zones (Grid rows 0 and 9)
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, canvas.width, size);
      ctx.fillRect(0, 9 * size, canvas.width, size);

      // Lines
      ctx.strokeStyle = 'rgba(255,255,255,0.02)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 10; i++) {
        ctx.beginPath(); ctx.moveTo(0, i * size); ctx.lineTo(canvas.width, i * size); ctx.stroke();
      }

      // Cars
      state.cars.forEach(c => {
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x, c.r * size + 4, c.w, size - 8);
      });

      // Player
      ctx.fillStyle = '#39ff14'; // Bright green hacker frog
      ctx.fillRect(state.px * size + 6, state.py * size + 6, size - 12, size - 12);

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playSelect, playHurt]);

  return <canvas ref={canvasRef} width={350} height={350} className="w-full h-full aspect-square max-w-sm mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 19. GALAGA PROTOCOL
// -------------------------------------------------------------
export const GalagaGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playLaser, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    playerX: 200,
    lasers: [] as Array<{ x: number; y: number }>,
    enemies: [] as Array<{ x: number; y: number; speedY: number; id: number; pathProgress: number; radius: number }>,
    score: 0,
    frame: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key === 'ArrowLeft' && stateRef.current.playerX > 20) {
        stateRef.current.playerX -= 15;
      } else if (e.key === 'ArrowRight' && stateRef.current.playerX < canvas.width - 20) {
        stateRef.current.playerX += 15;
      } else if (e.key === ' ' || e.key === 'ArrowUp') {
        stateRef.current.lasers.push({ x: stateRef.current.playerX, y: canvas.height - 35 });
        playLaser();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const state = stateRef.current;
      state.frame++;

      // Spawning Enemies in loop (weaving entries)
      if (state.frame % 45 === 0) {
        state.enemies.push({
          x: Math.random() * (canvas.width - 40) + 20,
          y: -20,
          speedY: Math.random() * 1.5 + 1.2,
          pathProgress: Math.random() * Math.PI,
          radius: Math.random() * 15 + 10,
          id: Date.now()
        });
      }

      // Move Lasers
      state.lasers.forEach(l => l.y -= 6);
      state.lasers = state.lasers.filter(l => l.y > 0);

      // Move Enemies (Oscillating sine wave patterns)
      state.enemies.forEach(e => {
        e.y += e.speedY;
        e.x += Math.sin(e.y / 20) * 2; // Sine weave
      });

      // Crash / Out of bounds check
      const crashed = state.enemies.some(e => {
        const hitPlayer = Math.hypot(e.x - state.playerX, e.y - (canvas.height - 25)) < 22;
        return hitPlayer;
      });

      if (crashed) {
        playHurt();
        onGameOver(state.score);
        return;
      }

      // Filter offscreen enemies
      const beforeCount = state.enemies.length;
      state.enemies = state.enemies.filter(e => e.y < canvas.height);
      const missedCount = beforeCount - state.enemies.length;
      if (missedCount > 0) {
        // Missed enemies reduce score slightly or damage station
        state.score = Math.max(0, state.score - 5);
      }

      // Laser Hits
      state.lasers.forEach((l, lIdx) => {
        state.enemies.forEach((e, eIdx) => {
          const dist = Math.hypot(l.x - e.x, l.y - e.y);
          if (dist < 15) {
            state.enemies.splice(eIdx, 1);
            state.lasers.splice(lIdx, 1);
            state.score += 35;
            playExplosion();
          }
        });
      });

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Space stars background (simple parallax simulation)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      for (let i = 0; i < 15; i++) {
        const sx = (Math.sin(state.frame * 0.005 + i * 200) * 0.5 + 0.5) * canvas.width;
        const sy = ((state.frame + i * 50) % canvas.height);
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Ship
      ctx.save();
      ctx.translate(state.playerX, canvas.height - 25);
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-12, 10);
      ctx.lineTo(0, 4);
      ctx.lineTo(12, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Enemies
      state.enemies.forEach(e => {
        ctx.fillStyle = '#ff007f';
        ctx.beginPath();
        ctx.moveTo(e.x, e.y + 10);
        ctx.lineTo(e.x - 10, e.y - 8);
        ctx.lineTo(e.x + 10, e.y - 8);
        ctx.closePath();
        ctx.fill();
      });

      // Lasers
      ctx.fillStyle = '#ffd700';
      state.lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y, 2, 6);
      });

      animId = requestAnimationFrame(update);
    };

    update();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playLaser, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-pink rounded-lg bg-black" />;
};
