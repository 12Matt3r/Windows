import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Sparkles, Puzzle, HelpCircle } from 'lucide-react';
import { AIGameAssetGenerator } from './AIGameAssetGenerator';
import { AITextAdventureEnhancer } from './AITextAdventureEnhancer';
import { UniversalAIAssistant } from './UniversalAIAssistant';

export default function WakeUpDrive() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const handleIframeLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const handleFullscreen = () => {
    if (iframeRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        iframeRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div className="w-full h-full bg-black relative overflow-hidden flex">
      {/* Main Game Area */}
      <div className="flex-1 relative overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 bg-black flex items-center justify-center text-white z-10">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-sm">Loading 3D Driving Simulator...</p>
              <p className="text-xs text-gray-400 mt-2">Initializing physics and reality...</p>
            </div>
          </div>
        )}

        {hasError && (
          <div className="absolute inset-0 bg-red-900 flex items-center justify-center text-white z-10">
            <div className="text-center p-4">
              <h3 className="text-lg font-bold mb-2">Reality Breach Detected!</h3>
              <p className="text-sm mb-4">The 3D Driving Simulator failed to initialize.</p>
              <button
                onClick={() => {
                  setHasError(false);
                  setIsLoading(true);
                  if (iframeRef.current) {
                    iframeRef.current.src = iframeRef.current.src;
                  }
                }}
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-bold"
              >
                Retry Reality Alignment
              </button>
            </div>
          </div>
        )}

        <iframe
          ref={iframeRef}
          src="/wake-up-drive/index.html"
          className="w-full h-full border-none"
          title="Wake Up and Drive - 3D Driving Simulator"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          allowFullScreen
          allow="autoplay; fullscreen; gyroscope; accelerometer"
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}
        />

        {/* Fullscreen Button */}
        <button
          onClick={handleFullscreen}
          className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg shadow-lg transition-colors z-20"
          title="Enter Fullscreen"
        >
          <Maximize2 size={16} />
        </button>

        {/* Game Info Overlay */}
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-white p-3 rounded-lg text-xs z-20 max-w-sm">
          <h4 className="font-bold mb-2">🚗 Wake Up and Drive</h4>
          <p className="text-gray-300 mb-2">Reality-bending 3D driving simulator with physics decay system.</p>
          <div className="text-gray-400 space-y-1">
            <p>• Use WASD or Arrow Keys to drive</p>
            <p>• Press F to flip car if stuck</p>
            <p>• Collect yellow orbs for acceleration</p>
            <p>• 13 different world states to explore</p>
          </div>
        </div>
      </div>

      {/* AI Features Sidebar */}
      <div className="w-80 bg-gray-900 border-l-2 border-blue-600 flex flex-col">
        {/* AI Features Header */}
        <div className="bg-blue-600 text-white p-3 text-sm font-bold border-b border-blue-500">
          <Sparkles size={16} className="inline mr-2" />
          AI Features
        </div>

        {/* AI Toggle Buttons */}
        <div className="p-4 border-b border-gray-700 space-y-3">
          <button
            onClick={() => setShowAssetGenerator(!showAssetGenerator)}
            className={`w-full p-3 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
              showAssetGenerator 
                ? 'bg-blue-600 text-white border-blue-500' 
                : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
            }`}
          >
            <Puzzle size={14} />
            Asset Generator
          </button>

          <button
            onClick={() => setShowStoryEnhancer(!showStoryEnhancer)}
            className={`w-full p-3 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
              showStoryEnhancer 
                ? 'bg-blue-600 text-white border-blue-500' 
                : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
            }`}
          >
            <Sparkles size={14} />
            Story Enhancer
          </button>

          <button
            onClick={() => setShowAIAssistant(!showAIAssistant)}
            className={`w-full p-3 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
              showAIAssistant 
                ? 'bg-blue-600 text-white border-blue-500' 
                : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
            }`}
          >
            <HelpCircle size={14} />
            AI Assistant
          </button>
        </div>

        {/* AI Content Area */}
        <div className="flex-1 overflow-auto bg-gray-800">
          {showAssetGenerator && (
            <AIGameAssetGenerator context="driving_simulator_physics" />
          )}
          {showStoryEnhancer && (
            <AITextAdventureEnhancer context="reality_bending_driving" />
          )}
          {showAIAssistant && (
            <UniversalAIAssistant context="Wake Up and Drive Simulator" />
          )}
        </div>
      </div>
    </div>
  );
}