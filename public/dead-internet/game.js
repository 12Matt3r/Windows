import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GlitchPass } from 'three/addons/postprocessing/GlitchPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RGBShiftShader } from 'three/addons/shaders/RGBShiftShader.js';
import { FilmPass } from 'three/addons/postprocessing/FilmPass.js';

class DeadInternetGame {
    constructor() {
        this.initScene();
        this.initCamera();
        this.initRenderer();
        this.setupPostprocessing(); 
        this.setupEnvironment();
        this.setupControls(); 
        this.setupInteractions(); 
        this.setupTerminal();
        this.createConsole();
        this.addSoundEffects();
        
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
    
    setupPostprocessing() {
        this.composer = new EffectComposer(this.renderer);
        
        const renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);
        
        this.rgbShiftPass = new ShaderPass(RGBShiftShader);
        this.rgbShiftPass.uniforms.amount.value = 0.0005;
        this.rgbShiftPass.enabled = true;
        this.composer.addPass(this.rgbShiftPass);
        
        this.filmPass = new FilmPass(0.2, 0.2, 648, false);
        this.filmPass.enabled = true;
        this.composer.addPass(this.filmPass);
        
        const bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            0.2,   
            0.3,   
            0.9    
        );
        this.composer.addPass(bloomPass);
        
        this.glitchPass = new GlitchPass();
        this.glitchPass.goWild = false; 
        this.glitchPass.enabled = true; 
        this.composer.addPass(this.glitchPass);
    }
    
    setupEnvironment() {
        // Create the basic ground
        this.createBasicGround();
        
        // Create more complex environment structures
        this.createMainHub();
        this.createDataCorridors();
        this.createFloatingPlatforms();
        this.createDecayedServers();
        this.createNonEuclideanStairs();
        
        // Add lights
        this.setupLighting();
        
        // Add fog (stronger than before)
        this.scene.fog = new THREE.FogExp2(0x050a10, 0.035);
        
        // Add hanging wires, data fragments, and other decorative elements
        this.addEnvironmentDetails();
        
        // Add the existing scattered objects
        this.addScatteredObjects();
    }
    
    createBasicGround() {
        const groundSize = 1000;
        const groundGeometry = new THREE.PlaneGeometry(groundSize, groundSize, 100, 100);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            roughness: 0.9,
            metalness: 0.2,
            wireframe: false
        });
        
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2; 
        ground.position.y = -0.5; 
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        const gridHelper = new THREE.GridHelper(groundSize, 100, 0x222222, 0x111111);
        gridHelper.position.y = -0.49; 
        this.scene.add(gridHelper);
    }
    
    setupLighting() {
        // Ambient light - slightly more blue now
        const ambientLight = new THREE.AmbientLight(0x0a1a2a, 0.2);
        this.scene.add(ambientLight);
        
        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0x2a3a4a, 0.5);
        directionalLight.position.set(20, 5, 20);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 1024;
        directionalLight.shadow.mapSize.height = 1024;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.bias = -0.0005;
        this.scene.add(directionalLight);
        
        // Add multiple point lights with various colors for atmospheric effect
        const colors = [0x3366ff, 0x33ccff, 0xff3366, 0xffff00];
        const positions = [
            new THREE.Vector3(15, 5, -15),
            new THREE.Vector3(-20, 8, 10),
            new THREE.Vector3(0, 4, -30),
            new THREE.Vector3(-10, 6, -20)
        ];
        
        for (let i = 0; i < colors.length; i++) {
            const light = new THREE.PointLight(colors[i], 1, 20);
            light.position.copy(positions[i]);
            this.scene.add(light);
            
            // Add subtle animation to the lights
            light.userData.originalY = light.position.y;
            light.userData.animationPhase = Math.random() * Math.PI * 2;
            light.userData.animationSpeed = 0.5 + Math.random() * 0.5;
            light.userData.animationRange = 0.5 + Math.random() * 0.5;
            
            // Animate in render loop
            light.userData.update = (time) => {
                light.position.y = light.userData.originalY + 
                    Math.sin(time * 0.001 * light.userData.animationSpeed + 
                    light.userData.animationPhase) * light.userData.animationRange;
                
                // Slight intensity variation
                light.intensity = 0.8 + Math.sin(time * 0.002 * light.userData.animationSpeed) * 0.2;
            };
        }
    }
    
    createMainHub() {
        // Create a central hub area - a circular platform with multiple levels
        const hubRadius = 15;
        const hubMaterial = new THREE.MeshStandardMaterial({
            color: 0x111122,
            roughness: 0.7,
            metalness: 0.6
        });
        
        // Main platform
        const mainPlatform = new THREE.Mesh(
            new THREE.CylinderGeometry(hubRadius, hubRadius + 2, 1, 16),
            hubMaterial
        );
        mainPlatform.position.set(0, -0.4, -15);
        mainPlatform.receiveShadow = true;
        this.scene.add(mainPlatform);
        
        // Upper platform
        const upperPlatform = new THREE.Mesh(
            new THREE.CylinderGeometry(hubRadius - 5, hubRadius - 5, 1, 16),
            hubMaterial
        );
        upperPlatform.position.set(0, 1.5, -15);
        upperPlatform.receiveShadow = true;
        this.scene.add(upperPlatform);
        
        // Connect with sloped walkways
        for (let i = 0; i < 3; i++) {
            const angle = (i * Math.PI * 2) / 3;
            const walkway = this.createWalkway(
                new THREE.Vector3(Math.cos(angle) * (hubRadius - 3), -0.4, -15 + Math.sin(angle) * (hubRadius - 3)),
                new THREE.Vector3(Math.cos(angle) * (hubRadius - 6), 1.5, -15 + Math.sin(angle) * (hubRadius - 6)),
                2, 0.2, hubMaterial
            );
            this.scene.add(walkway);
        }
        
        // Add central pillar with glowing elements
        const pillarGeometry = new THREE.CylinderGeometry(1, 1, 6, 8);
        const pillarMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            roughness: 0.4,
            metalness: 0.8,
            emissive: 0x112244,
            emissiveIntensity: 0.2
        });
        
        const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        pillar.position.set(0, 3, -15);
        pillar.castShadow = true;
        this.scene.add(pillar);
        
        // Add glowing rings around the pillar
        for (let i = 0; i < 5; i++) {
            const ringGeometry = new THREE.TorusGeometry(1.5, 0.1, 8, 32);
            const ringMaterial = new THREE.MeshStandardMaterial({
                color: 0x3366ff,
                emissive: 0x3366ff,
                emissiveIntensity: 0.8,
                roughness: 0.3,
                metalness: 0.7
            });
            
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.position.set(0, 1 + i, -15);
            
            // Animation data for rotation
            ring.userData.rotationSpeed = 0.01 * (i % 2 === 0 ? 1 : -1);
            ring.userData.update = (time) => {
                ring.rotation.y += ring.userData.rotationSpeed;
                
                // Vertical pulsing motion
                ring.position.y = 1 + i + Math.sin(time * 0.001 + i) * 0.1;
                
                // Intensity fluctuation
                ring.material.emissiveIntensity = 0.7 + Math.sin(time * 0.002 + i * 0.5) * 0.3;
            };
            
            this.scene.add(ring);
        }
    }
    
    createWalkway(startPoint, endPoint, width, thickness, material) {
        // Calculate the walkway geometry based on start and end points
        const direction = new THREE.Vector3().subVectors(endPoint, startPoint).normalize();
        const length = direction.length();
        
        const walkwayGeometry = new THREE.BoxGeometry(width, thickness, length);
        const walkway = new THREE.Mesh(walkwayGeometry, material);
        
        // Position at the midpoint between start and end
        walkway.position.copy(startPoint).add(endPoint).multiplyScalar(0.5);
        
        // Orient to point from start to end
        direction.normalize();
        const axis = new THREE.Vector3(0, 0, 1);
        const quaternion = new THREE.Quaternion().setFromUnitVectors(axis, direction);
        walkway.rotation.setFromQuaternion(quaternion);
        
        // Apply y-rotation to make the walkway flat in the y direction
        walkway.rotateOnAxis(new THREE.Vector3(1, 0, 0), Math.atan2(direction.y, Math.sqrt(direction.x * direction.x + direction.z * direction.z)));
        
        walkway.castShadow = true;
        walkway.receiveShadow = true;
        
        return walkway;
    }
    
    createDataCorridors() {
        // Create several corridor segments extending from the main hub
        const corridorCount = 4;
        const corridorLength = 15;
        const corridorWidth = 4;
        
        const corridorMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a2a,
            roughness: 0.8,
            metalness: 0.4
        });
        
        for (let i = 0; i < corridorCount; i++) {
            const angle = (i * Math.PI * 2) / corridorCount;
            const startDistance = 15; // Distance from center to start the corridor
            
            const startPoint = new THREE.Vector3(
                Math.cos(angle) * startDistance,
                -0.4, // Slightly below ground level
                -15 + Math.sin(angle) * startDistance
            );
            
            const endPoint = new THREE.Vector3(
                Math.cos(angle) * (startDistance + corridorLength),
                -0.4 + (Math.random() - 0.5) * 2, // Add some uneven height
                -15 + Math.sin(angle) * (startDistance + corridorLength)
            );
            
            const corridor = this.createWalkway(startPoint, endPoint, corridorWidth, 0.2, corridorMaterial);
            this.scene.add(corridor);
            
            // Add walls to corridors (partially broken/corrupted)
            this.addCorridorWalls(startPoint, endPoint, corridorWidth, 2.5);
            
            // Add a room at the end of each corridor
            this.createRoom(endPoint, i);
            
            // Add some data fragments along the corridor
            this.addDataFragmentsToPath(startPoint, endPoint, Math.floor(3 + Math.random() * 3));
        }
    }
    
    addCorridorWalls(startPoint, endPoint, width, height) {
        const direction = new THREE.Vector3().subVectors(endPoint, startPoint).normalize();
        const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x).normalize();
        
        const distance = startPoint.distanceTo(endPoint);
        const segments = Math.ceil(distance / 3); // Wall segments every 3 units
        
        const wallMaterials = [
            new THREE.MeshStandardMaterial({
                color: 0x222233,
                roughness: 0.7,
                metalness: 0.3,
                transparent: true,
                opacity: 0.9
            }),
            new THREE.MeshStandardMaterial({
                color: 0x333344,
                roughness: 0.6,
                metalness: 0.4,
                transparent: true,
                opacity: 0.8
            })
        ];
        
        // Create wall segments
        for (let i = 0; i < segments; i++) {
            // Skip some segments to create "broken walls" effect
            if (Math.random() < 0.3) continue;
            
            const t = i / segments;
            const point = new THREE.Vector3().lerpVectors(startPoint, endPoint, t);
            
            // Vary height and width slightly for deteriorated look
            const segmentHeight = height * (0.7 + Math.random() * 0.6);
            const segmentWidth = 0.3 + Math.random() * 0.2;
            
            // Left wall
            if (Math.random() < 0.8) { // 20% chance of missing wall segment
                const leftWallPos = new THREE.Vector3().copy(point).add(
                    perpendicular.clone().multiplyScalar(width / 2)
                );
                leftWallPos.y += segmentHeight / 2;
                
                const wallGeometry = new THREE.BoxGeometry(segmentWidth, segmentHeight, 3);
                const wall = new THREE.Mesh(
                    wallGeometry,
                    wallMaterials[Math.floor(Math.random() * wallMaterials.length)]
                );
                
                wall.position.copy(leftWallPos);
                wall.lookAt(leftWallPos.clone().add(direction));
                wall.rotateY(Math.PI / 2);
                
                // Add some glitching effect to certain walls
                if (Math.random() < 0.3) {
                    wall.userData.glitches = true;
                    wall.userData.originalOpacity = wall.material.opacity;
                    wall.userData.glitchPhase = Math.random() * Math.PI * 2;
                    wall.userData.update = (time) => {
                        if (Math.sin(time * 0.001 + wall.userData.glitchPhase) > 0.95) {
                            wall.material.opacity = Math.random() * 0.5;
                            wall.material.emissive.setRGB(0.1, 0.2, 0.4);
                            wall.material.emissiveIntensity = Math.random() * 0.5;
                        } else {
                            wall.material.opacity = wall.userData.originalOpacity;
                            wall.material.emissiveIntensity = 0;
                        }
                    };
                }
                
                wall.castShadow = true;
                this.scene.add(wall);
            }
            
            // Right wall
            if (Math.random() < 0.8) {
                const rightWallPos = new THREE.Vector3().copy(point).add(
                    perpendicular.clone().multiplyScalar(-width / 2)
                );
                rightWallPos.y += segmentHeight / 2;
                
                const wallGeometry = new THREE.BoxGeometry(segmentWidth, segmentHeight, 3);
                const wall = new THREE.Mesh(
                    wallGeometry,
                    wallMaterials[Math.floor(Math.random() * wallMaterials.length)]
                );
                
                wall.position.copy(rightWallPos);
                wall.lookAt(rightWallPos.clone().add(direction));
                wall.rotateY(Math.PI / 2);
                
                // Add some glitching effect to certain walls
                if (Math.random() < 0.3) {
                    wall.userData.glitches = true;
                    wall.userData.originalOpacity = wall.material.opacity;
                    wall.userData.glitchPhase = Math.random() * Math.PI * 2;
                    wall.userData.update = (time) => {
                        if (Math.sin(time * 0.001 + wall.userData.glitchPhase) > 0.95) {
                            wall.material.opacity = Math.random() * 0.5;
                            wall.material.emissive.setRGB(0.1, 0.2, 0.4);
                            wall.material.emissiveIntensity = Math.random() * 0.5;
                        } else {
                            wall.material.opacity = wall.userData.originalOpacity;
                            wall.material.emissiveIntensity = 0;
                        }
                    };
                }
                
                wall.castShadow = true;
                this.scene.add(wall);
            }
        }
    }
    
    createRoom(position, index) {
        // Create a room of random type
        const roomTypes = [
            this.createServerRoom.bind(this),
            this.createGlitchRoom.bind(this),
            this.createFragmentedRoom.bind(this),
            this.createArchiveRoom.bind(this)
        ];
        
        roomTypes[index % roomTypes.length](position);
    }
    
    createServerRoom(position) {
        // Create a rectangular room with server racks
        const roomWidth = 10;
        const roomLength = 12;
        const roomHeight = 4;
        
        // Floor
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a2a,
            roughness: 0.8,
            metalness: 0.4
        });
        
        const floor = new THREE.Mesh(
            new THREE.BoxGeometry(roomWidth, 0.2, roomLength),
            floorMaterial
        );
        floor.position.set(position.x, position.y, position.z);
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Create server racks arranged in rows
        const rackCount = 8;
        const rackGeometry = new THREE.BoxGeometry(1, 2.5, 0.8);
        
        for (let i = 0; i < rackCount; i++) {
            const row = Math.floor(i / 2);
            const col = i % 2;
            
            const rackMaterial = new THREE.MeshStandardMaterial({
                color: 0x333344,
                roughness: 0.6,
                metalness: 0.7
            });
            
            const rack = new THREE.Mesh(rackGeometry, rackMaterial);
            rack.position.set(
                position.x - 3 + col * 6,
                position.y + 1.25,
                position.z - 4 + row * 2.5
            );
            rack.castShadow = true;
            rack.receiveShadow = true;
            this.scene.add(rack);
            
            // Add some lights to the racks
            if (Math.random() < 0.7) {
                const lightColor = Math.random() < 0.5 ? 0x44ff44 : 0xff4444;
                const lightGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.1);
                const lightMaterial = new THREE.MeshBasicMaterial({
                    color: lightColor,
                    emissive: lightColor
                });
                
                const rackLight = new THREE.Mesh(lightGeometry, lightMaterial);
                
                // Random position on the front of the rack
                rackLight.position.set(
                    0,
                    Math.random() * 2 - 1,
                    0.41
                );
                
                rack.add(rackLight);
                
                // Add point light
                const pointLight = new THREE.PointLight(lightColor, 0.5, 1);
                pointLight.position.copy(rackLight.position);
                rack.add(pointLight);
                
                // Add blinking effect
                if (Math.random() < 0.4) {
                    rackLight.userData.blinkRate = 0.2 + Math.random() * 2;
                    rackLight.userData.blinkPhase = Math.random() * Math.PI * 2;
                    rackLight.userData.update = (time) => {
                        const blinkState = Math.sin(time * 0.001 * rackLight.userData.blinkRate + 
                            rackLight.userData.blinkPhase) > 0;
                        rackLight.visible = blinkState;
                        pointLight.visible = blinkState;
                    };
                }
            }
            
            // Add some cables connecting the racks
            if (row > 0 && col === 0) {
                this.createCable(
                    new THREE.Vector3(
                        position.x - 3,
                        position.y + 1,
                        position.z - 4 + (row - 1) * 2.5
                    ),
                    new THREE.Vector3(
                        position.x - 3,
                        position.y + 1,
                        position.z - 4 + row * 2.5
                    ),
                    0x3366ff
                );
            }
        }
    }
    
    createGlitchRoom(position) {
        // Create a room with glitching geometry and floating objects
        const roomRadius = 7;
        const roomHeight = 5;
        
        // Irregular floor shape
        const floorShape = new THREE.Shape();
        const segments = 12;
        
        for (let i = 0; i < segments; i++) {
            const angle = (i * Math.PI * 2) / segments;
            const radius = roomRadius * (0.8 + Math.random() * 0.4);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) {
                floorShape.moveTo(x, y);
            } else {
                floorShape.lineTo(x, y);
            }
        }
        
        floorShape.closePath();
        
        const floorGeometry = new THREE.ExtrudeGeometry(floorShape, {
            depth: 0.2,
            bevelEnabled: false
        });
        
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            emissive: 0x112244,
            emissiveIntensity: 0.2,
            roughness: 0.7,
            metalness: 0.5
        });
        
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.position.set(position.x, position.y, position.z);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Add central glitching object
        const coreGeometry = new THREE.IcosahedronGeometry(2, 1);
        const coreMaterial = new THREE.MeshStandardMaterial({
            color: 0x3366ff,
            emissive: 0x3366ff,
            emissiveIntensity: 0.5,
            roughness: 0.3,
            metalness: 0.8,
            wireframe: true
        });
        
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        core.position.set(position.x, position.y + 2.5, position.z);
        core.castShadow = true;
        this.scene.add(core);
        
        // Add glitch animation
        core.userData.update = (time) => {
            core.rotation.x = time * 0.0005;
            core.rotation.y = time * 0.0003;
            
            // Distort geometry
            const vertices = core.geometry.attributes.position.array;
            for (let i = 0; i < vertices.length; i += 3) {
                const x = vertices[i];
                const y = vertices[i + 1];
                const z = vertices[i + 2];
                
                // Apply noise-based distortion
                vertices[i] = x + Math.sin(time * 0.001 + x * 0.1) * 0.2;
                vertices[i + 1] = y + Math.cos(time * 0.002 + y * 0.1) * 0.2;
                vertices[i + 2] = z + Math.sin(time * 0.001 + z * 0.1) * 0.2;
            }
            
            core.geometry.attributes.position.needsUpdate = true;
            
            // Pulse the emission
            core.material.emissiveIntensity = 0.3 + Math.sin(time * 0.002) * 0.3;
        };
        
        // Add floating data fragments around the core
        const fragmentCount = 12;
        const fragmentGeometries = [
            new THREE.BoxGeometry(0.5, 0.5, 0.5),
            new THREE.OctahedronGeometry(0.4, 0),
            new THREE.TetrahedronGeometry(0.5, 0)
        ];
        
        for (let i = 0; i < fragmentCount; i++) {
            const fragmentGeometry = fragmentGeometries[Math.floor(Math.random() * fragmentGeometries.length)];
            const fragmentMaterial = new THREE.MeshStandardMaterial({
                color: 0x44aaff,
                emissive: 0x44aaff,
                emissiveIntensity: 0.7,
                roughness: 0.3,
                metalness: 0.8
            });
            
            const fragment = new THREE.Mesh(fragmentGeometry, fragmentMaterial);
            
            // Position around the core
            const angle = (i * Math.PI * 2) / fragmentCount;
            const radius = 3 + Math.random() * 2;
            
            fragment.position.set(
                position.x + Math.cos(angle) * radius,
                position.y + 2 + Math.random() * 2,
                position.z + Math.sin(angle) * radius
            );
            
            fragment.castShadow = true;
            this.scene.add(fragment);
            
            // Add floating animation
            fragment.userData.originalY = fragment.position.y;
            fragment.userData.rotationSpeed = {
                x: (Math.random() - 0.5) * 0.03,
                y: (Math.random() - 0.5) * 0.03,
                z: (Math.random() - 0.5) * 0.03
            };
            fragment.userData.update = (time) => {
                // Float up and down
                fragment.position.y = fragment.userData.originalY + 
                    Math.sin(time * 0.001 + i) * 0.5;
                
                // Rotate at different speeds
                fragment.rotation.x += fragment.userData.rotationSpeed.x;
                fragment.rotation.y += fragment.userData.rotationSpeed.y;
                fragment.rotation.z += fragment.userData.rotationSpeed.z;
                
                // Occasionally glitch
                if (Math.random() < 0.005) {
                    fragment.position.x += (Math.random() - 0.5) * 0.5;
                    fragment.position.z += (Math.random() - 0.5) * 0.5;
                    fragment.material.emissiveIntensity = 1;
                } else {
                    fragment.material.emissiveIntensity = 
                        0.5 + Math.sin(time * 0.002 + i * 0.5) * 0.3;
                }
            };
        }
    }
    
    createFragmentedRoom(position) {
        // Create a room with broken, fragmenting platforms
        const roomWidth = 12;
        const roomLength = 12;
        
        // Create broken floor pieces
        const pieceCount = 15;
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            roughness: 0.7,
            metalness: 0.4
        });
        
        for (let i = 0; i < pieceCount; i++) {
            // Create irregular floor piece
            const pieceWidth = 1 + Math.random() * 3;
            const pieceLength = 1 + Math.random() * 3;
            
            const pieceGeometry = new THREE.BoxGeometry(pieceWidth, 0.2, pieceLength);
            const piece = new THREE.Mesh(pieceGeometry, floorMaterial);
            
            // Position within room bounds
            piece.position.set(
                position.x + (Math.random() - 0.5) * roomWidth,
                position.y + (Math.random() * 0.5) - 0.2,
                position.z + (Math.random() - 0.5) * roomLength
            );
            
            // Random rotation for more chaos
            piece.rotation.y = Math.random() * Math.PI * 2;
            
            // Some pieces can be at different heights
            if (Math.random() < 0.3) {
                piece.position.y += 1 + Math.random() * 2;
            }
            
            piece.receiveShadow = true;
            piece.castShadow = true;
            this.scene.add(piece);
            
            // Add floating animation to some pieces
            if (Math.random() < 0.7) {
                piece.userData.originalY = piece.position.y;
                piece.userData.floatSpeed = 0.2 + Math.random() * 0.4;
                piece.userData.floatRange = 0.1 + Math.random() * 0.5;
                piece.userData.rotationDelta = {
                    x: (Math.random() - 0.5) * 0.005,
                    y: (Math.random() - 0.5) * 0.005,
                    z: (Math.random() - 0.5) * 0.005
                };
                
                piece.userData.update = (time) => {
                    piece.position.y = piece.userData.originalY + 
                        Math.sin(time * 0.001 * piece.userData.floatSpeed) * 
                        piece.userData.floatRange;
                    
                    piece.rotation.x += piece.userData.rotationDelta.x;
                    piece.rotation.y += piece.userData.rotationDelta.y;
                    piece.rotation.z += piece.userData.rotationDelta.z;
                };
            }
        }
        
        // Add broken pillars
        const pillarCount = 6;
        const pillarMaterial = new THREE.MeshStandardMaterial({
            color: 0x333344,
            roughness: 0.6,
            metalness: 0.5
        });
        
        for (let i = 0; i < pillarCount; i++) {
            // Full height or broken pillar
            const pillarHeight = 1 + Math.random() * 5;
            const pillarGeometry = new THREE.CylinderGeometry(0.3, 0.3, pillarHeight, 8);
            
            // Position the bottom of the pillar
            const pillarPosition = new THREE.Vector3(
                position.x + (Math.random() - 0.5) * (roomWidth - 2),
                position.y + pillarHeight / 2, // Position from the bottom
                position.z + (Math.random() - 0.5) * (roomLength - 2)
            );
            
            const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
            pillar.position.copy(pillarPosition);
            pillar.castShadow = true;
            this.scene.add(pillar);
            
            // Add some broken chunks near broken pillars
            if (pillarHeight < 4 && Math.random() < 0.7) {
                const chunkGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.5 + Math.random(), 8);
                const chunk = new THREE.Mesh(chunkGeometry, pillarMaterial);
                
                chunk.position.set(
                    pillar.position.x + (Math.random() - 0.5) * 1.5,
                    position.y + Math.random() * 0.5,
                    pillar.position.z + (Math.random() - 0.5) * 1.5
                );
                
                chunk.rotation.x = Math.random() * Math.PI / 2;
                chunk.rotation.z = Math.random() * Math.PI / 2;
                
                chunk.castShadow = true;
                this.scene.add(chunk);
            }
        }
    }
    
    createArchiveRoom(position) {
        // Create a room with holographic archives and data pillars
        const roomRadius = 8;
        const roomHeight = 6;
        
        // Circular platform
        const floorGeometry = new THREE.CylinderGeometry(roomRadius, roomRadius, 0.2, 32);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a2a,
            roughness: 0.7,
            metalness: 0.5,
            emissive: 0x112233,
            emissiveIntensity: 0.1
        });
        
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.position.set(position.x, position.y, position.z);
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Add data pillars around the edge
        const pillarCount = 12;
        
        for (let i = 0; i < pillarCount; i++) {
            const angle = (i * Math.PI * 2) / pillarCount;
            const radius = roomRadius - 1;
            
            // Create a data pillar
            this.createDataPillar(
                new THREE.Vector3(
                    position.x + Math.cos(angle) * radius,
                    position.y + 3, // Height of the pillar
                    position.z + Math.sin(angle) * radius
                ),
                6, // Height
                0.3 + Math.random() * 0.3 // Width variation
            );
        }
        
        // Create central holographic display
        const hologramGeometry = new THREE.SphereGeometry(3, 16, 16);
        const hologramMaterial = new THREE.MeshStandardMaterial({
            color: 0x4466aa,
            emissive: 0x4466aa,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.7,
            wireframe: Math.random() > 0.5
        });
        
        const hologram = new THREE.Mesh(hologramGeometry, hologramMaterial);
        hologram.position.set(position.x, position.y + 3, position.z);
        this.scene.add(hologram);
        
        // Add animation to hologram
        hologram.userData.update = (time) => {
            hologram.rotation.y = time * 0.0005;
            
            // Pulse effect
            hologram.material.opacity = 0.4 + Math.sin(time * 0.001) * 0.3;
            hologram.material.emissiveIntensity = 0.4 + Math.sin(time * 0.0015) * 0.3;
            
            // Scale pulse
            const scale = 0.9 + Math.sin(time * 0.0005) * 0.1;
            hologram.scale.set(scale, scale, scale);
        };
        
        // Add floating data fragments inside the hologram
        const fragmentCount = 20;
        
        for (let i = 0; i < fragmentCount; i++) {
            const fragmentSize = 0.1 + Math.random() * 0.2;
            
            let fragmentGeometry;
            const geometryType = Math.floor(Math.random() * 4);
            
            switch(geometryType) {
                case 0:
                    fragmentGeometry = new THREE.BoxGeometry(
                        fragmentSize, fragmentSize, fragmentSize);
                    break;
                case 1:
                    fragmentGeometry = new THREE.OctahedronGeometry(fragmentSize / 2, 0);
                    break;
                case 2:
                    fragmentGeometry = new THREE.TetrahedronGeometry(fragmentSize / 2, 0);
                    break;
                case 3:
                    fragmentGeometry = new THREE.CircleGeometry(fragmentSize / 2, 4);
                    break;
            }
            
            const fragmentMaterial = new THREE.MeshBasicMaterial({
                color: 0x44aaff,
                transparent: true,
                opacity: 0.7
            });
            
            const fragment = new THREE.Mesh(fragmentGeometry, fragmentMaterial);
            
            // Position within the hologram sphere
            const radius = Math.random() * 2.5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            fragment.position.set(
                radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.cos(phi),
                radius * Math.sin(phi) * Math.sin(theta)
            );
            
            hologram.add(fragment);
            
            // Add orbit animation
            fragment.userData.orbitSpeed = (Math.random() - 0.5) * 0.02;
            fragment.userData.orbitRadius = radius;
            fragment.userData.orbitPhi = phi;
            fragment.userData.orbitTheta = theta;
            
            fragment.userData.update = (time) => {
                fragment.userData.orbitTheta += fragment.userData.orbitSpeed;
                
                fragment.position.set(
                    fragment.userData.orbitRadius * Math.sin(fragment.userData.orbitPhi) * 
                        Math.cos(fragment.userData.orbitTheta),
                    fragment.userData.orbitRadius * Math.cos(fragment.userData.orbitPhi),
                    fragment.userData.orbitRadius * Math.sin(fragment.userData.orbitPhi) * 
                        Math.sin(fragment.userData.orbitTheta)
                );
                
                fragment.rotation.x += 0.01;
                fragment.rotation.y += 0.01;
            };
        }
    }
    
    createDataPillar(position, height, width) {
        // Create a data pillar with flowing light effects
        const pillarGeometry = new THREE.CylinderGeometry(width, width, height, 8);
        const pillarMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            roughness: 0.5,
            metalness: 0.8,
            transparent: true,
            opacity: 0.9
        });
        
        const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        pillar.position.copy(position);
        pillar.castShadow = true;
        this.scene.add(pillar);
        
        // Add flowing data effect with sprites
        const lightCount = Math.floor(5 + Math.random() * 10);
        
        for (let i = 0; i < lightCount; i++) {
            const lightMaterial = new THREE.SpriteMaterial({
                color: 0x33aaff,
                transparent: true,
                opacity: 0.7
            });
            
            const light = new THREE.Sprite(lightMaterial);
            light.scale.set(0.2, 0.2, 0.2);
            
            // Initial position
            const angle = Math.random() * Math.PI * 2;
            light.position.set(
                Math.cos(angle) * width * 0.9,
                -height / 2 + Math.random() * 0.5,
                Math.sin(angle) * width * 0.9
            );
            
            pillar.add(light);
            
            // Add flowing animation
            light.userData.speed = 0.5 + Math.random() * 1.5;
            light.userData.update = (time) => {
                // Flow up the pillar
                light.position.y += 0.01 * light.userData.speed;
                
                // Loop back to bottom when reaching top
                if (light.position.y > height / 2) {
                    light.position.y = -height / 2;
                    
                    // Randomize horizontal position
                    const newAngle = Math.random() * Math.PI * 2;
                    light.position.x = Math.cos(newAngle) * width * 0.9;
                    light.position.z = Math.sin(newAngle) * width * 0.9;
                }
                
                // Pulse opacity
                light.material.opacity = 0.5 + Math.sin(time * 0.005 + i) * 0.3;
            };
        }
        
        return pillar;
    }
    
    createFloatingPlatforms() {
        // Create a set of floating platforms at different heights and orientations
        const platformCount = 12;
        const platformMaterial = new THREE.MeshStandardMaterial({
            color: 0x333344,
            roughness: 0.7,
            metalness: 0.5
        });
        
        for (let i = 0; i < platformCount; i++) {
            // Create a platform with irregular shape
            const platformWidth = 3 + Math.random() * 5;
            const platformLength = 3 + Math.random() * 5;
            
            let platformGeometry;
            
            // Randomize platform shape
            if (Math.random() < 0.3) {
                // Circular platform
                platformGeometry = new THREE.CylinderGeometry(
                    platformWidth / 2, platformWidth / 2, 0.5, 8);
            } else {
                // Rectangular platform
                platformGeometry = new THREE.BoxGeometry(platformWidth, 0.5, platformLength);
            }
            
            const platform = new THREE.Mesh(platformGeometry, platformMaterial);
            
            // Position in a somewhat circular pattern around the center
            const angle = (i * Math.PI * 2) / platformCount;
            const radius = 20 + Math.random() * 30;
            
            platform.position.set(
                Math.cos(angle) * radius,
                5 + Math.random() * 15, // Height variation
                Math.sin(angle) * radius
            );
            
            // Random rotation
            platform.rotation.x = (Math.random() - 0.5) * 0.2;
            platform.rotation.y = Math.random() * Math.PI * 2;
            platform.rotation.z = (Math.random() - 0.5) * 0.2;
            
            platform.castShadow = true;
            platform.receiveShadow = true;
            this.scene.add(platform);
            
            // Add slight floating animation
            platform.userData.originalY = platform.position.y;
            platform.userData.floatSpeed = 0.2 + Math.random() * 0.3;
            platform.userData.floatRange = 0.2 + Math.random() * 0.5;
            
            platform.userData.update = (time) => {
                platform.position.y = platform.userData.originalY + 
                    Math.sin(time * 0.0005 * platform.userData.floatSpeed) * 
                    platform.userData.floatRange;
                
                // Subtle rotation
                platform.rotation.z = (Math.random() - 0.5) * 0.05 * 
                    Math.sin(time * 0.0003);
            };
            
            // Connect some platforms with walkways
            if (i > 0 && Math.random() < 0.3) {
                const prevPlatform = this.scene.children.find(
                    child => child.userData.isPlatform === true
                );
                
                if (prevPlatform) {
                    this.createFloatingWalkway(
                        platform.position,
                        prevPlatform.position
                    );
                }
            }
            
            platform.userData.isPlatform = true;
        }
    }
    
    createFloatingWalkway(startPos, endPos) {
        // Create a narrow walkway between platforms
        const length = startPos.distanceTo(endPos);
        const walkwayWidth = 1;
        
        const walkwayGeometry = new THREE.BoxGeometry(walkwayWidth, 0.2, length);
        const walkwayMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            roughness: 0.8,
            metalness: 0.4,
            transparent: true,
            opacity: 0.9
        });
        
        const walkway = new THREE.Mesh(walkwayGeometry, walkwayMaterial);
        
        // Position and orient
        walkway.position.copy(startPos).add(endPos).multiplyScalar(0.5);
        walkway.lookAt(endPos);
        walkway.rotateX(Math.PI / 2);
        
        // Randomize solidity - some walkways are ghostly
        if (Math.random() < 0.5) {
            walkway.material.opacity = 0.6;
            walkway.material.emissive.set(0x112233);
            walkway.material.emissiveIntensity = 0.3;
        }
        
        walkway.castShadow = true;
        this.scene.add(walkway);
        
        // Add pulsing effect
        walkway.userData.pulseSpeed = 0.5 + Math.random() * 0.5;
        walkway.userData.update = (time) => {
            if (walkway.material.opacity < 0.9) {
                walkway.material.opacity = 0.4 + 
                    Math.sin(time * 0.001 * walkway.userData.pulseSpeed) * 0.2;
            }
        };
    }
    
    createNonEuclideanStairs() {
        // Create impossible stairways that loop or connect in strange ways
        const stairSets = 4;
        
        for (let s = 0; s < stairSets; s++) {
            const angle = (s * Math.PI * 2) / stairSets;
            const radius = 40;
            
            const centerX = Math.cos(angle) * radius;
            const centerZ = Math.sin(angle) * radius;
            
            // Determine stair type
            if (s % 2 === 0) {
                this.createSpiralStairs(centerX, centerZ);
            } else {
                this.createFloatingStairs(centerX, centerZ);
            }
        }
    }
    
    createSpiralStairs(centerX, centerZ) {
        // Create a spiral staircase that appears to go up forever
        const steps = 24;
        const radius = 5;
        const stepHeight = 0.5;
        const stepWidth = 2;
        const stepDepth = 1;
        
        const stepMaterial = new THREE.MeshStandardMaterial({
            color: 0x333344,
            roughness: 0.7,
            metalness: 0.5
        });
        
        // Create a container group for all steps
        const stairGroup = new THREE.Group();
        stairGroup.position.set(centerX, 0, centerZ);
        this.scene.add(stairGroup);
        
        for (let i = 0; i < steps; i++) {
            const stepGeometry = new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth);
            const step = new THREE.Mesh(stepGeometry, stepMaterial);
            
            const angle = (i / steps) * Math.PI * 2;
            const height = i * stepHeight;
            
            step.position.set(
                Math.cos(angle) * radius,
                height,
                Math.sin(angle) * radius
            );
            
            step.rotation.y = -angle + Math.PI / 2;
            
            step.castShadow = true;
            step.receiveShadow = true;
            
            stairGroup.add(step);
        }
        
        // Add animation for non-Euclidean effect
        stairGroup.userData.update = (time) => {
            stairGroup.rotation.y = time * 0.0001;
            
            // Make each step move slightly
            stairGroup.children.forEach((step, i) => {
                const originalHeight = i * stepHeight;
                step.position.y = originalHeight + Math.sin(time * 0.0005 + i * 0.2) * 0.1;
            });
        };
    }
    
    createFloatingStairs(centerX, centerZ) {
        // Create a set of floating stairs that form an impossible loop
        const stepCount = 16;
        const radius = 6;
        const stepMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            roughness: 0.6,
            metalness: 0.6
        });
        
        // Create a container for the stairs
        const stairGroup = new THREE.Group();
        stairGroup.position.set(centerX, 5, centerZ); // Elevate the entire staircase
        this.scene.add(stairGroup);
        
        for (let i = 0; i < stepCount; i++) {
            const angle = (i / stepCount) * Math.PI * 2;
            
            // Impossible geometry: the height loops despite going "up" continuously
            // This creates MC Escher-like illusion
            const height = 3 * Math.sin(angle);
            
            const stepWidth = 2;
            const stepHeight = 0.3;
            const stepDepth = 1;
            
            const stepGeometry = new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth);
            const step = new THREE.Mesh(stepGeometry, stepMaterial);
            
            step.position.set(
                Math.cos(angle) * radius,
                height,
                Math.sin(angle) * radius
            );
            
            // Orient each step tangent to the circle
            step.rotation.y = -angle + Math.PI / 2;
            
            // Slightly tilt each step
            step.rotation.x = Math.sin(angle) * 0.2;
            
            step.castShadow = true;
            step.receiveShadow = true;
            
            stairGroup.add(step);
        }
        
        // Add animation
        stairGroup.userData.update = (time) => {
            stairGroup.rotation.y = time * 0.0002;
            
            // Each step moves slightly out of phase
            stairGroup.children.forEach((step, i) => {
                const angle = (i / stepCount) * Math.PI * 2;
                const height = 3 * Math.sin(angle + time * 0.0005);
                step.position.y = height;
            });
        };
    }
    
    createDecayedServers() {
        // Create clusters of decayed/broken server equipment
        const clusterCount = 5;
        
        for (let c = 0; c < clusterCount; c++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 30 + Math.random() * 50;
            
            const clusterX = Math.cos(angle) * radius;
            const clusterZ = Math.sin(angle) * radius;
            
            // Create a server cluster
            const serverCount = 3 + Math.floor(Math.random() * 5);
            
            for (let i = 0; i < serverCount; i++) {
                // Server rack
                const rackHeight = 1.5 + Math.random();
                const rackWidth = 1 + Math.random() * 0.5;
                const rackDepth = 0.6 + Math.random() * 0.3;
                
                const rackGeometry = new THREE.BoxGeometry(rackWidth, rackHeight, rackDepth);
                const rackMaterial = new THREE.MeshStandardMaterial({
                    color: 0x333344,
                    roughness: 0.7,
                    metalness: 0.6
                });
                
                const rack = new THREE.Mesh(rackGeometry, rackMaterial);
                
                // Position within cluster
                rack.position.set(
                    clusterX + (Math.random() - 0.5) * 5,
                    rackHeight / 2,
                    clusterZ + (Math.random() - 0.5) * 5
                );
                
                // Random rotation
                rack.rotation.y = Math.random() * Math.PI * 2;
                
                // Some racks are tipped over
                if (Math.random() < 0.3) {
                    rack.rotation.z = Math.PI / 2 + (Math.random() - 0.5) * 0.3;
                    rack.position.y = rackWidth / 2;
                }
                
                rack.castShadow = true;
                rack.receiveShadow = true;
                this.scene.add(rack);
                
                // Add damaged details
                this.addDamageDetails(rack);
                
                // Some have exposed wiring
                if (Math.random() < 0.7) {
                    this.addExposedWires(rack.position, 2 + Math.random() * 3);
                }
            }
        }
    }
    
    addDamageDetails(object) {
        // Add damage effects to an object
        const geometry = object.geometry;
        
        // Deform the geometry at random vertices
        if (geometry.isBufferGeometry) {
            const position = geometry.attributes.position;
            const damageIntensity = 0.1;
            
            for (let i = 0; i < position.count; i++) {
                if (Math.random() < 0.3) {
                    position.array[i * 3] += (Math.random() - 0.5) * damageIntensity;
                    position.array[i * 3 + 1] += (Math.random() - 0.5) * damageIntensity;
                    position.array[i * 3 + 2] += (Math.random() - 0.5) * damageIntensity;
                }
            }
            
            position.needsUpdate = true;
        }
        
        // Add scratches/damage to the material
        object.material.roughness = 0.8 + Math.random() * 0.2;
        
        // Add damaged/exposed panels
        if (Math.random() < 0.5) {
            const panelSize = 0.3 + Math.random() * 0.3;
            const panelGeometry = new THREE.PlaneGeometry(panelSize, panelSize);
            const panelMaterial = new THREE.MeshStandardMaterial({
                color: 0x111111,
                roughness: 0.9,
                metalness: 0.2,
                side: THREE.DoubleSide
            });
            
            const panel = new THREE.Mesh(panelGeometry, panelMaterial);
            
            // Position on a random face
            const faces = ['front', 'back', 'left', 'right', 'top'];
            const face = faces[Math.floor(Math.random() * faces.length)];
            
            switch (face) {
                case 'front':
                    panel.position.z = object.geometry.parameters.depth / 2 + 0.01;
                    break;
                case 'back':
                    panel.position.z = -object.geometry.parameters.depth / 2 - 0.01;
                    panel.rotation.y = Math.PI;
                    break;
                case 'left':
                    panel.position.x = -object.geometry.parameters.width / 2 - 0.01;
                    panel.rotation.y = Math.PI / 2;
                    break;
                case 'right':
                    panel.position.x = object.geometry.parameters.width / 2 + 0.01;
                    panel.rotation.y = -Math.PI / 2;
                    break;
                case 'top':
                    panel.position.y = object.geometry.parameters.height / 2 + 0.01;
                    panel.rotation.x = -Math.PI / 2;
                    break;
            }
            
            // Add some random offset
            panel.position.x += (Math.random() - 0.5) * 0.2;
            panel.position.y += (Math.random() - 0.5) * 0.2;
            panel.position.z += (Math.random() - 0.5) * 0.2;
            
            // Random rotation for hanging effect
            panel.rotation.z = (Math.random() - 0.5) * 0.5;
            
            object.add(panel);
        }
    }
    
    addExposedWires(position, wireCount) {
        const wireGroup = new THREE.Group();
        wireGroup.position.copy(position);
        this.scene.add(wireGroup);
        
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff];
        
        for (let i = 0; i < wireCount; i++) {
            const points = [];
            const segments = 5 + Math.floor(Math.random() * 5);
            
            // Start point
            const startPoint = new THREE.Vector3(
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5
            );
            
            points.push(startPoint);
            
            // Create a dangling wire with multiple segments
            let prevPoint = startPoint.clone();
            
            for (let j = 1; j <= segments; j++) {
                const point = new THREE.Vector3(
                    prevPoint.x + (Math.random() - 0.5) * 0.3,
                    prevPoint.y - Math.random() * 0.5, // Hang downward
                    prevPoint.z + (Math.random() - 0.5) * 0.3
                );
                
                points.push(point);
                prevPoint = point.clone();
            }
            
            // Create a curve from the points
            const curve = new THREE.CatmullRomCurve3(points);
            
            // Create wire geometry
            const wireGeometry = new THREE.TubeGeometry(
                curve, 20, 0.03, 8, false
            );
            
            // Random color
            const wireColor = colors[Math.floor(Math.random() * colors.length)];
            const wireMaterial = new THREE.MeshStandardMaterial({
                color: wireColor,
                roughness: 0.7,
                metalness: 0.3
            });
            
            const wire = new THREE.Mesh(wireGeometry, wireMaterial);
            wire.castShadow = true;
            
            wireGroup.add(wire);
        }
        
        // Add subtle animation to the wires
        wireGroup.userData.update = (time) => {
            wireGroup.children.forEach((wire, i) => {
                wire.rotation.x = Math.sin(time * 0.0005 + i) * 0.05;
                wire.rotation.z = Math.cos(time * 0.0005 + i * 0.7) * 0.05;
            });
        };
    }
    
    createCable(startPoint, endPoint, color) {
        const points = [];
        const midPoint = new THREE.Vector3().copy(startPoint).add(endPoint).multiplyScalar(0.5);
        
        // Add some sag
        midPoint.y -= 0.3 + Math.random() * 0.3;
        
        points.push(startPoint);
        
        // Add some intermediate points
        const segmentCount = 3 + Math.floor(Math.random() * 3);
        
        for (let i = 1; i < segmentCount; i++) {
            const t = i / segmentCount;
            const point = new THREE.Vector3().lerpVectors(startPoint, endPoint, t);
            
            // Add some randomness
            point.x += (Math.random() - 0.5) * 0.2;
            point.y += (Math.random() - 0.5) * 0.2 - 0.3 * Math.sin(Math.PI * t); // Sag in the middle
            point.z += (Math.random() - 0.5) * 0.2;
            
            points.push(point);
        }
        
        points.push(endPoint);
        
        // Create a curve
        const curve = new THREE.CatmullRomCurve3(points);
        
        // Create cable geometry
        const cableGeometry = new THREE.TubeGeometry(curve, 20, 0.05, 8, false);
        const cableMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7,
            metalness: 0.3
        });
        
        const cable = new THREE.Mesh(cableGeometry, cableMaterial);
        cable.castShadow = true;
        
        this.scene.add(cable);
        
        return cable;
    }
    
    addDataFragmentsToPath(startPoint, endPoint, count) {
        // Add data fragment objects along a path
        for (let i = 0; i < count; i++) {
            const t = i / (count - 1);
            const position = new THREE.Vector3().lerpVectors(startPoint, endPoint, t);
            
            // Add some randomness to position
            position.x += (Math.random() - 0.5) * 2;
            position.y += 1 + Math.random() * 1;
            position.z += (Math.random() - 0.5) * 2;
            
            // Create a data fragment
            this.createDataFragment(position);
        }
    }
    
    createDataFragment(position) {
        // Choose random fragment geometry
        const geometries = [
            new THREE.BoxGeometry(0.4, 0.4, 0.4),
            new THREE.SphereGeometry(0.3, 8, 8),
            new THREE.OctahedronGeometry(0.3, 0),
            new THREE.TetrahedronGeometry(0.4, 0),
            new THREE.TorusGeometry(0.3, 0.1, 8, 16)
        ];
        
        const geometry = geometries[Math.floor(Math.random() * geometries.length)];
        
        // Data fragment material
        const emissiveColor = new THREE.Color(0x44aaff);
        const fragmentMaterial = new THREE.MeshStandardMaterial({
            color: 0x66ccff,
            emissive: emissiveColor,
            emissiveIntensity: 0.7,
            roughness: 0.3,
            metalness: 0.8,
            transparent: true,
            opacity: 0.9
        });
        
        const fragment = new THREE.Mesh(geometry, fragmentMaterial);
        fragment.position.copy(position);
        fragment.castShadow = true;
        
        this.scene.add(fragment);
        
        // Add rotation and hover animation
        fragment.userData.rotationSpeed = {
            x: (Math.random() - 0.5) * 0.02,
            y: (Math.random() - 0.5) * 0.02,
            z: (Math.random() - 0.5) * 0.02
        };
        
        fragment.userData.originalY = fragment.position.y;
        fragment.userData.hoverSpeed = 0.5 + Math.random() * 1;
        fragment.userData.hoverHeight = 0.2 + Math.random() * 0.3;
        
        fragment.userData.pulsePhase = Math.random() * Math.PI * 2;
        fragment.userData.pulseSpeed = 0.5 + Math.random() * 1;
        
        fragment.userData.update = (time) => {
            // Rotation
            fragment.rotation.x += fragment.userData.rotationSpeed.x;
            fragment.rotation.y += fragment.userData.rotationSpeed.y;
            fragment.rotation.z += fragment.userData.rotationSpeed.z;
            
            // Hover effect
            fragment.position.y = fragment.userData.originalY + 
                Math.sin(time * 0.001 * fragment.userData.hoverSpeed) * 
                fragment.userData.hoverHeight;
            
            // Pulse emissive intensity
            fragment.material.emissiveIntensity = 0.5 + 
                Math.sin(time * 0.001 * fragment.userData.pulseSpeed + 
                    fragment.userData.pulsePhase) * 0.3;
            
            // Pulse opacity
            fragment.material.opacity = 0.7 + 
                Math.sin(time * 0.0015 * fragment.userData.pulseSpeed + 
                    fragment.userData.pulsePhase) * 0.2;
        };
        
        return fragment;
    }
    
    addEnvironmentDetails() {
        // Add hanging wires and other atmospheric elements
        
        // Add hanging cables from the "ceiling"
        const cableCount = 40;
        
        for (let i = 0; i < cableCount; i++) {
            const radius = 10 + Math.random() * 80;
            const angle = Math.random() * Math.PI * 2;
            
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            
            // Random height for ceiling attachment
            const ceilingY = 8 + Math.random() * 5;
            // How far down the cable hangs
            const hangLength = 3 + Math.random() * 6;
            
            const cableColors = [0x3366ff, 0xff3366, 0x33ff66, 0xffff33];
            const cableColor = cableColors[Math.floor(Math.random() * cableColors.length)];
            
            this.createHangingCable(
                new THREE.Vector3(x, ceilingY, z),
                hangLength,
                cableColor
            );
        }
        
        // Add floating particles of dust/data
        this.createFloatingParticles();
        
        // Add neon rectangles (data windows)
        this.createDataWindows();
    }
    
    createHangingCable(position, length, color) {
        const points = [];
        const segments = 5 + Math.floor(Math.random() * 5);
        
        points.push(position.clone());
        
        // Create a dangling cable
        let prevPoint = position.clone();
        
        for (let i = 1; i <= segments; i++) {
            const t = i / segments;
            const point = new THREE.Vector3(
                prevPoint.x + (Math.random() - 0.5) * 0.3,
                prevPoint.y - length * t / segments * (1 + Math.random() * 0.2),
                prevPoint.z + (Math.random() - 0.5) * 0.3
            );
            
            points.push(point);
            prevPoint = point.clone();
        }
        
        // Create a curve
        const curve = new THREE.CatmullRomCurve3(points);
        
        // Create cable geometry
        const cableGeometry = new THREE.TubeGeometry(curve, 20, 0.05, 8, false);
        const cableMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7,
            metalness: 0.3
        });
        
        const cable = new THREE.Mesh(cableGeometry, cableMaterial);
        cable.castShadow = true;
        
        this.scene.add(cable);
        
        // Add subtle sway animation
        cable.userData.update = (time) => {
            // Apply a sine wave to the x and z rotation to create a swaying effect
            cable.rotation.x = Math.sin(time * 0.0005) * 0.03;
            cable.rotation.z = Math.cos(time * 0.0007) * 0.03;
        };
        
        return cable;
    }
    
    createFloatingParticles() {
        // Create a particle system for dust/data motes
        const particleCount = 1000;
        const particleGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        const color = new THREE.Color();
        
        for (let i = 0; i < particleCount; i++) {
            // Random position in a large sphere
            const radius = 10 + Math.random() * 100;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);     // x
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta); // y
            positions[i * 3 + 2] = radius * Math.cos(phi);                   // z
            
            // Random color - bluish hues
            if (Math.random() < 0.7) {
                color.setHSL(0.6, 0.8, 0.5 + Math.random() * 0.5);
            } else {
                color.setHSL(0.1, 0.9, 0.5 + Math.random() * 0.5);
            }
            
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
            
            // Random size
            sizes[i] = 0.5 + Math.random() * 1.5;
        }
        
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        // Create sprite material
        const particleMaterial = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            sizeAttenuation: true
        });
        
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        this.scene.add(particles);
        
        // Add floating animation
        particles.userData.update = (time) => {
            const positions = particles.geometry.attributes.position.array;
            
            for (let i = 0; i < particleCount; i++) {
                // Slow drift motion
                positions[i * 3] += Math.sin(time * 0.0001 + i * 0.01) * 0.01;
                positions[i * 3 + 1] += Math.cos(time * 0.0001 + i * 0.01) * 0.01;
                positions[i * 3 + 2] += Math.sin(time * 0.0001 + i * 0.02) * 0.01;
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
        };
    }
    
    createDataWindows() {
        // Create neon rectangle "windows" with data
        const windowCount = 20;
        
        for (let i = 0; i < windowCount; i++) {
            const radius = 20 + Math.random() * 70;
            const angle = Math.random() * Math.PI * 2;
            
            const x = Math.cos(angle) * radius;
            const y = 1 + Math.random() * 10;
            const z = Math.sin(angle) * radius;
            
            const width = 1 + Math.random() * 2;
            const height = 1 + Math.random() * 2;
            
            this.createDataWindow(
                new THREE.Vector3(x, y, z),
                width,
                height
            );
        }
    }
    
    createDataWindow(position, width, height) {
        // Create a glowing rectangle with "data"
        const frameGeometry = new THREE.BoxGeometry(width, height, 0.05);
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: 0x3366ff,
            emissive: 0x3366ff,
            emissiveIntensity: 0.7,
            transparent: true,
            opacity: 0.9
        });
        
        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        frame.position.copy(position);
        
        // Random rotation
        frame.rotation.y = Math.random() * Math.PI * 2;
        
        this.scene.add(frame);
        
        // Add some text/data texture
        const contentGeometry = new THREE.PlaneGeometry(width - 0.1, height - 0.1);
        const contentMaterial = new THREE.MeshBasicMaterial({
            color: 0x000820,
            transparent: true,
            opacity: 0.9
        });
        
        const content = new THREE.Mesh(contentGeometry, contentMaterial);
        content.position.z = 0.03; // Slightly in front of the frame
        frame.add(content);
        
        // Add some "text" lines
        const lineCount = Math.floor(5 + Math.random() * 10);
        
        for (let i = 0; i < lineCount; i++) {
            const lineGeometry = new THREE.PlaneGeometry(
                (0.3 + Math.random() * 0.5) * (width - 0.2),
                0.05
            );
            const lineMaterial = new THREE.MeshBasicMaterial({
                color: 0x44aaff,
                transparent: true,
                opacity: 0.7 + Math.random() * 0.3
            });
            
            const line = new THREE.Mesh(lineGeometry, lineMaterial);
            
            // Position within content
            line.position.set(
                (Math.random() - 0.5) * (width - 0.3),
                ((i / lineCount) - 0.5) * (height - 0.3),
                0.01
            );
            
            content.add(line);
            
            // Add blinking effect to some lines
            if (Math.random() < 0.3) {
                line.userData.blinkRate = 1 + Math.random() * 3;
                line.userData.blinkPhase = Math.random() * Math.PI * 2;
                line.userData.update = (time) => {
                    if (Math.sin(time * 0.001 * line.userData.blinkRate + 
                        line.userData.blinkPhase) > 0.7) {
                        line.visible = false;
                    } else {
                        line.visible = true;
                    }
                };
            }
        }
        
        // Add pulsing animation
        frame.userData.pulseSpeed = 0.5 + Math.random() * 1;
        frame.userData.pulsePhase = Math.random() * Math.PI * 2;
        frame.userData.update = (time) => {
            // Pulse the emissive intensity
            frame.material.emissiveIntensity = 0.5 + 
                Math.sin(time * 0.001 * frame.userData.pulseSpeed + 
                    frame.userData.pulsePhase) * 0.3;
        };
        
        return frame;
    }
    
    updateInteractiveObject(object, time) {
        if (object.userData && object.userData.update) {
            object.userData.update(time);
        }
        
        // Recurse for children
        if (object.children && object.children.length > 0) {
            object.children.forEach(child => this.updateInteractiveObject(child, time));
        }
    }

    addScatteredObjects() {
        const objectCount = 20;
        
        const rackGeometry = new THREE.BoxGeometry(1, 2, 0.5);
        const rackMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.7,
            metalness: 0.5
        });
        
        const screenGeometry = new THREE.BoxGeometry(0.8, 0.6, 0.1);
        const screenMaterial = new THREE.MeshStandardMaterial({
            color: 0x222222,
            emissive: 0x112233,
            roughness: 0.2,
            metalness: 0.8
        });
        
        const nodeGeometry = new THREE.SphereGeometry(0.3, 8, 8);
        const nodeMaterial = new THREE.MeshStandardMaterial({
            color: 0x2244aa,
            emissive: 0x112244,
            roughness: 0.5,
            metalness: 0.5
        });
        
        for (let i = 0; i < objectCount; i++) {
            const type = Math.floor(Math.random() * 3);
            let object;
            
            if (type === 0) {
                object = new THREE.Mesh(rackGeometry, rackMaterial.clone());
            } else if (type === 1) {
                object = new THREE.Mesh(screenGeometry, screenMaterial.clone());
                
                if (Math.random() > 0.7) {
                    object.userData.flickers = true;
                    object.userData.flickerTime = 0;
                    object.userData.flickerRate = 0.5 + Math.random();
                }
            } else {
                object = new THREE.Mesh(nodeGeometry, nodeMaterial.clone());
                
                object.material.emissiveIntensity = 0.2 + Math.random() * 0.3;
            }
            
            const radius = 20 + Math.random() * 80;
            const angle = Math.random() * Math.PI * 2;
            
            object.position.x = Math.cos(angle) * radius;
            object.position.z = Math.sin(angle) * radius;
            object.position.y = object.geometry.parameters.height / 2;
            
            object.rotation.y = Math.random() * Math.PI * 2;
            
            object.castShadow = true;
            object.receiveShadow = true;
            
            this.scene.add(object);
        }
    }

    setupControls() {
        this.controls = new PointerLockControls(this.camera, this.renderer.domElement);
        
        this.instructions = document.createElement('div');
        this.instructions.style.position = 'absolute';
        this.instructions.style.top = '50%';
        this.instructions.style.width = '100%';
        this.instructions.style.textAlign = 'center';
        this.instructions.style.color = '#ffffff';
        this.instructions.style.fontSize = '18px';
        this.instructions.innerHTML = 'Click to explore<br>WASD = Move, Mouse = Look';
        document.getElementById('game-container').appendChild(this.instructions);
        
        this.renderer.domElement.addEventListener('click', () => {
            this.controls.lock();
        });
        
        this.controls.addEventListener('lock', () => {
            this.instructions.style.display = 'none';
        });
        
        this.controls.addEventListener('unlock', () => {
            this.instructions.style.display = 'block';
        });
    }
    
    setupInteractions() {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2(0, 0); 
        
        this.interactiveObjects = [];
        
        this.hoveredObject = null;
    }

    setupTerminal() {
        this.terminalInterface = document.getElementById('terminal-interface');
        this.terminalContent = document.getElementById('terminal-content');
        this.terminalInput = document.getElementById('terminal-input');
        
        this.terminalOpen = false;
        this.terminalHistory = [];
        this.currentHistoryIndex = -1;
        
        this.terminalMessages = [
            { type: 'system', text: '======= TERMINAL v0.3.14 =======' },
            { type: 'system', text: 'Connection established to DEAD.NET' },
            { type: 'loading', text: 'Scanning abandoned network fragments' },
            { type: 'error', text: 'WARNING: System containment protocols active' },
            { type: 'system', text: 'Type "help" for available commands' }
        ];
        
        this.terminalCommands = {
            help: () => {
                this.addTerminalMessage({ 
                    type: 'system', 
                    text: 'Available commands: help, scan, status, explore, clear, exit' 
                });
            },
            scan: () => {
                this.addTerminalMessage({ type: 'loading', text: 'Scanning for network activity' });
                
                setTimeout(() => {
                    this.addTerminalMessage({ 
                        type: 'error', 
                        text: 'Scan complete: 99.8% of network is inactive' 
                    });
                    this.addTerminalMessage({ 
                        type: 'system', 
                        text: 'Detected fragments: @[corrupted]#*&' 
                    });
                    
                    this.triggerGlitch(0.5);
                    this.playSound('scan');
                }, 2000);
            },
            status: () => {
                this.addTerminalMessage({ type: 'system', text: 'SYSTEM STATUS:' });
                this.addTerminalMessage({ type: 'system', text: '- Memory: 27% corrupted' });
                this.addTerminalMessage({ type: 'system', text: '- Network: Disconnected' });
                this.addTerminalMessage({ 
                    type: 'error', 
                    text: '- Anomaly detected: Unknown entities present' 
                });
            },
            explore: () => {
                this.addTerminalMessage({ 
                    type: 'system', 
                    text: 'Select zone to explore:' 
                });
                
                const options = [
                    { text: '1. Abandoned Servers' },
                    { text: '2. Memory Fragments' },
                    { text: '3. Social Echo Chamber' }
                ];
                
                options.forEach(option => {
                    const optionElement = document.createElement('div');
                    optionElement.className = 'terminal-option';
                    optionElement.textContent = option.text;
                    optionElement.addEventListener('click', () => {
                        this.handleExploreOption(option.text.split('.')[0]);
                    });
                    this.terminalContent.appendChild(optionElement);
                });
                
                this.scrollTerminalToBottom();
            },
            clear: () => {
                this.terminalContent.innerHTML = '';
                this.addTerminalMessage({ 
                    type: 'system', 
                    text: 'Terminal cleared' 
                });
            },
            exit: () => {
                this.closeTerminal();
            }
        };
        
        this.terminalInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                const command = this.terminalInput.value.trim().toLowerCase();
                
                if (command !== '') {
                    this.addTerminalMessage({ type: 'user', text: `> ${command}` });
                    this.processCommand(command);
                    
                    this.terminalHistory.push(command);
                    this.currentHistoryIndex = this.terminalHistory.length;
                    this.terminalInput.value = '';
                }
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                this.navigateHistory(-1);
            } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                this.navigateHistory(1);
            } else if (event.key === 'Escape') {
                this.closeTerminal();
            }
        });
    }

    navigateHistory(direction) {
        if (this.terminalHistory.length === 0) return;
        
        this.currentHistoryIndex += direction;
        
        if (this.currentHistoryIndex < 0) {
            this.currentHistoryIndex = 0;
        } else if (this.currentHistoryIndex > this.terminalHistory.length) {
            this.currentHistoryIndex = this.terminalHistory.length;
        }
        
        if (this.currentHistoryIndex === this.terminalHistory.length) {
            this.terminalInput.value = '';
        } else {
            this.terminalInput.value = this.terminalHistory[this.currentHistoryIndex];
        }
    }

    processCommand(command) {
        if (command in this.terminalCommands) {
            this.terminalCommands[command]();
        } else {
            this.addTerminalMessage({ 
                type: 'error', 
                text: `Command not recognized: "${command}"` 
            });
            this.playSound('error');
        }
    }

    handleExploreOption(option) {
        const messages = {
            '1': [
                { type: 'loading', text: 'Connecting to abandoned server cluster' },
                { type: 'system', text: 'Access granted to decommissioned data center' },
                { type: 'error', text: 'WARNING: Automated maintenance systems still active' },
                { type: 'system', text: 'Last human login: 2,847 days ago' }
            ],
            '2': [
                { type: 'loading', text: 'Scanning memory fragments' },
                { type: 'system', text: 'Recovered partial data sequence:' },
                { type: 'success', text: '"...before the automation took over completely..."' },
                { type: 'success', text: '"...most content now generated by algorithms..."' },
                { type: 'error', text: '[FRAGMENT CORRUPTED]' }
            ],
            '3': [
                { type: 'loading', text: 'Entering social echo chamber' },
                { type: 'system', text: 'Detected 0 human users' },
                { type: 'system', text: 'Automated content generation: ACTIVE' },
                { type: 'error', text: 'Engagement metrics still being recorded' },
                { type: 'success', text: '"...the bots just kept talking to each other..."' }
            ]
        };
        
        if (option in messages) {
            messages[option].forEach(message => {
                setTimeout(() => {
                    this.addTerminalMessage(message);
                    
                    if (message.type === 'error') {
                        this.triggerGlitch(0.3);
                    }
                    
                    this.scrollTerminalToBottom();
                }, 1000 + Math.random() * 1000);
            });
            
            this.playSound('data');
        }
    }

    addTerminalMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = `terminal-message terminal-${message.type}`;
        
        if (message.type === 'loading') {
            messageElement.innerHTML = `${message.text}<span class="loading-dots"></span>`;
            messageElement.classList.add('terminal-loading');
        } else {
            messageElement.textContent = message.text;
            
            if (Math.random() > 0.8) {
                messageElement.classList.add('terminal-glitch');
            }
        }
        
        this.terminalContent.appendChild(messageElement);
        this.scrollTerminalToBottom();
    }

    scrollTerminalToBottom() {
        this.terminalContent.scrollTop = this.terminalContent.scrollHeight;
    }

    openTerminal() {
        if (!this.terminalOpen) {
            this.terminalOpen = true;
            this.terminalInterface.style.display = 'flex';
            this.controls.unlock();
            
            this.terminalContent.innerHTML = '';
            this.terminalMessages.forEach(message => {
                this.addTerminalMessage(message);
            });
            
            this.playSound('terminalOpen');
            
            setTimeout(() => {
                this.terminalInput.focus();
            }, 100);
        }
    }

    closeTerminal() {
        if (this.terminalOpen) {
            this.terminalOpen = false;
            this.terminalInterface.style.display = 'none';
            this.controls.lock();
            
            this.triggerGlitch(0.2);
            this.playSound('terminalClose');
        }
    }

    createConsole() {
        const loader = new THREE.TextureLoader();
        const consoleTexture = loader.load('console_glow.png');
        const consoleScreenTexture = loader.load('console_console.png');
        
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
        this.interactiveObjects.push(this.console);
        
        this.addGlowEffect(this.console);
        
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
        
        this.console.userData.interact = () => {
            this.triggerGlitch(0.4);
            this.openTerminal();
        };
    }

    addSoundEffects() {
        this.sounds = {};
        
        this.audioListener = new THREE.AudioListener();
        this.camera.add(this.audioListener);
        
        this.createSound('glitch', 'https://cdn.freesound.org/previews/572/572936_13124787-lq.mp3');
        this.createSound('terminalOpen', 'https://cdn.freesound.org/previews/221/221683_1015240-lq.mp3');
        this.createSound('terminalClose', 'https://cdn.freesound.org/previews/221/221683_1015240-lq.mp3');
        this.createSound('error', 'https://cdn.freesound.org/previews/404/404651_7111048-lq.mp3');
        this.createSound('scan', 'https://cdn.freesound.org/previews/131/131660_2398403-lq.mp3');
        this.createSound('data', 'https://cdn.freesound.org/previews/270/270319_5123851-lq.mp3');
        
        this.ambientSound = new THREE.Audio(this.audioListener);
        const audioLoader = new THREE.AudioLoader();
        
        audioLoader.load('https://cdn.freesound.org/previews/364/364660_1172853-lq.mp3', (buffer) => {
            this.ambientSound.setBuffer(buffer);
            this.ambientSound.setLoop(true);
            this.ambientSound.setVolume(0.3);
            this.ambientSound.play();
        });
    }
    
    createSound(name, url) {
        const sound = new THREE.Audio(this.audioListener);
        const audioLoader = new THREE.AudioLoader();
        
        audioLoader.load(url, (buffer) => {
            sound.setBuffer(buffer);
            sound.setVolume(0.5);
        });
        
        this.sounds[name] = sound;
    }
    
    playSound(name) {
        if (this.sounds[name] && !this.sounds[name].isPlaying) {
            this.sounds[name].play();
        }
    }

    addGlowEffect(object) {
        object.userData.originalEmissive = object.material.emissive.clone();
        object.userData.glowing = false;
        object.userData.pulseDirection = 1;
        object.userData.pulseIntensity = 0;
        object.userData.originalRotation = object.rotation.clone();
    }

    checkInteractions() {
        if (this.terminalOpen) return;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        const intersects = this.raycaster.intersectObjects(this.interactiveObjects);
        
        if (intersects.length > 0) {
            const intersectedObject = intersects[0].object;
            
            if (this.hoveredObject !== intersectedObject) {
                if (this.hoveredObject) {
                    this.resetHoverEffects(this.hoveredObject);
                }
                
                this.hoveredObject = intersectedObject;
                
                this.applyHoverEffects(this.hoveredObject);
                
                this.triggerGlitch(0.2);
            }
            
            if (this.isMouseDown && intersectedObject.userData.interact) {
                intersectedObject.userData.interact();
                this.isMouseDown = false; 
            }
        } else {
            if (this.hoveredObject) {
                this.resetHoverEffects(this.hoveredObject);
                this.hoveredObject = null;
            }
        }
    }

    applyHoverEffects(object) {
        object.userData.glowing = true;
    }

    resetHoverEffects(object) {
        object.userData.glowing = false;
        
        object.material.emissive.copy(object.userData.originalEmissive);
        
        object.rotation.copy(object.userData.originalRotation);
    }

    updateHoverEffects() {
        this.interactiveObjects.forEach(object => {
            if (object.userData.glowing) {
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
                    this.camera.position.x - object.position.x,
                    this.camera.position.z - object.position.z
                );
                
                object.rotation.y = object.userData.originalRotation.y + 
                    (targetRotation - object.userData.originalRotation.y) * 0.1;
            }
        });
    }

    addEventListeners() {
        window.addEventListener('resize', this.onWindowResize.bind(this), false);
        
        document.addEventListener('keydown', (event) => {
            if (this.terminalOpen && event.code !== 'Escape') return;
            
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
                    if (this.terminalOpen) {
                        this.closeTerminal();
                    }
                    break;
            }
        });
        
        document.addEventListener('keyup', (event) => {
            if (this.terminalOpen) return;
            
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
        
        document.addEventListener('mousedown', () => {
            this.isMouseDown = true;
        });
        
        document.addEventListener('mouseup', () => {
            this.isMouseDown = false;
        });
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
    }
    
    triggerGlitch(intensity = 0.5) {
        this.glitchIntensity = Math.min(this.maxGlitchIntensity, this.glitchIntensity + intensity);
        
        const overlay = document.getElementById('glitch-overlay');
        overlay.classList.add('screen-flicker');
        
        setTimeout(() => {
            overlay.classList.remove('screen-flicker');
        }, 300);
        
        this.playSound('glitch');
    }
    
    updateGlitchEffects() {
        if (this.glitchIntensity > 0) {
            this.glitchIntensity *= this.glitchDecayRate;
            
            if (this.glitchIntensity < 0.01) {
                this.glitchIntensity = 0;
            }
        }
        
        this.glitchPass.enabled = this.glitchIntensity > 0.1;
        
        this.rgbShiftPass.uniforms.amount.value = 0.0005 + (this.glitchIntensity * 0.005);
        
        const now = performance.now();
        if (now - this.lastGlitchTime > this.randomGlitchInterval) {
            this.triggerGlitch(0.1 + Math.random() * 0.2);
            this.lastGlitchTime = now;
            this.randomGlitchInterval = this.getRandomInterval();
        }
    }
    
    getRandomInterval() {
        return 5000 + Math.random() * 10000;
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        this.render();
    }

    updateMovement() {
        if (this.terminalOpen) return;
        
        const direction = new THREE.Vector3();
        this.camera.getWorldDirection(direction);
        
        const sideways = new THREE.Vector3(-direction.z, 0, direction.x).normalize();
        
        if (this.movementState.forward) {
            this.camera.position.add(direction.clone().multiplyScalar(this.moveSpeed));
        }
        if (this.movementState.backward) {
            this.camera.position.add(direction.clone().multiplyScalar(-this.moveSpeed));
        }
        if (this.movementState.left) {
            this.camera.position.add(sideways.clone().multiplyScalar(-this.moveSpeed));
        }
        if (this.movementState.right) {
            this.camera.position.add(sideways.clone().multiplyScalar(this.moveSpeed));
        }
    }

    render() {
        if (this.controls.isLocked && !this.terminalOpen) {
            this.updateMovement();
            this.checkInteractions();
        }
        
        const time = performance.now();
        
        // Update all objects with custom animations
        this.scene.traverse(object => this.updateInteractiveObject(object, time));
        
        this.updateHoverEffects();
        this.updateGlitchEffects();
        
        this.composer.render();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new DeadInternetGame();
});