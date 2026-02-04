import React, { useState, useEffect, useRef } from 'react';

const SoundRecorder = ({ onClose }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [format, setFormat] = useState('wav');
  const [quality, setQuality] = useState('high');
  const [sampleRate, setSampleRate] = useState('44100');
  const [recordedFiles, setRecordedFiles] = useState([]);
  const [currentFile, setCurrentFile] = useState(null);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const recordIntervalRef = useRef(null);
  const playbackIntervalRef = useRef(null);
  const recordedChunksRef = useRef([]);

  useEffect(() => {
    // Initialize audio context
    const initAudioContext = async () => {
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      } catch (error) {
        console.error('Failed to initialize audio context:', error);
      }
    };
    
    initAudioContext();

    // Load demo recorded files
    const demoFiles = [
      {
        id: 'rec_001',
        name: 'Voice Memo 001.wav',
        duration: 15,
        size: '2.5 MB',
        format: 'WAV',
        sampleRate: '44.1 kHz',
        date: '2024-01-15 14:30'
      },
      {
        id: 'rec_002',
        name: 'Meeting Recording.wav',
        duration: 125,
        size: '18.2 MB',
        format: 'WAV',
        sampleRate: '44.1 kHz',
        date: '2024-01-14 10:15'
      },
      {
        id: 'rec_003',
        name: 'Quick Note.mp3',
        duration: 8,
        size: '128 KB',
        format: 'MP3',
        sampleRate: '22.05 kHz',
        date: '2024-01-13 16:45'
      }
    ];
    
    setRecordedFiles(demoFiles);

    return () => {
      // Cleanup
      if (recordIntervalRef.current) {
        clearInterval(recordIntervalRef.current);
      }
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: `audio/${format}` });
        const url = URL.createObjectURL(blob);
        
        const newFile = {
          id: `rec_${Date.now()}`,
          name: `Recording ${new Date().toLocaleString()}.${format}`,
          duration: recordTime,
          size: `${(blob.size / 1024 / 1024).toFixed(1)} MB`,
          format: format.toUpperCase(),
          sampleRate: `${sampleRate} Hz`,
          date: new Date().toLocaleString(),
          url: url
        };
        
        setRecordedFiles(prev => [newFile, ...prev]);
        setCurrentFile(newFile);
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
      setRecordTime(0);
      
      // Start audio level monitoring
      startAudioMonitoring(stream);
      
      // Start recording timer
      recordIntervalRef.current = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to start recording. Please check microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      
      if (recordIntervalRef.current) {
        clearInterval(recordIntervalRef.current);
      }
      
      // Stop audio monitoring
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        recordIntervalRef.current = setInterval(() => {
          setRecordTime(prev => prev + 1);
        }, 1000);
      } else {
        mediaRecorderRef.current.pause();
        if (recordIntervalRef.current) {
          clearInterval(recordIntervalRef.current);
        }
      }
      setIsPaused(!isPaused);
    }
  };

  const startAudioMonitoring = (stream) => {
    if (!audioContextRef.current) return;
    
    const source = audioContextRef.current.createMediaStreamSource(stream);
    analyserRef.current = audioContextRef.current.createAnalyser();
    source.connect(analyserRef.current);
    
    analyserRef.current.fftSize = 256;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    
    const updateAudioLevel = () => {
      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      setAudioLevel(average);
      
      if (isRecording) {
        requestAnimationFrame(updateAudioLevel);
      }
    };
    
    updateAudioLevel();
  };

  const playRecording = (file) => {
    setCurrentFile(file);
    setIsPlaying(true);
    setPlaybackTime(0);
    
    // Simulate playback
    playbackIntervalRef.current = setInterval(() => {
      setPlaybackTime(prev => {
        if (prev >= file.duration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopPlayback = () => {
    setIsPlaying(false);
    setPlaybackTime(0);
    
    if (playbackIntervalRef.current) {
      clearInterval(playbackIntervalRef.current);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getFormatOptions = () => {
    return [
      { value: 'wav', label: 'WAV (Uncompressed)' },
      { value: 'mp3', label: 'MP3 (Compressed)' },
      { value: 'ogg', label: 'OGG (Compressed)' },
      { value: 'webm', label: 'WebM (Compressed)' }
    ];
  };

  const getQualityOptions = () => {
    return [
      { value: 'low', label: 'Low (22 kHz)' },
      { value: 'medium', label: 'Medium (32 kHz)' },
      { value: 'high', label: 'High (44.1 kHz)' }
    ];
  };

  const getSampleRateOptions = () => {
    return [
      { value: '22050', label: '22.05 kHz' },
      { value: '44100', label: '44.1 kHz' },
      { value: '48000', label: '48 kHz' }
    ];
  };

  return (
    <div className="bg-[#c0c0c0] border-2 border-[#808080] shadow-lg" style={{ width: '640px', height: '480px' }}>
      {/* Title Bar */}
      <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-white text-xs font-bold">🎤 Sound Recorder</span>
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
          <span className="cursor-pointer hover:underline">Effects</span>
          <span className="cursor-pointer hover:underline">Help</span>
        </div>
      </div>

      {/* Main Recording Area */}
      <div className="flex-1 p-4">
        <div className="grid grid-cols-2 gap-4 h-full">
          {/* Recording Controls */}
          <div className="space-y-4">
            <div className="bg-white border border-[#000000] p-4">
              <div className="text-center">
                {/* Recording Status */}
                <div className="text-lg font-bold mb-4">
                  {isRecording ? (
                    <span className="text-red-600">● REC</span>
                  ) : isPaused ? (
                    <span className="text-yellow-600">⏸ PAUSED</span>
                  ) : (
                    <span className="text-gray-600">READY</span>
                  )}
                </div>

                {/* Timer Display */}
                <div className="text-2xl font-mono mb-4">
                  {formatTime(isRecording ? recordTime : playbackTime)}
                </div>

                {/* Audio Level Meter */}
                <div className="mb-4">
                  <div className="text-xs mb-1">Audio Level</div>
                  <div className="bg-[#c0c0c0] border border-inset border-[#000000] h-4 flex items-center">
                    <div 
                      className={`h-full transition-all duration-100 ${
                        isRecording ? 'bg-red-500' : 'bg-[#000080]'
                      }`}
                      style={{ width: `${(audioLevel / 255) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Recording Controls */}
                <div className="flex justify-center space-x-2 mb-4">
                  <button 
                    className={`w-12 h-12 border-2 border-[#000000] flex items-center justify-center text-xl ${
                      !isRecording ? 'bg-[#c0c0c0] hover:bg-[#a0a0a0]' : 'bg-red-500 text-white'
                    }`}
                    onClick={!isRecording ? startRecording : stopRecording}
                    title={!isRecording ? "Start Recording" : "Stop Recording"}
                  >
                    {!isRecording ? '⏺' : '⏹️'}
                  </button>
                  
                  {isRecording && (
                    <button 
                      className="w-12 h-12 border-2 border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0] flex items-center justify-center text-xl"
                      onClick={pauseRecording}
                      title={isPaused ? "Resume" : "Pause"}
                    >
                      {isPaused ? '▶️' : '⏸'}
                    </button>
                  )}
                </div>

                {/* Current File Playback */}
                {currentFile && (
                  <div className="border-t border-[#c0c0c0] pt-4">
                    <div className="text-sm font-bold mb-2">Playback: {currentFile.name}</div>
                    <div className="flex items-center space-x-2">
                      <button 
                        className="w-8 h-8 border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0] flex items-center justify-center text-sm"
                        onClick={isPlaying ? stopPlayback : () => playRecording(currentFile)}
                        title={isPlaying ? "Stop" : "Play"}
                      >
                        {isPlaying ? '⏹️' : '▶️'}
                      </button>
                      <div className="text-sm">
                        {formatTime(playbackTime)} / {formatTime(currentFile.duration)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recording Settings */}
            <div className="bg-white border border-[#000000] p-3">
              <div className="font-bold text-sm mb-2">Recording Settings</div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <label>Format:</label>
                  <select 
                    className="border border-[#000000] bg-white px-1"
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    disabled={isRecording}
                  >
                    {getFormatOptions().map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center justify-between">
                  <label>Quality:</label>
                  <select 
                    className="border border-[#000000] bg-white px-1"
                    value={quality}
                    onChange={(e) => setQuality(e.target.value)}
                    disabled={isRecording}
                  >
                    {getQualityOptions().map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center justify-between">
                  <label>Sample Rate:</label>
                  <select 
                    className="border border-[#000000] bg-white px-1"
                    value={sampleRate}
                    onChange={(e) => setSampleRate(e.target.value)}
                    disabled={isRecording}
                  >
                    {getSampleRateOptions().map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Recorded Files List */}
          <div className="bg-white border border-[#000000]">
            <div className="bg-[#000080] text-white px-2 py-1 text-sm font-bold">
              Recorded Files ({recordedFiles.length})
            </div>
            <div className="overflow-y-auto h-full">
              {recordedFiles.map((file) => (
                <div 
                  key={file.id}
                  className={`border-b border-[#c0c0c0] p-2 cursor-pointer hover:bg-[#e0e0ff] ${
                    currentFile?.id === file.id ? 'bg-[#000080] text-white' : ''
                  }`}
                  onClick={() => setCurrentFile(file)}
                >
                  <div className="text-sm font-bold truncate">{file.name}</div>
                  <div className="text-xs text-gray-600 flex justify-between">
                    <span>{formatTime(file.duration)}</span>
                    <span>{file.size}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {file.format} • {file.sampleRate} • {file.date}
                  </div>
                  <div className="mt-1 flex space-x-2">
                    <button 
                      className="text-xs px-2 py-1 border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                      onClick={(e) => {
                        e.stopPropagation();
                        playRecording(file);
                      }}
                    >
                      ▶️ Play
                    </button>
                    <button 
                      className="text-xs px-2 py-1 border border-[#000000] bg-[#c0c0c0] hover:bg-[#a0a0a0]"
                      onClick={(e) => {
                        e.stopPropagation();
                        alert('Edit audio file...');
                      }}
                    >
                      ✂️ Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t border-[#808080] px-2 py-1 text-xs">
        <div className="flex justify-between">
          <span>
            {isRecording ? `Recording... ${formatTime(recordTime)}` : 
             isPlaying ? `Playing ${currentFile?.name}` : 
             'Ready to record'}
          </span>
          <span>
            {format.toUpperCase()} • {sampleRate} Hz • {quality} quality
          </span>
        </div>
      </div>
    </div>
  );
};

export default SoundRecorder;