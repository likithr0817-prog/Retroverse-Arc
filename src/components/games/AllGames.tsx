'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSound } from '@/hooks/useSound';

interface GameProps {
  onGameOver: (score: number) => void;
  isPaused: boolean;
}

// Spark Particle Class for Upgraded Graphics
class NeonParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 4;
    this.vy = (Math.random() - 0.5) * 4;
    this.size = Math.random() * 3 + 1;
    this.color = color;
    this.alpha = 1;
    this.life = 0;
    this.maxLife = Math.random() * 30 + 15;
  }

  update(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life += dt;
    this.alpha = Math.max(0, 1 - this.life / this.maxLife);
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// -------------------------------------------------------------
// 1. SNAKE NEON
// -------------------------------------------------------------
export const SnakeGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playHurt } = useSound();
  const stateRef = useRef({
    snake: [{ x: 10, y: 10 }],
    food: { x: 5, y: 5 },
    dir: { x: 1, y: 0 },
    score: 0,
    particles: [] as NeonParticle[],
    accumulatedTime: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();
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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;

      // Normalize dt relative to 60fps
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;
        state.accumulatedTime += delta;

        // Update particles at high FPS
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Move snake on a fixed tick accumulator (100ms) for grid movement
        if (state.accumulatedTime >= 100) {
          state.accumulatedTime = 0;
          const { snake, food, dir } = state;
          const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

          // Collision check
          if (head.x < 0 || head.x >= gridCount || head.y < 0 || head.y >= gridCount ||
              snake.some(s => s.x === head.x && s.y === head.y)) {
            playHurt();
            onGameOver(state.score);
            return;
          }

          snake.unshift(head);

          // Eat food
          if (head.x === food.x && head.y === food.y) {
            state.score += 10;
            playSelect();
            spawnFood();
            
            // Spawn neon particles at eat position
            const size = canvas.width / gridCount;
            const px = (food.x + 0.5) * size;
            const py = (food.y + 0.5) * size;
            for (let i = 0; i < 15; i++) {
              state.particles.push(new NeonParticle(px, py, '#ff007f'));
            }
          } else {
            snake.pop();
          }
        }
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid helper lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= gridCount; i++) {
        const pos = (canvas.width / gridCount) * i;
        ctx.beginPath(); ctx.moveTo(pos, 0); ctx.lineTo(pos, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, pos); ctx.lineTo(canvas.width, pos); ctx.stroke();
      }

      const size = canvas.width / gridCount;
      const { snake, food, particles } = stateRef.current;

      // Draw Food (Pulsing Glow)
      ctx.save();
      const pulse = Math.sin(timestamp * 0.007) * 2;
      ctx.shadowBlur = 15 + pulse;
      ctx.shadowColor = '#ff007f';
      ctx.fillStyle = '#ff007f';
      ctx.beginPath();
      ctx.arc((food.x + 0.5) * size, (food.y + 0.5) * size, (size / 2.3) + (pulse * 0.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw Particles
      particles.forEach(p => p.draw(ctx));

      // Draw Snake with gradients and head details
      snake.forEach((part, i) => {
        ctx.save();
        ctx.shadowBlur = i === 0 ? 18 : 6;
        ctx.shadowColor = '#00f0ff';
        
        // Rounded segment design
        const r = size / 2.5;
        const x = part.x * size;
        const y = part.y * size;
        
        ctx.fillStyle = i === 0 ? '#00f0ff' : `rgba(0, 240, 255, ${Math.max(0.3, 1 - i * 0.04)})`;
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, size - 2, size - 2, r);
        ctx.fill();

        // Draw head eyes to look high-quality
        if (i === 0) {
          ctx.fillStyle = '#09090b';
          const { dir } = stateRef.current;
          let ex1 = x + size/3, ey1 = y + size/3;
          let ex2 = x + 2*size/3, ey2 = y + size/3;
          if (dir.x !== 0) {
            ex1 = x + size/2; ex2 = x + size/2;
            ey1 = y + size/3; ey2 = y + 2*size/3;
          }
          ctx.beginPath(); ctx.arc(ex1, ey1, 2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ex2, ey2, 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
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
    frame: 0,
    particles: [] as NeonParticle[],
    accumulatedTime: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const handleJump = () => {
      if (isPaused) return;
      stateRef.current.velocity = -6.5;
      playLaser();

      // Thrust particles
      const state = stateRef.current;
      for (let i = 0; i < 8; i++) {
        state.particles.push(new NeonParticle(90, state.probeY, '#ffd700'));
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') handleJump();
    };

    window.addEventListener('keydown', handleKeyDown);
    canvas.addEventListener('mousedown', handleJump);

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;
        state.frame += dt;

        // Physics
        state.velocity += 0.35 * dt; // Gravity
        state.probeY += state.velocity * dt;

        // Particles
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Spawn pipes
        state.accumulatedTime += delta;
        if (state.accumulatedTime >= 1500) {
          state.accumulatedTime = 0;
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
        state.pipes.forEach(p => p.x -= 2.5 * dt);

        // Score check (probe is at X=100)
        state.pipes.forEach(p => {
          if (p.x < 100 && p.x + 2.5 * dt >= 100) {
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
      }

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Draw pipes (Neon outlines)
      state.pipes.forEach(p => {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff007f';
        ctx.strokeStyle = '#ff007f';
        ctx.lineWidth = 3;
        ctx.fillStyle = 'rgba(255, 0, 127, 0.1)';
        
        ctx.fillRect(p.x, 0, 50, p.top);
        ctx.strokeRect(p.x, 0, 50, p.top);

        ctx.fillRect(p.x, canvas.height - p.bottom, 50, p.bottom);
        ctx.strokeRect(p.x, canvas.height - p.bottom, 50, p.bottom);
        ctx.restore();
      });

      // Draw Particles
      state.particles.forEach(p => p.draw(ctx));

      // Draw Cyber Probe (Glowing sphere with fire nozzle)
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00f0ff';
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(100, state.probeY, 12, 0, Math.PI * 2);
      ctx.fill();

      // Nozzle tail flame
      ctx.fillStyle = '#ff8c00';
      ctx.beginPath();
      ctx.moveTo(88, state.probeY - 4);
      ctx.lineTo(76 + Math.sin(timestamp * 0.02) * 5, state.probeY);
      ctx.lineTo(88, state.probeY + 4);
      ctx.fill();
      ctx.restore();

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playLaser, playHurt]);

  return <canvas ref={canvasRef} width={400} height={500} className="w-full h-full max-w-md mx-auto border-2 border-neon-pink rounded-lg bg-black cursor-pointer" />;
};

// -------------------------------------------------------------
// 3. NEON BLOCKS (TETRIS)
// -------------------------------------------------------------
export const TetrisGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playExplosion, playHurt } = useSound();

  const stateRef = useRef({
    board: Array(20).fill(null).map(() => Array(10).fill(0)),
    score: 0,
    currentPiece: SHAPES[0],
    pieceColor: SHAPE_COLORS[0],
    x: 3,
    y: 0,
    dropCounter: 0,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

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
      const blockSize = canvas.width / 10;
      
      for (let r = 20 - 1; r >= 0; r--) {
        if (state.board[r].every(val => val !== 0)) {
          // Spawn particle explosion across the row
          for (let c = 0; c < 10; c++) {
            const px = (c + 0.5) * blockSize;
            const py = (r + 0.5) * blockSize;
            for (let k = 0; k < 6; k++) {
              state.particles.push(new NeonParticle(px, py, state.board[r][c] as string));
            }
          }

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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;
        state.dropCounter += delta;

        // Particles
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Fixed rate game loop drop
        if (state.dropCounter >= 500) {
          state.dropCounter = 0;
          if (!checkCollision(state.x, state.y + 1, state.currentPiece)) {
            state.y++;
          } else {
            mergePiece();
            clearLines();
            spawnNewPiece();
          }
        }
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const size = canvas.width / 10;
      const state = stateRef.current;

      // Draw Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        ctx.beginPath(); ctx.moveTo(i * size, 0); ctx.lineTo(i * size, canvas.height); ctx.stroke();
      }
      for (let j = 0; j <= 20; j++) {
        ctx.beginPath(); ctx.moveTo(0, j * size); ctx.lineTo(canvas.width, j * size); ctx.stroke();
      }

      // Draw Board
      for (let r = 0; r < 20; r++) {
        for (let c = 0; c < 10; c++) {
          if (state.board[r][c]) {
            ctx.save();
            ctx.fillStyle = state.board[r][c] as string;
            ctx.shadowBlur = 8;
            ctx.shadowColor = state.board[r][c] as string;
            ctx.fillRect(c * size + 1.5, r * size + 1.5, size - 3, size - 3);
            ctx.restore();
          }
        }
      }

      // Draw Current Piece
      ctx.save();
      ctx.fillStyle = state.pieceColor;
      ctx.shadowBlur = 10;
      ctx.shadowColor = state.pieceColor;
      state.currentPiece.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val) {
            ctx.fillRect((state.x + c) * size + 1.5, (state.y + r) * size + 1.5, size - 3, size - 3);
          }
        });
      });
      ctx.restore();

      // Draw Particles
      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    spawnNewPiece();
    animId = requestAnimationFrame(updateLoop);

    return () => {
      cancelAnimationFrame(animId);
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
    dir: { x: 0, y: 0 },
    ghosts: [
      { x: 8, y: 8, color: '#ff007f', vx: 1, vy: 0 },
      { x: 8, y: 1, color: '#00f0ff', vx: 0, vy: 1 }
    ],
    score: 0,
    dots: Array(10).fill(null).map(() => Array(10).fill(true)),
    accumulatedTime: 0,
    frame: 0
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

    let animId: number;
    let lastTime = performance.now();
    const size = canvas.width / 10;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      switch (e.key) {
        case 'ArrowUp': stateRef.current.dir = { x: 0, y: -1 }; break;
        case 'ArrowDown': stateRef.current.dir = { x: 0, y: 1 }; break;
        case 'ArrowLeft': stateRef.current.dir = { x: -1, y: 0 }; break;
        case 'ArrowRight': stateRef.current.dir = { x: 1, y: 0 }; break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;
        state.frame += dt;
        state.accumulatedTime += delta;

        // Game ticks at 250ms interval for grid movement
        if (state.accumulatedTime >= 220) {
          state.accumulatedTime = 0;
          
          let nx = state.px + state.dir.x;
          let ny = state.py + state.dir.y;
          
          if (maze[ny] && maze[ny][nx] === 0) {
            state.px = nx;
            state.py = ny;
            if (state.dots[ny][nx]) {
              state.dots[ny][nx] = false;
              state.score += 10;
              playSelect();
            }
          }

          // Move Ghosts
          state.ghosts.forEach(g => {
            let gnx = g.x + g.vx;
            let gny = g.y + g.vy;
            if (maze[gny] && maze[gny][gnx] === 0) {
              g.x = gnx;
              g.y = gny;
            } else {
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
              onGameOver(state.score);
            }
          });

          // Check win
          let remainingDots = 0;
          for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 10; c++) {
              if (maze[r][c] === 0 && state.dots[r][c]) remainingDots++;
            }
          }

          if (remainingDots === 0) {
            onGameOver(state.score + 500);
            return;
          }
        }
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Draw Maze & pulsing dots
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          if (maze[r][c] === 1) {
            ctx.fillStyle = '#111827';
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
            ctx.lineWidth = 1;
            ctx.fillRect(c * size, r * size, size, size);
            ctx.strokeRect(c * size, r * size, size, size);
          } else if (state.dots[r][c]) {
            ctx.save();
            const pulse = Math.sin(timestamp * 0.01 + r + c) * 1.5;
            ctx.fillStyle = '#ffd700';
            ctx.shadowBlur = 6;
            ctx.shadowColor = '#ffd700';
            ctx.beginPath();
            ctx.arc((c + 0.5) * size, (r + 0.5) * size, 3.5 + pulse * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // Draw Pacman (Mouth Animation)
      ctx.save();
      ctx.fillStyle = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#00f0ff';
      
      const pxAngle = state.dir.x === 1 ? 0 : state.dir.x === -1 ? Math.PI : state.dir.y === 1 ? Math.PI/2 : 3*Math.PI/2;
      const mouthOpen = Math.abs(Math.sin(state.frame * 0.15)) * 0.2;

      ctx.beginPath();
      ctx.arc(
        (state.px + 0.5) * size, 
        (state.py + 0.5) * size, 
        size / 2.4, 
        (pxAngle + mouthOpen) * Math.PI, 
        (pxAngle + 2 - mouthOpen) * Math.PI
      );
      ctx.lineTo((state.px + 0.5) * size, (state.py + 0.5) * size);
      ctx.fill();
      ctx.restore();

      // Draw Ghosts with shifting eyes
      state.ghosts.forEach(g => {
        ctx.save();
        ctx.fillStyle = g.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = g.color;
        ctx.beginPath();
        const gx = (g.x + 0.5) * size;
        const gy = (g.y + 0.5) * size;
        ctx.arc(gx, gy - 2, size / 2.6, Math.PI, 0);
        ctx.lineTo(gx + size / 2.6, gy + size / 2.6);
        ctx.lineTo(gx - size / 2.6, gy + size / 2.6);
        ctx.closePath();
        ctx.fill();

        // Shifting eyes
        ctx.fillStyle = '#ffffff';
        const eyeX1 = gx - 4 + g.vx * 2;
        const eyeX2 = gx + 4 + g.vx * 2;
        const eyeY = gy - 3 + g.vy * 2;
        ctx.beginPath(); ctx.arc(eyeX1, eyeY, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(eyeX2, eyeY, 2.5, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.arc(eyeX1 + g.vx, eyeY + g.vy, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(eyeX2 + g.vx, eyeY + g.vy, 1, 0, Math.PI * 2); ctx.fill();

        ctx.restore();
      });

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playSelect, playHurt]);

  return <canvas ref={canvasRef} width={350} height={350} className="w-full h-full aspect-square max-w-sm mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 5. SPACE INVADERS (PIXEL GRID DEFENDERS)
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
    gameOver: false,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;

        // Update particles
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Update Lasers position
        state.lasers.forEach(l => l.y -= 5 * dt);
        state.lasers = state.lasers.filter(l => l.y > 0);

        // Move Invaders
        let edge = false;
        state.invaders.forEach(inv => {
          inv.x += state.direction * 1.2 * dt;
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
              
              // Spawn explosion sparks
              for (let k = 0; k < 8; k++) {
                state.particles.push(new NeonParticle(inv.x + 10, inv.y + 8, '#9d4edd'));
              }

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
      }

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Draw Invaders (Weaving scale animation)
      ctx.save();
      ctx.fillStyle = '#9d4edd';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#9d4edd';
      state.invaders.forEach(inv => {
        // Alien wiggle scale
        const wiggle = Math.sin(timestamp * 0.01 + inv.id) * 1.5;
        ctx.fillRect(inv.x - wiggle/2, inv.y, 22 + wiggle, 16);
      });
      ctx.restore();

      // Draw Player
      ctx.save();
      ctx.fillStyle = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#00f0ff';
      ctx.fillRect(state.playerX - 15, canvas.height - 30, 30, 15);
      ctx.fillRect(state.playerX - 4, canvas.height - 38, 8, 8);
      ctx.restore();

      // Draw Lasers
      ctx.fillStyle = '#ff007f';
      state.lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y, 2, 8);
      });

      // Draw Particles
      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playLaser, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-purple rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 6. BREAKOUT (WALL SHATTERER)
// -------------------------------------------------------------
export const BreakoutGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    px: 160,
    ball: { x: 200, y: 300, vx: 3.2, vy: -3.2 },
    ballTrail: [] as Array<{ x: number; y: number }>,
    bricks: [] as Array<{ x: number; y: number; hit: boolean }>,
    score: 0,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;

        // Update particles
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Store Ball Trail
        state.ballTrail.push({ x: state.ball.x, y: state.ball.y });
        if (state.ballTrail.length > 5) state.ballTrail.shift();

        // Move Ball
        state.ball.x += state.ball.vx * dt;
        state.ball.y += state.ball.vy * dt;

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

            // Spawn sparks
            for (let i = 0; i < 8; i++) {
              state.particles.push(new NeonParticle(state.ball.x, state.ball.y, '#ff8c00'));
            }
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
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Draw Bricks
      state.bricks.forEach(b => {
        if (!b.hit) {
          ctx.save();
          ctx.fillStyle = '#ff8c00';
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#ff8c00';
          ctx.fillRect(b.x + 1, b.y + 1, 42, 14);
          ctx.restore();
        }
      });

      // Draw Paddle
      ctx.save();
      ctx.fillStyle = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00f0ff';
      ctx.fillRect(state.px, canvas.height - 25, 70, 10);
      ctx.restore();

      // Draw Ball Trail
      state.ballTrail.forEach((pos, i) => {
        ctx.save();
        ctx.globalAlpha = (i + 1) / state.ballTrail.length * 0.4;
        ctx.fillStyle = '#ff007f';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Draw Ball
      ctx.save();
      ctx.fillStyle = '#ff007f';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#ff007f';
      ctx.beginPath();
      ctx.arc(state.ball.x, state.ball.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw Particles
      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isPaused, onGameOver, playSelect, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-blue rounded-lg bg-black cursor-none" />;
};

// -------------------------------------------------------------
// 7. PONG (CYBER PING-PONG)
// -------------------------------------------------------------
export const PongGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playHurt } = useSound();
  const stateRef = useRef({
    p1: 150,
    p2: 150,
    ball: { x: 200, y: 200, vx: 4, vy: 2 },
    ballTrail: [] as Array<{ x: number; y: number }>,
    score: 0,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const handleMouseMove = (e: MouseEvent) => {
      if (isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const relativeY = e.clientY - rect.top;
      stateRef.current.p1 = Math.max(10, Math.min(canvas.height - 70, relativeY - 30));
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;

        // Update particles
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Store Ball Trail
        state.ballTrail.push({ x: state.ball.x, y: state.ball.y });
        if (state.ballTrail.length > 5) state.ballTrail.shift();

        // Ball Move
        state.ball.x += state.ball.vx * dt;
        state.ball.y += state.ball.vy * dt;

        // Wall Bounce y
        if (state.ball.y < 10 || state.ball.y > canvas.height - 10) {
          state.ball.vy *= -1;
          playSelect();
        }

        // AI Logic
        const diff = state.ball.y - (state.p2 + 30);
        if (diff > 5) state.p2 += 3.5 * dt;
        else if (diff < -5) state.p2 -= 3.5 * dt;
        state.p2 = Math.max(10, Math.min(canvas.height - 70, state.p2));

        // Left paddle collision
        if (state.ball.x < 30 && state.ball.x > 18 &&
            state.ball.y > state.p1 && state.ball.y < state.p1 + 60) {
          state.ball.vx *= -1.05; // speed up slightly
          state.ball.x = 31;
          state.score += 5;
          playSelect();

          // Spawn sparks
          for (let i = 0; i < 6; i++) {
            state.particles.push(new NeonParticle(state.ball.x, state.ball.y, '#ff007f'));
          }
        }

        // Right paddle collision
        if (state.ball.x > canvas.width - 30 && state.ball.x < canvas.width - 18 &&
            state.ball.y > state.p2 && state.ball.y < state.p2 + 60) {
          state.ball.vx *= -1.05;
          state.ball.x = canvas.width - 31;
          playSelect();

          // Spawn sparks
          for (let i = 0; i < 6; i++) {
            state.particles.push(new NeonParticle(state.ball.x, state.ball.y, '#00f0ff'));
          }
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
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Middle Line
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(200, 0); ctx.lineTo(200, 400);
      ctx.stroke();
      ctx.setLineDash([]);

      // Paddles
      ctx.save();
      ctx.fillStyle = '#ff007f';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff007f';
      ctx.fillRect(20, state.p1, 10, 60);

      ctx.fillStyle = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00f0ff';
      ctx.fillRect(canvas.width - 30, state.p2, 10, 60);
      ctx.restore();

      // Ball Trail
      state.ballTrail.forEach((pos, i) => {
        ctx.save();
        ctx.globalAlpha = (i + 1) / state.ballTrail.length * 0.3;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pos.x - 4, pos.y - 4, 8, 8);
        ctx.restore();
      });

      // Ball
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(state.ball.x - 4, state.ball.y - 4, 8, 8);

      // Draw Particles
      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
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
    speed: 4.5,
    accumulatedTime: 0,
    frame: 0,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const handleJump = () => {
      if (isPaused) return;
      const state = stateRef.current;
      if (!state.isJumping) {
        state.dinoVy = -11;
        state.isJumping = true;
        playSelect();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') handleJump();
    };

    window.addEventListener('keydown', handleKeyDown);
    canvas.addEventListener('mousedown', handleJump);

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;
        state.frame += dt;

        // Gravity and Jump update
        state.dinoY += state.dinoVy * dt;
        state.dinoVy += 0.55 * dt; // Gravity
        
        const ground = canvas.height - 60;
        if (state.dinoY >= ground) {
          state.dinoY = ground;
          state.dinoVy = 0;
          state.isJumping = false;
        }

        // Spawn Obstacles
        state.accumulatedTime += delta;
        if (state.accumulatedTime >= 1200 + Math.random() * 800) {
          state.accumulatedTime = 0;
          state.obstacles.push({
            x: canvas.width,
            w: Math.random() * 15 + 15,
            h: Math.random() * 20 + 20
          });
        }

        // Running dust particles
        if (!state.isJumping && Math.random() < 0.15) {
          state.particles.push(new NeonParticle(100, ground, '#555555'));
        }

        // Update particles
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Update Obstacles
        state.obstacles.forEach(o => o.x -= state.speed * dt);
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
        state.speed += 0.001 * dt; // Accelerate
      }

      // Render
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Floor line
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 60); ctx.lineTo(canvas.width, canvas.height - 60);
      ctx.stroke();

      // Dino with leg-flip animation
      ctx.save();
      ctx.fillStyle = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00f0ff';
      ctx.fillRect(80, state.dinoY - 30, 20, 30);
      
      // Draw running legs
      ctx.fillStyle = '#ff007f';
      const legOffset = Math.floor(state.frame / 5) % 2;
      if (state.isJumping) {
        ctx.fillRect(82, state.dinoY, 4, 6);
        ctx.fillRect(94, state.dinoY, 4, 6);
      } else {
        if (legOffset === 0) {
          ctx.fillRect(82, state.dinoY, 4, 6); // leg down
          ctx.fillRect(92, state.dinoY - 3, 4, 4); // leg up
        } else {
          ctx.fillRect(82, state.dinoY - 3, 4, 4); // leg up
          ctx.fillRect(92, state.dinoY, 4, 6); // leg down
        }
      }
      ctx.restore();

      // Obstacles
      ctx.save();
      ctx.fillStyle = '#ff007f';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ff007f';
      state.obstacles.forEach(o => {
        ctx.fillRect(o.x, canvas.height - 60 - o.h, o.w, o.h);
      });
      ctx.restore();

      // Particles
      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playSelect, playHurt]);

  return <canvas ref={canvasRef} width={500} height={300} className="w-full h-full max-w-lg mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 9. MATRIX 2048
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

    let rotatedCount = 0;
    if (direction === 'up') { rotatedCount = 3; }
    else if (direction === 'right') { rotatedCount = 2; }
    else if (direction === 'down') { rotatedCount = 1; }

    let tempBoard = newBoard;
    for (let i = 0; i < rotatedCount; i++) tempBoard = rotate(tempBoard);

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
// 10. NEON GRID-MATCH (TIC TAC TOE)
// -------------------------------------------------------------
export const TicTacToeGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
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
// 11. GRANDMASTER AI (CHESS)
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
      if (board[idx] && board[idx] === board[idx]!.toUpperCase()) {
        setSelectedIdx(idx);
        playSelect();
      }
    } else {
      if (idx === selectedIdx) {
        setSelectedIdx(null);
        return;
      }

      const newBoard = [...board];
      newBoard[idx] = board[selectedIdx];
      newBoard[selectedIdx] = null;
      setBoard(newBoard);
      setSelectedIdx(null);
      playSelect();

      setTimeout(() => {
        const blackPieces = newBoard.map((p, i) => p && p === p.toLowerCase() ? i : null).filter(p => p !== null) as number[];
        if (blackPieces.length > 0) {
          const randPieceIdx = blackPieces[Math.floor(Math.random() * blackPieces.length)];
          const validMoves: number[] = [];
          for (let i = 0; i < 64; i++) {
            if (!newBoard[i] || newBoard[i] === newBoard[i]!.toUpperCase()) validMoves.push(i);
          }
          if (validMoves.length > 0) {
            const destIdx = validMoves[Math.floor(Math.random() * validMoves.length)];
            
            if (newBoard[destIdx] === 'K') {
              playHurt();
              onGameOver(50); // Loss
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
// 12. CYBER SUDOKU
// -------------------------------------------------------------
export const SudokuGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const [board, setBoard] = useState<number[]>(() => {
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
// 13. GRID DECRYPTER (MINESWEEPER)
// -------------------------------------------------------------
export const MinesweeperGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const size = 8;
  const mineCount = 10;
  const { playSelect, playExplosion, playHurt } = useSound();
  
  const [grid, setGrid] = useState<Array<{ value: number; revealed: boolean; flagged: boolean }>>(() => {
    const g = Array(size * size).fill(null).map(() => ({ value: 0, revealed: false, flagged: false }));
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const idx = Math.floor(Math.random() * g.length);
      if (g[idx].value !== -1) {
        g[idx].value = -1;
        minesPlaced++;
      }
    }
    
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
      playExplosion();
      playHurt();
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

    const safeCells = grid.length - mineCount;
    const revealedSafeCount = newGrid.filter(c => c.value !== -1 && c.revealed).length;
    if (revealedSafeCount === safeCells) {
      onGameOver(250);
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
// 14. NEON GRAVITY ROWS (CONNECT FOUR)
// -------------------------------------------------------------
export const Connect4Game: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const cols = 7;
  const rows = 6;
  const [board, setBoard] = useState<(string | null)[]>(Array(cols * rows).fill(null));
  const { playSelect, playHurt } = useSound();

  const checkWinner = (grid: (string | null)[]) => {
    const checkLine = (a: number, b: number, c: number, d: number) => {
      return grid[a] && grid[a] === grid[b] && grid[a] === grid[c] && grid[a] === grid[d];
    };
    
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 3; c++) {
        const start = r * cols + c;
        if (checkLine(start, start + 1, start + 2, start + 3)) return grid[start];
      }
    }
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows - 3; r++) {
        const start = r * cols + c;
        if (checkLine(start, start + cols, start + cols * 2, start + cols * 3)) return grid[start];
      }
    }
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
    let targetIdx = -1;
    for (let r = rows - 1; r >= 0; r--) {
      const idx = r * cols + colIdx;
      if (newBoard[idx] === null) {
        targetIdx = idx;
        break;
      }
    }

    if (targetIdx === -1) return;

    newBoard[targetIdx] = 'R';
    setBoard(newBoard);

    if (checkWinner(newBoard)) {
      onGameOver(150);
      return;
    }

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
            onGameOver(0);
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
// 15. VRAM MATCHER (MEMORY GAME)
// -------------------------------------------------------------
export const MemoryGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const icons = ['🕹️', '👾', '🎮', '💾', '💿', '🔌', '📡', '🖥️'];
  const [cards, setCards] = useState<Array<{ id: number; icon: string; flipped: boolean; matched: boolean }>>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const { playSelect, playExplosion } = useSound();

  useEffect(() => {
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
            onGameOver(200);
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
    score: 0,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;

        state.laserCharge = Math.min(100, state.laserCharge + 0.15 * dt);

        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        state.ball.x += state.ball.vx * dt;
        state.ball.y += state.ball.vy * dt;

        if (state.ball.x < 5 || state.ball.x > canvas.width - 5) {
          state.ball.vx *= -1;
          playSelect();
        }
        if (state.ball.y < 5) {
          state.ball.vy *= -1;
          playSelect();
        }

        if (state.ball.y >= canvas.height - 35 && state.ball.y <= canvas.height - 25 &&
            state.ball.x >= state.px && state.ball.x <= state.px + 80) {
          state.ball.vy *= -1;
          state.ball.y = canvas.height - 36;
          playSelect();
        }

        state.lasers.forEach(l => l.y -= 6 * dt);
        state.lasers = state.lasers.filter(l => l.y > 0);

        state.lasers.forEach((l, lIdx) => {
          state.bricks.forEach(b => {
            if (b.hp > 0 && l.x > b.x && l.x < b.x + 44 && l.y > b.y && l.y < b.y + 16) {
              b.hp--;
              state.lasers.splice(lIdx, 1);
              state.score += 15;
              playExplosion();

              for (let k = 0; k < 6; k++) {
                state.particles.push(new NeonParticle(l.x, l.y, '#ffd700'));
              }
            }
          });
        });

        state.bricks.forEach(b => {
          if (b.hp > 0 && state.ball.x > b.x && state.ball.x < b.x + 44 && state.ball.y > b.y && state.ball.y < b.y + 16) {
            b.hp--;
            state.ball.vy *= -1;
            state.score += 30;
            playExplosion();

            for (let k = 0; k < 8; k++) {
              state.particles.push(new NeonParticle(state.ball.x, state.ball.y, '#ff007f'));
            }
          }
        });

        if (state.ball.y > canvas.height) {
          playHurt();
          onGameOver(state.score);
          return;
        }

        if (state.bricks.every(b => b.hp <= 0)) {
          onGameOver(state.score + 1500);
          return;
        }
      }

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      state.bricks.forEach(b => {
        if (b.hp > 0) {
          ctx.save();
          ctx.fillStyle = b.hp === 2 ? '#9d4edd' : '#00f0ff';
          ctx.shadowBlur = 8;
          ctx.shadowColor = b.hp === 2 ? '#9d4edd' : '#00f0ff';
          ctx.fillRect(b.x + 1, b.y + 1, 42, 14);
          ctx.restore();
        }
      });

      ctx.save();
      ctx.fillStyle = '#ff007f';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff007f';
      ctx.fillRect(state.px, canvas.height - 25, 80, 10);
      ctx.restore();

      ctx.fillStyle = '#374151';
      ctx.fillRect(10, canvas.height - 10, canvas.width - 20, 4);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(10, canvas.height - 10, (canvas.width - 20) * (state.laserCharge / 100), 4);

      ctx.fillStyle = '#ffd700';
      state.lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y, 2, 8);
      });

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ffffff';
      ctx.beginPath();
      ctx.arc(state.ball.x, state.ball.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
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
    asteroids: [] as Array<{ x: number; y: number; r: number; vx: number; vy: number; vertices: Array<{x: number; y: number}> }>,
    lasers: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number }>,
    score: 0,
    keys: {} as Record<string, boolean>,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const generateAsteroidVertices = (r: number) => {
      const numPoints = 8 + Math.floor(Math.random() * 5);
      const vertices = [];
      for (let i = 0; i < numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;
        const radiusNoise = r * (0.85 + Math.random() * 0.3);
        vertices.push({
          x: Math.cos(angle) * radiusNoise,
          y: Math.sin(angle) * radiusNoise
        });
      }
      return vertices;
    };

    for (let i = 0; i < 4; i++) {
      stateRef.current.asteroids.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 30,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        vertices: generateAsteroidVertices(30)
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key] = true;
      if (e.key === ' ' && !isPaused) {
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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;
        const { ship, keys, asteroids, lasers } = state;

        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        if (keys['ArrowLeft'] || keys['a']) ship.angle -= 0.08 * dt;
        if (keys['ArrowRight'] || keys['d']) ship.angle += 0.08 * dt;
        if (keys['ArrowUp'] || keys['w']) {
          ship.vx += Math.cos(ship.angle) * 0.12 * dt;
          ship.vy += Math.sin(ship.angle) * 0.12 * dt;

          // Thruster flames
          if (Math.random() < 0.3) {
            state.particles.push(new NeonParticle(ship.x - Math.cos(ship.angle) * 10, ship.y - Math.sin(ship.angle) * 10, '#ffd700'));
          }
        }

        ship.x += ship.vx * dt;
        ship.y += ship.vy * dt;
        ship.vx *= Math.pow(0.99, dt);
        ship.vy *= Math.pow(0.99, dt);

        if (ship.x < 0) ship.x = canvas.width;
        if (ship.x > canvas.width) ship.x = 0;
        if (ship.y < 0) ship.y = canvas.height;
        if (ship.y > canvas.height) ship.y = 0;

        asteroids.forEach(a => {
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          if (a.x < -a.r) a.x = canvas.width + a.r;
          if (a.x > canvas.width + a.r) a.x = -a.r;
          if (a.y < -a.r) a.y = canvas.height + a.r;
          if (a.y > canvas.height + a.r) a.y = -a.r;
        });

        lasers.forEach(l => {
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          l.life -= dt;
        });
        state.lasers = lasers.filter(l => l.life > 0);

        lasers.forEach((l, lIdx) => {
          asteroids.forEach((a, aIdx) => {
            const dist = Math.hypot(l.x - a.x, l.y - a.y);
            if (dist < a.r) {
              playExplosion();
              
              for (let k = 0; k < 12; k++) {
                state.particles.push(new NeonParticle(a.x, a.y, '#ff007f'));
              }

              lasers.splice(lIdx, 1);
              if (a.r > 15) {
                asteroids.push({ x: a.x, y: a.y, r: a.r / 2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, vertices: generateAsteroidVertices(a.r / 2) });
                asteroids.push({ x: a.x, y: a.y, r: a.r / 2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, vertices: generateAsteroidVertices(a.r / 2) });
              }
              asteroids.splice(aIdx, 1);
              state.score += 50;
            }
          });
        });

        const crashed = asteroids.some(a => Math.hypot(ship.x - a.x, ship.y - a.y) < a.r + 8);
        if (crashed) {
          playHurt();
          onGameOver(state.score);
          return;
        }

        if (asteroids.length === 0) {
          onGameOver(state.score + 1000);
          return;
        }
      }

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Draw Ship
      ctx.save();
      ctx.translate(state.ship.x, state.ship.y);
      ctx.rotate(state.ship.angle);
      ctx.strokeStyle = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00f0ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-8, -8);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.stroke();

      // Fire flame if thruster active
      if (state.keys['ArrowUp'] || state.keys['w']) {
        ctx.fillStyle = '#ff8c00';
        ctx.beginPath();
        ctx.moveTo(-5, -3);
        ctx.lineTo(-15 - Math.sin(timestamp * 0.05) * 5, 0);
        ctx.lineTo(-5, 3);
        ctx.fill();
      }
      ctx.restore();

      // Draw Vector Asteroids
      ctx.save();
      ctx.strokeStyle = '#ff007f';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff007f';
      ctx.lineWidth = 1.5;
      state.asteroids.forEach(a => {
        ctx.beginPath();
        ctx.moveTo(a.x + a.vertices[0].x, a.y + a.vertices[0].y);
        for (let i = 1; i < a.vertices.length; i++) {
          ctx.lineTo(a.x + a.vertices[i].x, a.y + a.vertices[i].y);
        }
        ctx.closePath();
        ctx.stroke();
      });
      ctx.restore();

      // Draw Lasers
      ctx.fillStyle = '#ffd700';
      state.lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y - 1, 3, 3);
      });

      // Draw Particles
      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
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
    px: 4, py: 9,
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
    let lastTime = performance.now();
    const size = canvas.width / 10;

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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;

        state.cars.forEach(c => {
          c.x += c.speed * dt;
          if (c.x > canvas.width + 50) c.x = -60;
          if (c.x < -60) c.x = canvas.width + 50;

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

        if (state.py === 0) {
          onGameOver(state.score + 500);
          return;
        }
      }

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, canvas.width, size);
      ctx.fillRect(0, 9 * size, canvas.width, size);

      ctx.strokeStyle = 'rgba(255,255,255,0.02)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 10; i++) {
        ctx.beginPath(); ctx.moveTo(0, i * size); ctx.lineTo(canvas.width, i * size); ctx.stroke();
      }

      const state = stateRef.current;

      // Draw Cars
      state.cars.forEach(c => {
        ctx.save();
        ctx.fillStyle = c.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = c.color;
        ctx.fillRect(c.x, c.r * size + 4, c.w, size - 8);

        // Headlights
        ctx.fillStyle = '#ffffff';
        if (c.speed > 0) {
          ctx.fillRect(c.x + c.w - 3, c.r * size + 6, 3, 3);
          ctx.fillRect(c.x + c.w - 3, c.r * size + size - 9, 3, 3);
        } else {
          ctx.fillRect(c.x, c.r * size + 6, 3, 3);
          ctx.fillRect(c.x, c.r * size + size - 9, 3, 3);
        }
        ctx.restore();
      });

      // Player
      ctx.save();
      ctx.fillStyle = '#39ff14';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#39ff14';
      ctx.fillRect(state.px * size + 6, state.py * size + 6, size - 12, size - 12);
      ctx.restore();

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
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
    frame: 0,
    accumulatedTime: 0,
    particles: [] as NeonParticle[]
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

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

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;
        state.frame += dt;

        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        state.accumulatedTime += delta;
        if (state.accumulatedTime >= 800) {
          state.accumulatedTime = 0;
          state.enemies.push({
            x: Math.random() * (canvas.width - 40) + 20,
            y: -20,
            speedY: Math.random() * 1.5 + 1.2,
            pathProgress: Math.random() * Math.PI,
            radius: Math.random() * 15 + 10,
            id: Date.now()
          });
        }

        state.lasers.forEach(l => l.y -= 6 * dt);
        state.lasers = state.lasers.filter(l => l.y > 0);

        state.enemies.forEach(e => {
          e.y += e.speedY * dt;
          e.x += Math.sin(e.y / 20) * 2 * dt;
        });

        const crashed = state.enemies.some(e => {
          return Math.hypot(e.x - state.playerX, e.y - (canvas.height - 25)) < 22;
        });

        if (crashed) {
          playHurt();
          onGameOver(state.score);
          return;
        }

        const beforeCount = state.enemies.length;
        state.enemies = state.enemies.filter(e => e.y < canvas.height);
        const missedCount = beforeCount - state.enemies.length;
        if (missedCount > 0) {
          state.score = Math.max(0, state.score - 5);
        }

        state.lasers.forEach((l, lIdx) => {
          state.enemies.forEach((e, eIdx) => {
            const dist = Math.hypot(l.x - e.x, l.y - e.y);
            if (dist < 18) {
              
              // Sparks
              for (let k = 0; k < 10; k++) {
                state.particles.push(new NeonParticle(e.x, e.y, '#ff007f'));
              }

              state.enemies.splice(eIdx, 1);
              state.lasers.splice(lIdx, 1);
              state.score += 35;
              playExplosion();
            }
          });
        });
      }

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      for (let i = 0; i < 15; i++) {
        const sx = (Math.sin(state.frame * 0.005 + i * 200) * 0.5 + 0.5) * canvas.width;
        const sy = ((state.frame + i * 50) % canvas.height);
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Ship thruster fire
      ctx.save();
      ctx.translate(state.playerX, canvas.height - 25);
      ctx.fillStyle = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00f0ff';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-12, 10);
      ctx.lineTo(0, 4);
      ctx.lineTo(12, 10);
      ctx.closePath();
      ctx.fill();

      // thruster flame
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.moveTo(-3, 6);
      ctx.lineTo(0, 16 + Math.sin(timestamp * 0.06) * 4);
      ctx.lineTo(3, 6);
      ctx.fill();
      ctx.restore();

      // Enemies
      ctx.save();
      ctx.fillStyle = '#ff007f';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ff007f';
      state.enemies.forEach(e => {
        ctx.beginPath();
        ctx.moveTo(e.x, e.y + 10);
        ctx.lineTo(e.x - 10, e.y - 8);
        ctx.lineTo(e.x + 10, e.y - 8);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      ctx.fillStyle = '#ffd700';
      state.lasers.forEach(l => {
        ctx.fillRect(l.x - 1, l.y, 2, 6);
      });

      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, onGameOver, playLaser, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full max-w-md mx-auto border-2 border-neon-pink rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 20. CYBER RAYCASTER (DOOM CLONE) - 3D RAYCASTING ENGINE
// -------------------------------------------------------------
export const DoomGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playLaser, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    px: 1.5,
    py: 1.5,
    pa: 0.0, // angle
    score: 0,
    keys: {} as Record<string, boolean>,
    particles: [] as NeonParticle[],
    gunFrame: 0,
    isShooting: false,
    enemies: [
      { x: 4.5, y: 4.5, active: true },
      { x: 3.5, y: 1.5, active: true },
      { x: 5.5, y: 6.5, active: true }
    ]
  });

  const map = [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1]
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const handleKeyDown = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key] = true;
      if (e.key === ' ' && !isPaused && !stateRef.current.isShooting) {
        stateRef.current.isShooting = true;
        stateRef.current.gunFrame = 0;
        playLaser();
        
        // Shoot check: check if looking at active enemy
        const state = stateRef.current;
        state.enemies.forEach(enemy => {
          if (!enemy.active) return;
          const dx = enemy.x - state.px;
          const dy = enemy.y - state.py;
          const dist = Math.hypot(dx, dy);
          const angleToEnemy = Math.atan2(dy, dx);
          
          let angleDiff = angleToEnemy - state.pa;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

          if (Math.abs(angleDiff) < 0.25 && dist < 5) {
            enemy.active = false;
            state.score += 150;
            playExplosion();
            
            // Spawn explosions
            for (let i = 0; i < 20; i++) {
              state.particles.push(new NeonParticle(canvas.width / 2 + (Math.random() - 0.5) * 80, canvas.height / 2, '#ff007f'));
            }
          }
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;

        // Gun reload cycle
        if (state.isShooting) {
          state.gunFrame += dt * 0.2;
          if (state.gunFrame >= 3) {
            state.isShooting = false;
            state.gunFrame = 0;
          }
        }

        // Particle update
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Controls
        const speed = 0.04 * dt;
        const rotSpeed = 0.035 * dt;

        if (state.keys['w'] || state.keys['ArrowUp']) {
          const nx = state.px + Math.cos(state.pa) * speed;
          const ny = state.py + Math.sin(state.pa) * speed;
          if (map[Math.floor(ny)][Math.floor(nx)] === 0) {
            state.px = nx;
            state.py = ny;
          }
        }
        if (state.keys['s'] || state.keys['ArrowDown']) {
          const nx = state.px - Math.cos(state.pa) * speed;
          const ny = state.py - Math.sin(state.pa) * speed;
          if (map[Math.floor(ny)][Math.floor(nx)] === 0) {
            state.px = nx;
            state.py = ny;
          }
        }
        if (state.keys['a'] || state.keys['ArrowLeft']) {
          state.pa -= rotSpeed;
        }
        if (state.keys['d'] || state.keys['ArrowRight']) {
          state.pa += rotSpeed;
        }

        // Win check (if all enemies shot)
        if (state.enemies.every(e => !e.active)) {
          onGameOver(state.score + 1000);
          return;
        }
      }

      // Render 3D Raycast walls
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, canvas.width, canvas.height/2); // Ceiling
      ctx.fillStyle = '#0f0f18';
      ctx.fillRect(0, canvas.height/2, canvas.width, canvas.height/2); // Floor

      const state = stateRef.current;
      const numRays = 120;
      const fov = Math.PI / 3;
      const w = canvas.width / numRays;

      for (let i = 0; i < numRays; i++) {
        const rayAngle = state.pa - fov/2 + (i / numRays) * fov;
        let dist = 0;
        let hitWall = false;

        const sin = Math.sin(rayAngle);
        const cos = Math.cos(rayAngle);

        while (!hitWall && dist < 12) {
          dist += 0.05;
          const rx = state.px + cos * dist;
          const ry = state.py + sin * dist;
          if (map[Math.floor(ry)][Math.floor(rx)] === 1) {
            hitWall = true;
          }
        }

        // Correct fish-eye
        const correctedDist = dist * Math.cos(rayAngle - state.pa);
        const wallH = Math.min(canvas.height, (canvas.height / correctedDist) * 0.8);
        const top = (canvas.height - wallH) / 2;

        // Draw vertical columns (Gradient/neon look)
        ctx.save();
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 240, 255, 0.85)' : 'rgba(157, 78, 221, 0.7)';
        ctx.fillRect(i * w, top, w + 0.5, wallH);
        ctx.restore();
      }

      // Draw Enemies (2D vector sprite rendering)
      state.enemies.forEach(e => {
        if (!e.active) return;
        const dx = e.x - state.px;
        const dy = e.y - state.py;
        const dist = Math.hypot(dx, dy);
        
        let angleToEnemy = Math.atan2(dy, dx) - state.pa;
        while (angleToEnemy < -Math.PI) angleToEnemy += Math.PI * 2;
        while (angleToEnemy > Math.PI) angleToEnemy -= Math.PI * 2;

        if (Math.abs(angleToEnemy) < fov) {
          const screenX = (canvas.width / 2) + (angleToEnemy / (fov/2)) * (canvas.width / 2);
          const size = (canvas.height / dist) * 0.6;
          
          if (dist > 0.3) {
            ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ff007f';
            ctx.fillStyle = '#ff007f';
            ctx.beginPath();
            ctx.arc(screenX, canvas.height / 2, size / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      });

      // Draw Particles
      state.particles.forEach(p => p.draw(ctx));

      // Draw Gun HUD (Animated plasma gun)
      ctx.save();
      const gunX = canvas.width / 2;
      const gunY = canvas.height - 80;
      
      ctx.fillStyle = '#1e1e2d';
      ctx.fillRect(gunX - 25, gunY, 50, 80); // gun stock
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(gunX - 10, gunY - 20, 20, 40); // gun barrel

      if (state.isShooting) {
        // animated kickback
        ctx.translate(0, 10);
        // muzzle flash
        ctx.fillStyle = '#ffd700';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffd700';
        ctx.beginPath();
        ctx.arc(gunX, gunY - 25, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Mini map
      const mmSize = 8;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(10, 10, 8 * mmSize, 8 * mmSize);
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (map[r][c] === 1) {
            ctx.fillStyle = '#555';
            ctx.fillRect(10 + c * mmSize, 10 + r * mmSize, mmSize, mmSize);
          }
        }
      }
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(10 + state.px * mmSize, 10 + state.py * mmSize, 2, 0, Math.PI * 2);
      ctx.fill();

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPaused, onGameOver, playLaser, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={300} className="w-full h-full max-w-lg mx-auto border-2 border-neon-blue rounded-lg bg-black" />;
};

// -------------------------------------------------------------
// 21. SOLITAIRE 95 (CLASSIC CARD STACKING)
// -------------------------------------------------------------
export const SolitaireGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playSelect, playExplosion } = useSound();

  const stateRef = useRef({
    columns: [] as Array<Array<{ val: number; color: 'red' | 'black'; symbol: string; visible: boolean }>>,
    discard: [] as Array<{ val: number; color: 'red' | 'black'; symbol: string }>,
    activeCardIdx: -1,
    score: 0
  });

  const cardsList: Array<{ val: number; color: 'red' | 'black'; symbol: string }> = [
    { val: 1, color: 'red', symbol: 'A♥' }, { val: 2, color: 'red', symbol: '2♥' }, { val: 3, color: 'red', symbol: '3♥' }, { val: 4, color: 'red', symbol: '4♥' },
    { val: 5, color: 'red', symbol: '5♥' }, { val: 6, color: 'red', symbol: '6♥' }, { val: 7, color: 'red', symbol: '7♥' }, { val: 8, color: 'red', symbol: '8♥' },
    { val: 9, color: 'red', symbol: '9♥' }, { val: 10, color: 'red', symbol: '10♥' }, { val: 11, color: 'red', symbol: 'J♥' }, { val: 12, color: 'red', symbol: 'Q♥' }, { val: 13, color: 'red', symbol: 'K♥' },
    { val: 1, color: 'black', symbol: 'A♠' }, { val: 2, color: 'black', symbol: '2♠' }, { val: 3, color: 'black', symbol: '3♠' }, { val: 4, color: 'black', symbol: '4♠' },
    { val: 5, color: 'black', symbol: '5♠' }, { val: 6, color: 'black', symbol: '6♠' }, { val: 7, color: 'black', symbol: '7♠' }, { val: 8, color: 'black', symbol: '8♠' },
    { val: 9, color: 'black', symbol: '9♠' }, { val: 10, color: 'black', symbol: '10♠' }, { val: 11, color: 'black', symbol: 'J♠' }, { val: 12, color: 'black', symbol: 'Q♠' }, { val: 13, color: 'black', symbol: 'K♠' }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize layout (4 columns, sorting speed solitaire style)
    const initCards = [...cardsList].sort(() => Math.random() - 0.5);
    const cols = [[], [], [], []] as any;
    for (let i = 0; i < 16; i++) {
      cols[i % 4].push({
        ...initCards[i],
        visible: i >= 12
      });
    }
    stateRef.current.columns = cols;
    stateRef.current.discard = initCards.slice(16);
    stateRef.current.activeCardIdx = 0;

    const handleMouseClick = (e: MouseEvent) => {
      if (isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const state = stateRef.current;
      const colWidth = canvas.width / 4;

      // Detect click on columns
      const colIdx = Math.floor(clickX / colWidth);
      if (colIdx >= 0 && colIdx < 4) {
        const col = state.columns[colIdx];
        if (col.length > 0) {
          const topCard = col[col.length - 1];
          const activeCard = state.discard[state.activeCardIdx];
          
          // Speed rule check: is card value adjacent to discard top card? (+/- 1 difference, wrapping allowed)
          const valDiff = Math.abs(topCard.val - activeCard.val);
          if (valDiff === 1 || valDiff === 12) {
            playSelect();
            // Move to discard stack
            state.discard.push(col.pop()!);
            state.activeCardIdx = state.discard.length - 1;
            state.score += 50;

            // Make next card in column visible
            if (col.length > 0) {
              col[col.length - 1].visible = true;
            }
          }
        }
      }

      // Win check
      if (state.columns.every(col => col.length === 0)) {
        playExplosion();
        onGameOver(state.score + 1000);
      }
    };

    canvas.addEventListener('click', handleMouseClick);

    const draw = () => {
      ctx.fillStyle = '#02231c'; // Classic green velvet look
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;
      const colWidth = canvas.width / 4;
      const cardW = 60;
      const cardH = 85;

      // Draw columns cards
      state.columns.forEach((col, idx) => {
        const startX = idx * colWidth + (colWidth - cardW) / 2;
        col.forEach((card, cIdx) => {
          const startY = 40 + cIdx * 20;
          ctx.save();
          if (card.visible) {
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = card.color === 'red' ? '#ff007f' : '#00f0ff';
            ctx.shadowBlur = 10;
            ctx.shadowColor = ctx.strokeStyle;
            ctx.lineWidth = 2.5;

            // Card body
            ctx.beginPath();
            ctx.roundRect(startX, startY, cardW, cardH, 8);
            ctx.fill();
            ctx.stroke();

            // Card Text
            ctx.fillStyle = card.color === 'red' ? '#ff007f' : '#09090b';
            ctx.font = 'bold 16px monospace';
            ctx.fillText(card.symbol, startX + 12, startY + 45);
          } else {
            // Card Back (Cyber pattern)
            ctx.fillStyle = '#1e1e2d';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(startX, startY, cardW, cardH, 8);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        });
      });

      // Draw active discard deck
      if (state.discard.length > 0) {
        const activeCard = state.discard[state.activeCardIdx];
        const deckX = (canvas.width - cardW) / 2;
        const deckY = canvas.height - 110;

        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffd700'; // active gold glow
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#ffd700';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.roundRect(deckX, deckY, cardW, cardH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = activeCard.color === 'red' ? '#ff007f' : '#09090b';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(activeCard.symbol, deckX + 12, deckY + 45);
        ctx.restore();
      }

      requestAnimationFrame(draw);
    };

    let animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('click', handleMouseClick);
    };
  }, [isPaused, onGameOver, playSelect, playExplosion]);

  return <canvas ref={canvasRef} width={400} height={400} className="w-full h-full aspect-square max-w-sm mx-auto border-2 border-neon-blue rounded-lg bg-black cursor-pointer" />;
};

// -------------------------------------------------------------
// 22. CYBER FIGHTER (2D STREET BRAWLER)
// -------------------------------------------------------------
export const FighterGame: React.FC<GameProps> = ({ onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playLaser, playExplosion, playHurt } = useSound();
  const stateRef = useRef({
    p1: { x: 80, y: 0, vy: 0, hp: 100, animState: 'idle' as 'idle' | 'punch' | 'kick' },
    p2: { x: 280, y: 0, vy: 0, hp: 100, animState: 'idle' as 'idle' | 'punch' | 'kick' },
    keys: {} as Record<string, boolean>,
    score: 0,
    particles: [] as NeonParticle[],
    animTimer: 0,
    aiTimer: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();
    const ground = canvas.height - 40;

    const handleKeyDown = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key] = true;
      const state = stateRef.current;
      
      // Punch input
      if (e.key === 'f' && !isPaused && state.p1.animState === 'idle') {
        state.p1.animState = 'punch';
        state.animTimer = 0;
        playLaser();

        // Hitbox detection
        if (Math.abs(state.p1.x - state.p2.x) < 55 && state.p1.y === state.p2.y) {
          state.p2.hp = Math.max(0, state.p2.hp - 8);
          state.score += 80;
          playExplosion();
          for (let i = 0; i < 10; i++) {
            state.particles.push(new NeonParticle(state.p2.x, ground - 35, '#ff007f'));
          }
        }
      }

      // Kick input
      if (e.key === 'g' && !isPaused && state.p1.animState === 'idle') {
        state.p1.animState = 'kick';
        state.animTimer = 0;
        playLaser();

        if (Math.abs(state.p1.x - state.p2.x) < 65 && state.p1.y === state.p2.y) {
          state.p2.hp = Math.max(0, state.p2.hp - 12);
          state.score += 120;
          playExplosion();
          for (let i = 0; i < 12; i++) {
            state.particles.push(new NeonParticle(state.p2.x, ground - 20, '#00f0ff'));
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const updateLoop = (timestamp: number) => {
      const delta = timestamp - lastTime;
      lastTime = timestamp;
      const dt = Math.min(3, delta / 16.666);

      if (!isPaused) {
        const state = stateRef.current;

        // Update particles
        state.particles.forEach(p => p.update(dt));
        state.particles = state.particles.filter(p => p.alpha > 0);

        // Player anim reset timers
        if (state.p1.animState !== 'idle') {
          state.animTimer += delta;
          if (state.animTimer >= 200) {
            state.p1.animState = 'idle';
          }
        }
        if (state.p2.animState !== 'idle') {
          state.animTimer += delta;
          if (state.animTimer >= 200) {
            state.p2.animState = 'idle';
          }
        }

        // P1 movement/gravity
        state.p1.y += state.p1.vy * dt;
        state.p1.vy += 0.5 * dt; // gravity
        if (state.p1.y >= 0) {
          state.p1.y = 0;
          state.p1.vy = 0;
        }

        if (state.keys['d']) state.p1.x = Math.min(canvas.width - 20, state.p1.x + 3 * dt);
        if (state.keys['a']) state.p1.x = Math.max(20, state.p1.x - 3 * dt);
        if (state.keys['w'] && state.p1.y === 0) {
          state.p1.vy = -10;
        }

        // AI Logic (P2 opponent)
        state.p2.y += state.p2.vy * dt;
        state.p2.vy += 0.5 * dt;
        if (state.p2.y >= 0) {
          state.p2.y = 0;
          state.p2.vy = 0;
        }

        const dx = state.p1.x - state.p2.x;
        // Follow player
        if (Math.abs(dx) > 50) {
          state.p2.x += Math.sign(dx) * 1.8 * dt;
        } else {
          // Attack cycle
          state.aiTimer += delta;
          if (state.aiTimer >= 800) {
            state.aiTimer = 0;
            state.p2.animState = Math.random() < 0.5 ? 'punch' : 'kick';
            playLaser();

            if (state.p1.y === state.p2.y) {
              state.p1.hp = Math.max(0, state.p1.hp - (state.p2.animState === 'punch' ? 6 : 10));
              playHurt();
              for (let i = 0; i < 8; i++) {
                state.particles.push(new NeonParticle(state.p1.x, ground - 30, '#ffd700'));
              }
            }
          }
        }

        // Game Over Conditions
        if (state.p1.hp <= 0) {
          onGameOver(state.score);
          return;
        }
        if (state.p2.hp <= 0) {
          onGameOver(state.score + 1000); // Win bonus
          return;
        }
      }

      // Draw
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;

      // Floor line
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(canvas.width, ground); ctx.stroke();

      // Draw Health Bars
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(20, 20, 150, 16);
      ctx.fillRect(canvas.width - 170, 20, 150, 16);

      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(20, 20, 150 * (state.p1.hp / 100), 16); // P1 HP
      ctx.fillStyle = '#ff007f';
      ctx.fillRect(canvas.width - 170 + (150 - 150 * (state.p2.hp / 100)), 20, 150 * (state.p2.hp / 100), 16); // P2 HP

      // Draw P1 (Cyan humanoid wireframe)
      ctx.save();
      ctx.strokeStyle = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00f0ff';
      ctx.lineWidth = 2.5;

      const p1y = ground + state.p1.y;
      ctx.beginPath();
      ctx.arc(state.p1.x, p1y - 50, 6, 0, Math.PI * 2); // Head
      ctx.moveTo(state.p1.x, p1y - 44);
      ctx.lineTo(state.p1.x, p1y - 20); // Spine
      
      // Arms (with animations)
      if (state.p1.animState === 'punch') {
        ctx.moveTo(state.p1.x, p1y - 38);
        ctx.lineTo(state.p1.x + 22, p1y - 38); // Punch extension
      } else {
        ctx.moveTo(state.p1.x, p1y - 38);
        ctx.lineTo(state.p1.x - 10, p1y - 28);
        ctx.moveTo(state.p1.x, p1y - 38);
        ctx.lineTo(state.p1.x + 10, p1y - 28);
      }

      // Legs
      if (state.p1.animState === 'kick') {
        ctx.moveTo(state.p1.x, p1y - 20);
        ctx.lineTo(state.p1.x + 25, p1y - 15); // Kick leg
      } else {
        ctx.moveTo(state.p1.x, p1y - 20);
        ctx.lineTo(state.p1.x - 10, p1y);
        ctx.moveTo(state.p1.x, p1y - 20);
        ctx.lineTo(state.p1.x + 10, p1y);
      }
      ctx.stroke();
      ctx.restore();

      // Draw P2 Opponent (Pink humanoid wireframe)
      ctx.save();
      ctx.strokeStyle = '#ff007f';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff007f';
      ctx.lineWidth = 2.5;

      const p2y = ground + state.p2.y;
      ctx.beginPath();
      ctx.arc(state.p2.x, p2y - 50, 6, 0, Math.PI * 2); // Head
      ctx.moveTo(state.p2.x, p2y - 44);
      ctx.lineTo(state.p2.x, p2y - 20);
      
      // Arms
      if (state.p2.animState === 'punch') {
        ctx.moveTo(state.p2.x, p2y - 38);
        ctx.lineTo(state.p2.x - 22, p2y - 38); // Punch left
      } else {
        ctx.moveTo(state.p2.x, p2y - 38);
        ctx.lineTo(state.p2.x - 10, p2y - 28);
        ctx.moveTo(state.p2.x, p2y - 38);
        ctx.lineTo(state.p2.x + 10, p2y - 28);
      }

      // Legs
      if (state.p2.animState === 'kick') {
        ctx.moveTo(state.p2.x, p2y - 20);
        ctx.lineTo(state.p2.x - 25, p2y - 15);
      } else {
        ctx.moveTo(state.p2.x, p2y - 20);
        ctx.lineTo(state.p2.x - 10, p2y);
        ctx.moveTo(state.p2.x, p2y - 20);
        ctx.lineTo(state.p2.x + 10, p2y);
      }
      ctx.stroke();
      ctx.restore();

      // Particles
      state.particles.forEach(p => p.draw(ctx));

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPaused, onGameOver, playLaser, playExplosion, playHurt]);

  return <canvas ref={canvasRef} width={400} height={300} className="w-full h-full max-w-lg mx-auto border-2 border-neon-pink rounded-lg bg-black" />;
};

const SHAPES = [
  [[1, 1, 1, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1, 1, 1], [1, 0, 0]],
  [[1, 1, 1], [0, 0, 1]],
  [[1, 1], [1, 1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]]
];
const SHAPE_COLORS = ['#00f0ff', '#ff007f', '#9d4edd', '#ffd700', '#39ff14', '#ff8c00', '#ff0055'];
