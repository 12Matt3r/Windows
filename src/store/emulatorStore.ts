import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GameMetadata, SaveState, Achievement, EmulatorConfig, Platform } from '../types/emulator';

interface EmulatorStore {
  // Game Library
  games: GameMetadata[];
  currentGame: GameMetadata | null;
  addGame: (game: Omit<GameMetadata, 'id' | 'isFavorite' | 'playTime'>) => void;
  removeGame: (id: string) => void;
  toggleFavorite: (id: string) => void;
  updatePlayTime: (id: string, time: number) => void;
  setCurrentGame: (game: GameMetadata | null) => void;
  setGames: (games: GameMetadata[]) => void;

  // Save States
  saveStates: SaveState[];
  createSaveState: (gameId: string, slot: number, name: string, data: ArrayBuffer, thumbnail?: string) => void;
  loadSaveState: (id: string) => SaveState | null;
  deleteSaveState: (id: string) => void;

  // Achievements
  achievements: Achievement[];
  unlockAchievement: (achievementId: string, gameId: string, title: string, description: string, points: number) => void;

  // Emulator Config
  config: EmulatorConfig;
  updateConfig: (config: Partial<EmulatorConfig>) => void;

  // Emulator State
  isPlaying: boolean;
  isPaused: boolean;
  setPlaying: (playing: boolean) => void;
  setPaused: (paused: boolean) => void;
}

export const useEmulatorStore = create<EmulatorStore>()(
  persist(
    (set, get) => ({
      // Game Library
      games: [],
      currentGame: null,

      addGame: (game) =>
        set((state) => ({
          games: [
            ...state.games,
            {
              ...game,
              id: `game-${Date.now()}-${Math.random()}`,
              isFavorite: false,
              playTime: 0,
            },
          ],
        })),

      removeGame: (id) =>
        set((state) => ({
          games: state.games.filter((g) => g.id !== id),
        })),

      toggleFavorite: (id) =>
        set((state) => ({
          games: state.games.map((g) =>
            g.id === id ? { ...g, isFavorite: !g.isFavorite } : g
          ),
        })),

      updatePlayTime: (id, time) =>
        set((state) => ({
          games: state.games.map((g) =>
            g.id === id ? { ...g, playTime: g.playTime + time, lastPlayed: new Date() } : g
          ),
        })),

      setCurrentGame: (game) => set({ currentGame: game }),

      setGames: (games) => set({ games }),

      // Save States
      saveStates: [],

      createSaveState: (gameId, slot, name, data, thumbnail) =>
        set((state) => ({
          saveStates: [
            ...state.saveStates.filter((s) => !(s.gameId === gameId && s.slot === slot)),
            {
              id: `save-${Date.now()}`,
              gameId,
              slot,
              name,
              timestamp: new Date(),
              thumbnail,
              data,
            },
          ],
        })),

      loadSaveState: (id) => {
        const state = get().saveStates.find((s) => s.id === id);
        return state || null;
      },

      deleteSaveState: (id) =>
        set((state) => ({
          saveStates: state.saveStates.filter((s) => s.id !== id),
        })),

      // Achievements
      achievements: [],

      unlockAchievement: (achievementId, gameId, title, description, points) =>
        set((state) => {
          // Check if achievement already exists
          const exists = state.achievements.some(a => a.id === achievementId && a.gameId === gameId);
          if (exists) return state;
          
          return {
            achievements: [
              ...state.achievements,
              {
                id: achievementId,
                gameId,
                title,
                description,
                points,
                unlocked: true,
                unlockedAt: new Date(),
              },
            ],
          };
        }),

      // Emulator Config
      config: {
        platform: 'NES',
        enableSound: true,
        enableCRTFilter: false,
        enableScanlines: false,
        volume: 80,
        speedMultiplier: 1,
      },

      updateConfig: (newConfig) =>
        set((state) => ({
          config: { ...state.config, ...newConfig },
        })),

      // Emulator State
      isPlaying: false,
      isPaused: false,

      setPlaying: (playing) => set({ isPlaying: playing }),
      setPaused: (paused) => set({ isPaused: paused }),
    }),
    {
      name: 'emulator-storage',
      partialize: (state) => ({
        // Exclude ROM data from persistence (too large for localStorage)
        games: state.games.map(g => ({ 
          ...g, 
          romData: undefined, // Don't persist ROM binary data
          romUrl: g.romUrl // Keep URL if available
        })),
        saveStates: state.saveStates.map(s => ({ ...s, data: null as any })), // Don't persist large binary data
        achievements: state.achievements,
        config: state.config,
      }),
    }
  )
);
