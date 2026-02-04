/**
 * Media Manager Service - Core multimedia functionality for Windows 97 Ultimate
 * Manages audio/video playback, playlists, media library, and conversions
 */

class MediaManager {
  constructor() {
    this.currentTrack = null;
    this.currentPlaylist = [];
    this.isPlaying = false;
    this.isPaused = false;
    this.currentTime = 0;
    this.duration = 0;
    this.volume = 0.7;
    this.isMuted = false;
    this.repeatMode = 'none'; // none, one, all
    this.shuffleMode = false;
    
    // Media library
    this.musicLibrary = [];
    this.videoLibrary = [];
    this.playlists = {};
    this.favoriteStations = [];
    
    // Audio context for playback
    this.audioContext = null;
    this.currentSource = null;
    this.gainNode = null;
    
    // Event listeners
    this.listeners = {
      'play': [],
      'pause': [],
      'stop': [],
      'trackChange': [],
      'progress': [],
      'volumeChange': [],
      'playlistChange': [],
      'libraryUpdate': []
    };
    
    // Initialize audio context
    this.initAudioContext();
    
    // Load saved data
    this.loadSavedData();
  }
  
  async initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.value = this.volume;
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
    }
  }
  
  // Event system
  addEventListener(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }
  
  removeEventListener(event, callback) {
    if (this.listeners[event]) {
      const index = this.listeners[event].indexOf(callback);
      if (index > -1) {
        this.listeners[event].splice(index, 1);
      }
    }
  }
  
  emit(event, data = {}) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }
  
  // Core playback controls
  async loadTrack(track) {
    try {
      this.currentTrack = track;
      this.currentTime = 0;
      this.isPlaying = false;
      this.isPaused = false;
      
      if (this.currentSource) {
        this.currentSource.stop();
      }
      
      if (this.audioContext && track.url) {
        this.currentSource = this.audioContext.createBufferSource();
        // For demo purposes, we'll simulate loading
        this.duration = track.duration || 180; // Default 3 minutes
      }
      
      this.emit('trackChange', { track });
      return true;
    } catch (error) {
      console.error('Failed to load track:', error);
      return false;
    }
  }
  
  async play() {
    if (!this.currentTrack) {
      console.warn('No track loaded');
      return false;
    }
    
    try {
      if (this.audioContext && this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      this.isPlaying = true;
      this.isPaused = false;
      this.startProgressTimer();
      this.emit('play');
      return true;
    } catch (error) {
      console.error('Failed to play:', error);
      return false;
    }
  }
  
  pause() {
    if (this.isPlaying) {
      this.isPlaying = false;
      this.isPaused = true;
      this.stopProgressTimer();
      this.emit('pause');
    }
  }
  
  stop() {
    this.isPlaying = false;
    this.isPaused = false;
    this.currentTime = 0;
    this.stopProgressTimer();
    this.emit('stop');
  }
  
  seek(time) {
    this.currentTime = Math.max(0, Math.min(time, this.duration));
    this.emit('progress', { currentTime: this.currentTime, duration: this.duration });
  }
  
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.gainNode) {
      this.gainNode.gain.value = this.volume;
    }
    this.emit('volumeChange', { volume: this.volume });
  }
  
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.gainNode) {
      this.gainNode.gain.value = this.isMuted ? 0 : this.volume;
    }
    this.emit('volumeChange', { volume: this.isMuted ? 0 : this.volume, isMuted: this.isMuted });
  }
  
  // Playlist management
  setPlaylist(tracks) {
    this.currentPlaylist = [...tracks];
    this.emit('playlistChange', { playlist: this.currentPlaylist });
  }
  
  addToPlaylist(track) {
    this.currentPlaylist.push(track);
    this.emit('playlistChange', { playlist: this.currentPlaylist });
  }
  
  removeFromPlaylist(index) {
    if (index >= 0 && index < this.currentPlaylist.length) {
      this.currentPlaylist.splice(index, 1);
      this.emit('playlistChange', { playlist: this.currentPlaylist });
    }
  }
  
  playTrack(index) {
    if (index >= 0 && index < this.currentPlaylist.length) {
      const track = this.currentPlaylist[index];
      this.loadTrack(track);
      this.play();
    }
  }
  
  nextTrack() {
    if (this.currentPlaylist.length === 0) return;
    
    let nextIndex = 0;
    if (this.currentTrack) {
      const currentIndex = this.currentPlaylist.findIndex(t => t.id === this.currentTrack.id);
      if (currentIndex !== -1) {
        nextIndex = this.shuffleMode ? 
          Math.floor(Math.random() * this.currentPlaylist.length) : 
          (currentIndex + 1) % this.currentPlaylist.length;
      }
    }
    
    this.playTrack(nextIndex);
  }
  
  previousTrack() {
    if (this.currentPlaylist.length === 0) return;
    
    let prevIndex = this.currentPlaylist.length - 1;
    if (this.currentTrack) {
      const currentIndex = this.currentPlaylist.findIndex(t => t.id === this.currentTrack.id);
      if (currentIndex !== -1) {
        prevIndex = currentIndex - 1;
        if (prevIndex < 0) prevIndex = this.currentPlaylist.length - 1;
      }
    }
    
    this.playTrack(prevIndex);
  }
  
  toggleRepeat() {
    const modes = ['none', 'one', 'all'];
    const currentIndex = modes.indexOf(this.repeatMode);
    this.repeatMode = modes[(currentIndex + 1) % modes.length];
    return this.repeatMode;
  }
  
  toggleShuffle() {
    this.shuffleMode = !this.shuffleMode;
    return this.shuffleMode;
  }
  
  // Media library management
  async scanMusicDirectory(directory) {
    // Simulate scanning for music files
    const musicFiles = [
      {
        id: 'song_001',
        title: 'Welcome to the Jungle',
        artist: 'Guns N\' Roses',
        album: 'Appetite for Destruction',
        duration: 275,
        url: '/music/welcome-to-the-jungle.mp3',
        genre: 'Rock',
        year: 1987,
        trackNumber: 1
      },
      {
        id: 'song_002',
        title: 'Sweet Child O\' Mine',
        artist: 'Guns N\' Roses',
        album: 'Appetite for Destruction',
        duration: 228,
        url: '/music/sweet-child-o-mine.mp3',
        genre: 'Rock',
        year: 1987,
        trackNumber: 6
      },
      {
        id: 'song_003',
        title: 'Thunderstruck',
        artist: 'AC/DC',
        album: 'The Razors Edge',
        duration: 293,
        url: '/music/thunderstruck.mp3',
        genre: 'Hard Rock',
        year: 1990,
        trackNumber: 1
      },
      {
        id: 'song_004',
        title: 'Eye of the Tiger',
        artist: 'Survivor',
        album: 'Eye of the Tiger',
        duration: 245,
        url: '/music/eye-of-the-tiger.mp3',
        genre: 'Rock',
        year: 1982,
        trackNumber: 1
      },
      {
        id: 'song_005',
        title: 'Smoke on the Water',
        artist: 'Deep Purple',
        album: 'Machine Head',
        duration: 338,
        url: '/music/smoke-on-the-water.mp3',
        genre: 'Hard Rock',
        year: 1972,
        trackNumber: 3
      }
    ];
    
    this.musicLibrary = musicFiles;
    this.emit('libraryUpdate', { type: 'music', tracks: this.musicLibrary });
    return musicFiles;
  }
  
  async scanVideoDirectory(directory) {
    // Simulate scanning for video files
    const videoFiles = [
      {
        id: 'video_001',
        title: 'Windows 97 Ultimate Demo',
        duration: 180,
        url: '/videos/windows97-demo.mp4',
        resolution: '1280x720',
        format: 'MP4',
        size: '50MB'
      },
      {
        id: 'video_002',
        title: 'Retro Gaming Montage',
        duration: 240,
        url: '/videos/retro-gaming.mp4',
        resolution: '1920x1080',
        format: 'MP4',
        size: '75MB'
      },
      {
        id: 'video_003',
        title: 'Electronic Music Video',
        duration: 195,
        url: '/videos/electronic-music.mp4',
        resolution: '1280x720',
        format: 'MP4',
        size: '60MB'
      }
    ];
    
    this.videoLibrary = videoFiles;
    this.emit('libraryUpdate', { type: 'video', tracks: this.videoLibrary });
    return videoFiles;
  }
  
  // Playlist persistence
  savePlaylist(name, tracks) {
    this.playlists[name] = [...tracks];
    this.saveToStorage();
  }
  
  loadPlaylist(name) {
    return this.playlists[name] || [];
  }
  
  getPlaylists() {
    return Object.keys(this.playlists);
  }
  
  deletePlaylist(name) {
    delete this.playlists[name];
    this.saveToStorage();
  }
  
  // Radio stations
  addRadioStation(station) {
    this.favoriteStations.push(station);
    this.saveToStorage();
  }
  
  getRadioStations() {
    return this.favoriteStations;
  }
  
  // Progress tracking
  startProgressTimer() {
    this.stopProgressTimer();
    this.progressInterval = setInterval(() => {
      if (this.isPlaying) {
        this.currentTime += 1;
        this.emit('progress', { 
          currentTime: this.currentTime, 
          duration: this.duration 
        });
        
        if (this.currentTime >= this.duration) {
          if (this.repeatMode === 'one') {
            this.seek(0);
            this.play();
          } else if (this.repeatMode === 'all' || this.currentPlaylist.length > 1) {
            this.nextTrack();
          } else {
            this.stop();
          }
        }
      }
    }, 1000);
  }
  
  stopProgressTimer() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }
  
  // Storage persistence
  saveToStorage() {
    const data = {
      playlists: this.playlists,
      favoriteStations: this.favoriteStations,
      volume: this.volume,
      repeatMode: this.repeatMode,
      shuffleMode: this.shuffleMode
    };
    
    try {
      localStorage.setItem('mediaManagerData', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save media data:', error);
    }
  }
  
  loadSavedData() {
    try {
      const data = localStorage.getItem('mediaManagerData');
      if (data) {
        const parsed = JSON.parse(data);
        this.playlists = parsed.playlists || {};
        this.favoriteStations = parsed.favoriteStations || [];
        this.volume = parsed.volume || 0.7;
        this.repeatMode = parsed.repeatMode || 'none';
        this.shuffleMode = parsed.shuffleMode || false;
        
        if (this.gainNode) {
          this.gainNode.gain.value = this.volume;
        }
      }
    } catch (error) {
      console.error('Failed to load saved data:', error);
    }
  }
  
  // Format helpers
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  
  // Demo tracks for initial loading
  getDemoTracks() {
    return this.musicLibrary;
  }
  
  getDemoVideos() {
    return this.videoLibrary;
  }
  
  // Cleanup
  destroy() {
    this.stop();
    this.stopProgressTimer();
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}

// Create singleton instance
const mediaManager = new MediaManager();

export default mediaManager;