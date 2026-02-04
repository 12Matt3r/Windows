import { useState, useEffect } from 'react';
import mediaManager from '../services/mediaManager';

/**
 * React hook for multimedia functionality
 * Provides easy access to media player, library management, and playback controls
 */
export const useMultimedia = () => {
  // Playback state
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  
  // Playlist state
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [repeatMode, setRepeatModeState] = useState('none');
  const [shuffleMode, setShuffleModeState] = useState(false);
  
  // Library state
  const [musicLibrary, setMusicLibrary] = useState([]);
  const [videoLibrary, setVideoLibrary] = useState([]);
  const [playlists, setPlaylists] = useState({});
  const [radioStations, setRadioStations] = useState([]);
  
  // Component visibility
  const [showMediaPlayer, setShowMediaPlayer] = useState(false);
  const [showMusicLibrary, setShowMusicLibrary] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showPhotoGallery, setShowPhotoGallery] = useState(false);
  const [showInternetRadio, setShowInternetRadio] = useState(false);
  const [showSoundRecorder, setShowSoundRecorder] = useState(false);
  const [showMediaConverter, setShowMediaConverter] = useState(false);
  const [showVirtualCDPlayer, setShowVirtualCDPlayer] = useState(false);

  // Initialize event listeners
  useEffect(() => {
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
      // Update current index if track is in playlist
      const index = playlist.findIndex(t => t.id === track.id);
      if (index !== -1) {
        setCurrentIndex(index);
      }
    };
    
    const handleProgress = ({ currentTime, duration }) => {
      setCurrentTime(currentTime);
      setDuration(duration);
    };
    
    const handleVolumeChange = ({ volume, isMuted }) => {
      setVolume(volume);
      setIsMuted(isMuted || false);
    };
    
    const handlePlaylistChange = ({ playlist }) => {
      setPlaylist(playlist);
    };
    
    const handleLibraryUpdate = ({ type, tracks }) => {
      if (type === 'music') {
        setMusicLibrary(tracks);
      } else if (type === 'video') {
        setVideoLibrary(tracks);
      }
    };

    // Add event listeners
    mediaManager.addEventListener('play', handlePlay);
    mediaManager.addEventListener('pause', handlePause);
    mediaManager.addEventListener('stop', handleStop);
    mediaManager.addEventListener('trackChange', handleTrackChange);
    mediaManager.addEventListener('progress', handleProgress);
    mediaManager.addEventListener('volumeChange', handleVolumeChange);
    mediaManager.addEventListener('playlistChange', handlePlaylistChange);
    mediaManager.addEventListener('libraryUpdate', handleLibraryUpdate);

    // Initialize data
    const initData = async () => {
      // Load music and video libraries
      const music = await mediaManager.scanMusicDirectory('/music');
      const videos = await mediaManager.scanVideoDirectory('/videos');
      
      // Load saved playlists
      const savedPlaylists = mediaManager.getPlaylists();
      const playlistsObj = {};
      savedPlaylists.forEach(name => {
        playlistsObj[name] = mediaManager.loadPlaylist(name);
      });
      setPlaylists(playlistsObj);
      
      // Load radio stations
      const stations = mediaManager.getRadioStations();
      setRadioStations(stations);
    };
    
    initData();

    return () => {
      // Remove event listeners
      mediaManager.removeEventListener('play', handlePlay);
      mediaManager.removeEventListener('pause', handlePause);
      mediaManager.removeEventListener('stop', handleStop);
      mediaManager.removeEventListener('trackChange', handleTrackChange);
      mediaManager.removeEventListener('progress', handleProgress);
      mediaManager.removeEventListener('volumeChange', handleVolumeChange);
      mediaManager.removeEventListener('playlistChange', handlePlaylistChange);
      mediaManager.removeEventListener('libraryUpdate', handleLibraryUpdate);
    };
  }, [playlist]);

  // Playback control functions
  const play = () => mediaManager.play();
  const pause = () => mediaManager.pause();
  const stop = () => mediaManager.stop();
  
  const nextTrack = () => {
    mediaManager.nextTrack();
    setCurrentIndex(prev => prev + 1);
  };
  
  const previousTrack = () => {
    mediaManager.previousTrack();
    setCurrentIndex(prev => prev - 1);
  };

  const seek = (time) => mediaManager.seek(time);
  
  const setVolumeLevel = (volume) => mediaManager.setVolume(volume);
  const toggleMute = () => mediaManager.toggleMute();
  
  const toggleRepeat = () => {
    const newMode = mediaManager.toggleRepeat();
    setRepeatModeState(newMode);
    return newMode;
  };
  
  const toggleShuffle = () => {
    const newMode = mediaManager.toggleShuffle();
    setShuffleModeState(newMode);
    return newMode;
  };

  // Track and playlist management
  const loadTrack = (track) => {
    mediaManager.loadTrack(track);
  };

  const playTrack = (track) => {
    mediaManager.loadTrack(track);
    mediaManager.play();
    
    // Update current index
    const index = playlist.findIndex(t => t.id === track.id);
    if (index !== -1) {
      setCurrentIndex(index);
    }
  };

  const setCurrentPlaylist = (tracks) => {
    mediaManager.setPlaylist(tracks);
    setPlaylist(tracks);
    setCurrentIndex(0);
  };

  const addToPlaylist = (track) => {
    mediaManager.addToPlaylist(track);
  };

  const removeFromPlaylist = (index) => {
    mediaManager.removeFromPlaylist(index);
  };

  // Library management
  const scanMusicDirectory = async (directory) => {
    const tracks = await mediaManager.scanMusicDirectory(directory);
    setMusicLibrary(tracks);
    return tracks;
  };

  const scanVideoDirectory = async (directory) => {
    const videos = await mediaManager.scanVideoDirectory(directory);
    setVideoLibrary(videos);
    return videos;
  };

  const savePlaylist = (name, tracks) => {
    mediaManager.savePlaylist(name, tracks);
    setPlaylists(prev => ({
      ...prev,
      [name]: tracks
    }));
  };

  const loadPlaylist = (name) => {
    const tracks = mediaManager.loadPlaylist(name);
    setCurrentPlaylist(tracks);
    return tracks;
  };

  const deletePlaylist = (name) => {
    mediaManager.deletePlaylist(name);
    setPlaylists(prev => {
      const newPlaylists = { ...prev };
      delete newPlaylists[name];
      return newPlaylists;
    });
  };

  // Radio station management
  const addRadioStation = (station) => {
    mediaManager.addRadioStation(station);
    setRadioStations(prev => [...prev, station]);
  };

  // Utility functions
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    return duration > 0 ? (currentTime / duration) * 100 : 0;
  };

  const isCurrentTrack = (track) => {
    return currentTrack?.id === track.id;
  };

  const canPlayNext = () => {
    return playlist.length > 1 || (currentIndex < playlist.length - 1);
  };

  const canPlayPrevious = () => {
    return playlist.length > 1 || currentIndex > 0;
  };

  // Component visibility functions
  const openMediaPlayer = () => setShowMediaPlayer(true);
  const openMusicLibrary = () => setShowMusicLibrary(true);
  const openVideoPlayer = () => setShowVideoPlayer(true);
  const openPhotoGallery = () => setShowPhotoGallery(true);
  const openInternetRadio = () => setShowInternetRadio(true);
  const openSoundRecorder = () => setShowSoundRecorder(true);
  const openMediaConverter = () => setShowMediaConverter(true);
  const openVirtualCDPlayer = () => setShowVirtualCDPlayer(true);

  const closeAllMultimedia = () => {
    setShowMediaPlayer(false);
    setShowMusicLibrary(false);
    setShowVideoPlayer(false);
    setShowPhotoGallery(false);
    setShowInternetRadio(false);
    setShowSoundRecorder(false);
    setShowMediaConverter(false);
    setShowVirtualCDPlayer(false);
  };

  return {
    // Playback state
    currentTrack,
    isPlaying,
    isPaused,
    currentTime,
    duration,
    volume,
    isMuted,
    
    // Playlist state
    playlist,
    currentIndex,
    repeatMode,
    shuffleMode,
    
    // Library state
    musicLibrary,
    videoLibrary,
    playlists,
    radioStations,
    
    // Component visibility
    showMediaPlayer,
    showMusicLibrary,
    showVideoPlayer,
    showPhotoGallery,
    showInternetRadio,
    showSoundRecorder,
    showMediaConverter,
    showVirtualCDPlayer,
    
    // Playback controls
    play,
    pause,
    stop,
    nextTrack,
    previousTrack,
    seek,
    setVolumeLevel,
    toggleMute,
    toggleRepeat,
    toggleShuffle,
    
    // Track and playlist management
    loadTrack,
    playTrack,
    setCurrentPlaylist,
    addToPlaylist,
    removeFromPlaylist,
    
    // Library management
    scanMusicDirectory,
    scanVideoDirectory,
    savePlaylist,
    loadPlaylist,
    deletePlaylist,
    
    // Radio management
    addRadioStation,
    
    // Component controls
    openMediaPlayer,
    openMusicLibrary,
    openVideoPlayer,
    openPhotoGallery,
    openInternetRadio,
    openSoundRecorder,
    openMediaConverter,
    openVirtualCDPlayer,
    closeAllMultimedia,
    
    // Utility functions
    formatTime,
    getProgress,
    isCurrentTrack,
    canPlayNext,
    canPlayPrevious
  };
};

export default useMultimedia;