import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';

const VJMixerPro: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const features = [
    {
      title: "Video Layers",
      description: "6 simultaneous video layers with individual opacity controls",
      icon: "🎬"
    },
    {
      title: "MIDI Controller Support", 
      description: "Professional MIDI device integration for live performance",
      icon: "🎛️"
    },
    {
      title: "Pattern Recording",
      description: "Record and playback complex VJ patterns and sequences",
      icon: "⏺️"
    },
    {
      title: "Real-time Effects",
      description: "WebGL-based video effects with crossfaders and transitions",
      icon: "✨"
    },
    {
      title: "Performance Monitoring",
      description: "Real-time FPS, memory usage, and performance analytics",
      icon: "📊"
    },
    {
      title: "Beat Detection",
      description: "Automatic tempo synchronization and BPM controls",
      icon: "🎵"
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
    <div className="flex flex-row h-full relative">
      {/* Sidebar - Game Features */}
      <div className="w-80 bg-gray-100 border-r border-gray-300 p-4 overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">VJ Mixer Pro</h2>
            <p className="text-sm text-gray-600">Live Performance Video Mixing Tool</p>
          </div>

          {/* Loading Status */}
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLoaded ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
              <span className="text-sm font-medium text-blue-800">
                {loadingError ? 'Failed to Load' : isLoaded ? 'Ready for Performance' : 'Loading VJ Engine...'}
              </span>
            </div>
            {loadingError && (
              <p className="text-xs text-red-600 mt-1">Unable to load VJ Mixer. Please refresh the application.</p>
            )}
          </div>

          {/* Key Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Performance Features</h3>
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

          {/* Control Modes */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Control Modes</h3>
            <div className="grid grid-cols-2 gap-2">
              <button className="bg-blue-100 hover:bg-blue-200 border border-blue-300 rounded px-3 py-2 text-xs font-medium text-blue-800 transition-colors">
                Keyboard Shortcuts
              </button>
              <button className="bg-purple-100 hover:bg-purple-200 border border-purple-300 rounded px-3 py-2 text-xs font-medium text-purple-800 transition-colors">
                MIDI Assignment
              </button>
              <button className="bg-green-100 hover:bg-green-200 border border-green-300 rounded px-3 py-2 text-xs font-medium text-green-800 transition-colors">
                Output Window
              </button>
              <button className="bg-red-100 hover:bg-red-200 border border-red-300 rounded px-3 py-2 text-xs font-medium text-red-800 transition-colors">
                Emergency Reset
              </button>
            </div>
          </div>

          {/* Performance Tips */}
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
            <h4 className="font-medium text-yellow-800 text-sm mb-2">💡 Performance Tips</h4>
            <ul className="text-xs text-yellow-700 space-y-1">
              <li>• Use layers 1-6 for different video sources</li>
              <li>• Connect MIDI controllers for tactile control</li>
              <li>• Record patterns during rehearsals</li>
              <li>• Monitor performance metrics in real-time</li>
              <li>• Use beat detection for automatic sync</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content - VJ Mixer Interface */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-200 border-b border-gray-300 p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">VJ Mixer Pro - Live Performance</span>
            </div>
            <div className="text-xs text-gray-600">
              {isLoaded ? 'Ready' : 'Loading...'}
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          {!isLoaded && !loadingError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-medium">Initializing VJ Engine...</p>
                <p className="text-sm text-gray-300 mt-2">Loading video layers and effects...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src="/vj-mixer-pro/index.html"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="VJ Mixer Pro"
            allow="midi; fullscreen"
            sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
          />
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
          title="AI Visual Generator"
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
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Sparkles className="w-5 h-5 mr-2" />
              AI Visual Asset Generator
            </h3>
            <p className="text-gray-600 mb-4">Generate AI-enhanced VJ visuals, video loops, effect templates, and custom video content for live performances.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowAssetGenerator(false)}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Generate Assets
              </button>
              <button
                onClick={() => setShowAssetGenerator(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showStoryEnhancer && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Puzzle className="w-5 h-5 mr-2" />
              AI Visual Generator
            </h3>
            <p className="text-gray-600 mb-4">Create dynamic visual patterns, beat-synced animations, generative art, and automated VJ sequences with AI.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
              >
                Generate Visuals
              </button>
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showAIAssistant && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <HelpCircle className="w-5 h-5 mr-2" />
              AI VJ Assistant
            </h3>
            <p className="text-gray-600 mb-4">Get assistance with VJ techniques, performance optimization, effect combinations, and live performance strategies.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowAIAssistant(false)}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Ask Assistant
              </button>
              <button
                onClick={() => setShowAIAssistant(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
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

export default VJMixerPro;