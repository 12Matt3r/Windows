export function createVehicle(world, materials, scene) {
  const chassisBody = createChassisBody();
  const vehicle = setupVehicle(chassisBody, materials);
  const wheels = createWheels(vehicle, scene);
  
  // Create the visual body of the car
  const carGeometry = new THREE.BoxGeometry(2, 0.5, 4);
  const carMaterial = new THREE.MeshPhongMaterial({
    color: 0x3366ff,
    emissive: 0x3366ff,
    emissiveIntensity: 0.3,
    specular: 0xffffff,
    shininess: 90
  });
  
  const carMesh = new THREE.Mesh(carGeometry, carMaterial);
  carMesh.castShadow = true;
  carMesh.receiveShadow = true;
  
  // Add car roof for better visibility
  const roofGeometry = new THREE.BoxGeometry(1.5, 0.4, 2);
  const roof = new THREE.Mesh(roofGeometry, carMaterial);
  roof.position.set(0, 0.45, 0);
  carMesh.add(roof);
  
  // Add headlights
  const headlightGeometry = new THREE.SphereGeometry(0.2, 16, 16);
  const headlightMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    emissive: 0xffffcc,
    emissiveIntensity: 1
  });
  
  const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
  leftHeadlight.position.set(-0.6, 0, 1.9);
  carMesh.add(leftHeadlight);
  
  const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
  rightHeadlight.position.set(0.6, 0, 1.9);
  carMesh.add(rightHeadlight);
  
  scene.add(carMesh);
  
  world.addBody(chassisBody);
  vehicle.addToWorld(world);
  
  return { vehicle, chassisBody, wheels, carMesh };
}

function createChassisBody() {
  const chassisShape = new CANNON.Box(new CANNON.Vec3(1, 0.25, 2));
  const chassisBody = new CANNON.Body({ mass: 300 });
  chassisBody.addShape(chassisShape);
  chassisBody.position.set(0, 1, 0);
  chassisBody.angularVelocity.set(0, 0, 0);
  chassisBody.angularDamping = 0.9;
  chassisBody.linearDamping = 0.0;
  
  return chassisBody;
}

function setupVehicle(chassisBody, materials) {
  const vehicle = new CANNON.RaycastVehicle({
    chassisBody,
    indexRightAxis: 0,
    indexUpAxis: 1,
    indexForwardAxis: 2,
  });

  const wheelOptions = createWheelOptions(materials.wheelMaterial);
  const wheelPositions = [
    [-0.9, 0, 1.5],   // Front left
    [0.9, 0, 1.5],    // Front right
    [-0.9, 0, -1.5],  // Back left
    [0.9, 0, -1.5],   // Back right
  ];

  wheelPositions.forEach((position, index) => {
    const options = { ...wheelOptions };
    options.chassisConnectionPointLocal.set(...position);
    options.isFrontWheel = index < 2;
    vehicle.addWheel(options);
  });

  return vehicle;
}

function createWheelOptions(wheelMaterial) {
  return {
    radius: 0.4,
    directionLocal: new CANNON.Vec3(0, -1, 0),
    suspensionStiffness: 80,
    suspensionRestLength: 0.4,
    frictionSlip: 5,
    dampingRelaxation: 5.5,
    dampingCompression: 6.4,
    maxSuspensionForce: 500000,
    rollInfluence: 0.01,
    axleLocal: new CANNON.Vec3(-1, 0, 0),
    chassisConnectionPointLocal: new CANNON.Vec3(),
    maxSuspensionTravel: 0.4,
    customSlidingRotationalSpeed: -30,
    useCustomSlidingRotationalSpeed: true,
    material: wheelMaterial
  };
}

export function updateVehicle(vehicleObj, actions, accelerationModifier) {
  // Defensive check for null
  if (!vehicleObj || !actions) return;
  
  // Check if we have the wrapper object or direct vehicle instance
  const vehicle = vehicleObj.vehicle || vehicleObj;
  
  // Make sure we have a valid vehicle with the required methods
  if (!vehicle || typeof vehicle.setSteeringValue !== 'function') {
    console.error("Invalid vehicle object or missing setSteeringValue method");
    return;
  }
  
  const maxSteerVal = 0.5; // Use the value from config.js
  const maxForce = 500; // Use the value from config.js
  
  // Steering
  const steer = actions.left ? maxSteerVal : actions.right ? -maxSteerVal : 0;
  vehicle.setSteeringValue(steer, 0);
  vehicle.setSteeringValue(steer, 1);
  
  // Get vehicle speed
  const chassisBody = vehicle.chassisBody;
  if (!chassisBody) {
    console.error("Vehicle missing chassisBody");
    return;
  }
  
  const localVelocity = new CANNON.Vec3();
  chassisBody.vectorToLocalFrame(chassisBody.velocity, localVelocity);
  const forwardSpeed = localVelocity.z;
  
  // Handle acceleration and braking
  handleDriving(vehicle, actions, forwardSpeed, maxForce, accelerationModifier);
}

function handleDriving(vehicle, actions, forwardSpeed, maxForce, accelerationModifier) {
  let force = 0;
  
  if (actions.accelerate) {
    vehicle.setBrake(0, 0);
    vehicle.setBrake(0, 1);
    vehicle.setBrake(0, 2);
    vehicle.setBrake(0, 3);

    force = -maxForce * accelerationModifier;
  } else if (actions.brake) {
    if (forwardSpeed > 0) {
      const scaledBrakeForce = 20 * accelerationModifier; 
      vehicle.setBrake(scaledBrakeForce, 0);
      vehicle.setBrake(scaledBrakeForce, 1);
      vehicle.setBrake(scaledBrakeForce, 2);
      vehicle.setBrake(scaledBrakeForce, 3);
    } else {
      force = maxForce * accelerationModifier;
      vehicle.setBrake(0, 0);
      vehicle.setBrake(0, 1);
      vehicle.setBrake(0, 2);
      vehicle.setBrake(0, 3);
    }
  } else {
    force = 0;
    vehicle.setBrake(0.5, 0);
    vehicle.setBrake(0.5, 1);
    vehicle.setBrake(0.5, 2);
    vehicle.setBrake(0.5, 3);
  }

  vehicle.applyEngineForce(force, 0);
  vehicle.applyEngineForce(force, 1);
  vehicle.applyEngineForce(force, 2);
  vehicle.applyEngineForce(force, 3);
}

function createWheels(vehicle, scene) {
  const wheelMaterialVisual = new THREE.MeshPhongMaterial({
    color: 0x000000,
  });
  const wheelGeometry = new THREE.CylinderGeometry(
    0.4,
    0.4,
    0.2,
    16
  );
  const wheelVisuals = [];

  vehicle.wheelInfos.forEach((wheel) => {
    const wheelMesh = new THREE.Mesh(wheelGeometry, wheelMaterialVisual);
    wheelMesh.rotation.z = Math.PI / 2;
    wheelMesh.castShadow = true;
    scene.add(wheelMesh);
    wheelVisuals.push(wheelMesh);
  });

  return wheelVisuals;
}