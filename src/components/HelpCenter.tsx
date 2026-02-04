import { useState } from 'react';
import { Search, Book, Keyboard, Info, HelpCircle, Lightbulb, ArrowRight } from 'lucide-react';

interface HelpTopic {
  id: string;
  title: string;
  category: string;
  content: string;
  keywords: string[];
}

const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'getting-started',
    title: 'Getting Started with Windows 97 Ultimate',
    category: 'Basics',
    content: `Welcome to Windows 97 Ultimate! This is your complete guide to the ultimate retro computing experience.

**Quick Start:**
1. Explore the desktop by double-clicking icons
2. Access programs via the Start Menu (bottom-left)
3. Switch between Windows eras using the Retro Time Machine
4. Upload ROM files to play classic games
5. Connect to the simulated dial-up internet

**Key Features:**
- Multi-platform ROM emulation (NES, SNES, Genesis)
- AI-powered desktop assistant
- Holographic 3D workspace
- Time Machine for desktop snapshots
- Windows era switching (3.1 to Windows 11)`,
    keywords: ['start', 'begin', 'introduction', 'overview', 'basics'],
  },
  {
    id: 'rom-emulation',
    title: 'ROM Emulation System',
    category: 'Gaming',
    content: `Play classic games from multiple platforms with full emulation support.

**Supported Platforms:**
- NES (Nintendo Entertainment System)
- SNES (Super Nintendo)
- Genesis/Mega Drive
- Game Boy / Game Boy Color

**How to Play Games:**
1. Open "Retro Games" from the Start Menu
2. Click "Upload ROM" button
3. Select your ROM file (.nes, .smc, .sfc, .md, .gb, .gbc)
4. Game will appear in your library
5. Click "Play" to start

**Controls:**
- Arrow Keys: D-Pad movement
- Z: A button
- X: B button
- Enter: Start
- Shift: Select

**Features:**
- Save states (save/load game progress)
- Speed control (0.5x to 2x)
- CRT filter and scanline effects
- Achievement system
- Speed run timer`,
    keywords: ['games', 'roms', 'emulator', 'play', 'nes', 'snes', 'upload'],
  },
  {
    id: 'era-switching',
    title: 'OS Era Time Travel',
    category: 'Features',
    content: `Experience different Windows operating systems with authentic UI transformations.

**How to Switch Eras:**
1. Open "Retro Time Machine" from Start Menu or desktop
2. View the timeline of OS eras (1981-2025)
3. Click on any era to switch
4. The entire UI transforms instantly

**Available Eras:**
- MS-DOS 6.22 (1994) - Command-line interface
- Windows 3.1 (1992) - Early GUI with Program Manager
- Windows 95 (1995) - Start Menu introduction
- Windows 98 (1998) - Enhanced stability
- Windows XP (2001) - Luna theme
- Windows Vista (2007) - Aero glass effects
- Windows 7 (2009) - Refined Aero
- Windows 10 (2015) - Modern flat design
- Windows 11 (2021) - Rounded corners

**What Changes:**
- Wallpaper background
- Window styles and borders
- Taskbar appearance
- Font families
- System colors
- UI behaviors (based on era limitations)`,
    keywords: ['era', 'time', 'machine', 'windows', 'xp', 'vista', '95', '98', 'switch', 'theme'],
  },
  {
    id: 'ai-assistant',
    title: 'AI Desktop Assistant',
    category: 'AI Features',
    content: `Your intelligent desktop companion powered by machine learning.

**How to Use:**
1. Open "AI Assistant" from Start Menu
2. Type your question or command
3. Press Send or hit Enter
4. AI will respond and can perform actions

**What AI Can Do:**
- Answer questions about the system
- Open programs and applications
- Find files and folders
- Provide system information
- Execute desktop actions
- Offer helpful suggestions

**Example Commands:**
- "Open My Computer"
- "What games do I have?"
- "Tell me about Windows XP"
- "Show me the control panel"
- "What can you do?"

**AI Features:**
- Natural language understanding
- TensorFlow.js intent classification
- Context-aware responses
- Action execution capabilities`,
    keywords: ['ai', 'assistant', 'help', 'artificial intelligence', 'chat', 'commands'],
  },
  {
    id: 'dial-up-internet',
    title: 'Dial-up Internet Simulation',
    category: 'Internet',
    content: `Experience the authentic 56k modem internet connection.

**Connecting to the Internet:**
1. Open "Dial-Up Networking" from Start Menu
2. Select connection speed (28.8k, 33.6k, or 56k)
3. Click "Connect" button
4. Listen to authentic modem sounds
5. Wait for connection to establish

**Available Applications:**
- **Internet Explorer 6**: Period-accurate browser with classic websites
- **IRC Client (mIRC)**: Chat with simulated users in channels
- **Outlook Express**: Email client with pre-loaded messages

**Classic Websites:**
- Google 1998 (simple search)
- Yahoo! 1996 (purple portal)
- GeoCities (under construction pages)
- AltaVista Search (blue gradient design)

**Features:**
- Authentic modem sounds (DTMF tones, handshake)
- Connection speed simulation
- Network statistics tracking
- Online/Offline status`,
    keywords: ['internet', 'dial-up', 'modem', 'connect', 'browser', 'irc', 'email', 'outlook'],
  },
  {
    id: '3d-workspace',
    title: 'Holographic 3D Workspace',
    category: 'Advanced',
    content: `Transform your desktop into a 3D holographic environment.

**Accessing 3D Mode:**
1. Open "3D Holographic Workspace" from Start Menu
2. Your windows will be rendered as 3D cards
3. Use controls to navigate the 3D space

**Layout Modes:**
- **Orbit**: Windows orbit around center point
- **Grid**: Organized grid layout in 3D space
- **Sphere**: Windows arranged on sphere surface

**Controls:**
- Click and drag to rotate camera
- Scroll to zoom in/out
- Hover over windows to highlight
- Click windows to focus

**Visual Effects:**
- Particle field background
- Real-time 3D rendering
- Smooth animations
- WebGL-powered graphics

**Requirements:**
- WebGL-compatible browser
- Hardware acceleration enabled`,
    keywords: ['3d', 'holographic', 'workspace', 'webgl', 'three.js', 'vr', 'xr'],
  },
  {
    id: 'accessibility',
    title: 'Accessibility Features',
    category: 'Settings',
    content: `Windows 97 Ultimate includes comprehensive accessibility options.

**Available Features:**
- **Reduced Motion**: Disable animations for motion sensitivity
- **High Contrast Mode**: Enhanced visual contrast
- **Font Size Scaling**: Small, Medium, Large, Extra Large
- **Screen Reader Support**: ARIA labels and semantic HTML
- **Keyboard Navigation**: Full keyboard control
- **Focus Indicators**: Visible focus states
- **Colorblind Modes**: Protanopia, Deuteranopia, Tritanopia filters

**How to Access:**
1. Open Control Panel from Start Menu
2. Navigate to Accessibility settings
3. Toggle desired features
4. Settings are saved automatically

**Keyboard Shortcuts:**
- Tab: Navigate forward
- Shift+Tab: Navigate backward
- Enter: Activate/Click
- Escape: Close windows/dialogs
- Alt+F4: Close active window (classic Windows)`,
    keywords: ['accessibility', 'screen reader', 'keyboard', 'contrast', 'motion', 'colorblind'],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting Guide',
    category: 'Help',
    content: `Common issues and their solutions.

**Game Emulation Issues:**
Q: My ROM won't load
A: Ensure the ROM file format is supported (.nes, .smc, .sfc, .md, .gb, .gbc). Check file size and integrity.

Q: Game runs too slow/fast
A: Use the speed control slider in the emulator toolbar. Some games may require specific speed settings.

Q: No sound in games
A: Check your browser's autoplay policy. You may need to interact with the page first.

**Era Switching Issues:**
Q: UI doesn't change when switching eras
A: Refresh the page. Some era changes may require closing open windows first.

Q: Fonts look wrong
A: Clear browser cache and reload. Ensure fonts are loading properly.

**3D Workspace Issues:**
Q: 3D workspace is blank/black
A: Enable hardware acceleration in browser settings. Update graphics drivers.

Q: Performance is slow
A: Reduce visual quality in Reality Compositor. Close unnecessary windows.

**Internet Simulation:**
Q: Dial-up won't connect
A: Check browser audio permissions. Modem sounds need audio API access.

Q: Websites don't load
A: Websites are pre-rendered. Use the Quick Links bar to navigate.

**General Issues:**
Q: Application is slow
A: Close unused windows and programs. Disable high-quality effects in settings.

Q: Features are missing
A: Some features depend on era selection. Switch to Windows 98 or later for full functionality.`,
    keywords: ['help', 'problem', 'issue', 'troubleshoot', 'error', 'bug', 'fix', 'slow'],
  },
];

const KEYBOARD_SHORTCUTS = [
  { keys: ['Tab'], description: 'Navigate forward through elements' },
  { keys: ['Shift', 'Tab'], description: 'Navigate backward' },
  { keys: ['Enter'], description: 'Activate/Click selected element' },
  { keys: ['Escape'], description: 'Close dialogs and windows' },
  { keys: ['Alt', 'F4'], description: 'Close active window (classic Windows)' },
  { keys: ['Ctrl', 'S'], description: 'Save current state (in applicable apps)' },
  { keys: ['F1'], description: 'Open Help Center' },
  { keys: ['Arrow Keys'], description: 'Navigate menus and controls' },
  { keys: ['Space'], description: 'Activate buttons and checkboxes' },
];

const HelpCenter = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTopic, setSelectedTopic] = useState<HelpTopic | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'topics' | 'shortcuts' | 'about'>('topics');

  const categories = ['all', ...Array.from(new Set(HELP_TOPICS.map(t => t.category)))];

  const filteredTopics = HELP_TOPICS.filter(topic => {
    const matchesCategory = selectedCategory === 'all' || topic.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.keywords.some(k => k.includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white p-4 flex items-center gap-3">
        <HelpCircle size={32} />
        <div>
          <h1 className="text-xl font-bold">Windows 97 Ultimate Help Center</h1>
          <p className="text-sm text-blue-100">Your complete guide to retro computing</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-300 bg-gray-100">
        <button
          onClick={() => setActiveTab('topics')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'topics'
              ? 'bg-white border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Book size={16} className="inline mr-2" />
          Help Topics
        </button>
        <button
          onClick={() => setActiveTab('shortcuts')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'shortcuts'
              ? 'bg-white border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Keyboard size={16} className="inline mr-2" />
          Keyboard Shortcuts
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'about'
              ? 'bg-white border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Info size={16} className="inline mr-2" />
          About
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex">
        {activeTab === 'topics' && (
          <>
            {/* Sidebar */}
            <div className="w-80 border-r border-gray-300 flex flex-col bg-gray-50">
              {/* Search */}
              <div className="p-4 border-b border-gray-300">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search help topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="p-3 border-b border-gray-300">
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 text-sm rounded ${
                        selectedCategory === cat
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-400'
                      }`}
                    >
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topics List */}
              <div className="flex-1 overflow-y-auto">
                {filteredTopics.map(topic => (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopic(topic)}
                    className={`w-full text-left p-4 border-b border-gray-200 hover:bg-blue-50 transition-colors ${
                      selectedTopic?.id === topic.id ? 'bg-blue-100 border-l-4 border-l-blue-600' : ''
                    }`}
                  >
                    <div className="font-semibold text-gray-900">{topic.title}</div>
                    <div className="text-xs text-gray-600 mt-1">{topic.category}</div>
                  </button>
                ))}
                {filteredTopics.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    <Lightbulb size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>No help topics found.</p>
                    <p className="text-sm mt-2">Try a different search term or category.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-8">
              {selectedTopic ? (
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <span>{selectedTopic.category}</span>
                    <ArrowRight size={14} />
                    <span className="text-blue-600">{selectedTopic.title}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-6">{selectedTopic.title}</h2>
                  <div className="prose prose-blue max-w-none">
                    {selectedTopic.content.split('\n').map((paragraph, i) => {
                      if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                        return <h3 key={i} className="text-xl font-bold mt-6 mb-3 text-gray-800">{paragraph.replace(/\*\*/g, '')}</h3>;
                      }
                      if (paragraph.startsWith('- ')) {
                        return <li key={i} className="ml-6 mb-2">{paragraph.substring(2)}</li>;
                      }
                      if (paragraph.trim()) {
                        return <p key={i} className="mb-4 text-gray-700 leading-relaxed">{paragraph}</p>;
                      }
                      return null;
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <Book size={64} className="mx-auto mb-6 text-gray-300" />
                  <h3 className="text-2xl font-bold text-gray-700 mb-2">Welcome to Help Center</h3>
                  <p className="text-gray-600">Select a topic from the left to get started</p>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'shortcuts' && (
          <div className="flex-1 overflow-y-auto p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Keyboard Shortcuts</h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-blue-900">
                <strong>Tip:</strong> All features in Windows 97 Ultimate are fully accessible via keyboard.
                Use Tab to navigate and Enter to activate.
              </p>
            </div>
            <div className="space-y-3">
              {KEYBOARD_SHORTCUTS.map((shortcut, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex gap-2">
                    {shortcut.keys.map((key, j) => (
                      <kbd key={j} className="px-3 py-2 bg-white border-2 border-gray-400 rounded shadow-sm font-mono text-sm font-bold">
                        {key}
                      </kbd>
                    ))}
                  </div>
                  <div className="flex-1 text-gray-700">{shortcut.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="flex-1 overflow-y-auto p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">About Windows 97 Ultimate</h2>
            <div className="prose prose-blue max-w-none">
              <p className="text-lg text-gray-700 leading-relaxed mb-4">
                Windows 97 Ultimate is the ultimate nostalgic retro computing experience, combining the best of
                classic Windows aesthetics with modern web technologies.
              </p>
              
              <h3 className="text-xl font-bold mt-6 mb-3">Key Features</h3>
              <ul className="space-y-2 text-gray-700">
                <li>Multi-platform ROM emulation (NES, SNES, Genesis, Game Boy)</li>
                <li>AI-powered desktop assistant with TensorFlow.js</li>
                <li>Holographic 3D workspace with WebGL rendering</li>
                <li>Time Machine for desktop snapshots and replay</li>
                <li>OS era switching (DOS to Windows 11)</li>
                <li>Authentic dial-up internet simulation</li>
                <li>Program compatibility layer for legacy software</li>
                <li>Neural file explorer with semantic search</li>
                <li>Reality compositor with GPU effects</li>
              </ul>

              <h3 className="text-xl font-bold mt-6 mb-3">Technologies Used</h3>
              <ul className="space-y-2 text-gray-700">
                <li>React + TypeScript + Vite</li>
                <li>TailwindCSS for styling</li>
                <li>Zustand for state management</li>
                <li>TensorFlow.js for AI features</li>
                <li>Three.js for 3D graphics</li>
                <li>JSNES for NES emulation</li>
                <li>Web Audio API for sound</li>
                <li>Canvas API for rendering</li>
              </ul>

              <h3 className="text-xl font-bold mt-6 mb-3">Version Information</h3>
              <div className="bg-gray-100 p-4 rounded-lg border border-gray-300">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Version:</strong> Phase 7 - Final Polish</div>
                  <div><strong>Build Date:</strong> 2025-11-04</div>
                  <div><strong>Browser:</strong> Modern browsers (Chrome, Firefox, Edge)</div>
                  <div><strong>License:</strong> Retro Computing Experience</div>
                </div>
              </div>

              <h3 className="text-xl font-bold mt-6 mb-3">Credits</h3>
              <p className="text-gray-700">
                Built with passion for retro computing nostalgia. Special thanks to all the open-source
                projects that made this possible.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpCenter;
