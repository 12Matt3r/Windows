import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';
import { AIGameAssetGenerator } from './AIGameAssetGenerator';
import { AITextAdventureEnhancer } from './AITextAdventureEnhancer';
import { UniversalAIAssistant } from './UniversalAIAssistant';

const BBWithFriends: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const features = [
    {
      title: "Bikini Bottom Universe",
      description: "Explore the underwater world of SpongeBob in 3D",
      icon: "🌊"
    },
    {
      title: "Multiplayer Team Combat",
      description: "Team Alpha vs Team Beta with competitive gameplay",
      icon: "⚔️"
    },
    {
      title: "Comprehensive Managers",
      description: "Network, UI, Audio, Effects, and GameState management",
      icon: "🎮"
    },
    {
      title: "3D Graphics Engine",
      description: "Three.js powered underwater 3D environment",
      icon: "🎨"
    },
    {
      title: "Lobby System",
      description: "Create and join multiplayer lobbies with friends",
      icon: "🏠"
    },
    {
      title: "Treasure & Weapons",
      description: "Collect treasure maps and wield underwater weapons",
      icon: "💎"
    }
  ];

  const handleIframeLoad = () => {
    setIsLoaded(true);
    setLoadingError(false);
  };

  const handleIframeError = () => {
    setLoadingError(true);
    setIsLoaded(false);
  };

  return (
    <div className="flex h-full">
      {/* Sidebar - Game Features */}
      <div className="w-80 bg-gray-100 border-r border-gray-300 p-4 overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Bikini Bottom with Friends</h2>
            <p className="text-sm text-gray-600">Multiplayer Underwater Adventure</p>
          </div>

          {/* Loading Status */}
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLoaded ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
              <span className="text-sm font-medium text-blue-800">
                {loadingError ? 'Failed to Load' : isLoaded ? 'Bikini Bottom Ready' : 'Corrupting Underwater Reality...'}
              </span>
            </div>
            {loadingError && (
              <p className="text-xs text-red-600 mt-1">Unable to load underwater world. Please refresh.</p>
            )}
          </div>

          {/* Game Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Adventure Features</h3>
            <div className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="bg-white border border-gray-200 rounded p-3">
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">{feature.icon}</span>
                    <div>
                      <h4 className="font-medium text-gray-800 text-sm">{feature.title}</h4>
                      <p className="text-xs text-gray-600 mt-1">{feature.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Team Status */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Team Battle Status</h3>
            <div className="space-y-2">
              <div className="bg-red-50 border border-red-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-red-800">Team Alpha</span>
                  <span className="text-xs text-red-600">Spawn Ready</span>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-blue-800">Team Beta</span>
                  <span className="text-xs text-blue-600">Spawn Ready</span>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-green-800">Players</span>
                  <span className="text-xs text-green-600">Connecting...</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Ocean Assistant */}
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-300 rounded p-3">
            <h4 className="font-medium text-blue-800 text-sm mb-3 flex items-center gap-2">
              <Sparkles size={16} />
              AI Ocean Intelligence
            </h4>
            
            {/* AI Toggle Buttons */}
            <div className="space-y-2 mb-3">
              <button
                onClick={() => setShowAssetGenerator(!showAssetGenerator)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAssetGenerator 
                    ? 'bg-blue-600 text-white border-blue-500' 
                    : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
                }`}
              >
                <Puzzle size={14} />
                Asset Generator
              </button>

              <button
                onClick={() => setShowStoryEnhancer(!showStoryEnhancer)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showStoryEnhancer 
                    ? 'bg-blue-600 text-white border-blue-500' 
                    : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
                }`}
              >
                <Sparkles size={14} />
                Underwater Lore
              </button>

              <button
                onClick={() => setShowAIAssistant(!showAIAssistant)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAIAssistant 
                    ? 'bg-blue-600 text-white border-blue-500' 
                    : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
                }`}
              >
                <HelpCircle size={14} />
                Ocean AI
              </button>
            </div>
          </div>

          {/* AI Content Area */}
          {showAssetGenerator && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <AIGameAssetGenerator context="bikini_bottom_underwater" />
            </div>
          )}
          {showStoryEnhancer && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <AITextAdventureEnhancer context="spongebob_underwater_adventure" />
            </div>
          )}
          {showAIAssistant && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <UniversalAIAssistant context="Bikini Bottom with Friends" />
            </div>
          )}

          {/* Adventure Tips */}
          <div className="bg-cyan-50 border border-cyan-200 rounded p-3">
            <h4 className="font-medium text-cyan-800 text-sm mb-2">🐠 Underwater Tips</h4>
            <ul className="text-xs text-cyan-700 space-y-1">
              <li>• Choose your team wisely for strategic advantage</li>
              <li>• Use treasure maps to find hidden loot</li>
              <li>• Coordinate with teammates for better strategy</li>
              <li>• Master underwater movement and combat</li>
              <li>• Collect and upgrade your underwater weapons</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content - Game Interface */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-200 border-b border-gray-300 p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">Bikini Bottom Adventure - Multiplayer</span>
            </div>
            <div className="text-xs text-gray-600">
              {isLoaded ? 'Under the Sea' : 'Loading Bikini Bottom...'}
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          {!isLoaded && !loadingError && (
            <div className="absolute inset-0 flex items-center justify-center bg-blue-900">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-medium">CORRUPTING UNDERWATER REALITY...</p>
                <p className="text-sm text-blue-200 mt-2">Initializing Bikini Bottom...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src="/bbwithfriends/index.html"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="Bikini Bottom with Friends"
            allow="fullscreen; webgl; audio"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      </div>
    </div>
  );
};

export default BBWithFriends;