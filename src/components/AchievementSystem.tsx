import React, { useState, useEffect } from 'react';
import { Trophy, Star, Lock, Unlock, Calendar, Target, Zap, Crown, Award, Gamepad2, Sparkles } from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'gaming' | 'exploration' | 'productivity' | 'ai' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: number;
  maxProgress?: number;
  gameContext?: string;
}

const AchievementSystem: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showUnlocked, setShowUnlocked] = useState(true);

  const gameAchievements: Achievement[] = [
    // Gaming Achievements
    {
      id: 'first-game',
      title: 'Digital Explorer',
      description: 'Launch your first game in Windows 97 Ultimate',
      icon: '🎮',
      category: 'gaming',
      rarity: 'common',
      points: 10,
      unlocked: true,
      unlockedAt: new Date('2025-12-01'),
      progress: 1,
      maxProgress: 1
    },
    {
      id: 'survivor-flooded',
      title: 'Office Survivor',
      description: 'Complete FlooDead: Flooded Office Horror',
      icon: '🩸',
      category: 'gaming',
      rarity: 'rare',
      points: 50,
      unlocked: false,
      progress: 0,
      maxProgress: 1,
      gameContext: 'FloodedGame3D'
    },
    {
      id: 'reality-driver',
      title: 'Reality Bender',
      description: 'Navigate all 13 world states in Wake Up Drive',
      icon: '🚗',
      category: 'gaming',
      rarity: 'epic',
      points: 100,
      unlocked: false,
      progress: 0,
      maxProgress: 13,
      gameContext: 'WakeUpDrive'
    },
    {
      id: 'siren-hunter',
      title: 'Field Survivor',
      description: 'Survive Siren Head Field 2 for 10 minutes',
      icon: '🚨',
      category: 'gaming',
      rarity: 'rare',
      points: 75,
      unlocked: false,
      progress: 0,
      maxProgress: 600,
      gameContext: 'SirenHeadField2'
    },
    {
      id: 'office-champion',
      title: 'Corporate Warrior',
      description: 'Win 10 matches in FortZone Battle Royale',
      icon: '🏢',
      category: 'gaming',
      rarity: 'epic',
      points: 150,
      unlocked: false,
      progress: 0,
      maxProgress: 10,
      gameContext: 'FortZoneBattleRoyale'
    },
    {
      id: 'bikini-bottom',
      title: 'Underwater Explorer',
      description: 'Complete Bikini Bottom with Friends adventure',
      icon: '🌊',
      category: 'gaming',
      rarity: 'rare',
      points: 60,
      unlocked: false,
      progress: 0,
      maxProgress: 1,
      gameContext: 'BBWithFriends'
    },

    // AI Achievements
    {
      id: 'first-ai-generation',
      title: 'AI Pioneer',
      description: 'Generate your first image using Pollinations AI',
      icon: '🤖',
      category: 'ai',
      rarity: 'common',
      points: 20,
      unlocked: false,
      progress: 0,
      maxProgress: 1
    },
    {
      id: 'ai-artist',
      title: 'Digital Artist',
      description: 'Generate 50 images with AI',
      icon: '🎨',
      category: 'ai',
      rarity: 'rare',
      points: 100,
      unlocked: false,
      progress: 0,
      maxProgress: 50
    },
    {
      id: 'ai-storyteller',
      title: 'AI Storyteller',
      description: 'Use AI to enhance 10 different game stories',
      icon: '📚',
      category: 'ai',
      rarity: 'epic',
      points: 125,
      unlocked: false,
      progress: 0,
      maxProgress: 10
    },
    {
      id: 'ai-assistant-master',
      title: 'AI Companion',
      description: 'Have 50 conversations with the AI Assistant',
      icon: '💬',
      category: 'ai',
      rarity: 'rare',
      points: 80,
      unlocked: false,
      progress: 0,
      maxProgress: 50
    },

    // Productivity Achievements
    {
      id: 'organized-files',
      title: 'Digital Organizer',
      description: 'Organize 100 files using AI file management',
      icon: '📁',
      category: 'productivity',
      rarity: 'common',
      points: 30,
      unlocked: false,
      progress: 0,
      maxProgress: 100
    },
    {
      id: 'note-taker',
      title: 'Knowledge Keeper',
      description: 'Create 25 AI-enhanced notes',
      icon: '📝',
      category: 'productivity',
      rarity: 'common',
      points: 25,
      unlocked: false,
      progress: 0,
      maxProgress: 25
    },
    {
      id: 'search-master',
      title: 'Information Hunter',
      description: 'Perform 100 AI-powered searches',
      icon: '🔍',
      category: 'productivity',
      rarity: 'rare',
      points: 70,
      unlocked: false,
      progress: 0,
      maxProgress: 100
    },

    // Special Achievements
    {
      id: 'retro-enthusiast',
      title: 'Retro Enthusiast',
      description: 'Use Windows 97 Ultimate for 7 days',
      icon: '🕰️',
      category: 'special',
      rarity: 'common',
      points: 40,
      unlocked: false,
      progress: 0,
      maxProgress: 7
    },
    {
      id: 'theme-collector',
      title: 'Style Master',
      description: 'Create 5 custom AI-generated themes',
      icon: '🎨',
      category: 'special',
      rarity: 'rare',
      points: 90,
      unlocked: false,
      progress: 0,
      maxProgress: 5
    },
    {
      id: 'ultimate-user',
      title: 'Ultimate Explorer',
      description: 'Unlock all major features of Windows 97 Ultimate',
      icon: '👑',
      category: 'special',
      rarity: 'legendary',
      points: 500,
      unlocked: false,
      progress: 0,
      maxProgress: 20
    },
    {
      id: 'speedrunner',
      title: 'Speedrunner',
      description: 'Complete any game in under 5 minutes',
      icon: '⚡',
      category: 'special',
      rarity: 'epic',
      points: 200,
      unlocked: false,
      progress: 0,
      maxProgress: 1
    }
  ];

  useEffect(() => {
    // Load achievements from localStorage or initialize
    const savedAchievements = localStorage.getItem('windows97-achievements');
    if (savedAchievements) {
      setAchievements(JSON.parse(savedAchievements));
    } else {
      setAchievements(gameAchievements);
    }
  }, []);

  useEffect(() => {
    // Save achievements to localStorage whenever they change
    if (achievements.length > 0) {
      localStorage.setItem('windows97-achievements', JSON.stringify(achievements));
    }
  }, [achievements]);

  const categories = [
    { id: 'all', name: 'All Achievements', icon: '🏆' },
    { id: 'gaming', name: 'Gaming', icon: '🎮' },
    { id: 'ai', name: 'AI Features', icon: '🤖' },
    { id: 'productivity', name: 'Productivity', icon: '📊' },
    { id: 'special', name: 'Special', icon: '⭐' }
  ];

  const rarityColors = {
    common: 'from-gray-400 to-gray-600',
    rare: 'from-blue-400 to-blue-600',
    epic: 'from-purple-400 to-purple-600',
    legendary: 'from-yellow-400 to-orange-500'
  };

  const rarityBorders = {
    common: 'border-gray-400',
    rare: 'border-blue-400',
    epic: 'border-purple-400',
    legendary: 'border-yellow-400'
  };

  const filteredAchievements = achievements.filter(achievement => {
    if (selectedCategory !== 'all' && achievement.category !== selectedCategory) return false;
    if (!showUnlocked && achievement.unlocked) return false;
    return true;
  });

  const totalPoints = achievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.points, 0);
  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;

  const simulateProgress = (achievementId: string) => {
    setAchievements(prev => prev.map(achievement => {
      if (achievement.id === achievementId && !achievement.unlocked) {
        const newProgress = Math.min((achievement.progress || 0) + 1, achievement.maxProgress || 1);
        return {
          ...achievement,
          progress: newProgress,
          unlocked: newProgress >= (achievement.maxProgress || 1),
          unlockedAt: newProgress >= (achievement.maxProgress || 1) ? new Date() : undefined
        };
      }
      return achievement;
    }));
  };

  return (
    <div className="w-full h-full bg-gray-100 overflow-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white p-4 border-b border-orange-400">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy className="text-3xl" />
            <div>
              <h2 className="text-xl font-bold">Achievement System</h2>
              <p className="text-yellow-100 text-sm">Track your progress and unlock rewards</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{unlockedCount}/{totalCount}</div>
            <div className="text-sm text-yellow-100">Achievements Unlocked</div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Trophy className="text-yellow-500" size={24} />
              <div>
                <div className="text-2xl font-bold text-gray-800">{totalPoints}</div>
                <div className="text-sm text-gray-600">Total Points</div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Award className="text-blue-500" size={24} />
              <div>
                <div className="text-2xl font-bold text-gray-800">{unlockedCount}</div>
                <div className="text-sm text-gray-600">Unlocked</div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Target className="text-green-500" size={24} />
              <div>
                <div className="text-2xl font-bold text-gray-800">{Math.round((unlockedCount / totalCount) * 100)}%</div>
                <div className="text-sm text-gray-600">Completion</div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Crown className="text-purple-500" size={24} />
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {achievements.filter(a => a.rarity === 'legendary' && a.unlocked).length}
                </div>
                <div className="text-sm text-gray-600">Legendary</div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="bg-white border border-gray-300 rounded-lg p-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showUnlocked}
                onChange={(e) => setShowUnlocked(e.target.checked)}
                className="rounded"
              />
              Show unlocked achievements
            </label>
          </div>
        </div>

        {/* Achievement Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAchievements.map(achievement => (
            <div
              key={achievement.id}
              className={`relative bg-white border-2 rounded-lg p-4 transition-all hover:shadow-md ${
                achievement.unlocked 
                  ? `${rarityBorders[achievement.rarity]} bg-gradient-to-br from-white to-gray-50` 
                  : 'border-gray-300 opacity-75'
              }`}
            >
              {/* Achievement Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="text-3xl">{achievement.icon}</div>
                <div className="text-right">
                  <div className={`px-2 py-1 rounded text-xs font-bold text-white bg-gradient-to-r ${rarityColors[achievement.rarity]}`}>
                    {achievement.rarity.toUpperCase()}
                  </div>
                  <div className="text-sm font-bold text-gray-800 mt-1">
                    {achievement.points} pts
                  </div>
                </div>
              </div>

              {/* Achievement Info */}
              <h3 className="font-bold text-gray-800 mb-2">{achievement.title}</h3>
              <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>

              {/* Progress Bar */}
              {achievement.maxProgress && achievement.maxProgress > 1 && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{achievement.progress}/{achievement.maxProgress}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${((achievement.progress || 0) / achievement.maxProgress) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Status and Date */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {achievement.unlocked ? (
                    <Unlock className="text-green-500" size={16} />
                  ) : (
                    <Lock className="text-gray-400" size={16} />
                  )}
                  <span className="text-sm font-medium">
                    {achievement.unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                {achievement.unlockedAt && (
                  <span className="text-xs text-gray-500">
                    {achievement.unlockedAt.toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* Demo Progress Button (for testing) */}
              {!achievement.unlocked && achievement.maxProgress && achievement.maxProgress > 1 && (
                <button
                  onClick={() => simulateProgress(achievement.id)}
                  className="absolute -bottom-2 -right-2 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full text-xs shadow-lg"
                >
                  <Zap size={12} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* No Achievements Message */}
        {filteredAchievements.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-lg font-medium text-gray-600 mb-2">No achievements found</h3>
            <p className="text-gray-500">Try adjusting your filter settings.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AchievementSystem;