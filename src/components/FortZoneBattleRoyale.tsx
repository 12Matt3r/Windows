import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';
import { AIGameAssetGenerator } from './AIGameAssetGenerator';
import { AITextAdventureEnhancer } from './AITextAdventureEnhancer';
import { UniversalAIAssistant } from './UniversalAIAssistant';

const FortZoneBattleRoyale: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const features = [
    {
      title: "Office Environment",
      description: "First-person shooter in a detailed office battleground",
      icon: "🏢"
    },
    {
      title: "Three.js Graphics",
      description: "High-quality 3D graphics with realistic lighting and effects",
      icon: "🎨"
    },
    {
      title: "Pointer Lock Controls",
      description: "Professional FPS controls with mouse look and movement",
      icon: "🎯"
    },
    {
      title: "Multiplayer Support",
      description: "WebsimSocket integration for real-time multiplayer battles",
      icon: "👥"
    },
    {
      title: "WebAssembly Ready",
      description: "Optimized for modern browsers with ES modules",
      icon: "⚡"
    },
    {
      title: "Audio System",
      description: "Immersive 3D audio with environmental sound effects",
      icon: "🔊"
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
            <h2 className="text-xl font-bold text-gray-800 mb-2">Office Battle Royale</h2>
            <p className="text-sm text-gray-600">First-Person Shooter in the Workplace</p>
          </div>

          {/* Loading Status */}
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLoaded ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
              <span className="text-sm font-medium text-red-800">
                {loadingError ? 'Failed to Load' : isLoaded ? 'Battle Ready - Office Secured' : 'Loading Battle Arena...'}
              </span>
            </div>
            {loadingError && (
              <p className="text-xs text-red-600 mt-1">Unable to load battle royale. Please refresh.</p>
            )}
          </div>

          {/* Game Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Battle Features</h3>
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

          {/* Battle Stats */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Battle Status</h3>
            <div className="space-y-2">
              <div className="bg-green-50 border border-green-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-green-800">Players Online</span>
                  <span className="text-xs text-green-600">1</span>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-blue-800">Game Mode</span>
                  <span className="text-xs text-blue-600">Battle Royale</span>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-purple-800">Map</span>
                  <span className="text-xs text-purple-600">Office Complex</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Battle Assistant */}
          <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-300 rounded p-3">
            <h4 className="font-medium text-red-800 text-sm mb-3 flex items-center gap-2">
              <Sparkles size={16} />
              AI Combat Intelligence
            </h4>
            
            {/* AI Toggle Buttons */}
            <div className="space-y-2 mb-3">
              <button
                onClick={() => setShowAssetGenerator(!showAssetGenerator)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAssetGenerator 
                    ? 'bg-red-600 text-white border-red-500' 
                    : 'bg-white text-red-700 border-red-300 hover:bg-red-50'
                }`}
              >
                <Puzzle size={14} />
                Asset Generator
              </button>

              <button
                onClick={() => setShowStoryEnhancer(!showStoryEnhancer)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showStoryEnhancer 
                    ? 'bg-red-600 text-white border-red-500' 
                    : 'bg-white text-red-700 border-red-300 hover:bg-red-50'
                }`}
              >
                <Sparkles size={14} />
                Combat Lore
              </button>

              <button
                onClick={() => setShowAIAssistant(!showAIAssistant)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAIAssistant 
                    ? 'bg-red-600 text-white border-red-500' 
                    : 'bg-white text-red-700 border-red-300 hover:bg-red-50'
                }`}
              >
                <HelpCircle size={14} />
                Battle AI
              </button>
            </div>
          </div>

          {/* AI Content Area */}
          {showAssetGenerator && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <AIGameAssetGenerator context="office_battle_royale" />
            </div>
          )}
          {showStoryEnhancer && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <AITextAdventureEnhancer context="office_workplace_combat" />
            </div>
          )}
          {showAIAssistant && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <UniversalAIAssistant context="FortZone Battle Royale" />
            </div>
          )}

          {/* Battle Tips */}
          <div className="bg-orange-50 border border-orange-200 rounded p-3">
            <h4 className="font-medium text-orange-800 text-sm mb-2">⚔️ Battle Tactics</h4>
            <ul className="text-xs text-orange-700 space-y-1">
              <li>• Use pointer lock for precise aiming</li>
              <li>• Navigate through office corridors strategically</li>
              <li>• Listen for enemy footsteps and sounds</li>
              <li>• Use environmental cover and obstacles</li>
              <li>• Connect with other players for team battles</li>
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
              <span className="text-sm font-medium text-gray-700">Office Battle Royale - FPS Combat</span>
            </div>
            <div className="text-xs text-gray-600">
              {isLoaded ? 'Office Map' : 'Loading Battle Arena...'}
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          {!isLoaded && !loadingError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-medium">Entering Office Battleground...</p>
                <p className="text-sm text-gray-300 mt-2">Initializing combat systems...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src="/fortzone-battle-royale/index.html"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="Office Battle Royale"
            allow="fullscreen; webgl; audio; pointer-lock"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      </div>
    </div>
  );
};

export default FortZoneBattleRoyale;