import React, { useState, useEffect, useRef } from 'react';

const PhotoGallery = ({ onClose }) => {
  const [images, setImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState('grid'); // grid, slideshow, single
  const [isSlideshowActive, setIsSlideshowActive] = useState(false);
  const [slideshowInterval, setSlideshowInterval] = useState(3000);
  const [selectedImages, setSelectedImages] = useState([]);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showInfo, setShowInfo] = useState(true);
  
  const slideshowTimerRef = useRef(null);

  useEffect(() => {
    // Load demo images
    const demoImages = [
      {
        id: 'img_001',
        name: 'Windows 97 Desktop.png',
        path: '/images/windows97-desktop.png',
        size: '1024x768',
        date: '2024-01-15',
        camera: 'Digital Camera',
        location: 'Home'
      },
      {
        id: 'img_002',
        name: 'Retro Gaming Setup.jpg',
        path: '/images/retro-gaming.jpg',
        size: '1280x960',
        date: '2024-01-14',
        camera: 'DSLR Camera',
        location: 'Office'
      },
      {
        id: 'img_003',
        name: 'Programming Workspace.bmp',
        path: '/images/programming-workspace.bmp',
        size: '1600x1200',
        date: '2024-01-13',
        camera: 'Webcam',
        location: 'Studio'
      },
      {
        id: 'img_004',
        name: 'Vintage Computer Collection.jpg',
        path: '/images/vintage-computers.jpg',
        size: '1920x1440',
        date: '2024-01-12',
        camera: 'Digital Camera',
        location: 'Museum'
      },
      {
        id: 'img_005',
        name: 'Windows 98 Installation.jpg',
        path: '/images/windows98-install.jpg',
        size: '800x600',
        date: '2024-01-11',
        camera: 'Mobile Phone',
        location: 'Lab'
      }
    ];
    
    setImages(demoImages);
  }, []);

  useEffect(() => {
    if (isSlideshowActive) {
      slideshowTimerRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % images.length);
      }, slideshowInterval);
    } else {
      if (slideshowTimerRef.current) {
        clearInterval(slideshowTimerRef.current);
      }
    }

    return () => {
      if (slideshowTimerRef.current) {
        clearInterval(slideshowTimerRef.current);
      }
    };
  }, [isSlideshowActive, slideshowInterval, images.length]);

  const handleImageSelect = (index, isCtrlClick) => {
    if (isCtrlClick) {
      // Toggle selection with Ctrl
      const imageIndex = selectedImages.indexOf(index);
      if (imageIndex > -1) {
        setSelectedImages(selectedImages.filter(i => i !== index));
      } else {
        setSelectedImages([...selectedImages, index]);
      }
    } else {
      // Single selection
      setSelectedImages([index]);
      setCurrentIndex(index);
      setViewMode('single');
    }
  };

  const handlePrevious = () => {
    setCurrentIndex(prev => prev === 0 ? images.length - 1 : prev - 1);
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % images.length);
  };

  const handleStartSlideshow = () => {
    if (selectedImages.length > 0) {
      setCurrentIndex(selectedImages[0]);
    }
    setIsSlideshowActive(true);
    setViewMode('slideshow');
  };

  const handleStopSlideshow = () => {
    setIsSlideshowActive(false);
    setViewMode('grid');
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 400));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 25));
  };

  const handleRotate = () => {
    // Simulate rotation
    alert('Image rotated 90° clockwise');
  };

  const handleDelete = () => {
    if (selectedImages.length > 0) {
      const confirmDelete = confirm(`Delete ${selectedImages.length} selected image(s)?`);
      if (confirmDelete) {
        const remainingImages = images.filter((_, index) => !selectedImages.includes(index));
        setImages(remainingImages);
        setSelectedImages([]);
        if (currentIndex >= remainingImages.length) {
          setCurrentIndex(Math.max(0, remainingImages.length - 1));
        }
      }
    }
  };

  const formatFileSize = (sizeStr) => {
    const [width, height] = sizeStr.split('x').map(Number);
    const pixels = width * height;
    if (pixels > 2000000) return '2.0+ MP';
    if (pixels > 1000000) return '1.0-2.0 MP';
    if (pixels > 500000) return '0.5-1.0 MP';
    return '< 0.5 MP';
  };

  const renderGridView = () => (
    <div className="bg-white border border-[#000000] flex-1 overflow-y-auto p-2">
      <div className="grid grid-cols-4 gap-2">
        {images.map((image, index) => {
          const isSelected = selectedImages.includes(index);
          return (
            <div 
              key={image.id}
              className={`border border-[#c0c0c0] cursor-pointer hover:bg-[#e0e0ff] p-1 ${
                isSelected ? 'bg-[#000080] text-white' : ''
              }`}
              onClick={(e) => handleImageSelect(index, e.ctrlKey)}
              onDoubleClick={() => {
                setCurrentIndex(index);
                setViewMode('single');
              }}
            >
              <div className="aspect-square bg-[#c0c0c0] border border-[#808080] mb-1 flex items-center justify-center">
                <div className="text-2xl">🖼️</div>
              </div>
              <div className="text-xs font-bold truncate">{image.name}</div>
              <div className="text-xs text-gray-600">{image.size}</div>
              <div className="text-xs text-gray-500">{image.date}</div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderSingleView = () => (
    <div className="bg-black flex-1 flex items-center justify-center relative">
      {images[currentIndex] && (
        <div className="max-w-full max-h-full flex flex-col items-center">
          {/* Image Display */}
          <div 
            className="border border-[#808080] bg-[#c0c0c0] flex items-center justify-center"
            style={{ 
              width: `${zoomLevel}%`, 
              height: `${zoomLevel}%`,
              maxWidth: '90%',
              maxHeight: '80%'
            }}
          >
            <div className="text-white text-center">
              <div className="text-6xl mb-4">🖼️</div>
              <div className="text-sm">{images[currentIndex].name}</div>
              <div className="text-xs text-gray-300">{images[currentIndex].size}</div>
            </div>
          </div>
          
          {/* Image Info */}
          {showInfo && (
            <div className="mt-4 bg-[#c0c0c0] border border-[#000000] p-2 text-xs max-w-md">
              <div className="font-bold">{images[currentIndex].name}</div>
              <div>Resolution: {images[currentIndex].size}</div>
              <div>Date: {images[currentIndex].date}</div>
              <div>Camera: {images[currentIndex].camera}</div>
              <div>Location: {images[currentIndex].location}</div>
              <div>Size: {formatFileSize(images[currentIndex].size)}</div>
            </div>
          )}
        </div>
      )}

      {/* Navigation arrows */}
      {images.length > 1 && (
        <>
          <button 
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-[#c0c0c0] border border-[#000000] hover:bg-[#a0a0a0] flex items-center justify-center text-lg"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
          >
            ◀
          </button>
          <button 
            className="absolute right-4 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-[#c0c0c0] border border-[#000000] hover:bg-[#a0a0a0] flex items-center justify-center text-lg"
            onClick={handleNext}
            disabled={currentIndex === images.length - 1}
          >
            ▶
          </button>
        </>
      )}
    </div>
  );

  const renderSlideshowView = () => (
    <div className="bg-black flex-1 flex items-center justify-center relative">
      {images[currentIndex] && (
        <div className="max-w-full max-h-full">
          <div className="border border-[#808080] bg-[#c0c0c0] flex items-center justify-center" style={{ width: '800px', height: '600px' }}>
            <div className="text-white text-center">
              <div className="text-8xl mb-4">🖼️</div>
              <div className="text-lg">{images[currentIndex].name}</div>
              <div className="text-sm text-gray-300">{currentIndex + 1} of {images.length}</div>
            </div>
          </div>
        </div>
      )}

      {/* Slideshow Controls */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-[#c0c0c0] border border-[#000000] px-4 py-2">
        <div className="flex items-center space-x-4 text-xs">
          <button 
            className="px-2 py-1 border border-[#000000] hover:bg-[#a0a0a0]"
            onClick={handleStopSlideshow}
          >
            Stop Slideshow
          </button>
          <span>Interval: {slideshowInterval / 1000}s</span>
          <select 
            className="border border-[#000000] bg-white"
            value={slideshowInterval}
            onChange={(e) => setSlideshowInterval(parseInt(e.target.value))}
          >
            <option value={2000}>2 seconds</option>
            <option value={3000}>3 seconds</option>
            <option value={5000}>5 seconds</option>
            <option value={10000}>10 seconds</option>
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-[#c0c0c0] border-2 border-[#808080] shadow-lg" style={{ width: '960px', height: '720px' }}>
      {/* Title Bar */}
      <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-white text-xs font-bold">🖼️ Photo Gallery</span>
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
          {/* View Mode Buttons */}
          <div className="flex border border-[#000000]">
            <button 
              className={`px-2 py-1 text-xs ${
                viewMode === 'grid' ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
              }`}
              onClick={() => setViewMode('grid')}
            >
              Grid
            </button>
            <button 
              className={`px-2 py-1 text-xs border-l border-[#000000] ${
                viewMode === 'single' ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
              }`}
              onClick={() => setViewMode('single')}
              disabled={images.length === 0}
            >
              Single
            </button>
            <button 
              className={`px-2 py-1 text-xs border-l border-[#000000] ${
                viewMode === 'slideshow' ? 'bg-[#000080] text-white' : 'bg-[#c0c0c0]'
              }`}
              onClick={handleStartSlideshow}
              disabled={images.length === 0}
            >
              Slideshow
            </button>
          </div>

          {/* Image Controls (only show in single/slideshow mode) */}
          {(viewMode === 'single' || viewMode === 'slideshow') && (
            <>
              <button 
                className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                onClick={handlePrevious}
                disabled={currentIndex === 0}
              >
                ◀ Prev
              </button>
              <button 
                className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                onClick={handleNext}
                disabled={currentIndex === images.length - 1}
              >
                Next ▶
              </button>
              
              {viewMode === 'single' && (
                <>
                  <button 
                    className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                    onClick={handleZoomOut}
                    disabled={zoomLevel <= 25}
                  >
                    🔍-
                  </button>
                  <span className="text-xs px-1">{zoomLevel}%</span>
                  <button 
                    className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                    onClick={handleZoomIn}
                    disabled={zoomLevel >= 400}
                  >
                    🔍+
                  </button>
                  <button 
                    className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                    onClick={handleRotate}
                  >
                    ↻ Rotate
                  </button>
                  <button 
                    className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                    onClick={() => setShowInfo(!showInfo)}
                  >
                    {showInfo ? '📋 Info' : '📋 Show Info'}
                  </button>
                </>
              )}
            </>
          )}

          {/* File Operations */}
          <button 
            className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
            onClick={() => alert('Scan for images...')}
          >
            Scan
          </button>
          
          {selectedImages.length > 0 && (
            <>
              <button 
                className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                onClick={handleDelete}
              >
                🗑️ Delete ({selectedImages.length})
              </button>
              <button 
                className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                onClick={() => alert('Copy selected images...')}
              >
                📋 Copy
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {viewMode === 'grid' && renderGridView()}
        {viewMode === 'single' && renderSingleView()}
        {viewMode === 'slideshow' && renderSlideshowView()}
      </div>

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t border-[#808080] px-2 py-1 text-xs">
        <div className="flex justify-between">
          <span>
            {images.length} images 
            {selectedImages.length > 0 && ` • ${selectedImages.length} selected`}
            {viewMode === 'single' && ` • ${currentIndex + 1}/${images.length}`}
            {viewMode === 'slideshow' && ` • Playing slideshow...`}
          </span>
          <span>
            {viewMode === 'single' && `Zoom: ${zoomLevel}%`}
            {viewMode === 'slideshow' && `Interval: ${slideshowInterval / 1000}s`}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PhotoGallery;