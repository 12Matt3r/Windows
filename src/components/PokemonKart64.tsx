import React, { useState } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';

const PokemonKart64: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const features = [
    "Pokemon-themed Mario Kart 64 gameplay",
    "Custom Pokemon characters and vehicles",
    "Remixed tracks with Pokemon environments",
    "New power-ups and items",
    "Enhanced graphics and sound effects",
    "Multiplayer racing support",
    "Open-source ROM hack community project",
    "Compatible with original Mario Kart 64 mechanics"
  ];

  const systemRequirements = [
    { component: "Base ROM", requirement: "Mario Kart 64 (USA).z64" },
    { component: "Patch File", requirement: "PokemonKart64(1.2).bps" },
    { component: "Emulator", requirement: "Project64, Mupen64+, RetroArch" },
    { component: "Processor", requirement: "Modern CPU for smooth emulation" },
    { component: "Memory", requirement: "4 GB RAM minimum" },
    { component: "Storage", requirement: "100 MB available space" },
    { component: "Graphics", requirement: "DirectX 11 or OpenGL 3.3+" },
    { component: "Input", requirement: "Controller or keyboard" }
  ];

  const installationSteps = [
    "Obtain legal copy of Mario Kart 64 (USA) ROM",
    "Download PokemonKart64(1.2).bps patch file",
    "Use a ROM patching tool (RomHacking.net or Hack64.net)",
    "Apply the patch to create Pokemon Kart 64 ROM",
    "Load the patched ROM in an N64 emulator",
    "Configure controller settings and graphics options",
    "Start racing with Pokemon-themed gameplay!"
  ];

  const patchInfo = {
    version: "1.2",
    author: "B.B.",
    releaseDate: "August 2025",
    size: "~12 MB patched ROM",
    baseGame: "Mario Kart 64 (USA)",
    community: "OverKart 64 community project"
  };

  return (
    <div className="flex flex-row h-full bg-gray-50">
      {/* Sidebar - Game Info */}
      <div className="w-80 bg-gray-100 border-r border-gray-300 p-4 overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Pokemon Kart 64</h2>
            <p className="text-sm text-gray-600">Mario Kart 64 ROM Hack (v1.2)</p>
            <div className="mt-2 px-3 py-1 bg-green-100 border border-green-300 rounded text-xs text-green-800">
              🎮 ROM Hack - Requires Original Game
            </div>
          </div>

          {/* Game Status */}
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <h4 className="font-medium text-blue-800 text-sm mb-2">Hack Information</h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-blue-700">Version:</span>
                <span className="text-blue-800 font-medium">{patchInfo.version}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Author:</span>
                <span className="text-blue-800 font-medium">{patchInfo.author}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Release:</span>
                <span className="text-blue-800 font-medium">{patchInfo.releaseDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Size:</span>
                <span className="text-blue-800 font-medium">{patchInfo.size}</span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-medium text-gray-800 text-sm mb-2">Information Sections</h4>
            <div className="space-y-1">
              {[
                { id: 'overview', label: 'Hack Overview', icon: '📋' },
                { id: 'features', label: 'Features', icon: '⭐' },
                { id: 'requirements', label: 'Requirements', icon: '💻' },
                { id: 'installation', label: 'Installation', icon: '⚙️' },
                { id: 'download', label: 'Download & Setup', icon: '⬇️' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left px-3 py-2 rounded text-xs transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Download Status */}
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
            <h4 className="font-medium text-yellow-800 text-sm mb-2">⚠️ Legal Notice</h4>
            <p className="text-xs text-yellow-700">
              This is a ROM hack modification. You must legally own a copy of Mario Kart 64 to use this patch.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-200 border-b border-gray-300 p-3">
          <h3 className="text-lg font-semibold text-gray-800">
            {activeTab === 'overview' && 'ROM Hack Overview'}
            {activeTab === 'features' && 'Pokemon Kart Features'}
            {activeTab === 'requirements' && 'System Requirements'}
            {activeTab === 'installation' && 'Installation Guide'}
            {activeTab === 'download' && 'Download & Setup'}
          </h3>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">About Pokemon Kart 64</h4>
                <p className="text-gray-600 mb-4">
                  Pokemon Kart 64 is a fan-made ROM hack that transforms the classic Mario Kart 64 
                  into a Pokemon-themed racing experience. This modification maintains the original 
                  Mario Kart 64 gameplay while adding Pokemon characters, vehicles, and environments.
                </p>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Community Project</h4>
                <p className="text-gray-600 mb-4">
                  Created by B.B. and supported by the OverKart 64 community, this hack is completely 
                  open-source and available for the modding community. Special thanks to Dead Hamster, 
                  Triclon, Litronom, HootHoot, MtZuul, Ox, Rain, and the entire OverKart 64 community 
                  for their contributions.
                </p>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Latest Updates</h4>
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <h5 className="font-medium text-blue-800 mb-2">Version 1.2 (August 2025)</h5>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Added second splash screen for extra mirror mode</li>
                    <li>• Enhanced Pokemon-themed graphics</li>
                    <li>• Improved character animations</li>
                    <li>• Optimized track designs</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Gameplay</h4>
                <p className="text-gray-600">
                  Experience the nostalgia of Mario Kart 64 with a Pokemon twist. Race through familiar 
                  tracks reimagined with Pokemon environments, compete as Pokemon characters, and enjoy 
                  the classic arcade-style racing that made Mario Kart 64 legendary.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'features' && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-800">Pokemon Kart Features</h4>
              <div className="grid grid-cols-1 gap-4">
                {features.map((feature, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded p-3">
                    <div className="flex items-center space-x-3">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded p-4">
                <h5 className="font-medium text-orange-800 mb-2">🏁 Racing Elements</h5>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <h6 className="font-medium text-orange-700 mb-1">Characters</h6>
                    <ul className="text-orange-600 space-y-1">
                      <li>• Pikachu</li>
                      <li>• Charizard</li>
                      <li>• Blastoise</li>
                      <li>• Venusaur</li>
                    </ul>
                  </div>
                  <div>
                    <h6 className="font-medium text-orange-700 mb-1">Vehicles</h6>
                    <ul className="text-orange-600 space-y-1">
                      <li>• Poke Ball Kart</li>
                      <li>• Pokemon Bike</li>
                      <li>• Trainer Cart</li>
                      <li>• Gym Leader Special</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'requirements' && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-800">System Requirements</h4>
              <div className="bg-white border border-gray-200 rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="text-left p-3 font-semibold">Component</th>
                      <th className="text-left p-3 font-semibold">Requirement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {systemRequirements.map((req, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        <td className="p-3 font-medium text-gray-700">{req.component}</td>
                        <td className="p-3 text-gray-600">{req.requirement}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-red-50 border border-red-200 rounded p-4">
                <h5 className="font-medium text-red-800 mb-2">⚠️ Legal Requirements</h5>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• You MUST own a legal copy of Mario Kart 64</li>
                  <li>• ROM files must be obtained legally (dumping your own cartridge)</li>
                  <li>• This hack is for personal use and modding community</li>
                  <li>• Distribution of ROM files is illegal</li>
                </ul>
              </div>

              <div className="bg-green-50 border border-green-200 rounded p-4">
                <h5 className="font-medium text-green-800 mb-2">📱 Emulator Recommendations</h5>
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-white rounded p-2">
                    <h6 className="font-medium text-green-700">Project64</h6>
                    <p className="text-xs text-green-600">Most popular N64 emulator for Windows</p>
                  </div>
                  <div className="bg-white rounded p-2">
                    <h6 className="font-medium text-green-700">Mupen64+</h6>
                    <p className="text-xs text-green-600">Open-source N64 emulator</p>
                  </div>
                  <div className="bg-white rounded p-2">
                    <h6 className="font-medium text-green-700">RetroArch</h6>
                    <p className="text-xs text-green-600">Multi-platform emulator with N64 core</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'installation' && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-800">Installation Guide</h4>
              
              <div className="space-y-6">
                <div>
                  <h5 className="font-medium text-gray-800 mb-3 flex items-center">
                    <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center mr-2">1</span>
                    Obtain Required Files
                  </h5>
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3 ml-8">
                    <p className="text-sm text-yellow-800 mb-2">
                      You need both the original Mario Kart 64 ROM and the Pokemon Kart 64 patch:
                    </p>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      <li>• Mario Kart 64 (USA).z64 - Original game ROM</li>
                      <li>• PokemonKart64(1.2).bps - Patch file (available in collection)</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-800 mb-3 flex items-center">
                    <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center mr-2">2</span>
                    Download Patching Tools
                  </h5>
                  <div className="ml-8 space-y-2">
                    <div className="bg-blue-50 border border-blue-200 rounded p-2">
                      <h6 className="font-medium text-blue-800 text-sm">Option A: RomHacking.net Patcher</h6>
                      <p className="text-xs text-blue-600">Visit: https://www.romhacking.net/patch/</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded p-2">
                      <h6 className="font-medium text-blue-800 text-sm">Option B: Hack64.net Patcher</h6>
                      <p className="text-xs text-blue-600">Visit: https://hack64.net/tools/patcher.php</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-800 mb-3 flex items-center">
                    <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center mr-2">3</span>
                    Apply the Patch
                  </h5>
                  <div className="ml-8 space-y-2">
                    <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                      <li>Open the patching tool in your web browser</li>
                      <li>Upload your Mario Kart 64 (USA).z64 ROM file</li>
                      <li>Upload the PokemonKart64(1.2).bps patch file</li>
                      <li>Click "Apply Patch" or "Patch ROM"</li>
                      <li>Download the resulting Pokemon Kart 64 ROM</li>
                    </ol>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-800 mb-3 flex items-center">
                    <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center mr-2">4</span>
                    Launch in Emulator
                  </h5>
                  <div className="ml-8 space-y-2">
                    <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                      <li>Open your N64 emulator (Project64, Mupen64+, etc.)</li>
                      <li>Load the patched Pokemon Kart 64 ROM</li>
                      <li>Configure controller settings if needed</li>
                      <li>Start racing with Pokemon-themed gameplay!</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'download' && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-800">Download & Setup</h4>
              
              <div className="bg-blue-50 border border-blue-200 rounded p-4">
                <h5 className="font-medium text-blue-800 mb-2">✅ Available Files</h5>
                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-white rounded p-2">
                    <div>
                      <span className="text-sm font-medium">PokemonKart64(1.2).bps</span>
                      <p className="text-xs text-gray-500">Patch file for ROM hacking</p>
                    </div>
                    <span className="text-xs text-blue-600">Ready</span>
                  </div>
                  <div className="flex items-center justify-between bg-white rounded p-2">
                    <div>
                      <span className="text-sm font-medium">Readme.txt</span>
                      <p className="text-xs text-gray-500">Installation instructions and credits</p>
                    </div>
                    <span className="text-xs text-blue-600">Ready</span>
                  </div>
                  <div className="flex items-center justify-between bg-white rounded p-2">
                    <div>
                      <span className="text-sm font-medium">Label Art & Logos</span>
                      <p className="text-xs text-gray-500">Pokemon Kart 64 artwork files</p>
                    </div>
                    <span className="text-xs text-blue-600">Ready</span>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded p-4">
                <h5 className="font-medium text-green-800 mb-2">🛠️ Next Steps</h5>
                <ol className="text-sm text-green-700 space-y-2">
                  <li>1. Download the PokemonKart64(1.2).bps patch file</li>
                  <li>2. Obtain legal Mario Kart 64 (USA) ROM file</li>
                  <li>3. Use a patching tool to combine them</li>
                  <li>4. Launch the patched ROM in your N64 emulator</li>
                  <li>5. Configure settings and enjoy Pokemon Kart racing!</li>
                </ol>
              </div>

              <div className="bg-red-50 border border-red-200 rounded p-4">
                <h5 className="font-medium text-red-800 mb-2">⚠️ Important Reminders</h5>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• You MUST own Mario Kart 64 to legally use this hack</li>
                  <li>• ROM files must be legally obtained (dump your own cartridge)</li>
                  <li>• This is a fan modification, not an official Pokemon game</li>
                  <li>• Works with popular N64 emulators like Project64</li>
                  <li>• Supports multiplayer with other Pokemon Kart 64 players</li>
                </ul>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded p-4">
                <h5 className="font-medium text-purple-800 mb-2">🌟 Community Features</h5>
                <p className="text-sm text-purple-700 mb-2">
                  This ROM hack is part of the active OverKart 64 community. Join online communities 
                  to share tracks, compete in tournaments, and discover new Pokemon Kart 64 content!
                </p>
                <ul className="text-sm text-purple-700 space-y-1">
                  <li>• Regular community tournaments</li>
                  <li>• Custom track sharing</li>
                  <li>• Character and kart customization</li>
                  <li>• Bug reports and feature requests</li>
                </ul>
              </div>
            </div>
          )}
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
          title="AI Track Designer"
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
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Sparkles className="w-5 h-5 mr-2" />
              AI Asset Generator
            </h3>
            <p className="text-gray-600 mb-4">Generate AI-enhanced Pokemon Kart assets, custom character sprites, track concepts, and kart designs.</p>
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
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Puzzle className="w-5 h-5 mr-2" />
              AI Track Designer
            </h3>
            <p className="text-gray-600 mb-4">Design custom Pokemon Kart tracks with AI-generated layouts, environments, and race challenges.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
              >
                Design Track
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
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <HelpCircle className="w-5 h-5 mr-2" />
              AI Assistant
            </h3>
            <p className="text-gray-600 mb-4">Get help with Pokemon Kart racing strategies, ROM patching guidance, emulator setup, and gameplay tips.</p>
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

export default PokemonKart64;