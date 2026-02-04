import { useState } from 'react';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { Volume2, VolumeX, Eye, EyeOff, Type, Focus, Palette, RotateCcw } from 'lucide-react';

const AccessibilityPanel = () => {
  const {
    reducedMotion,
    highContrast,
    fontSize,
    screenReaderMode,
    keyboardNavigationEnabled,
    focusIndicatorStrength,
    colorblindMode,
    soundEffects,
    setReducedMotion,
    setHighContrast,
    setFontSize,
    setScreenReaderMode,
    setKeyboardNavigation,
    setFocusIndicatorStrength,
    setColorblindMode,
    setSoundEffects,
    resetToDefaults,
  } = useAccessibilityStore();

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleReset = () => {
    resetToDefaults();
    setShowResetConfirm(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-500 text-white p-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Eye size={24} />
          Accessibility Settings
        </h1>
        <p className="text-sm text-purple-100 mt-1">Customize your experience for comfort and usability</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Visual Settings */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Eye size={20} />
            Visual Settings
          </h2>
          
          <div className="space-y-4">
            {/* Reduced Motion */}
            <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-1">Reduced Motion</div>
                <div className="text-sm text-gray-600">
                  Disable animations and transitions for motion sensitivity
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => setReducedMotion(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* High Contrast */}
            <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-1">High Contrast Mode</div>
                <div className="text-sm text-gray-600">
                  Increase contrast for better visibility
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Font Size */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Type size={18} />
                Font Size
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(['small', 'medium', 'large', 'xlarge'] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setFontSize(size)}
                    className={`px-4 py-2 rounded border-2 font-semibold transition-colors ${
                      fontSize === size
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    {size === 'small' && 'A'}
                    {size === 'medium' && 'A'}
                    {size === 'large' && 'A'}
                    {size === 'xlarge' && 'A'}
                  </button>
                ))}
              </div>
              <div className="text-xs text-gray-600 mt-2">
                Current: {fontSize.charAt(0).toUpperCase() + fontSize.slice(1)}
              </div>
            </div>

            {/* Colorblind Mode */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Palette size={18} />
                Colorblind Mode
              </div>
              <select
                value={colorblindMode}
                onChange={(e) => setColorblindMode(e.target.value as any)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
              >
                <option value="none">None (Default Colors)</option>
                <option value="protanopia">Protanopia (Red-Blind)</option>
                <option value="deuteranopia">Deuteranopia (Green-Blind)</option>
                <option value="tritanopia">Tritanopia (Blue-Blind)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Input Settings */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Focus size={20} />
            Input & Navigation
          </h2>
          
          <div className="space-y-4">
            {/* Keyboard Navigation */}
            <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-1">Keyboard Navigation</div>
                <div className="text-sm text-gray-600">
                  Enable full keyboard control (Tab, Enter, Arrow keys)
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={keyboardNavigationEnabled}
                  onChange={(e) => setKeyboardNavigation(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Focus Indicator */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="font-semibold text-gray-900 mb-3">Focus Indicator Strength</div>
              <div className="grid grid-cols-3 gap-2">
                {(['subtle', 'normal', 'strong'] as const).map((strength) => (
                  <button
                    key={strength}
                    onClick={() => setFocusIndicatorStrength(strength)}
                    className={`px-4 py-2 rounded border-2 font-semibold transition-colors ${
                      focusIndicatorStrength === strength
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    {strength.charAt(0).toUpperCase() + strength.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Screen Reader */}
            <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-1">Screen Reader Mode</div>
                <div className="text-sm text-gray-600">
                  Optimize interface for screen reader compatibility
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={screenReaderMode}
                  onChange={(e) => setScreenReaderMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </section>

        {/* Audio Settings */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            {soundEffects ? <Volume2 size={20} /> : <VolumeX size={20} />}
            Audio Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-1">Sound Effects</div>
                <div className="text-sm text-gray-600">
                  Enable system sounds and audio feedback
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={soundEffects}
                  onChange={(e) => setSoundEffects(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </section>

        {/* Reset */}
        <section>
          <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                  <RotateCcw size={18} />
                  Reset to Defaults
                </div>
                <div className="text-sm text-gray-600">
                  Restore all accessibility settings to their default values
                </div>
              </div>
              <button
                onClick={() => setShowResetConfirm(true)}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded font-semibold transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-3">Confirm Reset</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to reset all accessibility settings to their default values?
              This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-semibold transition-colors"
              >
                Reset All Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessibilityPanel;
