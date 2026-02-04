import React, { useState, useRef } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { Edit3, Save, Download, Upload, Play, Square, Circle, Triangle, Plus, Trash2, Layers, Grid } from 'lucide-react';

interface GameLevel {
  id: string;
  name: string;
  gameId: string;
  gameName: string;
  width: number;
  height: number;
  tiles: Tile[];
  objects: LevelObject[];
  created: string;
  modified: string;
}

interface Tile {
  id: string;
  type: string;
  x: number;
  y: number;
  properties: Record<string, any>;
}

interface LevelObject {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties: Record<string, any>;
}

interface LevelTemplate {
  id: string;
  name: string;
  gameId: string;
  gameName: string;
  description: string;
  preview: string;
}

const LevelEditor: React.FC = () => {
  const { theme } = useThemeStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [selectedGame, setSelectedGame] = useState<string>('');
  const [currentLevel, setCurrentLevel] = useState<GameLevel | null>(null);
  const [tool, setTool] = useState<'select' | 'tile' | 'object'>('select');
  const [selectedTileType, setSelectedTileType] = useState<string>('ground');
  const [selectedObjectType, setSelectedObjectType] = useState<string>('player');
  const [brushSize, setBrushSize] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Mock game templates
  const gameTemplates: LevelTemplate[] = [
    {
      id: 'minecraft-level',
      name: 'Minecraft World',
      gameId: 'minecraft',
      gameName: 'Minecraft',
      description: 'Create custom Minecraft worlds and structures',
      preview: '🧱'
    },
    {
      id: 'baldurs-gate-level',
      name: 'RPG Quest Map',
      gameId: 'baldurs-gate',
      gameName: "Baldur's Gate",
      description: 'Design quest areas and dungeons',
      preview: '⚔️'
    },
    {
      id: 'pokemon-kart-level',
      name: 'Racing Track',
      gameId: 'pokemon-kart',
      gameName: 'Pokemon Kart 64',
      description: 'Build custom racing tracks',
      preview: '🏎️'
    },
    {
      id: 'chroma-shift-level',
      name: 'Quantum Puzzle',
      gameId: 'chroma-shift',
      gameName: 'Chroma Shift',
      description: 'Create reality-bending puzzles',
      preview: '🌌'
    },
    {
      id: 'toy-story-level',
      name: 'Toy Adventure',
      gameId: 'toy-story',
      gameName: 'Toy Story Adventure',
      description: 'Design toy box adventures',
      preview: '🧸'
    }
  ];

  const tileTypes = [
    { id: 'ground', name: 'Ground', icon: '⬜', color: '#8b7355' },
    { id: 'water', name: 'Water', icon: '🌊', color: '#4a90e2' },
    { id: 'wall', name: 'Wall', icon: '🧱', color: '#7d3c98' },
    { id: 'platform', name: 'Platform', icon: '⬜', color: '#a0522d' },
    { id: 'hazard', name: 'Hazard', icon: '⚠️', color: '#e74c3c' },
    { id: 'decorative', name: 'Decorative', icon: '🌿', color: '#27ae60' }
  ];

  const objectTypes = [
    { id: 'player', name: 'Player Spawn', icon: '👤', color: '#3498db' },
    { id: 'enemy', name: 'Enemy', icon: '👹', color: '#e74c3c' },
    { id: 'item', name: 'Item', icon: '💎', color: '#f39c12' },
    { id: 'exit', name: 'Exit', icon: '🚪', color: '#27ae60' },
    { id: 'checkpoint', name: 'Checkpoint', icon: '📍', color: '#9b59b6' },
    { id: 'obstacle', name: 'Obstacle', icon: '🗿', color: '#95a5a6' }
  ];

  const createNewLevel = (template: LevelTemplate) => {
    const newLevel: GameLevel = {
      id: Date.now().toString(),
      name: `New ${template.name}`,
      gameId: template.gameId,
      gameName: template.gameName,
      width: template.gameId === 'pokemon-kart' ? 50 : 30,
      height: template.gameId === 'pokemon-kart' ? 30 : 20,
      tiles: [],
      objects: [],
      created: new Date().toISOString().split('T')[0],
      modified: new Date().toISOString().split('T')[0]
    };
    
    setCurrentLevel(newLevel);
    setSelectedGame(template.gameId);
  };

  const canvasToLevelCoordinates = (canvasX: number, canvasY: number) => {
    const tileSize = 32 * zoom;
    const levelX = Math.floor((canvasX - offset.x) / tileSize);
    const levelY = Math.floor((canvasY - offset.y) / tileSize);
    return { x: levelX, y: levelY };
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!currentLevel) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const canvasX = event.clientX - rect.left;
    const canvasY = event.clientY - rect.top;
    const { x, y } = canvasToLevelCoordinates(canvasX, canvasY);

    if (tool === 'tile') {
      addTile(x, y);
    } else if (tool === 'object') {
      addObject(x, y);
    }
  };

  const addTile = (x: number, y: number) => {
    if (!currentLevel) return;

    // Remove existing tiles at this position for the same brush size
    const tilesToRemove = currentLevel.tiles.filter(tile => {
      for (let i = 0; i < brushSize; i++) {
        for (let j = 0; j < brushSize; j++) {
          if (tile.x === x + i && tile.y === y + j) return true;
        }
      }
      return false;
    });

    const newTiles = currentLevel.tiles.filter(tile => !tilesToRemove.includes(tile));

    // Add new tiles
    for (let i = 0; i < brushSize; i++) {
      for (let j = 0; j < brushSize; j++) {
        if (x + i < currentLevel.width && y + j < currentLevel.height) {
          newTiles.push({
            id: Date.now().toString() + Math.random(),
            type: selectedTileType,
            x: x + i,
            y: y + j,
            properties: {}
          });
        }
      }
    }

    setCurrentLevel({
      ...currentLevel,
      tiles: newTiles,
      modified: new Date().toISOString().split('T')[0]
    });
  };

  const addObject = (x: number, y: number) => {
    if (!currentLevel) return;

    const newObject: LevelObject = {
      id: Date.now().toString(),
      type: selectedObjectType,
      x: x,
      y: y,
      width: 1,
      height: 1,
      properties: {}
    };

    setCurrentLevel({
      ...currentLevel,
      objects: [...currentLevel.objects, newObject],
      modified: new Date().toISOString().split('T')[0]
    });
  };

  const removeTile = (x: number, y: number) => {
    if (!currentLevel) return;

    setCurrentLevel({
      ...currentLevel,
      tiles: currentLevel.tiles.filter(tile => tile.x !== x || tile.y !== y),
      modified: new Date().toISOString().split('T')[0]
    });
  };

  const saveLevel = () => {
    if (!currentLevel) return;

    // In real implementation, save to backend
    const savedLevels = JSON.parse(localStorage.getItem('gameLevels') || '[]');
    const existingIndex = savedLevels.findIndex((l: GameLevel) => l.id === currentLevel.id);
    
    if (existingIndex >= 0) {
      savedLevels[existingIndex] = currentLevel;
    } else {
      savedLevels.push(currentLevel);
    }
    
    localStorage.setItem('gameLevels', JSON.stringify(savedLevels));
    alert('Level saved successfully!');
  };

  const exportLevel = () => {
    if (!currentLevel) return;
    
    const dataStr = JSON.stringify(currentLevel, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentLevel.name.replace(/\s+/g, '_')}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4`}>
      <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                      border rounded-lg max-w-[95vw] w-full max-h-[95vh] overflow-hidden`}>
        
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                        border-b p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-blue-500" />
            <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Level Editor
            </h2>
            {currentLevel && (
              <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                • {currentLevel.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {currentLevel && (
              <>
                <button
                  onClick={saveLevel}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button
                  onClick={exportLevel}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-sm"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </>
            )}
            <button
              onClick={() => window.close()}
              className="p-1 hover:bg-gray-600 rounded"
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex h-[calc(95vh-80px)]">
          {/* Sidebar */}
          <div className={`w-64 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                         border-r p-4 overflow-y-auto`}>
            
            {!currentLevel ? (
              <div>
                <h3 className={`font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Create New Level
                </h3>
                <div className="space-y-2">
                  {gameTemplates.map(template => (
                    <button
                      key={template.id}
                      onClick={() => createNewLevel(template)}
                      className={`w-full text-left p-3 rounded border transition-colors ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{template.preview}</span>
                        <div>
                          <div className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {template.name}
                          </div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {template.gameName}
                          </div>
                        </div>
                      </div>
                      <div className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {template.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Tools */}
                <div>
                  <h4 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Tools
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'select', icon: Square, label: 'Select' },
                      { id: 'tile', icon: Layers, label: 'Tiles' },
                      { id: 'object', icon: Circle, label: 'Objects' }
                    ].map(t => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          onClick={() => setTool(t.id as any)}
                          className={`p-2 rounded border text-sm flex flex-col items-center gap-1 ${
                            tool === t.id
                              ? 'bg-blue-600 text-white border-blue-600'
                              : theme === 'dark'
                                ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Brush Size */}
                <div>
                  <h4 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Brush Size
                  </h4>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className={`text-xs text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {brushSize}x{brushSize}
                  </div>
                </div>

                {/* Tile Types */}
                {tool === 'tile' && (
                  <div>
                    <h4 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Tile Types
                    </h4>
                    <div className="space-y-1">
                      {tileTypes.map(tileType => (
                        <button
                          key={tileType.id}
                          onClick={() => setSelectedTileType(tileType.id)}
                          className={`w-full text-left p-2 rounded border text-sm flex items-center gap-2 ${
                            selectedTileType === tileType.id
                              ? 'bg-blue-600 text-white border-blue-600'
                              : theme === 'dark'
                                ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <span>{tileType.icon}</span>
                          {tileType.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Object Types */}
                {tool === 'object' && (
                  <div>
                    <h4 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Objects
                    </h4>
                    <div className="space-y-1">
                      {objectTypes.map(objectType => (
                        <button
                          key={objectType.id}
                          onClick={() => setSelectedObjectType(objectType.id)}
                          className={`w-full text-left p-2 rounded border text-sm flex items-center gap-2 ${
                            selectedObjectType === objectType.id
                              ? 'bg-blue-600 text-white border-blue-600'
                              : theme === 'dark'
                                ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <span>{objectType.icon}</span>
                          {objectType.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* View Options */}
                <div>
                  <h4 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    View
                  </h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={showGrid}
                        onChange={(e) => setShowGrid(e.target.checked)}
                        className="rounded"
                      />
                      <Grid className="w-4 h-4" />
                      Show Grid
                    </label>
                  </div>
                  <div className="mt-2">
                    <label className={`block text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Zoom
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="3"
                      step="0.1"
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Level Info */}
                <div className={`border-t pt-4 ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}>
                  <h4 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Level Info
                  </h4>
                  <div className="text-xs space-y-1">
                    <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Name: {currentLevel.name}
                    </div>
                    <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Size: {currentLevel.width}x{currentLevel.height}
                    </div>
                    <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Tiles: {currentLevel.tiles.length}
                    </div>
                    <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Objects: {currentLevel.objects.length}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Canvas Area */}
          <div className="flex-1 flex flex-col">
            {currentLevel ? (
              <>
                {/* Canvas */}
                <div className="flex-1 relative bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={600}
                    className="cursor-crosshair"
                    onClick={handleCanvasClick}
                    style={{
                      imageRendering: 'pixelated'
                    }}
                  />
                  {showGrid && (
                    <div 
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundImage: `
                          linear-gradient(to right, ${theme === 'dark' ? '#374151' : '#d1d5db'} 1px, transparent 1px),
                          linear-gradient(to bottom, ${theme === 'dark' ? '#374151' : '#d1d5db'} 1px, transparent 1px)
                        `,
                        backgroundSize: `${32 * zoom}px ${32 * zoom}px`
                      }}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Edit3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                    Select a Game Template
                  </h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Choose a game from the sidebar to start creating levels
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LevelEditor;