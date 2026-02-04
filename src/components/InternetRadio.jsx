import React, { useState, useEffect } from 'react';
import mediaManager from '../services/mediaManager';

const InternetRadio = ({ onClose }) => {
  const [currentStation, setCurrentStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [stations, setStations] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [nowPlaying, setNowPlaying] = useState('Not playing');
  const [bitrate, setBitrate] = useState('128 kbps');
  const [listeners, setListeners] = useState(0);

  useEffect(() => {
    // Load radio stations
    const loadStations = () => {
      const radioStations = [
        {
          id: 'radio_001',
          name: 'Classic Rock 98.5',
          url: 'http://stream.classicrock.com:8000/rock',
          genre: 'Rock',
          bitrate: '128 kbps',
          country: 'USA',
          language: 'English',
          description: 'The best classic rock from the 70s, 80s, and 90s'
        },
        {
          id: 'radio_002',
          name: '90s Alternative FM',
          url: 'http://stream.90salternative.com:9000/alt',
          genre: 'Alternative',
          bitrate: '96 kbps',
          country: 'USA',
          language: 'English',
          description: 'Alternative rock from the 90s and early 2000s'
        },
        {
          id: 'radio_003',
          name: 'Electronic Beats Radio',
          url: 'http://stream.electronic.com:8080/beats',
          genre: 'Electronic',
          bitrate: '192 kbps',
          country: 'Germany',
          language: 'English',
          description: 'Electronic music, techno, and house'
        },
        {
          id: 'radio_004',
          name: 'Jazz Cafe Online',
          url: 'http://stream.jazzcafe.com:7000/jazz',
          genre: 'Jazz',
          bitrate: '128 kbps',
          country: 'UK',
          language: 'English',
          description: 'Smooth jazz and traditional jazz standards'
        },
        {
          id: 'radio_005',
          name: 'Country Roads Radio',
          url: 'http://stream.countryroads.com:8500/country',
          genre: 'Country',
          bitrate: '64 kbps',
          country: 'USA',
          language: 'English',
          description: 'Country music and folk favorites'
        },
        {
          id: 'radio_006',
          name: 'Classical Masterpieces',
          url: 'http://stream.classical.com:9000/classical',
          genre: 'Classical',
          bitrate: '256 kbps',
          country: 'Austria',
          language: 'Instrumental',
          description: 'Orchestral and chamber music masterpieces'
        },
        {
          id: 'radio_007',
          name: 'Hip Hop Central',
          url: 'http://stream.hiphopcentral.com:7777/hiphop',
          genre: 'Hip Hop',
          bitrate: '128 kbps',
          country: 'USA',
          language: 'English',
          description: 'Classic and modern hip hop tracks'
        },
        {
          id: 'radio_008',
          name: 'Smooth Jazz 95.3',
          url: 'http://stream.smoothjazz.com:8000/smooth',
          genre: 'Jazz',
          bitrate: '96 kbps',
          country: 'Canada',
          language: 'English',
          description: 'Smooth jazz and contemporary instrumentals'
        }
      ];
      
      setStations(radioStations);
      
      // Load favorites from media manager
      const savedFavorites = mediaManager.getRadioStations();
      setFavorites(savedFavorites);
    };
    
    loadStations();

    // Event listeners
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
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

  const handleStationSelect = (station) => {
    setCurrentStation(station);
    setNowPlaying('Connecting to station...');
    
    // Simulate connecting to station
    setTimeout(() => {
      setNowPlaying('Live stream active');
      setBitrate(station.bitrate);
      setListeners(Math.floor(Math.random() * 500) + 50);
      mediaManager.loadTrack({
        id: station.id,
        title: station.name,
        artist: 'Radio Station',
        url: station.url
      });
    }, 1000);
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      mediaManager.pause();
      setNowPlaying('Paused');
    } else {
      mediaManager.play();
      if (currentStation) {
        setNowPlaying('Live stream');
      }
    }
  };

  const handleStop = () => {
    mediaManager.stop();
    setIsPlaying(false);
    setNowPlaying('Not playing');
    setListeners(0);
  };

  const handleVolumeChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = 1 - (e.clientY - rect.top) / rect.height;
    const newVolume = Math.max(0, Math.min(1, percent));
    mediaManager.setVolume(newVolume);
  };

  const handleToggleMute = () => {
    mediaManager.toggleMute();
  };

  const handleAddToFavorites = (station) => {
    if (!favorites.find(fav => fav.id === station.id)) {
      const newFavorites = [...favorites, station];
      setFavorites(newFavorites);
      mediaManager.addRadioStation(station);
    }
  };

  const handleRemoveFromFavorites = (stationId) => {
    setFavorites(favorites.filter(fav => fav.id !== stationId));
  };

  const getUniqueGenres = () => {
    return [...new Set(stations.map(station => station.genre))].sort();
  };

  const getFilteredStations = () => {
    if (!selectedGenre) return stations;
    return stations.filter(station => station.genre === selectedGenre);
  };

  return (
    <div className="bg-[#c0c0c0] border-2 border-[#808080] shadow-lg" style={{ width: '720px', height: '540px' }}>
      {/* Title Bar */}
      <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-white text-xs font-bold">📻 Internet Radio</span>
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

      {/* Now Playing Display */}
      <div className="bg-[#000080] text-white p-3 border-b border-[#808080]">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-bold">
              {currentStation ? currentStation.name : 'No Station Selected'}
            </div>
            <div className="text-sm text-gray-300">{nowPlaying}</div>
          </div>
          <div className="text-right text-sm">
            <div>Bitrate: {bitrate}</div>
            <div>Listeners: {listeners}</div>
            <div>Volume: {Math.round(volume * 100)}%</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-[#c0c0c0] border-b border-[#808080] p-2">
        <div className="flex items-center justify-between">
          {/* Playback Controls */}
          <div className="flex items-center space-x-2">
            <button 
              className="w-8 h-8 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center hover:bg-[#a0a0a0] text-sm"
              onClick={handlePlayPause}
              disabled={!currentStation}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? '⏸' : '▶️'}
            </button>
            <button 
              className="w-8 h-8 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center hover:bg-[#a0a0a0] text-sm"
              onClick={handleStop}
              disabled={!currentStation}
              title="Stop"
            >
              ⏹️
            </button>

            {/* Volume Control */}
            <div className="flex items-center space-x-1 ml-4">
              <button 
                className="w-6 h-6 bg-[#c0c0c0] border border-[#000000] flex items-center justify-center hover:bg-[#a0a0a0] text-xs"
                onClick={handleToggleMute}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? '🔇' : '🔊'}
              </button>
              <div 
                className="bg-[#c0c0c0] border border-inset border-[#000000] w-4 h-8 cursor-pointer"
                onClick={handleVolumeChange}
              >
                <div 
                  className="bg-[#000080] w-full transition-all duration-100"
                  style={{ height: `${isMuted ? 0 : volume * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Station Info */}
          {currentStation && (
            <div className="text-xs">
              <div className="font-bold">{currentStation.genre}</div>
              <div className="text-gray-600">{currentStation.country}</div>
            </div>
          )}
        </div>
      </div>

      {/* Genre Filter and Favorites */}
      <div className="bg-[#c0c0c0] border-b border-[#808080] p-2">
        <div className="flex items-center space-x-4">
          {/* Genre Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold">Genre:</span>
            <select
              className="px-2 py-1 text-xs border border-[#000000] bg-white"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
            >
              <option value="">All Genres</option>
              {getUniqueGenres().map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>

          {/* Favorites Count */}
          <div className="text-xs">
            ⭐ {favorites.length} favorites
          </div>
        </div>
      </div>

      {/* Station List */}
      <div className="flex-1 flex">
        {/* Favorites Panel */}
        {favorites.length > 0 && (
          <div className="w-48 bg-white border-r border-[#000000]">
            <div className="bg-[#000080] text-white px-2 py-1 text-xs font-bold">
              ⭐ Favorites ({favorites.length})
            </div>
            <div className="overflow-y-auto h-full">
              {favorites.map((station) => (
                <div 
                  key={station.id}
                  className={`p-2 border-b border-[#c0c0c0] cursor-pointer hover:bg-[#e0e0ff] text-xs ${
                    currentStation?.id === station.id ? 'bg-[#000080] text-white' : ''
                  }`}
                  onClick={() => handleStationSelect(station)}
                >
                  <div className="font-bold truncate">{station.name}</div>
                  <div className="text-gray-600">{station.genre}</div>
                  <button 
                    className="mt-1 text-[10px] text-red-600 hover:text-red-800"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFromFavorites(station.id);
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Stations */}
        <div className="bg-white border border-[#000000] flex-1">
          <div className="bg-[#c0c0c0] border-b border-[#000000] px-2 py-1 text-xs font-bold">
            All Stations ({getFilteredStations().length})
          </div>
          <div className="overflow-y-auto h-full">
            {getFilteredStations().map((station) => {
              const isFavorite = favorites.some(fav => fav.id === station.id);
              const isCurrent = currentStation?.id === station.id;
              
              return (
                <div 
                  key={station.id}
                  className={`border-b border-[#c0c0c0] p-2 cursor-pointer hover:bg-[#e0e0ff] ${
                    isCurrent ? 'bg-[#000080] text-white' : ''
                  }`}
                  onClick={() => handleStationSelect(station)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-bold text-sm">{station.name}</div>
                      <div className="text-xs text-gray-600 mb-1">{station.description}</div>
                      <div className="flex items-center space-x-4 text-xs">
                        <span className="bg-gray-200 px-1">{station.genre}</span>
                        <span>{station.bitrate}</span>
                        <span>{station.country}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-center space-y-1">
                      {!isFavorite && (
                        <button 
                          className="text-xs text-yellow-600 hover:text-yellow-800"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToFavorites(station);
                          }}
                          title="Add to Favorites"
                        >
                          ⭐
                        </button>
                      )}
                      {isCurrent && (
                        <div className="text-xs text-green-600 font-bold">
                          {isPlaying ? '🔴 LIVE' : '⏸ PAUSED'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t border-[#808080] px-2 py-1 text-xs">
        <div className="flex justify-between">
          <span>
            {currentStation ? `Now playing: ${currentStation.name}` : 'Select a station to start listening'}
          </span>
          <span>
            {stations.length} stations available
          </span>
        </div>
      </div>
    </div>
  );
};

export default InternetRadio;