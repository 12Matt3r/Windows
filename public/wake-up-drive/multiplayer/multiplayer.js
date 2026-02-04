import { config } from '../config.js';
import { createNameTag } from '../graphics/scene.js';

export async function initializeMultiplayer(vehicle, chassisBody, world, scene, carGeometry, wheelGeometry, wheelMaterialVisual, chassisShape) {
  const room = new WebsimSocket();
  await room.initialize();
  
  const otherPlayers = new Map();
  const otherPlayerBodies = {};
  
  setupPresenceSync(room, vehicle, chassisBody, otherPlayers, scene, world, carGeometry, wheelGeometry, wheelMaterialVisual, chassisShape);
  setupCollisionHandling(room, chassisBody, world, otherPlayerBodies);
  setupPlayerManagement(room, otherPlayers, scene, world);
  
  return {
    room,
    otherPlayers,
    broadcastUpdate: (accelerationModifier = 1, maxHeight = 0, maxAirTime = 0, currentHeight = 0) => 
      broadcastPlayerState(room, vehicle, chassisBody, accelerationModifier, maxHeight, maxAirTime, currentHeight)
  };
}

function setupPresenceSync(room, vehicle, chassisBody, otherPlayers, scene, world, carGeometry, wheelGeometry, wheelMaterialVisual, chassisShape) {
  room.subscribePresence((presence) => {
    Object.entries(presence).forEach(([clientId, playerData]) => {
      if (clientId === room.clientId) return;
      
      // Ensure playerData has all required properties
      if (playerData && playerData.position && playerData.quaternion) {
        updateOtherPlayer(clientId, playerData, room, otherPlayers, scene, world, carGeometry, wheelGeometry, wheelMaterialVisual, chassisShape, chassisBody);
      }
    });
  });
}

function setupCollisionHandling(room, chassisBody, world, otherPlayerBodies) {
  // Only setup collision handling if physics world exists
  if (!world) return;
  
  world.addEventListener('beginContact', (event) => {
    const collision = handleCollision(event, room, chassisBody, otherPlayerBodies);
    if (collision) {
      broadcastCollision(room, collision);
    }
  });
}

function setupPlayerManagement(room, otherPlayers, scene, world) {
  room.subscribePresence(() => {
    // Clean up disconnected players
    for (const clientId of otherPlayers.keys()) {
      if (!room.presence[clientId]) {
        // Player disconnected, remove their car
        const player = otherPlayers.get(clientId);
        if (player) {
          scene.remove(player.car);
          player.wheels.forEach(wheel => scene.remove(wheel));
          
          if (player.nameTag && player.nameTag.parentNode) {
            document.body.removeChild(player.nameTag);
          }
          
          // Remove physics body
          if (world && player.body) {
            world.removeBody(player.body);
          }
          otherPlayers.delete(clientId);
        }
      }
    }
    
    // Update name tags for existing players
    for (const [clientId, player] of otherPlayers) {
      if (player && player.nameTag && room.peers && room.peers[clientId]) {
        const username = room.peers[clientId]?.username || 'Player';
        player.nameTag.textContent = username;
      }
    }
  });
}

function updateOtherPlayer(clientId, playerData, room, otherPlayers, scene, world, carGeometry, wheelGeometry, wheelMaterialVisual, chassisShape, chassisBody) {
  if (!playerData || !playerData.position || !playerData.quaternion) return;
  
  if (!otherPlayers.has(clientId)) {
    otherPlayers.set(clientId, createOtherPlayerCar(
      clientId,
      playerData.position,
      playerData.quaternion,
      playerData.colorIndex || 0,
      room,
      scene,
      world,
      carGeometry,
      wheelGeometry,
      wheelMaterialVisual,
      chassisShape,
      chassisBody
    ));
  }
  
  const otherPlayer = otherPlayers.get(clientId);
  if (!otherPlayer) return;
  
  otherPlayer.car.position.set(playerData.position.x, playerData.position.y, playerData.position.z);
  otherPlayer.car.quaternion.set(playerData.quaternion.x, playerData.quaternion.y, playerData.quaternion.z, playerData.quaternion.w);
  
  // Update physics body position & rotation
  if (otherPlayer.body) {
    otherPlayer.body.position.set(playerData.position.x, playerData.position.y, playerData.position.z);
    otherPlayer.body.quaternion.set(playerData.quaternion.x, playerData.quaternion.y, playerData.quaternion.z, playerData.quaternion.w);
    
    // Also update linear and angular velocity
    if (playerData.velocity) {
      otherPlayer.body.velocity.set(
        playerData.velocity.x, 
        playerData.velocity.y, 
        playerData.velocity.z
      );
    }
    
    if (playerData.angularVelocity) {
      otherPlayer.body.angularVelocity.set(
        playerData.angularVelocity.x, 
        playerData.angularVelocity.y, 
        playerData.angularVelocity.z
      );
    }
  }
  
  // Update wheels
  if (playerData.wheelPositions && playerData.wheelQuaternions && otherPlayer.wheels) {
    for (let i = 0; i < Math.min(4, playerData.wheelPositions.length, otherPlayer.wheels.length); i++) {
      const wheelPos = playerData.wheelPositions[i];
      const wheelRot = playerData.wheelQuaternions[i];
      const wheelMesh = otherPlayer.wheels[i];
      
      if (wheelPos && wheelRot && wheelMesh) {
        wheelMesh.position.set(wheelPos.x, wheelPos.y, wheelPos.z);
        wheelMesh.quaternion.set(wheelRot.x, wheelRot.y, wheelRot.z, wheelRot.w);
      }
    }
  }
  
  otherPlayer.lastUpdate = Date.now();
}

function createOtherPlayerCar(clientId, initialPosition, initialQuaternion, colorIndex, room, scene, world, carGeometry, wheelGeometry, wheelMaterialVisual, chassisShape, chassisBody) {
  // Ensure that we have valid position and rotation values
  if (!initialPosition || !initialQuaternion) {
    initialPosition = { x: 0, y: 0, z: 0 };
    initialQuaternion = { x: 0, y: 0, z: 0, w: 1 };
  }
  
  // Car body with improved visibility
  const otherCarMaterial = new THREE.MeshPhongMaterial({ 
    color: config.carColors[colorIndex % config.carColors.length],
    emissive: config.carColors[colorIndex % config.carColors.length],
    emissiveIntensity: 0.3,
    specular: 0xffffff,
    shininess: 90,
  });
  
  // Create car mesh with enhanced visibility
  const otherCarMesh = new THREE.Mesh(carGeometry, otherCarMaterial);
  otherCarMesh.castShadow = true;
  otherCarMesh.receiveShadow = true;
  
  // Add car roof for better visibility
  const roofGeometry = new THREE.BoxGeometry(1.5, 0.4, 2);
  const roof = new THREE.Mesh(roofGeometry, otherCarMaterial);
  roof.position.set(0, 0.45, 0);
  otherCarMesh.add(roof);
  
  // Add headlights
  const headlightGeometry = new THREE.SphereGeometry(0.2, 16, 16);
  const headlightMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    emissive: 0xffffcc,
    emissiveIntensity: 1
  });
  
  const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
  leftHeadlight.position.set(-0.6, 0, 1.9);
  otherCarMesh.add(leftHeadlight);
  
  const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
  rightHeadlight.position.set(0.6, 0, 1.9);
  otherCarMesh.add(rightHeadlight);
  
  scene.add(otherCarMesh);
  
  // Create physics body for collision
  const otherCarBody = new CANNON.Body({
    mass: 300, // Same mass as player car
    shape: chassisShape,
    position: new CANNON.Vec3(
      initialPosition.x, 
      initialPosition.y, 
      initialPosition.z
    ),
    collisionFilterGroup: 2, // Different group for other players
    collisionFilterMask: 1 | 2 // Collide with ground (1) and other players (2)
  });
  
  // Set collision filter for player's car too
  if (chassisBody && !chassisBody.collisionFilterGroup) {
    chassisBody.collisionFilterGroup = 2;
    chassisBody.collisionFilterMask = 1 | 2;
  }
  
  if (world) {
    world.addBody(otherCarBody);
  }
  
  // Wheels
  const otherWheelVisuals = [];
  for (let i = 0; i < 4; i++) {
    const wheelMesh = new THREE.Mesh(wheelGeometry, wheelMaterialVisual);
    wheelMesh.rotation.z = Math.PI / 2;
    wheelMesh.castShadow = true;
    scene.add(wheelMesh);
    otherWheelVisuals.push(wheelMesh);
  }

  // Create username tag safely
  let username = 'Player';
  try {
    if (room && room.peers && room.peers[clientId]) {
      username = room.peers[clientId].username || 'Player';
    }
  } catch (e) {
    console.warn("Couldn't get username for player", clientId, e);
  }
  
  const nameTag = createNameTag(username);
  
  return {
    car: otherCarMesh,
    wheels: otherWheelVisuals,
    nameTag,
    body: otherCarBody,
    lastUpdate: Date.now()
  };
}

function handleCollision(event, room, chassisBody, otherPlayerBodies) {
  if (!event || !event.bodyA || !event.bodyB || !chassisBody) return null;
  
  const bodyA = event.bodyA;
  const bodyB = event.bodyB;
  
  // Check if one body is our car and the other is another player
  if (bodyA === chassisBody || bodyB === chassisBody) {
    const otherBody = bodyA === chassisBody ? bodyB : bodyA;
    
    // Find which player this body belongs to
    let collidedClientId = null;
    for (const clientId in otherPlayerBodies) {
      if (otherPlayerBodies[clientId] === otherBody) {
        collidedClientId = clientId;
        break;
      }
    }
    
    if (collidedClientId && room.peers && room.peers[collidedClientId]) {
      // Calculate impact velocity
      const relativeVelocity = new CANNON.Vec3();
      relativeVelocity.copy(chassisBody.velocity);
      relativeVelocity.vsub(otherBody.velocity, relativeVelocity);
      const impactSpeed = relativeVelocity.length();
      
      // Only register significant impacts
      if (impactSpeed > 10) {
        // Play collision sound or add visual effect here
        console.log(`Collision with ${room.peers[collidedClientId]?.username} at ${impactSpeed.toFixed(2)} m/s`);
        
        return {
          withClientId: collidedClientId,
          speed: impactSpeed,
          timestamp: Date.now()
        };
      }
    }
  }
  
  return null;
}

function broadcastCollision(room, collision) {
  if (room && collision) {
    room.updatePresence({
      collision: {
        withClientId: collision.withClientId,
        speed: collision.speed,
        timestamp: collision.timestamp
      }
    });
  }
}

function broadcastPlayerState(room, vehicle, chassisBody, accelerationModifier = 1, maxHeight = 0, maxAirTime = 0, currentHeight = 0) {
  if (!room || !chassisBody) return;
  
  const presenceData = {
    position: {
      x: chassisBody.position.x,
      y: chassisBody.position.y,
      z: chassisBody.position.z
    },
    quaternion: {
      x: chassisBody.quaternion.x,
      y: chassisBody.quaternion.y,
      z: chassisBody.quaternion.z,
      w: chassisBody.quaternion.w
    },
    velocity: {
      x: chassisBody.velocity.x,
      y: chassisBody.velocity.y,
      z: chassisBody.velocity.z
    },
    angularVelocity: {
      x: chassisBody.angularVelocity.x,
      y: chassisBody.angularVelocity.y,
      z: chassisBody.angularVelocity.z
    },
    maxHeight: maxHeight || 0,
    maxAirTime: maxAirTime || 0,
    currentHeight: currentHeight || 0
  };
  
  // Add wheel info if vehicle exists
  if (vehicle && vehicle.wheelInfos) {
    presenceData.wheelPositions = vehicle.wheelInfos.map(info => {
      if (info && info.worldTransform && info.worldTransform.position) {
        const pos = info.worldTransform.position;
        return { x: pos.x, y: pos.y, z: pos.z };
      }
      return { x: 0, y: 0, z: 0 };
    });
    
    presenceData.wheelQuaternions = vehicle.wheelInfos.map(info => {
      if (info && info.worldTransform && info.worldTransform.quaternion) {
        const quat = info.worldTransform.quaternion;
        return { x: quat.x, y: quat.y, z: quat.z, w: quat.w };
      }
      return { x: 0, y: 0, z: 0, w: 1 };
    });
  }
  
  // Add acceleration modifier if provided
  if (typeof accelerationModifier !== 'undefined') {
    presenceData.accelerationModifier = accelerationModifier;
  }
  
  room.updatePresence(presenceData);
}