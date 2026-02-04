import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'windows97' | 'windowsXP' | 'windows11' | 'retro3D';

export type ParticleTheme = 'default' | 'retro' | 'ocean' | 'sunset' | 'purple' | 'cyberpunk';

export interface InstalledProgram {
  id: string;
  name: string;
  version: string;
  publisher: string;
  installedDate: Date;
  size: number; // in KB
  icon: string;
  compatibility: 'win97' | 'winxp' | 'vista' | 'all';
  category: 'productivity' | 'media' | 'games' | 'utilities' | 'development';
}

interface ThemeStore {
  currentTheme: Theme;
  setTheme: (theme: Theme) => void;
  
  // 3D Desktop Settings
  is3DModeEnabled: boolean;
  enable3DMode: (enabled: boolean) => void;
  
  // Particle Effects
  particleTheme: ParticleTheme;
  particleEffectsEnabled: boolean;
  setParticleTheme: (theme: ParticleTheme) => void;
  setParticleEffectsEnabled: (enabled: boolean) => void;
  
  // Desktop Effects
  animatedWallpapersEnabled: boolean;
  windowAnimationsEnabled: boolean;
  setAnimatedWallpapersEnabled: (enabled: boolean) => void;
  setWindowAnimationsEnabled: (enabled: boolean) => void;
  
  // Installed programs
  installedPrograms: InstalledProgram[];
  addProgram: (program: Omit<InstalledProgram, 'id' | 'installedDate'>) => void;
  removeProgram: (id: string) => void;
  
  // Compatibility settings
  compatibilityMode: boolean;
  enableXPCompatibility: boolean;
  enableVistaCompatibility: boolean;
  setCompatibilityMode: (enabled: boolean) => void;
  setXPCompatibility: (enabled: boolean) => void;
  setVistaCompatibility: (enabled: boolean) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      currentTheme: 'windows97',
      setTheme: (theme) => set({ currentTheme: theme }),
      
      // 3D Desktop Mode
      is3DModeEnabled: false,
      enable3DMode: (enabled) => set({ is3DModeEnabled: enabled }),
      
      // Particle Effects
      particleTheme: 'default',
      particleEffectsEnabled: false,
      setParticleTheme: (theme) => set({ particleTheme: theme }),
      setParticleEffectsEnabled: (enabled) => set({ particleEffectsEnabled: enabled }),
      
      // Desktop Effects
      animatedWallpapersEnabled: true,
      windowAnimationsEnabled: true,
      setAnimatedWallpapersEnabled: (enabled) => set({ animatedWallpapersEnabled: enabled }),
      setWindowAnimationsEnabled: (enabled) => set({ windowAnimationsEnabled: enabled }),
      
      installedPrograms: [
        {
          id: 'notepad',
          name: 'Notepad',
          version: '5.1',
          publisher: 'Microsoft Corporation',
          installedDate: new Date('2001-10-25'),
          size: 128,
          icon: '📝',
          compatibility: 'all',
          category: 'productivity',
        },
        {
          id: 'paint',
          name: 'Paint',
          version: '5.1',
          publisher: 'Microsoft Corporation',
          installedDate: new Date('2001-10-25'),
          size: 512,
          icon: '🎨',
          compatibility: 'all',
          category: 'media',
        },
        {
          id: 'mediaplayer',
          name: 'Windows Media Player',
          version: '11.0',
          publisher: 'Microsoft Corporation',
          installedDate: new Date('2006-11-08'),
          size: 12800,
          icon: '🎵',
          compatibility: 'winxp',
          category: 'media',
        },
        {
          id: 'ie',
          name: 'Internet Explorer',
          version: '8.0',
          publisher: 'Microsoft Corporation',
          installedDate: new Date('2009-03-19'),
          size: 8192,
          icon: '🌐',
          compatibility: 'winxp',
          category: 'utilities',
        },
      ],
      
      addProgram: (program) =>
        set((state) => ({
          installedPrograms: [
            ...state.installedPrograms,
            {
              ...program,
              id: `prog-${Date.now()}`,
              installedDate: new Date(),
            },
          ],
        })),
      
      removeProgram: (id) =>
        set((state) => ({
          installedPrograms: state.installedPrograms.filter((p) => p.id !== id),
        })),
      
      compatibilityMode: true,
      enableXPCompatibility: true,
      enableVistaCompatibility: false,
      setCompatibilityMode: (enabled) => set({ compatibilityMode: enabled }),
      setXPCompatibility: (enabled) => set({ enableXPCompatibility: enabled }),
      setVistaCompatibility: (enabled) => set({ enableVistaCompatibility: enabled }),
    }),
    {
      name: 'theme-storage',
    }
  )
);
