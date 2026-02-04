import { useState } from 'react';
import { Monitor, Computer, Box, HardDrive, Globe, Search, Filter } from 'lucide-react';

interface Game {
  name: string;
  url: string;
  icon: string;
}

const gameList: Game[] = [
  {
    name: "Game 1",
    url: "https://dadgd4qtewd9.space.minimax.io",
    icon: "next"
  },
  {
    name: "Game 2", 
    url: "https://1q5cz1qqi1as.space.minimax.io/",
    icon: "windows"
  },
  {
    name: "Game 3",
    url: "https://hr0t0ue7epnr.space.minimax.io/",
    icon: "mac"
  },
  {
    name: "Game 4",
    url: "https://6p5lc5sn9v1z.space.minimax.io",
    icon: "linux"
  },
  {
    name: "Game 5",
    url: "https://71yda5h5p1wr.space.minimax.io",
    icon: "obscure"
  },
  {
    name: "Game 6",
    url: "https://e8popi1sy683.space.minimax.io",
    icon: "next"
  },
  {
    name: "Game 7",
    url: "https://if3kpb49uu76.space.minimax.io",
    icon: "windows"
  },
  {
    name: "Game 8",
    url: "https://dq2j5ppgh2ea.space.minimax.io",
    icon: "mac"
  },
  {
    name: "Game 9",
    url: "https://5w1b6wq67fz1.space.minimax.io",
    icon: "linux"
  },
  {
    name: "Game 10",
    url: "https://uxwq0l0o2qi9.space.minimax.io",
    icon: "obscure"
  }
];

const getIconForType = (iconType: string) => {
  switch(iconType) {
    case 'next': return <Computer className="w-8 h-8" />;
    case 'windows': return <Monitor className="w-8 h-8" />;
    case 'mac': return <Box className="w-8 h-8" />;
    case 'linux': return <HardDrive className="w-8 h-8" />;
    default: return <Globe className="w-8 h-8" />;
  }
};

const GamesFolder = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredGames = gameList.filter(game => {
    const matchesSearch = game.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || game.icon === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const openGame = (game: Game) => {
    window.open(game.url, '_blank');
  };

  return (
    <div className="h-full flex flex-col bg-gray-200 font-sans">
      {/* Toolbar */}
      <div className="bg-gray-300 border-b border-gray-400 p-2 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4" />
          <input
            type="text"
            placeholder="Search games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white border border-gray-400 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" />
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="bg-white border border-gray-400 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="next">Next</option>
            <option value="windows">Windows</option>
            <option value="mac">Mac</option>
            <option value="linux">Linux</option>
            <option value="obscure">Other</option>
          </select>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4">
        <div className="grid grid-cols-6 gap-4">
          {filteredGames.map((game, index) => (
            <div
              key={index}
              className="flex flex-col items-center cursor-pointer hover:bg-blue-100 p-2 rounded transition-colors group"
              onDoubleClick={() => openGame(game)}
            >
              <div className="flex items-center justify-center w-16 h-16 mb-2 text-blue-600 group-hover:text-blue-800">
                {getIconForType(game.icon)}
              </div>
              <span className="text-xs text-center text-gray-700 group-hover:text-blue-800 break-words leading-tight">
                {game.name}
              </span>
            </div>
          ))}
        </div>

        {filteredGames.length === 0 && (
          <div className="flex items-center justify-center h-32 text-gray-500">
            No games found matching your criteria.
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-gray-300 border-t border-gray-400 px-2 py-1 text-xs text-gray-600">
        {filteredGames.length} game(s) • Type: {selectedFilter === 'all' ? 'All' : selectedFilter}
      </div>
    </div>
  );
};

export default GamesFolder;