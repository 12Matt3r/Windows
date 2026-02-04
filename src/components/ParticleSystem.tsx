import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Individual Particle Component
const Particle: React.FC<{
  position: [number, number, number];
  velocity: [number, number, number];
  color: string;
  size: number;
  life: number;
  maxLife: number;
}> = ({ position, velocity, color, size, life, maxLife }) => {
  const meshRef = useRef<THREE.Points>(null);
  
  const opacity = life / maxLife;
  const scale = size * (0.5 + opacity);

  useFrame((state, delta) => {
    if (meshRef.current) {
      const pos = meshRef.current.position;
      pos.x += velocity[0] * delta;
      pos.y += velocity[1] * delta;
      pos.z += velocity[2] * delta;
      
      // Add some rotation and movement
      meshRef.current.rotation.x += delta * 0.5;
      meshRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <Points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={1}
          array={new Float32Array(position)}
          itemSize={3}
        />
      </bufferGeometry>
      <PointMaterial
        size={scale}
        color={color}
        transparent
        opacity={opacity}
        sizeAttenuation={true}
      />
    </Points>
  );
};

// Floating Icons Component
const FloatingIcons: React.FC = () => {
  const [icons, setIcons] = useState<Array<{
    id: number;
    position: [number, number, number];
    velocity: [number, number, number];
    color: string;
    size: number;
    life: number;
    maxLife: number;
    type: 'folder' | 'file' | 'app' | 'game';
  }>>([]);

  const iconTypes = ['folder', 'file', 'app', 'game'] as const;
  const colors = ['#00ffff', '#ff00ff', '#ffff00', '#00ff00', '#ff6600', '#0066ff'];

  useEffect(() => {
    const interval = setInterval(() => {
      // Add new floating icon
      const newIcon = {
        id: Date.now(),
        position: [
          (Math.random() - 0.5) * 20,
          Math.random() * 10 + 5,
          (Math.random() - 0.5) * 20,
        ] as [number, number, number],
        velocity: [
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2,
        ] as [number, number, number],
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 0.5 + 0.2,
        life: 10,
        maxLife: 10,
        type: iconTypes[Math.floor(Math.random() * iconTypes.length)] as any,
      };

      setIcons(prev => [...prev, newIcon]);

      // Remove old icons
      setTimeout(() => {
        setIcons(prev => prev.filter(icon => icon.id !== newIcon.id));
      }, 10000);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {icons.map((icon) => (
        <Particle
          key={icon.id}
          position={icon.position}
          velocity={icon.velocity}
          color={icon.color}
          size={icon.size}
          life={icon.life}
          maxLife={icon.maxLife}
        />
      ))}
    </>
  );
};

// Window Sparkle Effects
const WindowSparkles: React.FC<{ windowId: string; isActive: boolean }> = ({ windowId, isActive }) => {
  const [sparkles, setSparkles] = useState<Array<{
    id: number;
    position: [number, number, number];
    velocity: [number, number, number];
    life: number;
  }>>([]);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      const newSparkle = {
        id: Date.now() + Math.random(),
        position: [
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 3,
          Math.random() * 0.1 - 0.05,
        ] as [number, number, number],
        velocity: [
          (Math.random() - 0.5) * 0.5,
          Math.random() * 0.5 + 0.2,
          (Math.random() - 0.5) * 0.1,
        ] as [number, number, number],
        life: 3,
      };

      setSparkles(prev => [...prev, newSparkle]);

      setTimeout(() => {
        setSparkles(prev => prev.filter(s => s.id !== newSparkle.id));
      }, 3000);
    }, 150);

    return () => clearInterval(interval);
  }, [isActive]);

  return (
    <>
      {sparkles.map((sparkle) => (
        <Particle
          key={sparkle.id}
          position={sparkle.position}
          velocity={sparkle.velocity}
          color="#ffff00"
          size={0.1}
          life={sparkle.life}
          maxLife={3}
        />
      ))}
    </>
  );
};

// Desktop Rain Effect
const DesktopRain: React.FC = () => {
  const [raindrops, setRaindrops] = useState<Array<{
    id: number;
    position: [number, number, number];
    velocity: [number, number, number];
  }>>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newDrop = {
        id: Date.now(),
        position: [
          (Math.random() - 0.5) * 20,
          8,
          (Math.random() - 0.5) * 20,
        ] as [number, number, number],
        velocity: [0, -2 - Math.random() * 3, 0] as [number, number, number],
      };

      setRaindrops(prev => [...prev, newDrop]);

      setTimeout(() => {
        setRaindrops(prev => prev.filter(drop => drop.id !== newDrop.id));
      }, 5000);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {raindrops.map((drop) => (
        <Particle
          key={drop.id}
          position={drop.position}
          velocity={drop.velocity}
          color="#00aaff"
          size={0.05}
          life={1}
          maxLife={1}
        />
      ))}
    </>
  );
};

// Matrix Rain Effect
const MatrixRain: React.FC = () => {
  const [streams, setStreams] = useState<Array<{
    id: number;
    characters: string[];
    x: number;
    y: number;
    speed: number;
  }>>([]);

  const matrixChars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';

  useEffect(() => {
    const interval = setInterval(() => {
      const newStream = {
        id: Date.now(),
        characters: Array.from({ length: 20 }, () => 
          matrixChars[Math.floor(Math.random() * matrixChars.length)]
        ),
        x: (Math.random() - 0.5) * 20,
        y: 8,
        speed: 0.1 + Math.random() * 0.2,
      };

      setStreams(prev => [...prev, newStream]);

      setTimeout(() => {
        setStreams(prev => prev.filter(stream => stream.id !== newStream.id));
      }, 8000);
    }, 200);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {streams.map((stream) => 
        stream.characters.map((char, index) => (
          <Particle
            key={`${stream.id}-${index}`}
            position={[stream.x, stream.y - index * 0.3, -0.1]}
            velocity={[0, -stream.speed, 0]}
            color={index === 0 ? '#00ff00' : '#00aa00'}
            size={0.15}
            life={1}
            maxLife={1}
          />
        ))
      )}
    </>
  );
};

// Main Particle System Component
interface ParticleSystemProps {
  type: 'floating-icons' | 'window-sparkles' | 'desktop-rain' | 'matrix-rain' | 'all';
  windowId?: string;
  isActive?: boolean;
  theme?: 'default' | 'retro' | 'ocean' | 'sunset' | 'purple';
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({
  type,
  windowId,
  isActive = true,
  theme = 'default',
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isActive) return null;

  const themeColors = {
    default: '#00ffff',
    retro: '#00ff00',
    ocean: '#0066ff',
    sunset: '#ff6600',
    purple: '#ff00ff',
  };

  const backgroundColor = themeColors[theme] || themeColors.default;

  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 60 }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: -1,
      }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color={backgroundColor} />
      
      {type === 'floating-icons' || type === 'all' ? <FloatingIcons /> : null}
      {type === 'window-sparkles' || type === 'all' ? 
        <WindowSparkles windowId={windowId || 'default'} isActive={isActive} /> : null}
      {type === 'desktop-rain' || type === 'all' ? <DesktopRain /> : null}
      {type === 'matrix-rain' || type === 'all' ? <MatrixRain /> : null}
    </Canvas>
  );
};

export default ParticleSystem;