// Main application entry point
import { PerformanceMonitor } from './performance-monitor.js';
import { StorageManager } from './storage.js';

class VJMixer {
    constructor() {
        this.initialized = false;
        this.performanceMonitor = new PerformanceMonitor();
        this.storageManager = new StorageManager();
        this.videoEngine = null;
        this.layerManager = null;
        this.sequencer = null;
        this.uiManager = null;
        this.assignmentManager = null;
        this.patternManager = null;
        this.midiController = null;
        this.shaderManager = null;
        this.audioEngine = null;
        this.audioReactiveMode = false;
    }

    async init() {
        try {
            console.log('Initializing VJ Mixer Application...');
            
            // Show loading state
            this.showLoading();
            
            // Ensure DOM is ready
            if (document.readyState !== 'complete') {
                await new Promise(resolve => {
                    if (document.readyState === 'loading') {
                        document.addEventListener('DOMContentLoaded', resolve);
                    } else {
                        resolve();
                    }
                });
            }
            
            // Create UI elements first before module initialization
            await this.createMissingUIElements();
            
            // Initialize modules in correct order with better error handling
            await this.initializeModules();
            
            // Set up cross-module connections
            this.setupModuleConnections();
            
            // Initialize UI event listeners
            this.setupUI();
            
            // Start performance monitoring
            this.performanceMonitor.start();
            
            // Load saved state
            this.loadState();
            
            // Hide loading state
            this.hideLoading();
            
            this.initialized = true;
            console.log('VJ Mixer initialized successfully');
            
            // Make globally available
            window.vjMixer = this;
            
            // Show success notification
            setTimeout(() => {
                if (this.uiManager) {
                    this.uiManager.showNotification('Application initialized successfully', 'success');
                }
            }, 500);
            
        } catch (error) {
            console.error('Failed to initialize VJ Mixer:', error);
            this.showError(`Failed to initialize application: ${error.message}. Please refresh and try again.`);
        }
    }

    async initializeModules() {
        try {
            console.log('Initializing core modules...');
            
            // Initialize video engine first
            try {
                const { VideoEngine } = await import('./video-engine.js');
                this.videoEngine = new VideoEngine();
                await this.videoEngine.init();
                console.log('✓ Video Engine initialized');
            } catch (error) {
                console.error('Video Engine failed:', error);
                throw new Error(`Video Engine initialization failed: ${error.message}`);
            }

            // Initialize layer manager
            try {
                const { LayerManager } = await import('./layer-manager.js');
                this.layerManager = new LayerManager(this.videoEngine);
                this.layerManager.init();
                console.log('✓ Layer Manager initialized');
            } catch (error) {
                console.error('Layer Manager failed:', error);
                throw new Error(`Layer Manager initialization failed: ${error.message}`);
            }

            // Initialize sequencer
            try {
                const { Sequencer } = await import('./sequencer.js');
                this.sequencer = new Sequencer();
                console.log('✓ Sequencer initialized');
            } catch (error) {
                console.error('Sequencer failed:', error);
                throw new Error(`Sequencer initialization failed: ${error.message}`);
            }

            // Initialize UI manager
            try {
                const { UIManager } = await import('./ui-manager.js');
                this.uiManager = new UIManager(this);
                console.log('✓ UI Manager initialized');
            } catch (error) {
                console.error('UI Manager failed:', error);
                throw new Error(`UI Manager initialization failed: ${error.message}`);
            }

            // Initialize assignment manager
            try {
                const { AssignmentManager } = await import('./assignment-manager.js');
                this.assignmentManager = new AssignmentManager();
                console.log('✓ Assignment Manager initialized');
            } catch (error) {
                console.error('Assignment Manager failed:', error);
                throw new Error(`Assignment Manager initialization failed: ${error.message}`);
            }

            // Initialize pattern manager
            try {
                const { PatternManager } = await import('./pattern-manager.js');
                this.patternManager = new PatternManager();
                console.log('✓ Pattern Manager initialized');
            } catch (error) {
                console.error('Pattern Manager failed:', error);
                throw new Error(`Pattern Manager initialization failed: ${error.message}`);
            }

            // Initialize MIDI controller (non-critical)
            try {
                const { MIDIController } = await import('./midi-controller.js');
                this.midiController = new MIDIController();
                await this.midiController.init();
                console.log('✓ MIDI Controller initialized');
            } catch (error) {
                console.warn('MIDI Controller failed (non-critical):', error);
                // MIDI is optional, continue without it
            }

            // Initialize shader manager (non-critical)
            try {
                const { ShaderManager } = await import('./shader-manager.js');
                this.shaderManager = new ShaderManager();
                await this.shaderManager.init();
                console.log('✓ Shader Manager initialized');
            } catch (error) {
                console.warn('Shader Manager failed (non-critical):', error);
                // Shaders are optional, continue without them
            }

            // Initialize audio engine (non-critical)
            try {
                const { AudioEngine } = await import('./audio-engine.js');
                this.audioEngine = new AudioEngine();
                await this.audioEngine.init();
                console.log('✓ Audio Engine initialized');
            } catch (error) {
                console.warn('Audio Engine failed (non-critical):', error);
                // Audio is optional, continue without it
            }
            
            console.log('All modules initialized successfully');
            
        } catch (error) {
            console.error('Module initialization failed:', error);
            throw error;
        }
    }

    setupModuleConnections() {
        // Connect sequencer to layer manager
        this.sequencer.onStepChange = (step, data) => {
            this.handleSequencerStep(step, data);
        };

        // Connect MIDI to assignment manager
        this.midiController.onMIDIMessage = (message) => {
            this.assignmentManager.handleMIDI(message);
        };

        // Connect pattern manager to sequencer
        this.patternManager.sequencer = this.sequencer;

        // Enhanced audio engine connections
        this.audioEngine.onBeat = (beatData) => {
            this.handleAudioBeat(beatData);
            // Pass audio data to shader manager for reactive effects
            if (this.shaderManager) {
                this.shaderManager.setAudioData(beatData);
            }
        };

        this.audioEngine.onFrequencyData = (frequencyData, bands) => {
            this.handleAudioFrequencyData(frequencyData, bands);
            // Update spectrum analyzer visualization
            this.updateSpectrumAnalyzer(frequencyData);
        };

        this.audioEngine.onEnergyChange = (energyData) => {
            this.handleAudioEnergyChange(energyData);
        };
    }

    updateSpectrumAnalyzer(frequencyData) {
        const canvas = document.getElementById('frequency-display');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Create gradient background
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, 'rgba(26, 26, 42, 0.9)');
        gradient.addColorStop(1, 'rgba(42, 42, 42, 0.9)');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Enhanced frequency visualization with better colors
        const barWidth = width / frequencyData.length * 2;
        for (let i = 0; i < frequencyData.length / 2; i++) {
            const barHeight = (frequencyData[i] / 255) * height;
            const x = i * barWidth;
            const normalizedHeight = barHeight / height;
            
            // Dynamic color based on frequency and amplitude
            const hue = (i / frequencyData.length) * 300 + 180; // Purple to cyan range
            const saturation = 80 + normalizedHeight * 20;
            const lightness = 40 + normalizedHeight * 40;
            
            ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
            ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
            
            // Add glow effect for high amplitude
            if (normalizedHeight > 0.7) {
                ctx.shadowColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
                ctx.shadowBlur = 10;
                ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
                ctx.shadowBlur = 0;
            }
        }
    }

    setupUI() {
        // Setup UI event listeners
        this.uiManager.setupEventListeners();
        
        // Setup performance display
        this.setupPerformanceDisplay();
    }

    async createMissingUIElements() {
        try {
            console.log('Creating UI elements...');
            
            // Ensure main elements exist
            this.ensureMainElements();
            
            // Add header controls
            const header = document.getElementById('main-header');
            const controlsDiv = header?.querySelector('#controls');
            
            if (controlsDiv) {
                controlsDiv.innerHTML = `
                    <div class="control-group">
                        <button id="start-playback-btn" class="assignable">▶️ START ALL</button>
                        <button id="key-assignment-btn" class="assignable">🎹 Key Assign</button>
                        <button id="midi-assignment-btn" class="assignable">🎛️ MIDI Assign</button>
                        <button id="audio-reactive-btn">🎵 Audio Reactive</button>
                        <button id="output-window-btn">📺 Output</button>
                        <button id="fullscreen-btn">⛶ Fullscreen</button>
                        <button id="reset-btn" class="emergency-btn">🔄 Reset</button>
                    </div>
                    <div class="control-group">
                        <label>BPM:</label>
                        <input type="number" id="bpm-input" value="120" min="60" max="200">
                        <button id="tap-tempo-btn">TAP</button>
                        <button id="audio-sync-bpm-btn">🎵 SYNC</button>
                    </div>
                    <div id="performance-monitor">
                        <div id="performance-display">FPS: 0 | Frame: 0ms | Memory: 0MB</div>
                        <div id="audio-levels"></div>
                    </div>
                `;
            }

            // Add sequencer section to layer manager
            const layerManager = document.getElementById('layer-manager');
            if (layerManager) {
                layerManager.innerHTML = `
                    <div id="layers-container"></div>
                `;
            }

            // Add pattern manager with combined beat sensitivity
            const patternManager = document.getElementById('pattern-manager');
            if (patternManager) {
                patternManager.innerHTML = `
                    <div id="effects-panel">
                        <div id="effects-grid">
                            <button class="effect-btn assignable audio-reactive" data-effect="flash">⚡ FLASH</button>
                            <button class="effect-btn assignable audio-reactive" data-effect="strobe">🔥 STROBE</button>
                            <button class="effect-btn assignable audio-reactive" data-effect="blur">🌫️ BLUR</button>
                            <button class="effect-btn assignable audio-reactive" data-effect="kaleidoscope">🔮 KALEID</button>
                            <button class="effect-btn assignable audio-reactive" data-effect="mirror">🪞 MIRROR</button>
                            <button class="effect-btn assignable audio-reactive" data-effect="pixelate">📱 PIXEL</button>
                            <button class="effect-btn assignable audio-reactive" data-effect="invert">🔄 INVERT</button>
                            <button class="effect-btn assignable audio-reactive" data-effect="posterize">🎨 POSTER</button>
                        </div>
                    </div>
                    <div id="sequencer-section">
                        <div id="audio-controls">
                            <div class="audio-visualizer">
                                <canvas id="frequency-display" width="300" height="60"></canvas>
                            </div>
                            <div class="audio-reactive-controls">
                                <label>Beat Sensitivity:</label>
                                <input type="range" id="beat-sensitivity" min="0.1" max="1" step="0.1" value="0.3">
                                <div class="frequency-bands">
                                    <div class="band-meter" data-band="bass">BASS</div>
                                    <div class="band-meter" data-band="mid">MID</div>
                                    <div class="band-meter" data-band="high">HIGH</div>
                                </div>
                            </div>
                        </div>
                        <div id="sequencer-grid">
                            ${Array.from({length: 8}, (_, i) => `
                                <div class="sequencer-step assignable audio-reactive" data-step="${i}" data-action="step">
                                    <div class="step-number">${i + 1}</div>
                                    <div class="audio-trigger-indicator"></div>
                                </div>
                            `).join('')}
                        </div>
                        <div id="sequencer-controls">
                            <button id="sequencer-play-btn">▶️ PLAY</button>
                            <button id="sequencer-stop-btn">⏹️ STOP</button>
                            <button id="audio-sync-btn">🎵 AUDIO SYNC</button>
                            <div id="beat-indicator"></div>
                            <div id="step-counter">Step: 1/8</div>
                        </div>
                        <div class="pattern-controls">
                            <button id="record-pattern-btn" class="pattern-btn">🔴 REC PATTERN</button>
                            <button id="play-pattern-btn" class="pattern-btn">▶️ PLAY</button>
                            <button id="clear-pattern-btn" class="pattern-btn">🗑️ CLEAR</button>
                        </div>
                    </div>
                `;
            }

            // Add video preview section with crossfader moved below
            const videoPreview = document.getElementById('video-preview');
            if (videoPreview) {
                videoPreview.innerHTML = `
                    <div id="preview-section">
                        <canvas id="preview-canvas" width="400" height="300"></canvas>
                        <div id="preview-controls">
                            <input type="file" id="video-file-input" accept="video/mp4,video/webm,video/quicktime,video/avi,video/*" multiple style="display: none;">
                            <button onclick="document.getElementById('video-file-input').click()">📁 Load Videos</button>
                            <button id="preview-play-btn">▶️ Play All</button>
                            <button id="preview-stop-btn">⏹️ Stop All</button>
                            <span class="help-text">or drag & drop</span>
                        </div>
                        <div id="audio-preview-controls">
                            <div class="audio-control-row">
                                <label>Audio Layer:</label>
                                <select id="audio-layer-select">
                                    <option value="">No Audio</option>
                                    <option value="0">Layer 1</option>
                                    <option value="1">Layer 2</option>
                                    <option value="2">Layer 3</option>
                                    <option value="3">Layer 4</option>
                                    <option value="4">Layer 5</option>
                                    <option value="5">Layer 6</option>
                                </select>
                            </div>
                            <div class="audio-control-row">
                                <button id="audio-play-btn">▶️ Play Audio</button>
                                <button id="audio-stop-btn">⏹️ Stop Audio</button>
                                <button id="audio-next-btn">⏭️ Next Track</button>
                                <button id="audio-prev-btn">⏮️ Previous Track</button>
                            </div>
                            <div class="current-audio-track">
                                <span id="current-track-name">No track selected</span>
                                <span id="current-track-info">0/0</span>
                            </div>
                            <div id="audio-progress">
                                <input type="range" id="audio-progress-bar" min="0" max="100" value="0">
                                <span id="audio-time">00:00 / 00:00</span>
                            </div>
                        </div>
                        <div id="master-controls">
                            <div class="master-row">
                                <div class="crossfader-section">
                                    <div class="crossfader-labels">
                                        <span>A</span>
                                        <span>B</span>
                                    </div>
                                    <input type="range" id="crossfader" class="crossfader" min="0" max="1" step="0.01" value="0.5">
                                </div>
                                <div class="master-opacity-section">
                                    <label>Master</label>
                                    <input type="range" id="master-opacity" class="master-opacity" min="0" max="1" step="0.01" value="1">
                                    <span class="opacity-value">100%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }

            // Add overlays
            const overlays = document.getElementById('overlays');
            if (overlays) {
                overlays.innerHTML = `
                    <div id="assignment-overlay" class="overlay hidden">
                        <div class="overlay-content">
                            <h3 id="assignment-title">Assignment Mode</h3>
                            <p>Click on any control to assign it, or right-click to remove assignment.</p>
                            <button id="exit-assignment-btn">Exit Assignment Mode</button>
                        </div>
                    </div>
                `;
            }

            // Add notifications container
            const notifications = document.getElementById('notifications');
            if (notifications) {
                notifications.innerHTML = `<div id="notification-container"></div>`;
            }
            
            // Set up basic event listeners
            this.setupBasicEventListeners();
            
            console.log('✓ UI elements created successfully');
            
        } catch (error) {
            console.error('Failed to create UI elements:', error);
            throw new Error(`UI creation failed: ${error.message}`);
        }
    }
    
    ensureMainElements() {
        // Ensure all required main elements exist
        const requiredElements = [
            { id: 'main-header', tag: 'header' },
            { id: 'controls', tag: 'div', parent: 'main-header' },
            { id: 'main-content', tag: 'main' },
            { id: 'sequencer-container', tag: 'div', parent: 'main-content' },
            { id: 'layer-manager', tag: 'div', parent: 'sequencer-container' },
            { id: 'pattern-manager', tag: 'div', parent: 'sequencer-container' },
            { id: 'video-preview', tag: 'div', parent: 'sequencer-container' },
            { id: 'notifications', tag: 'div' },
            { id: 'overlays', tag: 'div' }
        ];
        
        requiredElements.forEach(({ id, tag, parent }) => {
            if (!document.getElementById(id)) {
                const element = document.createElement(tag);
                element.id = id;
                
                if (parent) {
                    const parentElement = document.getElementById(parent);
                    if (parentElement) {
                        parentElement.appendChild(element);
                    } else {
                        document.body.appendChild(element);
                    }
                } else {
                    document.body.appendChild(element);
                }
                
                console.log(`Created missing element: ${id}`);
            }
        });
    }
    
    setupBasicEventListeners() {
        // Start playback button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'start-playback-btn') {
                this.startAllVideos();
            }
        });
        
        // Video file input handler with improved error handling
        const videoFileInput = document.getElementById('video-file-input');
        if (videoFileInput) {
            // Remove any existing listeners
            videoFileInput.replaceWith(videoFileInput.cloneNode(true));
            const newVideoInput = document.getElementById('video-file-input');
            
            newVideoInput.addEventListener('change', async (e) => {
                if (e.target.files.length > 0 && this.uiManager) {
                    await this.uiManager.handleVideoFiles(e.target.files);
                    e.target.value = ''; // Reset input
                }
            });
        }
        
        // Effect button handlers with improved touch support
        document.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('effect-btn')) {
                const effect = e.target.dataset.effect;
                if (effect) {
                    this.startEffect(effect);
                }
            }
        });
        
        document.addEventListener('touchstart', (e) => {
            if (e.target.classList.contains('effect-btn')) {
                const effect = e.target.dataset.effect;
                if (effect) {
                    this.startEffect(effect);
                }
            }
        }, { passive: true });
        
        document.addEventListener('mouseup', (e) => {
            if (e.target.classList.contains('effect-btn')) {
                const effect = e.target.dataset.effect;
                if (effect) {
                    this.stopEffect(effect);
                }
            }
        });
        
        document.addEventListener('touchend', (e) => {
            if (e.target.classList.contains('effect-btn')) {
                const effect = e.target.dataset.effect;
                if (effect) {
                    this.stopEffect(effect);
                }
            }
        }, { passive: true });
        
        // Mouse leave for effect buttons
        document.addEventListener('mouseleave', (e) => {
            if (e.target.classList.contains('effect-btn')) {
                const effect = e.target.dataset.effect;
                if (effect) {
                    this.stopEffect(effect);
                }
            }
        });
        
        // Enhanced preview controls with audio
        document.addEventListener('click', (e) => {
            try {
                if (e.target.id === 'record-pattern-btn' && this.patternManager) {
                    this.patternManager.toggleRecording();
                } else if (e.target.id === 'play-pattern-btn' && this.patternManager) {
                    this.patternManager.playPattern();
                } else if (e.target.id === 'clear-pattern-btn' && this.patternManager) {
                    this.patternManager.clearPattern();
                } else if (e.target.id === 'preview-play-btn') {
                    this.playAllMedia();
                } else if (e.target.id === 'preview-stop-btn') {
                    this.stopAllMedia();
                } else if (e.target.id === 'audio-play-btn') {
                    this.playSelectedAudio();
                } else if (e.target.id === 'audio-stop-btn') {
                    this.stopSelectedAudio();
                } else if (e.target.id === 'audio-next-btn') {
                    this.nextAudioTrack();
                } else if (e.target.id === 'audio-prev-btn') {
                    this.previousAudioTrack();
                }
            } catch (error) {
                console.error('Error handling click event:', error);
                if (this.uiManager) {
                    this.uiManager.showNotification('Error: ' + error.message, 'error');
                }
            }
        });

        // Audio layer selection change
        document.addEventListener('change', (e) => {
            if (e.target.id === 'audio-layer-select') {
                this.updateAudioPreviewDisplay();
            }
        });

        // Audio progress bar
        document.addEventListener('input', (e) => {
            if (e.target.id === 'audio-progress-bar') {
                this.seekAudio(parseFloat(e.target.value));
            }
        });
    }

    playAllMedia() {
        if (this.layerManager) {
            let videoCount = 0;
            let audioCount = 0;
            
            // Start videos and audio
            this.layerManager.layers.forEach((layer, index) => {
                if (layer.video && layer.video.readyState >= 2) {
                    layer.video.play().catch(error => {
                        console.warn(`Failed to start video on layer ${index}:`, error);
                    });
                    videoCount++;
                    
                    // Set initial opacity if not set
                    if (layer.opacity === 0) {
                        this.layerManager.setLayerOpacity(index, 0.5);
                    }
                }

                if (layer.audio && !layer.isAudioPlaying) {
                    this.layerManager.playAudio(index);
                    audioCount++;
                }
            });
            
            if (this.uiManager) {
                this.uiManager.showNotification(
                    `Started ${videoCount} video(s) and ${audioCount} audio track(s)`, 
                    'success'
                );
            }
        }
    }

    stopAllMedia() {
        if (this.layerManager) {
            // Stop videos and audio
            this.layerManager.layers.forEach((layer, index) => {
                if (layer.video) {
                    layer.video.pause();
                }
                if (layer.audio && layer.isAudioPlaying) {
                    this.layerManager.stopAudio(index);
                }
            });
            
            if (this.uiManager) {
                this.uiManager.showNotification('All media playback stopped', 'info');
            }
        }
    }

    startAllVideos() {
        this.playAllMedia();
    }

    setupPerformanceDisplay() {
        const display = document.getElementById('performance-display');
        if (display) {
            this.performanceMonitor.updateDisplay = () => {
                const metrics = this.performanceMonitor.getMetrics();
                display.innerHTML = `
                    FPS: ${metrics.fps} | 
                    Frame: ${metrics.frameTime.toFixed(2)}ms | 
                    Memory: ${metrics.memory}MB
                `;
            };
        }
    }

    handleSequencerStep(step, data) {
        // Update UI
        document.querySelectorAll('.sequencer-step').forEach((el, index) => {
            el.classList.toggle('current', index === step);
        });

        // Update step counter
        const stepCounter = document.getElementById('step-counter');
        if (stepCounter) {
            stepCounter.textContent = `Step: ${step + 1}/8`;
        }

        // Trigger beat indicator
        const beatIndicator = document.getElementById('beat-indicator');
        if (beatIndicator) {
            beatIndicator.classList.add('beat');
            setTimeout(() => beatIndicator.classList.remove('beat'), 150);
        }

        // Apply step data to layers
        if (data && this.layerManager) {
            this.layerManager.layers.forEach((layer, index) => {
                if (data.layer === index) {
                    layer.element.classList.add('step-triggered');
                    setTimeout(() => layer.element.classList.remove('step-triggered'), 400);
                    
                    if (data.opacity !== undefined) {
                        this.layerManager.setLayerOpacity(index, data.opacity);
                    }
                }
            });
        }

        // Record pattern if recording
        if (this.patternManager && this.patternManager.isRecording) {
            this.patternManager.recordStep(step, data);
        }
    }

    startEffect(effectName) {
        console.log('Starting effect:', effectName);
        
        if (this.shaderManager) {
            this.shaderManager.enableEffect(effectName);
        }
        
        // Apply effect to video engine
        if (this.videoEngine) {
            this.videoEngine.enableEffect(effectName);
        }
        
        // Update UI
        const effectBtn = document.querySelector(`[data-effect="${effectName}"]`);
        if (effectBtn) {
            effectBtn.classList.add('active');
        }
        
        // Show visual feedback
        if (this.uiManager) {
            this.uiManager.showNotification(`Effect ${effectName} enabled`, 'info', 1000);
        }
    }

    stopEffect(effectName) {
        console.log('Stopping effect:', effectName);
        
        if (this.shaderManager) {
            this.shaderManager.disableEffect(effectName);
        }
        
        // Remove effect from video engine
        if (this.videoEngine) {
            this.videoEngine.disableEffect(effectName);
        }
        
        // Update UI
        const effectBtn = document.querySelector(`[data-effect="${effectName}"]`);
        if (effectBtn) {
            effectBtn.classList.remove('active');
        }
    }

    emergencyStop() {
        // Stop all playback
        if (this.sequencer) {
            this.sequencer.stop();
        }
        
        // Reset all layers
        if (this.layerManager) {
            this.layerManager.layers.forEach((layer, index) => {
                this.layerManager.setLayerOpacity(index, 0);
            });
        }
        
        // Disable all effects
        if (this.shaderManager) {
            this.shaderManager.disableAllEffects();
        }
        
        // Show notification
        if (this.uiManager) {
            this.uiManager.showNotification('Emergency stop activated', 'warning');
        }
    }

    reset() {
        // Reset all modules
        if (this.layerManager) {
            this.layerManager.reset();
        }
        
        if (this.sequencer) {
            this.sequencer.reset();
        }
        
        if (this.patternManager) {
            this.patternManager.clearPattern();
        }
        
        if (this.assignmentManager) {
            this.assignmentManager.clear();
        }
        
        if (this.uiManager) {
            this.uiManager.showNotification('System reset', 'info');
        }
    }

    saveState() {
        const state = {
            layers: this.layerManager?.getLayers(),
            assignments: this.assignmentManager?.getAssignments(),
            patterns: this.patternManager?.getPatterns(),
            bpm: this.sequencer?.bpm
        };
        
        this.storageManager.save('application-state', state);
    }

    loadState() {
        const state = this.storageManager.load('application-state');
        if (state) {
            if (state.assignments && this.assignmentManager) {
                this.assignmentManager.setAssignments(state.assignments);
            }
            
            if (state.patterns && this.patternManager) {
                this.patternManager.setPatterns(state.patterns);
            }
            
            if (state.bpm && this.sequencer) {
                this.sequencer.setBPM(state.bpm);
                const bpmInput = document.getElementById('bpm-input');
                if (bpmInput) {
                    bpmInput.value = state.bpm;
                }
            }
        }
    }

    showLoading() {
        const app = document.getElementById('app');
        if (app) {
            // Create loading overlay without replacing existing content
            const loadingOverlay = document.createElement('div');
            loadingOverlay.className = 'loading-overlay';
            loadingOverlay.innerHTML = `
                <div class="loading-spinner"></div>
                <div class="loading-text">Loading VJ Mixer...</div>
            `;
            app.appendChild(loadingOverlay);
        }
    }

    hideLoading() {
        const loading = document.querySelector('.loading-overlay');
        if (loading && loading.parentNode) {
            loading.parentNode.removeChild(loading);
        }
    }

    showError(message) {
        console.error('Application Error:', message);
        
        // Try to show error in existing container, or create one
        const app = document.getElementById('app');
        if (app) {
            // Remove loading overlay if it exists
            const loading = app.querySelector('.loading-overlay');
            if (loading) loading.remove();
            
            // Create error message
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message-main';
            errorDiv.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%);
                color: white;
                padding: 30px;
                border-radius: 10px;
                text-align: center;
                max-width: 500px;
                z-index: 10000;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            `;
            errorDiv.innerHTML = `
                <h3>Initialization Error</h3>
                <p>${message}</p>
                <button onclick="window.location.reload()" style="
                    background: white;
                    color: #ff5252;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 15px;
                    font-weight: bold;
                ">Refresh Page</button>
            `;
            app.appendChild(errorDiv);
        }
    }

    createAdvancedParticleSystem() {
        // Create particle system container
        if (!document.getElementById('particle-burst-system')) {
            const particleSystem = document.createElement('div');
            particleSystem.id = 'particle-burst-system';
            particleSystem.className = 'particle-burst-system';
            document.body.appendChild(particleSystem);
        }
    }

    createAdvancedParticleBurst(x, y, energy, type = 'default') {
        this.createAdvancedParticleSystem();
        
        const particleSystem = document.getElementById('particle-burst-system');
        const particleCount = Math.floor(energy * 20) + 5;
        
        const colors = {
            default: 'rgba(78, 205, 196, 1)',
            bass: 'rgba(255, 107, 107, 1)',
            mid: 'rgba(78, 205, 196, 1)',
            high: 'rgba(156, 39, 176, 1)',
            beat: 'rgba(255, 167, 38, 1)'
        };

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle-advanced';
            
            const angle = (i / particleCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
            const distance = 80 + energy * 120 + Math.random() * 40;
            const particleX = Math.cos(angle) * distance;
            const particleY = Math.sin(angle) * distance;
            
            particle.style.cssText = `
                left: ${x}px;
                top: ${y}px;
                background: radial-gradient(circle, ${colors[type]} 0%, transparent 70%);
                --particle-x: ${particleX}px;
                --particle-y: ${particleY}px;
                animation-delay: ${Math.random() * 0.2}s;
                animation-duration: ${1.5 + Math.random() * 1}s;
            `;
            
            particleSystem.appendChild(particle);
            
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.remove();
                }
            }, 2500);
        }
    }

    createAdvancedBeatFlash(beatData) {
        const flash = document.createElement('div');
        flash.className = 'beat-flash-advanced';
        
        // Add intensity-based styling
        const intensity = beatData.energy;
        flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle at center, 
                rgba(78, 205, 196, ${intensity * 0.3}) 0%, 
                rgba(255, 107, 107, ${intensity * 0.2}) 30%, 
                transparent 70%);
            pointer-events: none;
            z-index: 999;
            animation: beatFlashFade 0.15s ease-out;
        `;
        
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 150);
    }

    handleAudioBeat(beatData) {
        if (!this.audioReactiveMode) return;

        // Enhanced beat flash with particle system
        this.createAdvancedBeatFlash(beatData);

        // Create particle burst at beat indicator
        const beatIndicator = document.getElementById('beat-indicator');
        if (beatIndicator) {
            const rect = beatIndicator.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            this.createAdvancedParticleBurst(centerX, centerY, beatData.energy, 'beat');
            
            beatIndicator.classList.add('beat-detected');
            setTimeout(() => beatIndicator.classList.remove('beat-detected'), 1000);
        }

        // Enhanced effect triggers with particle effects
        document.querySelectorAll('.effect-btn.audio-reactive').forEach(btn => {
            const effect = btn.dataset.effect;
            const sensitivity = this.getEffectSensitivity(effect);
            const frequencyBand = this.getEffectFrequencyBand(effect);
            const bandEnergy = beatData.bands[frequencyBand]?.energy || 0;
            
            btn.style.setProperty('--frequency-level', `${bandEnergy * 100}%`);
            btn.classList.add('frequency-reactive');
            
            if (Math.random() < bandEnergy * sensitivity) {
                this.triggerEffectWithAdvancedParticles(btn, bandEnergy, frequencyBand);
            }
        });

        // Enhanced audio-reactive layer triggers
        this.triggerAdvancedAudioLayers(beatData);

        // Auto-sync BPM
        if (document.getElementById('audio-sync-bpm-btn')?.classList.contains('active')) {
            this.autoSyncBPM();
        }
    }

    triggerEffectWithAdvancedParticles(button, energy, bandType) {
        button.classList.add('beat-reactive', 'burst-effect', 'holographic');
        
        // Create particle burst from button
        if (energy > 0.6) {
            const rect = button.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            this.createAdvancedParticleBurst(centerX, centerY, energy, bandType);
        }
        
        setTimeout(() => {
            button.classList.remove('beat-reactive', 'burst-effect', 'holographic');
        }, 400);
    }

    triggerAdvancedAudioLayers(beatData) {
        if (!this.layerManager) return;

        // Enhanced layer audio reactivity with particle effects
        if (beatData.bands.bass && beatData.bands.bass.energy > 0.7) {
            this.triggerLayerWithAdvancedVisuals(0, beatData.bands.bass.energy, 'bass');
        }
        if (beatData.bands.mid && beatData.bands.mid.energy > 0.6) {
            this.triggerLayerWithAdvancedVisuals(1, beatData.bands.mid.energy, 'mid');
        }
        if (beatData.bands.brilliance && beatData.bands.brilliance.energy > 0.5) {
            this.triggerLayerWithAdvancedVisuals(2, beatData.bands.brilliance.energy, 'high');
        }
    }

    triggerLayerWithAdvancedVisuals(layerIndex, energy, bandType) {
        const layer = this.layerManager.layers[layerIndex];
        if (!layer) return;

        // Audio-reactive opacity with enhanced animation
        const targetOpacity = Math.min(1, energy);
        this.layerManager.animateOpacity(layerIndex, targetOpacity, 80);
        
        setTimeout(() => {
            this.layerManager.animateOpacity(layerIndex, layer.opacity * 0.85, 600);
        }, 150);

        // Enhanced visual feedback with advanced effects
        layer.element.classList.add('audio-visualization-advanced', 'liquid-transition');
        layer.element.style.setProperty('--audio-intensity', energy);
        
        // Create particles from layer
        if (energy > 0.8) {
            const rect = layer.element.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            this.createAdvancedParticleBurst(centerX, centerY, energy * 0.7, bandType);
        }
        
        setTimeout(() => {
            layer.element.classList.remove('audio-visualization-advanced', 'liquid-transition');
            layer.element.style.removeProperty('--audio-intensity');
        }, 350);
    }

    getEffectSensitivity(effect) {
        const sensitivities = {
            'flash': 0.85,
            'strobe': 0.9,
            'kaleidoscope': 0.65,
            'wave': 0.75,
            'chromatic': 0.55,
            'blur': 0.7,
            'mirror': 0.6,
            'pixelate': 0.8,
            'invert': 0.65,
            'posterize': 0.7
        };
        return sensitivities[effect] || 0.6;
    }

    getEffectFrequencyBand(effect) {
        const bandMapping = {
            'flash': 'bass',
            'strobe': 'mid',
            'kaleidoscope': 'brilliance',
            'wave': 'mid',
            'chromatic': 'highMid',
            'blur': 'bass',
            'mirror': 'presence',
            'pixelate': 'brilliance',
            'invert': 'mid',
            'posterize': 'highMid'
        };
        return bandMapping[effect] || 'mid';
    }

    handleAudioFrequencyData(frequencyData, bands) {
        if (!this.audioReactiveMode) return;

        // Update frequency display
        this.updateFrequencyDisplay(frequencyData);

        // Update band meters
        Object.keys(bands).forEach(bandName => {
            const meter = document.querySelector(`[data-band="${bandName}"]`);
            if (meter) {
                const energy = bands[bandName].energy;
                meter.style.height = `${energy * 100}%`;
                meter.style.backgroundColor = `hsl(${120 - energy * 120}, 80%, 50%)`;
            }
        });

        // Audio-reactive opacity modulation
        if (this.layerManager) {
            this.layerManager.layers.forEach((layer, index) => {
                if (layer.syncToSequencer) {
                    const bandEnergy = this.getLayerBandEnergy(index, bands);
                    const modulatedOpacity = layer.opacity * (0.5 + bandEnergy * 0.5);
                    this.videoEngine.setLayerOpacity(index, modulatedOpacity);
                }
            });
        }
    }

    handleAudioEnergyChange(energyData) {
        // Update audio levels display
        const audioLevels = document.getElementById('audio-levels');
        if (audioLevels) {
            const level = energyData.current * 100;
            audioLevels.innerHTML = `Audio: ${level.toFixed(1)}%`;
            audioLevels.style.color = level > 50 ? '#4ecdc4' : '#888';
        }
    }

    updateFrequencyDisplay(frequencyData) {
        const canvas = document.getElementById('frequency-display');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        // Draw frequency bars
        const barWidth = width / frequencyData.length * 2;
        for (let i = 0; i < frequencyData.length / 2; i++) {
            const barHeight = (frequencyData[i] / 255) * height;
            const x = i * barWidth;
            const hue = (i / frequencyData.length) * 360;
            
            ctx.fillStyle = `hsl(${hue}, 80%, 50%)`;
            ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
        }
    }

    getLayerBandEnergy(layerIndex, bands) {
        // Map layers to frequency bands
        const bandMapping = ['bass', 'mid', 'brilliance'];
        const bandName = bandMapping[layerIndex % bandMapping.length];
        return bands[bandName] ? bands[bandName].energy : 0;
    }

    autoSyncBPM() {
        // Implement automatic BPM detection and sync
        if (this.audioEngine) {
            const estimatedBPM = this.estimateBPMFromAudio();
            if (estimatedBPM && Math.abs(estimatedBPM - this.sequencer.bpm) > 5) {
                this.sequencer.setBPM(estimatedBPM);
                const bpmInput = document.getElementById('bpm-input');
                if (bpmInput) {
                    bpmInput.value = estimatedBPM;
                }
                this.uiManager.showNotification(`BPM synced to ${estimatedBPM}`, 'success');
            }
        }
    }

    estimateBPMFromAudio() {
        // Simple BPM estimation based on beat intervals
        if (!this.audioEngine || this.audioEngine.energyHistory.length < 20) return null;
        
        // This is a simplified estimation - a real implementation would be more sophisticated
        const intervals = [];
        let lastPeak = 0;
        
        for (let i = 1; i < this.audioEngine.energyHistory.length; i++) {
            if (this.audioEngine.energyHistory[i] > this.audioEngine.energyHistory[i-1] && 
                this.audioEngine.energyHistory[i] > 0.5) {
                if (lastPeak > 0) {
                    intervals.push(i - lastPeak);
                }
                lastPeak = i;
            }
        }
        
        if (intervals.length < 3) return null;
        
        const avgInterval = intervals.reduce((a, b) => a + b) / intervals.length;
        const bpm = Math.round(60 / (avgInterval / 60)); // Convert to BPM
        
        return bpm >= 60 && bpm <= 200 ? bpm : null;
    }

    toggleAudioReactive() {
        this.audioReactiveMode = !this.audioReactiveMode;
        
        if (this.audioReactiveMode) {
            this.audioEngine.startListening();
            this.uiManager.showNotification('Audio reactive mode enabled', 'success');
        } else {
            this.audioEngine.stopListening();
            this.uiManager.showNotification('Audio reactive mode disabled', 'info');
        }
        
        // Update UI
        const btn = document.getElementById('audio-reactive-btn');
        if (btn) {
            btn.classList.toggle('active', this.audioReactiveMode);
        }
    }

    playSelectedAudio() {
        const audioLayerSelect = document.getElementById('audio-layer-select');
        const layerIndex = parseInt(audioLayerSelect.value);
        
        if (isNaN(layerIndex) || !this.layerManager) {
            this.uiManager?.showNotification('No audio layer selected', 'warning');
            return;
        }

        const layer = this.layerManager.layers[layerIndex];
        if (!layer || !layer.audio) {
            this.uiManager?.showNotification('No audio available in selected layer', 'warning');
            return;
        }

        layer.audio.play().then(() => {
            layer.isAudioPlaying = true;
            this.setupAudioProgress(layer.audio);
            this.updateAudioPreviewControls();
            
            // Set up audio for audio engine if available
            if (this.audioEngine) {
                this.audioEngine.setAudioSource(layer.audio);
            }
            
            this.uiManager?.showNotification(`Playing audio from Layer ${layerIndex + 1}`, 'success');
        }).catch(error => {
            console.error('Failed to play audio:', error);
            this.uiManager?.showNotification('Failed to play audio', 'error');
        });
    }

    stopSelectedAudio() {
        const audioLayerSelect = document.getElementById('audio-layer-select');
        const layerIndex = parseInt(audioLayerSelect.value);
        
        if (isNaN(layerIndex) || !this.layerManager) return;

        const layer = this.layerManager.layers[layerIndex];
        if (!layer || !layer.audio) return;

        layer.audio.pause();
        layer.audio.currentTime = 0;
        layer.isAudioPlaying = false;
        this.updateAudioPreviewControls();
        this.uiManager?.showNotification(`Stopped audio from Layer ${layerIndex + 1}`, 'info');
    }

    nextAudioTrack() {
        const audioLayerSelect = document.getElementById('audio-layer-select');
        const layerIndex = parseInt(audioLayerSelect.value);
        
        if (isNaN(layerIndex) || !this.layerManager) return;

        const layer = this.layerManager.layers[layerIndex];
        if (!layer || layer.audioPlaylist.length === 0) return;

        const wasPlaying = layer.isAudioPlaying;
        const nextIndex = (layer.currentTrackIndex + 1) % layer.audioPlaylist.length;
        
        this.layerManager.setCurrentTrack(layerIndex, nextIndex);
        this.updateAudioPreviewDisplay();
        
        if (wasPlaying) {
            this.playSelectedAudio();
        }
    }

    previousAudioTrack() {
        const audioLayerSelect = document.getElementById('audio-layer-select');
        const layerIndex = parseInt(audioLayerSelect.value);
        
        if (isNaN(layerIndex) || !this.layerManager) return;

        const layer = this.layerManager.layers[layerIndex];
        if (!layer || layer.audioPlaylist.length === 0) return;

        const wasPlaying = layer.isAudioPlaying;
        const prevIndex = layer.currentTrackIndex === 0 ? 
            layer.audioPlaylist.length - 1 : layer.currentTrackIndex - 1;
        
        this.layerManager.setCurrentTrack(layerIndex, prevIndex);
        this.updateAudioPreviewDisplay();
        
        if (wasPlaying) {
            this.playSelectedAudio();
        }
    }

    updateAudioPreviewDisplay() {
        const audioLayerSelect = document.getElementById('audio-layer-select');
        const currentTrackName = document.getElementById('current-track-name');
        const currentTrackInfo = document.getElementById('current-track-info');
        
        const layerIndex = parseInt(audioLayerSelect.value);
        
        if (isNaN(layerIndex) || !this.layerManager) {
            currentTrackName.textContent = 'No track selected';
            currentTrackInfo.textContent = '0/0';
            return;
        }

        const layer = this.layerManager.layers[layerIndex];
        if (!layer || layer.audioPlaylist.length === 0) {
            currentTrackName.textContent = 'No tracks in layer';
            currentTrackInfo.textContent = '0/0';
            return;
        }

        const currentTrack = layer.audioPlaylist[layer.currentTrackIndex];
        if (currentTrack) {
            currentTrackName.textContent = currentTrack.filename;
            currentTrackInfo.textContent = `${layer.currentTrackIndex + 1}/${layer.audioPlaylist.length}`;
        }
    }

    updateAudioPreviewControls() {
        const audioLayerSelect = document.getElementById('audio-layer-select');
        const playBtn = document.getElementById('audio-play-btn');
        const layerIndex = parseInt(audioLayerSelect.value);
        
        if (isNaN(layerIndex) || !this.layerManager) {
            playBtn.textContent = '▶️ Play Audio';
            return;
        }

        const layer = this.layerManager.layers[layerIndex];
        if (layer && layer.isAudioPlaying) {
            playBtn.textContent = '⏸️ Pause Audio';
        } else {
            playBtn.textContent = '▶️ Play Audio';
        }
    }

    setupAudioProgress(audio) {
        const progressBar = document.getElementById('audio-progress-bar');
        const timeDisplay = document.getElementById('audio-time');
        
        if (!progressBar || !timeDisplay) return;

        const updateProgress = () => {
            if (audio.duration) {
                const progress = (audio.currentTime / audio.duration) * 100;
                progressBar.value = progress;
                
                const currentMin = Math.floor(audio.currentTime / 60);
                const currentSec = Math.floor(audio.currentTime % 60);
                const totalMin = Math.floor(audio.duration / 60);
                const totalSec = Math.floor(audio.duration % 60);
                
                timeDisplay.textContent = 
                    `${currentMin.toString().padStart(2, '0')}:${currentSec.toString().padStart(2, '0')} / ` +
                    `${totalMin.toString().padStart(2, '0')}:${totalSec.toString().padStart(2, '0')}`;
            }
        };

        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', () => {
            this.nextAudioTrack();
        });
    }

    seekAudio(percentage) {
        const audioLayerSelect = document.getElementById('audio-layer-select');
        const layerIndex = parseInt(audioLayerSelect.value);
        
        if (isNaN(layerIndex) || !this.layerManager) return;

        const layer = this.layerManager.layers[layerIndex];
        if (!layer || !layer.audio || !layer.audio.duration) return;

        layer.audio.currentTime = (percentage / 100) * layer.audio.duration;
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const vjMixer = new VJMixer();
    vjMixer.init();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (window.vjMixer) {
        window.vjMixer.saveState();
    }
});

export default VJMixer;