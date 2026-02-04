import React, { useState, useEffect } from 'react';
import { useThemeStore } from '../store/themeStore';
import DeskIcons3D from './DeskIcons3D';
import ParticleSystem from './ParticleSystem';

// 3D Desktop Switcher Component
export const Desktop3DSwitcher: React.FC = () => {
  const { is3DModeEnabled, enable3DMode, particleTheme, particleEffectsEnabled } = useThemeStore();
  
  const [showSwitcher, setShowSwitcher] = useState(false);

  useEffect(() => {
    // Auto-show switcher when 3D mode is first enabled
    if (is3DModeEnabled && !showSwitcher) {
      setTimeout(() => setShowSwitcher(true), 2000);
    }
  }, [is3DModeEnabled]);

  if (is3DModeEnabled) {
    return (
      <div className="relative w-full h-full">
        {/* Particle Effects Background */}
        <ParticleSystem 
          type="floating-icons" 
          theme={particleTheme}
          isActive={particleEffectsEnabled}
        />
        
        {/* 3D Desktop */}
        <DeskIcons3D />
        
        {/* 3D Mode Indicator */}
        <div className="absolute top-4 right-4 z-50">
          <div className="bg-black bg-opacity-75 text-white px-4 py-2 rounded-lg backdrop-blur-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">3D Desktop Active</span>
              <button
                onClick={() => enable3DMode(false)}
                className="ml-2 text-gray-300 hover:text-white transition-colors"
                title="Exit 3D Mode"
              >
                ✕
              </button>
            </div>
          </div>
        </div>

        {/* Welcome Message */}
        {showSwitcher && (
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-50">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg shadow-xl backdrop-blur-sm max-w-md text-center">
              <h3 className="font-bold text-lg mb-1">🎮 Welcome to 3D Desktop!</h3>
              <p className="text-sm text-blue-100">
                Experience Windows 97 in stunning 3D with floating icons and particle effects
              </p>
              <button
                onClick={() => setShowSwitcher(false)}
                className="mt-2 px-4 py-1 bg-white bg-opacity-20 rounded text-sm hover:bg-opacity-30 transition-colors"
              >
                Got it!
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
};

// 3D Mode Toggle Button
export const Desktop3DToggle: React.FC = () => {
  const { is3DModeEnabled, enable3DMode } = useThemeStore();

  return (
    <button
      onClick={() => enable3DMode(!is3DModeEnabled)}
      className={`relative p-2 rounded-lg transition-all duration-300 ${
        is3DModeEnabled
          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
          : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
      }`}
      title={is3DModeEnabled ? 'Exit 3D Desktop' : 'Enter 3D Desktop'}
    >
      <div className="text-lg">
        {is3DModeEnabled ? '🎮' : '🖥️'}
      </div>
      
      {/* Glow effect when active */}
      {is3DModeEnabled && (
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg opacity-50 blur-md -z-10"></div>
      )}
      
      {/* Status indicator */}
      <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
        is3DModeEnabled ? 'bg-green-400 animate-pulse' : 'bg-gray-400'
      }`}></div>
    </button>
  );
};

// Enhanced Window with Particle Effects
export const WindowWithParticles: React.FC<{
  windowId: string;
  children: React.ReactNode;
  isActive: boolean;
}> = ({ windowId, children, isActive }) => {
  const { particleEffectsEnabled } = useThemeStore();

  return (
    <div className="relative w-full h-full">
      {children}
      
      {/* Window-specific particle effects */}
      {particleEffectsEnabled && (
        <ParticleSystem 
          type="window-sparkles"
          windowId={windowId}
          isActive={isActive}
        />
      )}
    </div>
  );
};

// 3D Desktop Settings Panel
export const Desktop3DSettings: React.FC = () => {
  const { 
    particleTheme, 
    setParticleTheme, 
    particleEffectsEnabled, 
    setParticleEffectsEnabled,
    animatedWallpapersEnabled,
    setAnimatedWallpapersEnabled,
    windowAnimationsEnabled,
    setWindowAnimationsEnabled,
    is3DModeEnabled,
    enable3DMode
  } = useThemeStore();

  const particleThemes = [
    { value: 'default', label: 'Default Cyan', color: '#00ffff' },
    { value: 'retro', label: 'Retro Green', color: '#00ff00' },
    { value: 'ocean', label: 'Ocean Blue', color: '#0066ff' },
    { value: 'sunset', label: 'Sunset Orange', color: '#ff6600' },
    { value: 'purple', label: 'Purple Night', color: '#ff00ff' },
    { value: 'cyberpunk', label: 'Cyberpunk', color: '#ff0080' },
  ] as const;

  return (
    <div className="bg-gray-100 border border-gray-300 p-4 rounded-lg shadow-lg">
      <h3 className="font-bold text-gray-800 mb-4 flex items-center">
        🎮 3D Desktop Settings
      </h3>
      
      {/* 3D Mode Toggle */}
      <div className="mb-4">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={is3DModeEnabled}
            onChange={(e) => enable3DMode(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          <span className="text-sm font-medium text-gray-700">
            Enable 3D Desktop Mode
          </span>
        </label>
      </div>

      {/* Particle Effects */}
      <div className="mb-4">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={particleEffectsEnabled}
            onChange={(e) => setParticleEffectsEnabled(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          <span className="text-sm font-medium text-gray-700">
            Enable Particle Effects
          </span>
        </label>
      </div>

      {/* Particle Theme Selection */}
      {particleEffectsEnabled && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Particle Theme
          </label>
          <div className="grid grid-cols-2 gap-2">
            {particleThemes.map((theme) => (
              <button
                key={theme.value}
                onClick={() => setParticleTheme(theme.value)}
                className={`p-2 rounded text-xs font-medium transition-colors ${
                  particleTheme === theme.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.color }}
                  ></div>
                  <span>{theme.label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Animated Wallpapers */}
      <div className="mb-4">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={animatedWallpapersEnabled}
            onChange={(e) => setAnimatedWallpapersEnabled(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          <span className="text-sm font-medium text-gray-700">
            Animated Wallpapers
          </span>
        </label>
      </div>

      {/* Window Animations */}
      <div className="mb-4">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={windowAnimationsEnabled}
            onChange={(e) => setWindowAnimationsEnabled(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          <span className="text-sm font-medium text-gray-700">
            Window Animations
          </span>
        </label>
      </div>

      {/* Performance Notice */}
      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
        <strong>Note:</strong> 3D desktop mode and particle effects may impact performance on lower-end devices.
      </div>
    </div>
  );
};

export default Desktop3DSwitcher;