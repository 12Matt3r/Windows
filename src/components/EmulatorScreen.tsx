import { useState, useEffect, useRef } from 'react';
import { useEmulatorStore } from '../store/emulatorStore';
import {
  Play,
  Pause,
  RotateCcw,
  Save,
  FolderOpen,
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
  Trophy,
  Timer,
} from 'lucide-react';
import jsnes from 'jsnes';

interface EmulatorScreenProps {
  gameId: string;
  onExit: () => void;
}

// NES Controller button mappings
const NES_BUTTONS = {
  A: 0,
  B: 1,
  SELECT: 2,
  START: 3,
  UP: 4,
  DOWN: 5,
  LEFT: 6,
  RIGHT: 7,
};

// Achievement definitions for NES games
const ACHIEVEMENTS = {
  first_game: {
    id: 'first_game',
    title: 'First Steps',
    description: 'Play your first game',
    points: 10,
  },
  play_5_minutes: {
    id: 'play_5_minutes',
    title: 'Getting Started',
    description: 'Play for 5 minutes',
    points: 15,
  },
  play_30_minutes: {
    id: 'play_30_minutes',
    title: 'Dedicated Player',
    description: 'Play for 30 minutes',
    points: 30,
  },
  use_save_state: {
    id: 'use_save_state',
    title: 'Save Master',
    description: 'Create your first save state',
    points: 10,
  },
  speed_runner: {
    id: 'speed_runner',
    title: 'Speed Demon',
    description: 'Complete a game in under 30 minutes',
    points: 50,
  },
};

const EmulatorScreen = ({ gameId, onExit }: EmulatorScreenProps) => {
  const { 
    games, 
    config, 
    updateConfig, 
    isPlaying, 
    isPaused, 
    setPlaying, 
    setPaused, 
    createSaveState,
    loadSaveState,
    saveStates,
    unlockAchievement,
    achievements,
    updatePlayTime,
  } = useEmulatorStore();
  
  const game = games.find((g) => g.id === gameId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nesRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<Float32Array>(new Float32Array(8192));
  const audioBufferIndexRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  const [showSettings, setShowSettings] = useState(false);
  const [showSaveStates, setShowSaveStates] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [emulatorReady, setEmulatorReady] = useState(false);
  const pressedKeys = useRef<Set<string>>(new Set());
  
  // Speed run timer
  const [speedRunActive, setSpeedRunActive] = useState(false);
  const [speedRunTime, setSpeedRunTime] = useState(0);
  const speedRunStartRef = useRef<number>(0);
  const playTimeStartRef = useRef<number>(Date.now());
  const playTimeAccumulatedRef = useRef<number>(0);

  // Achievement tracking
  const achievementCheckRef = useRef<NodeJS.Timeout | null>(null);
  const [newAchievement, setNewAchievement] = useState<string | null>(null);

  // Audio output callback
  const audioCallback = (sample: number) => {
    if (!config.enableSound || !audioContextRef.current) return;

    audioBufferRef.current[audioBufferIndexRef.current] = sample;
    audioBufferIndexRef.current++;

    if (audioBufferIndexRef.current >= audioBufferRef.current.length) {
      try {
        const audioBuffer = audioContextRef.current.createBuffer(
          1,
          audioBufferRef.current.length,
          audioContextRef.current.sampleRate
        );
        const channelData = audioBuffer.getChannelData(0);
        channelData.set(audioBufferRef.current);

        const source = audioContextRef.current.createBufferSource();
        const gainNode = audioContextRef.current.createGain();
        gainNode.gain.value = config.volume / 100;
        source.buffer = audioBuffer;
        source.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        source.start();
      } catch (e) {
        console.warn('Audio playback error:', e);
      }

      audioBufferIndexRef.current = 0;
    }
  };

  // Frame rendering callback
  const frameCallback = (frameBuffer: number[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.createImageData(256, 240);
    
    for (let i = 0; i < frameBuffer.length; i++) {
      const pixel = frameBuffer[i];
      imageData.data[i * 4] = pixel & 0xff;
      imageData.data[i * 4 + 1] = (pixel >> 8) & 0xff;
      imageData.data[i * 4 + 2] = (pixel >> 16) & 0xff;
      imageData.data[i * 4 + 3] = 0xff;
    }

    ctx.putImageData(imageData, 0, 0);
  };

  // Initialize emulator
  useEffect(() => {
    if (!game || game.platform !== 'NES') {
      console.warn('Only NES games are currently supported');
      return;
    }

    try {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }

    nesRef.current = new jsnes.NES({
      onFrame: frameCallback,
      onAudioSample: audioCallback,
    });

    if (game.romData) {
      try {
        const romData = game.romData instanceof Uint8Array ? 
          Array.from(game.romData) : 
          Array.from(new Uint8Array(game.romData));
        
        nesRef.current.loadROM(romData.join(''));
        setEmulatorReady(true);
        setPlaying(true);
        
        // Check for first game achievement
        checkAchievement('first_game');
      } catch (e) {
        console.error('Failed to load ROM:', e);
        drawErrorScreen('Failed to load ROM');
      }
    } else {
      drawInfoScreen();
    }

    return () => {
      setPlaying(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (achievementCheckRef.current) {
        clearInterval(achievementCheckRef.current);
      }
      
      // Update total play time
      if (game) {
        const timeSpent = (Date.now() - playTimeStartRef.current) / 1000;
        updatePlayTime(game.id, Math.floor(timeSpent));
      }
    };
  }, [gameId, game]);

  // Game loop
  useEffect(() => {
    if (!emulatorReady || isPaused || !nesRef.current) return;

    let lastTime = performance.now();
    const targetFPS = 60;
    const frameTime = 1000 / targetFPS / config.speedMultiplier;

    const runFrame = (currentTime: number) => {
      const elapsed = currentTime - lastTime;

      if (elapsed >= frameTime) {
        try {
          nesRef.current.frame();
        } catch (e) {
          console.error('Emulation error:', e);
        }
        lastTime = currentTime - (elapsed % frameTime);
      }

      animationFrameRef.current = requestAnimationFrame(runFrame);
    };

    animationFrameRef.current = requestAnimationFrame(runFrame);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [emulatorReady, isPaused, config.speedMultiplier]);

  // Achievement checker
  useEffect(() => {
    if (!emulatorReady || !game) return;

    achievementCheckRef.current = setInterval(() => {
      const currentPlayTime = playTimeAccumulatedRef.current + (Date.now() - playTimeStartRef.current) / 1000;
      
      // Check play time achievements
      if (currentPlayTime >= 300 && !isAchievementUnlocked('play_5_minutes')) {
        checkAchievement('play_5_minutes');
      }
      if (currentPlayTime >= 1800 && !isAchievementUnlocked('play_30_minutes')) {
        checkAchievement('play_30_minutes');
      }
    }, 10000); // Check every 10 seconds

    return () => {
      if (achievementCheckRef.current) {
        clearInterval(achievementCheckRef.current);
      }
    };
  }, [emulatorReady, game]);

  // Speed run timer
  useEffect(() => {
    if (!speedRunActive || isPaused) return;

    const interval = setInterval(() => {
      setSpeedRunTime(Date.now() - speedRunStartRef.current);
    }, 100);

    return () => clearInterval(interval);
  }, [speedRunActive, isPaused]);

  // Keyboard input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.code;
      if (pressedKeys.current.has(key)) return;
      pressedKeys.current.add(key);

      if (!nesRef.current) return;

      const player = 1;
      switch (key) {
        case 'ArrowUp':
          nesRef.current.buttonDown(player, NES_BUTTONS.UP);
          e.preventDefault();
          break;
        case 'ArrowDown':
          nesRef.current.buttonDown(player, NES_BUTTONS.DOWN);
          e.preventDefault();
          break;
        case 'ArrowLeft':
          nesRef.current.buttonDown(player, NES_BUTTONS.LEFT);
          e.preventDefault();
          break;
        case 'ArrowRight':
          nesRef.current.buttonDown(player, NES_BUTTONS.RIGHT);
          e.preventDefault();
          break;
        case 'KeyZ':
          nesRef.current.buttonDown(player, NES_BUTTONS.A);
          break;
        case 'KeyX':
          nesRef.current.buttonDown(player, NES_BUTTONS.B);
          break;
        case 'Enter':
          nesRef.current.buttonDown(player, NES_BUTTONS.START);
          e.preventDefault();
          break;
        case 'ShiftRight':
        case 'ShiftLeft':
          nesRef.current.buttonDown(player, NES_BUTTONS.SELECT);
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.code;
      pressedKeys.current.delete(key);

      if (!nesRef.current) return;

      const player = 1;
      switch (key) {
        case 'ArrowUp':
          nesRef.current.buttonUp(player, NES_BUTTONS.UP);
          break;
        case 'ArrowDown':
          nesRef.current.buttonUp(player, NES_BUTTONS.DOWN);
          break;
        case 'ArrowLeft':
          nesRef.current.buttonUp(player, NES_BUTTONS.LEFT);
          break;
        case 'ArrowRight':
          nesRef.current.buttonUp(player, NES_BUTTONS.RIGHT);
          break;
        case 'KeyZ':
          nesRef.current.buttonUp(player, NES_BUTTONS.A);
          break;
        case 'KeyX':
          nesRef.current.buttonUp(player, NES_BUTTONS.B);
          break;
        case 'Enter':
          nesRef.current.buttonUp(player, NES_BUTTONS.START);
          break;
        case 'ShiftRight':
        case 'ShiftLeft':
          nesRef.current.buttonUp(player, NES_BUTTONS.SELECT);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [emulatorReady]);

  const drawInfoScreen = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NES Emulator Ready', canvas.width / 2, canvas.height / 2 - 40);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    ctx.fillText(game?.title || 'Game', canvas.width / 2, canvas.height / 2);
    
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '12px monospace';
    ctx.fillText('Load a ROM file to start playing', canvas.width / 2, canvas.height / 2 + 30);
  };

  const drawErrorScreen = (message: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#2e1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Error', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px monospace';
    ctx.fillText(message, canvas.width / 2, canvas.height / 2 + 10);
  };

  const isAchievementUnlocked = (achievementId: string): boolean => {
    return achievements.some(a => a.id === achievementId && a.unlocked);
  };

  const checkAchievement = (achievementId: string) => {
    if (!isAchievementUnlocked(achievementId) && game) {
      const achievement = ACHIEVEMENTS[achievementId as keyof typeof ACHIEVEMENTS];
      if (achievement) {
        unlockAchievement(
          achievement.id,
          game.id,
          achievement.title,
          achievement.description,
          achievement.points
        );
        setNewAchievement(achievement.title);
        setTimeout(() => setNewAchievement(null), 3000);
      }
    }
  };

  const handleSaveState = () => {
    if (!game || !nesRef.current || !emulatorReady) return;
    
    try {
      // Use JSNES's toJSON method for proper state serialization
      const state = nesRef.current.toJSON();
      const stateData = JSON.stringify(state);
      const encoder = new TextEncoder();
      const data = encoder.encode(stateData).buffer;
      
      // Capture screenshot as thumbnail
      const canvas = canvasRef.current;
      let thumbnail = '';
      if (canvas) {
        thumbnail = canvas.toDataURL('image/png');
      }
      
      createSaveState(game.id, 1, `Save ${new Date().toLocaleTimeString()}`, data, thumbnail);
      
      // Check achievement
      checkAchievement('use_save_state');
      
      alert('Game saved successfully!');
    } catch (e) {
      console.error('Save state error:', e);
      alert('Failed to save game');
    }
  };

  const handleLoadState = (saveStateId: string) => {
    if (!game || !nesRef.current || !emulatorReady) return;
    
    try {
      const saveState = loadSaveState(saveStateId);
      if (!saveState) {
        alert('Save state not found');
        return;
      }
      
      // Decode and parse the state data
      const decoder = new TextDecoder();
      const stateJson = decoder.decode(saveState.data);
      const state = JSON.parse(stateJson);
      
      // Use JSNES's fromJSON method to restore state
      nesRef.current.fromJSON(state);
      
      setShowSaveStates(false);
      alert('Game loaded successfully!');
    } catch (e) {
      console.error('Load state error:', e);
      alert('Failed to load game');
    }
  };

  const handleReset = () => {
    if (!confirm('Reset game? Unsaved progress will be lost.')) return;
    
    if (nesRef.current && game?.romData) {
      try {
        const romData = game.romData instanceof Uint8Array ? 
          Array.from(game.romData) : 
          Array.from(new Uint8Array(game.romData));
        
        nesRef.current.loadROM(romData.join(''));
        setPaused(false);
        setPlaying(true);
        
        // Reset speed run timer if active
        if (speedRunActive) {
          speedRunStartRef.current = Date.now();
          setSpeedRunTime(0);
        }
      } catch (e) {
        console.error('Reset error:', e);
      }
    }
  };

  const togglePause = () => {
    setPaused(!isPaused);
    if (!isPaused) {
      // Pausing - accumulate play time
      playTimeAccumulatedRef.current += (Date.now() - playTimeStartRef.current) / 1000;
    } else {
      // Resuming - restart timer
      playTimeStartRef.current = Date.now();
    }
  };

  const toggleSpeedRun = () => {
    if (!speedRunActive) {
      speedRunStartRef.current = Date.now();
      setSpeedRunTime(0);
      setSpeedRunActive(true);
    } else {
      const finalTime = Date.now() - speedRunStartRef.current;
      // Check speed run achievement (under 30 minutes = 1800000ms)
      if (finalTime < 1800000) {
        checkAchievement('speed_runner');
      }
      setSpeedRunActive(false);
    }
  };

  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}:${String(minutes % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    }
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  };

  if (!game) return <div className="text-white p-4">Game not found</div>;

  const gameSaveStates = saveStates.filter((s) => s.gameId === gameId);
  const gameAchievements = Object.values(ACHIEVEMENTS).map(a => ({
    ...a,
    unlocked: isAchievementUnlocked(a.id),
  }));

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Achievement Notification */}
      {newAchievement && (
        <div className="absolute top-4 right-4 z-50 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-6 py-3 rounded-lg shadow-2xl animate-slide-in flex items-center gap-3">
          <Trophy size={24} />
          <div>
            <div className="font-bold">Achievement Unlocked!</div>
            <div className="text-sm">{newAchievement}</div>
          </div>
        </div>
      )}

      {/* Control Bar */}
      <div className="bg-gradient-to-b from-gray-700 to-gray-800 border-b border-gray-600 p-2 flex items-center gap-2">
        <button
          onClick={togglePause}
          disabled={!emulatorReady}
          className="px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-xs font-bold border border-blue-700 flex items-center gap-1"
          title={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? <Play size={14} /> : <Pause size={14} />}
          {isPaused ? 'Resume' : 'Pause'}
        </button>

        <button
          onClick={handleReset}
          disabled={!emulatorReady}
          className="px-3 py-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white text-xs font-bold border border-gray-500 flex items-center gap-1"
          title="Reset"
        >
          <RotateCcw size={14} />
          Reset
        </button>

        <div className="w-px h-6 bg-gray-600" />

        <button
          onClick={handleSaveState}
          disabled={!emulatorReady}
          className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-xs font-bold border border-green-800 flex items-center gap-1"
          title="Save State"
        >
          <Save size={14} />
          Save
        </button>

        <button
          onClick={() => setShowSaveStates(!showSaveStates)}
          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-bold border border-green-800 flex items-center gap-1"
          title="Load State"
        >
          <FolderOpen size={14} />
          Load ({gameSaveStates.length})
        </button>

        <div className="w-px h-6 bg-gray-600" />

        <button
          onClick={toggleSpeedRun}
          disabled={!emulatorReady}
          className={`px-3 py-1 ${speedRunActive ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-600 hover:bg-purple-700'} disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-xs font-bold border flex items-center gap-1`}
          title={speedRunActive ? 'Stop Speed Run' : 'Start Speed Run'}
        >
          <Timer size={14} />
          {speedRunActive ? 'Stop' : 'Speed Run'}
        </button>

        {speedRunActive && (
          <div className="px-3 py-1 bg-purple-900 text-purple-200 text-xs font-mono font-bold border border-purple-700">
            {formatTime(speedRunTime)}
          </div>
        )}

        <button
          onClick={() => setShowAchievements(!showAchievements)}
          className="px-2 py-1 bg-yellow-600 hover:bg-yellow-700 text-white border border-yellow-800"
          title="Achievements"
        >
          <Trophy size={14} />
        </button>

        <button
          onClick={() => updateConfig({ enableSound: !config.enableSound })}
          className="px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white border border-gray-500"
          title={config.enableSound ? 'Mute' : 'Unmute'}
        >
          {config.enableSound ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>

        <button
          onClick={() => setShowSettings(!showSettings)}
          className="px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white border border-gray-500"
          title="Settings"
        >
          <SettingsIcon size={14} />
        </button>

        <div className="flex-1" />

        <div className="text-xs text-gray-300">
          {game.title} - {game.platform}
        </div>

        <button
          onClick={onExit}
          className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold border border-red-800"
        >
          Exit
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center relative bg-gradient-to-br from-gray-900 via-black to-gray-900">
        {/* Game Canvas */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={256}
            height={240}
            className={`border-4 border-gray-800 shadow-2xl ${config.enableCRTFilter ? 'crt-screen' : ''} ${
              config.enableScanlines ? 'pixel-perfect' : ''
            }`}
            style={{
              imageRendering: 'pixelated',
              width: '640px',
              height: '480px',
            }}
          />
          {isPaused && emulatorReady && (
            <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center backdrop-blur-sm">
              <div className="text-white text-3xl font-bold tracking-wider animate-pulse">PAUSED</div>
            </div>
          )}
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="absolute right-4 top-4 bg-gray-800 border-2 border-gray-600 p-4 w-64 shadow-2xl z-10">
            <h3 className="text-white font-bold mb-3 border-b border-gray-600 pb-2">Display & Audio</h3>
            
            <div className="space-y-3">
              <label className="flex items-center text-white text-sm cursor-pointer hover:text-blue-400">
                <input
                  type="checkbox"
                  checked={config.enableCRTFilter}
                  onChange={(e) => updateConfig({ enableCRTFilter: e.target.checked })}
                  className="mr-2"
                />
                CRT Filter
              </label>

              <label className="flex items-center text-white text-sm cursor-pointer hover:text-blue-400">
                <input
                  type="checkbox"
                  checked={config.enableScanlines}
                  onChange={(e) => updateConfig({ enableScanlines: e.target.checked })}
                  className="mr-2"
                />
                Scanlines
              </label>

              <div>
                <label className="text-white text-sm block mb-1">
                  Volume: {config.volume}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={config.volume}
                  onChange={(e) => updateConfig({ volume: parseInt(e.target.value) })}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <label className="text-white text-sm block mb-1">
                  Speed: {config.speedMultiplier}x
                </label>
                <select
                  value={config.speedMultiplier}
                  onChange={(e) => updateConfig({ speedMultiplier: parseFloat(e.target.value) })}
                  className="w-full bg-gray-700 text-white border border-gray-600 px-2 py-1 rounded"
                >
                  <option value="0.5">0.5x (Slow)</option>
                  <option value="1">1x (Normal)</option>
                  <option value="1.5">1.5x (Fast)</option>
                  <option value="2">2x (Turbo)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Save States Panel */}
        {showSaveStates && (
          <div className="absolute left-4 top-4 bg-gray-800 border-2 border-gray-600 p-4 w-72 shadow-2xl max-h-96 overflow-y-auto z-10">
            <h3 className="text-white font-bold mb-3 border-b border-gray-600 pb-2">Save States</h3>
            
            {gameSaveStates.length === 0 ? (
              <p className="text-gray-400 text-sm italic">No save states yet. Click Save to create one.</p>
            ) : (
              <div className="space-y-2">
                {gameSaveStates.map((save) => (
                  <div
                    key={save.id}
                    className="bg-gray-700 p-3 border border-gray-600 hover:bg-gray-600 cursor-pointer transition-colors rounded flex gap-2"
                    onClick={() => handleLoadState(save.id)}
                  >
                    {save.thumbnail && (
                      <img src={save.thumbnail} alt="Save preview" className="w-16 h-12 object-cover border border-gray-500" />
                    )}
                    <div className="flex-1">
                      <div className="text-white text-sm font-bold">{save.name}</div>
                      <div className="text-gray-400 text-xs mt-1">
                        {new Date(save.timestamp).toLocaleString()}
                      </div>
                      <div className="text-blue-400 text-xs mt-1">
                        Slot {save.slot}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Achievements Panel */}
        {showAchievements && (
          <div className="absolute left-4 top-4 bg-gray-800 border-2 border-gray-600 p-4 w-80 shadow-2xl max-h-96 overflow-y-auto z-10">
            <h3 className="text-white font-bold mb-3 border-b border-gray-600 pb-2 flex items-center gap-2">
              <Trophy size={18} />
              Achievements
            </h3>
            
            <div className="space-y-2">
              {gameAchievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`p-3 border rounded ${
                    achievement.unlocked
                      ? 'bg-yellow-900/30 border-yellow-600'
                      : 'bg-gray-700 border-gray-600'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className={`text-2xl ${achievement.unlocked ? '' : 'opacity-30'}`}>
                      {achievement.unlocked ? '🏆' : '🔒'}
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-bold text-sm">{achievement.title}</div>
                      <div className="text-gray-400 text-xs mt-1">{achievement.description}</div>
                      <div className={`text-xs mt-1 ${achievement.unlocked ? 'text-yellow-400' : 'text-gray-500'}`}>
                        {achievement.points} points
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-3 border-t border-gray-600 text-center">
              <div className="text-yellow-400 font-bold">
                {gameAchievements.filter(a => a.unlocked).length} / {gameAchievements.length} Unlocked
              </div>
              <div className="text-gray-400 text-sm mt-1">
                {gameAchievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.points, 0)} total points
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controller Guide */}
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 border-t border-gray-600 p-2 text-xs text-gray-300">
        <div className="flex justify-center gap-6">
          <span className="font-mono">↑↓←→: D-Pad</span>
          <span className="font-mono">Z: A Button</span>
          <span className="font-mono">X: B Button</span>
          <span className="font-mono">Enter: Start</span>
          <span className="font-mono">Shift: Select</span>
        </div>
      </div>
    </div>
  );
};

export default EmulatorScreen;
