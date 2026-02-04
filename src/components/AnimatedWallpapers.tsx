import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Download } from 'lucide-react';

interface WallpaperAnimation {
  id: string;
  name: string;
  description: string;
  preview: string;
  css: string;
  animated: boolean;
}

const AnimatedWallpapers: React.FC = () => {
  const [selectedWallpaper, setSelectedWallpaper] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [customPrompts, setCustomPrompts] = useState<string[]>(['', '', '', '']);

  const wallpapers: WallpaperAnimation[] = [
    {
      id: 'water-drops',
      name: 'Water Drops',
      description: 'Animated water drops falling with ripples',
      preview: '🫧',
      css: `
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        position: relative;
        overflow: hidden;
      `,
      animated: true
    },
    {
      id: 'rotating-earth',
      name: 'Rotating Earth',
      description: '3D Earth spinning with atmosphere glow',
      preview: '🌍',
      css: `
        background: radial-gradient(circle at 50% 50%, #4a90e2, #2c5282);
        position: relative;
        overflow: hidden;
      `,
      animated: true
    },
    {
      id: 'dancing-pixels',
      name: 'Dancing Pixels',
      description: 'Colorful pixels dancing across the screen',
      preview: '✨',
      css: `
        background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4);
        background-size: 400% 400%;
        animation: gradientShift 8s ease-in-out infinite;
      `,
      animated: true
    },
    {
      id: 'floating-clouds',
      name: 'Floating Clouds',
      description: 'Soft clouds floating across blue sky',
      preview: '☁️',
      css: `
        background: linear-gradient(to bottom, #87CEEB 0%, #E0F6FF 100%);
        position: relative;
        overflow: hidden;
      `,
      animated: true
    },
    {
      id: 'matrix-rain',
      name: 'Matrix Rain',
      description: 'Digital rain effect like The Matrix',
      preview: '💚',
      css: `
        background: #000;
        color: #00ff00;
        font-family: 'Courier New', monospace;
      `,
      animated: true
    },
    {
      id: 'fireflies',
      name: 'Fireflies',
      description: 'Glowing fireflies dancing in darkness',
      preview: '🔆',
      css: `
        background: radial-gradient(ellipse at center, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      `,
      animated: true
    },
    {
      id: 'retro-grid',
      name: 'Retro Grid',
      description: 'Synthwave-style grid perspective',
      preview: '🕸️',
      css: `
        background: linear-gradient(to bottom, #ff0080 0%, #8000ff 50%, #0080ff 100%);
        position: relative;
      `,
      animated: true
    },
    {
      id: 'static-classic',
      name: 'Classic Windows 97',
      description: 'Traditional Windows 97 blue gradient',
      preview: '🖥️',
      css: `
        background: linear-gradient(135deg, #0066cc 0%, #004499 50%, #003366 100%);
      `,
      animated: false
    }
  ];

  // Apply CSS animation to body
  useEffect(() => {
    const body = document.body;
    const selectedWall = wallpapers.find(w => w.id === selectedWallpaper);
    
    if (selectedWall) {
      if (selectedWall.animated && isPlaying) {
        body.classList.add('animated-wallpaper');
        body.style.setProperty('--wallpaper-animations', getAnimationCSS(selectedWall.id));
      } else {
        body.classList.remove('animated-wallpaper');
        body.style.removeProperty('--wallpaper-animations');
      }
    }

    return () => {
      body.classList.remove('animated-wallpaper');
      body.style.removeProperty('--wallpaper-animations');
    };
  }, [selectedWallpaper, isPlaying]);

  const getAnimationCSS = (id: string): string => {
    switch (id) {
      case 'water-drops':
        return `
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
        `;
      case 'rotating-earth':
        return `
          animation: earthRotate 60s linear infinite;
        `;
      case 'dancing-pixels':
        return `
          animation: gradientShift 8s ease-in-out infinite;
        `;
      case 'floating-clouds':
        return `
          position: absolute;
          top: 0;
          left: 0;
          width: 200%;
          height: 100%;
        `;
      case 'matrix-rain':
        return `
          font-family: 'Courier New', monospace;
          color: #00ff00;
          font-size: 12px;
        `;
      case 'fireflies':
        return `
          animation: fireflyGlow 3s ease-in-out infinite alternate;
        `;
      case 'retro-grid':
        return `
          animation: gridPulse 4s ease-in-out infinite;
        `;
      default:
        return '';
    }
  };

  const applyWallpaper = (wallpaperId: string) => {
    setSelectedWallpaper(wallpaperId);
    const wall = wallpapers.find(w => w.id === wallpaperId);
    if (wall) {
      const root = document.documentElement;
      root.style.setProperty('--desktop-background', wall.css);
      if (wall.animated) {
        root.style.setProperty('--animated-bg', isPlaying ? '1' : '0');
      }
    }
  };

  const generateAIWallpaper = (index: number) => {
    const prompt = customPrompts[index];
    if (prompt.trim()) {
      const aiWallpaperId = `ai-${Date.now()}-${index}`;
      const aiWallpapers = [...wallpapers];
      aiWallpapers.push({
        id: aiWallpaperId,
        name: `AI: ${prompt.slice(0, 20)}...`,
        description: `AI generated wallpaper: ${prompt}`,
        preview: '🤖',
        css: `
          background-image: url('https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1920&height=1080&seed=${Date.now()}');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        `,
        animated: false
      });
      setSelectedWallpaper(aiWallpaperId);
    }
  };

  return (
    <div className="w-full h-full bg-gray-100 overflow-auto">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 border-b border-blue-500">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🖼️</span>
            <div>
              <h2 className="text-xl font-bold">Animated Wallpapers</h2>
              <p className="text-blue-200 text-sm">Dynamic backgrounds with AI generation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded text-sm flex items-center gap-1"
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              onClick={() => setSelectedWallpaper('')}
              className="bg-gray-600 hover:bg-gray-700 px-3 py-1 rounded text-sm flex items-center gap-1"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* AI Wallpaper Generator */}
        <div className="bg-white border border-gray-300 rounded-lg p-4">
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Sparkles className="text-purple-500" size={18} />
            AI Wallpaper Generator
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Create custom wallpapers using AI. Describe what you want to see!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Wallpaper {index + 1}:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customPrompts[index]}
                    onChange={(e) => {
                      const newPrompts = [...customPrompts];
                      newPrompts[index] = e.target.value;
                      setCustomPrompts(newPrompts);
                    }}
                    placeholder="Describe your dream wallpaper..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => generateAIWallpaper(index)}
                    disabled={!customPrompts[index].trim()}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-4 py-2 rounded text-sm flex items-center gap-1"
                  >
                    <Sparkles size={14} />
                    Generate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Wallpaper Grid */}
        <div className="bg-white border border-gray-300 rounded-lg p-4">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Available Wallpapers</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wallpapers.map((wallpaper) => (
              <div
                key={wallpaper.id}
                onClick={() => applyWallpaper(wallpaper.id)}
                className={`cursor-pointer rounded-lg border-2 p-3 transition-all hover:shadow-md ${
                  selectedWallpaper === wallpaper.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-center">
                  <div className="text-4xl mb-2">{wallpaper.preview}</div>
                  <h4 className="font-semibold text-gray-800 text-sm mb-1">
                    {wallpaper.name}
                  </h4>
                  <p className="text-xs text-gray-600 mb-2">
                    {wallpaper.description}
                  </p>
                  {wallpaper.animated && (
                    <span className="inline-flex items-center gap-1 text-xs text-blue-600">
                      {isPlaying ? '▶️ Animated' : '⏸️ Paused'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Current Wallpaper Info */}
        {selectedWallpaper && (
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Current Wallpaper</h3>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gray-800">
                  {wallpapers.find(w => w.id === selectedWallpaper)?.name}
                </h4>
                <p className="text-sm text-gray-600">
                  {wallpapers.find(w => w.id === selectedWallpaper)?.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm flex items-center gap-1">
                  <Download size={14} />
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes earthRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes fireflyGlow {
          0% { box-shadow: 0 0 5px #00ff88; }
          100% { box-shadow: 0 0 20px #00ff88, 0 0 30px #00ff88; }
        }
        
        @keyframes gridPulse {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default AnimatedWallpapers;