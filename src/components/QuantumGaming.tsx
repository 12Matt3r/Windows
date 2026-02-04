import { useState } from 'react';

interface AlternateTimeline {
  id: string;
  name: string;
  year: number;
  description: string;
  whatIf: string;
  impact: string;
}

interface RetroFuturisticGame {
  id: string;
  name: string;
  era: string;
  concept: string;
  description: string;
}

const ALTERNATE_TIMELINES: AlternateTimeline[] = [
  {
    id: 'sega-wins',
    name: 'Sega Dominates Console Wars',
    year: 1995,
    description: 'What if Sega Saturn beat PlayStation?',
    whatIf: 'Sega made better development tools and third-party support',
    impact: 'Dreamcast never discontinued, Sonic remains platform leader',
  },
  {
    id: 'nintendo-cd',
    name: 'Nintendo PlayStation Exists',
    year: 1991,
    description: 'What if Nintendo and Sony partnership succeeded?',
    whatIf: 'Nintendo kept the CD-ROM partnership with Sony',
    impact: 'No PlayStation brand, Nintendo dominates CD gaming',
  },
  {
    id: 'atari-survival',
    name: 'Atari Never Crashed',
    year: 1983,
    description: 'What if ET and Pac-Man were good games?',
    whatIf: 'Atari maintained quality control on cartridges',
    impact: 'No video game crash, continuous gaming evolution',
  },
  {
    id: 'pc-gaming-dies',
    name: 'Consoles Kill PC Gaming',
    year: 2000,
    description: 'What if Xbox completely replaced PC gaming?',
    whatIf: 'Console hardware matched PC capabilities earlier',
    impact: 'No Steam, no indie games, closed gaming ecosystem',
  },
];

const RETRO_FUTURISTIC_GAMES: RetroFuturisticGame[] = [
  {
    id: 'cyberpunk-1985',
    name: 'Cyberpunk 1985',
    era: '1980s',
    concept: 'Cyberpunk RPG on NES',
    description: '8-bit vision of dystopian future with limited tech',
  },
  {
    id: 'vr-quest-1995',
    name: 'VR Quest 1995',
    era: '1990s',
    concept: 'Virtual Reality MMORPG',
    description: 'Imagined VR gaming 15 years early on dial-up',
  },
  {
    id: 'battle-royale-2005',
    name: 'Battle Royale 2005',
    era: '2000s',
    concept: 'Battle Royale before Fortnite',
    description: '100-player shooter on PS2 hardware',
  },
  {
    id: 'minecraft-1990',
    name: 'BlockCraft 1990',
    era: '1990s',
    concept: 'Voxel building on DOS',
    description: 'Minecraft concept in 16-color VGA',
  },
];

const QuantumGaming = () => {
  const [activeTab, setActiveTab] = useState<'timelines' | 'games' | 'compare'>('timelines');
  const [selectedTimeline, setSelectedTimeline] = useState<AlternateTimeline | null>(null);

  const renderTimelines = () => (
    <div>
      {selectedTimeline ? (
        <div className="p-6">
          <button
            onClick={() => setSelectedTimeline(null)}
            className="mb-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded font-semibold text-sm"
          >
            Back to Timelines
          </button>

          <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 border-2 border-purple-500 rounded-lg p-6">
            <div className="text-3xl font-bold mb-2 text-purple-400">{selectedTimeline.name}</div>
            <div className="text-lg text-gray-300 mb-4">Divergence Point: {selectedTimeline.year}</div>

            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-purple-400 mb-2">Scenario:</div>
                <div className="text-gray-300">{selectedTimeline.description}</div>
              </div>

              <div>
                <div className="text-sm font-semibold text-pink-400 mb-2">What If:</div>
                <div className="text-gray-300">{selectedTimeline.whatIf}</div>
              </div>

              <div>
                <div className="text-sm font-semibold text-blue-400 mb-2">Timeline Impact:</div>
                <div className="text-gray-300">{selectedTimeline.impact}</div>
              </div>

              <button className="w-full py-3 bg-purple-600 hover:bg-purple-700 rounded font-semibold">
                Explore This Timeline
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6">
          <div className="text-lg font-bold mb-4">Alternate Gaming Timelines</div>
          <div className="grid grid-cols-2 gap-4">
            {ALTERNATE_TIMELINES.map((timeline) => (
              <button
                key={timeline.id}
                onClick={() => setSelectedTimeline(timeline)}
                className="text-left p-4 bg-slate-800 rounded-lg border-2 border-slate-600 hover:border-purple-400 hover:bg-slate-700 transition-all"
              >
                <div className="text-xl mb-2">🔮</div>
                <div className="font-bold mb-1">{timeline.name}</div>
                <div className="text-sm text-gray-400 mb-2">Divergence: {timeline.year}</div>
                <div className="text-sm text-gray-300 line-clamp-2">{timeline.description}</div>
                <div className="mt-3 text-xs text-purple-400 font-semibold">Explore Timeline →</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderRetroFuturisticGames = () => (
    <div className="p-6">
      <div className="text-lg font-bold mb-4">Retro-Futuristic Game Concepts</div>
      <div className="mb-4 text-sm text-gray-400">
        Games from alternate timelines - what if modern concepts existed decades earlier?
      </div>
      <div className="grid grid-cols-2 gap-4">
        {RETRO_FUTURISTIC_GAMES.map((game) => (
          <div
            key={game.id}
            className="p-4 bg-slate-800 rounded-lg border-2 border-slate-600"
          >
            <div className="text-4xl mb-3 text-center">🎮</div>
            <div className="font-bold mb-1">{game.name}</div>
            <div className="text-sm text-purple-400 mb-2">{game.era} Era</div>
            <div className="text-sm text-gray-400 mb-2">{game.concept}</div>
            <div className="text-sm text-gray-300">{game.description}</div>
            <button className="w-full mt-3 py-2 bg-purple-600 hover:bg-purple-700 rounded font-semibold text-sm">
              Play Demo
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderComparison = () => (
    <div className="p-6">
      <div className="text-lg font-bold mb-4">Gaming Evolution Comparison</div>
      <div className="space-y-4">
        {[
          {
            generation: 'Gen 3 (1983-1992)',
            real: 'NES, Sega Master System',
            alternate: 'Atari continued dominance',
            games: 'Super Mario Bros, Zelda',
          },
          {
            generation: 'Gen 4 (1987-1996)',
            real: 'SNES, Genesis',
            alternate: 'Sega CD as standard',
            games: 'Sonic, Final Fantasy',
          },
          {
            generation: 'Gen 5 (1993-2002)',
            real: 'PlayStation, N64',
            alternate: 'Nintendo PlayStation',
            games: 'Metal Gear Solid, Ocarina of Time',
          },
          {
            generation: 'Gen 6 (1998-2006)',
            real: 'PS2, Xbox, GameCube',
            alternate: 'Dreamcast survival',
            games: 'Halo, GTA, Sonic Adventure 3',
          },
        ].map((gen, idx) => (
          <div
            key={idx}
            className="p-4 bg-slate-800 rounded-lg border-2 border-slate-600"
          >
            <div className="text-xl font-bold mb-2 text-purple-400">{gen.generation}</div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-semibold text-green-400 mb-1">Our Timeline:</div>
                <div className="text-sm text-gray-300">{gen.real}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-blue-400 mb-1">Alternate Timeline:</div>
                <div className="text-sm text-gray-300">{gen.alternate}</div>
              </div>
            </div>
            <div className="mt-3 text-sm text-gray-400">Key Games: {gen.games}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-800 to-pink-800 px-6 py-4 border-b-2 border-purple-500">
        <div className="flex items-center gap-3">
          <div className="text-3xl">🎮</div>
          <div>
            <h1 className="text-xl font-bold">Quantum Gaming Paradox</h1>
            <p className="text-sm text-purple-200">
              Explore alternate gaming timelines and retro-futuristic concepts
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-slate-800 px-6 border-b-2 border-slate-600">
        <div className="flex gap-4">
          {[
            { id: 'timelines', label: 'Alternate Timelines', icon: '🔮' },
            { id: 'games', label: 'Retro-Futuristic Games', icon: '🎮' },
            { id: 'compare', label: 'Evolution Comparison', icon: '📊' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-3 font-semibold transition-all border-b-4 ${
                activeTab === tab.id
                  ? 'text-purple-400 border-purple-400'
                  : 'text-gray-400 border-transparent hover:text-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'timelines' && renderTimelines()}
        {activeTab === 'games' && renderRetroFuturisticGames()}
        {activeTab === 'compare' && renderComparison()}
      </div>
    </div>
  );
};

export default QuantumGaming;
