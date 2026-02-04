import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Ghost, Users, AlertTriangle, Volume2, VolumeX, Sparkles, Puzzle, HelpCircle } from 'lucide-react';

const DiscordFrightNight: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [challengeMode, setChallengeMode] = useState(false);
  const [fearLevel, setFearLevel] = useState(10);
  const [sanityLevel, setSanityLevel] = useState(100);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const handleLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleError = () => {
    setError('Failed to load Discord Fright Night. The haunted server might be offline.');
    setIsLoading(false);
  };

  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
    // In the actual game, this would control audio
  };

  const triggerChallenge = () => {
    setChallengeMode(!challengeMode);
    // In the actual game, this would trigger horror challenges
  };

  const getFearLevelColor = () => {
    if (fearLevel < 30) return 'text-green-400';
    if (fearLevel < 70) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSanityLevelColor = () => {
    if (sanityLevel > 70) return 'text-blue-400';
    if (sanityLevel > 30) return 'text-purple-400';
    return 'text-red-400';
  };

  return (
    <div className="w-full h-full bg-gray-100 flex flex-row relative">
      {/* Sidebar */}
      <div className="w-80 bg-gray-100 border-r border-gray-400 p-4 overflow-y-auto">
        <h3 className="font-bold text-lg mb-4 text-purple-700">👻 Haunted Discord Server</h3>
        
        <div className="space-y-3 mb-6">
          <button
            onClick={triggerChallenge}
            className="w-full p-3 bg-red-100 hover:bg-red-200 border border-red-400 rounded text-left"
          >
            <div className="flex items-center space-x-2">
              <Ghost className="w-4 h-4 text-red-600" />
              <span className="font-semibold">Horror Challenge</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">Face a random horror challenge</div>
          </button>
          
          <button
            onClick={toggleSound}
            className="w-full p-3 bg-blue-100 hover:bg-blue-200 border border-blue-400 rounded text-left"
          >
            <div className="flex items-center space-x-2">
              {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4 text-blue-600" />}
              <span className="font-semibold">Sound Effects</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">
              {soundEnabled ? 'Disable atmospheric audio' : 'Enable atmospheric audio'}
            </div>
          </button>
        </div>

        <h3 className="font-bold text-lg mb-4 text-purple-700">📊 Horror Stats</h3>
        <div className="space-y-4 mb-6">
          <div className="bg-gray-200 p-3 rounded border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold">Fear Level</span>
              <span className={`text-sm font-bold ${getFearLevelColor()}`}>{fearLevel}/100</span>
            </div>
            <div className="w-full bg-gray-300 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${
                  fearLevel < 30 ? 'bg-green-500' : fearLevel < 70 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${fearLevel}%` }}
              ></div>
            </div>
          </div>
          
          <div className="bg-gray-200 p-3 rounded border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold">Sanity Level</span>
              <span className={`text-sm font-bold ${getSanityLevelColor()}`}>{sanityLevel}/100</span>
            </div>
            <div className="w-full bg-gray-300 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${
                  sanityLevel > 70 ? 'bg-blue-500' : sanityLevel > 30 ? 'bg-purple-500' : 'bg-red-500'
                }`}
                style={{ width: `${sanityLevel}%` }}
              ></div>
            </div>
          </div>
        </div>

        <h3 className="font-bold text-lg mb-4 text-purple-700">🎮 Game Features</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-4 h-4 text-green-500" />
            <span>Discord Interface Simulation</span>
          </div>
          <div className="flex items-center space-x-2">
            <Ghost className="w-4 h-4 text-purple-500" />
            <span>Horror Challenges</span>
          </div>
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-blue-500" />
            <span>Multiplayer Support</span>
          </div>
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span>Atmospheric Effects</span>
          </div>
        </div>

        <div className="mt-6 p-3 bg-red-50 border border-red-300 rounded">
          <div className="text-sm">
            <div className="font-bold text-red-800 mb-1">⚠️ Horror Content</div>
            <div className="text-xs text-red-700">
              This game contains jump scares, horror elements, and atmospheric fear effects. 
              Not recommended for children or those sensitive to horror content.
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-gray-50 border border-gray-300 rounded">
          <div className="text-sm">
            <div className="font-bold text-gray-800 mb-1">📱 Multiplayer Ready</div>
            <div className="text-xs text-gray-700">
              Real-time multiplayer with other players experiencing the same haunted Discord server.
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
              <div className="text-purple-400 text-lg font-mono">Connecting to Haunted Discord...</div>
              <div className="text-gray-400 text-sm mt-2">Loading Fright Night Server</div>
              <div className="text-red-400 text-xs mt-4 animate-pulse">🎃 Server Status: Haunting... 👻</div>
            </div>
          </div>
        )}

        {error ? (
          <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            <div className="text-center text-red-400">
              <div className="text-6xl mb-4">💀</div>
              <div className="text-xl font-bold mb-2">Server Connection Lost</div>
              <div className="text-sm">{error}</div>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
              >
                Reconnect to Server
              </button>
            </div>
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            src="/discord-fright-night/index.html"
            className="w-full h-full border-0"
            onLoad={handleLoad}
            onError={handleError}
            title="Discord Fright Night"
            allow="fullscreen; microphone; camera; audio"
          />
        )}

        {/* Haunted Status Overlay */}
        <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-purple-400 p-3 rounded font-mono text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
            <span>Server: HAUNTED</span>
          </div>
          <div className="text-xs text-gray-400 mt-1">
            Players: Multiplayer Active
          </div>
          {soundEnabled && (
            <div className="text-xs text-gray-400 mt-1">
              Audio: Atmospheric ON
            </div>
          )}
        </div>

        {/* Challenge Mode Indicator */}
        {challengeMode && (
          <div className="absolute top-4 left-4 bg-red-600 text-white p-2 rounded font-mono text-sm">
            <div className="flex items-center space-x-2">
              <Ghost className="w-4 h-4 animate-bounce" />
              <span>CHALLENGE MODE ACTIVE</span>
            </div>
          </div>
        )}

        {/* Horror Alerts */}
        {fearLevel > 70 && (
          <div className="absolute bottom-4 left-4 bg-red-800 text-white p-3 rounded font-mono text-sm">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 animate-pulse" />
              <span>HIGH FEAR LEVEL</span>
            </div>
          </div>
        )}

        {sanityLevel < 30 && (
          <div className="absolute bottom-4 left-4 bg-purple-800 text-white p-3 rounded font-mono text-sm">
            <div className="flex items-center space-x-2">
              <Ghost className="w-4 h-4 animate-pulse" />
              <span>LOW SANITY</span>
            </div>
          </div>
        )}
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
          title="AI Horror Generator"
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
          <div className="bg-gray-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4 border border-purple-500">
            <h3 className="text-lg font-bold mb-4 flex items-center text-purple-400">
              <Sparkles className="w-5 h-5 mr-2" />
              AI Horror Asset Generator
            </h3>
            <p className="text-gray-300 mb-4">Generate custom horror scenarios, haunted Discord avatars, spooky sound effects, and atmospheric horror elements.</p>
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
          <div className="bg-gray-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4 border border-purple-500">
            <h3 className="text-lg font-bold mb-4 flex items-center text-purple-400">
              <Puzzle className="w-5 h-5 mr-2" />
              AI Horror Generator
            </h3>
            <p className="text-gray-300 mb-4">Create personalized horror experiences, random scare scenarios, atmospheric mood generators, and fear mechanics.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                Generate Horror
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
          <div className="bg-gray-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4 border border-purple-500">
            <h3 className="text-lg font-bold mb-4 flex items-center text-purple-400">
              <HelpCircle className="w-5 h-5 mr-2" />
              AI Horror Assistant
            </h3>
            <p className="text-gray-300 mb-4">Get assistance with horror game strategies, fear management tips, multiplayer coordination, and survival techniques.</p>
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

export default DiscordFrightNight;