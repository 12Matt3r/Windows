import React, { useState, useEffect } from 'react';

const MediaConverter = ({ onClose }) => {
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [sourceFormat, setSourceFormat] = useState('');
  const [targetFormat, setTargetFormat] = useState('');
  const [quality, setQuality] = useState('high');
  const [outputPath, setOutputPath] = useState('C:\\Converted\\');
  const [isConverting, setIsConverting] = useState(false);
  const [conversionProgress, setConversionProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [conversionHistory, setConversionHistory] = useState([]);
  const [batchMode, setBatchMode] = useState(false);

  useEffect(() => {
    // Load demo files
    const demoFiles = [
      {
        id: 'file_001',
        name: 'audio-file.wav',
        size: '15.2 MB',
        format: 'WAV',
        duration: '4:32',
        type: 'audio'
      },
      {
        id: 'file_002',
        name: 'video-clip.mp4',
        size: '125.8 MB',
        format: 'MP4',
        duration: '2:15',
        type: 'video'
      },
      {
        id: 'file_003',
        name: 'music-track.flac',
        size: '28.5 MB',
        format: 'FLAC',
        duration: '3:45',
        type: 'audio'
      },
      {
        id: 'file_004',
        name: 'presentation.mov',
        size: '89.3 MB',
        format: 'MOV',
        duration: '5:20',
        type: 'video'
      },
      {
        id: 'file_005',
        name: 'song.mp3',
        size: '4.1 MB',
        format: 'MP3',
        duration: '3:12',
        type: 'audio'
      }
    ];
    
    setFiles(demoFiles);

    // Load conversion history
    const demoHistory = [
      {
        id: 'conv_001',
        sourceName: 'video-file.avi',
        targetName: 'video-file.mp4',
        sourceFormat: 'AVI',
        targetFormat: 'MP4',
        status: 'completed',
        date: '2024-01-15 14:30',
        size: '15.2 MB → 12.8 MB'
      },
      {
        id: 'conv_002',
        sourceName: 'audio-track.wav',
        targetName: 'audio-track.mp3',
        sourceFormat: 'WAV',
        targetFormat: 'MP3',
        status: 'completed',
        date: '2024-01-15 10:15',
        size: '28.5 MB → 3.2 MB'
      }
    ];
    
    setConversionHistory(demoHistory);
  }, []);

  const handleFileSelect = (fileId, isCtrlClick) => {
    if (isCtrlClick) {
      // Toggle selection with Ctrl
      const fileIndex = selectedFiles.indexOf(fileId);
      if (fileIndex > -1) {
        setSelectedFiles(selectedFiles.filter(id => id !== fileId));
      } else {
        setSelectedFiles([...selectedFiles, fileId]);
      }
    } else {
      // Single selection
      setSelectedFiles([fileId]);
      const file = files.find(f => f.id === fileId);
      if (file) {
        setSourceFormat(file.format);
      }
    }
  };

  const handleSelectAll = () => {
    if (selectedFiles.length === files.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(files.map(f => f.id));
    }
  };

  const startConversion = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select files to convert');
      return;
    }

    if (!targetFormat) {
      alert('Please select target format');
      return;
    }

    setIsConverting(true);
    setConversionProgress(0);
    setCurrentFile('');

    const selectedFileData = files.filter(f => selectedFiles.includes(f.id));

    for (let i = 0; i < selectedFileData.length; i++) {
      const file = selectedFileData[i];
      setCurrentFile(file.name);
      
      // Simulate conversion progress
      for (let progress = 0; progress <= 100; progress += 10) {
        setConversionProgress(((i * 100) + progress) / selectedFileData.length);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Add to history
      const conversionRecord = {
        id: `conv_${Date.now()}_${i}`,
        sourceName: file.name,
        targetName: file.name.replace(/\.[^/.]+$/, `.${targetFormat.toLowerCase()}`),
        sourceFormat: file.format,
        targetFormat: targetFormat,
        status: 'completed',
        date: new Date().toLocaleString(),
        size: file.size
      };
      
      setConversionHistory(prev => [conversionRecord, ...prev]);
    }

    setIsConverting(false);
    setCurrentFile('');
    setSelectedFiles([]);
    
    alert(`Conversion completed! ${selectedFileData.length} file(s) converted to ${targetFormat}`);
  };

  const cancelConversion = () => {
    setIsConverting(false);
    setConversionProgress(0);
    setCurrentFile('');
  };

  const getSupportedFormats = () => {
    return {
      audio: ['MP3', 'WAV', 'FLAC', 'AAC', 'OGG', 'M4A'],
      video: ['MP4', 'AVI', 'MOV', 'WMV', 'FLV', 'WebM'],
      image: ['JPG', 'PNG', 'GIF', 'BMP', 'TIFF', 'WebP']
    };
  };

  const getConversionOptions = () => {
    const formats = getSupportedFormats();
    const allFormats = [...formats.audio, ...formats.video, ...formats.image];
    
    return allFormats.map(format => ({
      value: format,
      label: format,
      type: formats.audio.includes(format) ? 'audio' : 
            formats.video.includes(format) ? 'video' : 'image'
    }));
  };

  const getQualityOptions = (format) => {
    if (['MP3', 'AAC', 'OGG'].includes(format)) {
      return [
        { value: 'low', label: 'Low (64 kbps)' },
        { value: 'medium', label: 'Medium (128 kbps)' },
        { value: 'high', label: 'High (320 kbps)' }
      ];
    } else if (['MP4', 'AVI', 'MOV'].includes(format)) {
      return [
        { value: 'low', label: 'Low (480p)' },
        { value: 'medium', label: 'Medium (720p)' },
        { value: 'high', label: 'High (1080p)' }
      ];
    }
    return [{ value: 'high', label: 'High Quality' }];
  };

  const formatFileSize = (sizeStr) => {
    const [value, unit] = sizeStr.split(' ');
    const numValue = parseFloat(value);
    
    if (unit === 'MB') {
      return `${(numValue * 1024).toFixed(0)} KB`;
    }
    return sizeStr;
  };

  const getEstimatedSize = (originalSize, sourceFormat, targetFormat) => {
    const [sizeValue, unit] = originalSize.split(' ');
    const numSize = parseFloat(sizeValue);
    
    let compressionRatio = 1;
    
    // Audio compression
    if (sourceFormat === 'WAV' && ['MP3', 'AAC'].includes(targetFormat)) {
      compressionRatio = 0.1; // 90% smaller
    } else if (sourceFormat === 'FLAC' && ['MP3', 'AAC'].includes(targetFormat)) {
      compressionRatio = 0.15; // 85% smaller
    }
    // Video compression
    else if (sourceFormat === 'MOV' && targetFormat === 'MP4') {
      compressionRatio = 0.7; // 30% smaller
    }
    // Image compression
    else if (sourceFormat === 'BMP' && ['JPG', 'PNG'].includes(targetFormat)) {
      compressionRatio = 0.3; // 70% smaller
    }
    
    const newSize = numSize * compressionRatio;
    
    if (newSize > 1024) {
      return `${(newSize / 1024).toFixed(1)} GB`;
    } else if (newSize > 1) {
      return `${newSize.toFixed(1)} MB`;
    } else {
      return `${(newSize * 1024).toFixed(0)} KB`;
    }
  };

  return (
    <div className="bg-[#c0c0c0] border-2 border-[#808080] shadow-lg" style={{ width: '800px', height: '600px' }}>
      {/* Title Bar */}
      <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-white text-xs font-bold">🔄 Media Converter</span>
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

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - File Selection */}
        <div className="w-2/3 p-4">
          <div className="bg-white border border-[#000000] h-full flex flex-col">
            {/* Toolbar */}
            <div className="bg-[#c0c0c0] border-b border-[#000000] p-2">
              <div className="flex items-center space-x-2">
                <button 
                  className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                  onClick={() => alert('Add files...')}
                >
                  📁 Add Files
                </button>
                <button 
                  className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                  onClick={handleSelectAll}
                >
                  {selectedFiles.length === files.length ? '❌ Deselect All' : '✅ Select All'}
                </button>
                <button 
                  className="px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                  onClick={() => setFiles(files.filter(f => !selectedFiles.includes(f.id)))}
                  disabled={selectedFiles.length === 0}
                >
                  🗑️ Remove Selected
                </button>
                <span className="text-xs ml-4">
                  Selected: {selectedFiles.length} / {files.length}
                </span>
              </div>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto">
              <div className="bg-[#c0c0c0] border-b border-[#000000] grid grid-cols-5 text-xs font-bold p-2">
                <div>Name</div>
                <div>Size</div>
                <div>Format</div>
                <div>Duration</div>
                <div>Type</div>
              </div>
              
              {files.map((file) => {
                const isSelected = selectedFiles.includes(file.id);
                return (
                  <div 
                    key={file.id}
                    className={`grid grid-cols-5 border-b border-[#c0c0c0] p-2 text-xs cursor-pointer hover:bg-[#e0e0ff] ${
                      isSelected ? 'bg-[#000080] text-white' : ''
                    }`}
                    onClick={(e) => handleFileSelect(file.id, e.ctrlKey)}
                  >
                    <div className="font-bold truncate">{file.name}</div>
                    <div>{file.size}</div>
                    <div>{file.format}</div>
                    <div>{file.duration}</div>
                    <div>{file.type}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel - Conversion Settings */}
        <div className="w-1/3 p-4 space-y-4">
          {/* Conversion Settings */}
          <div className="bg-white border border-[#000000] p-3">
            <div className="font-bold text-sm mb-3">Conversion Settings</div>
            
            <div className="space-y-3 text-xs">
              {/* Source Format (Read-only) */}
              <div>
                <label className="block font-bold mb-1">Source Format:</label>
                <div className="border border-inset border-[#000000] bg-[#c0c0c0] px-2 py-1">
                  {sourceFormat || 'Select a file'}
                </div>
              </div>

              {/* Target Format */}
              <div>
                <label className="block font-bold mb-1">Target Format:</label>
                <select 
                  className="w-full border border-[#000000] bg-white px-2 py-1"
                  value={targetFormat}
                  onChange={(e) => setTargetFormat(e.target.value)}
                >
                  <option value="">Select format...</option>
                  {getConversionOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label} ({option.type})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quality */}
              {targetFormat && (
                <div>
                  <label className="block font-bold mb-1">Quality:</label>
                  <select 
                    className="w-full border border-[#000000] bg-white px-2 py-1"
                    value={quality}
                    onChange={(e) => setQuality(e.target.value)}
                  >
                    {getQualityOptions(targetFormat).map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Output Path */}
              <div>
                <label className="block font-bold mb-1">Output Path:</label>
                <input 
                  type="text"
                  className="w-full border border-[#000000] bg-white px-2 py-1 text-xs"
                  value={outputPath}
                  onChange={(e) => setOutputPath(e.target.value)}
                />
                <button 
                  className="mt-1 px-2 py-1 text-xs border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                  onClick={() => alert('Browse folder...')}
                >
                  📁 Browse
                </button>
              </div>
            </div>
          </div>

          {/* Conversion Preview */}
          {selectedFiles.length > 0 && targetFormat && (
            <div className="bg-white border border-[#000000] p-3">
              <div className="font-bold text-sm mb-3">Conversion Preview</div>
              <div className="text-xs space-y-2">
                <div>Files to convert: <strong>{selectedFiles.length}</strong></div>
                <div>Target format: <strong>{targetFormat}</strong></div>
                <div>Quality: <strong>{quality}</strong></div>
                
                {selectedFiles.length === 1 && (
                  <>
                    <div>Original size: <strong>{files.find(f => selectedFiles.includes(f.id))?.size}</strong></div>
                    <div>Estimated size: <strong>
                      {getEstimatedSize(files.find(f => selectedFiles.includes(f.id))?.size, 
                                      files.find(f => selectedFiles.includes(f.id))?.format, 
                                      targetFormat)}
                    </strong></div>
                  </>
                )}
                
                {selectedFiles.length > 1 && (
                  <div>Total estimated size: <strong>Varies by file</strong></div>
                )}
              </div>
            </div>
          )}

          {/* Conversion Button */}
          <button 
            className={`w-full py-3 border-2 border-[#000000] font-bold text-sm ${
              isConverting ? 'bg-red-500 text-white' : 
              selectedFiles.length > 0 && targetFormat ? 'bg-[#c0c0c0] hover:bg-[#a0a0a0]' : 
              'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            onClick={isConverting ? cancelConversion : startConversion}
            disabled={!isConverting && (selectedFiles.length === 0 || !targetFormat)}
          >
            {isConverting ? `Cancel (${Math.round(conversionProgress)}%)` : 'Start Conversion'}
          </button>

          {/* Progress Bar */}
          {isConverting && (
            <div className="bg-white border border-[#000000] p-3">
              <div className="text-xs mb-2">
                Converting: <strong>{currentFile}</strong>
              </div>
              <div className="bg-[#c0c0c0] border border-inset border-[#000000] h-4">
                <div 
                  className="bg-[#000080] h-full transition-all duration-300"
                  style={{ width: `${conversionProgress}%` }}
                ></div>
              </div>
              <div className="text-xs mt-1 text-center">
                {Math.round(conversionProgress)}% complete
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Conversion History */}
      <div className="border-t border-[#808080] h-32">
        <div className="bg-[#c0c0c0] border-b border-[#808080] px-2 py-1 text-xs font-bold">
          Conversion History
        </div>
        <div className="bg-white h-full overflow-y-auto">
          {conversionHistory.slice(0, 5).map((record) => (
            <div key={record.id} className="border-b border-[#c0c0c0] p-2 text-xs">
              <div className="flex justify-between">
                <span className="font-bold">{record.sourceName} → {record.targetName}</span>
                <span>{record.status}</span>
              </div>
              <div className="text-gray-600">
                {record.sourceFormat} → {record.targetFormat} • {record.date} • {record.size}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t border-[#808080] px-2 py-1 text-xs">
        <div className="flex justify-between">
          <span>
            {isConverting ? `Converting ${currentFile}...` : 
             selectedFiles.length > 0 ? `${selectedFiles.length} file(s) selected` : 
             'Ready to convert'}
          </span>
          <span>
            Files: {files.length} • History: {conversionHistory.length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MediaConverter;