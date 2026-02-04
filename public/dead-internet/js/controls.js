import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

export function setupControls(camera, renderer) {
    const controls = new PointerLockControls(camera, renderer.domElement);
    
    const instructions = document.createElement('div');
    instructions.style.position = 'absolute';
    instructions.style.top = '50%';
    instructions.style.width = '100%';
    instructions.style.textAlign = 'center';
    instructions.style.color = '#ffffff';
    instructions.style.fontSize = '18px';
    instructions.innerHTML = 'Click to explore<br>WASD = Move, Mouse = Look';
    document.getElementById('game-container').appendChild(instructions);
    
    renderer.domElement.addEventListener('click', () => {
        controls.lock();
    });
    
    controls.addEventListener('lock', () => {
        instructions.style.display = 'none';
    });
    
    controls.addEventListener('unlock', () => {
        instructions.style.display = 'block';
    });
    
    return controls;
}

