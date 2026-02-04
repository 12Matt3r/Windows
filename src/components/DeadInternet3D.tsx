import React, { useEffect, useRef, useState } from 'react';
import { X, Maximize2, Minimize2, ExternalLink } from 'lucide-react';

interface DeadInternet3DProps {
  onClose?: () => void;
  onMinimize?: () => void;
  onMaximize?: () => void;
  isMaximized?: boolean;
  isMinimized?: boolean;
}

const DeadInternet3D: React.FC<DeadInternet3DProps> = ({
  onClose,
  onMinimize,
  onMaximize,
  isMaximized = false,
  isMinimized = false
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize the Dead Internet 3D exploration
    const initializeDeadInternet = () => {
      if (iframeRef.current) {
        try {
          // Load the Dead Internet 3D exploration
          iframeRef.current.src = '/dead-internet/index.html';
          setIsLoading(false);
        } catch (err) {
          setError('Failed to load Dead Internet 3D exploration');
          console.error('Dead Internet initialization error:', err);
        }
      }
    };

    // Small delay to ensure proper initialization
    const timer = setTimeout(initializeDeadInternet, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleIframeLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleIframeError = () => {
    setError('Failed to load 3D Internet exploration');
    setIsLoading(false);
  };

  const openInNewTab = () => {
    if (iframeRef.current?.src) {
      window.open(iframeRef.current.src, '_blank');
    }
  };

  if (isMinimized) {
    return null;
  }

  return (
    <div 
      className={`bg-gray-100 border-2 border-gray-400 shadow-lg ${
        isMaximized ? 'fixed inset-0 z-50' : 'w-full h-full'
      }`}
      style={{
        background: 'linear-gradient(145deg, #c0c0c0, #d3d3d3)',
        borderStyle: 'outset',
        borderWidth: '3px'
      }}
    >
      {/* Window Title Bar */}
      <div 
        className="flex items-center justify-between px-2 py-1 cursor-move select-none"
        style={{
          background: 'linear-gradient(90deg, #000080, #4169e1)',
          color: 'white',
          fontSize: '12px',
          fontFamily: 'MS Sans Serif, sans-serif'
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gradient-to-br from-red-500 to-red-700 rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold">IE</span>
          </div>
          <span className="font-semibold">Dead Internet 3D Exploration</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={onMinimize}
            className="w-5 h-5 bg-gray-300 hover:bg-gray-400 border border-gray-500 flex items-center justify-center text-xs font-bold"
            style={{ 
              background: 'linear-gradient(145deg, #f0f0f0, #c0c0c0)',
              borderStyle: 'outset',
              borderWidth: '1px'
            }}
            title="Minimize"
          >
            <Minimize2 className="w-3 h-3" />
          </button>
          
          <button
            onClick={onMaximize}
            className="w-5 h-5 bg-gray-300 hover:bg-gray-400 border border-gray-500 flex items-center justify-center text-xs font-bold"
            style={{ 
              background: 'linear-gradient(145deg, #f0f0f0, #c0c0c0)',
              borderStyle: 'outset',
              borderWidth: '1px'
            }}
            title={isMaximized ? "Restore" : "Maximize"}
          >
            <Maximize2 className="w-3 h-3" />
          </button>
          
          <button
            onClick={onClose}
            className="w-5 h-5 bg-red-500 hover:bg-red-600 border border-red-700 flex items-center justify-center text-white text-xs font-bold"
            title="Close"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Menu Bar */}
      <div 
        className="flex items-center gap-4 px-2 py-1 border-b border-gray-400 text-xs"
        style={{
          background: 'linear-gradient(90deg, #c0c0c0, #f0f0f0)',
          fontSize: '11px',
          fontFamily: 'MS Sans Serif, sans-serif'
        }}
      >
        <span className="hover:bg-blue-600 hover:text-white px-1 cursor-pointer">File</span>
        <span className="hover:bg-blue-600 hover:text-white px-1 cursor-pointer">Edit</span>
        <span className="hover:bg-blue-600 hover:text-white px-1 cursor-pointer">View</span>
        <span className="hover:bg-blue-600 hover:text-white px-1 cursor-pointer">Favorites</span>
        <span className="hover:bg-blue-600 hover:text-white px-1 cursor-pointer">Tools</span>
        <span className="hover:bg-blue-600 hover:text-white px-1 cursor-pointer">Help</span>
        
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={openInNewTab}
            className="flex items-center gap-1 px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded"
            title="Open in new window"
          >
            <ExternalLink className="w-3 h-3" />
            New Window
          </button>
        </div>
      </div>

      {/* Address Bar */}
      <div 
        className="flex items-center gap-2 px-3 py-2 border-b border-gray-400 bg-white"
        style={{ fontSize: '11px' }}
      >
        <span className="text-gray-600 font-medium">Address:</span>
        <div className="flex-1 bg-white border border-gray-400 px-2 py-1 text-xs">
          <span className="text-blue-600">dead-internet://exploration.3d</span>
        </div>
        <button className="px-2 py-1 bg-gray-200 hover:bg-gray-300 border border-gray-400 text-xs">
          Go
        </button>
      </div>

      {/* Content Area */}
      <div className="relative flex-1 bg-black" style={{ height: isMaximized ? 'calc(100vh - 100px)' : '500px' }}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black text-white">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
              <p className="text-sm">Loading Dead Internet 3D Exploration...</p>
              <p className="text-xs text-gray-400 mt-2">Initializing cyber environment</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black text-red-400">
            <div className="text-center">
              <p className="text-sm mb-2">⚠️ Failed to load 3D Internet</p>
              <p className="text-xs text-gray-400">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs rounded"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        <iframe
          ref={iframeRef}
          className="w-full h-full border-0"
          style={{ display: isLoading || error ? 'none' : 'block' }}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          title="Dead Internet 3D Exploration"
          allowFullScreen
          allow="fullscreen; xr-spatial-tracking"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />

        {/* Status Bar */}
        <div 
          className="absolute bottom-0 left-0 right-0 px-2 py-1 border-t border-gray-400 text-xs text-white"
          style={{
            background: 'linear-gradient(90deg, #c0c0c0, #f0f0f0)',
            color: 'black',
            fontSize: '10px'
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span>🔴 Cyber Zone Active</span>
              <span>📡 Signal: Strong</span>
              <span>🕳️ Dead Internet Nodes: 47</span>
            </div>
            <div className="flex items-center gap-4">
              <span>📊 3D Rendering: {isLoading ? 'Loading...' : 'Active'}</span>
              <span>🎮 Controls: Click to explore</span>
            </div>
          </div>
        </div>
      </div>

      {/* Information Panel */}
      <div 
        className="px-3 py-2 border-t border-gray-400 text-xs"
        style={{
          background: 'linear-gradient(90deg, #f0f0f0, #c0c0c0)',
          fontSize: '10px'
        }}
      >
        <div className="text-gray-700">
          <strong>Dead Internet 3D Exploration</strong> - Navigate through the abandoned digital landscape of the cyber realm. 
          Experience the remnants of a once-thriving internet, now consumed by digital decay and forgotten memories.
          Use WASD to move, mouse to look around, and press T to access terminals.
        </div>
      </div>
    </div>
  );
};

export default DeadInternet3D;