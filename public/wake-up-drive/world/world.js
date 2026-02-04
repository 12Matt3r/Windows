import { config } from '../config.js';
import { createCollisionBody } from '../physics/physics.js';

export function setupWorld(scene, physicsWorld, renderer) {  
  // Create texture for grass
  const grassTextureLoader = new THREE.TextureLoader();
  const grassTexture = grassTextureLoader.load('https://i.imgur.com/nS4R90o.jpg');
  grassTexture.wrapS = THREE.RepeatWrapping;
  grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(10, 10);
  
  // Create ground material for physics
  const groundMaterial = new CANNON.Material("groundMaterial");
  
  return new World(scene, physicsWorld, grassTexture, groundMaterial, renderer);
}

export class World {
  constructor(scene, physicsWorld, grassTexture, groundMaterial, renderer) {
    this.scene = scene;
    this.physicsWorld = physicsWorld;
    this.grassTexture = grassTexture;
    this.groundMaterial = groundMaterial; 
    this.renderer = renderer; 
    this.tiles = {};
    this.roadSegments = {};
    this.boosts = [];
    this.doorways = [];
    this.tireMarks = [];
    
    this.tileSize = config.tileSize;
    this.maxTilesDistance = config.maxTilesDistance;
    this.doorwaySpawnFactor = 100; // One doorway per 100 units
  }
  
  update(cameraPosition) {
    this.manageTiles(cameraPosition);
    this.manageRoadSegments(cameraPosition);
    this.manageBoosts(cameraPosition);
    this.manageDoorways(cameraPosition);
    this.manageTireMarks();
  }
  
  manageTiles(cameraPosition) {
    // Create new tiles around camera
    const tileCenterX = Math.floor(cameraPosition.x / this.tileSize) * this.tileSize + this.tileSize / 2;
    const tileCenterZ = Math.floor(cameraPosition.z / this.tileSize) * this.tileSize + this.tileSize / 2;

    const tileRange = 2;
    for (let dx = -tileRange; dx <= tileRange; dx++) {
      for (let dz = -tileRange; dz <= tileRange; dz++) {
        const x = tileCenterX + dx * this.tileSize;
        const z = tileCenterZ + dz * this.tileSize;
        this.createTileIfNeeded(x, z);
      }
    }

    // Remove distant tiles
    this.removeDistantTiles(cameraPosition);
  }
  
  createTileIfNeeded(x, z) {
    const key = this.getTileKey(x, z);
    if (this.tiles[key]) return;

    // Visual ground
    const groundGeometry = new THREE.PlaneGeometry(this.tileSize, this.tileSize);
    const groundMaterialVisual = new THREE.MeshPhongMaterial({
      map: this.grassTexture, 
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterialVisual);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(x, 0, z);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Ground physics body
    const groundBody = new CANNON.Body({
      mass: 0,
      material: this.groundMaterial, 
    });
    const groundShape = new CANNON.Plane();
    groundBody.addShape(groundShape);
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    groundBody.position.set(x, 0, z);
    this.physicsWorld.addBody(groundBody);

    this.tiles[key] = { ground, groundBody, objects: [] };
    this.addObjectsToTile(x, z);
    
    // Add doorway to random tiles based on distance
    const distanceFromOrigin = Math.sqrt(x * x + z * z);
    if (Math.floor(distanceFromOrigin / this.doorwaySpawnFactor) > this.doorways.length) {
      this.addDoorwayToTile(x, z);
    }
  }
  
  removeTile(key) {
    const tile = this.tiles[key];
    if (tile) {
      this.scene.remove(tile.ground);
      this.physicsWorld.removeBody(tile.groundBody);

      // Remove all objects associated with the tile
      tile.objects.forEach(({ object, body }) => {
        this.scene.remove(object);
        if (body) {
          this.physicsWorld.removeBody(body);
        }
      });

      delete this.tiles[key];
    }
  }
  
  removeDistantTiles(cameraPosition) {
    for (const key in this.tiles) {
      const tile = this.tiles[key];
      const distance = tile.ground.position.distanceTo(cameraPosition);
      if (distance > this.maxTilesDistance) {
        this.removeTile(key);
      }
    }
  }
  
  getTileKey(x, z) {
    const tileX = Math.floor(x / this.tileSize);
    const tileZ = Math.floor(z / this.tileSize);
    return `${tileX}_${tileZ}`;
  }
  
  addObjectsToTile(x, z) {
    const distanceFromOrigin = Math.hypot(x, z);
    const distanceFactor = Math.max(1, distanceFromOrigin / 1000);

    const numTrees = 10;
    for (let i = 0; i < numTrees; i++) {
      const posX = x - this.tileSize / 2 + Math.random() * this.tileSize;
      const posZ = z - this.tileSize / 2 + Math.random() * this.tileSize;

      // Avoid placing trees on the road
      if (Math.abs(posZ) < 10) continue;

      const tree = new THREE.Group();

      const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.5, 5);
      const trunkMaterial = new THREE.MeshPhongMaterial({
        color: 0x8b4513,
      }); 
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.y = 2.5;
      trunk.castShadow = true;
      tree.add(trunk);

      const leavesGeometry = new THREE.ConeGeometry(2, 5, 8);
      const leavesMaterial = new THREE.MeshPhongMaterial({
        color: 0x006400,
      }); 
      const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
      leaves.position.y = 7.5;
      leaves.castShadow = true;
      tree.add(leaves);

      tree.position.set(posX, 0, posZ);

      this.scene.add(tree);

      // Physics body for the tree (approximate as a cylinder)
      const treeShape = new CANNON.Cylinder(0.5, 0.5, 5, 8);
      const treeBody = new CANNON.Body({ mass: 0 });
      treeBody.addShape(treeShape);
      treeBody.position.set(posX, 0, posZ);
      this.physicsWorld.addBody(treeBody);

      this.tiles[this.getTileKey(x, z)].objects.push({
        object: tree,
        body: treeBody,
      });
    }

    const numRamps = 2;
    for (let i = 0; i < numRamps; i++) {
      const posX = x - this.tileSize / 2 + Math.random() * this.tileSize;
      const posZ = z - this.tileSize / 2 + Math.random() * this.tileSize;
      const rotationY = Math.random() * Math.PI * 2;

      // Avoid placing ramps on the road
      if (Math.abs(posZ) < 10) continue;

      const ramp = this.createRamp(posX, 0.5, posZ, -Math.PI / 18, rotationY, 0);

      this.tiles[this.getTileKey(x, z)].objects.push({
        object: ramp,
        body: ramp.userData.physicsBody,
      });
    }

    const numBoosts = 20;
    for (let i = 0; i < numBoosts; i++) {
      const posX = x - this.tileSize / 2 + Math.random() * this.tileSize;
      const posZ = z - this.tileSize / 2 + Math.random() * this.tileSize;

      // Avoid placing boosts on the road
      if (Math.abs(posZ) < 10) continue;

      const boost = this.createBoost(posX, 1, posZ);

      this.tiles[this.getTileKey(x, z)].objects.push({
        object: boost,
        body: null, 
      });
    }

    // Add clouds
    const numClouds = 2;
    for (let i = 0; i < numClouds; i++) {
      const posX = x - this.tileSize / 2 + Math.random() * this.tileSize;
      const posY = 100 + Math.random() * 50; 
      const posZ = z - this.tileSize / 2 + Math.random() * this.tileSize;

      const cloud = this.createCloud(posX, posY, posZ);

      this.tiles[this.getTileKey(x, z)].objects.push({
        object: cloud,
        body: null, 
      });
    }
  }
  
  addDoorwayToTile(x, z) {
    // Choose a position away from the road
    let posX = x - this.tileSize / 2 + Math.random() * this.tileSize;
    let posZ = z - this.tileSize / 2 + Math.random() * this.tileSize;
    
    // Ensure doorway isn't on the road
    if (Math.abs(posZ) < 20) {
      posZ = posZ < 0 ? posZ - 20 : posZ + 20;
    }
    
    const rotationY = Math.random() * Math.PI * 2;
    const doorwayLevel = this.doorways.length + 1;
    
    const doorway = this.createDoorway(posX, 0, posZ, rotationY, doorwayLevel);
    this.doorways.push(doorway);
    
    return doorway;
  }
  
  createDoorway(x, y, z, rotationY, level) {
    // Create doorway frame
    const doorwayGroup = new THREE.Group();
    
    // Frame dimensions
    const width = 8;
    const height = 12;
    const depth = 1;
    
    // Create frame parts
    const frameMaterial = new THREE.MeshPhongMaterial({
      color: 0x000000,
      emissive: 0xff0000,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.9
    });
    
    // Top of frame
    const topGeometry = new THREE.BoxGeometry(width, depth, depth);
    const top = new THREE.Mesh(topGeometry, frameMaterial);
    top.position.set(0, height, 0);
    doorwayGroup.add(top);
    
    // Left pillar
    const leftGeometry = new THREE.BoxGeometry(depth, height, depth);
    const left = new THREE.Mesh(leftGeometry, frameMaterial);
    left.position.set(-width/2 + depth/2, height/2, 0);
    doorwayGroup.add(left);
    
    // Right pillar
    const rightGeometry = new THREE.BoxGeometry(depth, height, depth);
    const right = new THREE.Mesh(rightGeometry, frameMaterial);
    right.position.set(width/2 - depth/2, height/2, 0);
    doorwayGroup.add(right);
    
    // Create ghostly effect inside doorway
    const portalGeometry = new THREE.PlaneGeometry(width - 2, height - 2);
    const portalMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    
    const portal = new THREE.Mesh(portalGeometry, portalMaterial);
    portal.position.set(0, height/2, 0);
    doorwayGroup.add(portal);
    
    // Add level text
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 256;
    textCanvas.height = 64;
    const context = textCanvas.getContext('2d');
    context.fillStyle = '#FF0000';
    context.font = 'bold 40px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(`LEVEL ${level}`, 128, 32);
    
    const textTexture = new THREE.CanvasTexture(textCanvas);
    const textMaterial = new THREE.MeshBasicMaterial({
      map: textTexture,
      transparent: true,
      opacity: 0.8
    });
    
    const textGeometry = new THREE.PlaneGeometry(width, 2);
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.position.set(0, height + 2, 0);
    doorwayGroup.add(textMesh);
    
    // Position and rotate the entire doorway
    doorwayGroup.position.set(x, y, z);
    doorwayGroup.rotation.y = rotationY;
    
    // Add glowing particles around the doorway
    this.addDoorwayParticles(doorwayGroup, width, height);
    
    // Add to scene
    this.scene.add(doorwayGroup);
    
    // Store level info with the doorway
    doorwayGroup.userData.level = level;
    doorwayGroup.userData.isActive = true;
    
    return doorwayGroup;
  }
  
  addDoorwayParticles(doorwayGroup, width, height) {
    const particleCount = 50;
    const particles = new THREE.Group();
    
    for (let i = 0; i < particleCount; i++) {
      const particleGeometry = new THREE.SphereGeometry(0.1, 8, 8);
      const particleMaterial = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        transparent: true,
        opacity: Math.random() * 0.5 + 0.3
      });
      
      const particle = new THREE.Mesh(particleGeometry, particleMaterial);
      
      // Position particles around the doorway frame
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 1 + (width / 2);
      const heightPos = Math.random() * height;
      
      particle.position.set(
        radius * Math.cos(angle),
        heightPos,
        radius * Math.sin(angle)
      );
      
      // Add animation data to the particle
      particle.userData = {
        originalPosition: particle.position.clone(),
        speed: Math.random() * 0.02 + 0.01,
        time: Math.random() * Math.PI * 2
      };
      
      particles.add(particle);
    }
    
    doorwayGroup.add(particles);
    doorwayGroup.userData.particles = particles;
  }
  
  createRamp(posX, posY, posZ, rotationX, rotationY, rotationZ) {
    const rampGeometry = new THREE.BoxGeometry(20, 1, 50);
    const rampMaterial = new THREE.MeshPhongMaterial({ color: 0x8b4513 });
    const ramp = new THREE.Mesh(rampGeometry, rampMaterial);
    ramp.castShadow = true;
    ramp.receiveShadow = true;
    ramp.rotation.set(rotationX, rotationY, rotationZ);
    ramp.position.set(posX, posY, posZ);
    this.scene.add(ramp);

    // Physics body for ramp
    const rampShape = new CANNON.Box(new CANNON.Vec3(10, 0.5, 25));
    const rampBody = new CANNON.Body({ mass: 0 });
    rampBody.addShape(rampShape);
    rampBody.position.set(posX, posY, posZ);
    rampBody.quaternion.setFromEuler(rotationX, rotationY, rotationZ);
    this.physicsWorld.addBody(rampBody);

    // Store a reference to the physics body in the ramp mesh
    ramp.userData.physicsBody = rampBody;

    return ramp;
  }
  
  createBoost(x, y, z) {
    const boostGeometry = new THREE.SphereGeometry(1, 16, 16); 
    const boostMaterial = new THREE.MeshPhongMaterial({
      color: 0xffff00,
      emissive: 0xffff00,
    });
    const boost = new THREE.Mesh(boostGeometry, boostMaterial);
    boost.position.set(x, y, z);
    boost.castShadow = true;
    this.scene.add(boost);
    this.boosts.push(boost);

    return boost;
  }
  
  createCloud(x, y, z) {
    const cloud = new THREE.Group();

    const cloudMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
    });

    const numParticles = 5 + Math.floor(Math.random() * 5);

    for (let i = 0; i < numParticles; i++) {
      const geometry = new THREE.SphereGeometry(
        Math.random() * 5 + 5,
        16,
        16
      );
      const mesh = new THREE.Mesh(geometry, cloudMaterial);
      mesh.position.set(
        Math.random() * 10 - 5,
        Math.random() * 5,
        Math.random() * 10 - 5
      );
      cloud.add(mesh);
    }

    cloud.position.set(x, y, z);
    this.scene.add(cloud);

    return cloud;
  }
  
  manageDoorways(cameraPosition) {
    // Animate doorway particles
    this.doorways.forEach(doorway => {
      if (doorway.userData.particles) {
        doorway.userData.particles.children.forEach(particle => {
          const data = particle.userData;
          data.time += data.speed;
          
          // Oscillate particles around their original positions
          particle.position.x = data.originalPosition.x + Math.sin(data.time) * 0.5;
          particle.position.y = data.originalPosition.y + Math.cos(data.time) * 0.5;
          particle.position.z = data.originalPosition.z + Math.sin(data.time + Math.PI/2) * 0.5;
          
          // Pulse opacity
          particle.material.opacity = (Math.sin(data.time) * 0.3 + 0.7) * 0.5;
        });
      }
    });
    
    // Remove distant doorways
    for (let i = this.doorways.length - 1; i >= 0; i--) {
      const doorway = this.doorways[i];
      const distance = doorway.position.distanceTo(cameraPosition);
      if (distance > this.maxTilesDistance * 2) {
        this.scene.remove(doorway);
        this.doorways.splice(i, 1);
      }
    }
  }
  
  manageRoadSegments(cameraPosition) {
    const roadIndex = Math.floor(cameraPosition.x / config.roadLength);
    const roadRange = 5;
    for (let i = roadIndex - roadRange; i <= roadIndex + roadRange; i++) {
      this.createRoadSegmentIfNeeded(i);
    }

    this.removeDistantRoadSegments(cameraPosition);
  }
  
  createRoadSegmentIfNeeded(index) {
    if (this.roadSegments[index]) return;

    // Create road texture
    const roadTexture = this.createRoadTexture();

    const roadGeometry = new THREE.PlaneGeometry(config.roadLength, 20);
    const roadMaterialVisual = new THREE.MeshPhongMaterial({
      map: roadTexture,
    });
    const road = new THREE.Mesh(roadGeometry, roadMaterialVisual);
    road.rotation.x = -Math.PI / 2;
    road.position.set(index * config.roadLength, 0.02, 0);
    road.receiveShadow = true;
    this.scene.add(road);

    // Road physics body
    const roadBody = new CANNON.Body({
      mass: 0,
      material: this.groundMaterial, 
    });
    const roadShape = new CANNON.Box(
      new CANNON.Vec3(config.roadLength / 2, 0.1, 10)
    );
    roadBody.addShape(roadShape);
    roadBody.position.set(index * config.roadLength, 0.02, 0);
    this.physicsWorld.addBody(roadBody);

    this.roadSegments[index] = { road, roadBody };

    // Place boosts on the road segment
    const numBoosts = 2;
    for (let i = 0; i < numBoosts; i++) {
      const posX =
        index * config.roadLength + (Math.random() * config.roadLength - config.roadLength / 2);
      const posZ = (Math.random() - 0.5) * 10; 
      this.createBoost(posX, 1, posZ);
    }
  }
  
  createRoadTexture() {
    const roadCanvas = document.createElement("canvas");
    roadCanvas.width = roadCanvas.height = 64;
    const ctx = roadCanvas.getContext("2d");

    ctx.fillStyle = "#696969";
    ctx.fillRect(0, 0, 64, 64);

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(64, 32);
    ctx.stroke();

    const roadTexture = new THREE.CanvasTexture(roadCanvas);
    roadTexture.wrapS = roadTexture.wrapT = THREE.RepeatWrapping;
    roadTexture.repeat.set(100, 1);
    if (this.renderer) {
      roadTexture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    }
    roadTexture.minFilter = THREE.LinearMipMapLinearFilter;
    roadTexture.magFilter = THREE.LinearFilter;

    return roadTexture;
  }
  
  removeRoadSegment(index) {
    const segment = this.roadSegments[index];
    if (segment) {
      this.scene.remove(segment.road);
      this.physicsWorld.removeBody(segment.roadBody);
      delete this.roadSegments[index];
    }
  }
  
  removeDistantRoadSegments(cameraPosition) {
    for (const index in this.roadSegments) {
      const segment = this.roadSegments[index];
      const distance = Math.abs(
        segment.road.position.x - cameraPosition.x
      );
      if (distance > this.maxTilesDistance * 2) {
        this.removeRoadSegment(index);
      }
    }
  }
  
  manageBoosts(cameraPosition) {
    for (let i = this.boosts.length - 1; i >= 0; i--) {
      const boost = this.boosts[i];
      const distance = boost.position.distanceTo(cameraPosition);
      if (distance > this.maxTilesDistance) {
        this.scene.remove(boost);
        this.boosts.splice(i, 1);
      }
    }
  }
  
  manageTireMarks() {
    const maxTireMarks = 500;
    if (this.tireMarks.length > maxTireMarks) {
      const oldTireMark = this.tireMarks.shift();
      this.scene.remove(oldTireMark);
    }
  }
}