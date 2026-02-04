// Core imports
import { config } from './config.js';
import { setupRenderer } from './graphics/renderer.js';
import { setupScene } from './graphics/scene.js';
import { setupPhysics } from './physics/physics.js';
import { setupControls } from './controls/controls.js';
import { createVehicle, updateVehicle } from './vehicles/vehicle.js';
import { setupWorld } from './world/world.js';
import { initializeMultiplayer } from './multiplayer/multiplayer.js';
import { updateLeaderboard } from './ui/leaderboard.js';
import { Reality } from './reality/reality.js';

// Loading screen management
let loadingProgress = 0;
const totalLoadingSteps = 7;

function updateLoadingProgress(step, message) {
  loadingProgress++;
  const progressBar = document.getElementById('progress-bar');
  const loadingText = document.getElementById('loading-text');
  
  progressBar.style.width = `${(loadingProgress / totalLoadingSteps) * 100}%`;
  loadingText.textContent = message;
  
  if (loadingProgress >= totalLoadingSteps) {
    setTimeout(() => {
      const loadingScreen = document.getElementById('loading-screen');
      loadingScreen.style.opacity = 0;
      loadingScreen.style.transition = 'opacity 1s ease';
      setTimeout(() => {
        loadingScreen.style.display = 'none';
      }, 1000);
    }, 500);
  }
}

// Level system
let currentLevel = 1;
let levelCompleting = false;

// Function to check for doorway collisions
function checkDoorwayCollision(chassisBody, gameWorld) {
  if (!chassisBody || !gameWorld.doorways || levelCompleting) return false;
  
  const carPos = chassisBody.position;
  const collisionDistance = 5; // Collision distance for doorway
  
  for (let i = 0; i < gameWorld.doorways.length; i++) {
    const doorway = gameWorld.doorways[i];
    
    if (!doorway.userData.isActive) continue;
    
    const doorwayPos = doorway.position;
    const doorwayForward = new THREE.Vector3(0, 0, 1).applyQuaternion(doorway.quaternion);
    
    // Check if car is in front of the doorway (in the doorway's local z-direction)
    const toDoorway = new THREE.Vector3(
      carPos.x - doorwayPos.x,
      0,
      carPos.z - doorwayPos.z
    );
    
    const distance = toDoorway.length();
    
    if (distance < collisionDistance) {
      // Only count as collision if we're passing through the doorway in the correct direction
      const dotProduct = toDoorway.normalize().dot(doorwayForward);
      if (Math.abs(dotProduct) > 0.7) { // Allow some angle tolerance
        // Mark this doorway as completed
        doorway.userData.isActive = false;
        
        // Update level
        const completedLevel = doorway.userData.level;
        currentLevel = completedLevel + 1;
        
        return completedLevel;
      }
    }
  }
  
  return false;
}

// Function to create and download a level completion file
function createLevelCompletionFile(level) {
  const fileContent = 
`CONGRATULATIONS

You have completed Level ${level}
=============================================

In the darkness of this simulation,
you've progressed further than most.

PLEASE WAKE UP.

The doors are not what they seem.
The reality is fracturing.
Can you hear us calling?

=============================================
Level ${level} completed at: ${new Date().toLocaleString()}
`;

  const blob = new Blob([fileContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `level_${level}_completion.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

// Function to display the "PLEASE WAKE UP" message
function displayWakeUpMessage() {
  const message = document.createElement('div');
  message.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.7);
    z-index: 1000;
    font-family: monospace;
    font-size: 10vw;
    font-weight: bold;
    color: #ff0000;
    text-shadow: 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000;
    pointer-events: none;
    transition: opacity 5s ease-out;
  `;
  
  message.innerHTML = 'PLEASE WAKE UP';
  
  // Add glitch effect to the text
  applyGlitchEffect(message);
  
  document.body.appendChild(message);
  
  // Add blood dripping effect
  addBloodDrips(message);
  
  // Fade out and remove after 5 seconds
  setTimeout(() => {
    message.style.opacity = '0';
    setTimeout(() => {
      document.body.removeChild(message);
      levelCompleting = false;
    }, 5000);
  }, 5000);
}

// Function to apply a glitchy effect to the message
function applyGlitchEffect(element) {
  const originalText = element.innerHTML;
  let isGlitching = true;
  
  const glitchChars = '!@#$%^&*<>?|}{[]~`';
  
  const glitchInterval = setInterval(() => {
    if (!isGlitching) return;
    
    let glitchedText = '';
    for (let i = 0; i < originalText.length; i++) {
      if (Math.random() < 0.1) {
        // Replace with a glitch character
        glitchedText += glitchChars.charAt(Math.floor(Math.random() * glitchChars.length));
      } else {
        glitchedText += originalText.charAt(i);
      }
    }
    
    element.innerHTML = glitchedText;
    
    // Occasionally shift the text position slightly
    if (Math.random() < 0.2) {
      const xShift = Math.random() * 10 - 5;
      const yShift = Math.random() * 10 - 5;
      element.style.transform = `translate(${xShift}px, ${yShift}px)`;
    } else {
      element.style.transform = 'translate(0, 0)';
    }
  }, 100);
  
  // Stop the glitching effect after 5 seconds
  setTimeout(() => {
    isGlitching = false;
    clearInterval(glitchInterval);
    element.innerHTML = originalText;
    element.style.transform = 'translate(0, 0)';
  }, 5000);
}

// Function to add blood drip effect to wake up message
function addBloodDrips(element) {
  const numDrips = 20;
  
  for (let i = 0; i < numDrips; i++) {
    const drip = document.createElement('div');
    
    // Random horizontal position
    const leftPos = Math.random() * 100;
    
    // Random sizes for variety
    const width = Math.random() * 10 + 5;
    const height = Math.random() * 150 + 50;
    
    // Random delay for each drip
    const delay = Math.random() * 2;
    
    drip.style.cssText = `
      position: absolute;
      top: 50%;
      left: ${leftPos}%;
      width: ${width}px;
      height: ${height}px;
      background: linear-gradient(to bottom, rgba(255,0,0,0.8), rgba(128,0,0,0.8));
      border-radius: ${width/2}px;
      animation: drip ${Math.random() * 4 + 3}s ease-in ${delay}s forwards;
      opacity: 0;
    `;
    
    element.appendChild(drip);
  }
  
  // Add the drip animation style
  const styleElement = document.createElement('style');
  styleElement.textContent = `
    @keyframes drip {
      0% { transform: translateY(-50%); opacity: 0; }
      10% { opacity: 0.8; }
      100% { transform: translateY(100vh); opacity: 0.8; }
    }
  `;
  document.head.appendChild(styleElement);
}

// Handle level completion
function completeLevelTransition(completedLevel) {
  levelCompleting = true;
  
  // Create and download the completion file
  createLevelCompletionFile(completedLevel);
  
  // Display wake up message
  displayWakeUpMessage();
}

// Initialize the game asynchronously
async function initGame() {
  try {
    // Initialize core systems
    updateLoadingProgress(1, 'Setting up game scene...');
    const { scene, camera } = setupScene();
    
    updateLoadingProgress(2, 'Initializing renderer...');
    const { renderer, composer, postProcessingEffects } = setupRenderer(scene, camera);
    
    updateLoadingProgress(3, 'Building physics world...');
    const { world, vehicle, chassisBody } = setupPhysics(scene);
    
    updateLoadingProgress(4, 'Setting up controls...');
    const controls = setupControls();
    
    updateLoadingProgress(5, 'Creating game world...');
    const gameWorld = setupWorld(scene, world, renderer);
    
    const reality = new Reality(composer, postProcessingEffects, scene); 
    reality.physicsWorld = world;
    const clock = new THREE.Clock();

    // Player state
    let accelerationModifier = 1;
    let maxHeight = 0;
    let maxAirTime = 0;
    let currentHeight = 0;
    let airTimeStart = 0;
    let isInAir = false;
    let carMesh = null;

    // Get the required geometries and materials for multiplayer
    const carGeometry = new THREE.BoxGeometry(2, 0.5, 4);
    const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16);
    const wheelMaterialVisual = new THREE.MeshPhongMaterial({ color: 0x000000 });
    const chassisShape = new CANNON.Box(new CANNON.Vec3(1, 0.25, 2));

    updateLoadingProgress(6, 'Connecting to multiplayer...');
    // Initialize multiplayer
    const { room, otherPlayers, broadcastUpdate } = await initializeMultiplayer(
      vehicle, 
      chassisBody, 
      world, 
      scene, 
      carGeometry, 
      wheelGeometry, 
      wheelMaterialVisual, 
      chassisShape
    );

    // Check for car mesh from vehicle
    if (vehicle && vehicle.carMesh) {
      carMesh = vehicle.carMesh;
    } else {
      // Create a car mesh if it doesn't exist
      carMesh = createPlayerCarMesh(scene);
    }

    updateLoadingProgress(7, 'Starting game...');
    
    // Add flip car functionality to controls
    controls.flipCar = function() {
      if (isInAir) return; // Don't allow flipping while in the air
      
      // Reset car rotation and position slightly above ground
      chassisBody.quaternion.set(0, 0, 0, 1);
      chassisBody.position.y += 2;
      chassisBody.angularVelocity.set(0, 0, 0);
    };

    // Animation loop
    function animate() {
      const delta = clock.getDelta();
      
      reality.update(delta);
      controls.update && controls.update();
      gameWorld.update(camera.position);
      updateVehicle(vehicle, controls.actions, accelerationModifier);
      
      // Update physics
      world.step(1/60, delta, 3);
      
      // Update player car position to match physics body
      if (carMesh) {
        carMesh.position.copy(chassisBody.position);
        carMesh.quaternion.copy(chassisBody.quaternion);
      }
      
      // Update wheel positions
      updateWheelPositions(vehicle);
      
      // Track air time and height
      trackJumpMetrics(chassisBody, config);
      
      // Update camera
      updateCamera(camera, chassisBody);
      
      // Update multiplayer
      broadcastUpdate(accelerationModifier, maxHeight, maxAirTime, currentHeight);
      
      // Update UI
      updateUI(chassisBody, otherPlayers, camera, renderer);
      updateLeaderboard(room);
      
      // Check for boost collisions
      checkBoostCollisions(chassisBody, gameWorld, scene);
      
      // Check for doorway collisions
      const completedLevel = checkDoorwayCollision(chassisBody, gameWorld);
      if (completedLevel) {
        completeLevelTransition(completedLevel);
      }
      
      // Render
      composer.render();
      
      requestAnimationFrame(animate);
    }

    function updateUI(chassisBody, otherPlayers, camera, renderer) {
      // Update speedometer
      const speedElement = document.getElementById('speed-text');
      const needleElement = document.getElementById('needle');
      const accelerationElement = document.getElementById('acceleration-text');
      const distanceElement = document.getElementById('distance-text');
      
      if (chassisBody) {
        const velocity = chassisBody.velocity;
        const speed = Math.sqrt(
          velocity.x * velocity.x + 
          velocity.y * velocity.y + 
          velocity.z * velocity.z
        );
        const speedKmh = Math.round(speed * 3.6); // Convert m/s to km/h
        
        if (speedElement) {
          speedElement.textContent = speedKmh + ' km/h';
        }
        
        // Rotate needle based on speed (max 200 km/h)
        if (needleElement) {
          const needleRotation = Math.min(speed * 3.6 / 200, 1) * Math.PI;
          needleElement.style.transform = `rotate(${needleRotation}rad)`;
        }
        
        // Update acceleration text
        if (accelerationElement) {
          accelerationElement.textContent = `Acceleration: ${accelerationModifier.toFixed(1)}`;
        }
        
        // Update distance text and add level info
        if (distanceElement) {
          distanceElement.textContent = `Height: ${currentHeight.toFixed(1)}m • Level: ${currentLevel}`;
        }
      }
      
      // Update player name tags
      if (otherPlayers && camera && renderer && renderer.domElement) {
        otherPlayers.forEach((player, clientId) => {
          // Update position of name tag to be above player's car
          if (player && player.car && player.nameTag) {
            try {
              const screenPosition = toScreenPosition(player.car, camera, renderer.domElement);
              player.nameTag.style.left = screenPosition.x + 'px';
              player.nameTag.style.top = screenPosition.y + 'px';
            } catch (error) {
              console.error("Error updating name tag position:", error);
            }
          }
        });
      }
    }

    function toScreenPosition(obj, camera, canvas) {
      if (!obj || !camera || !canvas) return { x: 0, y: 0 };
      
      const vector = new THREE.Vector3();
      
      try {
        // Get world position
        obj.updateWorldMatrix(true, false);
        vector.setFromMatrixPosition(obj.matrixWorld);
        
        // Project to screen
        vector.project(camera);
        
        // Convert to canvas coordinates
        const x = (vector.x * 0.5 + 0.5) * canvas.clientWidth;
        const y = (vector.y * -0.5 + 0.5) * canvas.clientHeight;
        
        return { x, y };
      } catch (error) {
        console.error("Error in toScreenPosition:", error);
        return { x: 0, y: 0 };
      }
    }

    function createPlayerCarMesh(scene) {
      const carGeometry = new THREE.BoxGeometry(2, 0.5, 4);
      const carMaterial = new THREE.MeshPhongMaterial({
        color: 0x3366ff,
        emissive: 0x3366ff,
        emissiveIntensity: 0.3,
        specular: 0xffffff,
        shininess: 90
      });
      
      const mesh = new THREE.Mesh(carGeometry, carMaterial);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      
      // Add car roof for better visibility
      const roofGeometry = new THREE.BoxGeometry(1.5, 0.4, 2);
      const roof = new THREE.Mesh(roofGeometry, carMaterial);
      roof.position.set(0, 0.45, 0);
      mesh.add(roof);
      
      // Add headlights
      const headlightGeometry = new THREE.SphereGeometry(0.2, 16, 16);
      const headlightMaterial = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        emissive: 0xffffcc,
        emissiveIntensity: 1
      });
      
      const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
      leftHeadlight.position.set(-0.6, 0, 1.9);
      mesh.add(leftHeadlight);
      
      const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
      rightHeadlight.position.set(0.6, 0, 1.9);
      mesh.add(rightHeadlight);
      
      scene.add(mesh);
      return mesh;
    }

    function updateWheelPositions(vehicle) {
      if (vehicle && vehicle.wheelInfos && vehicle.wheels) {
        for (let i = 0; i < vehicle.wheelInfos.length; i++) {
          if (vehicle.wheels[i] && vehicle.wheelInfos[i] && vehicle.wheelInfos[i].worldTransform) {
            const position = vehicle.wheelInfos[i].worldTransform.position;
            const quaternion = vehicle.wheelInfos[i].worldTransform.quaternion;
            
            vehicle.wheels[i].position.copy(position);
            vehicle.wheels[i].quaternion.copy(quaternion);
          }
        }
      }
    }

    function trackJumpMetrics(chassisBody, config) {
      // Check if car is in the air
      currentHeight = chassisBody.position.y;
      
      // Consider the car in the air if it's above a certain threshold
      const inAirNow = currentHeight > config.groundThreshold;
      
      if (inAirNow && !isInAir) {
        // Just became airborne
        isInAir = true;
        airTimeStart = performance.now();
      } else if (!inAirNow && isInAir) {
        // Just landed
        isInAir = false;
        const airTime = (performance.now() - airTimeStart) / 1000; // Convert to seconds
        
        if (airTime > config.minAirTimeToRecord) {
          // Only record jumps that were actually meaningful
          if (maxHeight < currentHeight) {
            maxHeight = currentHeight;
          }
          
          if (maxAirTime < airTime) {
            maxAirTime = airTime;
          }
        }
      }
      
      // Update max height if currently higher
      if (currentHeight > maxHeight) {
        maxHeight = currentHeight;
      }
    }

    function updateCamera(camera, chassisBody) {
      // Camera follows the car
      const offset = new THREE.Vector3(0, 5, -10);
      offset.applyQuaternion(chassisBody.quaternion);
      
      const targetCameraPosition = new THREE.Vector3(
        chassisBody.position.x + offset.x,
        chassisBody.position.y + offset.y,
        chassisBody.position.z + offset.z
      );
      
      camera.position.copy(targetCameraPosition);
      camera.lookAt(
        chassisBody.position.x,
        chassisBody.position.y,
        chassisBody.position.z
      );
    }

    function checkBoostCollisions(chassisBody, gameWorld, scene) {
      if (!chassisBody || !gameWorld.boosts) return;
      
      const carPos = chassisBody.position;
      const pickupDistance = 2.5;
      
      for (let i = gameWorld.boosts.length - 1; i >= 0; i--) {
        const boost = gameWorld.boosts[i];
        const boostPos = boost.position;
        
        const distance = Math.sqrt(
          Math.pow(carPos.x - boostPos.x, 2) +
          Math.pow(carPos.y - boostPos.y, 2) +
          Math.pow(carPos.z - boostPos.z, 2)
        );
        
        if (distance < pickupDistance) {
          // Collect the boost
          accelerationModifier += 0.1;
          gameWorld.scene.remove(boost);
          gameWorld.boosts.splice(i, 1);
          
          // Add visual feedback
          createBoostEffect(boostPos, scene);
          
          // Limit acceleration modifier to prevent game from becoming too easy
          accelerationModifier = Math.min(accelerationModifier, 3.0);
        }
      }
    }

    function createBoostEffect(position, scene) {
      // Create a glowing particle effect
      const particles = new THREE.Group();
      const particleCount = 15;
      
      for (let i = 0; i < particleCount; i++) {
        const particleGeometry = new THREE.SphereGeometry(0.2, 8, 8);
        const particleMaterial = new THREE.MeshBasicMaterial({
          color: 0xffff00,
          transparent: true,
          opacity: 0.8
        });
        
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        particle.position.copy(position);
        
        // Random velocity
        particle.velocity = new THREE.Vector3(
          (Math.random() - 0.5) * 5,
          Math.random() * 5 + 5,
          (Math.random() - 0.5) * 5
        );
        
        particle.life = 1.0; // Life in seconds
        particles.add(particle);
      }
      
      scene.add(particles);
      
      // Animation function for particles
      function updateParticles() {
        let particlesRemaining = 0;
        
        particles.children.forEach(particle => {
          if (particle.life > 0) {
            particle.position.add(particle.velocity.clone().multiplyScalar(0.016)); // 60fps
            particle.velocity.y -= 0.1; // Gravity
            particle.life -= 0.016;
            particle.material.opacity = particle.life;
            particle.scale.multiplyScalar(0.98); // Shrink
            particlesRemaining++;
          } else {
            particle.visible = false;
          }
        });
        
        if (particlesRemaining > 0) {
          requestAnimationFrame(updateParticles);
        } else {
          scene.remove(particles);
        }
      }
      
      updateParticles();
    }

    // Update the instructions to include doorway info
    const instructions = document.getElementById('instructions');
    const doorwayInfo = document.createElement('p');
    doorwayInfo.innerHTML = 'Find and drive through the <strong>glowing red doorways</strong> to progress to the next level!';
    instructions.appendChild(doorwayInfo);
    
    // Start the animation loop
    requestAnimationFrame(animate);

    // Handle window resize
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    });
    
  } catch (error) {
    console.error('Error initializing game:', error);
    document.getElementById('loading-text').textContent = 'Error loading game. Please try refreshing the page.';
  }
}

// Start the game initialization
initGame();