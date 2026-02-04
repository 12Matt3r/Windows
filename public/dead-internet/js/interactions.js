import * as THREE from 'three';
import { triggerGlitch } from './effects.js';
import { playHoverSound, playInteractSound } from './audio.js';

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2(0, 0);
const interactiveObjects = [];
let hoveredObject = null;
let isMouseDown = false;
let camera; 

export function setupInteractions(cameraInstance) {
    camera = cameraInstance;
    
    document.addEventListener('mousedown', () => {
        isMouseDown = true;
    });
    
    document.addEventListener('mouseup', () => {
        isMouseDown = false;
    });
    
    return {
        checkInteractions,
        updateHoverEffects,
        raycaster,
        mouse,
        interactiveObjects,
        hoveredObject
    };
}

export function addInteractiveObject(object) {
    interactiveObjects.push(object);
}

export function checkInteractions(terminalOpen) {
    if (terminalOpen) return;
    
    raycaster.setFromCamera(mouse, camera);
    
    const intersects = raycaster.intersectObjects(interactiveObjects);
    
    if (intersects.length > 0) {
        const intersectedObject = intersects[0].object;
        
        if (hoveredObject !== intersectedObject) {
            if (hoveredObject) {
                resetHoverEffects(hoveredObject);
            }
            
            hoveredObject = intersectedObject;
            applyHoverEffects(hoveredObject);
            triggerGlitch(0.2);
            playHoverSound();
        }
        
        if (isMouseDown && intersectedObject.userData.interact) {
            intersectedObject.userData.interact();
            playInteractSound();
            isMouseDown = false; 
        }
    } else {
        if (hoveredObject) {
            resetHoverEffects(hoveredObject);
            hoveredObject = null;
        }
    }
}

function applyHoverEffects(object) {
    object.userData.glowing = true;
}

function resetHoverEffects(object) {
    object.userData.glowing = false;
    object.material.emissive.copy(object.userData.originalEmissive);
    object.rotation.copy(object.userData.originalRotation);
}

export function updateHoverEffects() {
    interactiveObjects.forEach(object => {
        if (object.userData && object.userData.glowing) {
            object.userData.pulseIntensity += 0.05 * object.userData.pulseDirection;
            
            if (object.userData.pulseIntensity > 1) {
                object.userData.pulseIntensity = 1;
                object.userData.pulseDirection = -1;
            } else if (object.userData.pulseIntensity < 0) {
                object.userData.pulseIntensity = 0;
                object.userData.pulseDirection = 1;
            }
            
            const pulseColor = object.userData.originalEmissive.clone();
            pulseColor.multiplyScalar(1 + object.userData.pulseIntensity * 2);
            object.material.emissive.copy(pulseColor);
            
            const targetRotation = Math.atan2(
                camera.position.x - object.position.x,
                camera.position.z - object.position.z
            );
            
            object.rotation.y = object.userData.originalRotation.y + 
                (targetRotation - object.userData.originalRotation.y) * 0.1;
        }
    });
}