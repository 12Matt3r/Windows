import React, { useState, useEffect } from 'react';
import mediaManager from '../services/mediaManager';

const VirtualCDPlayer = ({ onClose }) => {
  const [currentCD, setCurrentCD] = useState(null);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const [trackTime, setTrackTime] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState('none'); // none, one, all
  const [shuffleMode, setShuffleMode] = useState(false);
  const [cdLibrary, setCdLibrary] = useState([]);
  const [cddbInfo, setCddbInfo] = useState(null);
  const [playMode, setPlayMode] = useState('normal'); // normal, shuffle, intro

  useEffect(() => {
    // Load demo CDs
    const demoCDs = [
      {
        id: 'cd_001',
        title: 'Greatest Hits',
        artist: 'Classic Rock Collection',
        genre: 'Rock',
        year: 1995,
        totalTracks: 12,
        totalDuration: '48:32',
        cover: '💿',
        tracks: [
          { number: 1, title: 'Sweet Home Alabama', duration: 232, artist: 'Lynyrd Skynyrd' },
          { number: 2, title: 'Hotel California', duration: 391, artist: 'Eagles' },
          { number: 3, title: 'Stairway to Heaven', duration: 482, artist: 'Led Zeppelin' },
          { number: 4, title: 'Bohemian Rhapsody', duration: 354, artist: 'Queen' },
          { number: 5, title: 'Imagine', duration: 183, artist: 'John Lennon' },
          { number: 6, title: 'Born to Run', duration: 279, artist: 'Bruce Springsteen' },
          { number: 7, title: 'Don\'t Stop Believin\'', duration: 251, artist: 'Journey' },
          { number: 8, title: 'Like a Rolling Stone', duration: 366, artist: 'Bob Dylan' },
          { number: 9, title: 'Purple Haze', duration: 169, artist: 'Jimi Hendrix' },
          { number: 10, title: 'Good Vibrations', duration: 220, artist: 'The Beach Boys' }
        ]
      },
      {
        id: 'cd_002',
        title: 'Jazz Classics Vol. 1',
        artist: 'Various Artists',
        genre: 'Jazz',
        year: 1988,
        totalTracks: 8,
        totalDuration: '65:15',
        cover: '💿',
        tracks: [
          { number: 1, title: 'Take Five', duration: 324, artist: 'Dave Brubeck Quartet' },
          { number: 2, title: 'What a Wonderful World', duration: 138, artist: 'Louis Armstrong' },
          { number: 3, title: 'All The Things You Are', duration: 456, artist: 'Charlie Parker' },
          { number: 4, title: 'Misty', duration: 189, artist: 'Erroll Garner' },
          { number: 5, title: 'Round Midnight', duration: 298, artist: 'Thelonious Monk' },
          { number: 6, title: 'Autumn Leaves', duration: 412, artist: 'Cannonball Adderley' }
        ]
      },
      {
        id: 'cd_003',
        title: 'Windows 97 System Sounds',
        artist: 'Microsoft',
        genre: 'System',
        year: 1997,
        totalTracks: 15,
        totalDuration: '8:42',
        cover: '💿',
        tracks: [
          { number: 1, title: 'Windows Startup', duration: 12, artist: 'Microsoft' },
          { number: 2, title: 'Windows Shutdown', duration: 8, artist: 'Microsoft' },
          { number: 3, title: 'Error Sound', duration: 1, artist: 'Microsoft' },
          { number: 4, title: 'Critical Stop', duration: 2, artist: 'Microsoft' },
          { number: 5, title: 'Exclamation', duration: 2, artist: 'Microsoft' }
        ]
      }
    ];
    
    setCdLibrary(demoCDs);

    // Event listeners
    const handlePlay = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };
    
    const handlePause = () => {
      setIsPlaying(false);
      setIsPaused(true);
    };
    
    const handleVolumeChange = ({ volume, isMuted }) => {
      setVolumeState(volume);
      setIsMuted(isMuted || false);
    };

    mediaManager.addEventListener('play', handlePlay);
    mediaManager.addEventListener('pause', handlePause);
    mediaManager.addEventListener('volumeChange', handleVolumeChange);

    return () => {
      mediaManager.removeEventListener('play', handlePlay);
      mediaManager.removeEventListener('pause', handlePause);
      mediaManager.removeEventListener('volumeChange', handleVolumeChange);
    };
  }, []);

  const loadCD = (cd) => {
    setCurrentCD(cd);
    setCurrentTrack(0);
    setTotalTime(cd.tracks.length > 0 ? cd.tracks.reduce((sum, track) => sum + track.duration, 0) : 0);
    setTrackTime(0);
    setCddbInfo(null);
    
    // Simulate CDDB lookup
    setTimeout(() => {
      setCddbInfo({
        discId: 'abcd1234',
        revision: 1,
        submitter: 'Music Database',
        submitted: '2024-01-15'
      });
    }, 1000);
  };

  const playTrack = (trackIndex) => {
    if (!currentCD || trackIndex >= currentCD.tracks.length) return;
    
    setCurrentTrack(trackIndex);
    const track = currentCD.tracks[trackIndex];
    
    mediaManager.loadTrack({
      id: `cd_${currentCD.id}_track_${track.number}`,
      title: track.title,
      artist: track.artist,
      duration: track.duration
    });
    
    mediaManager.play();
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      mediaManager.pause();
    } else {
      mediaManager.play();
    }
  };

  const handleStop = () => {
    mediaManager.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setTrackTime(0);
  };

  const handleNextTrack = () => {
    if (!currentCD) return;
    
    let nextTrack = currentTrack + 1;
    if (shuffleMode) {
      nextTrack = Math.floor(Math.random() * currentCD.tracks.length);
    } else if (nextTrack >= currentCD.tracks.length) {
      if (repeatMode === 'all') {
        nextTrack = 0;
      } else {
        return; // End of CD
      }
    }
    
    playTrack(nextTrack);
  };

  const handlePreviousTrack = () => {
    if (!currentCD) return;
    
    let prevTrack = currentTrack - 1;
    if (prevTrack < 0) {
      if (repeatMode === 'all') {
        prevTrack = currentCD.tracks.length - 1;
      } else {
        return;
      }
    }
    
    playTrack(prevTrack);
  };

  const handleToggleMute = () => {
    mediaManager.toggleMute();
  };

  const handleVolumeChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = 1 - (e.clientY - rect.top) / rect.height;
    const newVolume = Math.max(0, Math.min(1, percent));
    mediaManager.setVolume(newVolume);
  };

  const handleToggleRepeat = () => {
    const modes = ['none', 'one', 'all'];
    const currentIndex = modes.indexOf(repeatMode);
    const newMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(newMode);
    return newMode;
  };

  const handleToggleShuffle = () => {
    setShuffleMode(!shuffleMode);
    return !shuffleMode;
  };

  const ejectCD = () => {
    handleStop();
    setCurrentCD(null);
    setCurrentTrack(0);
    setCddbInfo(null);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTrackTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#c0c0c0] border-2 border-[#808080] shadow-lg" style={{ width: '640px', height: '520px' }}>
      {/* Title Bar */}
      <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-white text-xs font-bold">💿 Virtual CD Player</span>
        </div>
        <div className="flex space-x-1">
          <button 
            className="w-4 h-4 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-[8px] font-bold hover:bg-[#a0a0a0]"
            onClick={() => onClose()}
          >×</button>
        </div>
      </div>

      {/* Menu Bar */}
      <div className="bg-[#c0c0c0] border-b border-[#808080] px-2 py-1">
        <div className="flex space-x-4 text-xs">
          <span className="cursor-pointer hover:underline">File</span>
          <span className="cursor-pointer hover:underline">Edit</span>
          <span className="cursor-pointer hover:underline">View</span>
          <span className="cursor-pointer hover:underline">Help</span>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left Panel - CD Display */}
        <div className="w-1/2 p-4">
          <div className="bg-white border border-[#000000] p-4 h-full">
            <div className="text-center">
              {/* CD Display */}
              <div className="w-32 h-32 mx-auto mb-4 bg-gradient-radial from-gray-300 to-gray-500 rounded-full border-4 border-gray-600 flex items-center justify-center relative">
                <div className="text-4xl">{currentCD?.cover || '💿'}</div>
                
                {/* Track indicator */}
                {currentCD && (
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded">
                    {currentTrack + 1}
                  </div>
                )}
                
                {/* Spinning animation when playing */}
                {isPlaying && (
                  <div className="absolute inset-0 rounded-full border-4 border-blue-500 animate-spin"></div>
                )}
              </div>

              {/* CD Info */}
              {currentCD ? (
                <div>
                  <div className="font-bold text-sm mb-1">{currentCD.title}</div>
                  <div className="text-xs text-gray-600 mb-1">{currentCD.artist}</div>
                  <div className="text-xs text-gray-500 mb-2">
                    {currentCD.genre} • {currentCD.year} • {currentCD.totalTracks} tracks
                  </div>
                  
                  {/* CDDB Info */}
                  {cddbInfo && (
                    <div className="text-xs text-gray-500 border-t border-gray-300 pt-2 mt-2">
                      CDDB ID: {cddbInfo.discId}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-gray-500 text-sm">
                  No CD loaded
                </div>
              )}

              {/* Eject Button */}
              {currentCD && (
                <button 
                  className="mt-4 px-3 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                  onClick={ejectCD}
                >
                  ⏏️ Eject CD
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Controls and Track List */}
        <div className="w-1/2 p-4 space-y-4">
          {/* Transport Controls */}
          <div className="bg-white border border-[#000000] p-3">
            <div className="text-center mb-3">
              <div className="text-lg font-mono">
                {isPlaying ? formatTrackTime(trackTime) : '00:00'}
              </div>
              {currentCD && currentCD.tracks[currentTrack] && (
                <div className="text-xs text-gray-600">
                  Track {currentTrack + 1} of {currentCD.tracks.length}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center space-x-2 mb-3">
              <button 
                className="w-8 h-8 border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0] flex items-center justify-center"
                onClick={handlePreviousTrack}
                disabled={!currentCD}
                title="Previous Track"
              >
                ⏮
              </button>
              
              <button 
                className={`w-12 h-12 border-2 border-[#000000] flex items-center justify-center text-lg ${
                  isPlaying ? 'bg-blue-500 text-white' : 'bg-[#c0c0c0] hover:bg-[#a0a0a0]'
                }`}
                onClick={handlePlayPause}
                disabled={!currentCD}
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? '⏸' : '▶️'}
              </button>
              
              <button 
                className="w-8 h-8 border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0] flex items-center justify-center"
                onClick={handleStop}
                disabled={!currentCD}
                title="Stop"
              >
                ⏹️
              </button>
              
              <button 
                className="w-8 h-8 border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0] flex items-center justify-center"
                onClick={handleNextTrack}
                disabled={!currentCD}
                title="Next Track"
              >
                ⏭️
              </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center justify-center space-x-2">
              <button 
                className="w-6 h-6 border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0] flex items-center justify-center text-xs"
                onClick={handleToggleMute}
              >
                {isMuted ? '🔇' : '🔊'}
              </button>
              <div 
                className="bg-[#c0c0c0] border border-inset border-[#000000] w-3 h-8 cursor-pointer"
                onClick={handleVolumeChange}
              >
                <div 
                  className="bg-[#000080] w-full transition-all duration-100"
                  style={{ height: `${isMuted ? 0 : volume * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Playback Options */}
          <div className="bg-white border border-[#000000] p-3">
            <div className="flex justify-center space-x-2">
              <button 
                className={`px-2 py-1 text-xs border border-[#000000] hover:bg-[#a0a0a0] ${
                  repeatMode !== 'none' ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
                }`}
                onClick={handleToggleRepeat}
                title={`Repeat: ${repeatMode}`}
              >
                🔁 {repeatMode !== 'none' ? repeatMode : ''}
              </button>
              
              <button 
                className={`px-2 py-1 text-xs border border-[#000000] hover:bg-[#a0a0a0] ${
                  shuffleMode ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
                }`}
                onClick={handleToggleShuffle}
                title="Shuffle"
              >
                🔀
              </button>
              
              <select 
                className="px-1 py-0.5 text-xs border border-[#000000] bg-[#c0c0c0]"
                value={playMode}
                onChange={(e) => setPlayMode(e.target.value)}
              >
                <option value="normal">Normal</option>
                <option value="intro">Intro Scan</option>
                <option value="random">Random</option>
              </select>
            </div>
          </div>

          {/* CD Library */}
          <div className="bg-white border border-[#000000] flex-1">
            <div className="bg-[#000080] text-white px-2 py-1 text-xs font-bold">
              CD Library ({cdLibrary.length})
            </div>
            <div className="overflow-y-auto h-32">
              {cdLibrary.map((cd) => (
                <div 
                  key={cd.id}
                  className={`p-2 border-b border-[#c0c0c0] cursor-pointer hover:bg-[#e0e0ff] text-xs ${
                    currentCD?.id === cd.id ? 'bg-[#000080] text-white' : ''
                  }`}
                  onClick={() => loadCD(cd)}
                >
                  <div className="font-bold">{cd.title}</div>
                  <div className="text-gray-600">{cd.artist}</div>
                  <div className="text-gray-500">
                    {cd.totalTracks} tracks • {cd.totalDuration}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Track List */}
      {currentCD && (
        <div className="border-t border-[#808080] h-40">
          <div className="bg-[#c0c0c0] border-b border-[#808080] px-2 py-1 text-xs font-bold">
            Track List: {currentCD.title}
          </div>
          <div className="bg-white h-full overflow-y-auto">
            {currentCD.tracks.map((track, index) => (
              <div 
                key={track.number}
                className={`grid grid-cols-4 border-b border-[#c0c0c0] p-2 text-xs cursor-pointer hover:bg-[#e0e0ff] ${
                  currentTrack === index && isPlaying ? 'bg-[#000080] text-white' : ''
                }`}
                onClick={() => playTrack(index)}
              >
                <div className="font-bold">{track.number}</div>
                <div className="truncate">{track.title}</div>
                <div className="truncate">{track.artist}</div>
                <div className="text-right">{formatTrackTime(track.duration)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t border-[#808080] px-2 py-1 text-xs">
        <div className="flex justify-between">
          <span>
            {currentCD ? `CD: ${currentCD.title}` : 'No CD loaded'}
            {currentCD && currentCD.tracks[currentTrack] && ` • ${currentCD.tracks[currentTrack].title}`}
          </span>
          <span>
            Volume: {Math.round(volume * 100)}% • {cdLibrary.length} CDs in library
          </span>
        </div>
      </div>
    </div>
  );
};

export default VirtualCDPlayer;