import React, { useState } from 'react';
import { Sparkles, Puzzle, HelpCircle } from 'lucide-react';

const ToyStoryGame: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const screenshots = [
    { id: 1, description: "Toy Story Game Main Screen" },
    { id: 2, description: "Woody Character Interface" },
    { id: 3, description: "Adventure Gameplay" }
  ];

  const systemRequirements = [
    { component: "Platform", requirement: "Windows 95/98/NT" },
    { component: "Processor", requirement: "Intel 486DX2-66 or higher" },
    { component: "Memory", requirement: "8 MB RAM (16 MB recommended)" },
    { component: "Graphics", requirement: "VGA or higher resolution" },
    { component: "Sound", requirement: "Sound Blaster compatible" },
    { component: "Storage", requirement: "50 MB available space" },
    { component: "Input", requirement: "Mouse and keyboard" },
    { component: "Emulation", requirement: "Ruffle Flash Emulator" }
  ];

  const features = [
    "Classic 1995 Toy Story adventure gameplay",
    "Disney Interactive Studios original creation",
    "Character-driven storyline with Woody and friends",
    "Point-and-click adventure mechanics",
    "Authentic 90s gaming experience",
    "Collectible items and puzzle solving",
    "Multiple levels and environments",
    "Original Disney graphics and sound design"
  ];

  const installationSteps = [
    "Download Ruffle Flash Emulator extension",
    "Enable the extension in your browser",
    "Download the TOYSTORY.EXE file",
    "Run the executable file through Ruffle",
    "The game will launch in the Ruffle emulator",
    "Configure graphics and audio settings if needed"
  ];

  return (
    <div className="flex flex-row h-full bg-gray-50">
      {/* Sidebar - Game Info */}
      <div className="w-80 bg-gray-100 border-r border-gray-300 p-4 overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Toy Story Game</h2>
            <p className="text-sm text-gray-600">Classic Disney Adventure (1995)</p>
            <div className="mt-2 px-3 py-1 bg-yellow-100 border border-yellow-300 rounded text-xs text-yellow-800">
              📦 Desktop Application - Requires Emulator
            </div>
          </div>

          {/* Game Status */}
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <h4 className="font-medium text-blue-800 text-sm mb-2">Game Status</h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-blue-700">Platform:</span>
                <span className="text-blue-800 font-medium">Windows 95/98</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Year:</span>
                <span className="text-blue-800 font-medium">1995</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Studio:</span>
                <span className="text-blue-800 font-medium">Disney Interactive</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Size:</span>
                <span className="text-blue-800 font-medium">~50 MB</span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-medium text-gray-800 text-sm mb-2">Information Sections</h4>
            <div className="space-y-1">
              {[
                { id: 'overview', label: 'Game Overview', icon: '📋' },
                { id: 'screenshots', label: 'Screenshots', icon: '📸' },
                { id: 'requirements', label: 'System Requirements', icon: '💻' },
                { id: 'installation', label: 'Installation Guide', icon: '⚙️' },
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
          <div className="bg-green-50 border border-green-200 rounded p-3">
            <h4 className="font-medium text-green-800 text-sm mb-2">✅ Game Available</h4>
            <p className="text-xs text-green-700">
              The Toy Story game files are available in the workspace and ready for download and emulation.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-200 border-b border-gray-300 p-3">
          <h3 className="text-lg font-semibold text-gray-800">
            {activeTab === 'overview' && 'Game Overview'}
            {activeTab === 'screenshots' && 'Screenshots'}
            {activeTab === 'requirements' && 'System Requirements'}
            {activeTab === 'installation' && 'Installation Guide'}
            {activeTab === 'download' && 'Download & Setup'}
          </h3>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">About Toy Story Game</h4>
                <p className="text-gray-600 mb-4">
                  Toy Story is a classic 1995 adventure game based on the beloved Disney Pixar film. 
                  Experience the magical world of toys coming to life when humans aren't around, 
                  featuring Woody, Buzz Lightyear, and other iconic characters from the movie.
                </p>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Key Features</h4>
                <div className="grid grid-cols-1 gap-2">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Gameplay</h4>
                <p className="text-gray-600">
                  This classic point-and-click adventure game takes players through various Toy Story themed levels. 
                  Navigate through Andy's room, the backyard, and other familiar locations from the movie. 
                  Solve puzzles, collect items, and interact with other toys to progress through the story.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'screenshots' && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-800">Game Screenshots</h4>
              <div className="grid grid-cols-1 gap-4">
                {screenshots.map((screenshot) => (
                  <div key={screenshot.id} className="bg-gray-200 border border-gray-300 rounded p-4 text-center">
                    <div className="w-full h-32 bg-gray-300 rounded mb-2 flex items-center justify-center">
                      <span className="text-gray-500">Screenshot {screenshot.id}</span>
                    </div>
                    <p className="text-sm text-gray-600">{screenshot.description}</p>
                  </div>
                ))}
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Screenshots will be available after running the game through the Ruffle emulator.
                </p>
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
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <h5 className="font-medium text-blue-800 mb-2">Modern Browser Requirements:</h5>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Chrome, Firefox, Safari, or Edge (latest versions)</li>
                  <li>• Ruffle Flash Emulator extension installed</li>
                  <li>• JavaScript enabled</li>
                  <li>• Local file access permissions</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'installation' && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-800">Installation Guide</h4>
              <div className="space-y-4">
                <div>
                  <h5 className="font-medium text-gray-800 mb-2">Step 1: Install Ruffle Emulator</h5>
                  <p className="text-sm text-gray-600 mb-2">
                    Ruffle is a Flash Player emulator that allows running legacy Flash applications in modern browsers.
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1 ml-4">
                    <li>• Visit the Ruffle website (ruffle.rs)</li>
                    <li>• Download the browser extension for your browser</li>
                    <li>• Install and enable the extension</li>
                  </ul>
                </div>

                <div>
                  <h5 className="font-medium text-gray-800 mb-2">Step 2: Setup Game Files</h5>
                  <p className="text-sm text-gray-600 mb-2">
                    Download and prepare the Toy Story game files from the Windows 97 Ultimate collection.
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1 ml-4">
                    <li>• Navigate to the Game Library</li>
                    <li>• Find Toy Story Game in the collection</li>
                    <li>• Download the game files</li>
                  </ul>
                </div>

                <div>
                  <h5 className="font-medium text-gray-800 mb-2">Step 3: Launch Game</h5>
                  <p className="text-sm text-gray-600 mb-2">
                    Run the game through the Ruffle emulator.
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1 ml-4">
                    <li>• Locate the TOYSTORY.EXE file</li>
                    <li>• Right-click and open with Ruffle</li>
                    <li>• Configure graphics and audio settings</li>
                    <li>• Start playing!</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'download' && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-800">Download & Setup</h4>
              
              <div className="bg-green-50 border border-green-200 rounded p-4">
                <h5 className="font-medium text-green-800 mb-2">✅ Game Files Available</h5>
                <p className="text-sm text-green-700 mb-3">
                  All necessary Toy Story game files are ready for download from the Windows 97 Ultimate collection.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-white rounded p-2">
                    <span className="text-sm font-medium">TOYSTORY.EXE</span>
                    <span className="text-xs text-gray-500">Main game executable</span>
                  </div>
                  <div className="flex items-center justify-between bg-white rounded p-2">
                    <span className="text-sm font-medium">Metadata Files</span>
                    <span className="text-xs text-gray-500">Game information and reviews</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded p-4">
                <h5 className="font-medium text-blue-800 mb-2">📋 Next Steps</h5>
                <ol className="text-sm text-blue-700 space-y-2">
                  <li>1. Install Ruffle Flash Emulator extension</li>
                  <li>2. Download Toy Story game files from collection</li>
                  <li>3. Run TOYSTORY.EXE through Ruffle</li>
                  <li>4. Configure settings and start playing</li>
                </ol>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                <h5 className="font-medium text-yellow-800 mb-2">⚠️ Important Notes</h5>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• This is a legacy desktop application from 1995</li>
                  <li>• Requires Ruffle emulator to run in modern browsers</li>
                  <li>• Game performance may vary on different systems</li>
                  <li>• Some features may not work perfectly due to emulation</li>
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
          title="AI Story Enhancer"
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
            <p className="text-gray-600 mb-4">Generate AI-enhanced Toy Story game assets, character sprites, and adventure elements.</p>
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
              AI Story Enhancer
            </h3>
            <p className="text-gray-600 mb-4">Enhance your Toy Story adventure with AI-generated storylines, character interactions, and puzzle elements.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowStoryEnhancer(false)}
                className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
              >
                Enhance Story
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
            <p className="text-gray-600 mb-4">Get help with Toy Story game mechanics, character guides, puzzle solutions, and adventure tips.</p>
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

export default ToyStoryGame;