import React, { useState, useRef, useEffect } from 'react';
import AIGameAssetGenerator from './AIGameAssetGenerator';
import AITextAdventureEnhancer from './AITextAdventureEnhancer';
import UniversalAIAssistant from './UniversalAIAssistant';
import { Image, BookOpen, Bot, X } from 'lucide-react';

const UrbanShooter: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const [activeAIPanel, setActiveAIPanel] = useState<'assets' | 'story' | 'assistant' | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const features = [
    {
      title: "3D Urban Environment",
      description: "Three.js powered 3D city simulation with realistic graphics",
      icon: "🏙️"
    },
    {
      title: "Survival Mechanics",
      description: "Health, hunger, energy, and money management systems",
      icon: "❤️"
    },
    {
      title: "Touch Controls",
      description: "Mobile-friendly nipplejs virtual joystick for touch devices",
      icon: "🎮"
    },
    {
      title: "Living Hell Mode",
      description: "Advanced game mode with enhanced survival challenges",
      icon: "🔥"
    },
    {
      title: "Radio System",
      description: "ULS radio integration for immersive audio experience",
      icon: "📻"
    },
    {
      title: "Time Simulation",
      description: "Dynamic time system with day/night cycles and progression",
      icon: "🕒"
    },
    {
      title: "AI Asset Generation",
      description: "Generate custom characters, weapons, and environments with AI",
      icon: "🎨"
    },
    {
      title: "AI Story Enhancement",
      description: "Dynamic storytelling and narrative generation powered by AI",
      icon: "📚"
    },
    {
      title: "Universal AI Assistant",
      description: "Get contextual help and suggestions for optimal gameplay",
      icon: "🤖"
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
            <h2 className="text-xl font-bold text-gray-800 mb-2">Urban Life Simulator</h2>
            <p className="text-sm text-gray-600">3D Urban Survival Game</p>
          </div>

          {/* Loading Status */}
          <div className="bg-green-50 border border-green-200 rounded p-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLoaded ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
              <span className="text-sm font-medium text-green-800">
                {loadingError ? 'Failed to Load' : isLoaded ? 'City Loaded - Survival Ready' : 'Loading Urban Environment...'}
              </span>
            </div>
            {loadingError && (
              <p className="text-xs text-red-600 mt-1">Unable to load game. Please refresh the application.</p>
            )}
          </div>

          {/* Game Features */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Survival Features</h3>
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

          {/* Game Stats */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Survival Stats</h3>
            <div className="space-y-2">
              <div className="bg-red-50 border border-red-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-red-800">Health</span>
                  <span className="text-xs text-red-600">100%</span>
                </div>
                <div className="w-full bg-red-200 rounded-full h-2 mt-1">
                  <div className="bg-red-500 h-2 rounded-full w-full"></div>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-yellow-800">Hunger</span>
                  <span className="text-xs text-yellow-600">100%</span>
                </div>
                <div className="w-full bg-yellow-200 rounded-full h-2 mt-1">
                  <div className="bg-yellow-500 h-2 rounded-full w-full"></div>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded p-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-blue-800">Energy</span>
                  <span className="text-xs text-blue-600">100%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2 mt-1">
                  <div className="bg-blue-500 h-2 rounded-full w-full"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Game Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <h4 className="font-medium text-blue-800 text-sm mb-2">🎯 Survival Tips</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Monitor your health, hunger, and energy levels</li>
              <li>• Earn money through urban activities</li>
              <li>• Avoid raising your wanted level</li>
              <li>• Use touch controls for mobile gaming</li>
              <li>• Explore the city during different times</li>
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
              <span className="text-sm font-medium text-gray-700">Urban Life Simulator - 3D Survival</span>
            </div>
            <div className="flex items-center space-x-2">
              {/* AI Features Toggle */}
              <div className="flex bg-white border border-gray-400 rounded">
                <button
                  onClick={() => setActiveAIPanel(activeAIPanel === 'assets' ? null : 'assets')}
                  className={`flex items-center gap-1 px-2 py-1 text-xs border-r border-gray-400 ${
                    activeAIPanel === 'assets' ? 'bg-blue-100' : 'hover:bg-gray-100'
                  }`}
                >
                  <Image className="w-3 h-3" />
                  AI Assets
                </button>
                <button
                  onClick={() => setActiveAIPanel(activeAIPanel === 'story' ? null : 'story')}
                  className={`flex items-center gap-1 px-2 py-1 text-xs border-r border-gray-400 ${
                    activeAIPanel === 'story' ? 'bg-purple-100' : 'hover:bg-gray-100'
                  }`}
                >
                  <BookOpen className="w-3 h-3" />
                  AI Story
                </button>
                <button
                  onClick={() => setActiveAIPanel(activeAIPanel === 'assistant' ? null : 'assistant')}
                  className={`flex items-center gap-1 px-2 py-1 text-xs ${
                    activeAIPanel === 'assistant' ? 'bg-green-100' : 'hover:bg-gray-100'
                  }`}
                >
                  <Bot className="w-3 h-3" />
                  AI Helper
                </button>
              </div>
              <div className="text-xs text-gray-600">
                {isLoaded ? 'Downtown District' : 'Loading...'}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          {!isLoaded && !loadingError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-lg font-medium">Loading Urban Environment...</p>
                <p className="text-sm text-gray-300 mt-2">Initializing 3D city simulation...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src="/urban-shooter/index.html"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="Urban Life Simulator"
            allow="fullscreen; webgl; audio"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
          
          {/* AI Panels Overlay */}
          {activeAIPanel && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
              <div className="w-11/12 h-5/6 bg-white border-2 border-gray-400 shadow-lg">
                <div className="flex justify-between items-center p-2 bg-gray-100 border-b border-gray-300">
                  <h3 className="font-bold text-sm">
                    {activeAIPanel === 'assets' && 'AI Game Asset Generator - Urban Simulator'}
                    {activeAIPanel === 'story' && 'AI Story Enhancer - Urban Simulator'}
                    {activeAIPanel === 'assistant' && 'AI Assistant - Urban Simulator'}
                  </h3>
                  <button
                    onClick={() => setActiveAIPanel(null)}
                    className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 text-xs rounded"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="h-full">
                  {activeAIPanel === 'assets' && (
                    <AIGameAssetGenerator 
                      gameContext="Urban Life Simulator"
                      onClose={() => setActiveAIPanel(null)}
                    />
                  )}
                  {activeAIPanel === 'story' && (
                    <AITextAdventureEnhancer 
                      gameContext="Urban Life Simulator"
                      currentScene="Downtown District"
                      onClose={() => setActiveAIPanel(null)}
                    />
                  )}
                  {activeAIPanel === 'assistant' && (
                    <UniversalAIAssistant 
                      appContext="Urban Life Simulator"
                      currentFeature="3D Urban Environment"
                      onClose={() => setActiveAIPanel(null)}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UrbanShooter;