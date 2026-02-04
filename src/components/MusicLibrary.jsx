import React, { useState, useEffect } from 'react';
import mediaManager from '../services/mediaManager';

const MusicLibrary = ({ onClose }) => {
  const [tracks, setTracks] = useState([]);
  const [filteredTracks, setFilteredTracks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [filterGenre, setFilterGenre] = useState('');
  const [selectedTracks, setSelectedTracks] = useState([]);
  const [viewMode, setViewMode] = useState('list'); // list, album, artist

  useEffect(() => {
    // Load music library
    const loadLibrary = async () => {
      const library = mediaManager.getDemoTracks();
      setTracks(library);
      setFilteredTracks(library);
    };
    
    loadLibrary();

    // Listen for library updates
    const handleLibraryUpdate = ({ type, tracks }) => {
      if (type === 'music') {
        setTracks(tracks);
        setFilteredTracks(tracks);
      }
    };

    mediaManager.addEventListener('libraryUpdate', handleLibraryUpdate);

    return () => {
      mediaManager.removeEventListener('libraryUpdate', handleLibraryUpdate);
    };
  }, []);

  useEffect(() => {
    // Apply filters and search
    let filtered = tracks;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(track => 
        track.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
        track.album.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Genre filter
    if (filterGenre) {
      filtered = filtered.filter(track => track.genre === filterGenre);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'artist':
          return a.artist.localeCompare(b.artist);
        case 'album':
          return a.album.localeCompare(b.album);
        case 'year':
          return b.year - a.year;
        case 'duration':
          return b.duration - a.duration;
        default:
          return 0;
      }
    });

    setFilteredTracks(filtered);
  }, [tracks, searchTerm, sortBy, filterGenre]);

  const handlePlayTrack = (track) => {
    mediaManager.loadTrack(track);
    mediaManager.play();
  };

  const handleAddToPlaylist = (track) => {
    mediaManager.addToPlaylist(track);
  };

  const handleScanDirectory = async () => {
    // Simulate scanning directory
    const newTracks = await mediaManager.scanMusicDirectory('/music');
    setTracks(newTracks);
  };

  const handleCreatePlaylist = () => {
    const name = prompt('Enter playlist name:');
    if (name && selectedTracks.length > 0) {
      const playlistTracks = selectedTracks.map(index => filteredTracks[index]);
      mediaManager.savePlaylist(name, playlistTracks);
      alert(`Playlist "${name}" created with ${playlistTracks.length} tracks!`);
      setSelectedTracks([]);
    }
  };

  const handleTrackSelect = (index, isCtrlClick) => {
    if (isCtrlClick) {
      // Toggle selection with Ctrl
      const trackIndex = selectedTracks.indexOf(index);
      if (trackIndex > -1) {
        setSelectedTracks(selectedTracks.filter(i => i !== index));
      } else {
        setSelectedTracks([...selectedTracks, index]);
      }
    } else {
      // Single selection
      setSelectedTracks([index]);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getUniqueGenres = () => {
    return [...new Set(tracks.map(track => track.genre))].sort();
  };

  const getAlbums = () => {
    const albums = {};
    tracks.forEach(track => {
      if (!albums[track.album]) {
        albums[track.album] = {
          name: track.album,
          artist: track.artist,
          year: track.year,
          tracks: []
        };
      }
      albums[track.album].tracks.push(track);
    });
    return Object.values(albums);
  };

  const getArtists = () => {
    const artists = {};
    tracks.forEach(track => {
      if (!artists[track.artist]) {
        artists[track.artist] = {
          name: track.artist,
          tracks: []
        };
      }
      artists[track.artist].tracks.push(track);
    });
    return Object.values(artists);
  };

  const renderListView = () => (
    <div className="bg-white border border-[#000000] flex-1 overflow-hidden">
      {/* Column Headers */}
      <div className="bg-[#c0c0c0] border-b border-[#000000] flex">
        <div className="w-8 border-r border-[#000000] p-1 text-xs font-bold">#</div>
        <div className="flex-1 border-r border-[#000000] p-1 text-xs font-bold cursor-pointer hover:bg-[#a0a0a0]"
             onClick={() => setSortBy('title')}>
          Title {sortBy === 'title' && '▼'}
        </div>
        <div className="w-32 border-r border-[#000000] p-1 text-xs font-bold cursor-pointer hover:bg-[#a0a0a0]"
             onClick={() => setSortBy('artist')}>
          Artist {sortBy === 'artist' && '▼'}
        </div>
        <div className="w-32 border-r border-[#000000] p-1 text-xs font-bold cursor-pointer hover:bg-[#a0a0a0]"
             onClick={() => setSortBy('album')}>
          Album {sortBy === 'album' && '▼'}
        </div>
        <div className="w-16 border-r border-[#000000] p-1 text-xs font-bold cursor-pointer hover:bg-[#a0a0a0]"
             onClick={() => setSortBy('year')}>
          Year {sortBy === 'year' && '▼'}
        </div>
        <div className="w-16 p-1 text-xs font-bold cursor-pointer hover:bg-[#a0a0a0]"
             onClick={() => setSortBy('duration')}>
          Time {sortBy === 'duration' && '▼'}
        </div>
      </div>

      {/* Track List */}
      <div className="flex-1 overflow-y-auto">
        {filteredTracks.map((track, index) => {
          const globalIndex = tracks.indexOf(track);
          const isSelected = selectedTracks.includes(globalIndex);
          
          return (
            <div 
              key={track.id}
              className={`flex border-b border-[#c0c0c0] hover:bg-[#e0e0ff] cursor-pointer ${
                isSelected ? 'bg-[#000080] text-white' : ''
              }`}
              onClick={(e) => handleTrackSelect(globalIndex, e.ctrlKey)}
              onDoubleClick={() => handlePlayTrack(track)}
            >
              <div className="w-8 p-1 text-xs border-r border-[#c0c0c0]">{track.trackNumber || ''}</div>
              <div className="flex-1 p-1 text-xs border-r border-[#c0c0c0]">
                <div className="font-bold">{track.title}</div>
                {track.genre && <div className="text-gray-600">{track.genre}</div>}
              </div>
              <div className="w-32 p-1 text-xs border-r border-[#c0c0c0]">{track.artist}</div>
              <div className="w-32 p-1 text-xs border-r border-[#c0c0c0]">{track.album}</div>
              <div className="w-16 p-1 text-xs border-r border-[#c0c0c0]">{track.year}</div>
              <div className="w-16 p-1 text-xs">{formatDuration(track.duration)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderAlbumView = () => (
    <div className="bg-white border border-[#000000] flex-1 overflow-y-auto p-2">
      <div className="grid grid-cols-4 gap-4">
        {getAlbums().map((album, index) => (
          <div key={index} className="text-center cursor-pointer hover:bg-[#e0e0ff] p-2">
            <div className="w-16 h-16 bg-[#c0c0c0] border border-[#000000] mx-auto mb-2 flex items-center justify-center">
              💿
            </div>
            <div className="text-xs font-bold">{album.name}</div>
            <div className="text-xs text-gray-600">{album.artist}</div>
            <div className="text-xs text-gray-500">{album.tracks.length} tracks</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderArtistView = () => (
    <div className="bg-white border border-[#000000] flex-1 overflow-y-auto p-2">
      <div className="space-y-2">
        {getArtists().map((artist, index) => (
          <div key={index} className="border border-[#c0c0c0] p-2 cursor-pointer hover:bg-[#e0e0ff]">
            <div className="text-sm font-bold">{artist.name}</div>
            <div className="text-xs text-gray-600">{artist.tracks.length} tracks</div>
            <div className="text-xs text-gray-500 mt-1">
              Albums: {[...new Set(artist.tracks.map(t => t.album))].join(', ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-[#c0c0c0] border-2 border-[#808080] shadow-lg" style={{ width: '640px', height: '480px' }}>
      {/* Title Bar */}
      <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-white text-xs font-bold">🎵 Music Library</span>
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

      {/* Toolbar */}
      <div className="bg-[#c0c0c0] border-b border-[#808080] p-2">
        <div className="flex items-center space-x-2">
          {/* Search */}
          <input
            type="text"
            placeholder="Search music..."
            className="px-2 py-1 text-xs border border-[#000000] bg-white w-32"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {/* Genre Filter */}
          <select
            className="px-2 py-1 text-xs border border-[#000000] bg-white"
            value={filterGenre}
            onChange={(e) => setFilterGenre(e.target.value)}
          >
            <option value="">All Genres</option>
            {getUniqueGenres().map(genre => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>

          {/* View Mode */}
          <div className="flex border border-[#000000]">
            <button 
              className={`px-2 py-1 text-xs ${
                viewMode === 'list' ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
              }`}
              onClick={() => setViewMode('list')}
            >
              List
            </button>
            <button 
              className={`px-2 py-1 text-xs border-l border-[#000000] ${
                viewMode === 'album' ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
              }`}
              onClick={() => setViewMode('album')}
            >
              Album
            </button>
            <button 
              className={`px-2 py-1 text-xs border-l border-[#000000] ${
                viewMode === 'artist' ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
              }`}
              onClick={() => setViewMode('artist')}
            >
              Artist
            </button>
          </div>

          {/* Actions */}
          <button 
            className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
            onClick={handleScanDirectory}
          >
            Scan
          </button>
          
          {selectedTracks.length > 0 && (
            <button 
              className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
              onClick={handleCreatePlaylist}
            >
              Create Playlist ({selectedTracks.length})
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {viewMode === 'list' && renderListView()}
        {viewMode === 'album' && renderAlbumView()}
        {viewMode === 'artist' && renderArtistView()}
      </div>

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t border-[#808080] px-2 py-1 text-xs">
        <div className="flex justify-between">
          <span>{filteredTracks.length} tracks in library</span>
          <span>Selected: {selectedTracks.length}</span>
        </div>
      </div>
    </div>
  );
};

export default MusicLibrary;