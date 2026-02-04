import { useRef, useEffect, useState } from 'react';
import { useWindowStore, WindowState } from '../store/windowStore';
import { useEraStore } from '../store/eraStore';
import { X, Minus, Square } from 'lucide-react';

const Window = (props: WindowState) => {
  const {
    id,
    title,
    icon,
    content,
    x,
    y,
    width,
    height,
    isMinimized,
    isMaximized,
    zIndex,
  } = props;

  const {
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    focusWindow,
    updateWindowPosition,
    updateWindowSize,
    activeWindowId,
  } = useWindowStore();
  
  const { currentEra } = useEraStore();

  const windowRef = useRef<HTMLDivElement>(null);
  const [currentSize, setCurrentSize] = useState({ width, height });
  const [currentPosition, setCurrentPosition] = useState({ x, y });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0, windowX: 0, windowY: 0 });
  const isActive = activeWindowId === id;

  useEffect(() => {
    if (isActive && windowRef.current) {
      windowRef.current.focus();
    }
  }, [isActive]);

  if (isMinimized) return null;

  const actualX = isMaximized ? 0 : currentPosition.x;
  const actualY = isMaximized ? 0 : currentPosition.y;
  const actualWidth = isMaximized ? window.innerWidth : currentSize.width;
  const actualHeight = isMaximized ? window.innerHeight - 48 : currentSize.height;

  // Era-specific styling
  const getWindowStyle = () => {
    const style = currentEra.theme.windowStyle;
    const baseClasses = 'absolute flex flex-col bg-gray-200';
    
    switch(style) {
      case 'none': // DOS - no windows
        return baseClasses;
      case '3d-raised': // Win 3.1
      case 'raised-3d': // Win 95/98
        return `${baseClasses} border-2 ${isActive ? 'border-gray-800' : 'border-gray-600'}`;
      case 'luna': // WinXP
        return `${baseClasses} border rounded-lg ${isActive ? 'border-blue-500' : 'border-gray-400'}`;
      case 'aero': // Vista
      case 'aero-refined': // Win 7
        return `${baseClasses} border border-gray-400/50 rounded-lg backdrop-blur-xl bg-gray-200/80`;
      case 'modern-flat': // Win 10
        return `${baseClasses} border border-gray-300 shadow-2xl`;
      case 'modern-rounded': // Win 11
        return `${baseClasses} border border-gray-200 rounded-xl shadow-2xl`;
      default:
        return `${baseClasses} border-2 ${isActive ? 'border-blue-800' : 'border-gray-600'}`;
    }
  };

  const getWindowShadow = () => {
    const style = currentEra.theme.windowStyle;
    switch(style) {
      case 'aero':
      case 'aero-refined':
        return isActive
          ? '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.9)'
          : '0 4px 24px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.7)';
      case 'modern-flat':
      case 'modern-rounded':
        return isActive
          ? '0 12px 48px rgba(0,0,0,0.2)'
          : '0 6px 32px rgba(0,0,0,0.1)';
      default:
        return isActive
          ? '4px 4px 10px rgba(0,0,0,0.5), inset 1px 1px 0 rgba(255,255,255,0.8)'
          : '4px 4px 8px rgba(0,0,0,0.3), inset 1px 1px 0 rgba(255,255,255,0.6)';
    }
  };

  const getTitleBarStyle = () => {
    const style = currentEra.theme.windowStyle;
    const baseClasses = 'window-titlebar flex items-center justify-between px-2 h-8 select-none';
    const cursorClass = !isMaximized ? 'cursor-move' : 'cursor-default';
    
    switch(style) {
      case 'luna': // WinXP
        return `${baseClasses} ${cursorClass} rounded-t-lg ${
          isActive
            ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400'
            : 'bg-gradient-to-r from-gray-500 to-gray-400'
        }`;
      case 'aero':
      case 'aero-refined':
        return `${baseClasses} ${cursorClass} backdrop-blur-md ${
          isActive
            ? 'bg-gradient-to-b from-blue-500/70 to-blue-600/70'
            : 'bg-gradient-to-b from-gray-500/70 to-gray-600/70'
        }`;
      case 'modern-flat':
        return `${baseClasses} ${cursorClass} ${
          isActive
            ? 'bg-blue-600'
            : 'bg-gray-600'
        }`;
      case 'modern-rounded':
        return `${baseClasses} ${cursorClass} rounded-t-xl ${
          isActive
            ? 'bg-gradient-to-r from-blue-600 to-blue-500'
            : 'bg-gradient-to-r from-gray-600 to-gray-500'
        }`;
      default: // Classic
        return `${baseClasses} ${cursorClass} ${
          isActive
            ? 'bg-gradient-to-r from-blue-700 to-blue-500'
            : 'bg-gradient-to-r from-gray-600 to-gray-500'
        }`;
    }
  };

  // Handle titlebar drag
  const handleTitleBarMouseDown = (e: React.MouseEvent) => {
    if (isMaximized) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartPos.current = {
      x: e.clientX,
      y: e.clientY,
      windowX: currentPosition.x,
      windowY: currentPosition.y,
    };
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStartPos.current.x;
      const deltaY = e.clientY - dragStartPos.current.y;
      const newX = dragStartPos.current.windowX + deltaX;
      const newY = dragStartPos.current.windowY + deltaY;
      setCurrentPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      updateWindowPosition(id, currentPosition.x, currentPosition.y);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, id, currentPosition.x, currentPosition.y, updateWindowPosition]);

  return (
    <div
      ref={windowRef}
      className={getWindowStyle()}
      style={{
        left: `${actualX}px`,
        top: `${actualY}px`,
        width: `${actualWidth}px`,
        height: `${actualHeight}px`,
        zIndex,
        boxShadow: getWindowShadow(),
        fontFamily: currentEra.theme.fontFamily,
      }}
      onMouseDown={() => focusWindow(id)}
    >
      {/* Title Bar */}
      <div
        className={getTitleBarStyle()}
        onMouseDown={handleTitleBarMouseDown}
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center">{icon}</div>
          <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-gray-300'}`}>
            {title}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <WindowButton onClick={() => minimizeWindow(id)} disabled={!isActive}>
            <Minus size={14} />
          </WindowButton>
          <WindowButton onClick={() => maximizeWindow(id)} disabled={!isActive}>
            <Square size={12} />
          </WindowButton>
          <WindowButton onClick={() => closeWindow(id)} disabled={!isActive}>
            <X size={14} />
          </WindowButton>
        </div>
      </div>

      {/* Menu Bar (Optional) */}
      <div className="flex items-center px-2 py-1 bg-gray-100 border-b border-gray-300 text-xs">
        <button className="px-2 py-1 hover:bg-blue-500 hover:text-white">File</button>
        <button className="px-2 py-1 hover:bg-blue-500 hover:text-white">Edit</button>
        <button className="px-2 py-1 hover:bg-blue-500 hover:text-white">View</button>
        <button className="px-2 py-1 hover:bg-blue-500 hover:text-white">Help</button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto bg-white border-2 border-gray-400 shadow-inner m-2">
        <div className="p-4">{content}</div>
      </div>

      {/* Resize Handle (bottom-right corner) */}
      {!isMaximized && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-gray-300 border-l border-t border-gray-400"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const startX = e.clientX;
            const startY = e.clientY;
            const startWidth = currentSize.width;
            const startHeight = currentSize.height;

            const handleMouseMove = (e: MouseEvent) => {
              const newWidth = Math.max(300, startWidth + (e.clientX - startX));
              const newHeight = Math.max(200, startHeight + (e.clientY - startY));
              setCurrentSize({ width: newWidth, height: newHeight });
            };

            const handleMouseUp = () => {
              updateWindowSize(id, currentSize.width, currentSize.height);
              document.removeEventListener('mousemove', handleMouseMove);
              document.removeEventListener('mouseup', handleMouseUp);
            };

            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
          }}
        />
      )}
    </div>
  );
};

interface WindowButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}

const WindowButton = ({ onClick, children, disabled }: WindowButtonProps) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    disabled={disabled}
    className={`w-6 h-6 flex items-center justify-center bg-gray-200 border border-gray-400 shadow-sm hover:bg-gray-300 active:bg-gray-400 active:shadow-inner transition-all ${
      disabled ? 'opacity-50 cursor-not-allowed' : ''
    }`}
  >
    {children}
  </button>
);

export default Window;
