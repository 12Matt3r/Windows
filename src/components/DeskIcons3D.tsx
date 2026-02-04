import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text3D, Box, Sphere } from '@react-three/drei';
import { useThemeStore } from '../store/themeStore';
import * as THREE from 'three';

// 3D Icon Component
const Icon3D: React.FC<{
  iconType: string;
  position: [number, number, number];
  color: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ iconType, position, color, isActive, onClick }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      
      if (isActive) {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 8) * 0.1);
      } else if (hovered) {
        meshRef.current.scale.setScalar(1.2);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  const renderIcon = () => {
    switch (iconType) {
      case 'folder':
        return (
          <Box args={[0.8, 0.6, 0.1]} ref={meshRef}>
            <meshStandardMaterial color={color} />
          </Box>
        );
      case 'app':
        return (
          <Box args={[0.6, 0.6, 0.1]} ref={meshRef}>
            <meshStandardMaterial color={color} />
          </Box>
        );
      case 'game':
        return (
          <Sphere args={[0.35, 16, 16]} ref={meshRef}>
            <meshStandardMaterial color={color} />
          </Sphere>
        );
      default:
        return (
          <Box args={[0.6, 0.6, 0.1]} ref={meshRef}>
            <meshStandardMaterial color={color} />
          </Box>
        );
    }
  };

  return (
    <group position={position}>
      {renderIcon()}
      <Text3D
        font="/fonts/Inter_Bold.json"
        size={0.15}
        height={0.05}
        position={[0, -0.5, 0]}
      >
        {iconType.toUpperCase()}
        <meshStandardMaterial color="#ffffff" />
      </Text3D>
    </group>
  );
};

// Particle System Component
const ParticleSystem: React.FC<{ count: number; spread: number }> = ({ count, spread }) => {
  const meshRef = useRef<THREE.Points>(null);

  const particles = React.useMemo(() => {
    const temp = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      temp[i3] = (Math.random() - 0.5) * spread;
      temp[i3 + 1] = (Math.random() - 0.5) * spread;
      temp[i3 + 2] = (Math.random() - 0.5) * spread;
    }
    return temp;
  }, [count, spread]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.length / 3}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#00ffff" transparent opacity={0.6} />
    </points>
  );
};

// Main 3D Desktop Component
const DeskIcons3D: React.FC = () => {
  const { theme } = useThemeStore();
  const [isEnabled, setIsEnabled] = useState(true);

  const iconData = [
    { type: 'folder', position: [-2, 1, 0], color: '#4CAF50', name: 'Documents' },
    { type: 'app', position: [-1, 1, 0], color: '#2196F3', name: 'Calculator' },
    { type: 'game', position: [0, 1, 0], color: '#FF9800', name: 'Games' },
    { type: 'app', position: [1, 1, 0], color: '#9C27B0', name: 'Paint' },
    { type: 'folder', position: [2, 1, 0], color: '#F44336', name: 'Trash' },
  ];

  const handleIconClick = (iconName: string) => {
    console.log(`Clicked 3D icon: ${iconName}`);
    // Here you would integrate with the existing window management system
  };

  if (!isEnabled) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center text-white">
          <div className="text-6xl mb-4">🎮</div>
          <h2 className="text-2xl font-bold mb-2">3D Desktop Mode</h2>
          <p className="text-gray-300 mb-4">Experience Windows 97 in stunning 3D</p>
          <button
            onClick={() => setIsEnabled(true)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
          >
            Enter 3D Mode
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* 3D Canvas */}
      <Canvas camera={{ position: [0, 2, 8], fov: 60 }}>
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff00ff" />
        
        {/* Particle System */}
        <ParticleSystem count={1000} spread={20} />
        
        {/* 3D Icons */}
        {iconData.map((icon, index) => (
          <Icon3D
            key={index}
            iconType={icon.type}
            position={icon.position}
            color={icon.color}
            isActive={false}
            onClick={() => handleIconClick(icon.name)}
          />
        ))}
        
        {/* Ground Plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#1a1a2e" transparent opacity={0.8} />
        </mesh>
        
        {/* Controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={false}
          maxPolarAngle={Math.PI / 2}
          minDistance={5}
          maxDistance={15}
        />
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-4 right-4 flex space-x-2">
        <button
          onClick={() => setIsEnabled(false)}
          className="px-4 py-2 bg-black bg-opacity-50 text-white rounded-lg hover:bg-opacity-70 transition-colors"
        >
          Exit 3D Mode
        </button>
        <button
          className="px-4 py-2 bg-black bg-opacity-50 text-white rounded-lg hover:bg-opacity-70 transition-colors"
          title="Toggle fullscreen"
          onClick={() => {
            if (document.fullscreenElement) {
              document.exitFullscreen();
            } else {
              document.documentElement.requestFullscreen();
            }
          }}
        >
          ⛶
        </button>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white p-3 rounded-lg">
        <p className="text-sm">
          <strong>3D Desktop Controls:</strong><br />
          🖱️ Left click + drag to rotate<br />
          🖱️ Right click + drag to pan<br />
          🖱️ Scroll to zoom<br />
          🖱️ Double click icons to open
        </p>
      </div>

      {/* Theme Switcher */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-50 p-3 rounded-lg">
        <div className="text-white text-sm space-y-2">
          <p className="font-bold">3D Themes:</p>
          <div className="flex space-x-2">
            <button
              onClick={() => console.log('Retro theme')}
              className="w-8 h-8 bg-green-500 rounded-full border-2 border-white"
              title="Retro Green"
            />
            <button
              onClick={() => console.log('Ocean theme')}
              className="w-8 h-8 bg-blue-500 rounded-full border-2 border-white"
              title="Ocean Blue"
            />
            <button
              onClick={() => console.log('Sunset theme')}
              className="w-8 h-8 bg-orange-500 rounded-full border-2 border-white"
              title="Sunset Orange"
            />
            <button
              onClick={() => console.log('Purple theme')}
              className="w-8 h-8 bg-purple-500 rounded-full border-2 border-white"
              title="Purple Night"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeskIcons3D;