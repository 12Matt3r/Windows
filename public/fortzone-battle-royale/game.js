import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// Fix the WebsimSocket import
class WebsimSocket {
    constructor() {
        this.clientId = Math.random().toString(36).substr(2, 9);
        this.presence = {};
        this.peers = {};
        this.roomState = {};
    }
    
    async initialize() {
        // Mock implementation for now
        this.presence[this.clientId] = {};
        this.peers[this.clientId] = { username: 'Player' };
    }
    
    updatePresence(data) {
        this.presence[this.clientId] = { ...this.presence[this.clientId], ...data };
    }
    
    updateRoomState(data) {
        this.roomState = { ...this.roomState, ...data };
    }
    
    subscribePresence(callback) {
        this.presenceCallback = callback;
    }
    
    subscribePresenceUpdateRequests(callback) {
        this.presenceRequestCallback = callback;
    }
    
    subscribeRoomState(callback) {
        this.roomStateCallback = callback;
    }
    
    requestPresenceUpdate(clientId, data) {
        // Mock implementation
    }
    
    send(data) {
        // Mock implementation
    }
    
    set onmessage(callback) {
        this.messageCallback = callback;
    }
}

const room = new WebsimSocket();

/* @tweakable kills needed to win the game */
const WIN_KILLS = 25;

/* @tweakable normal weapon spawn pool */
const NORMAL_WEAPONS = [
    'Pistol', 'AK-47', 'Sniper', 'Revolver', 'Shotgun', 'Minigun'
];

/* @tweakable rare weapon spawn chances */
const RARE_WEAPONS = [
    { name: 'AMERICAAA!', chance: 0.01 },
    { name: "Jhah2's gun of awesomeness", chance: 0.001 }
];

/* @tweakable weapon statistics and properties */
const WEAPONS_BY_NAME = {
    'Pistol': { name: 'Pistol', damage: /* @tweakable pistol damage */ 25, cooldown: /* @tweakable pistol cooldown */ 700, auto: false, type: 'hitscan', sound: 'pistol_shot.mp3' },
    'AK-47': { name: 'AK-47', damage: /* @tweakable ak47 damage */ 10, cooldown: /* @tweakable ak47 cooldown */ 200, auto: true, type: 'hitscan', sound: 'ak47_shot.mp3' },
    'Sniper': { name: 'Sniper', damage: /* @tweakable sniper damage */ 50, headshotDamage: /* @tweakable sniper headshot damage */ 100, cooldown: /* @tweakable sniper cooldown */ 1700, auto: false, type: 'hitscan', sound: 'sniper_shot.mp3' },
    'Golden Gun': { name: 'Golden Gun', damage: /* @tweakable golden gun damage */ 100, cooldown: /* @tweakable golden gun cooldown */ 1000, auto: false, type: 'hitscan', ammo: /* @tweakable golden gun ammo */ 1, sound: 'revolver_shot.mp3' },
    'Knife': { name: 'Knife', damage: /* @tweakable knife damage */ 35, backstabDamage: /* @tweakable knife backstab damage */ 100, cooldown: /* @tweakable knife cooldown */ 1000, auto: false, type: 'melee', range: /* @tweakable knife range */ 3, sound: 'knife_swing.mp3' },
    'Revolver': { name: 'Revolver', damage: /* @tweakable revolver damage */ 50, headshotDamage: /* @tweakable revolver headshot damage */ 75, cooldown: /* @tweakable revolver cooldown */ 920, auto: false, type: 'hitscan', ammo: /* @tweakable revolver ammo */ 6, sound: 'revolver_shot.mp3' },
    'Shotgun': { name: 'Shotgun', damage: /* @tweakable shotgun damage */ 25, closeRangeDamage: /* @tweakable shotgun close range damage */ 75, closeRange: /* @tweakable shotgun close range threshold */ 7, cooldown: /* @tweakable shotgun cooldown */ 750, auto: false, type: 'hitscan', sound: 'shotgun_shot.mp3' },
    'Minigun': { name: 'Minigun', damage: /* @tweakable minigun damage */ 5, cooldown: /* @tweakable minigun cooldown */ 50, auto: true, type: 'hitscan', playerSpeedMultiplier: /* @tweakable minigun speed penalty */ 0.5, sound: 'minigun_shot.mp3' },
    'AMERICAAA!': { name: 'AMERICAAA!', damage: /* @tweakable america gun damage */ 100, cooldown: /* @tweakable america gun cooldown */ 100, auto: true, type: 'hitscan', sound: 'sniper_shot.mp3' },
    "Jhah2's gun of awesomeness": { name: "Jhah2's gun of awesomeness", damage: /* @tweakable awesome gun damage */ 100, cooldown: /* @tweakable awesome gun cooldown */ 50, auto: true, type: 'projectile', projectileSpeed: /* @tweakable awesome gun projectile speed */ 100, projectileRadius: /* @tweakable awesome gun projectile radius */ 1, sound: 'awesome_gun_shot.mp3', explosionSound: 'explosion.mp3' },
};

let currentWeaponModels = {};

let camera, scene, renderer, controls;
let raycaster;

let objects = [];
const playerObjects = {}; // To store player meshes
const glassObjects = {}; // To store breakable glass meshes
const projectiles = {}; // To store projectile meshes

let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;
let isSprinting = false;
let isMouseDown = false;
let lastShotTime = 0;
let gameIsOver = false;
let unlockedViaCtrl = false;

let prevTime = performance.now();
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();

// Add realistic movement variables
let walkBobTime = 0;
let weaponSwayTime = 0;
let recoilRecovery = new THREE.Vector2(0, 0);
let movementAcceleration = new THREE.Vector3();
const maxMovementSpeed = new THREE.Vector3();
let isMoving = false;
let footstepTimer = 0;
let breathingOffset = 0;

// Add camera shake variables
let cameraShake = new THREE.Vector3();
let shakeIntensity = 0;
let shakeDecay = 0;

let ambientSound = null;

/* @tweakable ambient sound volume */
const AMBIENT_VOLUME = 0.1;

/* @tweakable general sound effect volume */
const SOUND_VOLUME = 0.3;

/* @tweakable loading screen progress animation speed */
const LOADING_ANIMATION_SPEED = 50;

/* @tweakable loading tips rotation interval */
const LOADING_TIPS_INTERVAL = 3000;

let loadingTips = [
    "Tip: Use WASD to move around the battlefield",
    "Tip: Sprint with SHIFT to move faster",
    "Tip: Each kill unlocks the next weapon",
    "Tip: The Golden Gun has only 1 bullet!",
    "Tip: Backstab with the Knife for massive damage",
    "Tip: Break glass walls to create new paths",
    "Tip: Watch out for the elevator shaft!"
];

let currentTipIndex = 0;
let tipRotationInterval;

/* @tweakable game mode selection */
let currentGameMode = null; // 'battle-royale' or 'hide-seek'

/* @tweakable hide and seek game settings */
const HIDE_SEEK_CONFIG = {
    gameTime: /* @tweakable hide seek game duration */ 300, // 5 minutes
    prepTime: /* @tweakable hide seek preparation time */ 30, // 30 seconds for hiders
    seekerSpeed: /* @tweakable seeker movement speed */ 50,
    hiderSpeed: /* @tweakable hider movement speed */ 40,
    tagDistance: /* @tweakable seeker tag distance */ 3,
    seekerVisionRange: /* @tweakable seeker vision range */ 15,
    sprintDuration: /* @tweakable sprint duration */ 3000, // 3 seconds
    sprintCooldown: /* @tweakable sprint cooldown */ 10000 // 10 seconds
};

// Hide and seek game state
let hideSeekState = {
    gamePhase: 'preparation', // 'preparation', 'playing', 'ended'
    timeRemaining: HIDE_SEEK_CONFIG.gameTime,
    players: {},
    seekers: [],
    hiders: [],
    foundHiders: [],
    gameStartTime: null,
    sprintEndTime: 0,
    sprintCooldownEnd: 0
};

// Enhanced Performance Monitoring
class PerformanceMonitor {
    constructor() {
        this.fps = 0;
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.memoryInfo = null;
        this.renderCalls = 0;
        this.activeObjects = 0;
        this.element = null;
        this.isVisible = false;
        this.init();
    }
    
    init() {
        this.element = document.createElement('div');
        this.element.id = 'performance-monitor';
        this.element.innerHTML = `
            <div>FPS: <span id="fps-counter">0</span></div>
            <div>Objects: <span id="objects-counter">0</span></div>
            <div>Memory: <span id="memory-counter">0MB</span></div>
            <div>Render: <span id="render-counter">0</span></div>
        `;
        document.body.appendChild(this.element);
        
        // Toggle with P key
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyP' && !e.ctrlKey && !e.altKey) {
                this.toggle();
            }
        });
    }
    
    toggle() {
        this.isVisible = !this.isVisible;
        this.element.classList.toggle('active', this.isVisible);
    }
    
    update() {
        this.frameCount++;
        const currentTime = performance.now();
        
        if (currentTime - this.lastTime >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            if (this.isVisible) {
                document.getElementById('fps-counter').textContent = this.fps;
                document.getElementById('objects-counter').textContent = scene.children.length;
                document.getElementById('render-counter').textContent = renderer.info.render.calls;
                
                if (performance.memory) {
                    const memory = Math.round(performance.memory.usedJSHeapSize / 1048576);
                    document.getElementById('memory-counter').textContent = memory + 'MB';
                }
            }
        }
    }
}

// Enhanced Particle System
class ParticleSystem {
    constructor() {
        this.particles = [];
        this.particlePool = [];
        this.container = null;
        this.init();
    }
    
    init() {
        this.container = document.createElement('div');
        this.container.className = 'particle-container';
        document.body.appendChild(this.container);
    }
    
    createMuzzleFlash(position) {
        const screenPos = this.worldToScreen(position);
        if (!screenPos) return;
        
        // Create multiple particles for muzzle flash
        for (let i = 0; i < 8; i++) {
            this.createParticle({
                x: screenPos.x + (Math.random() - 0.5) * 20,
                y: screenPos.y + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 100,
                vy: (Math.random() - 0.5) * 100 - 50,
                size: 4 + Math.random() * 6,
                color: `hsl(${30 + Math.random() * 30}, 100%, ${60 + Math.random() * 40}%)`,
                life: 0.3 + Math.random() * 0.2,
                type: 'muzzle'
            });
        }
    }
    
    createHitEffect(position) {
        const screenPos = this.worldToScreen(position);
        if (!screenPos) return;
        
        for (let i = 0; i < 6; i++) {
            this.createParticle({
                x: screenPos.x,
                y: screenPos.y,
                vx: (Math.random() - 0.5) * 60,
                vy: (Math.random() - 0.5) * 60,
                size: 2 + Math.random() * 4,
                color: '#ff4444',
                life: 0.5 + Math.random() * 0.3,
                type: 'hit'
            });
        }
    }
    
    createParticle(config) {
        const particle = this.getPooledParticle() || this.createParticleElement();
        
        particle.style.left = config.x + 'px';
        particle.style.top = config.y + 'px';
        particle.style.width = config.size + 'px';
        particle.style.height = config.size + 'px';
        particle.style.backgroundColor = config.color;
        particle.style.opacity = '1';
        particle.style.display = 'block';
        
        particle.config = {
            ...config,
            age: 0
        };
        
        this.particles.push(particle);
        this.container.appendChild(particle);
    }
    
    createParticleElement() {
        const div = document.createElement('div');
        div.className = 'particle';
        return div;
    }
    
    getPooledParticle() {
        return this.particlePool.pop();
    }
    
    returnToPool(particle) {
        particle.style.display = 'none';
        this.particlePool.push(particle);
    }
    
    worldToScreen(worldPos) {
        const vector = new THREE.Vector3(worldPos.x, worldPos.y, worldPos.z);
        vector.project(camera);
        
        if (vector.z > 1) return null; // Behind camera
        
        return {
            x: (vector.x * 0.5 + 0.5) * window.innerWidth,
            y: (-vector.y * 0.5 + 0.5) * window.innerHeight
        };
    }
    
    update(delta) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            const config = particle.config;
            
            config.age += delta;
            
            if (config.age >= config.life) {
                this.container.removeChild(particle);
                this.returnToPool(particle);
                this.particles.splice(i, 1);
                continue;
            }
            
            // Update position
            config.x += config.vx * delta;
            config.y += config.vy * delta;
            config.vy += 100 * delta; // Gravity
            
            // Update opacity
            const lifeRatio = config.age / config.life;
            const opacity = 1 - lifeRatio;
            
            particle.style.left = config.x + 'px';
            particle.style.top = config.y + 'px';
            particle.style.opacity = opacity;
            
            // Shrink over time
            const size = config.size * (1 - lifeRatio * 0.5);
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
        }
    }
}

// Enhanced Audio System
class AudioSystem {
    constructor() {
        this.context = null;
        this.sounds = new Map();
        this.spatialSounds = new Map();
        this.masterVolume = 0.7;
        this.init();
    }
    
    async init() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.context.createGain();
            this.masterGain.connect(this.context.destination);
            this.masterGain.gain.value = this.masterVolume;
        } catch (e) {
            console.warn('AudioContext not available, falling back to HTML5 audio');
        }
    }
    
    async loadSound(url, id) {
        if (this.sounds.has(id)) return this.sounds.get(id);
        
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.context.decodeAudioData(arrayBuffer);
            this.sounds.set(id, audioBuffer);
            return audioBuffer;
        } catch (e) {
            console.warn(`Failed to load sound ${url}:`, e);
            return null;
        }
    }
    
    playSound(url, options = {}) {
        if (!this.context) {
            // Fallback to HTML5 audio
            const audio = new Audio(url);
            audio.volume = (options.volume || 1) * this.masterVolume;
            audio.play().catch(e => console.warn('Audio playback failed:', e));
            return;
        }
        
        const sound = this.sounds.get(url) || this.sounds.get(options.id);
        if (!sound) {
            this.loadSound(url, options.id || url).then(buffer => {
                if (buffer) this.playBuffer(buffer, options);
            });
            return;
        }
        
        this.playBuffer(sound, options);
    }
    
    playBuffer(buffer, options = {}) {
        try {
            const source = this.context.createBufferSource();
            const gainNode = this.context.createGain();
            
            source.buffer = buffer;
            source.connect(gainNode);
            gainNode.connect(this.masterGain);
            
            gainNode.gain.value = (options.volume || 1) * this.masterVolume;
            
            if (options.position && camera) {
                const panner = this.context.createPanner();
                panner.panningModel = 'HRTF';
                panner.distanceModel = 'exponential';
                panner.maxDistance = options.maxDistance || 50;
                panner.rolloffFactor = options.rolloff || 1;
                
                panner.setPosition(options.position.x, options.position.y, options.position.z);
                
                const listener = this.context.listener;
                const cameraPos = camera.position;
                listener.setPosition(cameraPos.x, cameraPos.y, cameraPos.z);
                
                gainNode.connect(panner);
                panner.connect(this.masterGain);
            }
            
            source.start();
        } catch (e) {
            console.warn('Failed to play audio buffer:', e);
        }
    }
    
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        if (this.masterGain) {
            this.masterGain.gain.value = this.masterVolume;
        }
    }
}

// UI Enhancement System
class UISystem {
    constructor() {
        this.activeAnimations = new Set();
        this.init();
    }
    
    init() {
        this.createSettingsPanel();
        this.createMinimap();
        this.bindEvents();
    }
    
    createSettingsPanel() {
        const panel = document.createElement('div');
        panel.id = 'settings-panel';
        panel.innerHTML = `
            <div class="settings-header">
                <h2>Settings</h2>
                <button id="close-settings" class="close-btn">×</button>
            </div>
            <div class="settings-content">
                <div class="setting-group">
                    <label class="setting-label">Master Volume</label>
                    <input type="range" class="setting-input" id="volume-slider" min="0" max="100" value="70">
                </div>
                <div class="setting-group">
                    <label class="setting-label">Mouse Sensitivity</label>
                    <input type="range" class="setting-input" id="sensitivity-slider" min="0.1" max="3" step="0.1" value="1">
                </div>
                <div class="setting-group">
                    <label class="setting-label">Graphics Quality</label>
                    <select class="setting-input" id="graphics-select">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                <div class="setting-group">
                    <label class="setting-label">Field of View</label>
                    <input type="range" class="setting-input" id="fov-slider" min="60" max="110" value="75">
                </div>
            </div>
        `;
        document.body.appendChild(panel);
    }
    
    createMinimap() {
        const minimap = document.createElement('div');
        minimap.id = 'minimap';
        
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        minimap.appendChild(canvas);
        
        document.body.appendChild(minimap);
        
        this.minimapCanvas = canvas;
        this.minimapCtx = canvas.getContext('2d');
    }
    
    bindEvents() {
        // Settings toggle with ESC
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Escape' && !document.getElementById('settings-panel').classList.contains('active')) {
                this.toggleSettings();
                e.preventDefault();
            }
        });
        
        document.getElementById('close-settings').addEventListener('click', () => {
            this.toggleSettings();
        });
        
        // Settings controls
        document.getElementById('volume-slider').addEventListener('input', (e) => {
            audioSystem.setMasterVolume(e.target.value / 100);
        });
        
        document.getElementById('sensitivity-slider').addEventListener('input', (e) => {
            // Update mouse sensitivity (implement in controls)
            if (controls && controls.pointerSpeed !== undefined) {
                controls.pointerSpeed = parseFloat(e.target.value);
            }
        });
        
        document.getElementById('graphics-select').addEventListener('change', (e) => {
            this.updateGraphicsQuality(e.target.value);
        });
        
        document.getElementById('fov-slider').addEventListener('input', (e) => {
            if (camera) {
                camera.fov = parseInt(e.target.value);
                camera.updateProjectionMatrix();
            }
        });
    }
    
    toggleSettings() {
        const panel = document.getElementById('settings-panel');
        panel.classList.toggle('active');
        
        if (panel.classList.contains('active')) {
            if (controls && controls.isLocked) {
                controls.unlock();
            }
        }
    }
    
    updateGraphicsQuality(quality) {
        switch (quality) {
            case 'low':
                renderer.shadowMap.enabled = false;
                renderer.setPixelRatio(0.5);
                scene.fog.far = 40;
                break;
            case 'medium':
                renderer.shadowMap.enabled = true;
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
                scene.fog.far = 60;
                break;
            case 'high':
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = THREE.PCFSoftShadowMap;
                renderer.setPixelRatio(window.devicePixelRatio);
                scene.fog.far = 80;
                break;
        }
    }
    
    updateMinimap() {
        if (!this.minimapCtx || !controls) return;
        
        const ctx = this.minimapCtx;
        const size = 200;
        const scale = 2;
        
        ctx.clearRect(0, 0, size, size);
        
        // Draw background
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, size, size);
        
        // Draw player position
        const playerPos = controls.getObject().position;
        const centerX = size / 2;
        const centerY = size / 2;
        
        // Draw other players
        Object.keys(playerObjects).forEach(clientId => {
            const player = playerObjects[clientId];
            if (player.visible) {
                const relX = (player.position.x - playerPos.x) * scale + centerX;
                const relY = (player.position.z - playerPos.z) * scale + centerY;
                
                if (relX >= 0 && relX <= size && relY >= 0 && relY <= size) {
                    ctx.fillStyle = '#ff4444';
                    ctx.beginPath();
                    ctx.arc(relX, relY, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        });
        
        // Draw player
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw direction indicator
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        const dirAngle = Math.atan2(camera.getWorldDirection(new THREE.Vector3()).z, camera.getWorldDirection(new THREE.Vector3()).x);
        ctx.lineTo(centerX + Math.cos(dirAngle) * 15, centerY + Math.sin(dirAngle) * 15);
        ctx.stroke();
    }
    
    showWeaponSwitch(weaponName) {
        // Remove existing indicator
        const existing = document.querySelector('.weapon-switch-indicator');
        if (existing) existing.remove();
        
        const indicator = document.createElement('div');
        indicator.className = 'weapon-switch-indicator';
        indicator.textContent = weaponName;
        document.body.appendChild(indicator);
        
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.remove();
            }
        }, 1500);
    }
    
    showHitMarker() {
        const marker = document.createElement('div');
        marker.className = 'hit-marker';
        document.body.appendChild(marker);
        
        setTimeout(() => {
            if (marker.parentNode) {
                marker.remove();
            }
        }, 300);
    }
    
    showDamageIndicator(damage, position) {
        const screenPos = this.worldToScreen(position);
        if (!screenPos) return;
        
        const indicator = document.createElement('div');
        indicator.className = 'damage-indicator';
        indicator.textContent = `-${damage}`;
        indicator.style.left = screenPos.x + 'px';
        indicator.style.top = screenPos.y + 'px';
        document.body.appendChild(indicator);
        
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.remove();
            }
        }, 1500);
    }
    
    worldToScreen(worldPos) {
        const vector = new THREE.Vector3(worldPos.x, worldPos.y, worldPos.z);
        vector.project(camera);
        
        if (vector.z > 1) return null;
        
        return {
            x: (vector.x * 0.5 + 0.5) * window.innerWidth,
            y: (-vector.y * 0.5 + 0.5) * window.innerHeight
        };
    }
}

// Enhanced Game Systems
let performanceMonitor;
let particleSystem;
let audioSystem;
let uiSystem;

function initializeLoadingScreen() {
    try {
        console.log('Initializing loading screen...');
        const loadingCover = document.getElementById('loading-cover');
        
        if (!loadingCover) {
            console.warn('Loading screen elements not found, skipping loading screen');
            return;
        }
        
        const progressBar = document.getElementById('unity-progress-bar-full');
        const progressText = document.getElementById('progress-percentage');
        const loadingText = document.getElementById('loading-text');
        const tipElement = document.getElementById('current-tip');
        const controlsInfo = document.getElementById('controls-info');
        const closeControlsBtn = document.getElementById('close-controls');
        
        // Show loading screen
        loadingCover.style.display = 'flex';
        console.log('Loading screen displayed');
        
        // Start tip rotation
        try {
            startTipRotation();
        } catch (tipError) {
            console.warn('Tip rotation failed:', tipError);
        }
        
        // Close controls handler
        if (closeControlsBtn) {
            closeControlsBtn.addEventListener('click', () => {
                if (controlsInfo) {
                    controlsInfo.style.display = 'none';
                }
            });
        }
        
        // Simulate loading progress
        let progress = 0;
        const loadingSteps = [
            { progress: 20, text: "Loading assets..." },
            { progress: 40, text: "Initializing 3D engine..." },
            { progress: 60, text: "Setting up multiplayer..." },
            { progress: 80, text: "Preparing battlefield..." },
            { progress: 100, text: "Ready to deploy!" }
        ];
        
        let currentStep = 0;
        const progressInterval = setInterval(() => {
            try {
                if (currentStep < loadingSteps.length) {
                    const step = loadingSteps[currentStep];
                    progress = step.progress;
                    
                    if (progressBar) progressBar.style.width = `${progress}%`;
                    if (progressText) progressText.textContent = `${progress}%`;
                    if (loadingText) loadingText.textContent = step.text;
                    
                    currentStep++;
                } else {
                    clearInterval(progressInterval);
                    finishLoading();
                }
            } catch (stepError) {
                console.error('Error in loading step:', stepError);
                clearInterval(progressInterval);
                finishLoading();
            }
        }, LOADING_ANIMATION_SPEED * 10);
        
    } catch (error) {
        console.error('Error initializing loading screen:', error);
        // Continue without loading screen if there's an error
        setTimeout(finishLoading, 100);
    }
}

function startTipRotation() {
    try {
        const tipElement = document.getElementById('current-tip');
        if (!tipElement) {
            console.warn('Tip element not found');
            return;
        }
        
        // Clear any existing interval
        if (tipRotationInterval) {
            clearInterval(tipRotationInterval);
        }
        
        tipRotationInterval = setInterval(() => {
            try {
                currentTipIndex = (currentTipIndex + 1) % loadingTips.length;
                if (tipElement) {
                    tipElement.textContent = loadingTips[currentTipIndex];
                }
            } catch (error) {
                console.error('Error updating tip:', error);
            }
        }, LOADING_TIPS_INTERVAL);
    } catch (error) {
        console.error('Error starting tip rotation:', error);
    }
}

function stopTipRotation() {
    try {
        if (tipRotationInterval) {
            clearInterval(tipRotationInterval);
            tipRotationInterval = null;
        }
    } catch (error) {
        console.error('Error stopping tip rotation:', error);
    }
}

function finishLoading() {
    try {
        const loadingCover = document.getElementById('loading-cover');
        const controlsInfo = document.getElementById('controls-info');
        
        stopTipRotation();
        
        // Hide loading screen
        if (loadingCover) {
            loadingCover.style.opacity = '0';
            setTimeout(() => {
                if (loadingCover) {
                    loadingCover.style.display = 'none';
                }
            }, /* @tweakable loading screen fade out duration */ 500);
        }
        
        // Show controls briefly
        if (controlsInfo) {
            setTimeout(() => {
                showControls();
            }, /* @tweakable controls show delay */ 1000);
        }
    } catch (error) {
        console.error('Error finishing loading:', error);
    }
}

function showControls() {
    try {
        const controlsInfo = document.getElementById('controls-info');
        if (controlsInfo) {
            controlsInfo.style.display = 'flex';
            setTimeout(() => {
                if (controlsInfo) {
                    controlsInfo.style.display = 'none';
                }
            }, /* @tweakable controls display duration */ 5000);
        }
    } catch (error) {
        console.error('Error showing controls:', error);
    }
}

function startAmbientSound(soundUrl) {
    if (!ambientSound) {
        ambientSound = new Audio(soundUrl);
        ambientSound.loop = true;
        ambientSound.volume = AMBIENT_VOLUME;
    }
    ambientSound.play().catch(e => console.error("Ambient sound playback failed.", e));
}

function stopAmbientSound() {
    if (ambientSound) {
        ambientSound.pause();
    }
}

function playSound(soundUrl) {
    if (!soundUrl) return;
    const audio = new Audio(soundUrl);
    audio.volume = SOUND_VOLUME;
    audio.play().catch(e => console.error("Audio playback failed.", e));
}

// --- Main Setup ---

async function init() {
    try {
        console.log('Starting enhanced game initialization...');
        
        // Initialize enhanced systems
        performanceMonitor = new PerformanceMonitor();
        particleSystem = new ParticleSystem();
        audioSystem = new AudioSystem();
        uiSystem = new UISystem();
        
        // Initialize loading screen first with error handling
        try {
            initializeLoadingScreen();
        } catch (loadingError) {
            console.warn('Loading screen initialization failed, continuing without it:', loadingError);
        }
        
        console.log('Initializing room...');
        await room.initialize();
        
        console.log('Setting up scene...');
        setupScene();
        
        console.log('Setting up controls...');
        setupControls();
        
        console.log('Setting up multiplayer...');
        setupMultiplayer();
        
        console.log('Setting up event listeners...');
        setupEventListeners();
        
        // Show game mode selection instead of immediately starting
        console.log('Showing game mode selection...');
        showGameModeSelection();
        
        console.log('Starting animation loop...');
        animate();
        
        console.log('Game initialization complete!');
    } catch (error) {
        console.error('Critical error during game initialization:', error);
        console.error('Error stack:', error.stack);
        
        // Create a more robust error display
        try {
            const errorMessage = document.createElement('div');
            errorMessage.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(255, 0, 0, 0.9);
                color: white;
                padding: 20px;
                border-radius: 10px;
                z-index: 9999;
                text-align: center;
                max-width: 80%;
                font-family: Arial, sans-serif;
            `;
            errorMessage.innerHTML = `
                <h3>Game Error</h3>
                <p>Failed to initialize game: ${error.message}</p>
                <p style="font-size: 12px; margin-top: 10px;">Check browser console for more details</p>
                <button onclick="window.location.reload()" style="margin-top: 10px; padding: 5px 15px; cursor: pointer;">Refresh Page</button>
            `;
            
            // Try multiple ways to add the error message
            if (document.body) {
                document.body.appendChild(errorMessage);
            } else {
                document.addEventListener('DOMContentLoaded', () => {
                    document.body.appendChild(errorMessage);
                });
            }
        } catch (displayError) {
            console.error('Could not display error message:', displayError);
            // Fallback to alert if DOM manipulation fails
            alert(`Game initialization failed: ${error.message}. Please refresh the page.`);
        }
    }
}

function setupScene() {
    try {
        console.log('Creating camera...');
        camera = new THREE.PerspectiveCamera(/* @tweakable camera field of view */ 75, window.innerWidth / window.innerHeight, 0.1, /* @tweakable camera far plane */ 1000);
        camera.position.y = /* @tweakable player height */ 1.7;

        console.log('Creating scene...');
        scene = new THREE.Scene();
        scene.background = new THREE.Color(/* @tweakable sky color */ 0x6ca0dc);
        scene.fog = new THREE.Fog(/* @tweakable fog color */ 0x6ca0dc, /* @tweakable fog near distance */ 20, /* @tweakable fog far distance */ 80);

        console.log('Adding lights...');
        const ambientLight = new THREE.AmbientLight(/* @tweakable ambient light color */ 0xffffff, /* @tweakable ambient light intensity */ 0.5);
        scene.add(ambientLight);

        const light = new THREE.HemisphereLight(/* @tweakable hemisphere light sky color */ 0xeeeeff, /* @tweakable hemisphere light ground color */ 0x777788, /* @tweakable hemisphere light intensity */ 0.8);
        light.position.set(0.5, 1, 0.75);
        scene.add(light);
        
        const dirLight = new THREE.DirectionalLight(/* @tweakable directional light color */ 0xffffff, /* @tweakable directional light intensity */ 0.8);
        dirLight.position.set(-30, 40, 20);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = /* @tweakable shadow map size */ 2048;
        dirLight.shadow.mapSize.height = /* @tweakable shadow map size */ 2048;
        const d = /* @tweakable shadow camera size */ 50;
        dirLight.shadow.camera.left = -d;
        dirLight.shadow.camera.right = d;
        dirLight.shadow.camera.top = d;
        dirLight.shadow.camera.bottom = -d;
        dirLight.shadow.camera.far = /* @tweakable shadow camera far */ 200;
        scene.add(dirLight);

        console.log('Creating raycaster...');
        raycaster = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0), 0, 1.8);

        console.log('Creating office layout...');
        createOfficeLayout();
        
        console.log('Creating weapons...');
        createAllWeapons();

        console.log('Creating renderer...');
        const canvas = document.getElementById('c');
        if (!canvas) {
            throw new Error('Canvas element not found');
        }
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        console.log('Scene setup complete');
    } catch (error) {
        console.error('Error setting up scene:', error);
        throw error;
    }
}

function createAllWeapons() {
    const weaponHolder = new THREE.Group();
    weaponHolder.position.set(/* @tweakable weapon holder x offset */ 0.5, /* @tweakable weapon holder y offset */ -0.2, /* @tweakable weapon holder z offset */ -0.5);
    weaponHolder.rotation.y = Math.PI;

    // Store reference to weapon holder for realistic movement
    camera.weaponHolder = weaponHolder;

    // Pistol
    const pistolGroup = new THREE.Group();
    const pistolGrip = new THREE.Mesh( new THREE.BoxGeometry(0.1, 0.2, 0.1), new THREE.MeshStandardMaterial({ color: /* @tweakable pistol grip color */ 0x333333 }) );
    pistolGrip.position.set(0, -0.1, 0);
    const pistolSlide = new THREE.Mesh( new THREE.BoxGeometry(0.1, 0.1, 0.3), new THREE.MeshStandardMaterial({ color: /* @tweakable pistol slide color */ 0x555555 }) );
    pistolSlide.position.set(0, 0.05, -0.05);
    pistolGroup.add(pistolGrip, pistolSlide);
    pistolGroup.visible = false;
    currentWeaponModels['Pistol'] = pistolGroup;
    weaponHolder.add(pistolGroup);

    // AK-47
    const akGroup = new THREE.Group();
    const akBody = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.6), new THREE.MeshStandardMaterial({ color: /* @tweakable ak47 body color */ 0x4a4a4a }));
    const akMagazine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.1), new THREE.MeshStandardMaterial({ color: /* @tweakable ak47 magazine color */ 0x333333 }));
    akMagazine.position.set(0, -0.1, 0.1);
    akGroup.add(akBody, akMagazine);
    akGroup.visible = false;
    currentWeaponModels['AK-47'] = akGroup;
    weaponHolder.add(akGroup);

    // Sniper
    const sniperGroup = new THREE.Group();
    const sniperBody = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.0), new THREE.MeshStandardMaterial({ color: /* @tweakable sniper body color */ 0x222222 }));
    const sniperScope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 16), new THREE.MeshStandardMaterial({ color: /* @tweakable sniper scope color */ 0x111111 }));
    sniperScope.rotation.z = Math.PI / 2;
    sniperScope.position.set(0, 0.1, -0.2);
    sniperGroup.add(sniperBody, sniperScope);
    sniperGroup.visible = false;
    currentWeaponModels['Sniper'] = sniperGroup;
    weaponHolder.add(sniperGroup);

    // Golden Gun
    const goldenGunGroup = new THREE.Group();
    const goldenMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable golden gun color */ 0xffd700, metalness: /* @tweakable golden gun metalness */ 0.8, roughness: /* @tweakable golden gun roughness */ 0.3 });
    const ggGrip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.1), goldenMaterial);
    ggGrip.position.set(0, -0.1, 0);
    const ggSlide = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.3), goldenMaterial);
    ggSlide.position.set(0, 0.05, -0.05);
    goldenGunGroup.add(ggGrip, ggSlide);
    goldenGunGroup.visible = false;
    currentWeaponModels['Golden Gun'] = goldenGunGroup;
    weaponHolder.add(goldenGunGroup);
    
    // Knife
    const knifeGroup = new THREE.Group();
    const knifeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), new THREE.MeshStandardMaterial({ color: /* @tweakable knife handle color */ 0x3d2b1f }));
    const knifeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.15, 0.3), new THREE.MeshStandardMaterial({ color: /* @tweakable knife blade color */ 0xcccccc, metalness: /* @tweakable knife blade metalness */ 0.9, roughness: /* @tweakable knife blade roughness */ 0.2 }));
    knifeBlade.position.set(0, 0, -0.15);
    knifeGroup.add(knifeHandle, knifeBlade);
    knifeGroup.position.set(-0.1, -0.1, -0.3);
    knifeGroup.rotation.y = -Math.PI / 4;
    knifeGroup.visible = false;
    currentWeaponModels['Knife'] = knifeGroup;
    weaponHolder.add(knifeGroup);
    
    // Revolver
    const revolverGroup = new THREE.Group();
    const revolverGrip = new THREE.Mesh( new THREE.BoxGeometry(0.1, 0.2, 0.1), new THREE.MeshStandardMaterial({ color: /* @tweakable revolver grip color */ 0x4d423e }) );
    revolverGrip.position.set(0, -0.1, 0);
    const revolverBody = new THREE.Mesh( new THREE.BoxGeometry(0.1, 0.1, 0.25), new THREE.MeshStandardMaterial({ color: /* @tweakable revolver body color */ 0x808080 }) );
    revolverBody.position.set(0, 0.05, -0.075);
    revolverGroup.add(revolverGrip, revolverBody);
    revolverGroup.visible = false;
    currentWeaponModels['Revolver'] = revolverGroup;
    weaponHolder.add(revolverGroup);
    
    // Shotgun
    const shotgunGroup = new THREE.Group();
    const shotgunBody = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.8), new THREE.MeshStandardMaterial({ color: /* @tweakable shotgun body color */ 0x5a3b2a }));
    const shotgunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), new THREE.MeshStandardMaterial({ color: /* @tweakable shotgun barrel color */ 0x333333 }));
    shotgunBarrel.rotation.x = Math.PI/2;
    shotgunBarrel.position.set(0, 0, -0.2);
    shotgunGroup.add(shotgunBody, shotgunBarrel);
    shotgunGroup.visible = false;
    currentWeaponModels['Shotgun'] = shotgunGroup;
    weaponHolder.add(shotgunGroup);

    // Minigun
    const minigunGroup = new THREE.Group();
    const minigunBody = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.7), new THREE.MeshStandardMaterial({ color: /* @tweakable minigun body color */ 0x222222 }));
    minigunGroup.add(minigunBody);
    minigunGroup.visible = false;
    currentWeaponModels['Minigun'] = minigunGroup;
    weaponHolder.add(minigunGroup);
    
    currentWeaponModels['AMERICAAA!'] = sniperGroup;
    currentWeaponModels["Jhah2's gun of awesomeness"] = goldenGunGroup;

    camera.add(weaponHolder);
}

function switchWeaponVisuals(weaponName) {
    if (gameIsOver) {
         Object.values(currentWeaponModels).forEach(model => model.visible = false);
         return;
    }

    const myPresence = room.presence[room.clientId];
    if (!myPresence) return;

    const weapon = WEAPONS_BY_NAME[weaponName];
    if (!weapon) return;

    Object.values(currentWeaponModels).forEach(model => model.visible = false);
    
    if (currentWeaponModels[weapon.name]) {
        currentWeaponModels[weapon.name].visible = true;
        
        // Show weapon switch notification
        if (uiSystem) {
            uiSystem.showWeaponSwitch(weapon.name);
        }
    }
}

function createOfficeLayout() {
    const wallMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable wall color */ 0xf0e6d6 });
    const floorMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable floor color */ 0x404040, roughness: /* @tweakable floor roughness */ 0.8 });
    const ceilingMaterial = new THREE.MeshLambertMaterial({ color: /* @tweakable ceiling color */ 0xeeeeee });
    const tableMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable table color */ 0x966F33, roughness: /* @tweakable table roughness */ 0.6 });
    const cubicleWallMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable cubicle wall color */ 0xa9a9a9, roughness: /* @tweakable cubicle wall roughness */ 0.7 });

    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(/* @tweakable floor width */ 100, /* @tweakable floor depth */ 100), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    objects.push(floor);

    // Ceiling
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(/* @tweakable ceiling width */ 100, /* @tweakable ceiling depth */ 100), ceilingMaterial);
    ceiling.position.y = /* @tweakable ceiling height */ 6;
    ceiling.rotation.x = Math.PI / 2;
    scene.add(ceiling);

    // Outer Walls
    const wallHeight = /* @tweakable wall height */ 6;
    const wallThickness = /* @tweakable wall thickness */ 1;
    [
        { x: 0, z: -50, w: 100, d: wallThickness }, { x: 0, z: 50, w: 100, d: wallThickness },
        { x: -50, z: 0, w: wallThickness, d: 100 }, { x: 50, z: 0, w: wallThickness, d: 100 }
    ].forEach(p => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(p.w, wallHeight, p.d), wallMaterial);
        wall.position.set(p.x, wallHeight / 2, p.z);
        wall.castShadow = true;
        wall.receiveShadow = true;
        scene.add(wall);
        objects.push(wall);
    });

    // Cubicles
    function createCubicle(x, z) {
        const w = /* @tweakable cubicle width */ 5, d = /* @tweakable cubicle depth */ 5, h = /* @tweakable cubicle wall height */ 1.5, t = /* @tweakable cubicle wall thickness */ 0.1;
        const wall1 = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), cubicleWallMaterial);
        wall1.position.set(x, h/2, z - d/2);
        wall1.castShadow = true;
        const wall2 = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), cubicleWallMaterial);
        wall2.position.set(x - w/2, h/2, z);
        wall2.castShadow = true;
        const wall3 = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), cubicleWallMaterial);
        wall3.position.set(x + w/2, h/2, z);
        wall3.castShadow = true;
        scene.add(wall1, wall2, wall3);
        objects.push(wall1, wall2, wall3);
    }
    for (let i = /* @tweakable cubicle grid start */ -3; i < /* @tweakable cubicle grid end */ 4; i++) {
        for (let j = /* @tweakable cubicle grid start */ -3; j < /* @tweakable cubicle grid end */ 4; j++) {
            createCubicle(i * /* @tweakable cubicle spacing */ 10, j * /* @tweakable cubicle spacing */ 10);
        }
    }

    // Break Room
    const table = new THREE.Mesh(new THREE.BoxGeometry(/* @tweakable table width */ 8, /* @tweakable table height */ 0.8, /* @tweakable table depth */ 3), tableMaterial);
    table.position.set(/* @tweakable table x position */ -40, 0.4, /* @tweakable table z position */ 40);
    table.castShadow = true;
    scene.add(table);
    objects.push(table);
    
    createBossOffice();

    // Add ceiling lights
    for (let x = /* @tweakable light grid start x */ -40; x <= /* @tweakable light grid end x */ 40; x += /* @tweakable light spacing x */ 20) {
        for (let z = /* @tweakable light grid start z */ -40; z <= /* @tweakable light grid end z */ 40; z += /* @tweakable light spacing z */ 20) {
            const light = new THREE.PointLight(/* @tweakable ceiling light color */ 0xffffff, /* @tweakable ceiling light intensity */ 0.4, /* @tweakable ceiling light distance */ 20, /* @tweakable ceiling light decay */ 1);
            light.position.set(x, /* @tweakable ceiling light height */ 5.5, z);
            scene.add(light);
            
            const fixture = new THREE.Mesh(
                new THREE.BoxGeometry(/* @tweakable light fixture width */ 2, /* @tweakable light fixture height */ 0.1, /* @tweakable light fixture depth */ 2),
                new THREE.MeshBasicMaterial({ color: /* @tweakable light fixture color */ 0x333333 })
            );
            fixture.position.set(x, /* @tweakable light fixture height */ 5.9, z);
            scene.add(fixture);
        }
    }

    // Add plants
    const plantPotMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable plant pot color */ 0x8B4513 });
    const plantLeavesMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable plant leaves color */ 0x006400 });
    function createPlant(x, z) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(/* @tweakable plant pot radius */ 0.5, /* @tweakable plant pot radius */ 0.5, /* @tweakable plant pot height */ 1, 16), plantPotMaterial);
        pot.position.set(x, 0.5, z);
        pot.castShadow = true;
        scene.add(pot);
        objects.push(pot);

        const leaves = new THREE.Mesh(new THREE.SphereGeometry(/* @tweakable plant leaves radius */ 0.75, 16, 16), plantLeavesMaterial);
        leaves.position.set(x, /* @tweakable plant leaves height */ 1.5, z);
        leaves.castShadow = true;
        scene.add(leaves);
        objects.push(leaves);
    }
    createPlant(/* @tweakable plant 1 x */ -45, /* @tweakable plant 1 z */ -45);
    createPlant(/* @tweakable plant 2 x */ 45, /* @tweakable plant 2 z */ 45);
    createPlant(/* @tweakable plant 3 x */ 20, /* @tweakable plant 3 z */ -45);

    // Broken Elevator
    const elevatorShaft = new THREE.Mesh(new THREE.PlaneGeometry(/* @tweakable elevator width */ 4, /* @tweakable elevator depth */ 4), new THREE.MeshBasicMaterial({color: /* @tweakable elevator shaft color */ 0x111111}));
    elevatorShaft.rotation.x = -Math.PI / 2;
    elevatorShaft.position.set(/* @tweakable elevator x position */ 48, -0.01, /* @tweakable elevator z position */ 0);
    scene.add(elevatorShaft);

    const elevatorFrameGeo = new THREE.BoxGeometry(/* @tweakable elevator frame width */ 0.5, wallHeight, /* @tweakable elevator frame depth */ 5);
    const elevatorFrame1 = new THREE.Mesh(elevatorFrameGeo, wallMaterial);
    const elevatorFrame2 = new THREE.Mesh(elevatorFrameGeo, wallMaterial);
    elevatorFrame1.position.set(47.5, wallHeight / 2, 2.5);
    elevatorFrame2.position.set(47.5, wallHeight / 2, -2.5);
    scene.add(elevatorFrame1, elevatorFrame2);
    objects.push(elevatorFrame1, elevatorFrame2);
}

function createBossOffice() {
    const wallMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable boss office wall color */ 0xf0e6d6 });
    const wallHeight = /* @tweakable boss office wall height */ 6;
    const officeX = /* @tweakable boss office x position */ 35, officeZ = /* @tweakable boss office z position */ -35;
    const officeW = /* @tweakable boss office width */ 28, officeD = /* @tweakable boss office depth */ 28;

    // Solid walls
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(officeW, wallHeight, 1), wallMaterial);
    backWall.position.set(officeX, wallHeight / 2, officeZ - officeD/2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1, wallHeight, officeD), wallMaterial);
    sideWall.position.set(officeX - officeW/2, wallHeight / 2, officeZ);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    scene.add(backWall, sideWall);
    objects.push(backWall, sideWall);

    // Glass walls
    const glassMaterial = new THREE.MeshStandardMaterial({
        color: /* @tweakable glass color */ 0xffffff, metalness: /* @tweakable glass metalness */ 0.1, roughness: /* @tweakable glass roughness */ 0.05, transparent: true, opacity: /* @tweakable glass opacity */ 0.2
    });
    const panelW = officeW / 3;
    const panelH = wallHeight;
    for (let i = 0; i < 3; i++) {
        const panelId = `glass_front_${i}`;
        const panel = new THREE.Mesh(new THREE.BoxGeometry(panelW, panelH, 0.1), glassMaterial.clone());
        panel.position.set(officeX - officeW/2 + panelW/2 + i * panelW, panelH/2, officeZ + officeD/2);
        panel.castShadow = true;
        panel.userData = { isGlass: true, id: panelId, isBroken: false };
        scene.add(panel);
        objects.push(panel);
        glassObjects[panelId] = panel;
    }
    for (let i = 0; i < 3; i++) {
        const panelId = `glass_side_${i}`;
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.1, panelH, panelW), glassMaterial.clone());
        panel.position.set(officeX + officeW / 2, panelH / 2, officeZ - officeD / 2 + panelW / 2 + i * panelW);
        panel.castShadow = true;
        panel.userData = { isGlass: true, id: panelId, isBroken: false };
        scene.add(panel);
        objects.push(panel);
        glassObjects[panelId] = panel;
    }

    // Add a desk for the boss
    const deskMaterial = new THREE.MeshStandardMaterial({ color: /* @tweakable boss desk color */ 0x3d2b1f, roughness: /* @tweakable boss desk roughness */ 0.5 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(/* @tweakable boss desk width */ 4, /* @tweakable boss desk height */ 0.8, /* @tweakable boss desk depth */ 2), deskMaterial);
    desk.position.set(officeX + 4, 0.4, officeZ - 10);
    desk.castShadow = true;
    desk.receiveShadow = true;
    scene.add(desk);
    objects.push(desk);
}

function setupControls() {
    controls = new PointerLockControls(camera, document.body);

    const blocker = document.getElementById('blocker');
    const instructions = document.getElementById('instructions');
    const crosshair = document.getElementById('crosshair');

    instructions.addEventListener('click', () => {
        if (!gameIsOver) controls.lock()
    });

    controls.addEventListener('lock', () => {
        instructions.style.display = 'none';
        blocker.style.display = 'none';
        crosshair.style.display = 'block';
        unlockedViaCtrl = false;
        startAmbientSound('office_ambience.mp3');
        const myPresence = room.presence[room.clientId];
        if (myPresence && !myPresence.isDead) {
            const weaponName = myPresence.weaponList ? myPresence.weaponList[myPresence.weaponIndex] : WEAPONS_BY_NAME['Pistol'].name;
            switchWeaponVisuals(weaponName);
        }
    });

    controls.addEventListener('unlock', () => {
        if (!unlockedViaCtrl) {
            blocker.style.display = 'block';
            instructions.style.display = '';
        }
        crosshair.style.display = 'none';
        Object.values(currentWeaponModels).forEach(model => model.visible = false);
        stopAmbientSound();
    });

    scene.add(controls.getObject());
}

function setupEventListeners() {
    const onKeyDown = function (event) {
        switch (event.code) {
            case 'ArrowUp':
            case 'KeyW':
                moveForward = true;
                break;
            case 'ArrowLeft':
            case 'KeyA':
                moveLeft = true;
                break;
            case 'ArrowDown':
            case 'KeyS':
                moveBackward = true;
                break;
            case 'ArrowRight':
            case 'KeyD':
                moveRight = true;
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
                isSprinting = true;
                break;
            case 'ControlLeft':
            case 'ControlRight':
                if (controls.isLocked) {
                    unlockedViaCtrl = true;
                    controls.unlock();
                }
                break;
        }
    };

    const onKeyUp = function (event) {
        switch (event.code) {
            case 'ArrowUp':
            case 'KeyW':
                moveForward = false;
                break;
            case 'ArrowLeft':
            case 'KeyA':
                moveLeft = false;
                break;
            case 'ArrowDown':
            case 'KeyS':
                moveBackward = false;
                break;
            case 'ArrowRight':
            case 'KeyD':
                moveRight = false;
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
                isSprinting = false;
                break;
            case 'ControlLeft':
            case 'ControlRight':
                if (unlockedViaCtrl) {
                    controls.lock();
                }
                break;
        }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    
    // Add error handling for element access
    const resetButton = document.getElementById('reset-button');
    if (resetButton) {
        resetButton.addEventListener('click', handleResetCharacter);
    }
    
    document.addEventListener('mousedown', (e) => {
        if (e.button === 0) {
            isMouseDown = true;
            if (currentGameMode === 'battle-royale') {
                handleShoot(false);
            } else if (currentGameMode === 'hide-seek') {
                handleHideSeekTagging();
            }
        }
    });
    document.addEventListener('mouseup', (e) => {
        if (e.button === 0) isMouseDown = false;
    });
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function handleResetCharacter() {
    const myPresence = room.presence[room.clientId];
    if (!controls.isLocked || !myPresence || myPresence.isDead || gameIsOver) return;

    if (myPresence.kills > 0) {
        const newKills = myPresence.kills - 1;
        const newWeaponIndex = newKills;
        const weaponName = myPresence.weaponList[newWeaponIndex];
        const weapon = WEAPONS_BY_NAME[weaponName];
        
        room.updatePresence({ 
            kills: newKills, 
            weaponIndex: newWeaponIndex, 
            currentAmmo: weapon?.ammo 
        });
        
        switchWeaponVisuals(weaponName);
    } else {
        showNotification("No, you aren't getting negative kills");
    }
}

function showNotification(message) {
    const container = document.getElementById('notification-container');
    const messageEl = document.createElement('div');
    messageEl.textContent = message;
    messageEl.className = 'notification-message';
    container.appendChild(messageEl);

    setTimeout(() => {
       if (messageEl.parentElement) {
           messageEl.remove();
       }
    }, /* @tweakable notification display duration */ 3000);
}

// --- Multiplayer ---

function setupMultiplayer() {
    room.subscribePresence(handlePresenceUpdate);
    room.subscribePresenceUpdateRequests(handlePresenceRequests);
    room.subscribeRoomState(handleRoomStateUpdate);
    room.onmessage = handleRoomMessages;
    
    respawn(true);
}

function respawn(isFirstSpawn = false) {
    const playerPosition = {
        x: Math.random() * /* @tweakable spawn area width */ 80 - 40,
        y: /* @tweakable spawn height */ 1.7,
        z: Math.random() * /* @tweakable spawn area depth */ 80 - 40
    };
    controls.getObject().position.copy(playerPosition);
    gameIsOver = false;
    
    const deathScreen = document.getElementById('death-screen');
    deathScreen.style.display = 'none';
    if (controls.isLocked) {
        document.getElementById('crosshair').style.display = 'block';
        const myPresence = room.presence[room.clientId];
        if (myPresence) {
            const weaponName = myPresence.weaponList[myPresence.weaponIndex];
            switchWeaponVisuals(weaponName);
        }
    }

    const currentPresence = room.presence[room.clientId];

    const weaponList = isFirstSpawn ? generateWeaponListObject() : currentPresence?.weaponList;
    const kills = isFirstSpawn ? 0 : (currentPresence?.kills || 0);
    const weaponIndex = kills;
    const weaponName = weaponList[weaponIndex];
    const weapon = WEAPONS_BY_NAME[weaponName];
    
    const presenceData = {
        position: playerPosition,
        rotation: camera.quaternion.toArray(),
        health: /* @tweakable initial player health */ 100,
        isDead: false,
        kills: kills,
        weaponIndex: weaponIndex,
        weaponList: weaponList,
        currentAmmo: weapon?.ammo,
    };

    let initialRoomState = {};
    let needsUpdate = false;
    if (Object.keys(room.peers).length === 1) {
        if (!room.roomState || !room.roomState.glassPanels) {
             const initialGlassState = {};
            for (const panelId in glassObjects) {
                initialGlassState[panelId] = { broken: false };
            }
            initialRoomState.glassPanels = initialGlassState;
            initialRoomState.projectiles = {};
            needsUpdate = true;
        }
    }
    if (needsUpdate) {
        room.updateRoomState(initialRoomState);
    }
    
    room.updatePresence(presenceData);
}

function handlePresenceUpdate() {
    for (const clientId in room.peers) {
        const peer = room.peers[clientId];
        const presence = room.presence[clientId];

        if (!presence) continue;

        if (clientId === room.clientId) {
            updateHealthBar(presence.health);
            updateWeaponUI(presence);
            if (presence.isDead && document.getElementById('death-screen').style.display === 'none' && !gameIsOver) {
                showDeathScreen();
            }
        }

        if (!playerObjects[clientId] && clientId !== room.clientId) {
            const playerGroup = new THREE.Group();
            const bodyMat = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff });
            
            const bodyGeo = new THREE.CapsuleGeometry(/* @tweakable player body radius */ 0.35, /* @tweakable player body height */ 1.0, 4, 8);
            const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
            bodyMesh.position.y = 0.5;
            bodyMesh.userData = { isPlayer: true, isBody: true, clientId: clientId };
            bodyMesh.castShadow = true;
            
            const headGeo = new THREE.SphereGeometry(/* @tweakable player head radius */ 0.25, 16, 8);
            const headMesh = new THREE.Mesh(headGeo, bodyMat);
            headMesh.position.y = /* @tweakable player head height */ 1.4;
            headMesh.userData = { isPlayer: true, isHead: true, clientId: clientId };
            headMesh.castShadow = true;

            playerGroup.add(bodyMesh, headMesh);
            playerGroup.castShadow = true;
            scene.add(playerGroup);
            playerObjects[clientId] = playerGroup;
        }

        const playerObject = playerObjects[clientId];
        if (playerObject) {
            if (presence.position) {
                playerObject.position.copy(presence.position);
            }
            if (presence.rotation) {
                playerObject.quaternion.fromArray(presence.rotation);
            }
            if (presence.isDead) {
                playerObject.visible = false;
            } else {
                playerObject.visible = true;
            }
        }
    }

    for (const clientId in playerObjects) {
        if (!room.peers[clientId]) {
            scene.remove(playerObjects[clientId]);
            playerObjects[clientId].children.forEach(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
            });
            delete playerObjects[clientId];
        }
    }
    updateLeaderboard();
}

function handleRoomStateUpdate(roomState) {
    if (roomState && roomState.glassPanels) {
        for (const panelId in roomState.glassPanels) {
            const panelState = roomState.glassPanels[panelId];
            const panelObject = glassObjects[panelId];

            if (panelObject && panelState.broken && !panelObject.userData.isBroken) {
                panelObject.visible = false;
                panelObject.userData.isBroken = true;

                const index = objects.indexOf(panelObject);
                if (index > -1) {
                    objects.splice(index, 1);
                }
            }
        }
    }
    if (roomState && roomState.projectiles) {
        for (const projId in roomState.projectiles) {
            const projData = roomState.projectiles[projId];
            if (!projData) continue;
            
            const projMesh = projectiles[projId];
            if (!projMesh) continue;
            
            const weapon = WEAPONS_BY_NAME[projData.weaponName];
            if (!weapon) continue;
            
            const velocityVec = new THREE.Vector3().fromArray(projData.velocity);
            projMesh.position.add(velocityVec.clone().multiplyScalar(0.016));
            if (weapon.projectileGravity) {
                velocityVec.y -= /* @tweakable projectile gravity */ 9.8 * 2.0 * 0.016;
            }
            projData.velocity = velocityVec.toArray();
            
            if (projData.ownerId === room.clientId) {
                let hit = false;
                
                const ray = new THREE.Raycaster(projMesh.position, velocityVec.clone().normalize(), 0, velocityVec.length() * 0.016);
                const worldHits = ray.intersectObjects(objects, false);
                if (worldHits.length > 0) {
                    handleProjectileCollision(projData, worldHits[0].point);
                    hit = true;
                }
                
                if (!hit) {
                     for (const clientId in playerObjects) {
                        if (clientId === projData.ownerId && (Date.now() - projData.createdAt) < /* @tweakable projectile owner immunity time */ 200) continue;

                        const playerBox = new THREE.Box3().setFromObject(playerObjects[clientId]);
                        if (playerBox.containsPoint(projMesh.position)) {
                            handleProjectileCollision(projData, projMesh.position, clientId);
                            hit = true;
                            break;
                        }
                    }
                }
                
                const timeAlive = (Date.now() - projData.createdAt) / 1000;
                if (hit || timeAlive > /* @tweakable projectile max lifetime */ 10) {
                     const projectileUpdates = { ...roomState.projectiles };
                     projectileUpdates[projId] = null;
                     room.updateRoomState({ projectiles: projectileUpdates });
                } else {
                     const projectileUpdates = { ...roomState.projectiles };
                     projectileUpdates[projId] = projData;
                     room.updateRoomState({ projectiles: projectileUpdates });
                }
            }
        }
    }
}

function handlePresenceRequests(updateRequest, fromClientId) {
    if (updateRequest.type === 'damage') {
        let currentHealth = room.presence[room.clientId].health || 100;
        const wasAlreadyDead = room.presence[room.clientId].isDead;
        currentHealth -= updateRequest.amount;
        
        let isDead = false;
        if (currentHealth <= 0 && !wasAlreadyDead) {
            currentHealth = 0;
            isDead = true;
            room.send({ 
                type: 'player_died', 
                victimId: room.clientId, 
                killerId: fromClientId 
            });
        }

        room.updatePresence({ health: currentHealth, isDead });
    }
}

function handleRoomMessages(event) {
    const data = event.data;
    
    if (currentGameMode === 'battle-royale') {
        // Handle battle royale messages
        if (data.type === 'shoot_effect') {
            const start = new THREE.Vector3().fromArray(data.start);
            const end = new THREE.Vector3().fromArray(data.end);
            const weapon = WEAPONS_BY_NAME[data.weaponName];
            if (weapon) {
                if (audioSystem) {
                    audioSystem.playSound(weapon.sound, {
                        position: camera.position,
                        volume: 0.8
                    });
                }
            }
            createTracer(start, end);
        } else if (data.type === 'melee_swing_effect') {
            const weapon = WEAPONS_BY_NAME[data.weaponName];
            if (weapon) {
                if (audioSystem) {
                    audioSystem.playSound(weapon.sound, {
                        position: camera.position,
                        volume: 0.8
                    });
                }
            }
        } else if (data.type === 'projectile_launch_effect') {
             const weapon = WEAPONS_BY_NAME[data.weaponName];
            if (weapon) {
                if (audioSystem) {
                    audioSystem.playSound(weapon.sound, {
                        position: camera.position,
                        volume: 0.8
                    });
                }
            }
        } else if (data.type === 'explosion_effect') {
             const weapon = WEAPONS_BY_NAME[data.weaponName];
            if (weapon && weapon.explosionSound) {
                if (audioSystem) {
                    audioSystem.playSound(weapon.explosionSound, {
                        position: camera.position,
                        volume: 0.8
                    });
                }
            }
        } else if (data.type === 'glass_break_effect') {
            if (audioSystem) {
                audioSystem.playSound('glass_break.mp3', {
                    position: camera.position,
                    volume: 0.8
                });
            }
        } else if (data.type === 'player_died') {
            const killerPresence = room.presence[data.killerId];
            const weaponName = killerPresence ? (killerPresence.weaponList[killerPresence.weaponIndex] || 'a gun') : "a gun";
            const victimName = room.peers[data.victimId]?.username || 'A player';
            const killerName = room.peers[data.killerId]?.username || 'Someone';
            const message = `${killerName} eliminated ${victimName} with ${weaponName}`;
            showKillMessage(message);

            if (data.killerId === room.clientId) {
                const myPresence = room.presence[room.clientId];
                if (myPresence && !myPresence.isDead) {
                    const newKills = (myPresence.kills || 0) + 1;
                    
                    if (newKills >= WIN_KILLS) {
                        room.send({ type: 'game_over', winnerId: room.clientId, winnerName: room.peers[room.clientId].username });
                    } else {
                        const newWeaponIndex = newKills;
                        const weaponName = myPresence.weaponList[newWeaponIndex];
                        const weapon = WEAPONS_BY_NAME[weaponName];
                        room.updatePresence({ kills: newKills, weaponIndex: newWeaponIndex, currentAmmo: weapon?.ammo });
                        switchWeaponVisuals(weaponName);
                    }
                }
            }
        } else if (data.type === 'fall_death') {
            const victimName = room.peers[data.victimId]?.username || 'A player';
            const message = `${victimName} fell out of the office`;
            showKillMessage(message);
        } else if (data.type === 'game_over') {
            showGameOverScreen(data.winnerName);
        }
    } else if (currentGameMode === 'hide-seek') {
        // Handle hide and seek messages
        if (data.type === 'hider_tagged') {
            if (!hideSeekState.foundHiders.includes(data.hiderId)) {
                hideSeekState.foundHiders.push(data.hiderId);
                const hiderName = room.peers[data.hiderId]?.username || 'A player';
                const seekerName = room.peers[data.seekerId]?.username || 'Someone';
                showKillMessage(`${seekerName} found ${hiderName}!`);
                updateHideSeekUI();
            }
        } else if (data.type === 'hide_seek_game_over') {
            showHideSeekGameOver(data.winner);
        }
    }
}

function showHideSeekGameOver(winner) {
    hideSeekState.gamePhase = 'ended';
    
    const screen = document.getElementById('game-over-screen');
    const message = document.getElementById('game-over-message');
    const button = document.getElementById('play-again-button');
    
    if (winner === 'seekers') {
        message.textContent = 'Seekers Win! All hiders were found.';
    } else {
        message.textContent = 'Hiders Win! They survived until time ran out.';
    }
    
    screen.style.display = 'flex';
    
    button.onclick = () => {
        window.location.reload();
    };
}

function handleShoot(isAutoFire) {
    const myPresence = room.presence[room.clientId];
    if (!controls.isLocked || !myPresence || myPresence.isDead || gameIsOver) return;

    const time = performance.now();
    
    // Add safety check for weaponList
    if (!myPresence.weaponList) return;
    
    const weaponName = myPresence.weaponList[myPresence.weaponIndex];
    const weapon = WEAPONS_BY_NAME[weaponName];
    if (!weapon) return;

    if (isAutoFire && !weapon.auto) return;

    if (time - lastShotTime < weapon.cooldown) return;

    if (weapon.ammo) {
        if (!myPresence.currentAmmo || myPresence.currentAmmo <= 0) {
            return;
        }
        room.updatePresence({ currentAmmo: myPresence.currentAmmo - 1 });
    }

    lastShotTime = time;

    // Enhanced effects
    addGunRecoil(weapon);
    addCameraShake(weapon);
    createMuzzleFlash();
    
    // Add particle effect
    if (particleSystem) {
        const muzzlePos = camera.position.clone();
        muzzlePos.add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(0.5));
        particleSystem.createMuzzleFlash(muzzlePos);
    }
    
    // Play spatial audio
    if (audioSystem) {
        audioSystem.playSound(weapon.sound, {
            position: camera.position,
            volume: 0.8
        });
    }
    
    const raycaster = new THREE.Raycaster();
    
    // Add weapon spread for automatic weapons
    let spreadAngle = 0;
    if (weapon.auto && isAutoFire) {
        spreadAngle = Math.min((time - lastShotTime) * 0.001, 0.05); // Increasing spread
    }
    
    const cameraDirection = camera.getWorldDirection(new THREE.Vector3());
    if (spreadAngle > 0) {
        const spread = (Math.random() - 0.5) * spreadAngle;
        cameraDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
        cameraDirection.applyAxisAngle(new THREE.Vector3(1, 0, 0), (Math.random() - 0.5) * spreadAngle);
    }
    
    raycaster.set(camera.getWorldPosition(new THREE.Vector3()), cameraDirection);

    if (weapon.type === 'hitscan') {
        // Create visual bullet projectile for hitscan weapons
        const startPosition = camera.getWorldPosition(new THREE.Vector3());
        createBulletProjectile(startPosition, cameraDirection.clone(), weapon);
        
        const playerHitboxes = [];
        for (const id in playerObjects) {
            if (id !== room.clientId && playerObjects[id].visible) {
                playerHitboxes.push(...playerObjects[id].children);
            }
        }
        const allObjects = [...objects, ...Object.values(playerObjects).flatMap(p => p.children)];
        const hits = raycaster.intersectObjects(allObjects, false);

        let hitPoint = null;
        let hitPlayer = false;

        const hit = hits.find(h => h.object.userData.clientId !== room.clientId);

        if (hit) {
            hitPoint = hit.point;
            if (hit.object.userData.isPlayer) {
                hitPlayer = true;
                const targetClientId = hit.object.userData.clientId;
                
                let damage = weapon.damage;
                 if (weapon.headshotDamage && hit.object.userData.isHead) {
                    damage = weapon.headshotDamage;
                }
                if (weapon.name === 'Shotgun') {
                    const distance = controls.getObject().position.distanceTo(hit.object.position);
                    if (distance < weapon.closeRange) {
                        damage = weapon.closeRangeDamage;
                    }
                }
                
                room.requestPresenceUpdate(targetClientId, { type: 'damage', amount: damage });
                
                // Enhanced hit feedback
                if (uiSystem) {
                    uiSystem.showHitMarker();
                    uiSystem.showDamageIndicator(damage, hit.point);
                }
                
                if (particleSystem) {
                    particleSystem.createHitEffect(hit.point);
                }
            } else if (hit.object.userData.isGlass && !hit.object.userData.isBroken) {
                 breakGlass(hit.object);
            }
        } else {
            hitPoint = raycaster.ray.at(/* @tweakable tracer max distance */ 100);
        }

        const startPosition2 = new THREE.Vector3();
        camera.getWorldPosition(startPosition2);
        room.send({ type: 'shoot_effect', start: startPosition2.toArray(), end: hitPoint.toArray(), weaponName: weapon.name });

    } else if (weapon.type === 'melee') {
        room.send({ type: 'melee_swing_effect', weaponName: weapon.name });
        for (const clientId in playerObjects) {
            if (clientId === room.clientId || !playerObjects[clientId].visible) continue;
            
            const targetPlayer = playerObjects[clientId];
            const distance = controls.getObject().position.distanceTo(targetPlayer.position);

            if (distance < weapon.range) {
                const targetDirection = new THREE.Vector3().subVectors(targetPlayer.position, controls.getObject().position).normalize();
                const cameraDirection = camera.getWorldDirection(new THREE.Vector3());
                if (targetDirection.dot(cameraDirection) > /* @tweakable melee attack cone */ 0.9) {
                    const victimForward = new THREE.Vector3();
                    targetPlayer.getWorldDirection(victimForward);
                    const dot = cameraDirection.dot(victimForward);
                    
                    let damage = weapon.damage;
                    if (dot > /* @tweakable backstab detection threshold */ 0.7) {
                        damage = weapon.backstabDamage;
                    }
                    
                    room.requestPresenceUpdate(clientId, { type: 'damage', amount: damage });
                    break; 
                }
            }
        }
    } else if (weapon.type === 'projectile') {
        const startPosition = new THREE.Vector3();
        camera.getWorldPosition(startPosition);
        const direction = camera.getWorldDirection(new THREE.Vector3());
        
        const projId = `${room.clientId}-${Date.now()}`;
        const projectileData = {
            id: projId,
            ownerId: room.clientId,
            weaponName: weapon.name,
            position: startPosition.toArray(),
            velocity: direction.multiplyScalar(weapon.projectileSpeed).toArray(),
            createdAt: Date.now(),
        };
        
        room.updateRoomState({ projectiles: { ...room.roomState.projectiles, [projId]: projectileData } });
        room.send({ type: 'projectile_launch_effect', weaponName: weapon.name });
    }
}

function breakGlass(glassObject) {
    const panelId = glassObject.userData.id;
    if (room.roomState && room.roomState.glassPanels && room.roomState.glassPanels[panelId]?.broken) return;

    room.updateRoomState({
        glassPanels: {
            ...(room.roomState.glassPanels || {}),
            [panelId]: { broken: true }
        }
    });

    room.send({ type: 'glass_break_effect' });
}

function createTracer(start, end) {
    const material = new THREE.LineBasicMaterial({ color: /* @tweakable tracer color */ 0xffff00, transparent: true, opacity: /* @tweakable tracer initial opacity */ 0.8 });
    const points = [start, end];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    
    let opacity = /* @tweakable tracer initial opacity */ 0.8;
    const fade = setInterval(() => {
        opacity -= /* @tweakable tracer fade rate */ 0.1;
        if (opacity <= 0) {
            scene.remove(line);
            line.geometry.dispose();
            line.material.dispose();
            clearInterval(fade);
        } else {
            line.material.opacity = opacity;
        }
    }, /* @tweakable tracer fade interval */ 20);
}

function updateHealthBar(health) {
    const healthBarFill = document.getElementById('health-bar-fill');
    const percentage = Math.max(0, health) / 100;
    healthBarFill.style.width = `${percentage * 100}%`;
}

function updateWeaponUI(presence) {
    const weaponInfoEl = document.getElementById('weapon-info');
    if (!presence || !presence.weaponList || !WEAPONS_BY_NAME[presence.weaponList[presence.weaponIndex]]) {
        weaponInfoEl.innerHTML = '';
        return;
    }
    const weaponName = presence.weaponList[presence.weaponIndex];
    const weapon = WEAPONS_BY_NAME[weaponName];
    let text = `${weapon.name}`;
    if (weapon.ammo) {
        text += ` | Ammo: ${presence.currentAmmo || 0}/${weapon.ammo}`;
    }
    weaponInfoEl.innerHTML = text;
}

function updateLeaderboard() {
    const leaderboardEl = document.getElementById('leaderboard');
    let players = [];
    for (const clientId in room.peers) {
        if (room.presence[clientId]) {
            players.push({
                name: room.peers[clientId].username,
                kills: room.presence[clientId].kills || 0
            });
        }
    }
    players.sort((a, b) => b.kills - a.kills);

    leaderboardEl.innerHTML = '<h3>Leaderboard</h3>';
    players.forEach(p => {
        const playerEl = document.createElement('div');
        playerEl.className = 'leaderboard-player';
        playerEl.innerHTML = `<span>${p.name}</span><span>${p.kills}</span>`;
        leaderboardEl.appendChild(playerEl);
    });
}

function showKillMessage(message) {
    const killFeed = document.getElementById('kill-feed');
    const messageEl = document.createElement('div');
    messageEl.textContent = message;
    messageEl.className = 'kill-feed-message';
    killFeed.appendChild(messageEl);

    if (killFeed.children.length > /* @tweakable max kill feed messages */ 5) {
        killFeed.removeChild(killFeed.firstChild);
    }
    
    setTimeout(() => {
       if (messageEl.parentElement) {
           messageEl.remove();
       }
    }, /* @tweakable kill message duration */ 5000);
}

function showDeathScreen() {
    if (gameIsOver) return;
    const deathScreen = document.getElementById('death-screen');
    const deathMessage = document.getElementById('death-message');
    const respawnButton = document.getElementById('respawn-button');
    const quitButton = document.getElementById('quit-button');
    const crosshair = document.getElementById('crosshair');

    deathMessage.textContent = "You died to a guy with a gun";
    deathScreen.style.display = 'flex';
    crosshair.style.display = 'none';
    Object.values(currentWeaponModels).forEach(model => model.visible = false);
    
    respawnButton.onclick = () => {
        respawn();
    };

    quitButton.onclick = () => {
        controls.unlock();
        deathScreen.style.display = 'none';
    };
}

function showGameOverScreen(winnerName) {
    gameIsOver = true;
    if (controls.isLocked) {
        controls.unlock();
    }
    
    const screen = document.getElementById('game-over-screen');
    const message = document.getElementById('game-over-message');
    const button = document.getElementById('play-again-button');

    message.textContent = `Game Over! ${winnerName} wins!`;
    screen.style.display = 'flex';

    button.onclick = () => {
        window.location.reload();
    };
}

function generateWeaponListObject() {
    let weaponPool = [...NORMAL_WEAPONS];
    
    for (const rareWeapon of RARE_WEAPONS) {
        if (Math.random() < rareWeapon.chance) {
            const randomIndex = Math.floor(Math.random() * weaponPool.length);
            weaponPool[randomIndex] = rareWeapon.name;
        }
    }

    let progression = [];
    while (progression.length < WIN_KILLS - 2) {
        for (let i = weaponPool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [weaponPool[i], weaponPool[j]] = [weaponPool[j], weaponPool[i]];
        }
        progression.push(...weaponPool);
    }
    
    progression = progression.slice(0, WIN_KILLS - 2);
    progression.push('Golden Gun');
    progression.push('Knife');

    const weaponListObject = {};
    progression.forEach((weaponName, index) => {
        weaponListObject[index] = weaponName;
    });
    
    return weaponListObject;
}

function updateProjectiles(delta) {
    if (room.roomState && room.roomState.projectiles) {
        let projectileUpdates = null;

        for (const projId in room.roomState.projectiles) {
            const projData = room.roomState.projectiles[projId];
            if (!projData) continue;
            
            const projMesh = projectiles[projId];
            if (!projMesh) continue;
            
            const weapon = WEAPONS_BY_NAME[projData.weaponName];
            if (!weapon) continue;
            
            const velocityVec = new THREE.Vector3().fromArray(projData.velocity);
            projMesh.position.add(velocityVec.clone().multiplyScalar(delta));
            if (weapon.projectileGravity) {
                velocityVec.y -= /* @tweakable projectile gravity */ 9.8 * 2.0 * delta;
            }
            projData.velocity = velocityVec.toArray();
            
            if (projData.ownerId === room.clientId) {
                let hit = false;
                
                const ray = new THREE.Raycaster(projMesh.position, velocityVec.clone().normalize(), 0, velocityVec.length() * delta);
                const worldHits = ray.intersectObjects(objects, false);
                if (worldHits.length > 0) {
                    handleProjectileCollision(projData, worldHits[0].point);
                    hit = true;
                }
                
                if (!hit) {
                     for (const clientId in playerObjects) {
                        if (clientId === projData.ownerId && (Date.now() - projData.createdAt) < /* @tweakable projectile owner immunity time */ 200) continue;

                        const playerBox = new THREE.Box3().setFromObject(playerObjects[clientId]);
                        if (playerBox.containsPoint(projMesh.position)) {
                            handleProjectileCollision(projData, projMesh.position, clientId);
                            hit = true;
                            break;
                        }
                    }
                }
                
                const timeAlive = (Date.now() - projData.createdAt) / 1000;
                if (hit || timeAlive > /* @tweakable projectile max lifetime */ 10) {
                     if (!projectileUpdates) projectileUpdates = {};
                     projectileUpdates[projId] = null;
                } else {
                     if (!projectileUpdates) projectileUpdates = {};
                     projectileUpdates[projId] = projData;
                }
            }
        }

        if (projectileUpdates) {
            room.updateRoomState({ projectiles: projectileUpdates });
        }
    }
}

function handleProjectileCollision(projData, impactPoint, hitPlayerId = null) {
    const weapon = WEAPONS_BY_NAME[projData.weaponName];
    if (!weapon) return;

    room.send({ type: 'explosion_effect', position: impactPoint.toArray(), weaponName: weapon.name });

    if (hitPlayerId) {
        room.requestPresenceUpdate(hitPlayerId, { type: 'damage', amount: weapon.damage });
    }

    if (weapon.splashRadius > 0) {
        const impactVec = new THREE.Vector3().fromArray(impactPoint);
        for (const clientId in playerObjects) {
            if (clientId === hitPlayerId) continue;
            
            const playerPos = playerObjects[clientId].position;
            const distance = playerPos.distanceTo(impactVec);

            if (distance < weapon.splashRadius) {
                const splashDamage = weapon.splashDamage * (1 - (distance / weapon.splashRadius));
                room.requestPresenceUpdate(clientId, { type: 'damage', amount: splashDamage });
            }
        }
    }
}

function showGameModeSelection() {
    const selectionScreen = document.getElementById('game-mode-selection');
    const battleRoyaleCard = document.getElementById('battle-royale-mode');
    const hideSeekCard = document.getElementById('hide-seek-mode');
    
    selectionScreen.style.display = 'flex';
    
    battleRoyaleCard.addEventListener('click', () => {
        currentGameMode = 'battle-royale';
        selectionScreen.style.display = 'none';
        startBattleRoyaleMode();
    });
    
    hideSeekCard.addEventListener('click', () => {
        currentGameMode = 'hide-seek';
        selectionScreen.style.display = 'none';
        startHideSeekMode();
    });
}

function startBattleRoyaleMode() {
    document.getElementById('ui-container').style.display = 'flex';
    document.getElementById('leaderboard').style.display = 'block';
    document.getElementById('kill-feed').style.display = 'block';
    // Keep existing battle royale initialization
}

function startHideSeekMode() {
    document.getElementById('ui-container').style.display = 'none';
    document.getElementById('leaderboard').style.display = 'none';
    document.getElementById('kill-feed').style.display = 'none';
    document.getElementById('hide-seek-ui').style.display = 'block';
    document.getElementById('hide-seek-controls').style.display = 'block';
    
    hideSeekState.gamePhase = 'preparation';
    hideSeekState.timeRemaining = HIDE_SEEK_CONFIG.prepTime;
    initializeHideSeekRoles();
    updateHideSeekUI();
}

function initializeHideSeekRoles() {
    const playerIds = Object.keys(room.peers);
    const seekerCount = Math.max(1, Math.floor(playerIds.length / 4)); // 1 seeker per 4 players
    
    // Randomly assign seekers
    const shuffled = [...playerIds].sort(() => Math.random() - 0.5);
    hideSeekState.seekers = shuffled.slice(0, seekerCount);
    hideSeekState.hiders = shuffled.slice(seekerCount);
    hideSeekState.foundHiders = [];
    
    // Update room state with roles
    const roles = {};
    hideSeekState.seekers.forEach(id => roles[id] = 'seeker');
    hideSeekState.hiders.forEach(id => roles[id] = 'hider');
    
    room.updateRoomState({ hideSeekRoles: roles, hideSeekPhase: 'preparation' });
}

function updateHideSeekUI() {
    const timerMinutes = document.getElementById('timer-minutes');
    const timerSeconds = document.getElementById('timer-seconds');
    const roleIndicator = document.getElementById('role-indicator');
    const roleBadge = document.getElementById('role-badge');
    const roleDescription = document.getElementById('role-description');
    const playersList = document.getElementById('players-list');
    const hidersRemaining = document.querySelector('#hiders-remaining span');
    const seekersCount = document.querySelector('#seekers-count span');
    
    // Update timer
    const minutes = Math.floor(hideSeekState.timeRemaining / 60);
    const seconds = hideSeekState.timeRemaining % 60;
    timerMinutes.textContent = minutes.toString().padStart(2, '0');
    timerSeconds.textContent = seconds.toString().padStart(2, '0');
    
    // Update role indicator
    const myRole = hideSeekState.seekers.includes(room.clientId) ? 'seeker' : 'hider';
    roleIndicator.className = `role-${myRole}`;
    
    if (myRole === 'seeker') {
        roleBadge.textContent = 'SEEKER';
        roleDescription.textContent = hideSeekState.gamePhase === 'preparation' 
            ? 'Wait for hiders to hide...' 
            : 'Find and tag all hiders!';
    } else {
        roleBadge.textContent = 'HIDER';
        roleDescription.textContent = hideSeekState.gamePhase === 'preparation'
            ? 'Find a hiding spot!'
            : 'Stay hidden!';
    }
    
    // Update players list
    playersList.innerHTML = '';
    Object.keys(room.peers).forEach(playerId => {
        const player = room.peers[playerId];
        const div = document.createElement('div');
        div.className = 'player-entry';
        
        const role = hideSeekState.seekers.includes(playerId) ? 'seeker' : 'hider';
        const isFound = hideSeekState.foundHiders.includes(playerId);
        
        div.innerHTML = `
            <span class="player-${role} ${isFound ? 'player-found' : ''}">
                ${player.username} ${playerId === room.clientId ? '(You)' : ''}
            </span>
            <span class="player-${role}">${role.toUpperCase()}</span>
        `;
        
        playersList.appendChild(div);
    });
    
    // Update game status
    hidersRemaining.textContent = hideSeekState.hiders.length - hideSeekState.foundHiders.length;
    seekersCount.textContent = hideSeekState.seekers.length;
}

function handleHideSeekMovement(delta) {
    const myPresence = room.presence[room.clientId];
    if (!myPresence || myPresence.isDead) return;
    
    const isSeeker = hideSeekState.seekers.includes(room.clientId);
    const baseSpeed = isSeeker ? HIDE_SEEK_CONFIG.seekerSpeed : HIDE_SEEK_CONFIG.hiderSpeed;
    
    let currentSpeed = baseSpeed;
    
    // Handle sprinting
    if (isSprinting) {
        const now = performance.now();
        if (now < hideSeekState.sprintCooldownEnd) {
            // Sprint is on cooldown
            isSprinting = false;
        } else if (hideSeekState.sprintEndTime === 0) {
            // Start sprint
            hideSeekState.sprintEndTime = now + HIDE_SEEK_CONFIG.sprintDuration;
            currentSpeed *= /* @tweakable sprint speed multiplier */ 1.5;
        } else if (now < hideSeekState.sprintEndTime) {
            // Continue sprint
            currentSpeed *= /* @tweakable sprint speed multiplier */ 1.5;
        } else {
            // End sprint, start cooldown
            isSprinting = false;
            hideSeekState.sprintEndTime = 0;
            hideSeekState.sprintCooldownEnd = now + HIDE_SEEK_CONFIG.sprintCooldown;
        }
    }
    
    // Apply movement with modified speed
    if (moveForward || moveBackward) velocity.z -= direction.z * currentSpeed * delta;
    if (moveLeft || moveRight) velocity.x -= direction.x * currentSpeed * delta;
}

function handleHideSeekTagging() {
    if (!hideSeekState.seekers.includes(room.clientId)) return;
    if (hideSeekState.gamePhase !== 'playing') return;
    
    // Check for nearby hiders to tag
    const myPosition = controls.getObject().position;
    
    hideSeekState.hiders.forEach(hiderId => {
        if (hideSeekState.foundHiders.includes(hiderId)) return;
        
        const hiderObject = playerObjects[hiderId];
        if (!hiderObject || !hiderObject.visible) return;
        
        const distance = myPosition.distanceTo(hiderObject.position);
        if (distance <= HIDE_SEEK_CONFIG.tagDistance) {
            // Tag the hider
            hideSeekState.foundHiders.push(hiderId);
            room.send({ 
                type: 'hider_tagged', 
                hiderId: hiderId,
                seekerId: room.clientId 
            });
            
            // Check win condition
            if (hideSeekState.foundHiders.length === hideSeekState.hiders.length) {
                room.send({ type: 'hide_seek_game_over', winner: 'seekers' });
            }
        }
    });
}

function updateHideSeekTimer() {
    if (hideSeekState.gamePhase === 'ended') return;
    
    hideSeekState.timeRemaining--;
    
    if (hideSeekState.gamePhase === 'preparation' && hideSeekState.timeRemaining <= 0) {
        hideSeekState.gamePhase = 'playing';
        hideSeekState.timeRemaining = HIDE_SEEK_CONFIG.gameTime;
        room.updateRoomState({ hideSeekPhase: 'playing' });
    } else if (hideSeekState.gamePhase === 'playing' && hideSeekState.timeRemaining <= 0) {
        // Time's up - hiders win
        room.send({ type: 'hide_seek_game_over', winner: 'hiders' });
    }
    
    updateHideSeekUI();
}

// Add realistic gun recoil function
function addGunRecoil(weapon) {
    const recoilStrength = {
        'Pistol': { x: 0.008, y: 0.012 },
        'AK-47': { x: 0.006, y: 0.008 },
        'Sniper': { x: 0.015, y: 0.025 },
        'Revolver': { x: 0.012, y: 0.018 },
        'Shotgun': { x: 0.020, y: 0.030 },
        'Minigun': { x: 0.003, y: 0.004 },
        'Golden Gun': { x: 0.010, y: 0.015 },
        'AMERICAAA!': { x: 0.025, y: 0.040 },
        "Jhah2's gun of awesomeness": { x: 0.008, y: 0.012 }
    };
    
    const recoil = recoilStrength[weapon.name] || { x: 0.008, y: 0.012 };
    
    // Apply recoil to weapon holder instead of camera to prevent axis flipping
    if (camera.weaponHolder) {
        // Apply weapon kick animation
        camera.weaponHolder.rotation.x -= recoil.y * (0.8 + Math.random() * 0.4);
        camera.weaponHolder.rotation.y += (Math.random() - 0.5) * recoil.x;
        
        // Store recoil for recovery
        recoilRecovery.x = recoil.x * 0.5;
        recoilRecovery.y = recoil.y * 0.5;
    }
}

// Add camera shake function
function addCameraShake(weapon) {
    const shakeStrength = {
        'Pistol': 0.008,
        'AK-47': 0.005,
        'Sniper': 0.020,
        'Revolver': 0.012,
        'Shotgun': 0.018,
        'Minigun': 0.003,
        'Golden Gun': 0.015,
        'AMERICAAA!': 0.025,
        "Jhah2's gun of awesomeness": 0.010
    };
    
    const shake = shakeStrength[weapon.name] || 0.008;
    shakeIntensity = shake;
    shakeDecay = 0.90;
}

// Add muzzle flash effect
function createMuzzleFlash() {
    if (!camera.weaponHolder) return;
    
    // Position muzzle flash at the end of the gun barrel
    const muzzlePosition = new THREE.Vector3(0.05, 0.05, -0.8); // Moved forward to gun barrel end
    
    // Create multiple flash effects for more realism
    const flashGeometry = new THREE.SphereGeometry(0.08, 8, 8);
    const flashMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffaa22, 
        transparent: true, 
        opacity: 1.0
    });
    
    const flash = new THREE.Mesh(flashGeometry, flashMaterial);
    flash.position.copy(muzzlePosition);
    camera.weaponHolder.add(flash);
    
    // Add secondary flash ring
    const ringGeometry = new THREE.RingGeometry(0.05, 0.12, 8);
    const ringMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xff6600, 
        transparent: true, 
        opacity: 0.8,
        side: THREE.DoubleSide
    });
    
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(muzzlePosition);
    ring.lookAt(camera.position);
    camera.weaponHolder.add(ring);
    
    // Add bright flash light
    const flashLight = new THREE.PointLight(0xffaa22, 2, 6);
    flashLight.position.copy(muzzlePosition);
    camera.weaponHolder.add(flashLight);
    
    // Animate flash fade
    let opacity = 1.0;
    const fadeInterval = setInterval(() => {
        opacity -= 0.2;
        flashMaterial.opacity = opacity;
        ringMaterial.opacity = opacity * 0.8;
        flashLight.intensity = opacity * 2;
        
        if (opacity <= 0) {
            camera.weaponHolder.remove(flash);
            camera.weaponHolder.remove(ring);
            camera.weaponHolder.remove(flashLight);
            flashGeometry.dispose();
            flashMaterial.dispose();
            ringGeometry.dispose();
            ringMaterial.dispose();
            clearInterval(fadeInterval);
        }
    }, 20);
}

// Add visual bullet projectile function
function createBulletProjectile(startPosition, direction, weapon) {
    // Create bullet geometry
    const bulletGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8);
    const bulletMaterial = new THREE.MeshBasicMaterial({ 
        color: weapon.name === 'Golden Gun' ? 0xffd700 : 0xffaa44,
        metalness: 0.8,
        roughness: 0.2
    });
    
    const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
    bullet.position.copy(startPosition);
    
    // Align bullet with direction
    const lookAtTarget = startPosition.clone().add(direction);
    bullet.lookAt(lookAtTarget);
    bullet.rotateX(Math.PI / 2); // Align cylinder with forward direction
    
    scene.add(bullet);
    
    // Animate bullet movement
    const speed = 80; // bullet speed
    const maxDistance = 100;
    let distanceTraveled = 0;
    
    const bulletInterval = setInterval(() => {
        const moveDistance = speed * 0.016; // ~60fps
        bullet.position.add(direction.clone().multiplyScalar(moveDistance));
        distanceTraveled += moveDistance;
        
        // Remove bullet after traveling max distance or hitting something
        if (distanceTraveled >= maxDistance) {
            scene.remove(bullet);
            bulletGeometry.dispose();
            bulletMaterial.dispose();
            clearInterval(bulletInterval);
        } else {
            // Check for collision with world objects
            const bulletRay = new THREE.Raycaster(bullet.position, direction, 0, moveDistance * 2);
            const hits = bulletRay.intersectObjects(objects, false);
            
            if (hits.length > 0) {
                scene.remove(bullet);
                bulletGeometry.dispose();
                bulletMaterial.dispose();
                clearInterval(bulletInterval);
            }
        }
    }, 16);
}

// Add realistic movement and weapon effects
function updateRealisticMovement(delta) {
    // Update camera shake
    if (shakeIntensity > 0) {
        cameraShake.x = (Math.random() - 0.5) * shakeIntensity;
        cameraShake.y = (Math.random() - 0.5) * shakeIntensity;
        cameraShake.z = (Math.random() - 0.5) * shakeIntensity;
        
        camera.position.add(cameraShake);
        
        shakeIntensity *= shakeDecay;
        if (shakeIntensity < 0.001) {
            shakeIntensity = 0;
            cameraShake.set(0, 0, 0);
        }
    }
    
    // Update head bobbing while walking
    if (isMoving && controls.isLocked) {
        walkBobTime += delta * 8; // Bobbing frequency
        const bobAmount = isSprinting ? 0.08 : 0.04;
        camera.position.y += Math.sin(walkBobTime) * bobAmount * delta;
        
        // Add footstep timing
        footstepTimer += delta;
        const stepInterval = isSprinting ? 0.4 : 0.6;
        if (footstepTimer >= stepInterval) {
            footstepTimer = 0;
            playSound('footstep.mp3');
        }
    } else {
        walkBobTime = 0;
        footstepTimer = 0;
    }
    
    // Update weapon sway and positioning
    if (camera.weaponHolder && controls.isLocked) {
        weaponSwayTime += delta;
        
        // Breathing effect
        breathingOffset += delta * 2;
        const breathingAmount = 0.002;
        camera.weaponHolder.position.y += Math.sin(breathingOffset) * breathingAmount;
        
        // Movement sway
        if (isMoving) {
            const swayAmount = isSprinting ? 0.015 : 0.008;
            camera.weaponHolder.rotation.z = Math.sin(weaponSwayTime * 6) * swayAmount;
            camera.weaponHolder.position.x += Math.sin(weaponSwayTime * 4) * swayAmount * 0.5;
            camera.weaponHolder.rotation.y = Math.PI + Math.sin(weaponSwayTime * 3) * swayAmount * 0.3;
        } else {
            // Return to neutral position
            camera.weaponHolder.rotation.z *= 0.95;
            camera.weaponHolder.position.x = 0.5 + (camera.weaponHolder.position.x - 0.5) * 0.95;
            camera.weaponHolder.rotation.y = Math.PI + (camera.weaponHolder.rotation.y - Math.PI) * 0.95;
        }
        
        // Recover from recoil smoothly
        if (recoilRecovery.x > 0 || recoilRecovery.y > 0) {
            const recoverySpeed = 3.0;
            camera.weaponHolder.rotation.x += recoilRecovery.y * delta * recoverySpeed;
            camera.weaponHolder.rotation.y -= recoilRecovery.x * delta * recoverySpeed;
            
            recoilRecovery.x = Math.max(0, recoilRecovery.x - delta * recoverySpeed);
            recoilRecovery.y = Math.max(0, recoilRecovery.y - delta * recoverySpeed);
        }
    }
}

// --- Animation Loop ---

function animate() {
    requestAnimationFrame(animate);

    const time = performance.now();
    const delta = (time - prevTime) / 1000;
    
    // Update enhanced systems
    if (performanceMonitor) performanceMonitor.update();
    if (particleSystem) particleSystem.update(delta);
    if (uiSystem) uiSystem.updateMinimap();

    const myPresence = room.presence[room.clientId];

    // Update realistic movement effects
    updateRealisticMovement(delta);

    if (currentGameMode === 'battle-royale') {
        // Handle auto-fire for battle royale
        if (myPresence && !myPresence.isDead && !gameIsOver && isMouseDown) {
            handleShoot(true);
        }
        
        if (controls.isLocked === true && myPresence && !myPresence.isDead) {
            raycaster.ray.origin.copy(controls.getObject().position);
            raycaster.ray.origin.y -= /* @tweakable raycast height offset */ 1.7;
            const intersections = raycaster.intersectObjects(objects, false);
            const onObject = intersections.length > 0;

            // Improved movement with acceleration
            const damping = /* @tweakable movement damping */ 8.0 * delta;
            velocity.x -= velocity.x * damping;
            velocity.z -= velocity.z * damping;
            velocity.y -= /* @tweakable gravity strength */ 9.8 * 3.0 * delta;

            direction.z = Number(moveForward) - Number(moveBackward);
            direction.x = Number(moveRight) - Number(moveLeft);
            direction.normalize();
            
            // Check if player is moving
            isMoving = (moveForward || moveBackward || moveLeft || moveRight);

            let speed = isSprinting ? /* @tweakable sprint speed */ 30.0 : /* @tweakable walk speed */ 20.0;
            const weaponName = myPresence.weaponList[myPresence.weaponIndex];
            const weapon = WEAPONS_BY_NAME[weaponName];
            if (weapon && weapon.playerSpeedMultiplier) {
                speed *= weapon.playerSpeedMultiplier;
            }

            // Add movement acceleration instead of instant speed
            const acceleration = speed * 8.0;
            if (moveForward || moveBackward) {
                movementAcceleration.z = direction.z * acceleration * delta;
                velocity.z += movementAcceleration.z;
            }
            if (moveLeft || moveRight) {
                movementAcceleration.x = direction.x * acceleration * delta;
                velocity.x += movementAcceleration.x;
            }
            
            // Clamp maximum speed
            const maxSpeed = speed * 0.8;
            velocity.x = Math.max(-maxSpeed, Math.min(maxSpeed, velocity.x));
            velocity.z = Math.max(-maxSpeed, Math.min(maxSpeed, velocity.z));

            if (onObject === true) {
                velocity.y = Math.max(0, velocity.y);
            }

            // Add wall collision detection before applying movement
            const currentPosition = controls.getObject().position.clone();
            const testPositionX = currentPosition.clone();
            const testPositionZ = currentPosition.clone();
            
            // Test horizontal movement with enhanced collision detection
            testPositionX.x += velocity.x * delta;
            let canMoveX = true;
            
            // Check multiple points around the player for X movement
            const playerRadius = 0.4;
            const checkPositions = [
                new THREE.Vector3(0, 0, 0),           // Center
                new THREE.Vector3(0, 0, playerRadius), // Front
                new THREE.Vector3(0, 0, -playerRadius), // Back
                new THREE.Vector3(0, playerRadius, 0),   // Up
                new THREE.Vector3(0, -0.5, 0)          // Down
            ];
            
            for (const offset of checkPositions) {
                const checkPos = testPositionX.clone().add(offset);
                const horizontalRaycaster = new THREE.Raycaster(checkPos, new THREE.Vector3(velocity.x > 0 ? 1 : -1, 0, 0), 0, 0.6);
                const horizontalHits = horizontalRaycaster.intersectObjects(objects, false);
                if (horizontalHits.length > 0) {
                    canMoveX = false;
                    break;
                }
            }
            
            if (canMoveX) {
                controls.moveRight(velocity.x * delta);
            } else {
                velocity.x = 0;
            }
            
            // Test forward/backward movement with enhanced collision detection  
            testPositionZ.z += velocity.z * delta;
            let canMoveZ = true;
            
            for (const offset of checkPositions) {
                const checkPos = testPositionZ.clone().add(offset);
                const forwardRaycaster = new THREE.Raycaster(checkPos, new THREE.Vector3(0, 0, velocity.z > 0 ? 1 : -1), 0, 0.6);
                const forwardHits = forwardRaycaster.intersectObjects(objects, false);
                if (forwardHits.length > 0) {
                    canMoveZ = false;
                    break;
                }
            }
            
            if (canMoveZ) {
                controls.moveForward(velocity.z * delta);
            } else {
                velocity.z = 0;
            }

            controls.getObject().position.y += (velocity.y * delta);

            if (controls.getObject().position.y < /* @tweakable minimum player height */ 1.7) {
                velocity.y = 0;
                controls.getObject().position.y = /* @tweakable minimum player height */ 1.7;
            }
            
            // Fall death
            if (controls.getObject().position.y < /* @tweakable fall death threshold */ -10) {
                room.updatePresence({ isDead: true, health: 0 });
                room.send({ type: 'fall_death', victimId: room.clientId });
            }

            // Update presence
            const cameraPosition = controls.getObject().position;
            const cameraQuaternion = camera.quaternion;
            room.updatePresence({
                position: { x: cameraPosition.x, y: cameraPosition.y, z: cameraPosition.z },
                rotation: cameraQuaternion.toArray(),
            });
        }
        
        // Update projectiles
        updateProjectiles(delta);
    } else if (currentGameMode === 'hide-seek') {
        // Handle hide and seek movement
        if (controls.isLocked === true && myPresence && !myPresence.isDead && hideSeekState.gamePhase === 'playing') {
            raycaster.ray.origin.copy(controls.getObject().position);
            raycaster.ray.origin.y -= /* @tweakable raycast height offset */ 1.7;
            const intersections = raycaster.intersectObjects(objects, false);
            const onObject = intersections.length > 0;

            // Apply same realistic movement to hide and seek
            const damping = /* @tweakable movement damping */ 8.0 * delta;
            velocity.x -= velocity.x * damping;
            velocity.z -= velocity.z * damping;
            velocity.y -= /* @tweakable gravity strength */ 9.8 * 3.0 * delta;

            direction.z = Number(moveForward) - Number(moveBackward);
            direction.x = Number(moveRight) - Number(moveLeft);
            direction.normalize();
            
            // Check if player is moving
            isMoving = (moveForward || moveBackward || moveLeft || moveRight);

            handleHideSeekMovement(delta);

            if (onObject === true) {
                velocity.y = Math.max(0, velocity.y);
            }

            // Add wall collision detection for hide and seek mode too
            const currentPosition = controls.getObject().position.clone();
            const testPositionX = currentPosition.clone();
            const testPositionZ = currentPosition.clone();
            
            // Test horizontal movement with enhanced collision detection
            testPositionX.x += velocity.x * delta;
            let canMoveX = true;
            
            // Check multiple points around the player for X movement
            const playerRadius = 0.4;
            const checkPositions = [
                new THREE.Vector3(0, 0, 0),           // Center
                new THREE.Vector3(0, 0, playerRadius), // Front
                new THREE.Vector3(0, 0, -playerRadius), // Back
                new THREE.Vector3(0, playerRadius, 0),   // Up
                new THREE.Vector3(0, -0.5, 0)          // Down
            ];
            
            for (const offset of checkPositions) {
                const checkPos = testPositionX.clone().add(offset);
                const horizontalRaycaster = new THREE.Raycaster(checkPos, new THREE.Vector3(velocity.x > 0 ? 1 : -1, 0, 0), 0, 0.6);
                const horizontalHits = horizontalRaycaster.intersectObjects(objects, false);
                if (horizontalHits.length > 0) {
                    canMoveX = false;
                    break;
                }
            }
            
            if (canMoveX) {
                controls.moveRight(velocity.x * delta);
            } else {
                velocity.x = 0;
            }
            
            // Test forward/backward movement with enhanced collision detection  
            testPositionZ.z += velocity.z * delta;
            let canMoveZ = true;
            
            for (const offset of checkPositions) {
                const checkPos = testPositionZ.clone().add(offset);
                const forwardRaycaster = new THREE.Raycaster(checkPos, new THREE.Vector3(0, 0, velocity.z > 0 ? 1 : -1), 0, 0.6);
                const forwardHits = forwardRaycaster.intersectObjects(objects, false);
                if (forwardHits.length > 0) {
                    canMoveZ = false;
                    break;
                }
            }
            
            if (canMoveZ) {
                controls.moveForward(velocity.z * delta);
            } else {
                velocity.z = 0;
            }

            controls.getObject().position.y += (velocity.y * delta);

            if (controls.getObject().position.y < /* @tweakable minimum player height */ 1.7) {
                velocity.y = 0;
                controls.getObject().position.y = /* @tweakable minimum player height */ 1.7;
            }

            // Update presence
            const cameraPosition = controls.getObject().position;
            const cameraQuaternion = camera.quaternion;
            room.updatePresence({
                position: { x: cameraPosition.x, y: cameraPosition.y, z: cameraPosition.z },
                rotation: cameraQuaternion.toArray(),
            });
        }
        
        // Update hide and seek timer every second
        if (Math.floor(time / 1000) !== Math.floor(prevTime / 1000)) {
            updateHideSeekTimer();
        }
    }

    prevTime = time;
    renderer.render(scene, camera);
}

init();