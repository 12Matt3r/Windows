import React, { useState } from 'react';
import { retroWebsites, getIconComponent, type Website } from '../data/websites';
import { X, Globe, Wifi, WifiOff } from 'lucide-react';

interface InternetDesktopProps {
  onClose: () => void;
}

export default function InternetDesktop({ onClose }: InternetDesktopProps) {
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'offline'>('connecting');

  // Simulate connection process
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setConnectionStatus('connected');
      setIsConnecting(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleIconDoubleClick = (website: Website) => {
    window.open(website.url, '_blank', 'noopener,noreferrer');
  };

  const handleIconClick = (website: Website) => {
    setSelectedIcon(selectedIcon === website.url ? null : website.url);
  };

  const handleRefresh = () => {
    setConnectionStatus('offline');
    setTimeout(() => {
      setConnectionStatus('connecting');
      setTimeout(() => {
        setConnectionStatus('connected');
      }, 2000);
    }, 1000);
  };

  if (isConnecting) {
    return (
      <div className="fixed inset-0 bg-gradient-to-b from-#001850 to-#003366 z-50 flex items-center justify-center">
        <div className="bg-gray-200 border-2 border-gray-400 shadow-lg p-8 max-w-md w-full mx-4">
          <div className="flex items-center space-x-3 mb-6">
            <Globe className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">Windows 97 - Dial-Up Networking</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              {connectionStatus === 'connecting' ? (
                <Wifi className="w-5 h-5 text-yellow-600 animate-pulse" />
              ) : connectionStatus === 'connected' ? (
                <Wifi className="w-5 h-5 text-green-600" />
              ) : (
                <WifiOff className="w-5 h-5 text-red-600" />
              )}
              <span className="text-sm">
                {connectionStatus === 'connecting' && 'Connecting to Internet...'}
                {connectionStatus === 'connected' && 'Connected to Internet'}
                {connectionStatus === 'offline' && 'Connection failed'}
              </span>
            </div>

            {connectionStatus === 'connecting' && (
              <div className="space-y-2">
                <div className="text-sm text-gray-600">Status: Initializing modem...</div>
                <div className="text-sm text-gray-600">Status: Dialing 1-800-555-0199...</div>
                <div className="w-full bg-gray-300 h-2 rounded">
                  <div className="bg-blue-500 h-2 rounded animate-pulse" style={{width: '60%'}}></div>
                </div>
              </div>
            )}

            {connectionStatus === 'connected' && (
              <div className="space-y-3">
                <div className="text-sm text-green-600 font-semibold">✓ Connection established successfully!</div>
                <div className="text-sm text-gray-600">Your connection speed: 56.6 Kbps</div>
                <div className="text-sm text-gray-600">Click "OK" to continue to Internet Explorer.</div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button 
                    onClick={() => setIsConnecting(false)}
                    className="px-4 py-2 bg-gray-200 border border-gray-400 hover:bg-gray-100 text-sm"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => setIsConnecting(false)}
                    className="px-4 py-2 bg-blue-500 border border-blue-700 text-white hover:bg-blue-600 text-sm"
                  >
                    OK
                  </button>
                </div>
              </div>
            )}

            {connectionStatus === 'offline' && (
              <div className="space-y-3">
                <div className="text-sm text-red-600 font-semibold">Connection Error</div>
                <div className="text-sm text-gray-600">Unable to establish a connection. Please try again.</div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button 
                    onClick={handleRefresh}
                    className="px-4 py-2 bg-gray-200 border border-gray-400 hover:bg-gray-100 text-sm"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleRefresh}
                    className="px-4 py-2 bg-blue-500 border border-blue-700 text-white hover:bg-blue-600 text-sm"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 bg-gradient-to-b from-#2E6B2E to-#1F4F1F z-50 cursor-default"
      style={{
        backgroundImage: `
          radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
          radial-gradient(circle at 40% 80%, rgba(120, 219, 255, 0.3) 0%, transparent 50%)
        `
      }}
    >
      {/* Windows 97 Title Bar */}
      <div className="h-8 bg-gradient-to-r from-blue-800 to-blue-600 flex items-center justify-between px-2 text-white text-sm border-b-2 border-blue-900">
        <div className="flex items-center space-x-2">
          <Globe className="w-4 h-4" />
          <span className="font-semibold">Internet Explorer - The World Wide Web</span>
        </div>
        <div className="flex space-x-1">
          <button 
            onClick={onClose}
            className="w-5 h-5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold flex items-center justify-center"
          >
            ×
          </button>
        </div>
      </div>

      {/* Connection Status Bar */}
      <div className="h-6 bg-gray-200 border-b border-gray-400 flex items-center px-2 text-xs text-gray-700">
        <div className="flex items-center space-x-2">
          <Wifi className="w-3 h-3 text-green-600" />
          <span>Connected: 56.6 Kbps | {retroWebsites.length} websites available</span>
          <button 
            onClick={handleRefresh}
            className="ml-auto px-2 py-0.5 bg-gray-300 border border-gray-400 hover:bg-gray-200 text-xs"
          >
            Disconnect
          </button>
        </div>
      </div>

      {/* Website Icons Grid */}
      <div className="flex-1 p-4 overflow-auto">
        <div className="grid grid-cols-8 gap-6 p-4">
          {retroWebsites.map((website, index) => (
            <div
              key={website.url}
              className={`flex flex-col items-center cursor-pointer p-2 rounded hover:bg-white/20 ${
                selectedIcon === website.url ? 'bg-white/30 ring-2 ring-white' : ''
              }`}
              onClick={() => handleIconClick(website)}
              onDoubleClick={() => handleIconDoubleClick(website)}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 border-2 border-white shadow-lg rounded-lg flex items-center justify-center text-2xl mb-2">
                {getIconComponent(website.icon)}
              </div>
              <div className="text-white text-xs text-center font-medium leading-tight break-words max-w-[80px]">
                {website.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-6 bg-gray-200 border-t border-gray-400 flex items-center px-2 text-xs text-gray-700">
        <span>Ready</span>
        <div className="ml-auto flex items-center space-x-4">
          <span>{retroWebsites.length} items</span>
          <span>Connected at 56.6 Kbps</span>
        </div>
      </div>

      {/* Instructions Modal for Double-click */}
      {selectedIcon && (
        <div className="absolute top-12 left-12 bg-white border-2 border-gray-400 shadow-lg p-3 text-sm max-w-xs">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 border border-white flex items-center justify-center text-sm">
              {getIconComponent(retroWebsites.find(w => w.url === selectedIcon)?.icon || '')}
            </div>
            <div>
              <div className="font-semibold text-sm">{retroWebsites.find(w => w.url === selectedIcon)?.name}</div>
              <div className="text-xs text-gray-600">{selectedIcon}</div>
            </div>
          </div>
          <div className="text-xs text-gray-700 mb-2">
            Double-click to visit this website in a new window.
          </div>
          <div className="flex justify-end space-x-2">
            <button 
              onClick={() => setSelectedIcon(null)}
              className="px-3 py-1 bg-gray-200 border border-gray-400 hover:bg-gray-100 text-xs"
            >
              Close
            </button>
            <button 
              onClick={() => {
                if (selectedIcon) {
                  const website = retroWebsites.find(w => w.url === selectedIcon);
                  if (website) handleIconDoubleClick(website);
                }
              }}
              className="px-3 py-1 bg-blue-500 border border-blue-700 text-white hover:bg-blue-600 text-xs"
            >
              Open
            </button>
          </div>
        </div>
      )}
    </div>
  );
}