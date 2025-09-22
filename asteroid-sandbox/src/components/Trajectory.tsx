'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface TrajectoryProps {
  trajectory: [number, number, number][];
  isActive: boolean;
  progress: number; // 0 to 1
}

export default function Trajectory({ trajectory, isActive, progress }: TrajectoryProps) {
  const lineRef = useRef<THREE.Line>(null);
  const pointsRef = useRef<THREE.Points>(null);

  useEffect(() => {
    if (lineRef.current && trajectory.length > 0) {
      const geometry = lineRef.current.geometry as THREE.BufferGeometry;
      const positions = new Float32Array(trajectory.flat());
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.computeBoundingSphere();
    }
  }, [trajectory]);

  useFrame((state) => {
    if (pointsRef.current && isActive) {
      // Animate trajectory points
      const time = state.clock.getElapsedTime();
      pointsRef.current.rotation.y = time * 0.1;
    }
  });

  if (!isActive || trajectory.length === 0) return null;

  const visiblePoints = Math.floor(trajectory.length * progress);

  return (
    <group>
      {/* Trajectory line */}
      <line ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={visiblePoints}
            array={new Float32Array(trajectory.slice(0, visiblePoints).flat())}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial 
          color="#00FFFF" 
          transparent 
          opacity={0.8}
          linewidth={2}
        />
      </line>

      {/* Trajectory points */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={visiblePoints}
            array={new Float32Array(trajectory.slice(0, visiblePoints).flat())}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial 
          color="#00FFFF" 
          size={0.02}
          transparent
          opacity={0.6}
        />
      </points>

      {/* Impact prediction point */}
      {progress > 0.8 && (
        <mesh position={trajectory[trajectory.length - 1]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial 
            color="#FF0040" 
            transparent 
            opacity={0.8}
          />
        </mesh>
      )}
    </group>
  );
}
