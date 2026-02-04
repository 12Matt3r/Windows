export function setupPhysics(scene) {
  const world = new CANNON.World();
  world.gravity.set(0, -9.82, 0);
  world.broadphase = new CANNON.NaiveBroadphase();
  world.solver.iterations = 10;

  const materials = createMaterials(world);
  const vehicle = createVehicle(world, materials, scene);

  return { world, vehicle, chassisBody: vehicle.chassisBody };
}

function createMaterials(world) {
  const groundMaterial = new CANNON.Material("groundMaterial");
  const wheelMaterial = new CANNON.Material("wheelMaterial");
  
  const wheelGroundContactMaterial = new CANNON.ContactMaterial(
    wheelMaterial,
    groundMaterial,
    {
      friction: 0.3,
      restitution: 0,
      contactEquationStiffness: 1000,
    }
  );
  
  world.addContactMaterial(wheelGroundContactMaterial);
  
  return { groundMaterial, wheelMaterial, wheelGroundContactMaterial };
}

import { createVehicle } from '../vehicles/vehicle.js';

export function createCollisionBody(shape, options = {}) {
  const defaults = {
    mass: 0,
    material: null,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 }
  };
  
  const settings = { ...defaults, ...options };
  
  const body = new CANNON.Body({
    mass: settings.mass,
    material: settings.material
  });
  
  body.addShape(shape);
  body.position.set(settings.position.x, settings.position.y, settings.position.z);
  body.quaternion.set(
    settings.quaternion.x,
    settings.quaternion.y,
    settings.quaternion.z,
    settings.quaternion.w
  );
  
  return body;
}