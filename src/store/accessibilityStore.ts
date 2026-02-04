import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AccessibilitySettings {
  reducedMotion: boolean;
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'xlarge';
  screenReaderMode: boolean;
  keyboardNavigationEnabled: boolean;
  focusIndicatorStrength: 'subtle' | 'normal' | 'strong';
  colorblindMode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  soundEffects: boolean;
}

interface AccessibilityState extends AccessibilitySettings {
  setReducedMotion: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setFontSize: (size: AccessibilitySettings['fontSize']) => void;
  setScreenReaderMode: (enabled: boolean) => void;
  setKeyboardNavigation: (enabled: boolean) => void;
  setFocusIndicatorStrength: (strength: AccessibilitySettings['focusIndicatorStrength']) => void;
  setColorblindMode: (mode: AccessibilitySettings['colorblindMode']) => void;
  setSoundEffects: (enabled: boolean) => void;
  resetToDefaults: () => void;
}

const defaultSettings: AccessibilitySettings = {
  reducedMotion: false,
  highContrast: false,
  fontSize: 'medium',
  screenReaderMode: false,
  keyboardNavigationEnabled: true,
  focusIndicatorStrength: 'normal',
  colorblindMode: 'none',
  soundEffects: true,
};

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      
      setReducedMotion: (enabled) => {
        set({ reducedMotion: enabled });
        // Apply to document for CSS prefers-reduced-motion
        if (enabled) {
          document.documentElement.classList.add('reduce-motion');
        } else {
          document.documentElement.classList.remove('reduce-motion');
        }
      },
      
      setHighContrast: (enabled) => {
        set({ highContrast: enabled });
        if (enabled) {
          document.documentElement.classList.add('high-contrast');
        } else {
          document.documentElement.classList.remove('high-contrast');
        }
      },
      
      setFontSize: (size) => {
        set({ fontSize: size });
        document.documentElement.setAttribute('data-font-size', size);
      },
      
      setScreenReaderMode: (enabled) => set({ screenReaderMode: enabled }),
      
      setKeyboardNavigation: (enabled) => set({ keyboardNavigationEnabled: enabled }),
      
      setFocusIndicatorStrength: (strength) => {
        set({ focusIndicatorStrength: strength });
        document.documentElement.setAttribute('data-focus-strength', strength);
      },
      
      setColorblindMode: (mode) => {
        set({ colorblindMode: mode });
        document.documentElement.setAttribute('data-colorblind-mode', mode);
      },
      
      setSoundEffects: (enabled) => set({ soundEffects: enabled }),
      
      resetToDefaults: () => {
        set(defaultSettings);
        document.documentElement.classList.remove('reduce-motion', 'high-contrast');
        document.documentElement.setAttribute('data-font-size', 'medium');
        document.documentElement.setAttribute('data-focus-strength', 'normal');
        document.documentElement.setAttribute('data-colorblind-mode', 'none');
      },
    }),
    {
      name: 'windows97-accessibility',
    }
  )
);
