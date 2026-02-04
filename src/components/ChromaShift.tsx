import React, { useState, useEffect, useRef } from 'react';
import { Zap, Gamepad2, Bot, Globe, Sparkles, Puzzle, HelpCircle } from 'lucide-react';

const ChromaShift: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [gameMode, setGameMode] = useState<'inline' | 'popup' | 'newtab'>('inline');
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleError = () => {
    setError('Failed to load ChromaShift. Please ensure the extension files are properly installed.');
    setIsLoading(false);
  };

  const openGameMode = (mode: 'inline' | 'popup' | 'newtab') => {
    setGameMode(mode);
    if (mode === 'popup') {
      // In a real extension, this would open the extension popup
      alert('Popup mode: ChromaShift extension popup would open here');
    } else if (mode === 'newtab') {
      // In a real extension, this would open a new tab
      alert('New tab mode: ChromaShift would open in a new tab here');
    }
  };

  return (
    <div className="w-full h-full bg-gray-100 flex flex-row relative">
      {/* Sidebar */}
      <div className="w-80 bg-gray-100 border-r border-gray-400 p-4 overflow-y-auto">
        <h3 className="font-bold text-lg mb-4 text-purple-700">🎮 Game Modes</h3>
        
        <div className="space-y-3 mb-6">
          <button
            onClick={() => openGameMode('inline')}
            className="w-full p-3 bg-blue-100 hover:bg-blue-200 border border-blue-400 rounded text-left"
          >
            <div className="flex items-center space-x-2">
              <Gamepad2 className="w-4 h-4 text-blue-600" />
              <span className="font-semibold">Inline Game</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">Play directly in this window</div>
          </button>
          
          <button
            onClick={() => openGameMode('popup')}
            className="w-full p-3 bg-purple-100 hover:bg-purple-200 border border-purple-400 rounded text-left"
          >
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-purple-600" />
              <span className="font-semibold">Extension Popup</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">Open in extension popup</div>
          </button>
          
          <button
            onClick={() => openGameMode('newtab')}
            className="w-full p-3 bg-pink-100 hover:bg-pink-200 border border-pink-400 rounded text-left"
          >
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-pink-600" />
              <span className="font-semibold">New Tab</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">Open in new browser tab</div>
          </button>
        </div>

        <h3 className="font-bold text-lg mb-4 text-purple-700">🤖 Features</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center space-x-2">
            <Bot className="w-4 h-4 text-cyan-500" />
            <span>AI Companion System</span>
          </div>
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span>Procedural Quest Generation</span>
          </div>
          <div className="flex items-center space-x-2">
            <Globe className="w-4 h-4 text-green-500" />
            <span>3D Reality Environments</span>
          </div>
          <div className="flex items-center space-x-2">
            <Gamepad2 className="w-4 h-4 text-blue-500" />
            <span>Multiplayer Collaboration</span>
          </div>
        </div>

        <div className="mt-6 p-3 bg-yellow-50 border border-yellow-300 rounded">
          <div className="text-sm">
            <div className="font-bold text-yellow-800 mb-1">⚠️ Extension Required</div>
            <div className="text-xs text-yellow-700">
              For full functionality, install the ChromaShift Chrome Extension.
              This demo provides a preview of the reality hacking experience.
            </div>
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 bg-black relative">
        {isLoading && (
          <div className="absolute inset-0 bg-black flex items-center justify-center z-10">
            <div className="text-center">
              <div className="animate-spin w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <div className="text-purple-400 text-lg font-mono">Initializing Reality Matrix...</div>
              <div className="text-gray-400 text-sm mt-2">Loading ChromaShift Complete</div>
            </div>
          </div>
        )}

        {error ? (
          <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            <div className="text-center text-red-400">
              <div className="text-6xl mb-4">⚠️</div>
              <div className="text-xl font-bold mb-2">Reality Breach Detected</div>
              <div className="text-sm">{error}</div>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
              >
                Reboot Reality
              </button>
            </div>
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            src="/chromashift/game/chromashift-complete.html"
            className="w-full h-full border-0"
            onLoad={handleLoad}
            onError={handleError}
            title="ChromaShift Game"
            allow="fullscreen; webgl; audio"
          />
        )}

        {/* Reality Status Overlay */}
        <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-green-400 p-3 rounded font-mono text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span>Reality: STABLE</span>
          </div>
          <div className="text-xs text-gray-400 mt-1">
            Mode: {gameMode.charAt(0).toUpperCase() + gameMode.slice(1)}
          </div>
        </div>
      </div>

      {/* AI Features Sidebar */}
      <div className="w-16 bg-gray-900 border-l border-gray-700 p-2 flex flex-col items-center space-y-2">
        <button
          onClick={() => setShowAssetGenerator(!showAssetGenerator)}
          className={`p-2 rounded transition-colors ${
            showAssetGenerator
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
          title="AI Asset Generator"
        >
          <Sparkles className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowStoryEnhancer(!showStoryEnhancer)}
          className={`p-2 rounded transition-colors ${
            showStoryEnhancer
              ? 'bg-purple-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
          title="AI Reality Designer"
        >
          <Puzzle className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowAIAssistant(!showAIAssistant)}
          className={`p-2 rounded transition-colors ${
            showAIAssistant
              ? 'bg-green-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
          title="AI Assistant"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* AI Components */}
      {showAssetGenerator && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-gray-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4 border border-green-500">
            <h3 className="text-lg font-bold mb-4 flex items-center text-green-400">
              <Sparkles className="w-5 h-5 mr-2" />
              AI Asset Generator
            </h3>
            <p className="text-gray-300 mb-4">Generate ChromaShift reality-bending assets, quantum environments, procedural textures, and reality-altering visual effects.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowAssetGenerator(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Generate Assets
              </button>
              <button
                onClick={() => setShowAssetGenerator(false)}
                className="px-4 py-2 bg-gray-600 text-gray-300 rounded hover:bg-gray-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showStoryEnhancer && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-gray-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4 border border-green-500">
            <h3 className="text-lg font-bold mb-4 flex items-center text-green-400">
              <Puzzle className="w-5 h-5 mr-2" />
              AI Reality Designer
            </h3>
            <p className="text-gray-300 mb-4">Design custom reality dimensions, generate procedural quests, create quantum puzzles, and enhance ChromaShift gameplay scenarios.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                Design Reality
              </button>
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-gray-600 text-gray-300 rounded hover:bg-gray-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showAIAssistant && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-gray-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4 border border-green-500">
            <h3 className="text-lg font-bold mb-4 flex items-center text-green-400">
              <HelpCircle className="w-5 h-5 mr-2" />
              AI Reality Assistant
            </h3>
            <p className="text-gray-300 mb-4">Get assistance with ChromaShift mechanics, reality hacking techniques, quest strategies, and quantum puzzle solutions.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowAIAssistant(false)}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Ask Assistant
              </button>
              <button
                onClick={() => setShowAIAssistant(false)}
                className="px-4 py-2 bg-gray-600 text-gray-300 rounded hover:bg-gray-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChromaShift;