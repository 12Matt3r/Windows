import { useState, useEffect } from 'react';

interface DesktopSnapshot {
  id: string;
  timestamp: Date;
  title: string;
  description: string;
  windowsCount: number;
  preview: string;
}

const TimeMachine = ({ onRestore }: { onRestore?: (snapshotId: string) => void }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedSnapshot, setSelectedSnapshot] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  // Sample snapshots
  const [snapshots, setSnapshots] = useState<DesktopSnapshot[]>([
    {
      id: '1',
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 min ago
      title: 'Gaming Session',
      description: 'Playing NES games in emulator',
      windowsCount: 2,
      preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
      title: 'Web Browsing',
      description: 'Internet Explorer + Outlook Express open',
      windowsCount: 3,
      preview: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      title: 'Fresh Start',
      description: 'Clean desktop, no windows open',
      windowsCount: 0,
      preview: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      title: 'Work Session',
      description: 'Control Panel + Program Compatibility',
      windowsCount: 4,
      preview: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    },
    {
      id: '5',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      title: 'IRC Chat',
      description: 'Chatting on #windows97 channel',
      windowsCount: 2,
      preview: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimeDiff = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    return `${days} days ago`;
  };

  const handleCreateSnapshot = () => {
    const newSnapshot: DesktopSnapshot = {
      id: Date.now().toString(),
      timestamp: new Date(),
      title: `Snapshot ${snapshots.length + 1}`,
      description: 'Current desktop state',
      windowsCount: Math.floor(Math.random() * 5),
      preview: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    };
    setSnapshots([newSnapshot, ...snapshots]);
  };

  const handleToggleRecording = () => {
    setIsRecording(!isRecording);
  };

  return (
    <div className="flex h-full bg-gradient-to-br from-gray-900 to-indigo-900 text-white">
      {/* Timeline Sidebar */}
      <div className="w-80 bg-black/30 backdrop-blur-sm border-r border-indigo-500/30 p-4 overflow-y-auto">
        <div className="mb-6">
          <div className="font-bold text-xl mb-2 text-cyan-300">Time Machine</div>
          <div className="text-xs text-gray-400">Desktop History & Playback</div>
        </div>

        {/* Recording Controls */}
        <div className="mb-6 p-4 bg-indigo-900/50 rounded-lg border border-indigo-500/30">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-sm font-bold">Auto-Record</div>
              <div className="text-xs text-gray-400">Capture desktop changes</div>
            </div>
            <button
              onClick={handleToggleRecording}
              className={`px-3 py-1 rounded ${
                isRecording ? 'bg-red-600' : 'bg-gray-700'
              }`}
            >
              {isRecording ? 'Recording...' : 'Off'}
            </button>
          </div>
          {isRecording && (
            <div className="flex items-center gap-2 text-xs text-red-400">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              Recording every desktop action
            </div>
          )}
        </div>

        {/* Snapshot List */}
        <div className="mb-4">
          <div className="text-xs font-bold text-gray-400 mb-2">TIMELINE</div>
          <div className="space-y-2">
            {snapshots.map((snapshot) => (
              <div
                key={snapshot.id}
                onClick={() => setSelectedSnapshot(snapshot.id)}
                className={`p-3 rounded-lg cursor-pointer transition-all ${
                  selectedSnapshot === snapshot.id
                    ? 'bg-cyan-600 border-2 border-cyan-400'
                    : 'bg-indigo-900/30 border-2 border-transparent hover:border-indigo-500'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div
                    className="w-12 h-12 rounded flex-shrink-0"
                    style={{ background: snapshot.preview }}
                  ></div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{snapshot.title}</div>
                    <div className="text-xs text-gray-400 truncate">
                      {snapshot.description}
                    </div>
                    <div className="text-xs text-cyan-400 mt-1">
                      {formatTimeDiff(snapshot.timestamp)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <button
          onClick={handleCreateSnapshot}
          className="w-full px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg font-semibold hover:from-cyan-700 hover:to-blue-700 transition-all"
        >
          Create Snapshot Now
        </button>
      </div>

      {/* Main View */}
      <div className="flex-1 flex flex-col">
        {/* Control Bar */}
        <div className="bg-black/30 backdrop-blur-sm border-b border-indigo-500/30 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-lg font-bold">
                {selectedSnapshot
                  ? snapshots.find((s) => s.id === selectedSnapshot)?.title
                  : 'Select a snapshot to view'}
              </div>
              {selectedSnapshot && (
                <div className="text-sm text-gray-400">
                  {snapshots.find((s) => s.id === selectedSnapshot)?.timestamp.toLocaleString()}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                disabled={!selectedSnapshot}
                onClick={() => selectedSnapshot && onRestore?.(selectedSnapshot)}
                className="px-4 py-2 bg-green-600 rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Restore
              </button>
              <button
                disabled={!selectedSnapshot}
                className="px-4 py-2 bg-red-600 rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Delete
              </button>
            </div>
          </div>

          {/* Playback Controls */}
          {selectedSnapshot && (
            <div className="flex items-center gap-4">
              <button className="p-2 bg-indigo-700 rounded hover:bg-indigo-600">
                ⏮
              </button>
              <button className="p-2 bg-indigo-700 rounded hover:bg-indigo-600">
                ⏪
              </button>
              <button className="p-3 bg-cyan-600 rounded-lg hover:bg-cyan-500">
                ▶ Play
              </button>
              <button className="p-2 bg-indigo-700 rounded hover:bg-indigo-600">
                ⏩
              </button>
              <button className="p-2 bg-indigo-700 rounded hover:bg-indigo-600">
                ⏭
              </button>
              <div className="flex-1"></div>
              <div className="flex items-center gap-2">
                <span className="text-sm">Speed:</span>
                <select
                  value={playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                  className="bg-indigo-900 border border-indigo-700 rounded px-2 py-1 text-sm"
                >
                  <option value={0.5}>0.5x</option>
                  <option value={1}>1x</option>
                  <option value={2}>2x</option>
                  <option value={4}>4x</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Preview Area */}
        <div className="flex-1 p-6 overflow-auto">
          {selectedSnapshot ? (
            <div className="space-y-4">
              {/* Snapshot Preview */}
              <div className="bg-black/20 rounded-lg p-6 border border-indigo-500/30">
                <div
                  className="w-full h-96 rounded-lg flex items-center justify-center text-2xl font-bold"
                  style={{
                    background: snapshots.find((s) => s.id === selectedSnapshot)?.preview,
                  }}
                >
                  Desktop Preview
                </div>
              </div>

              {/* Snapshot Details */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-black/20 rounded-lg p-4 border border-indigo-500/30">
                  <div className="text-xs text-gray-400 mb-1">Windows Open</div>
                  <div className="text-2xl font-bold text-cyan-400">
                    {snapshots.find((s) => s.id === selectedSnapshot)?.windowsCount}
                  </div>
                </div>
                <div className="bg-black/20 rounded-lg p-4 border border-indigo-500/30">
                  <div className="text-xs text-gray-400 mb-1">Time</div>
                  <div className="text-2xl font-bold text-cyan-400">
                    {formatTimeDiff(
                      snapshots.find((s) => s.id === selectedSnapshot)?.timestamp || new Date()
                    )}
                  </div>
                </div>
                <div className="bg-black/20 rounded-lg p-4 border border-indigo-500/30">
                  <div className="text-xs text-gray-400 mb-1">Size</div>
                  <div className="text-2xl font-bold text-cyan-400">
                    {Math.floor(Math.random() * 10 + 1)} MB
                  </div>
                </div>
              </div>

              {/* Actions History */}
              <div className="bg-black/20 rounded-lg p-4 border border-indigo-500/30">
                <div className="font-bold mb-3">Actions in this snapshot</div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Opened Game Library
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    Launched ROM Emulator
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    Loaded game file
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    Played for 15 minutes
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-gray-500">
                <div className="text-4xl mb-4">⏱</div>
                <div className="text-xl font-bold mb-2">No snapshot selected</div>
                <div className="text-sm">
                  Select a snapshot from the timeline to view or restore it
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimeMachine;
