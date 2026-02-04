// Audio and visual effects for the horror experience

const staticIntensity = 0.7;

const staticDuration = 1200;

const glitchDuration = 600;

const distortionAmount = '7px';

const flashDuration = 80;

const flashCount = 4;

const colorShiftAmount = 35;

const jumpscareIntensity = 3;

function createStaticSound(audioContext) {
    const bufferSize = audioContext.sampleRate * 2;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1 * staticIntensity;
    }
    
    return buffer;
}

function playStatic(audioContext, staticBuffer, volume = 0.3) {
    if (!staticBuffer) return;
    
    const source = audioContext.createBufferSource();
    source.buffer = staticBuffer;
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = volume;
    
    source.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    source.start();
    
    setTimeout(() => {
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
        setTimeout(() => source.stop(), 500);
    }, staticDuration);
}

function triggerVisualGlitch() {
    const overlay = document.getElementById('glitch-overlay');
    if (!overlay) return;
    
    overlay.style.opacity = '0.3';
    
    const body = document.body;
    const originalFilter = body.style.filter;
    
    body.style.filter = `saturate(2) hue-rotate(${Math.random() * colorShiftAmount - colorShiftAmount/2}deg) blur(${Math.random() * parseFloat(distortionAmount)}px)`;
    
    setTimeout(() => {
        overlay.style.opacity = '0';
        body.style.filter = originalFilter;
    }, glitchDuration);
}

function triggerJumpscare(audioContext, staticSound) {
    // Visual effect
    const body = document.body;
    const overlay = document.getElementById('glitch-overlay');
    if (!overlay) return;
    
    let flashes = 0;
    
    const flashInterval = setInterval(() => {
        if (flashes % 2 === 0) {
            overlay.style.opacity = '0.8';
            body.style.filter = `invert(${jumpscareIntensity}) contrast(2) saturate(2)`;
        } else {
            overlay.style.opacity = '0.4';
            body.style.filter = 'invert(0) contrast(1.5) saturate(1.5) hue-rotate(30deg)';
        }
        
        flashes++;
        if (flashes >= flashCount * 2) {
            clearInterval(flashInterval);
            overlay.style.opacity = '0';
            body.style.filter = '';
        }
    }, flashDuration);
    
    // Audio effect
    playStatic(audioContext, staticSound, 0.7);
}

// Add new subtle effects
function triggerSubtleGlitch() {
    const overlay = document.getElementById('glitch-overlay');
    if (!overlay) return;
    
        const subtleOpacity = 0.15;
    
    overlay.style.opacity = subtleOpacity.toString();
    
    const body = document.body;
    const originalFilter = body.style.filter;
    
        const subtleHueRotation = 10;
    
    body.style.filter = `saturate(1.2) contrast(1.1) hue-rotate(${Math.random() * subtleHueRotation - subtleHueRotation/2}deg)`;
    
        const subtleDuration = 300;
    
    setTimeout(() => {
        overlay.style.opacity = '0';
        body.style.filter = originalFilter;
    }, subtleDuration);
}

// NEW: Enhanced atmospheric effects
function createAtmosphericDistortion() {
        const distortionIntensity = 1.5;
    
    document.body.style.filter = `blur(${distortionIntensity}px) contrast(1.3) brightness(0.9)`;
    
        const atmosphericDuration = 4000;
    
    setTimeout(() => {
        document.body.style.filter = '';
    }, atmosphericDuration);
}

function triggerPeripheralMovement() {
    const movement = document.createElement('div');
    movement.style.cssText = `
        position: fixed;
        width: 20px;
        height: 20px;
        background: rgba(0, 0, 0, 0.6);
        border-radius: 50%;
        z-index: 9999;
        pointer-events: none;
        opacity: 0.3;
    `;
    
    // Random edge position
    const edge = Math.floor(Math.random() * 4);
    switch(edge) {
        case 0: // top
            movement.style.top = '0px';
            movement.style.left = Math.random() * window.innerWidth + 'px';
            break;
        case 1: // right
            movement.style.right = '0px';
            movement.style.top = Math.random() * window.innerHeight + 'px';
            break;
        case 2: // bottom
            movement.style.bottom = '0px';
            movement.style.left = Math.random() * window.innerWidth + 'px';
            break;
        case 3: // left
            movement.style.left = '0px';
            movement.style.top = Math.random() * window.innerHeight + 'px';
            break;
    }
    
    document.body.appendChild(movement);
    
    // Quick movement and fade
        const movementSpeed = 800;
    
    setTimeout(() => {
        movement.style.transition = `all ${movementSpeed}ms ease-out`;
        movement.style.transform = 'scale(0)';
        movement.style.opacity = '0';
    }, 100);
    
    setTimeout(() => {
        if (movement.parentNode) {
            movement.parentNode.removeChild(movement);
        }
    }, movementSpeed + 200);
}

// NEW: Enhanced eerie whisper effect
function createEerieWhisper(text) {
        const whisperPitch = 0.3;
    
        const whisperRate = 0.7;
    
        const whisperVolume = 0.2;
    
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.volume = whisperVolume;
        utterance.rate = whisperRate;
        utterance.pitch = whisperPitch;
        
        window.speechSynthesis.speak(utterance);
    }
}

// NEW: Enhanced screen shake effect
function triggerScreenShake() {
        const shakeIntensity = 8;
    
        const shakeDuration = 500;
    
        const shakeFrequency = 50;
    
    const startTime = Date.now();
    
    const shakeInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        if (elapsed >= shakeDuration) {
            clearInterval(shakeInterval);
            document.body.style.transform = '';
            return;
        }
        
        const intensity = shakeIntensity * (1 - elapsed / shakeDuration);
        const x = (Math.random() - 0.5) * intensity;
        const y = (Math.random() - 0.5) * intensity;
        
        document.body.style.transform = `translate(${x}px, ${y}px)`;
    }, shakeFrequency);
}

// NEW: Enhanced red filter effect
function triggerBloodEffect() {
        const bloodIntensity = 0.4;
    
        const bloodDuration = 2000;
    
    document.body.style.filter = `sepia(1) hue-rotate(320deg) saturate(${2 + bloodIntensity}) brightness(${0.8 - bloodIntensity * 0.3})`;
    
    setTimeout(() => {
        document.body.style.filter = '';
    }, bloodDuration);
}

// NEW: Enhanced particle effects system
function createParticleEffect(type, x, y, count = 10) {
        const particleDuration = 3000;
    
        const particleMinSize = 2;
    const particleMaxSize = 8;
    
        const particleMinOpacity = 0.1;
    const particleMaxOpacity = 0.8;
    
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            width: ${particleMinSize + Math.random() * (particleMaxSize - particleMinSize)}px;
            height: ${particleMinSize + Math.random() * (particleMaxSize - particleMinSize)}px;
            left: ${x}px;
            top: ${y}px;
            pointer-events: none;
            z-index: 9998;
            border-radius: 50%;
            opacity: ${particleMinOpacity + Math.random() * (particleMaxOpacity - particleMinOpacity)};
        `;
        
        // Different particle types
        switch(type) {
            case 'fear':
                particle.style.background = 'radial-gradient(circle, #ff0000, #8b0000)';
                particle.style.boxShadow = '0 0 10px rgba(255, 0, 0, 0.5)';
                break;
            case 'sanity':
                particle.style.background = 'radial-gradient(circle, #4a90e2, #1e3a5f)';
                particle.style.boxShadow = '0 0 8px rgba(74, 144, 226, 0.4)';
                break;
            case 'challenge':
                particle.style.background = 'radial-gradient(circle, #faa61a, #8b6914)';
                particle.style.boxShadow = '0 0 12px rgba(250, 166, 26, 0.6)';
                break;
            case 'horror':
                particle.style.background = 'radial-gradient(circle, #000000, #333333)';
                particle.style.boxShadow = '0 0 15px rgba(0, 0, 0, 0.8)';
                break;
        }
        
        document.body.appendChild(particle);
        
        // Animate particle
                const movementDistance = 50;
        
        const targetX = x + (Math.random() - 0.5) * movementDistance;
        const targetY = y + (Math.random() - 0.5) * movementDistance;
        
        setTimeout(() => {
            particle.style.transition = `all ${particleDuration}ms ease-out`;
            particle.style.left = `${targetX}px`;
            particle.style.top = `${targetY}px`;
            particle.style.opacity = '0';
            particle.style.transform = 'scale(0)';
        }, 50);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, particleDuration + 100);
    }
}

// NEW: Enhanced screen distortion effects
function createAdvancedDistortion(intensity = 1) {
        const waveCount = 5;
    
        const distortionDuration = 2000;
    
    const distortionOverlay = document.createElement('div');
    distortionOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 9997;
        background: repeating-linear-gradient(
            90deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, ${0.1 * intensity}) 2px,
            rgba(0, 0, 0, ${0.1 * intensity}) 4px
        );
        animation: distortionWave ${distortionDuration}ms ease-in-out;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes distortionWave {
            0% { transform: translateX(0px) skew(0deg); }
            25% { transform: translateX(${5 * intensity}px) skew(${2 * intensity}deg); }
            50% { transform: translateX(-${3 * intensity}px) skew(-${1 * intensity}deg); }
            75% { transform: translateX(${2 * intensity}px) skew(${1.5 * intensity}deg); }
            100% { transform: translateX(0px) skew(0deg); }
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(distortionOverlay);
    
    setTimeout(() => {
        if (distortionOverlay.parentNode) distortionOverlay.parentNode.removeChild(distortionOverlay);
        if (style.parentNode) style.parentNode.removeChild(style);
    }, distortionDuration);
}

// NEW: Enhanced atmospheric sound system
function createLayeredAmbientSound() {
        const layerCount = 3;
    
        const baseFrequency = 60;
    
        const ambientVolume = 0.08;
    
        const ambientDuration = 8000;
    
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        for (let i = 0; i < layerCount; i++) {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            const filterNode = audioContext.createBiquadFilter();
            
            oscillator.frequency.value = baseFrequency + (i * 15) + (Math.random() * 10);
            oscillator.type = 'sawtooth';
            
            filterNode.type = 'lowpass';
            filterNode.frequency.value = 200 + (i * 50);
            
            gainNode.gain.value = ambientVolume / layerCount;
            
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.start();
            
            // Gradual fade out
            setTimeout(() => {
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2);
                setTimeout(() => oscillator.stop(), 2000);
            }, ambientDuration - 2000);
        }
    } catch (error) {
        console.error('Error creating layered ambient sound:', error);
    }
}

// NEW: Enhanced atmospheric effects with dynamic responses
const atmosphericIntensityMultiplier = 1.5;

const polishTransitionDuration = 800;

const storyOverlayDuration = 8000;

const cursorFearThreshold = 40;

const enhancedGlitchLayers = 3;

const storyTriggerProbability = 0.3;

// Enhanced atmospheric breathing effect with fear scaling
function createEnhancedBreathingEffect() {
    const body = document.body;
    if (!body.classList.contains('breathing-effect')) {
        body.classList.add('breathing-effect');
    }
    
    // Scale breathing intensity with fear level
    const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
    const breathingIntensity = 1 + (fearLevel / 100) * 0.01;
    
    body.style.setProperty('--breathing-scale', breathingIntensity);
}

// Enhanced shadow overlay that responds to collective fear
function updateDynamicShadowOverlay() {
    const shadowOverlay = document.getElementById('shadow-overlay');
    if (!shadowOverlay) return;
    
    const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
    const sanityLevel = window.gameManager ? window.gameManager.sanityLevel : 100;
    
        const baseOpacity = 0.1;
    const fearMultiplier = 0.8;
    const sanityDivisor = 200;
    
    const opacity = baseOpacity + (fearLevel / 100) * fearMultiplier + ((100 - sanityLevel) / sanityDivisor);
    
    shadowOverlay.style.opacity = Math.min(opacity, 0.7).toString();
    
    // Dynamic shadow positioning based on cursor
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        
        shadowOverlay.style.background = `radial-gradient(circle at ${x}% ${y}%, transparent 30%, rgba(0,0,0,${opacity}) 60%)`;
    });
}

// Enhanced multi-layer glitch effect
function triggerEnhancedGlitch() {
    const multiGlitch = document.getElementById('multi-glitch-overlay');
    if (!multiGlitch) return;
    
        const enhancedGlitchDuration = 1200;
    
    multiGlitch.style.opacity = '1';
    
    // Create multiple glitch layers
    for (let i = 0; i < enhancedGlitchLayers; i++) {
        setTimeout(() => {
            const intensity = Math.random() * 10;
            document.body.style.filter = `
                saturate(${2 + intensity/2}) 
                hue-rotate(${Math.random() * 60 - 30}deg) 
                blur(${Math.random() * 3}px) 
                contrast(${1.5 + intensity/10})
            `;
            
            setTimeout(() => {
                document.body.style.filter = '';
            }, 150);
        }, i * 200);
    }
    
    setTimeout(() => {
        multiGlitch.style.opacity = '0';
    }, enhancedGlitchDuration);
}

// Enhanced environmental storytelling system
function triggerEnvironmentalStory(type = 'random') {
    const storyOverlay = document.getElementById('story-overlay');
    if (!storyOverlay) return;
    
        const storyElements = {
        fear_rising: [
            "Your heart rate increases as the darkness closes in...",
            "The temperature in the room seems to drop...",
            "You feel eyes watching you from the shadows...",
            "A chill runs down your spine..."
        ],
        sanity_declining: [
            "Reality feels less stable than before...",
            "The boundaries between real and unreal blur...",
            "Your thoughts become increasingly scattered...",
            "The world seems to shift when you're not looking..."
        ],
        multiplayer_tension: [
            "The presence of others doesn't make you feel safer...",
            "Shared fear amplifies the terror...",
            "You wonder if your companions are real...",
            "The group dynamic shifts something sinister..."
        ],
        random: [
            "Something moves in your peripheral vision...",
            "The silence is deafening...",
            "You hear whispers that aren't there...",
            "The screen flickers with malevolent intent..."
        ]
    };
    
    const stories = storyElements[type] || storyElements.random;
    const selectedStory = stories[Math.floor(Math.random() * stories.length)];
    
    storyOverlay.textContent = selectedStory;
    storyOverlay.classList.add('visible');
    
    setTimeout(() => {
        storyOverlay.classList.remove('visible');
    }, storyOverlayDuration);
}

// Enhanced progress indicators
function updateProgressIndicators() {
    let progressContainer = document.getElementById('progress-indicators');
    if (!progressContainer) return;
    
    const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
    const sanityLevel = window.gameManager ? window.gameManager.sanityLevel : 100;
    const storyChapter = window.gameManager ? window.gameManager.currentStoryChapter : 0;
    
    progressContainer.innerHTML = '';
    
    // Fear indicator
    if (fearLevel > 20) {
        const fearIndicator = document.createElement('div');
        fearIndicator.className = 'progress-indicator visible';
        fearIndicator.innerHTML = `
            <div class="progress-icon fear"></div>
            <span>Terror Level: ${Math.round(fearLevel)}%</span>
        `;
        progressContainer.appendChild(fearIndicator);
    }
    
    // Sanity indicator
    if (sanityLevel < 80) {
        const sanityIndicator = document.createElement('div');
        sanityIndicator.className = 'progress-indicator visible';
        sanityIndicator.innerHTML = `
            <div class="progress-icon sanity"></div>
            <span>Sanity: ${Math.round(sanityLevel)}%</span>
        `;
        progressContainer.appendChild(sanityIndicator);
    }
    
    // Story progress indicator
    if (storyChapter > 0) {
        const storyIndicator = document.createElement('div');
        storyIndicator.className = 'progress-indicator visible';
        storyIndicator.innerHTML = `
            <div class="progress-icon story"></div>
            <span>Chapter ${storyChapter}/5</span>
        `;
        progressContainer.appendChild(storyIndicator);
    }
}

// Enhanced dynamic cursor system
function initializeDynamicCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;
    
        const cursorUpdateFrequency = 16;
    
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    // Smooth cursor following with fear-based tremor
    function updateCursor() {
        const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
        
        // Smooth interpolation
                const smoothing = 0.15;
        cursorX += (mouseX - cursorX) * smoothing;
        cursorY += (mouseY - cursorY) * smoothing;
        
        // Add tremor based on fear level
        if (fearLevel > cursorFearThreshold) {
                        const tremorIntensity = (fearLevel - cursorFearThreshold) / 60;
            const tremorX = (Math.random() - 0.5) * tremorIntensity * 4;
            const tremorY = (Math.random() - 0.5) * tremorIntensity * 4;
            
            cursor.style.left = (cursorX + tremorX) + 'px';
            cursor.style.top = (cursorY + tremorY) + 'px';
            cursor.classList.add('fear-mode');
        } else {
            cursor.style.left = cursorX + 'px';
            cursor.style.top = cursorY + 'px';
            cursor.classList.remove('fear-mode');
        }
        
        requestAnimationFrame(updateCursor);
    }
    
    updateCursor();
    
    // Enable horror cursor mode at high fear levels
    setInterval(() => {
        const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
        if (fearLevel > 60) {
            document.body.classList.add('horror-cursor');
        } else {
            document.body.classList.remove('horror-cursor');
        }
    }, 1000);
}

// Enhanced message animations
function animateMessageEntrance(messageElement) {
    if (messageElement) {
        messageElement.classList.add('message-entrance');
        
        // Add subtle hover effects based on fear level
        const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
        if (fearLevel > 50) {
            messageElement.addEventListener('mouseenter', () => {
                messageElement.classList.add('hallucination-text');
                setTimeout(() => {
                    messageElement.classList.remove('hallucination-text');
                }, 2000);
            });
        }
    }
}

// Enhanced ambient sound layering
function createDynamicAmbientLayer() {
    const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
    const sanityLevel = window.gameManager ? window.gameManager.sanityLevel : 100;
    
        const baseIntensity = 0.03;
    const fearMultiplier = 0.05;
    const sanityDivisor = 500;
    
    const intensity = baseIntensity + (fearLevel / 100) * fearMultiplier + ((100 - sanityLevel) / sanityDivisor);
    
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create multiple oscillators for complex ambient soundscape
                const oscillatorCount = 4;
        
                const baseFrequencies = [40, 60, 80, 120];
        
        for (let i = 0; i < oscillatorCount; i++) {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            const filterNode = audioContext.createBiquadFilter();
            
            oscillator.frequency.value = baseFrequencies[i] + (Math.random() * 20);
            oscillator.type = ['sine', 'triangle', 'sawtooth'][Math.floor(Math.random() * 3)];
            
            filterNode.type = 'lowpass';
            filterNode.frequency.value = 150 + (i * 30);
            
            gainNode.gain.value = intensity / oscillatorCount;
            
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.start();
            
                        const layerDuration = 15000 + Math.random() * 10000;
            
            setTimeout(() => {
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 3);
                setTimeout(() => oscillator.stop(), 3000);
            }, layerDuration);
        }
    } catch (error) {
        console.error('Error creating dynamic ambient layer:', error);
    }
}

// Enhanced initialization function
function initializeEnhancedAtmosphere() {
    createEnhancedBreathingEffect();
    initializeDynamicCursor();
    
    // Update systems periodically
    setInterval(() => {
        updateDynamicShadowOverlay();
        updateProgressIndicators();
    }, 1000);
    
    // Trigger environmental stories based on game state
    setInterval(() => {
        if (Math.random() < storyTriggerProbability) {
            const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
            const sanityLevel = window.gameManager ? window.gameManager.sanityLevel : 100;
            
            let storyType = 'random';
            if (fearLevel > 60) storyType = 'fear_rising';
            else if (sanityLevel < 40) storyType = 'sanity_declining';
            
            triggerEnvironmentalStory(storyType);
        }
    }, 30000);
    
    // Enhanced ambient sound system
    setInterval(() => {
        const fearLevel = window.gameManager ? window.gameManager.fearLevel : 0;
        if (fearLevel > 30 && Math.random() < 0.4) {
            createDynamicAmbientLayer();
        }
    }, 45000);
}

// Initialize enhanced atmosphere when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initializeEnhancedAtmosphere, 500);
});

// Make sure createParticleEffect is properly exported and defined
window.createParticleEffect = createParticleEffect;
window.createAdvancedDistortion = createAdvancedDistortion;
window.triggerScreenShake = triggerScreenShake;
window.triggerSubtleGlitch = triggerSubtleGlitch;
window.createLayeredAmbientSound = createLayeredAmbientSound;
window.animateMessageEntrance = animateMessageEntrance;

// Export functions - keeping only one set of exports to avoid shadowing
export { 
    createStaticSound, 
    playStatic, 
    triggerVisualGlitch, 
    triggerJumpscare, 
    triggerSubtleGlitch, 
    createAtmosphericDistortion, 
    triggerPeripheralMovement, 
    createEerieWhisper, 
    triggerScreenShake, 
    triggerBloodEffect, 
    createParticleEffect, 
    createAdvancedDistortion, 
    createLayeredAmbientSound, 
    triggerEnhancedGlitch, 
    triggerEnvironmentalStory, 
    updateProgressIndicators, 
    animateMessageEntrance, 
    createDynamicAmbientLayer 
};