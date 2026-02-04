import React, { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { BarChart3, Clock, Trophy, TrendingUp, Calendar, Star, Target, Award } from 'lucide-react';

interface GameStats {
  id: string;
  name: string;
  category: string;
  totalPlayTime: number;
  achievements: number;
  lastPlayed: string;
  level: number;
  favoriteGame: boolean;
}

interface WeeklyStats {
  week: string;
  playTime: number;
  achievements: number;
}

interface CategoryStats {
  category: string;
  totalPlayTime: number;
  totalAchievements: number;
  gameCount: number;
  percentage: number;
}

const GameStatistics: React.FC = () => {
  const { theme } = useThemeStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'games' | 'achievements' | 'trends'>('overview');
  const [gameStats, setGameStats] = useState<GameStats[]>([]);
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);

  // Mock data - in real implementation this would be loaded from actual game data
  useEffect(() => {
    const mockGameStats: GameStats[] = [
      { id: 'minecraft', name: 'Minecraft', category: 'Sandbox', totalPlayTime: 3600, achievements: 60, lastPlayed: '2025-11-30', level: 45, favoriteGame: true },
      { id: 'baldurs-gate', name: "Baldur's Gate", category: 'RPG', totalPlayTime: 2400, achievements: 45, lastPlayed: '2025-11-28', level: 38, favoriteGame: false },
      { id: 'counter-strike-2', name: 'Counter-Strike 2', category: 'FPS', totalPlayTime: 1800, achievements: 32, lastPlayed: '2025-11-30', level: 25, favoriteGame: true },
      { id: 'among-us', name: 'Among Us', category: 'Social', totalPlayTime: 960, achievements: 22, lastPlayed: '2025-11-27', level: 18, favoriteGame: false },
      { id: 'chromatic-saga', name: 'Chromatic Saga', category: 'RPG', totalPlayTime: 1080, achievements: 35, lastPlayed: '2025-11-24', level: 22, favoriteGame: false },
      { id: 'pokemon-kart', name: 'Pokemon Kart 64', category: 'Racing', totalPlayTime: 720, achievements: 40, lastPlayed: '2025-11-22', level: 30, favoriteGame: false },
      { id: 'dead-space', name: 'Dead Space', category: 'Horror', totalPlayTime: 720, achievements: 28, lastPlayed: '2025-11-25', level: 20, favoriteGame: false },
      { id: 'bbwith-friends', name: 'BB With Friends', category: 'Adventure', totalPlayTime: 600, achievements: 18, lastPlayed: '2025-11-26', level: 15, favoriteGame: false },
      { id: 'chroma-shift', name: 'Chroma Shift', category: 'Puzzle', totalPlayTime: 540, achievements: 30, lastPlayed: '2025-11-18', level: 28, favoriteGame: false },
      { id: 'siren-head', name: 'Siren Head Field', category: 'Horror', totalPlayTime: 480, achievements: 15, lastPlayed: '2025-11-29', level: 12, favoriteGame: false },
      { id: 'discord-fright', name: 'Discord Fright Night', category: 'Horror', totalPlayTime: 480, achievements: 20, lastPlayed: '2025-11-21', level: 16, favoriteGame: false },
      { id: 'toy-story', name: 'Toy Story Adventure', category: 'Adventure', totalPlayTime: 360, achievements: 25, lastPlayed: '2025-11-23', level: 20, favoriteGame: false },
      { id: 'vj-mixer', name: 'VJ Mixer Pro', category: 'Music', totalPlayTime: 240, achievements: 12, lastPlayed: '2025-11-20', level: 8, favoriteGame: false },
      { id: 'saucelab-vj', name: 'SauceLab VJ', category: 'Music', totalPlayTime: 180, achievements: 8, lastPlayed: '2025-11-19', level: 6, favoriteGame: false }
    ];

    setGameStats(mockGameStats);

    // Generate weekly stats for the last 8 weeks
    const weeklyData: WeeklyStats[] = [];
    for (let i = 7; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - (i * 7));
      weeklyData.push({
        week: date.toISOString().split('T')[0],
        playTime: Math.floor(Math.random() * 50) + 10,
        achievements: Math.floor(Math.random() * 8) + 2
      });
    }
    setWeeklyStats(weeklyData);

    // Calculate category statistics
    const categoryMap = new Map<string, { playTime: number; achievements: number; games: number }>();
    let totalPlayTime = 0;
    let totalAchievements = 0;

    mockGameStats.forEach(game => {
      const existing = categoryMap.get(game.category) || { playTime: 0, achievements: 0, games: 0 };
      categoryMap.set(game.category, {
        playTime: existing.playTime + game.totalPlayTime,
        achievements: existing.achievements + game.achievements,
        games: existing.games + 1
      });
      totalPlayTime += game.totalPlayTime;
      totalAchievements += game.achievements;
    });

    const categoryData: CategoryStats[] = Array.from(categoryMap.entries()).map(([category, stats]) => ({
      category,
      totalPlayTime: stats.playTime,
      totalAchievements: stats.achievements,
      gameCount: stats.games,
      percentage: Math.round((stats.playTime / totalPlayTime) * 100)
    }));

    setCategoryStats(categoryData.sort((a, b) => b.totalPlayTime - a.totalPlayTime));
  }, []);

  const totalPlayTime = gameStats.reduce((sum, game) => sum + game.totalPlayTime, 0);
  const totalAchievements = gameStats.reduce((sum, game) => sum + game.achievements, 0);
  const favoriteGames = gameStats.filter(game => game.favoriteGame).length;
  const totalGames = gameStats.length;

  const formatPlayTime = (hours: number) => {
    if (hours < 1000) return `${hours}h`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours}h`;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Sandbox': '#10b981',
      'RPG': '#8b5cf6',
      'FPS': '#ef4444',
      'Social': '#f59e0b',
      'Racing': '#06b6d4',
      'Horror': '#dc2626',
      'Adventure': '#059669',
      'Puzzle': '#7c3aed',
      'Music': '#ec4899'
    };
    return colors[category] || '#6b7280';
  };

  return (
    <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4`}>
      <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                      rounded-lg border max-w-7xl w-full max-h-[90vh] overflow-hidden`}>
        
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                        border-b p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Game Statistics
            </h2>
          </div>
          <button
            onClick={() => window.close()}
            className="p-1 hover:bg-gray-600 rounded text-gray-400 hover:text-white"
          >
            ×
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className={`flex border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'}`}>
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'games', label: 'Games', icon: Target },
            { id: 'achievements', label: 'Achievements', icon: Trophy },
            { id: 'trends', label: 'Trends', icon: TrendingUp }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-500'
                    : theme === 'dark' 
                      ? 'border-transparent text-gray-400 hover:text-gray-300' 
                      : 'border-transparent text-gray-600 hover:text-gray-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                               border rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Total Play Time
                      </p>
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {formatPlayTime(totalPlayTime)}
                      </p>
                    </div>
                    <Clock className="w-8 h-8 text-blue-500" />
                  </div>
                </div>
                
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                               border rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Total Achievements
                      </p>
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {totalAchievements}
                      </p>
                    </div>
                    <Trophy className="w-8 h-8 text-yellow-500" />
                  </div>
                </div>
                
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                               border rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Games Played
                      </p>
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {totalGames}/14
                      </p>
                    </div>
                    <Target className="w-8 h-8 text-green-500" />
                  </div>
                </div>
                
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                               border rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Favorite Games
                      </p>
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {favoriteGames}
                      </p>
                    </div>
                    <Star className="w-8 h-8 text-purple-500" />
                  </div>
                </div>
              </div>

              {/* Category Breakdown */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Category Breakdown
                </h3>
                <div className="space-y-3">
                  {categoryStats.map(stat => (
                    <div key={stat.category} className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                                                     border rounded-lg p-4`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: getCategoryColor(stat.category) }}
                          />
                          <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {stat.category}
                          </span>
                        </div>
                        <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {stat.gameCount} games • {formatPlayTime(stat.totalPlayTime)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full"
                          style={{ 
                            backgroundColor: getCategoryColor(stat.category),
                            width: `${stat.percentage}%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'games' && (
            <div className="space-y-4">
              <div className="grid gap-4">
                {gameStats
                  .sort((a, b) => b.totalPlayTime - a.totalPlayTime)
                  .map(game => (
                    <div
                      key={game.id}
                      className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                                 border rounded-lg p-4 hover:shadow-lg transition-shadow`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: getCategoryColor(game.category) }}
                          />
                          <div>
                            <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              {game.name}
                            </h4>
                            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                              {game.category}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          {game.favoriteGame && (
                            <div className="flex items-center gap-1 text-yellow-400">
                              <Star className="w-4 h-4" />
                              <span>Favorite</span>
                            </div>
                          )}
                          <div className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                            Level {game.level}
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Play Time</p>
                          <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {formatPlayTime(game.totalPlayTime)}
                          </p>
                        </div>
                        <div>
                          <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Achievements</p>
                          <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {game.achievements}
                          </p>
                        </div>
                        <div>
                          <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Last Played</p>
                          <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {game.lastPlayed}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-gray-600">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-blue-500"
                            style={{ width: `${Math.min((game.totalPlayTime / 3600) * 100, 100)}%` }}
                          />
                        </div>
                        <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
                          Progress: {Math.round((game.totalPlayTime / 3600) * 100)}% (target: 60h)
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                             border rounded-lg p-6 text-center`}>
                <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                <h3 className={`text-xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Achievement Progress
                </h3>
                <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                  Track your gaming milestones and accomplishments
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className={`${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} 
                                 border rounded-lg p-4`}>
                    <Award className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                    <p className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {totalAchievements}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Total Achievements
                    </p>
                  </div>
                  <div className={`${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} 
                                 border rounded-lg p-4`}>
                    <Target className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {Math.round((totalAchievements / (totalGames * 50)) * 100)}%
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Completion Rate
                    </p>
                  </div>
                  <div className={`${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} 
                                 border rounded-lg p-4`}>
                    <Star className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                    <p className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {favoriteGames}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Favorite Games
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Achievement milestones */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Achievement Milestones
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { milestone: '100 Hours Played', achieved: totalPlayTime >= 100, current: totalPlayTime },
                    { milestone: '50 Achievements', achieved: totalAchievements >= 50, current: totalAchievements },
                    { milestone: '500 Hours Played', achieved: totalPlayTime >= 500, current: totalPlayTime },
                    { milestone: '100 Achievements', achieved: totalAchievements >= 100, current: totalAchievements }
                  ].map((milestone, index) => (
                    <div
                      key={index}
                      className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                                 border rounded-lg p-4 ${milestone.achieved ? 'ring-2 ring-green-500' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {milestone.milestone}
                        </h4>
                        {milestone.achieved && (
                          <div className="flex items-center gap-1 text-green-500">
                            <Award className="w-4 h-4" />
                            <span className="text-sm">Unlocked</span>
                          </div>
                        )}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {milestone.milestone.includes('Hours') ? formatPlayTime(milestone.current) : `${milestone.current}/target`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trends' && (
            <div className="space-y-6">
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Weekly Gaming Trends
                </h3>
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                               border rounded-lg p-6`}>
                  <div className="grid gap-4">
                    {weeklyStats.map((week, index) => (
                      <div key={week.week} className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Calendar className="w-5 h-5 text-gray-400" />
                          <div>
                            <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              Week of {week.week}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-blue-400" />
                            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                              {week.playTime}h
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-yellow-400" />
                            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                              {week.achievements}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                             border rounded-lg p-6`}>
                <h4 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Gaming Insights
                </h4>
                <div className="space-y-2 text-sm">
                  <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    • Most active gaming day: Weekends show 25% more playtime
                  </p>
                  <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    • Favorite genre: Sandbox games dominate with 3600 hours played
                  </p>
                  <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    • Achievement Hunter: Averaging 1.5 achievements per hour
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameStatistics;