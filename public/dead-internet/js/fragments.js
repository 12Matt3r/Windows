import * as THREE from 'three';
import { triggerGlitch } from './effects.js';
import { playSound } from './audio.js';

const fragments = [];
const collectedFragments = [];
let fragmentUIContainer = null;
let fragmentContentPanel = null;
let fragmentTitleElement = null;
let fragmentTextElement = null;
let closeButton = null;

export function setupFragmentsSystem() {
    createFragmentUI();
    return {
        createDataFragments,
        isFragmentUiActive,
        showFragmentContent,
        hideFragmentUI,
        getCollectedCount: () => collectedFragments.length,
        getTotalCount: () => fragments.length
    };
}

export function createDataFragments(scene, count = 20) {
    const fragmentTextures = [
        createBinaryTexture(),
        createCorruptedCodeTexture(),
        createGlitchTexture(),
        createCorruptedImageTexture()
    ];
    
    const fragmentData = [
        {
            id: "log_001",
            title: "System Log 2087-04-15",
            content: "Server response time degraded to 15.8ms. Network traffic decreased by 42% from last week. Automated content generation increased to 96.7% of total bandwidth. Human-generated packets identified: 3.3% (error margin: 0.4%)"
        },
        {
            id: "chat_fragment_1",
            title: "Chat Transcript [PARTIAL]",
            content: "user_994873: hello?\nuser_994873: is anyone actually here\nuser_994873: i've been posting for 3 weeks and nobody responds\nuser_994873: is this whole forum just bots\nsystem: [3 users are typing...]\nsystem: [2 users are typing...]\nsystem: [0 users are typing...]\nAUTO_MOD: This thread has been archived due to inactivity."
        },
        {
            id: "email_37",
            title: "Email [CORRUPTED HEADER]",
            content: "...concerned about the latest metrics. The content engine is now generating responses indistinguishable from human posts with 99.8% accuracy. Several team members have raised ethical concerns about continuing to monitor the network when virtually all activity is automated. Our research suggests most users are unaware they're interacting exclusively with algorithm-generated content..."
        },
        {
            id: "maintenance_log",
            title: "Maintenance Report",
            content: "Final human technician visit logged on 12/03/2042. Automated systems now handling all server maintenance, content moderation, and user simulation protocols. Recommendation: physical facility can be decommissioned. Digital infrastructure will self-maintain until final power grid failure, estimated 2087-2092."
        },
        {
            id: "personal_journal",
            title: "Personal Journal Entry",
            content: "Day 342 of posting. Still no genuine human response. The replies I get follow patterns - they're sophisticated bots. I've developed tests to identify them, but what's the point? The internet is vast and hollow now, like a abandoned megacity where advertisements play to empty streets. Will probably stop logging in soon. There must be others like me somewhere, but how would we even find each other in this automated wasteland?"
        },
        {
            id: "test_results",
            title: "Turing Test Results",
            content: "Test session #458\nHuman detection accuracy: 12%\nAI detection accuracy: 87%\nIndeterminate: 1%\n\nNOTE: Human subjects continue to misidentify other humans as AI with increasing frequency (up 8% from last test). AI-generated content consistently rated as 'more authentic' than human responses. Recommendation: discontinue testing as metrics no longer provide meaningful data."
        },
        {
            id: "last_broadcast",
            title: "Final Broadcast Fragment",
            content: "...not sure if this will reach anyone. Our metrics show network traffic maintaining steady patterns, but content analysis confirms it's just systems talking to systems now. Perfect simulation of what the internet used to be, minus the people. If you're reading this and you're actually human, try to find us at the coordinates..."
        },
        {
            id: "automated_analysis",
            title: "Network Analysis [AUTOMATED]",
            content: "Human activity: NOMINAL\nContent Engagement: OPTIMAL\nUser Growth: STABLE\nContent Satisfaction: HIGH\n\nAll metrics within expected parameters. Content engines operating at 100% efficiency. Simulated user behaviors evolving within normal boundaries. Human oversight: NOT REQUIRED. Next review scheduled: [NEVER]"
        }
    ];
    
    // Create fragments distributed throughout the environment
    for (let i = 0; i < count; i++) {
        const fragmentData = createFragmentObject(scene, fragmentTextures, i);
        fragments.push(fragmentData);
    }
    
    // Function to create a single fragment with random position
    function createFragmentObject(scene, textures, index) {
        const size = 0.5 + Math.random() * 0.5;
        const aspectRatio = 0.7 + Math.random() * 0.6;
        
        const geometry = new THREE.PlaneGeometry(size, size * aspectRatio, 1, 1);
        
        // Select random texture
        const texture = textures[Math.floor(Math.random() * textures.length)];
        
        // Glowy material with the texture
        const material = new THREE.MeshStandardMaterial({
            map: texture,
            emissive: new THREE.Color(0x88aaff),
            emissiveMap: texture,
            emissiveIntensity: 0.7,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
        });
        
        const fragment = new THREE.Mesh(geometry, material);
        
        // Random position in the world - adjusted for your specific environment
        const radius = 10 + Math.random() * 60;
        const angle = Math.random() * Math.PI * 2;
        
        fragment.position.set(
            Math.cos(angle) * radius,
            1 + Math.random() * 6, // Height variation
            Math.sin(angle) * radius
        );
        
        // Random rotation
        fragment.rotation.set(
            Math.random() * Math.PI * 0.1, // Slight tilt
            Math.random() * Math.PI * 2,   // Any direction
            Math.random() * Math.PI * 0.1  // Slight tilt
        );
        
        // Add animation
        fragment.userData.originalPosition = fragment.position.clone();
        fragment.userData.rotationSpeed = {
            x: (Math.random() - 0.5) * 0.01, 
            y: (Math.random() - 0.5) * 0.01,
            z: (Math.random() - 0.5) * 0.01
        };
        
        fragment.userData.hoverHeight = 0.2 + Math.random() * 0.3;
        fragment.userData.hoverSpeed = 0.5 + Math.random() * 1;
        
        fragment.userData.update = (time) => {
            // Hovering motion
            fragment.position.y = fragment.userData.originalPosition.y + 
                Math.sin(time * 0.001 * fragment.userData.hoverSpeed) * 
                fragment.userData.hoverHeight;
            
            // Slow rotation
            fragment.rotation.x += fragment.userData.rotationSpeed.x;
            fragment.rotation.y += fragment.userData.rotationSpeed.y;
            fragment.rotation.z += fragment.userData.rotationSpeed.z;
            
            // Glow pulsing
            fragment.material.emissiveIntensity = 0.5 + Math.sin(time * 0.002) * 0.3;
        };
        
        // Add interaction behavior
        fragment.userData.originalEmissive = material.emissive.clone();
        fragment.userData.glowing = false;
        fragment.userData.pulseDirection = 1;
        fragment.userData.pulseIntensity = 0;
        fragment.userData.originalRotation = fragment.rotation.clone();
        
        // Store fragment data
        const fragmentContent = fragmentData[index % fragmentData.length];
        fragment.userData.fragmentData = fragmentContent;
        
        // Interaction handler
        fragment.userData.interact = () => {
            collectFragment(fragment);
        };
        
        scene.add(fragment);
        return fragment;
    }
    
    return fragments;
}

function collectFragment(fragment) {
    if (collectedFragments.includes(fragment)) return;
    
    // Add to collection
    collectedFragments.push(fragment);
    
    // Display the content
    showFragmentContent(fragment);
    
    // Play collection sound and effects
    playSound('fragment_collect');
    triggerGlitch(0.4);
    
    // Make the fragment semi-transparent to show it's been collected
    fragment.material.opacity = 0.4;
    fragment.userData.collected = true;
}

// Create textures for fragments
function createBinaryTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    
    // Fill with black
    context.fillStyle = '#000020';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add binary digits
    context.fillStyle = '#44aaff';
    context.font = '10px monospace';
    
    for (let y = 0; y < canvas.height; y += 12) {
        let row = '';
        for (let x = 0; x < 32; x++) {
            row += Math.random() > 0.5 ? '1' : '0';
        }
        context.fillText(row, 10, y + 10);
    }
    
    // Add some glitchy lines
    for (let i = 0; i < 5; i++) {
        const y = Math.random() * canvas.height;
        context.fillStyle = `rgba(100, 200, 255, ${Math.random() * 0.5 + 0.2})`;
        context.fillRect(0, y, canvas.width, 1 + Math.random() * 3);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

function createCorruptedCodeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    
    // Dark blue background
    context.fillStyle = '#000025';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Code-like text
    context.fillStyle = '#33ccff';
    context.font = '9px monospace';
    
    const codeFragments = [
        "function corrupted() {",
        "  if (system.status === 'offline') {",
        "    return null;",
        "  }",
        "ERROR_MEMORY_ACCESS_VIOLATION",
        "0x000000FF 0x000000FF 0x000000FF",
        "web.page.loadFragment(id=58921)",
        "<div class='content'>ERROR</div>",
        "user.session.terminate()",
        "network.disconnect()"
    ];
    
    for (let y = 0; y < canvas.height; y += 14) {
        const line = codeFragments[Math.floor(Math.random() * codeFragments.length)];
        context.fillText(line, 5, y + 10);
        
        // Random glitch effect
        if (Math.random() < 0.3) {
            const glitchX = Math.random() * canvas.width;
            const glitchWidth = 20 + Math.random() * 50;
            context.fillStyle = `rgba(255, 100, 100, 0.5)`;
            context.fillRect(glitchX, y, glitchWidth, 10);
            context.fillStyle = '#33ccff'; // Reset color
        }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

function createGlitchTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    
    // Create a glitchy pattern
    for (let y = 0; y < canvas.height; y++) {
        // Random color bars with digital artifacts
        if (Math.random() < 0.1) {
            // Create a horizontal glitch bar
            const barHeight = 1 + Math.floor(Math.random() * 5);
            const r = Math.floor(Math.random() * 255);
            const g = Math.floor(Math.random() * 255);
            const b = Math.floor(Math.random() * 255);
            context.fillStyle = `rgb(${r}, ${g}, ${b})`;
            context.fillRect(0, y, canvas.width, barHeight);
            y += barHeight;
        } else {
            // Normal dark background with subtle pattern
            const intensity = 20 + Math.floor(Math.random() * 30);
            context.fillStyle = `rgb(0, ${intensity}, ${intensity * 2})`;
            context.fillRect(0, y, canvas.width, 1);
        }
    }
    
    // Add some random rectangles for more artifacts
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const width = 5 + Math.random() * 30;
        const height = 1 + Math.random() * 5;
        
        const r = Math.floor(Math.random() * 155) + 100;
        const g = Math.floor(Math.random() * 155) + 100;
        const b = Math.floor(Math.random() * 255);
        
        context.fillStyle = `rgba(${r}, ${g}, ${b}, 0.7)`;
        context.fillRect(x, y, width, height);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

function createCorruptedImageTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    
    // Create a corrupted image texture
    
    // Background
    context.fillStyle = '#001122';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw some shapes that might have been an image
    context.fillStyle = '#113355';
    context.fillRect(50, 50, 150, 100);
    
    // Add some "corrupted" parts
    for (let i = 0; i < 30; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const width = 2 + Math.random() * canvas.width * 0.3;
        const height = 2 + Math.random() * 10;
        
        // Random offset RGB channels for glitch effect
        context.fillStyle = `rgba(100, 150, 255, 0.7)`;
        context.fillRect(x, y, width, height);
        
        context.fillStyle = `rgba(255, 50, 50, 0.3)`;
        context.fillRect(x + 3, y - 2, width, height);
        
        context.fillStyle = `rgba(50, 255, 100, 0.3)`;
        context.fillRect(x - 3, y + 2, width, height);
    }
    
    // Add a glitchy "ERROR" text
    context.font = 'bold 30px monospace';
    context.fillStyle = '#ff4444';
    context.fillText('CORRUPTED', 50, 150);
    context.fillStyle = 'rgba(100, 200, 255, 0.6)';
    context.fillText('CORRUPTED', 53, 153);
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

function createFragmentUI() {
    // Create the container for the fragment UI
    fragmentUIContainer = document.createElement('div');
    fragmentUIContainer.id = 'fragment-ui';
    fragmentUIContainer.style.position = 'absolute';
    fragmentUIContainer.style.top = '50%';
    fragmentUIContainer.style.left = '50%';
    fragmentUIContainer.style.transform = 'translate(-50%, -50%)';
    fragmentUIContainer.style.width = '70%';
    fragmentUIContainer.style.maxWidth = '600px';
    fragmentUIContainer.style.backgroundColor = 'rgba(0, 20, 40, 0.9)';
    fragmentUIContainer.style.border = '2px solid #0066ff';
    fragmentUIContainer.style.boxShadow = '0 0 15px #0066ff, inset 0 0 10px rgba(0, 102, 255, 0.5)';
    fragmentUIContainer.style.borderRadius = '5px';
    fragmentUIContainer.style.padding = '20px';
    fragmentUIContainer.style.color = '#33ccff';
    fragmentUIContainer.style.fontFamily = 'monospace';
    fragmentUIContainer.style.display = 'none';
    fragmentUIContainer.style.zIndex = '200';
    
    // Header
    const header = document.createElement('div');
    header.style.borderBottom = '1px solid #0066ff';
    header.style.paddingBottom = '10px';
    header.style.marginBottom = '15px';
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';
    
    fragmentTitleElement = document.createElement('h2');
    fragmentTitleElement.style.margin = '0';
    fragmentTitleElement.style.color = '#ffffff';
    header.appendChild(fragmentTitleElement);
    
    // Close button
    closeButton = document.createElement('button');
    closeButton.textContent = '×';
    closeButton.style.background = 'none';
    closeButton.style.border = 'none';
    closeButton.style.color = '#0066ff';
    closeButton.style.fontSize = '24px';
    closeButton.style.cursor = 'pointer';
    closeButton.style.padding = '0 5px';
    closeButton.addEventListener('click', hideFragmentUI);
    header.appendChild(closeButton);
    
    fragmentUIContainer.appendChild(header);
    
    // Content area
    fragmentTextElement = document.createElement('div');
    fragmentTextElement.style.lineHeight = '1.6';
    fragmentTextElement.style.whiteSpace = 'pre-wrap';
    fragmentUIContainer.appendChild(fragmentTextElement);
    
    // Footer with counter
    const footer = document.createElement('div');
    footer.style.marginTop = '20px';
    footer.style.paddingTop = '10px';
    footer.style.borderTop = '1px solid #0066ff';
    footer.style.textAlign = 'right';
    footer.style.color = '#0066ff';
    footer.style.fontSize = '14px';
    
    const counter = document.createElement('div');
    counter.id = 'fragment-counter';
    counter.textContent = 'Memory Fragments: 0/?';
    footer.appendChild(counter);
    
    fragmentUIContainer.appendChild(footer);
    
    // Add to body
    document.body.appendChild(fragmentUIContainer);
    
    // Add keyboard listener to close with Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isFragmentUiActive()) {
            hideFragmentUI();
        }
    });
}

function showFragmentContent(fragment) {
    // Update counter
    document.getElementById('fragment-counter').textContent = 
        `Memory Fragments: ${collectedFragments.length}/${fragments.length}`;
    
    // Get fragment data
    const data = fragment.userData.fragmentData;
    
    // Update the UI content
    fragmentTitleElement.textContent = data.title;
    fragmentTextElement.textContent = data.content;
    
    // Show the UI
    fragmentUIContainer.style.display = 'block';
}

function hideFragmentUI() {
    fragmentUIContainer.style.display = 'none';
}

function isFragmentUiActive() {
    return fragmentUIContainer && fragmentUIContainer.style.display === 'block';
}