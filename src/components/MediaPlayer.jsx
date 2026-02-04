import React, { useState, useEffect, useRef } from 'react';
import mediaManager from '../services/mediaManager';

const MediaPlayer = ({ onClose }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState('none');
  const [shuffleMode, setShuffleMode] = useState(false);
  const [playlist, setPlaylist] = useState([]);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [showEqualizer, setShowEqualizer] = useState(false);
  
  const progressRef = useRef(null);
  const volumeRef = useRef(null);

  useEffect(() => {
    // Event listeners
    const handlePlay = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };
    
    const handlePause = () => {
      setIsPlaying(false);
      setIsPaused(true);
    };
    
    const handleStop = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentTime(0);
    };
    
    const handleTrackChange = ({ track }) => {
      setCurrentTrack(track);
      setCurrentTime(0);
    };
    
    const handleProgress = ({ currentTime, duration }) => {
      setCurrentTime(currentTime);
      setDuration(duration);
    };
    
    const handleVolumeChange = ({ volume, isMuted }) => {
      setVolumeState(volume);
      setIsMuted(isMuted || false);
    };
    
    const handlePlaylistChange = ({ playlist }) => {
      setPlaylist(playlist);
    };

    // Add listeners
    mediaManager.addEventListener('play', handlePlay);
    mediaManager.addEventListener('pause', handlePause);
    mediaManager.addEventListener('stop', handleStop);
    mediaManager.addEventListener('trackChange', handleTrackChange);
    mediaManager.addEventListener('progress', handleProgress);
    mediaManager.addEventListener('volumeChange', handleVolumeChange);
    mediaManager.addEventListener('playlistChange', handlePlaylistChange);

    // Initialize with demo tracks
    const demoTracks = mediaManager.getDemoTracks();
    setPlaylist(demoTracks);
    mediaManager.setPlaylist(demoTracks);

    return () => {
      // Remove listeners
      mediaManager.removeEventListener('play', handlePlay);
      mediaManager.removeEventListener('pause', handlePause);
      mediaManager.removeEventListener('stop', handleStop);
      mediaManager.removeEventListener('trackChange', handleTrackChange);
      mediaManager.removeEventListener('progress', handleProgress);
      mediaManager.removeEventListener('volumeChange', handleVolumeChange);
      mediaManager.removeEventListener('playlistChange', handlePlaylistChange);
    };
  }, []);

  const handlePlayPause = () => {
    if (isPlaying) {
      mediaManager.pause();
    } else {
      mediaManager.play();
    }
  };

  const handleStop = () => {
    mediaManager.stop();
  };

  const handlePrevious = () => {
    mediaManager.previousTrack();
  };

  const handleNext = () => {
    mediaManager.nextTrack();
  };

  const handleSeek = (e) => {
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    mediaManager.seek(newTime);
  };

  const handleVolumeChange = (e) => {
    const rect = volumeRef.current.getBoundingClientRect();
    const percent = 1 - (e.clientY - rect.top) / rect.height;
    const newVolume = Math.max(0, Math.min(1, percent));
    mediaManager.setVolume(newVolume);
  };

  const handleToggleMute = () => {
    mediaManager.toggleMute();
  };

  const handleToggleRepeat = () => {
    const newMode = mediaManager.toggleRepeat();
    setRepeatMode(newMode);
  };

  const handleToggleShuffle = () => {
    const newMode = mediaManager.toggleShuffle();
    setShuffleMode(newMode);
  };

  const handleTrackSelect = (index) => {
    mediaManager.playTrack(index);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-[#c0c0c0] border-2 border-[#808080] shadow-lg" style={{ width: '480px', height: '360px' }}>
      {/* Title Bar */}
      <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-white text-xs font-bold">🎵 Media Player</span>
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

      {/* Album Art/Visualization Area */}
      <div className="flex-1 p-2">
        <div 
          className="bg-black border-2 border-inset border-[#c0c0c0] mb-2 flex items-center justify-center"
          style={{ height: '120px' }}
        >
          {currentTrack ? (
            <div className="text-center text-white">
              <div className="text-lg font-bold mb-1">{currentTrack.title}</div>
              <div className="text-sm text-gray-300">{currentTrack.artist}</div>
              <div className="text-xs text-gray-400">{currentTrack.album}</div>
            </div>
          ) : (
            <div className="text-gray-400 text-center">
              <div className="text-2xl mb-1">🎵</div>
              <div className="text-sm">No track loaded</div>
            </div>
          )}
        </div>

        {/* Media Controls */}
        <div className="bg-[#c0c0c0] border border-[#000000] p-2 mb-2">
          <div className="flex items-center space-x-2 mb-2">
            {/* Playback Controls */}
            <div className="flex items-center space-x-1">
              <button 
                className="w-6 h-6 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-xs hover:bg-[#a0a0a0]"
                onClick={handlePrevious}
                title="Previous"
              >
                ⏮
              </button>
              <button 
                className="w-6 h-6 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-xs hover:bg-[#a0a0a0]"
                onClick={handlePlayPause}
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? '⏸' : '▶️'}
              </button>
              <button 
                className="w-6 h-6 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-xs hover:bg-[#a0a0a0]"
                onClick={handleStop}
                title="Stop"
              >
                ⏹️
              </button>
              <button 
                className="w-6 h-6 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-xs hover:bg-[#a0a0a0]"
                onClick={handleNext}
                title="Next"
              >
                ⏭️
              </button>
            </div>

            {/* Progress Bar */}
            <div className="flex-1 mx-2">
              <div className="text-xs mb-1">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
              <div 
                ref={progressRef}
                className="bg-[#c0c0c0] border border-inset border-[#000000] h-3 cursor-pointer"
                onClick={handleSeek}
              >
                <div 
                  className="bg-[#000080] h-full transition-all duration-100"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            {/* Volume Control */}
            <div className="flex items-center space-x-1">
              <button 
                className="w-6 h-6 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-xs hover:bg-[#a0a0a0]"
                onClick={handleToggleMute}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? '🔇' : '🔊'}
              </button>
              <div 
                ref={volumeRef}
                className="bg-[#c0c0c0] border border-inset border-[#000000] w-3 h-8 cursor-pointer"
                onClick={handleVolumeChange}
              >
                <div 
                  className="bg-[#000080] w-full transition-all duration-100"
                  style={{ height: `${volume * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Mode Controls */}
          <div className="flex items-center justify-between">
            <div className="flex space-x-2">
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
            </div>
            
            <div className="flex space-x-1">
              <button 
                className="px-2 py-1 text-xs border border-[#000000] hover:bg-[#a0a0a0] bg-[#c0c0c0]"
                onClick={() => setShowPlaylist(!showPlaylist)}
              >
                Playlist
              </button>
              <button 
                className="px-2 py-1 text-xs border border-[#000000] hover:bg-[#a0a0a0] bg-[#c0c0c0]"
                onClick={() => setShowEqualizer(!showEqualizer)}
              >
                EQ
              </button>
            </div>
          </div>
        </div>

        {/* Playlist Display */}
        {showPlaylist && (
          <div className="bg-white border border-[#000000] h-32 overflow-y-auto">
            <div className="bg-[#000080] text-white px-2 py-1 text-xs font-bold">
              Playlist ({playlist.length} tracks)
            </div>
            {playlist.map((track, index) => (
              <div 
                key={track.id}
                className={`px-2 py-1 text-xs cursor-pointer hover:bg-[#000080] hover:text-white ${
                  currentTrack?.id === track.id ? 'bg-[#000080] text-white' : ''
                }`}
                onClick={() => handleTrackSelect(index)}
              >
                <div className="font-bold">{track.title}</div>
                <div className="text-gray-600">{track.artist}</div>
              </div>
            ))}
          </div>
        )}

        {/* Equalizer Display */}
        {showEqualizer && (
          <div className="bg-white border border-[#000000] h-16 flex items-center justify-center">
            <div className="text-xs text-gray-600">10-Band Equalizer</div>
            {/* Placeholder for equalizer visualization */}
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t border-[#808080] px-2 py-1 text-xs">
        <div className="flex justify-between">
          <span>
            {isPlaying ? 'Playing' : isPaused ? 'Paused' : 'Stopped'} 
            {currentTrack ? ` - ${currentTrack.title}` : ''}
          </span>
          <span>{Math.round(volume * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default MediaPlayer;