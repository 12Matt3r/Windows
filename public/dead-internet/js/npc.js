import * as THREE from 'three';

let activeNPC = null;
let dialogueSystem = null;

export function createGhostlyNPC(scene, dialogueHandler) {
    dialogueSystem = dialogueHandler;
    
    // Create a humanoid figure using simple geometries
    const group = new THREE.Group();
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.25, 8, 8);
    const bodyGeometry = new THREE.CylinderGeometry(0.2, 0.15, 0.8, 8);
    const armGeometry = new THREE.CylinderGeometry(0.07, 0.05, 0.6, 8);
    const legGeometry = new THREE.CylinderGeometry(0.09, 0.07, 0.8, 8);
    
    // Ghostly material with wireframe and transparency
    const ghostMaterial = new THREE.MeshStandardMaterial({
        color: 0x4488ff,
        emissive: 0x4488ff,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.6,
        wireframe: true
    });
    
    // Secondary material for solid parts
    const innerMaterial = new THREE.MeshStandardMaterial({
        color: 0x4488ff,
        emissive: 0x4488ff,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.3
    });
    
    // Create humanoid parts
    const head = new THREE.Mesh(headGeometry, ghostMaterial);
    head.position.y = 1.7;
    
    const innerHead = new THREE.Mesh(headGeometry.clone().scale(0.8, 0.8, 0.8), innerMaterial);
    head.add(innerHead);
    
    const body = new THREE.Mesh(bodyGeometry, ghostMaterial);
    body.position.y = 1.15;
    
    const innerBody = new THREE.Mesh(bodyGeometry.clone().scale(0.8, 1, 0.8), innerMaterial);
    body.add(innerBody);
    
    // Arms
    const leftArm = new THREE.Mesh(armGeometry, ghostMaterial);
    leftArm.position.set(0.35, 1.2, 0);
    leftArm.rotation.z = -Math.PI / 4;
    
    const rightArm = new THREE.Mesh(armGeometry, ghostMaterial);
    rightArm.position.set(-0.35, 1.2, 0);
    rightArm.rotation.z = Math.PI / 4;
    
    // Legs
    const leftLeg = new THREE.Mesh(legGeometry, ghostMaterial);
    leftLeg.position.set(0.15, 0.4, 0);
    
    const rightLeg = new THREE.Mesh(legGeometry, ghostMaterial);
    rightLeg.position.set(-0.15, 0.4, 0);
    
    // Add everything to the group
    group.add(head);
    group.add(body);
    group.add(leftArm);
    group.add(rightArm);
    group.add(leftLeg);
    group.add(rightLeg);
    
    // Add glow effect
    const glowGeometry = new THREE.SphereGeometry(0.8, 16, 16);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x88aaff,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide
    });
    
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.scale.set(2, 3, 2);
    glow.position.y = 1;
    group.add(glow);
    
    // Position in a specific room - using the archive room
    // Note: these coordinates need to match one of your room locations
    group.position.set(-25, 2, -30);
    
    // Facing away initially
    group.rotation.y = Math.PI;
    
    // Add hover animation
    group.userData.update = (time) => {
        // Gentle hovering
        group.position.y = 2 + Math.sin(time * 0.001) * 0.2;
        
        // Subtle rotation
        group.rotation.y = Math.PI + Math.sin(time * 0.0005) * 0.2;
        
        // Arms slightly moving
        leftArm.rotation.z = -Math.PI / 4 + Math.sin(time * 0.0015) * 0.1;
        rightArm.rotation.z = Math.PI / 4 - Math.sin(time * 0.0015) * 0.1;
        
        // Glowing effect pulse
        glow.material.opacity = 0.2 + Math.sin(time * 0.002) * 0.1;
        ghostMaterial.emissiveIntensity = 0.2 + Math.sin(time * 0.001) * 0.1;
    };
    
    // Add to scene
    scene.add(group);
    
    // Make the NPC interactive
    group.userData.originalEmissive = ghostMaterial.emissive.clone();
    group.userData.glowing = false;
    group.userData.pulseDirection = 1;
    group.userData.pulseIntensity = 0;
    group.userData.originalRotation = group.rotation.clone();
    
    // Add interaction behavior
    group.userData.interact = () => {
        if (dialogueSystem) {
            dialogueSystem.startDialogue("ai_entity");
        }
    };
    
    activeNPC = group;
    return group;
}

export function updateNPC(time) {
    if (activeNPC && activeNPC.userData.update) {
        activeNPC.userData.update(time);
    }
}