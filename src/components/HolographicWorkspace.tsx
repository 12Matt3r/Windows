import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text } from '@react-three/drei';
import * as THREE from 'three';

interface Window3D {
  id: string;
  title: string;
  position: [number, number, number];
  color: string;
}

const WindowCard = ({ window3d, onClick }: { window3d: Window3D; onClick: () => void }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      if (hovered) {
        meshRef.current.scale.lerp(new THREE.Vector3(1.1, 1.1, 1.1), 0.1);
      } else {
        meshRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      }
    }
  });

  return (
    <group position={window3d.position}>
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[2, 1.5, 0.1]} />
        <meshStandardMaterial
          {...({ color: hovered ? '#60a5fa' : window3d.color } as any)}
          {...({ emissive: hovered ? '#3b82f6' : '#000000' } as any)}
          {...({ emissiveIntensity: hovered ? 0.5 : 0 } as any)}
          {...({ metalness: 0.5 } as any)}
          {...({ roughness: 0.2 } as any)}
        />
      </mesh>
      <Text
        position={[0, 0, 0.06]}
        fontSize={0.15}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {window3d.title}
      </Text>
      {/* Glow effect */}
      {hovered && (
        <pointLight position={[0, 0, 0.5]} intensity={1} distance={3} color="#60a5fa" />
      )}
    </group>
  );
};

const ParticleField = () => {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 1000;

  const particles = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    particles[i] = (Math.random() - 0.5) * 20;
  }

  useFrame(({ clock }) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          {...({ attach: "attributes-position", count, array: particles, itemSize: 3 } as any)}
        />
      </bufferGeometry>
      <pointsMaterial {...({ size: 0.02, color: "#a78bfa", transparent: true, opacity: 0.6 } as any)} />
    </points>
  );
};

const HolographicWorkspace = ({ onWindowClick }: { onWindowClick?: (windowId: string) => void }) => {
  const [mode, setMode] = useState<'orbit' | 'grid' | 'sphere'>('orbit');
  const [showParticles, setShowParticles] = useState(true);

  // Sample 3D windows arrangement
  const [windows3D, setWindows3D] = useState<Window3D[]>([
    { id: '1', title: 'My Computer', position: [-3, 1, 0], color: '#6366f1' },
    { id: '2', title: 'Game Library', position: [0, 2, -2], color: '#8b5cf6' },
    { id: '3', title: 'Internet Explorer', position: [3, 0, 0], color: '#3b82f6' },
    { id: '4', title: 'Outlook Express', position: [-2, -1, 2], color: '#06b6d4' },
    { id: '5', title: 'Control Panel', position: [2, -2, 1], color: '#14b8a6' },
    { id: '6', title: 'IRC Client', position: [0, 0, 3], color: '#10b981' },
  ]);

  useEffect(() => {
    if (mode === 'grid') {
      // Arrange in grid
      const gridWindows = windows3D.map((win, i) => ({
        ...win,
        position: [
          (i % 3) * 2.5 - 2.5,
          Math.floor(i / 3) * 2 - 1,
          0,
        ] as [number, number, number],
      }));
      setWindows3D(gridWindows);
    } else if (mode === 'sphere') {
      // Arrange in sphere
      const radius = 4;
      const sphereWindows = windows3D.map((win, i) => {
        const phi = Math.acos(-1 + (2 * i) / windows3D.length);
        const theta = Math.sqrt(windows3D.length * Math.PI) * phi;
        return {
          ...win,
          position: [
            radius * Math.cos(theta) * Math.sin(phi),
            radius * Math.sin(theta) * Math.sin(phi),
            radius * Math.cos(phi),
          ] as [number, number, number],
        };
      });
      setWindows3D(sphereWindows);
    } else {
      // Orbit mode - restore original positions
      setWindows3D([
        { id: '1', title: 'My Computer', position: [-3, 1, 0], color: '#6366f1' },
        { id: '2', title: 'Game Library', position: [0, 2, -2], color: '#8b5cf6' },
        { id: '3', title: 'Internet Explorer', position: [3, 0, 0], color: '#3b82f6' },
        { id: '4', title: 'Outlook Express', position: [-2, -1, 2], color: '#06b6d4' },
        { id: '5', title: 'Control Panel', position: [2, -2, 1], color: '#14b8a6' },
        { id: '6', title: 'IRC Client', position: [0, 0, 3], color: '#10b981' },
      ]);
    }
  }, [mode]);

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
      {/* Control Panel */}
      <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur-sm border-2 border-purple-500 rounded-lg p-4 text-white">
        <div className="font-bold mb-3 text-purple-300">Holographic Controls</div>
        <div className="space-y-2">
          <div className="text-xs mb-2">Layout Mode:</div>
          <div className="flex gap-2">
            <button
              onClick={() => setMode('orbit')}
              className={`px-3 py-1 rounded text-xs ${
                mode === 'orbit'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Orbit
            </button>
            <button
              onClick={() => setMode('grid')}
              className={`px-3 py-1 rounded text-xs ${
                mode === 'grid' ? 'bg-purple-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setMode('sphere')}
              className={`px-3 py-1 rounded text-xs ${
                mode === 'sphere'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Sphere
            </button>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <input
              type="checkbox"
              checked={showParticles}
              onChange={(e) => setShowParticles(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-xs">Particle Field</span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-purple-700 text-xs text-purple-300">
          Drag to rotate • Scroll to zoom
        </div>
      </div>

      {/* Stats Panel */}
      <div className="absolute top-4 right-4 z-10 bg-black/50 backdrop-blur-sm border-2 border-cyan-500 rounded-lg p-3 text-white">
        <div className="text-xs space-y-1">
          <div className="text-cyan-300 font-bold mb-2">Workspace Stats</div>
          <div>Windows: {windows3D.length}</div>
          <div>Mode: {mode.toUpperCase()}</div>
          <div>Particles: {showParticles ? 'Active' : 'Disabled'}</div>
          <div className="pt-2 border-t border-cyan-700 mt-2">
            <div className="text-green-400">WebGL Renderer</div>
          </div>
        </div>
      </div>

      {/* 3D Scene */}
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={5}
          maxDistance={20}
        />

        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight position={[10, 10, 5]} intensity={0.5} />
        <pointLight position={[-10, -10, -5]} color="#a78bfa" intensity={0.5} />

        {/* Particle field */}
        {showParticles && <ParticleField />}

        {/* 3D Windows */}
        {windows3D.map((win) => (
          <WindowCard
            key={win.id}
            window3d={win}
            onClick={() => onWindowClick?.(win.id)}
          />
        ))}

        {/* Grid floor */}
        <gridHelper args={[20, 20, '#4c1d95', '#2e1065']} position={[0, -3, 0]} />
      </Canvas>

      {/* Info overlay */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-black/50 backdrop-blur-sm border-2 border-pink-500 rounded-lg px-4 py-2 text-white text-xs">
        <span className="text-pink-300 font-bold">Holographic Workspace Active</span>
        <span className="ml-3">Click windows to focus • Drag to explore</span>
      </div>
    </div>
  );
};

export default HolographicWorkspace;
