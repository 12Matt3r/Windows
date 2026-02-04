import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';
import { AIGameAssetGenerator } from './AIGameAssetGenerator';
import { AITextAdventureEnhancer } from './AITextAdventureEnhancer';
import { UniversalAIAssistant } from './UniversalAIAssistant';

const ChromaShiftMain: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const features = [
    {
      title: "Generative AI Engine",
      description: "Advanced AI-powered dream generation and reality manipulation",
      icon: "🤖"
    },
    {
      title: "3D Panoramas",
      description: "Immersive 360-degree panoramic environments and dreamscapes",
      icon: "🌐"
    },
    {
      title: "Dream State Navigation",
      description: "Navigate through generated dream landscapes and surreal environments",
      icon: "🌙"
    },
    {
      title: "Reality Shifting",
      description: "Alter and manipulate the fabric of digital reality",
      icon: "🔄"
    },
    {
      title: "Generative Narratives",
      description: "AI-generated storylines and dynamic content creation",
      icon: "📖"
    },
    {
      title: "Advanced Three.js",
      description: "Custom Three.js modules for enhanced 3D visualization",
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
            <h2 className="text-xl font-bold text-gray-800 mb-2">ChromaShift Generative</h2>
            <p className="text-sm text-gray-600">The Generative Dream Engine</p>
          </div>

          {/* Loading Status */}
          <div className="bg-purple-50 border border-purple-200 rounded p-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLoaded ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
              <span className="text-sm font-medium text-purple-800">
                {loadingError ? 'Dream Engine Offline' : isLoaded ? 'Dream Generation Ready' : 'Generating Dreamscapes...'}
              </span>
            </div>
            {loadingError && (
              <p className="text-xs text-red-600 mt-1">Unable to connect to dream engine.</p>
            )}
          </div>

          {/* AI Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">AI & Generation</h3>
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

          {/* Generation Status */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Dream Status</h3>
            <div className="space-y-2">
              <div className="bg-indigo-50 border border-indigo-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-indigo-800">AI Engine</span>
                  <span className="text-xs text-indigo-600">Active</span>
                </div>
              </div>
              <div className="bg-pink-50 border border-pink-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-pink-800">Reality Depth</span>
                  <span className="text-xs text-pink-600">∞ Layers</span>
                </div>
              </div>
              <div className="bg-cyan-50 border border-cyan-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-cyan-800">Dream State</span>
                  <span className="text-xs text-cyan-600">Lucid</span>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced AI Tools */}
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-300 rounded p-3">
            <h4 className="font-medium text-pink-800 text-sm mb-3 flex items-center gap-2">
              <Sparkles size={16} />
              Advanced AI Enhancement Suite
            </h4>
            
            {/* AI Toggle Buttons */}
            <div className="space-y-2 mb-3">
              <button
                onClick={() => setShowAssetGenerator(!showAssetGenerator)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAssetGenerator 
                    ? 'bg-pink-600 text-white border-pink-500' 
                    : 'bg-white text-pink-700 border-pink-300 hover:bg-pink-50'
                }`}
              >
                <Puzzle size={14} />
                Asset Generator
              </button>

              <button
                onClick={() => setShowStoryEnhancer(!showStoryEnhancer)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showStoryEnhancer 
                    ? 'bg-pink-600 text-white border-pink-500' 
                    : 'bg-white text-pink-700 border-pink-300 hover:bg-pink-50'
                }`}
              >
                <Sparkles size={14} />
                Story Enhancer
              </button>

              <button
                onClick={() => setShowAIAssistant(!showAIAssistant)}
                className={`w-full p-2 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
                  showAIAssistant 
                    ? 'bg-pink-600 text-white border-pink-500' 
                    : 'bg-white text-pink-700 border-pink-300 hover:bg-pink-50'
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
              <AIGameAssetGenerator context="generative_dream_engine" />
            </div>
          )}
          {showStoryEnhancer && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <AITextAdventureEnhancer context="ai_generated_dreamscapes" />
            </div>
          )}
          {showAIAssistant && (
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-600">
              <UniversalAIAssistant context="ChromaShift Generative AI" />
            </div>
          )}

          {/* Dream Tips */}
          <div className="bg-purple-50 border border-purple-200 rounded p-3">
            <h4 className="font-medium text-purple-800 text-sm mb-2">🧠 Dream Guidance</h4>
            <ul className="text-xs text-purple-700 space-y-1">
              <li>• Let AI generate unexpected dream sequences</li>
              <li>• Explore panoramic environments thoroughly</li>
              <li>• Experiment with reality manipulation tools</li>
              <li>• Follow AI-generated narratives and stories</li>
              <li>• Document interesting generated content</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content - Generative Interface */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-200 border-b border-gray-300 p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">ChromaShift Generative - AI Dreamscapes</span>
            </div>
            <div className="text-xs text-gray-600">
              {isLoaded ? 'Dream Engine Online' : 'Generating Reality...'}
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          {!isLoaded && !loadingError && (
            <div className="absolute inset-0 flex items-center justify-center bg-purple-900">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-medium">Generating Dreamscapes...</p>
                <p className="text-sm text-purple-200 mt-2">Initializing AI dream engine...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src="/chromashift-main/index.html"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="ChromaShift Generative"
            allow="fullscreen; webgl; audio"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      </div>
    </div>
  );
};

export default ChromaShiftMain;