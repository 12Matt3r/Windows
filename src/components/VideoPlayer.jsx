import React, { useState, useEffect, useRef } from 'react';
import mediaManager from '../services/mediaManager';

const VideoPlayer = ({ onClose }) => {
  const [currentVideo, setCurrentVideo] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playlist, setPlaylist] = useState([]);
  const [selectedSubtitle, setSelectedSubtitle] = useState('');
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);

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
      setCurrentVideo(track);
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

    // Add listeners
    mediaManager.addEventListener('play', handlePlay);
    mediaManager.addEventListener('pause', handlePause);
    mediaManager.addEventListener('stop', handleStop);
    mediaManager.addEventListener('trackChange', handleTrackChange);
    mediaManager.addEventListener('progress', handleProgress);
    mediaManager.addEventListener('volumeChange', handleVolumeChange);

    // Initialize with demo videos
    const demoVideos = mediaManager.getDemoVideos();
    setPlaylist(demoVideos);

    return () => {
      // Remove listeners
      mediaManager.removeEventListener('play', handlePlay);
      mediaManager.removeEventListener('pause', handlePause);
      mediaManager.removeEventListener('stop', handleStop);
      mediaManager.removeEventListener('trackChange', handleTrackChange);
      mediaManager.removeEventListener('progress', handleProgress);
      mediaManager.removeEventListener('volumeChange', handleVolumeChange);
    };
  }, []);

  // Hide controls after inactivity
  useEffect(() => {
    if (isPlaying) {
      const resetTimer = () => {
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
        }
        setShowControls(true);
        controlsTimeoutRef.current = setTimeout(() => {
          setShowControls(false);
        }, 3000);
      };
      
      resetTimer();
      
      const handleMouseMove = () => resetTimer();
      document.addEventListener('mousemove', handleMouseMove);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
        }
      };
    }
  }, [isPlaying]);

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

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    mediaManager.seek(newTime);
  };

  const handleVolumeChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = 1 - (e.clientY - rect.top) / rect.height;
    const newVolume = Math.max(0, Math.min(1, percent));
    mediaManager.setVolume(newVolume);
  };

  const handleToggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const handleVideoSelect = (video) => {
    mediaManager.loadTrack(video);
    mediaManager.play();
  };

  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    // In a real implementation, this would adjust the playback rate
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div 
      ref={containerRef}
      className="bg-black border-2 border-[#808080] shadow-lg relative"
      style={{ width: '800px', height: '600px' }}
      onMouseMove={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Title Bar */}
      <div className={`absolute top-0 left-0 right-0 z-10 ${showControls ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
        <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-white text-xs font-bold">🎬 Video Player</span>
          </div>
          <div className="flex space-x-1">
            <button 
              className="w-4 h-4 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-[8px] font-bold hover:bg-[#a0a0a0]"
              onClick={handleToggleFullscreen}
              title="Fullscreen"
            >
              ⛶
            </button>
            <button 
              className="w-4 h-4 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-[8px] font-bold hover:bg-[#a0a0a0]"
              onClick={() => onClose()}
            >×</button>
          </div>
        </div>
      </div>

      {/* Video Display Area */}
      <div className="bg-black w-full h-full flex items-center justify-center relative">
        {currentVideo ? (
          <div className="text-white text-center">
            <div className="text-2xl mb-4">🎬</div>
            <div className="text-lg font-bold mb-2">{currentVideo.title}</div>
            <div className="text-sm text-gray-300 mb-4">{currentVideo.resolution} • {currentVideo.format}</div>
            
            {/* Demo video simulation */}
            <div className="bg-gray-800 border border-gray-600 h-64 w-96 flex items-center justify-center">
              <div className="text-4xl">▶️</div>
            </div>
            
            {/* Subtitle area */}
            {selectedSubtitle && (
              <div className="mt-4 bg-black bg-opacity-75 p-2 text-sm">
                {selectedSubtitle}
              </div>
            )}
          </div>
        ) : (
          <div className="text-gray-400 text-center">
            <div className="text-4xl mb-4">🎬</div>
            <div className="text-lg">No video loaded</div>
            <div className="text-sm">Select a video from the playlist</div>
          </div>
        )}
      </div>

      {/* Video Controls */}
      <div className={`absolute bottom-0 left-0 right-0 bg-[#c0c0c0] border-t border-[#000000] p-2 ${showControls ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
        {/* Progress Bar */}
        <div className="mb-2">
          <div className="text-xs text-white mb-1 flex justify-between">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          <div 
            className="bg-[#c0c0c0] border border-inset border-[#000000] h-4 cursor-pointer relative"
            onClick={handleSeek}
          >
            <div 
              className="bg-[#000080] h-full transition-all duration-100 relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-0 w-2 h-full bg-white border border-[#000000]"></div>
            </div>
          </div>
        </div>

        {/* Control Row */}
        <div className="flex items-center justify-between">
          {/* Left Controls */}
          <div className="flex items-center space-x-2">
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

            {/* Volume */}
            <div className="flex items-center space-x-1">
              <button 
                className="w-6 h-6 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center text-xs hover:bg-[#a0a0a0]"
                onClick={() => mediaManager.toggleMute()}
              >
                {isMuted ? '🔇' : '🔊'}
              </button>
              <div 
                className="bg-[#c0c0c0] border border-inset border-[#000000] w-3 h-6 cursor-pointer"
                onClick={handleVolumeChange}
              >
                <div 
                  className="bg-[#000080] w-full transition-all duration-100"
                  style={{ height: `${isMuted ? 0 : volume * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Center Info */}
          <div className="text-xs text-white">
            {currentVideo && (
              <div className="flex items-center space-x-4">
                <span>{currentVideo.title}</span>
                <span>Speed: {playbackSpeed}x</span>
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-2">
            {/* Playback Speed */}
            <select
              className="px-1 py-0.5 text-xs border border-[#000000] bg-[#c0c0c0]"
              value={playbackSpeed}
              onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
            >
              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1.0}>1x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2.0}>2x</option>
            </select>

            {/* Subtitles */}
            <select
              className="px-1 py-0.5 text-xs border border-[#000000] bg-[#c0c0c0]"
              value={selectedSubtitle}
              onChange={(e) => setSelectedSubtitle(e.target.value)}
            >
              <option value="">No Subtitles</option>
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
            </select>

            {/* Aspect Ratio */}
            <button 
              className="px-2 py-0.5 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
              title="Aspect Ratio"
            >
              16:9
            </button>
          </div>
        </div>
      </div>

      {/* Playlist Sidebar (when visible) */}
      <div className="absolute right-0 top-8 bottom-0 w-48 bg-[#c0c0c0] border-l border-[#000000] transform translate-x-full hover:translate-x-0 transition-transform">
        <div className="bg-[#000080] text-white px-2 py-1 text-xs font-bold">
          Playlist ({playlist.length})
        </div>
        <div className="overflow-y-auto h-full">
          {playlist.map((video, index) => (
            <div 
              key={video.id}
              className="p-2 border-b border-[#a0a0a0] cursor-pointer hover:bg-[#a0a0a0] text-xs"
              onClick={() => handleVideoSelect(video)}
            >
              <div className="font-bold text-white">{video.title}</div>
              <div className="text-gray-600">{video.resolution}</div>
              <div className="text-gray-500">{video.size}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;