import { useState, useEffect } from 'react';
import { useEmulatorStore } from '../store/emulatorStore';
import { Platform, PLATFORM_INFO } from '../types/emulator';
import { Search, Star, Clock, Upload, Trash2, Play } from 'lucide-react';
import { romStorage } from '../engines/ROMStorage';

interface GameLibraryProps {
  onPlayGame: (gameId: string) => void;
}

const GameLibrary = ({ onPlayGame }: GameLibraryProps) => {
  const { games, addGame, removeGame, toggleFavorite, setGames } = useEmulatorStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'All'>('All');
  const [showUpload, setShowUpload] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load ROMs from IndexedDB on mount
  useEffect(() => {
    const loadROMs = async () => {
      try {
        await romStorage.init();
        const storedROMs = await romStorage.getAllROMs();
        
        // Convert stored ROMs to game format
        const loadedGames = storedROMs.map(rom => ({
          id: rom.id,
          title: rom.title,
          platform: rom.platform as Platform,
          year: rom.year,
          romData: rom.romData,
          isFavorite: rom.isFavorite,
          playTime: rom.playTime,
          lastPlayed: rom.lastPlayed,
        }));
        
        if (loadedGames.length > 0) {
          setGames(loadedGames);
        }
        console.log(`[GameLibrary] Loaded ${loadedGames.length} ROMs from storage`);
      } catch (error) {
        console.error('[GameLibrary] Failed to load ROMs:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadROMs();
  }, []);

  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlatform = selectedPlatform === 'All' || game.platform === selectedPlatform;
    return matchesSearch && matchesPlatform;
  });

  const favoriteGames = filteredGames.filter((g) => g.isFavorite);
  const recentGames = [...filteredGames]
    .filter((g) => g.lastPlayed)
    .sort((a, b) => (b.lastPlayed?.getTime() || 0) - (a.lastPlayed?.getTime() || 0))
    .slice(0, 5);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(async (file) => {
      // Determine platform from file extension
      let platform: Platform = 'NES';
      const ext = file.name.toLowerCase();
      
      if (ext.endsWith('.nes')) platform = 'NES';
      else if (ext.endsWith('.smc') || ext.endsWith('.sfc')) platform = 'SNES';
      else if (ext.endsWith('.md') || ext.endsWith('.bin')) platform = 'Genesis';
      else if (ext.endsWith('.iso')) platform = 'PlayStation';
      else if (ext.endsWith('.n64') || ext.endsWith('.z64')) platform = 'N64';
      else if (ext.endsWith('.gb') || ext.endsWith('.gbc')) platform = 'GameBoy';

      // Read ROM file data
      const reader = new FileReader();
      reader.onload = async (event) => {
        const romData = event.target?.result;
        if (romData instanceof ArrayBuffer) {
          const gameData = {
            title: file.name.replace(/\.[^/.]+$/, ''),
            platform,
            year: new Date().getFullYear(),
            romData: new Uint8Array(romData),
          };
          
          // Add to store
          addGame(gameData);
          
          // Also save to IndexedDB for persistence
          try {
            const gameId = `game-${Date.now()}-${Math.random()}`;
            await romStorage.saveROM({
              id: gameId,
              title: gameData.title,
              platform: gameData.platform,
              year: gameData.year,
              romData: gameData.romData,
              uploadedAt: new Date(),
              isFavorite: false,
              playTime: 0,
            });
            console.log(`[GameLibrary] Saved ROM to IndexedDB: ${gameData.title}`);
          } catch (error) {
            console.error('[GameLibrary] Failed to save ROM to IndexedDB:', error);
            alert(`Warning: ROM uploaded but may not persist after refresh. Error: ${error}`);
          }
        }
      };
      reader.onerror = () => {
        alert(`Failed to read ROM file: ${file.name}`);
      };
      reader.readAsArrayBuffer(file);
    });

    setShowUpload(false);
    e.target.value = ''; // Reset input
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-gray-100 to-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4">ROM Library</h2>
        
        {/* Search Bar */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1 flex items-center bg-white border-2 border-gray-400 px-2 py-1 shadow-inner">
            <Search size={16} className="text-gray-600 mr-2" />
            <input
              type="text"
              placeholder="Search games..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-sm"
            />
          </div>
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="px-3 py-1 bg-gradient-to-b from-gray-100 to-gray-200 border-2 border-gray-400 hover:from-gray-200 hover:to-gray-300 shadow-sm flex items-center gap-2 text-sm font-medium"
          >
            <Upload size={14} />
            Upload ROM
          </button>
        </div>

        {/* File Upload */}
        {showUpload && (
          <div className="mt-2 p-3 bg-blue-50 border border-blue-300">
            <p className="text-xs text-gray-700 mb-2">
              Upload ROM files (.nes, .smc, .md, .iso, .n64, .gb)
            </p>
            <input
              type="file"
              multiple
              accept=".nes,.smc,.sfc,.md,.bin,.iso,.n64,.z64,.gb,.gbc"
              onChange={handleFileUpload}
              className="text-sm"
            />
          </div>
        )}

        {/* Platform Filter */}
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setSelectedPlatform('All')}
            className={`px-2 py-1 text-xs border ${
              selectedPlatform === 'All'
                ? 'bg-blue-500 text-white border-blue-700'
                : 'bg-gray-100 border-gray-400'
            }`}
          >
            All
          </button>
          {(Object.keys(PLATFORM_INFO) as Platform[]).map((platform) => (
            <button
              key={platform}
              onClick={() => setSelectedPlatform(platform)}
              className={`px-2 py-1 text-xs border ${
                selectedPlatform === platform
                  ? 'bg-blue-500 text-white border-blue-700'
                  : 'bg-gray-100 border-gray-400'
              }`}
            >
              {platform}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading ROM library...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Favorites Section */}
            {favoriteGames.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
              <Star size={14} className="text-yellow-500 fill-yellow-500" />
              Favorites
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {favoriteGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  onPlay={() => onPlayGame(game.id)}
                  onToggleFavorite={() => toggleFavorite(game.id)}
                  onDelete={() => removeGame(game.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Recently Played */}
        {recentGames.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
              <Clock size={14} />
              Recently Played
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {recentGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  onPlay={() => onPlayGame(game.id)}
                  onToggleFavorite={() => toggleFavorite(game.id)}
                  onDelete={() => removeGame(game.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* All Games */}
        <div>
          <h3 className="text-sm font-bold text-gray-700 mb-2">
            All Games ({filteredGames.length})
          </h3>
          {filteredGames.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="mb-2">No games found</p>
              <p className="text-xs">Upload ROM files to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {filteredGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  onPlay={() => onPlayGame(game.id)}
                  onToggleFavorite={() => toggleFavorite(game.id)}
                  onDelete={() => removeGame(game.id)}
                />
              ))}
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
};

interface GameCardProps {
  game: any;
  onPlay: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
}

const GameCard = ({ game, onPlay, onToggleFavorite, onDelete }: GameCardProps) => {
  const formatPlayTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  };

  return (
    <div className="bg-gradient-to-b from-gray-100 to-gray-200 border-2 border-gray-400 p-2 hover:from-gray-200 hover:to-gray-300 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-gray-800 truncate">{game.title}</div>
          <div className="text-xs text-gray-600">
            {PLATFORM_INFO[game.platform as Platform].name}
          </div>
        </div>
        <button
          onClick={onToggleFavorite}
          className="ml-1 p-1 hover:bg-gray-300 rounded"
        >
          <Star
            size={14}
            className={game.isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}
          />
        </button>
      </div>

      {game.playTime > 0 && (
        <div className="text-xs text-gray-600 mb-2">
          Played: {formatPlayTime(game.playTime)}
        </div>
      )}

      <div className="flex gap-1">
        <button
          onClick={onPlay}
          className="flex-1 px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold border border-blue-700 flex items-center justify-center gap-1"
        >
          <Play size={12} />
          Play
        </button>
        <button
          onClick={onDelete}
          className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs border border-red-700"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
};

export default GameLibrary;
