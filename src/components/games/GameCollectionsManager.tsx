import React, { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { Folder, Plus, Trash2, Edit2, Star, Clock, Trophy, X } from 'lucide-react';

interface Game {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  playTime?: number;
  achievements?: number;
  lastPlayed?: string;
}

interface Collection {
  id: string;
  name: string;
  description: string;
  games: string[];
  color: string;
  created: string;
  totalPlayTime: number;
  totalAchievements: number;
}

const GameCollectionsManager: React.FC = () => {
  const { theme } = useThemeStore();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [selectedGames, setSelectedGames] = useState<string[]>([]);
  
  const [newCollection, setNewCollection] = useState({
    name: '',
    description: '',
    color: '#3b82f6'
  });

  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
    '#f97316', '#6366f1', '#14b8a6', '#eab308'
  ];

  // Mock game data - in real implementation this would come from game registry
  useEffect(() => {
    const mockGames: Game[] = [
      { id: 'baldurs-gate', name: "Baldur's Gate", category: 'RPG', description: 'Epic fantasy RPG adventure', icon: '⚔️', playTime: 2400, achievements: 45, lastPlayed: '2025-11-28' },
      { id: 'counter-strike-2', name: 'Counter-Strike 2', category: 'FPS', description: 'Competitive tactical shooter', icon: '🎯', playTime: 1800, achievements: 32, lastPlayed: '2025-11-30' },
      { id: 'dead-space', name: 'Dead Space', category: 'Horror', description: 'Sci-fi horror survival game', icon: '👻', playTime: 720, achievements: 28, lastPlayed: '2025-11-25' },
      { id: 'siren-head', name: 'Siren Head Field', category: 'Horror', description: 'Supernatural horror survival', icon: '📻', playTime: 480, achievements: 15, lastPlayed: '2025-11-29' },
      { id: 'among-us', name: 'Among Us', category: 'Social', description: 'Social deduction multiplayer', icon: '👥', playTime: 960, achievements: 22, lastPlayed: '2025-11-27' },
      { id: 'bbwith-friends', name: 'BB With Friends', category: 'Adventure', description: 'Cooperative adventure game', icon: '🤝', playTime: 600, achievements: 18, lastPlayed: '2025-11-26' },
      { id: 'chromatic-saga', name: 'Chromatic Saga', category: 'RPG', description: 'Color-based magic adventure', icon: '🌈', playTime: 1080, achievements: 35, lastPlayed: '2025-11-24' },
      { id: 'minecraft', name: 'Minecraft', category: 'Sandbox', description: 'Block-building survival game', icon: '⛏️', playTime: 3600, achievements: 60, lastPlayed: '2025-11-30' },
      { id: 'toy-story', name: 'Toy Story Adventure', category: 'Adventure', description: 'Disney adventure game', icon: '🧸', playTime: 360, achievements: 25, lastPlayed: '2025-11-23' },
      { id: 'pokemon-kart', name: 'Pokemon Kart 64', category: 'Racing', description: 'Pokemon racing adventure', icon: '🏎️', playTime: 720, achievements: 40, lastPlayed: '2025-11-22' },
      { id: 'discord-fright', name: 'Discord Fright Night', category: 'Horror', description: 'Multiplayer horror experience', icon: '🎃', playTime: 480, achievements: 20, lastPlayed: '2025-11-21' },
      { id: 'vj-mixer', name: 'VJ Mixer Pro', category: 'Music', description: 'Live video mixing software', icon: '🎵', playTime: 240, achievements: 12, lastPlayed: '2025-11-20' },
      { id: 'saucelab-vj', name: 'SauceLab VJ', category: 'Music', description: 'Professional VJ platform', icon: '🎛️', playTime: 180, achievements: 8, lastPlayed: '2025-11-19' },
      { id: 'chroma-shift', name: 'Chroma Shift', category: 'Puzzle', description: 'Reality-bending puzzle game', icon: '🌌', playTime: 540, achievements: 30, lastPlayed: '2025-11-18' }
    ];
    
    setGames(mockGames);

    // Load collections from localStorage
    const saved = localStorage.getItem('gameCollections');
    if (saved) {
      setCollections(JSON.parse(saved));
    } else {
      // Create default collections
      const defaultCollections: Collection[] = [
        {
          id: '1',
          name: 'Horror Games',
          description: 'Spine-chilling experiences',
          games: ['dead-space', 'siren-head', 'discord-fright'],
          color: '#ef4444',
          created: '2025-11-01',
          totalPlayTime: 1680,
          totalAchievements: 63
        },
        {
          id: '2', 
          name: 'Adventures',
          description: 'Epic story adventures',
          games: ['baldurs-gate', 'bbwith-friends', 'toy-story'],
          color: '#10b981',
          created: '2025-11-02',
          totalPlayTime: 3360,
          totalAchievements: 88
        },
        {
          id: '3',
          name: 'Music & Creative',
          description: 'Creative and music applications',
          games: ['vj-mixer', 'saucelab-vj'],
          color: '#f59e0b',
          created: '2025-11-03',
          totalPlayTime: 420,
          totalAchievements: 20
        }
      ];
      setCollections(defaultCollections);
    }
  }, []);

  const saveCollections = (newCollections: Collection[]) => {
    setCollections(newCollections);
    localStorage.setItem('gameCollections', JSON.stringify(newCollections));
  };

  const createCollection = () => {
    if (!newCollection.name.trim()) return;

    const collection: Collection = {
      id: Date.now().toString(),
      name: newCollection.name,
      description: newCollection.description,
      games: selectedGames,
      color: newCollection.color,
      created: new Date().toISOString().split('T')[0],
      totalPlayTime: games.filter(g => selectedGames.includes(g.id)).reduce((sum, g) => sum + (g.playTime || 0), 0),
      totalAchievements: games.filter(g => selectedGames.includes(g.id)).reduce((sum, g) => sum + (g.achievements || 0), 0)
    };

    saveCollections([...collections, collection]);
    setNewCollection({ name: '', description: '', color: '#3b82f6' });
    setSelectedGames([]);
    setIsCreateModalOpen(false);
  };

  const deleteCollection = (id: string) => {
    saveCollections(collections.filter(c => c.id !== id));
  };

  const toggleGameSelection = (gameId: string) => {
    setSelectedGames(prev => 
      prev.includes(gameId) 
        ? prev.filter(id => id !== gameId)
        : [...prev, gameId]
    );
  };

  const getGameById = (id: string) => games.find(g => g.id === id);

  return (
    <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4`}>
      <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                      rounded-lg border max-w-6xl w-full max-h-[90vh] overflow-hidden`}>
        
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                        border-b p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <Folder className="w-5 h-5 text-blue-500" />
            <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Game Collections Manager
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm"
            >
              <Plus className="w-4 h-4" />
              New Collection
            </button>
            <button
              onClick={() => window.close()}
              className="p-1 hover:bg-gray-600 rounded"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {collections.length === 0 ? (
            <div className="text-center py-12">
              <Folder className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                No Collections Yet
              </h3>
              <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-4`}>
                Create your first collection to organize your games
              </p>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
              >
                Create Collection
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {collections.map(collection => (
                <div
                  key={collection.id}
                  className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'} 
                             border rounded-lg p-4 hover:shadow-lg transition-shadow`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: collection.color }}
                      />
                      <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {collection.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingCollection(collection);
                          setSelectedGames(collection.games);
                          setIsEditModalOpen(true);
                        }}
                        className="p-1 hover:bg-gray-600 rounded"
                      >
                        <Edit2 className="w-4 h-4 text-gray-400" />
                      </button>
                      <button
                        onClick={() => deleteCollection(collection.id)}
                        className="p-1 hover:bg-gray-600 rounded"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </div>
                  
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-3`}>
                    {collection.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm mb-3">
                    <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {collection.games.length} games
                    </span>
                    <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {collection.totalPlayTime}h play time
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    {collection.games.slice(0, 5).map(gameId => {
                      const game = getGameById(gameId);
                      return game ? (
                        <div
                          key={gameId}
                          className={`${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'} 
                                     px-2 py-1 rounded text-xs flex items-center gap-1`}
                        >
                          <span>{game.icon}</span>
                          <span className="truncate max-w-[80px]">{game.name}</span>
                        </div>
                      ) : null;
                    })}
                    {collection.games.length > 5 && (
                      <div className={`${theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-600'} 
                                     px-2 py-1 rounded text-xs`}>
                        +{collection.games.length - 5} more
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-gray-600 flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1 text-yellow-400">
                      <Trophy className="w-3 h-3" />
                      <span>{collection.totalAchievements}</span>
                    </div>
                    <div className="flex items-center gap-1 text-blue-400">
                      <Clock className="w-3 h-3" />
                      <span>{collection.totalPlayTime}h</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-60">
          <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                          border rounded-lg p-6 w-full max-w-2xl mx-4`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {isCreateModalOpen ? 'Create New Collection' : 'Edit Collection'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Collection Name
                </label>
                <input
                  type="text"
                  value={newCollection.name}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, name: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Enter collection name"
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Description
                </label>
                <textarea
                  value={newCollection.description}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, description: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Describe your collection"
                  rows={3}
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Color Theme
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewCollection(prev => ({ ...prev, color }))}
                      className={`w-8 h-8 rounded-full border-2 ${
                        newCollection.color === color ? 'border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Select Games ({selectedGames.length})
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {games.map(game => (
                    <label
                      key={game.id}
                      className={`flex items-center gap-2 p-2 rounded border cursor-pointer ${
                        selectedGames.includes(game.id)
                          ? theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-blue-50 border-blue-200'
                          : theme === 'dark' ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedGames.includes(game.id)}
                        onChange={() => toggleGameSelection(game.id)}
                        className="rounded"
                      />
                      <span className="text-lg">{game.icon}</span>
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {game.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={isCreateModalOpen ? createCollection : () => {}}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
              >
                {isCreateModalOpen ? 'Create Collection' : 'Save Changes'}
              </button>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setIsEditModalOpen(false);
                  setNewCollection({ name: '', description: '', color: '#3b82f6' });
                  setSelectedGames([]);
                  setEditingCollection(null);
                }}
                className={`flex-1 py-2 rounded border ${
                  theme === 'dark' 
                    ? 'border-gray-600 text-gray-300 hover:bg-gray-800' 
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameCollectionsManager;