import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';
import { AIGameAssetGenerator } from './AIGameAssetGenerator';
import { AITextAdventureEnhancer } from './AITextAdventureEnhancer';
import { UniversalAIAssistant } from './UniversalAIAssistant';

const TheChromaQuest: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const features = [
    {
      title: "Hyper-Surreal Dreamscapes",
      description: "Advanced reality-bending environments with infinite layers",
      icon: "🌀"
    },
    {
      title: "CRT Visual Effects",
      description: "Authentic CRT monitor simulation with scanlines and effects",
      icon: "📺"
    },
    {
      title: "Anomaly System",
      description: "Dynamic reality anomalies that alter the environment",
      icon: "⚠️"
    },
    {
      title: "Monkey Paw System",
      description: "Wishing mechanics with unexpected consequences",
      icon: "🐵"
    },
    {
      title: "DreamOS Integration",
      description: "Windows 97-themed dream operating system interface",
      icon: "💻"
    },
    {
      title: "Player Enhancement",
      description: "Advanced player abilities and reality manipulation tools",
      icon: "⚡"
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
            <h2 className="text-xl font-bold text-gray-800 mb-2">The ChromaQuest</h2>
            <p className="text-sm text-gray-600">Hyper-Surreal Dreamscape Reality</p>
          </div>

          {/* Loading Status */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-300 rounded p-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLoaded ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
              <span className="text-sm font-medium text-purple-800">
                {loadingError ? 'Reality Corrupted' : isLoaded ? 'Surreal Reality Active' : 'Corrupting Reality Matrix...'}
              </span>
            </div>
            {loadingError && (
              <p className="text-xs text-red-600 mt-1">Reality simulation crashed. Reboot required.</p>
            )}
          </div>

          {/* Advanced Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Reality Systems</h3>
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

          {/* System Status */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">System Status</h3>
            <div className="space-y-2">
              <div className="bg-red-50 border border-red-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-red-800">CRT Monitor</span>
                  <span className="text-xs text-red-600">Warmup</span>
                </div>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-orange-800">Anomalies</span>
                  <span className="text-xs text-orange-600">Active</span>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-purple-800">DreamOS</span>
                  <span className="text-xs text-purple-600">Running</span>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-yellow-800">Monkey Paw</span>
                  <span className="text-xs text-yellow-600">Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Features Panel */}
          <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-300 rounded p-3">
            <h4 className="font-medium text-cyan-800 text-sm mb-3 flex items-center gap-2">
              <Sparkles size={16} />
              AI Reality Enhancement
            </h4>
            
            {/* AI Toggle Buttons */}
            <div className="space-y-2 mb-3">
              <button
                onClick={() => setShowAssetGenerator(!showAssetGenerator)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAssetGenerator 
                    ? 'bg-cyan-600 text-white border-cyan-500' 
                    : 'bg-white text-cyan-700 border-cyan-300 hover:bg-cyan-50'
                }`}
              >
                <Puzzle size={14} />
                Asset Generator
              </button>

              <button
                onClick={() => setShowStoryEnhancer(!showStoryEnhancer)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showStoryEnhancer 
                    ? 'bg-cyan-600 text-white border-cyan-500' 
                    : 'bg-white text-cyan-700 border-cyan-300 hover:bg-cyan-50'
                }`}
              >
                <Sparkles size={14} />
                Story Enhancer
              </button>

              <button
                onClick={() => setShowAIAssistant(!showAIAssistant)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAIAssistant 
                    ? 'bg-cyan-600 text-white border-cyan-500' 
                    : 'bg-white text-cyan-700 border-cyan-300 hover:bg-cyan-50'
                }`}
              >
                <HelpCircle size={14} />
                AI Assistant
              </button>
            </div>
          </div>

          {/* AI Content Area */}
          {showAssetGenerator && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <AIGameAssetGenerator context="surreal_reality_chroma" />
            </div>
          )}
          {showStoryEnhancer && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <AITextAdventureEnhancer context="hyper_surreal_dreamscape" />
            </div>
          )}
          {showAIAssistant && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <UniversalAIAssistant context="The ChromaQuest Reality" />
            </div>
          )}

          {/* Reality Tips */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded p-3">
            <h4 className="font-medium text-indigo-800 text-sm mb-2">🌀 Reality Hacking Tips</h4>
            <ul className="text-xs text-indigo-700 space-y-1">
              <li>• Watch for reality anomalies and document them</li>
              <li>• Use Monkey Paw wisely - wishes have consequences</li>
              <li>• Explore DreamOS for hidden reality controls</li>
              <li>• Enable CRT effects for authentic experience</li>
              <li>• Master reality manipulation and enhancement tools</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content - Surreal Interface */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-200 border-b border-gray-300 p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">The ChromaQuest - Ultimate Reality</span>
            </div>
            <div className="text-xs text-gray-600">
              {isLoaded ? 'Surreal Mode Active' : 'Corrupting Reality...'}
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          {!isLoaded && !loadingError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-medium">CORRUPTING REALITY MATRIX...</p>
                <p className="text-sm text-purple-200 mt-2">Initializing hyper-surreal systems...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src="/thechromaquest/index.html"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="The ChromaQuest"
            allow="fullscreen; webgl; audio"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      </div>
    </div>
  );
};

export default TheChromaQuest;