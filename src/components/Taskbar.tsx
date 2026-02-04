import { useState, useEffect } from 'react';
import { useWindowStore } from '../store/windowStore';
import { useThemeStore } from '../store/themeStore';
import { useEraStore } from '../store/eraStore';
import StartMenu from './StartMenu';
import { Volume2, Wifi } from 'lucide-react';

const Taskbar = () => {
  const { windows, activeWindowId, focusWindow, minimizeWindow } = useWindowStore();
  const { currentTheme } = useThemeStore();
  const { currentEra } = useEraStore();
  const [showStartMenu, setShowStartMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Era-based taskbar styles
  const getTaskbarStyle = () => {
    const style = currentEra.theme.windowStyle;
    const baseClasses = 'absolute bottom-0 left-0 right-0 h-12 flex items-center px-1 gap-1';
    
    switch(style) {
      case 'luna': // WinXP
        return `${baseClasses} bg-gradient-to-r from-blue-600 to-blue-500 shadow-[0_-1px_4px_rgba(0,0,0,0.3)]`;
      case 'aero': // Vista
      case 'aero-refined': // Win 7
        return `${baseClasses} backdrop-blur-xl bg-gray-900/60 border-t border-gray-400/30 shadow-[0_-2px_8px_rgba(0,0,0,0.2)]`;
      case 'modern-flat': // Win 10
        return `${baseClasses} bg-gray-800/95 border-t border-gray-700 shadow-[0_-1px_4px_rgba(0,0,0,0.2)]`;
      case 'modern-rounded': // Win 11
        return `${baseClasses} backdrop-blur-2xl bg-gray-100/80 border-t border-gray-300/50 shadow-[0_-1px_8px_rgba(0,0,0,0.1)]`;
      default: // Classic (Win 95/98)
        return `${baseClasses} backdrop-blur-md bg-gradient-to-b from-gray-200/40 to-gray-300/60 border-t-2 border-gray-100/50 shadow-[inset_0_2px_0_rgba(255,255,255,0.3),0_-1px_0_rgba(0,0,0,0.2)]`;
    }
  };

  const getStartButtonStyle = () => {
    const style = currentEra.theme.windowStyle;
    const baseClasses = 'flex items-center gap-2 px-4 h-9 font-bold text-sm transition-all';
    
    switch(style) {
      case 'luna': // WinXP
        return `${baseClasses} bg-green-600 hover:bg-green-500 active:bg-green-700 rounded-md shadow-md text-white`;
      case 'aero': // Vista
      case 'aero-refined': // Win 7
        return `${baseClasses} bg-blue-500/70 hover:bg-blue-400/70 backdrop-blur-md rounded-lg text-white shadow-lg`;
      case 'modern-flat': // Win 10
        return `${baseClasses} bg-transparent hover:bg-white/10 text-white`;
      case 'modern-rounded': // Win 11
        return `${baseClasses} bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-lg text-white shadow-md`;
      default: // Classic
        return `${baseClasses} bg-gradient-to-b from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 active:from-gray-300 active:to-gray-400 shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.2),inset_1px_1px_0_rgba(255,255,255,0.8),0_2px_4px_rgba(0,0,0,0.1)] border border-gray-400 text-gray-900`;
    }
  };

  const getWindowButtonStyle = (isActive: boolean, isMinimized: boolean) => {
    const style = currentEra.theme.windowStyle;
    const baseClasses = 'flex items-center gap-2 px-3 h-8 text-sm max-w-[200px] truncate transition-all';
    
    switch(style) {
      case 'luna': // WinXP
        return `${baseClasses} rounded-md ${
          isActive && !isMinimized
            ? 'bg-blue-400 text-white shadow-inner'
            : 'bg-blue-600/70 hover:bg-blue-500/70 text-white'
        } border border-blue-400`;
      case 'aero':
      case 'aero-refined':
        return `${baseClasses} backdrop-blur-md rounded-lg ${
          isActive && !isMinimized
            ? 'bg-white/30 shadow-inner'
            : 'bg-white/10 hover:bg-white/20'
        } text-white border border-white/20`;
      case 'modern-flat':
        return `${baseClasses} ${
          isActive && !isMinimized
            ? 'bg-gray-700 shadow-inner'
            : 'bg-transparent hover:bg-gray-700/50'
        } text-white border-b-2 ${isActive && !isMinimized ? 'border-blue-500' : 'border-transparent'}`;
      case 'modern-rounded':
        return `${baseClasses} rounded-lg ${
          isActive && !isMinimized
            ? 'bg-white shadow-inner'
            : 'bg-transparent hover:bg-gray-200/50'
        } text-gray-900 border border-gray-300`;
      default: // Classic
        return `${baseClasses} ${
          isActive && !isMinimized
            ? 'bg-gradient-to-b from-gray-300 to-gray-400 shadow-[inset_1px_1px_3px_rgba(0,0,0,0.3)]'
            : 'bg-gradient-to-b from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.2),inset_1px_1px_0_rgba(255,255,255,0.8)]'
        } border border-gray-400 text-gray-900`;
    }
  };

  return (
    <>
      {showStartMenu && <StartMenu onClose={() => setShowStartMenu(false)} />}
      
      <div className={getTaskbarStyle()} style={{ fontFamily: currentEra.theme.fontFamily }}>
        {/* Start Button */}
        <button
          onClick={() => setShowStartMenu(!showStartMenu)}
          className={getStartButtonStyle()}
        >
          <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-red-500 rounded-sm flex items-center justify-center text-white font-bold text-xs shadow-inner">
            ⊞
          </div>
          <span>Start</span>
        </button>

        {/* Window Buttons */}
        <div className="flex-1 flex items-center gap-1 overflow-x-auto">
          {windows.map((window) => (
            <button
              key={window.id}
              onClick={() => {
                if (activeWindowId === window.id && !window.isMinimized) {
                  minimizeWindow(window.id);
                } else {
                  if (window.isMinimized) {
                    minimizeWindow(window.id); // Toggle off minimize
                  }
                  focusWindow(window.id);
                }
              }}
              className={getWindowButtonStyle(activeWindowId === window.id, window.isMinimized)}
            >
              <span className="text-base">{window.icon}</span>
              <span className="truncate">{window.title}</span>
            </button>
          ))}
        </div>

        {/* System Tray */}
        <div className="flex items-center gap-2 px-3 h-9 bg-gradient-to-b from-gray-100/80 to-gray-200/80 border border-gray-400 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)] backdrop-blur-sm">
          <div className="flex items-center gap-2 text-gray-800">
            <Volume2 className="w-4 h-4" />
            <Wifi className="w-4 h-4" />
          </div>
          <div className="w-px h-6 bg-gray-400 mx-1" />
          <div className="text-sm text-gray-900 font-medium min-w-[60px] text-center">
            {formatTime(currentTime)}
          </div>
        </div>
      </div>
    </>
  );
};

export default Taskbar;
