// Emulator types and interfaces
export type Platform = 'NES' | 'SNES' | 'Genesis' | 'PlayStation' | 'N64' | 'GameBoy';

export interface GameMetadata {
  id: string;
  title: string;
  platform: Platform;
  year?: number;
  genre?: string;
  publisher?: string;
  coverUrl?: string;
  isFavorite: boolean;
  playTime: number;
  lastPlayed?: Date;
  romData?: Uint8Array | ArrayBuffer; // ROM file data
  romUrl?: string; // URL to ROM file
}

export interface SaveState {
  id: string;
  gameId: string;
  slot: number;
  name: string;
  timestamp: Date;
  thumbnail?: string;
  data: ArrayBuffer;
}

export interface EmulatorConfig {
  platform: Platform;
  enableSound: boolean;
  enableCRTFilter: boolean;
  enableScanlines: boolean;
  volume: number;
  speedMultiplier: number;
}

export interface Achievement {
  id: string;
  gameId: string;
  title: string;
  description: string;
  points: number;
  unlocked: boolean;
  unlockedAt?: Date;
}

// Controller mapping
export interface ControllerMapping {
  up: string;
  down: string;
  left: string;
  right: string;
  a: string;
  b: string;
  x?: string;
  y?: string;
  start: string;
  select: string;
  l?: string;
  r?: string;
}

export const DEFAULT_KEYBOARD_MAPPING: ControllerMapping = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
  a: 'KeyZ',
  b: 'KeyX',
  x: 'KeyA',
  y: 'KeyS',
  start: 'Enter',
  select: 'ShiftRight',
  l: 'KeyQ',
  r: 'KeyW',
};

export const PLATFORM_INFO: Record<Platform, { name: string; extensions: string[]; icon: string }> = {
  NES: { name: 'Nintendo Entertainment System', extensions: ['.nes'], icon: '🎮' },
  SNES: { name: 'Super Nintendo', extensions: ['.smc', '.sfc'], icon: '🎮' },
  Genesis: { name: 'Sega Genesis', extensions: ['.md', '.bin'], icon: '🎮' },
  PlayStation: { name: 'Sony PlayStation', extensions: ['.iso', '.bin'], icon: '💿' },
  N64: { name: 'Nintendo 64', extensions: ['.n64', '.z64'], icon: '🎮' },
  GameBoy: { name: 'Game Boy / Game Boy Color', extensions: ['.gb', '.gbc'], icon: '🎮' },
};
