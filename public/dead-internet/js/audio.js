import * as THREE from 'three';

let audioListener;
let sounds = {};
let ambientSound;
let footstepTimer = 0;
let isMoving = false;
let lastFootstepTime = 0;
const FOOTSTEP_INTERVAL = 500; // milliseconds between footsteps

export function setupAudio(camera) {
    audioListener = new THREE.AudioListener();
    camera.add(audioListener);
    
    // Core sound effects
    createSound('glitch', '../glitch_sound.mp3');
    createSound('terminalOpen', 'https://cdn.freesound.org/previews/221/221683_1015240-lq.mp3');
    createSound('terminalClose', 'https://cdn.freesound.org/previews/221/221683_1015240-lq.mp3');
    createSound('error', 'https://cdn.freesound.org/previews/404/404651_7111048-lq.mp3');
    createSound('scan', 'https://cdn.freesound.org/previews/131/131660_2398403-lq.mp3');
    createSound('data', '../data_pulse.mp3');
    
    // Navigation and interaction sounds
    createSound('footstep', '../footstep_sound.mp3', 0.15);
    createSound('hover', 'https://cdn.freesound.org/previews/142/142608_1840739-lq.mp3', 0.2);
    createSound('interact', 'https://cdn.freesound.org/previews/146/146733_43464-lq.mp3', 0.3);
    
    // Additional sounds
    createSound('dialogue', '../data_pulse.mp3', 0.4);
    createSound('fragment_collect', '../data_pulse.mp3', 0.6);

    // Main ambient background
    ambientSound = new THREE.Audio(audioListener);
    const audioLoader = new THREE.AudioLoader();
    
    audioLoader.load('../ambient_hum.mp3', (buffer) => {
        ambientSound.setBuffer(buffer);
        ambientSound.setLoop(true);
        ambientSound.setVolume(0.3);
        ambientSound.play();
    });
    
    // Secondary ambient layer (static/glitches)
    const staticSound = new THREE.Audio(audioListener);
    audioLoader.load('https://cdn.freesound.org/previews/243/243020_4055825-lq.mp3', (buffer) => {
        staticSound.setBuffer(buffer);
        staticSound.setLoop(true);
        staticSound.setVolume(0.1);
        setTimeout(() => staticSound.play(), 2000); // Slight delay for layering effect
    });
    
    return {
        sounds,
        ambientSound,
        audioListener,
        setMovementState,
        update
    };
}

function createSound(name, url, volume = 0.5) {
    const sound = new THREE.Audio(audioListener);
    const audioLoader = new THREE.AudioLoader();
    
    audioLoader.load(url, (buffer) => {
        sound.setBuffer(buffer);
        sound.setVolume(volume);
    });
    
    sounds[name] = sound;
}

export function playSound(name) {
    if (sounds[name] && !sounds[name].isPlaying) {
        // For footsteps, add slight pitch variation for more natural sound
        if (name === 'footstep') {
            sounds[name].setPlaybackRate(0.9 + Math.random() * 0.2);
        }
        sounds[name].play();
    }
}

export function triggerGlitch(intensity = 0.5) {
    playSound('glitch');
    return intensity;
}

export function playHoverSound() {
    playSound('hover');
}

export function playInteractSound() {
    playSound('interact');
}

export function setMovementState(moving) {
    isMoving = moving;
}

// Update function to handle time-based audio events
export function update(time) {
    // Play footstep sounds at intervals when moving
    if (isMoving && time - lastFootstepTime > FOOTSTEP_INTERVAL) {
        playSound('footstep');
        lastFootstepTime = time;
    }
    
    // Intensity zones - increase ambient volume in certain areas
    // This can be expanded with position-based audio zones
}