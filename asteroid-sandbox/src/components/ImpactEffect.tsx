'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ImpactEffectProps {
  position: [number, number, number];
  energy: number; // in megatons TNT
  isActive: boolean;
}

export default function ImpactEffect({ position, energy, isActive }: ImpactEffectProps) {
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const [animationTime, setAnimationTime] = useState(0);

  useEffect(() => {
    if (isActive) {
      setAnimationTime(0);
    }
  }, [isActive]);

  useFrame((state, delta) => {
    if (!isActive) return;

    setAnimationTime(prev => prev + delta);

    // Animate shockwave
    if (shockwaveRef.current) {
      const scale = 1 + animationTime * 2;
      shockwaveRef.current.scale.setScalar(scale);
      shockwaveRef.current.material.opacity = Math.max(0, 1 - animationTime);
    }

    // Animate particles
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += delta * 2; // Move particles up
        positions[i + 2] += (Math.random() - 0.5) * delta; // Random horizontal movement
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  if (!isActive) return null;

  // Calculate crater size based on energy
  const craterRadius = Math.min(0.5, Math.max(0.1, energy / 1000));

  // Generate particles for explosion effect
  const particleCount = Math.min(100, Math.floor(energy / 10));
  const particles = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particles[i * 3] = (Math.random() - 0.5) * craterRadius;
    particles[i * 3 + 1] = 0;
    particles[i * 3 + 2] = (Math.random() - 0.5) * craterRadius;
  }

  return (
    <group position={position}>
      {/* Shockwave rings */}
      <mesh ref={shockwaveRef}>
        <ringGeometry args={[0.1, craterRadius, 32]} />
        <meshBasicMaterial 
          color="#FF0040" 
          transparent 
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Explosion particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particles}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial 
          color="#FF6B6B" 
          size={0.02}
          transparent
          opacity={0.8}
        />
      </points>

      {/* Crater */}
      <mesh>
        <cylinderGeometry args={[craterRadius, craterRadius * 0.8, 0.1, 16]} />
        <meshBasicMaterial 
          color="#8B4513" 
          transparent 
          opacity={0.7}
        />
      </mesh>

      {/* Energy display */}
      <mesh position={[0, craterRadius + 0.2, 0]}>
        <planeGeometry args={[1, 0.3]} />
        <meshBasicMaterial 
          color="#000000" 
          transparent 
          opacity={0.8}
        />
      </mesh>
    </group>
  );
}
