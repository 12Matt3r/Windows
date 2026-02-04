import { config } from '../config.js';

export function setupScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(config.colorSchemes[config.worldStates[0]].sky);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
  
  setupLighting(scene);
  
  return { scene, camera };
}

function setupLighting(scene) {
  const ambientLight = new THREE.AmbientLight(0xcccccc);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(100, 100, 100);
  directionalLight.castShadow = true;
  
  setupShadowCamera(directionalLight);
  
  scene.add(directionalLight);
}

function setupShadowCamera(light) {
  light.shadow.camera.left = -100;
  light.shadow.camera.right = 100;
  light.shadow.camera.top = 100;
  light.shadow.camera.bottom = -100;
  light.shadow.camera.near = 0.5;
  light.shadow.camera.far = 1000;
  light.shadow.mapSize.width = 4096;
  light.shadow.mapSize.height = 4096;
}

export function createNameTag(username) {
  const nameTag = document.createElement('div');
  nameTag.className = 'player-name';
  nameTag.textContent = username;
  document.body.appendChild(nameTag);
  return nameTag;
}