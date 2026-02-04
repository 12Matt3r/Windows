import React, { useState } from 'react';
import { Info, Download, ExternalLink, Sparkles, Puzzle, HelpCircle, Monitor, Cpu, HardDrive } from 'lucide-react';
import { AIGameAssetGenerator } from './AIGameAssetGenerator';
import { AITextAdventureEnhancer } from './AITextAdventureEnhancer';
import { UniversalAIAssistant } from './UniversalAIAssistant';

const SirenHeadField2: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'info' | 'screenshots' | 'system'>('info');
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(true);

  const gameInfo = {
    title: 'Siren Head Field 2',
    developer: 'The Tribe',
    genre: 'Horror Survival',
    platforms: ['Windows', 'macOS'],
    releaseDate: '2023',
    price: 'FREE',
    description: 'Experience the terror of Siren Head in this immersive horror survival game. Navigate through haunting environments while avoiding the notorious monster.',
    features: [
      'Immersive horror atmosphere',
      'Dynamic AI-driven encounters',
      'Multiple difficulty levels',
      'Stealth-based gameplay',
      'Environmental storytelling'
    ],
    screenshots: [
      { url: '/siren-head-field/screenshot1.jpg', title: 'Dark Forest Encounter' },
      { url: '/siren-head-field/screenshot2.jpg', title: 'Abandoned Building' },
      { url: '/siren-head-field/screenshot3.jpg', title: 'Night Survival' },
      { url: '/siren-head-field/screenshot4.jpg', title: 'Eerie Atmosphere' }
    ],
    systemRequirements: {
      minimum: {
        os: 'Windows 10 64-bit',
        processor: 'Intel Core i3-6100 / AMD FX-6300',
        memory: '8 GB RAM',
        graphics: 'NVIDIA GTX 750 Ti / AMD Radeon R9 270',
        storage: '2 GB available space'
      },
      recommended: {
        os: 'Windows 11 64-bit',
        processor: 'Intel Core i5-8400 / AMD Ryzen 5 2600',
        memory: '16 GB RAM',
        graphics: 'NVIDIA GTX 1060 / AMD Radeon RX 580',
        storage: '2 GB available space (SSD recommended)'
      }
    }
  };

  const handleDownload = () => {
    // Simulate download functionality
    const link = document.createElement('a');
    link.href = '/siren-head-field/siren-head-field-2.zip';
    link.download = 'siren-head-field-2.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white overflow-auto flex">
      {/* Main Content Area */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-800 to-blue-800 p-4 border-b border-purple-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">🚨</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold">Siren Head Field 2</h1>
                <p className="text-purple-200">Horror Survival Game by The Tribe - Standalone Unity Game</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-green-500 px-3 py-1 rounded-full text-sm font-bold">
                DOWNLOADABLE
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-gray-800 border-b border-gray-600">
          <div className="flex">
            <button
              onClick={() => setActiveTab('info')}
              className={`px-4 py-3 font-bold text-sm border-b-2 transition-colors ${
                activeTab === 'info'
                  ? 'border-red-500 text-red-400 bg-gray-700'
                  : 'border-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Info className="w-4 h-4 inline mr-2" />
              Game Info
            </button>
            <button
              onClick={() => setActiveTab('screenshots')}
              className={`px-4 py-3 font-bold text-sm border-b-2 transition-colors ${
                activeTab === 'screenshots'
                  ? 'border-red-500 text-red-400 bg-gray-700'
                  : 'border-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Monitor className="w-4 h-4 inline mr-2" />
              Screenshots
            </button>
            <button
              onClick={() => setActiveTab('system')}
              className={`px-4 py-3 font-bold text-sm border-b-2 transition-colors ${
                activeTab === 'system'
                  ? 'border-red-500 text-red-400 bg-gray-700'
                  : 'border-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Cpu className="w-4 h-4 inline mr-2" />
              System Requirements
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                <h2 className="text-xl font-bold mb-4 text-red-400">About This Game</h2>
                <p className="text-gray-300 mb-4">{gameInfo.description}</p>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-bold mb-2">Game Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Developer:</span>
                        <span>{gameInfo.developer}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Genre:</span>
                        <span>{gameInfo.genre}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Platforms:</span>
                        <span>{gameInfo.platforms.join(', ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Release Date:</span>
                        <span>{gameInfo.releaseDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Price:</span>
                        <span className="text-green-400 font-bold">{gameInfo.price}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-bold mb-2">Key Features</h3>
                    <ul className="space-y-1 text-sm">
                      {gameInfo.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <span className="text-red-400">•</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-red-900/30 border border-red-500 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <h3 className="font-bold text-red-400">Horror Content Warning</h3>
                    <p className="text-sm text-gray-300">This game contains intense horror themes, jump scares, and disturbing imagery. Not recommended for children under 13.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'screenshots' && (
            <div className="space-y-6">
              <div className="bg-yellow-900/30 border border-yellow-500 rounded-lg p-4 mb-6">
                <p className="text-sm">
                  <span className="text-yellow-400">📷</span> Screenshots showcase the atmospheric horror environments and Siren Head encounters
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {gameInfo.screenshots.map((screenshot, i) => (
                  <div key={i} className="bg-gray-800 rounded-lg p-6 border border-gray-600 text-center">
                    <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center mb-4">
                      <span className="text-gray-400">📸 {screenshot.title}</span>
                    </div>
                    <h3 className="font-bold">{screenshot.title}</h3>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                  <h3 className="font-bold mb-4 text-blue-400">Minimum Requirements</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400 flex items-center gap-2">
                        <Monitor size={16} />
                        OS
                      </span>
                      <span className="text-sm">{gameInfo.systemRequirements.minimum.os}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400 flex items-center gap-2">
                        <Cpu size={16} />
                        Processor
                      </span>
                      <span className="text-sm">{gameInfo.systemRequirements.minimum.processor}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400 flex items-center gap-2">
                        <HardDrive size={16} />
                        Memory
                      </span>
                      <span className="text-sm">{gameInfo.systemRequirements.minimum.memory}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Graphics</span>
                      <span className="text-sm">{gameInfo.systemRequirements.minimum.graphics}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Storage</span>
                      <span className="text-sm">{gameInfo.systemRequirements.minimum.storage}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-400">Additional Notes</span>
                      <span className="text-sm">Internet connection required</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                  <h3 className="font-bold mb-4 text-green-400">Recommended</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400 flex items-center gap-2">
                        <Monitor size={16} />
                        OS
                      </span>
                      <span className="text-sm">{gameInfo.systemRequirements.recommended.os}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400 flex items-center gap-2">
                        <Cpu size={16} />
                        Processor
                      </span>
                      <span className="text-sm">{gameInfo.systemRequirements.recommended.processor}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400 flex items-center gap-2">
                        <HardDrive size={16} />
                        Memory
                      </span>
                      <span className="text-sm">{gameInfo.systemRequirements.recommended.memory}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Graphics</span>
                      <span className="text-sm">{gameInfo.systemRequirements.recommended.graphics}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Storage</span>
                      <span className="text-sm">{gameInfo.systemRequirements.recommended.storage}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-400">Additional Notes</span>
                      <span className="text-sm">SSD strongly recommended</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-900/30 border border-blue-500 rounded-lg p-4">
                <h3 className="font-bold text-blue-400 mb-2">🎮 Game Controls</h3>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <h4 className="font-bold mb-2">Movement</h4>
                    <ul className="space-y-1 text-gray-300">
                      <li>WASD - Move character</li>
                      <li>Space - Jump</li>
                      <li>Shift - Sprint</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold mb-2">Actions</h4>
                    <ul className="space-y-1 text-gray-300">
                      <li>E - Interact</li>
                      <li>Mouse - Look around</li>
                      <li>Left Click - Use item</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold mb-2">Game</h4>
                    <ul className="space-y-1 text-gray-300">
                      <li>Tab - Inventory</li>
                      <li>Esc - Pause menu</li>
                      <li>F - Flashlight</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Features Sidebar */}
      <div className="w-80 bg-gray-900 border-l-2 border-purple-600 flex flex-col">
        {/* AI Features Header */}
        <div className="bg-purple-600 text-white p-3 text-sm font-bold border-b border-purple-500">
          <Sparkles size={16} className="inline mr-2" />
          AI Features
        </div>

        {/* AI Toggle Buttons */}
        <div className="p-4 border-b border-gray-700 space-y-3">
          <button
            onClick={() => setShowAssetGenerator(!showAssetGenerator)}
            className={`w-full p-3 text-xs font-bold border rounded-lg flex items-center gap-2 transition-colors ${
              showAssetGenerator 
                ? 'bg-purple-600 text-white border-purple-500' 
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
                ? 'bg-purple-600 text-white border-purple-500' 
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
                ? 'bg-purple-600 text-white border-purple-500' 
                : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
            }`}
          >
            <HelpCircle size={14} />
            AI Assistant
          </button>
        </div>

        {/* Download Section */}
        <div className="p-4 border-b border-gray-700">
          <button
            onClick={handleDownload}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Download size={16} />
            Download Game
          </button>
          <p className="text-xs text-gray-400 mt-2 text-center">
            File size: ~150 MB
          </p>
        </div>

        {/* AI Content Area */}
        <div className="flex-1 overflow-auto bg-gray-800">
          {showAssetGenerator && (
            <AIGameAssetGenerator context="horror_survival_field" />
          )}
          {showStoryEnhancer && (
            <AITextAdventureEnhancer context="siren_head_horror_field" />
          )}
          {showAIAssistant && (
            <UniversalAIAssistant context="Siren Head Field 2 Horror Game" />
          )}
        </div>
      </div>
    </div>
  );
};

export default SirenHeadField2;