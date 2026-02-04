import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GlitchPass } from 'three/addons/postprocessing/GlitchPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RGBShiftShader } from 'three/addons/shaders/RGBShiftShader.js';
import { FilmPass } from 'three/addons/postprocessing/FilmPass.js';
import { triggerGlitch as audioTriggerGlitch } from './audio.js';

let glitchIntensity = 0;
const maxGlitchIntensity = 1;
const glitchDecayRate = 0.98;
let lastGlitchTime = 0;

export function setupPostprocessing(scene, camera, renderer) {
    const composer = new EffectComposer(renderer);
    
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    
    const rgbShiftPass = new ShaderPass(RGBShiftShader);
    rgbShiftPass.uniforms.amount.value = 0.0005;
    rgbShiftPass.enabled = true;
    composer.addPass(rgbShiftPass);
    
    const filmPass = new FilmPass(0.2, 0.2, 648, false);
    filmPass.enabled = true;
    composer.addPass(filmPass);
    
    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.2,   
        0.3,   
        0.9    
    );
    composer.addPass(bloomPass);
    
    const glitchPass = new GlitchPass();
    glitchPass.goWild = false; 
    glitchPass.enabled = true; 
    composer.addPass(glitchPass);
    
    return {
        composer,
        rgbShiftPass,
        filmPass,
        bloomPass,
        glitchPass,
        lastGlitchTime,
        updateGlitchEffects
    };
}

export function triggerGlitch(intensity = 0.5) {
    glitchIntensity = Math.min(maxGlitchIntensity, glitchIntensity + intensity);
    
    const overlay = document.getElementById('glitch-overlay');
    overlay.classList.add('screen-flicker');
    
    setTimeout(() => {
        overlay.classList.remove('screen-flicker');
    }, 300);
    
    audioTriggerGlitch();
    return glitchIntensity;
}

function updateGlitchEffects(time, lastGlitchTimeRef, randomGlitchInterval) {
    if (glitchIntensity > 0) {
        glitchIntensity *= glitchDecayRate;
        
        if (glitchIntensity < 0.01) {
            glitchIntensity = 0;
        }
    }
    
    this.glitchPass.enabled = glitchIntensity > 0.1;
    this.rgbShiftPass.uniforms.amount.value = 0.0005 + (glitchIntensity * 0.005);
    
    if (time - lastGlitchTimeRef > randomGlitchInterval) {
        triggerGlitch(0.1 + Math.random() * 0.2);
        this.lastGlitchTime = time;
    }
    
    return this.lastGlitchTime;
}

