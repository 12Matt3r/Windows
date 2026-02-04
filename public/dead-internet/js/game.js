import * as THREE from 'three';
import { setupPostprocessing } from './effects.js';
import { setupControls } from './controls.js';
import { createEnvironment } from './environment.js';
import { setupInteractions, addInteractiveObject } from './interactions.js';
import { setupTerminal, openTerminal, closeTerminal } from './terminal.js';
import { setupAudio, playSound, triggerGlitch, setMovementState, update as updateAudio } from './audio.js';
import { createGhostlyNPC, updateNPC } from './npc.js';
import { setupDialogueSystem } from './dialogue.js';
import { setupFragmentsSystem, createDataFragments } from './fragments.js';

export class DeadInternetGame {
    constructor() {
        this.initScene();
        this.initCamera();
        this.initRenderer();
        this.postprocessing = setupPostprocessing(this.scene, this.camera, this.renderer);
        this.environment = createEnvironment(this.scene);
        this.controls = setupControls(this.camera, this.renderer);
        this.interactions = setupInteractions(this.camera);
        this.audio = setupAudio(this.camera);
        
        // Setup UI systems
        this.dialogueSystem = setupDialogueSystem();
        this.terminal = setupTerminal(() => this.controls.unlock(), () => {
            this.controls.lock();
            triggerGlitch(0.2);
        });
        this.fragmentSystem = setupFragmentsSystem();
        
        // Add interactive elements
        this.createConsole();
        this.createGhostlyNPC();
        this.createDataFragments();
        
        this.movementState = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            jumping: false,
            crouching: false
        };
        this.moveSpeed = 0.15; 
        this.gravity = 0.01;
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.canJump = true;
        this.playerHeight = 2;
        
        this.glitchIntensity = 0;
        this.maxGlitchIntensity = 1;
        this.glitchDecayRate = 0.98;
        this.lastGlitchTime = 0;
        this.randomGlitchInterval = this.getRandomInterval();
        
        this.addEventListeners();
        this.animate();
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505);
        this.scene.fog = new THREE.FogExp2(0x080808, 0.025);
    }

    initCamera() {
        const fov = 75; 
        const aspect = window.innerWidth / window.innerHeight;
        const near = 0.1; 
        const far = 1000; 
        
        this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
        this.camera.position.set(0, 2, 10);
    }

    initRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        const container = document.getElementById('game-container');
        container.appendChild(this.renderer.domElement);
    }
    
    createConsole() {
        const loader = new THREE.TextureLoader();
        const consoleTexture = loader.load('../console_glow.png');
        const consoleScreenTexture = loader.load('../console_console.png');
        
        const consoleGeometry = new THREE.BoxGeometry(2, 1.2, 1);
        const consoleMaterial = new THREE.MeshStandardMaterial({
            color: 0x222244,
            emissive: 0x113366,
            emissiveIntensity: 0.5,
            metalness: 0.8,
            roughness: 0.2,
            map: consoleTexture
        });
        
        this.console = new THREE.Mesh(consoleGeometry, consoleMaterial);
        this.console.position.set(0, 0.6, -5);
        this.console.castShadow = true;
        this.console.receiveShadow = true;
        
        const screenGeometry = new THREE.PlaneGeometry(1.5, 0.9);
        const screenMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0x44aaff,
            emissiveIntensity: 0.8,
            map: consoleScreenTexture,
            transparent: true,
            metalness: 0.1,
            roughness: 0.3
        });
        
        const screen = new THREE.Mesh(screenGeometry, screenMaterial);
        screen.position.set(0, 0.1, 0.51);
        screen.rotation.x = -0.1;
        this.console.add(screen);
        
        this.scene.add(this.console);
        
        const baseGeometry = new THREE.CylinderGeometry(1.2, 1.5, 0.3, 16);
        const baseMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            metalness: 0.7,
            roughness: 0.3
        });
        
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.set(0, -0.6, 0);
        this.console.add(base);
        
        const consoleLight = new THREE.PointLight(0x33aaff, 1, 5);
        consoleLight.position.set(0, 0.5, 0);
        this.console.add(consoleLight);
        
        this.console.userData.originalEmissive = this.console.material.emissive.clone();
        this.console.userData.glowing = false;
        this.console.userData.pulseDirection = 1;
        this.console.userData.pulseIntensity = 0;
        this.console.userData.originalRotation = this.console.rotation.clone();
        
        this.console.userData.interact = () => {
            triggerGlitch(0.4);
            openTerminal();
        };
        
        addInteractiveObject(this.console);
    }

    createGhostlyNPC() {
        this.ghostlyNPC = createGhostlyNPC(this.scene, this.dialogueSystem);
        addInteractiveObject(this.ghostlyNPC);
    }
    
    createDataFragments() {
        const fragments = createDataFragments(this.scene, 20);
        fragments.forEach(fragment => {
            addInteractiveObject(fragment);
        });
    }

    getRandomInterval() {
        return 5000 + Math.random() * 10000;
    }

    addEventListeners() {
        window.addEventListener('resize', this.onWindowResize.bind(this), false);
        
        document.addEventListener('keydown', (event) => {
            if ((this.terminal.isOpen || this.dialogueSystem.isDialogueActive() || 
                 this.fragmentSystem.isFragmentUiActive()) && event.code !== 'Escape') return;
            
            switch (event.code) {
                case 'KeyW':
                    this.movementState.forward = true;
                    break;
                case 'KeyS':
                    this.movementState.backward = true;
                    break;
                case 'KeyA':
                    this.movementState.left = true;
                    break;
                case 'KeyD':
                    this.movementState.right = true;
                    break;
                case 'Escape':
                    if (this.fragmentSystem.isFragmentUiActive()) {
                        this.fragmentSystem.hideFragmentUI();
                    } else if (this.dialogueSystem.isDialogueActive()) {
                        this.dialogueSystem.closeDialogue();
                    } else if (this.terminal.isOpen) {
                        closeTerminal();
                    }
                    break;
            }
        });
        
        document.addEventListener('keyup', (event) => {
            if (this.terminal.isOpen || this.dialogueSystem.isDialogueActive() || 
                this.fragmentSystem.isFragmentUiActive()) return;
            
            switch (event.code) {
                case 'KeyW':
                    this.movementState.forward = false;
                    break;
                case 'KeyS':
                    this.movementState.backward = false;
                    break;
                case 'KeyA':
                    this.movementState.left = false;
                    break;
                case 'KeyD':
                    this.movementState.right = false;
                    break;
            }
        });
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.postprocessing.composer.setSize(window.innerWidth, window.innerHeight);
    }

    updateMovement() {
        if (this.terminal.isOpen || this.dialogueSystem.isDialogueActive() || 
            this.fragmentSystem.isFragmentUiActive()) return;
        
        const direction = new THREE.Vector3();
        this.camera.getWorldDirection(direction);
        
        const sideways = new THREE.Vector3(-direction.z, 0, direction.x).normalize();
        
        let isMovingThisFrame = false;
        
        if (this.movementState.forward) {
            this.camera.position.add(direction.clone().multiplyScalar(this.moveSpeed));
            isMovingThisFrame = true;
        }
        if (this.movementState.backward) {
            this.camera.position.add(direction.clone().multiplyScalar(-this.moveSpeed));
            isMovingThisFrame = true;
        }
        if (this.movementState.left) {
            this.camera.position.add(sideways.clone().multiplyScalar(-this.moveSpeed));
            isMovingThisFrame = true;
        }
        if (this.movementState.right) {
            this.camera.position.add(sideways.clone().multiplyScalar(this.moveSpeed));
            isMovingThisFrame = true;
        }
        
        setMovementState(isMovingThisFrame);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        this.render();
    }

    render() {
        const uiActive = this.terminal.isOpen || 
                         this.dialogueSystem.isDialogueActive() || 
                         this.fragmentSystem.isFragmentUiActive();
                         
        if (this.controls.isLocked && !uiActive) {
            this.updateMovement();
            this.interactions.checkInteractions(uiActive);
        }
        
        const time = performance.now();
        
        updateAudio(time);
        updateNPC(time);
        
        this.scene.traverse(object => {
            if (object.userData && object.userData.update) {
                object.userData.update(time);
            }
        });
        
        this.interactions.updateHoverEffects();
        this.postprocessing.updateGlitchEffects(time, this.lastGlitchTime, this.randomGlitchInterval);
        
        if (this.postprocessing.lastGlitchTime > this.lastGlitchTime) {
            this.lastGlitchTime = this.postprocessing.lastGlitchTime;
            this.randomGlitchInterval = this.getRandomInterval();
        }
        
        this.postprocessing.composer.render();
    }
}