import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Game {
  id: string;
  name: string;
  description: string;
  genre: string;
  platform: string;
  year: number;
  rating: number;
  plays: number;
  controls: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  hasControllerSupport: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  coinsReward: number;
  icon: string;
  unlocked: boolean;
}

export interface Challenge {
  id: string;
  description: string;
  targetGame: string;
  targetScore: number;
  xpReward: number;
  coinsReward: number;
  completed: boolean;
}

export interface UserComment {
  id: string;
  gameId: string;
  username: string;
  avatar: string;
  text: string;
  rating: number;
  date: string;
}

export interface UploadedRom {
  id: string;
  name: string;
  console: string;
  dateAdded: string;
  fileSize: string;
  dataUrl: string; // Base64 link to play local ROM
}

export interface StoreState {
  // User Profile
  username: string;
  level: number;
  xp: number;
  coins: number;
  avatar: string;
  currentTheme: string;
  loginStreak: number;
  lastLoginDate: string;
  favorites: string[];
  recentlyPlayed: string[];
  unlockedAvatars: string[];
  unlockedThemes: string[];
  
  // Game scores & data
  highScores: Record<string, number>;
  achievements: Achievement[];
  challenges: Challenge[];
  comments: UserComment[];
  uploadedRoms: UploadedRom[];
  
  // Actions
  setUsername: (name: string) => void;
  addXp: (amount: number) => { leveledUp: boolean };
  addCoins: (amount: number) => void;
  setTheme: (theme: string) => void;
  unlockAvatar: (avatarId: string) => void;
  purchaseItem: (itemId: string, cost: number, type: 'avatar' | 'theme') => boolean;
  toggleFavorite: (gameId: string) => void;
  recordPlay: (gameId: string) => void;
  saveScore: (gameId: string, score: number) => { isNewRecord: boolean; coinsEarned: number };
  addComment: (gameId: string, text: string, rating: number) => void;
  uploadRom: (name: string, console: string, size: string, dataUrl: string) => void;
  deleteRom: (id: string) => void;
  claimDailyReward: () => { success: boolean; coins: number; xp: number };
  resetChallenges: () => void;
}

export const INITIAL_GAMES: Game[] = [
  { id: 'snake', name: 'Snake Neon', description: 'Navigate the digital grid collecting glowing data-bytes while avoiding walls and your own tail.', genre: 'Arcade', platform: 'HTML5', year: 1976, rating: 4.8, plays: 1240, difficulty: 'Easy', controls: 'Arrow keys or Swipe', hasControllerSupport: true },
  { id: 'flappy', name: 'Cyber Probe', description: 'Control a neo-probe navigating through moving lasers and magnetic grid gates.', genre: 'Action', platform: 'HTML5', year: 2013, rating: 4.2, plays: 3200, difficulty: 'Hard', controls: 'Space or Click', hasControllerSupport: false },
  { id: 'tetris', name: 'Neon Blocks', description: 'Classic tetromino blocks stacking puzzle with neon colors, slide and lock alignments.', genre: 'Puzzle', platform: 'HTML5', year: 1984, rating: 4.9, plays: 4500, difficulty: 'Medium', controls: 'Arrow keys (Up to rotate)', hasControllerSupport: true },
  { id: 'pacman', name: 'Maze Hacker', description: 'Navigate the encrypted nodes to extract data cubes while dodging four security tracking daemons.', genre: 'Arcade', platform: 'HTML5', year: 1980, rating: 4.9, plays: 2800, difficulty: 'Medium', controls: 'Arrow keys', hasControllerSupport: true },
  { id: 'invaders', name: 'Pixel Grid Defenders', description: 'Defend the grid station against waves of descending alien virus code matrices.', genre: 'Arcade', platform: 'HTML5', year: 1978, rating: 4.5, plays: 1900, difficulty: 'Medium', controls: 'A/D or Arrows to Move, Space to shoot', hasControllerSupport: true },
  { id: 'breakout', name: 'Wall Shatterer', description: 'Bounce a cyber-sphere from your plasma paddle to destroy protective firewall layers.', genre: 'Arcade', platform: 'HTML5', year: 1976, rating: 4.4, plays: 1100, difficulty: 'Easy', controls: 'Mouse or Arrows', hasControllerSupport: true },
  { id: 'pong', name: 'Cyber Ping-Pong', description: 'Play digital tennis against a learning cyber-net core with speed-multiplying bounces.', genre: 'Sports', platform: 'HTML5', year: 1972, rating: 4.3, plays: 980, difficulty: 'Easy', controls: 'W/S keys or Mouse', hasControllerSupport: true },
  { id: 'dino', name: 'Voxel Wasteland Runner', description: 'Guide a robotic dino running through a cyber-wasteland, dodging cacti and scanner drones.', genre: 'Adventure', platform: 'HTML5', year: 2014, rating: 4.6, plays: 3900, difficulty: 'Easy', controls: 'Space to jump, Down to duck', hasControllerSupport: false },
  { id: '2048', name: 'Matrix 2048', description: 'Slide mathematical registers to combine duplicate nodes and reach the 2048 core.', genre: 'Puzzle', platform: 'HTML5', year: 2014, rating: 4.7, plays: 2100, difficulty: 'Medium', controls: 'Arrow keys or Swipe', hasControllerSupport: false },
  { id: 'tictactoe', name: 'Neon Grid-Match', description: 'Align three energy signatures in a row against an invincible computer core.', genre: 'Board Games', platform: 'HTML5', year: 1952, rating: 4.0, plays: 720, difficulty: 'Easy', controls: 'Mouse Click', hasControllerSupport: false },
  { id: 'chess', name: 'Grandmaster AI', description: 'Engage in the ultimate game of strategy on a neon chessboard against smart chess logic.', genre: 'Strategy', platform: 'HTML5', year: 1475, rating: 4.7, plays: 1540, difficulty: 'Hard', controls: 'Click to select and move', hasControllerSupport: false },
  { id: 'sudoku', name: 'Cyber Sudoku', description: 'Fill a 9x9 matrix grid with numbers 1 to 9 ensuring no repetitions in rows, columns or 3x3 grids.', genre: 'Puzzle', platform: 'HTML5', year: 1979, rating: 4.5, plays: 830, difficulty: 'Medium', controls: 'Click cell & keyboard input', hasControllerSupport: false },
  { id: 'minesweeper', name: 'Grid Decrypter', description: 'Locate hidden logic bombs across a sector grid based on numeric indicators.', genre: 'Puzzle', platform: 'HTML5', year: 1989, rating: 4.6, plays: 1050, difficulty: 'Medium', controls: 'Left Click to sweep, Right Click to flag', hasControllerSupport: false },
  { id: 'connect4', name: 'Neon Gravity Rows', description: 'Drop neon colored tokens into a vertical frame to match four in a row.', genre: 'Board Games', platform: 'HTML5', year: 1974, rating: 4.3, plays: 640, difficulty: 'Easy', controls: 'Click column to drop', hasControllerSupport: false },
  { id: 'memory', name: 'VRAM Matcher', description: 'Flip glowing neon cartridges to find matching pairs in minimal attempts.', genre: 'Puzzle', platform: 'HTML5', year: 1959, rating: 4.1, plays: 880, difficulty: 'Easy', controls: 'Click cards to flip', hasControllerSupport: false },
  { id: 'brickbreaker', name: 'Brick Breaker DX', description: 'Advanced brick breaker featuring laser paddle, multi-ball splitter, and gravity bombs.', genre: 'Arcade', platform: 'HTML5', year: 1986, rating: 4.7, plays: 1650, difficulty: 'Medium', controls: 'Mouse or Arrows, Space to fire lasers', hasControllerSupport: true },
  { id: 'asteroids', name: 'Vector Asteroids', description: 'Navigate a spacecraft through asteroid debris fields, shooting and splitting obstacles.', genre: 'Arcade', platform: 'HTML5', year: 1979, rating: 4.6, plays: 1350, difficulty: 'Hard', controls: 'Arrow keys to steer/thrust, Space to fire', hasControllerSupport: true },
  { id: 'crossy', name: 'Cyber Highway crossing', description: 'Direct a pixel carrier drone through high-speed hovercraft highways and data rivers.', genre: 'Arcade', platform: 'HTML5', year: 2014, rating: 4.5, plays: 2400, difficulty: 'Medium', controls: 'Arrow keys', hasControllerSupport: true },
  { id: 'galaga', name: 'Galaga Protocol', description: 'Face space invaders descending in elaborate weaving formations, firing and trapping ships.', genre: 'Arcade', platform: 'HTML5', year: 1981, rating: 4.8, plays: 2150, difficulty: 'Hard', controls: 'Arrow keys, Space to shoot', hasControllerSupport: true },
  { id: 'doom', name: 'Cyber Raycaster', description: 'Explore and clear vector-rendered 3D corridors in this Wolfenstein/Doom style 90s Raycasting engine.', genre: 'Action', platform: 'HTML5', year: 1993, rating: 4.9, plays: 3200, difficulty: 'Hard', controls: 'W/S to move, A/D to rotate, Space to fire plasma', hasControllerSupport: true },
  { id: 'solitaire', name: 'Solitaire 95', description: 'The ultimate productivity killer from Windows 95. Sort and stack neon cards by alternating values.', genre: 'Card Games', platform: 'HTML5', year: 1990, rating: 4.5, plays: 1450, difficulty: 'Easy', controls: 'Drag and click to move cards', hasControllerSupport: false },
  { id: 'fighter', name: 'Cyber Fighter', description: 'Engage in 2D neon combat against an adaptive AI opponent in this street brawler game.', genre: 'Fighting', platform: 'HTML5', year: 1991, rating: 4.7, plays: 2800, difficulty: 'Medium', controls: 'A/D to move, W to jump, F to punch, G to kick', hasControllerSupport: true }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_play', title: 'Power On', description: 'Launch your very first game on RetroVerse.', xpReward: 100, coinsReward: 50, icon: '🎮', unlocked: false },
  { id: 'high_score', title: 'Top Operator', description: 'Achieve a score of 100 or more in any arcade game.', xpReward: 250, coinsReward: 150, icon: '🏆', unlocked: false },
  { id: 'hoarder', title: 'Coin Collector', description: 'Accumulate a total of 1000 RetroVerse coins.', xpReward: 300, coinsReward: 200, icon: '💰', unlocked: false },
  { id: 'daily_streak_3', title: 'Persistent Gamer', description: 'Maintain a daily login streak of 3 days.', xpReward: 150, coinsReward: 100, icon: '🔥', unlocked: false },
  { id: 'customizer', title: 'Neon Makeover', description: 'Purchase and apply any custom retro theme.', xpReward: 200, coinsReward: 100, icon: '🎨', unlocked: false },
  { id: 'emulator_boot', title: 'Retro Historian', description: 'Upload and boot a retro console ROM file.', xpReward: 400, coinsReward: 250, icon: '💾', unlocked: false },
  { id: 'commenter', title: 'Vocal Critic', description: 'Leave a comment or review on any retro title.', xpReward: 100, coinsReward: 50, icon: '💬', unlocked: false }
];

export const INITIAL_CHALLENGES: Challenge[] = [
  { id: 'challenge_snake', description: 'Score at least 150 points in Snake Neon.', targetGame: 'snake', targetScore: 150, xpReward: 200, coinsReward: 100, completed: false },
  { id: 'challenge_flappy', description: 'Fly past 15 gates in Cyber Probe.', targetGame: 'flappy', targetScore: 15, xpReward: 250, coinsReward: 150, completed: false },
  { id: 'challenge_dino', description: 'Reach 500 meters in Voxel Wasteland Runner.', targetGame: 'dino', targetScore: 500, xpReward: 150, coinsReward: 80, completed: false }
];

export const useGameStore = create<StoreState>()(
  persist(
    (set, get) => ({
      username: 'NetRunner_01',
      level: 1,
      xp: 0,
      coins: 200, // Starts with 200 coins
      avatar: 'cyber_punk_guy',
      currentTheme: 'cyberpunk',
      loginStreak: 1,
      lastLoginDate: new Date().toDateString(),
      favorites: ['snake', 'tetris', 'pacman'],
      recentlyPlayed: [],
      unlockedAvatars: ['cyber_punk_guy', 'cyber_punk_girl'],
      unlockedThemes: ['cyberpunk'],
      highScores: {
        snake: 40,
        flappy: 5,
        tetris: 1200,
        pacman: 800,
        dino: 240,
        invaders: 350
      },
      achievements: INITIAL_ACHIEVEMENTS,
      challenges: INITIAL_CHALLENGES,
      comments: [
        { id: 'c1', gameId: 'snake', username: 'GridDiver', avatar: 'cyber_punk_girl', text: 'The neon visuals are stunning. Smooth keyboard handling!', rating: 5, date: '2026-07-18' },
        { id: 'c2', gameId: 'tetris', username: 'PixelMaster', avatar: 'cyber_punk_guy', text: 'Classic gameplay, pure nostalgia but with a futuristic spin. Love the synth beats!', rating: 5, date: '2026-07-17' }
      ],
      uploadedRoms: [],

      setUsername: (name) => set({ username: name }),
      
      addXp: (amount) => {
        const state = get();
        let newXp = state.xp + amount;
        let newLevel = state.level;
        let leveledUp = false;
        
        while (newXp >= newLevel * 1000) {
          newXp -= newLevel * 1000;
          newLevel += 1;
          leveledUp = true;
        }
        
        set({ xp: newXp, level: newLevel });
        return { leveledUp };
      },

      addCoins: (amount) => {
        const newCoins = get().coins + amount;
        set({ coins: newCoins });
        
        // Trigger coin achievement check
        if (newCoins >= 1000) {
          get().unlockAvatar('coin_king'); // Free coin king avatar!
          set((state) => ({
            achievements: state.achievements.map((ach) =>
              ach.id === 'hoarder' ? { ...ach, unlocked: true } : ach
            )
          }));
        }
      },

      setTheme: (theme) => {
        set({ currentTheme: theme });
        // Unlock thematic achievements
        if (theme !== 'cyberpunk') {
          set((state) => ({
            achievements: state.achievements.map((ach) =>
              ach.id === 'customizer' ? { ...ach, unlocked: true } : ach
            )
          }));
        }
      },

      unlockAvatar: (avatarId) => {
        if (!get().unlockedAvatars.includes(avatarId)) {
          set((state) => ({ unlockedAvatars: [...state.unlockedAvatars, avatarId] }));
        }
      },

      purchaseItem: (itemId, cost, type) => {
        const state = get();
        if (state.coins < cost) return false;
        
        if (type === 'avatar') {
          if (state.unlockedAvatars.includes(itemId)) return true;
          set({
            coins: state.coins - cost,
            unlockedAvatars: [...state.unlockedAvatars, itemId]
          });
        } else {
          if (state.unlockedThemes.includes(itemId)) return true;
          set({
            coins: state.coins - cost,
            unlockedThemes: [...state.unlockedThemes, itemId]
          });
        }
        return true;
      },

      toggleFavorite: (gameId) => {
        const current = get().favorites;
        if (current.includes(gameId)) {
          set({ favorites: current.filter((id) => id !== gameId) });
        } else {
          set({ favorites: [...current, gameId] });
        }
      },

      recordPlay: (gameId) => {
        const state = get();
        const current = state.recentlyPlayed.filter((id) => id !== gameId);
        set({
          recentlyPlayed: [gameId, ...current].slice(0, 10), // Store last 10 plays
          achievements: state.achievements.map((ach) =>
            ach.id === 'first_play' ? { ...ach, unlocked: true } : ach
          )
        });
      },

      saveScore: (gameId, score) => {
        const state = get();
        const prevHighScore = state.highScores[gameId] || 0;
        const isNewRecord = score > prevHighScore;
        
        const updatedHighScores = { ...state.highScores };
        if (isNewRecord) {
          updatedHighScores[gameId] = score;
        }

        // Award dynamic coins based on score ratio
        const coinsEarned = Math.min(100, Math.floor(score / 5)) + (isNewRecord ? 20 : 0);
        
        set({ highScores: updatedHighScores });
        if (coinsEarned > 0) {
          get().addCoins(coinsEarned);
          get().addXp(coinsEarned * 2);
        }

        // Check challenges completion
        const updatedChallenges = state.challenges.map((ch) => {
          if (ch.targetGame === gameId && score >= ch.targetScore && !ch.completed) {
            get().addCoins(ch.coinsReward);
            get().addXp(ch.xpReward);
            return { ...ch, completed: true };
          }
          return ch;
        });

        // Check high score achievements
        const updatedAchievements = state.achievements.map((ach) => {
          if (ach.id === 'high_score' && score >= 100) {
            return { ...ach, unlocked: true };
          }
          return ach;
        });

        set({ challenges: updatedChallenges, achievements: updatedAchievements });

        return { isNewRecord, coinsEarned };
      },

      addComment: (gameId, text, rating) => {
        const newComment: UserComment = {
          id: `comment_${Date.now()}`,
          gameId,
          username: get().username,
          avatar: get().avatar,
          text,
          rating,
          date: new Date().toISOString().split('T')[0]
        };
        
        set((state) => ({
          comments: [newComment, ...state.comments],
          achievements: state.achievements.map((ach) =>
            ach.id === 'commenter' ? { ...ach, unlocked: true } : ach
          )
        }));
      },

      uploadRom: (name, console, size, dataUrl) => {
        const newRom: UploadedRom = {
          id: `rom_${Date.now()}`,
          name,
          console,
          dateAdded: new Date().toLocaleDateString(),
          fileSize: size,
          dataUrl
        };
        
        set((state) => ({
          uploadedRoms: [...state.uploadedRoms, newRom],
          achievements: state.achievements.map((ach) =>
            ach.id === 'emulator_boot' ? { ...ach, unlocked: true } : ach
          )
        }));
      },

      deleteRom: (id) => {
        set((state) => ({
          uploadedRoms: state.uploadedRoms.filter((r) => r.id !== id)
        }));
      },

      claimDailyReward: () => {
        const today = new Date().toDateString();
        const state = get();
        if (state.lastLoginDate === today) {
          // If already checked in today, but streak is valid
          return { success: false, coins: 0, xp: 0 };
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        let newStreak = state.loginStreak;
        if (state.lastLoginDate === yesterdayStr) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }

        // Reward calculation
        const baseCoins = 50;
        const streakBonusCoins = newStreak * 10;
        const totalCoins = baseCoins + streakBonusCoins;
        const totalXp = 100 + (newStreak * 15);

        get().addCoins(totalCoins);
        get().addXp(totalXp);

        // Check streak achievements
        const updatedAchievements = state.achievements.map((ach) => {
          if (ach.id === 'daily_streak_3' && newStreak >= 3) {
            return { ...ach, unlocked: true };
          }
          return ach;
        });

        set({
          loginStreak: newStreak,
          lastLoginDate: today,
          achievements: updatedAchievements
        });

        return { success: true, coins: totalCoins, xp: totalXp };
      },

      resetChallenges: () => {
        set({ challenges: INITIAL_CHALLENGES });
      }
    }),
    {
      name: 'retroverse-storage',
      partialize: (state) => ({
        username: state.username,
        level: state.level,
        xp: state.xp,
        coins: state.coins,
        avatar: state.avatar,
        currentTheme: state.currentTheme,
        loginStreak: state.loginStreak,
        lastLoginDate: state.lastLoginDate,
        favorites: state.favorites,
        recentlyPlayed: state.recentlyPlayed,
        unlockedAvatars: state.unlockedAvatars,
        unlockedThemes: state.unlockedThemes,
        highScores: state.highScores,
        achievements: state.achievements,
        challenges: state.challenges,
        comments: state.comments,
        uploadedRoms: state.uploadedRoms
      })
    }
  )
);
