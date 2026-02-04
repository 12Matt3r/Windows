import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';

const SaucelabVJ: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const features = [
    {
      title: "Modular Architecture",
      description: "Performance Monitor, Storage Manager, and Video Engine components",
      icon: "🏗️"
    },
    {
      title: "Layer Management",
      description: "Advanced layer management with real-time control systems",
      icon: "📱"
    },
    {
      title: "Sequencer System",
      description: "Professional sequencer for pattern recording and playback",
      icon: "🎵"
    },
    {
      title: "Shader Manager",
      description: "Real-time shader effects and visual processing",
      icon: "✨"
    },
    {
      title: "Audio Engine",
      description: "Audio-reactive mode with advanced audio processing",
      icon: "🎧"
    },
    {
      title: "MIDI Integration",
      description: "Professional MIDI controller support for live performance",
      icon: "🎹"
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
      {/* Sidebar - Application Features */}
      <div className="w-80 bg-gray-100 border-r border-gray-300 p-4 overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Saucelab VJ</h2>
            <p className="text-sm text-gray-600">Professional Video Mixing Platform</p>
          </div>

          {/* Loading Status */}
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLoaded ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
              <span className="text-sm font-medium text-blue-800">
                {loadingError ? 'Failed to Load' : isLoaded ? 'Ready for Performance' : 'Loading Saucelab VJ...'}
              </span>
            </div>
            {loadingError && (
              <p className="text-xs text-red-600 mt-1">Unable to load VJ application. Please refresh.</p>
            )}
          </div>

          {/* Core Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Core Features</h3>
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

          {/* Control Systems */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Control Systems</h3>
            <div className="grid grid-cols-2 gap-2">
              <button className="bg-blue-100 hover:bg-blue-200 border border-blue-300 rounded px-3 py-2 text-xs font-medium text-blue-800 transition-colors">
                Performance Monitor
              </button>
              <button className="bg-purple-100 hover:bg-purple-200 border border-purple-300 rounded px-3 py-2 text-xs font-medium text-purple-800 transition-colors">
                Storage Manager
              </button>
              <button className="bg-green-100 hover:bg-green-200 border border-green-300 rounded px-3 py-2 text-xs font-medium text-green-800 transition-colors">
                Shader Manager
              </button>
              <button className="bg-red-100 hover:bg-red-200 border border-red-300 rounded px-3 py-2 text-xs font-medium text-red-800 transition-colors">
                Audio Engine
              </button>
            </div>
          </div>

          {/* Performance Tips */}
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
            <h4 className="font-medium text-yellow-800 text-sm mb-2">💡 Pro Tips</h4>
            <ul className="text-xs text-yellow-700 space-y-1">
              <li>• Enable audio-reactive mode for sound visualization</li>
              <li>• Use sequencer for complex pattern recording</li>
              <li>• Monitor performance metrics in real-time</li>
              <li>• Connect MIDI controllers for tactile control</li>
              <li>• Experiment with shader effects for unique visuals</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content - Saucelab VJ Interface */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-200 border-b border-gray-300 p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">Saucelab VJ - Professional Mixing</span>
            </div>
            <div className="text-xs text-gray-600">
              {isLoaded ? 'Performance Ready' : 'Initializing...'}
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          {!isLoaded && !loadingError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-medium">Starting Saucelab VJ...</p>
                <p className="text-sm text-gray-300 mt-2">Initializing performance systems...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src="/saucelab-vj/index.html"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="Saucelab VJ"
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
          title="AI Sequence Generator"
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
              AI Asset Generator
            </h3>
            <p className="text-gray-600 mb-4">Generate professional VJ assets, audio-reactive shaders, sequencer patterns, and custom visual content for Saucelab VJ.</p>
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
              AI Sequence Generator
            </h3>
            <p className="text-gray-600 mb-4">Create AI-generated sequencer patterns, automated mixing sequences, audio-reactive modes, and performance workflows.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
              >
                Generate Sequence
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
            <p className="text-gray-600 mb-4">Get professional guidance on Saucelab VJ techniques, sequencer setup, performance optimization, and mixing strategies.</p>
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

export default SaucelabVJ;