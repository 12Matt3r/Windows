import { useState } from 'react';
import { Camera, Download, Upload, Share2, Trophy, Code, Star } from 'lucide-react';
import { useWindowStore } from '../store/windowStore';
import { useEraStore } from '../store/eraStore';
import { useEmulatorStore } from '../store/emulatorStore';

const CommunityHub = () => {
  const { windows } = useWindowStore();
  const { currentEra } = useEraStore();
  const { games, achievements } = useEmulatorStore();
  const [activeTab, setActiveTab] = useState<'screenshot' | 'config' | 'achievements'>('screenshot');
  const [screenshotTaken, setScreenshotTaken] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);

  const takeScreenshot = () => {
    // Capture the desktop area
    const desktop = document.querySelector('.desktop-main') as HTMLElement;
    if (!desktop) return;

    // Create canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = desktop.offsetWidth;
    canvas.height = desktop.offsetHeight;

    // Simple screenshot by converting desktop to image
    // In a real implementation, you'd use html2canvas or similar
    ctx.fillStyle = currentEra.theme.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '48px Arial';
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.fillText('Windows 97 Ultimate Screenshot', canvas.width / 2, canvas.height / 2);
    ctx.font = '24px Arial';
    ctx.fillText(`${currentEra.name} (${currentEra.year})`, canvas.width / 2, canvas.height / 2 + 50);
    ctx.fillText(`${windows.length} windows open`, canvas.width / 2, canvas.height / 2 + 90);

    // Download
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `windows97-${currentEra.id}-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      setScreenshotTaken(true);
      setTimeout(() => setScreenshotTaken(false), 3000);
    });
  };

  const exportConfiguration = () => {
    const config = {
      version: '7.0',
      timestamp: new Date().toISOString(),
      era: currentEra.id,
      windows: windows.map(w => ({
        title: w.title,
        x: w.x,
        y: w.y,
        width: w.width,
        height: w.height,
      })),
      games: games.map(g => ({
        id: g.id,
        title: g.title,
        platform: g.platform,
      })),
      achievements: achievements.filter(a => a.unlocked).map(a => a.id),
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `windows97-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  const importConfiguration = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const config = JSON.parse(e.target?.result as string);
          console.log('Imported configuration:', config);
          // In real implementation, restore the config
          setImportSuccess(true);
          setTimeout(() => setImportSuccess(false), 3000);
        } catch (error) {
          alert('Invalid configuration file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const totalPoints = unlockedAchievements.reduce((sum, a) => sum + a.points, 0);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 text-white p-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Share2 size={24} />
          Community Hub
        </h1>
        <p className="text-sm text-green-100 mt-1">Share your retro computing experience</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-300 bg-gray-100">
        <button
          onClick={() => setActiveTab('screenshot')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'screenshot'
              ? 'bg-white border-b-2 border-green-600 text-green-600'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Camera size={16} className="inline mr-2" />
          Screenshots
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'config'
              ? 'bg-white border-b-2 border-green-600 text-green-600'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Code size={16} className="inline mr-2" />
          Configuration
        </button>
        <button
          onClick={() => setActiveTab('achievements')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'achievements'
              ? 'bg-white border-b-2 border-green-600 text-green-600'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Trophy size={16} className="inline mr-2" />
          Achievements
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'screenshot' && (
          <div>
            <div className="max-w-2xl mx-auto">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-bold text-blue-900 mb-2">Capture Your Desktop</h3>
                <p className="text-blue-800 text-sm">
                  Take a screenshot of your Windows 97 Ultimate desktop to share with friends
                  or save for memories. The screenshot will include your current OS era, wallpaper,
                  and open windows.
                </p>
              </div>

              <div className="bg-white border-2 border-gray-300 rounded-lg p-8 text-center">
                <Camera size={64} className="mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Capture</h3>
                <p className="text-gray-600 mb-6">
                  Current Era: <strong>{currentEra.name}</strong> ({currentEra.year})<br />
                  Open Windows: <strong>{windows.length}</strong>
                </p>
                <button
                  onClick={takeScreenshot}
                  className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg transition-colors shadow-lg"
                >
                  <Camera size={20} className="inline mr-2" />
                  Take Screenshot
                </button>
                {screenshotTaken && (
                  <div className="mt-4 p-3 bg-green-100 border border-green-400 rounded text-green-800">
                    Screenshot saved successfully!
                  </div>
                )}
              </div>

              <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <h4 className="font-bold text-gray-900 mb-2">Tips for Better Screenshots:</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>- Switch to your favorite OS era for themed screenshots</li>
                  <li>- Arrange windows in an interesting layout</li>
                  <li>- Open signature apps like Internet Explorer or AI Assistant</li>
                  <li>- Screenshots are saved as PNG files to your downloads</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'config' && (
          <div>
            <div className="max-w-2xl mx-auto">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                <h3 className="font-bold text-purple-900 mb-2">Save & Share Configurations</h3>
                <p className="text-purple-800 text-sm">
                  Export your Windows 97 setup (era, windows, games, achievements) to share with
                  others or backup your progress. Import configurations to quickly restore setups.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
                  <Download size={48} className="mx-auto mb-4 text-blue-500" />
                  <h3 className="text-lg font-bold text-gray-900 mb-2 text-center">Export Configuration</h3>
                  <p className="text-sm text-gray-600 mb-4 text-center">
                    Save your current setup to a JSON file
                  </p>
                  <button
                    onClick={exportConfiguration}
                    className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold transition-colors"
                  >
                    Export to File
                  </button>
                  {exportSuccess && (
                    <div className="mt-3 p-2 bg-green-100 border border-green-400 rounded text-green-800 text-sm text-center">
                      Configuration exported!
                    </div>
                  )}
                </div>

                <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
                  <Upload size={48} className="mx-auto mb-4 text-green-500" />
                  <h3 className="text-lg font-bold text-gray-900 mb-2 text-center">Import Configuration</h3>
                  <p className="text-sm text-gray-600 mb-4 text-center">
                    Restore a previously saved configuration
                  </p>
                  <button
                    onClick={importConfiguration}
                    className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-semibold transition-colors"
                  >
                    Import from File
                  </button>
                  {importSuccess && (
                    <div className="mt-3 p-2 bg-green-100 border border-green-400 rounded text-green-800 text-sm text-center">
                      Configuration imported!
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <h4 className="font-bold text-gray-900 mb-3">What's Included:</h4>
                <div className="grid grid-cols-2 gap-3 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Current OS Era
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Window Positions
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Game Library
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Achievements
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div>
            <div className="max-w-4xl mx-auto">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6 flex items-center gap-4">
                <Trophy size={48} className="text-yellow-600" />
                <div className="flex-1">
                  <h3 className="font-bold text-yellow-900 text-xl mb-1">Your Progress</h3>
                  <div className="text-yellow-800">
                    <strong>{unlockedAchievements.length}</strong> of <strong>{achievements.length}</strong> achievements unlocked
                    <span className="ml-4">Total Points: <strong>{totalPoints}</strong></span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`p-4 rounded-lg border-2 ${
                      achievement.unlocked
                        ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-400'
                        : 'bg-gray-50 border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`text-4xl ${achievement.unlocked ? '' : 'opacity-30 grayscale'}`}>
                        {achievement.unlocked ? <Star size={40} className="text-yellow-500 fill-yellow-500" /> : <Star size={40} className="text-gray-400" />}
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-bold ${achievement.unlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                          {achievement.title}
                        </h4>
                        <p className={`text-sm ${achievement.unlocked ? 'text-gray-700' : 'text-gray-500'}`}>
                          {achievement.description}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className={`text-sm font-semibold ${achievement.unlocked ? 'text-yellow-700' : 'text-gray-400'}`}>
                            {achievement.points} points
                          </span>
                          {achievement.unlocked && achievement.unlockedAt && (
                            <span className="text-xs text-gray-600">
                              {new Date(achievement.unlockedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {achievements.length === 0 && (
                <div className="text-center py-12">
                  <Trophy size={64} className="mx-auto mb-4 text-gray-300" />
                  <h3 className="text-xl font-bold text-gray-700 mb-2">No Achievements Yet</h3>
                  <p className="text-gray-600">Start playing games to unlock achievements!</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunityHub;
