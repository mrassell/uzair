'use client';

import { useAsteroidStore } from '@/store/useAsteroidStore';
import { Sphere } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import ImpactEffect from './ImpactEffect';
import Trajectory from './Trajectory';

interface AsteroidProps {
  id: string;
  name: string;
  diameter: number;
  velocity: number;
  position: [number, number, number];
  trajectory?: [number, number, number][];
  isLaunched: boolean;
  onLaunch?: (targetPosition: [number, number, number]) => void;
}

export default function Asteroid({
  id,
  name,
  diameter,
  velocity,
  position,
  trajectory,
  isLaunched,
  onLaunch
}: AsteroidProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<[number, number, number] | null>(null);
  const { camera, raycaster, mouse } = useThree();
  const [currentPosition, setCurrentPosition] = useState<[number, number, number]>(position);
  const [trajectoryProgress, setTrajectoryProgress] = useState(0);
  const [showImpact, setShowImpact] = useState(false);

  // Calculate asteroid size based on diameter (scale to visible size)
  const asteroidSize = Math.max(0.05, Math.min(0.3, diameter / 10000));

  useFrame((state) => {
    if (meshRef.current) {
      // Rotate asteroid slowly
      meshRef.current.rotation.x += 0.01;
      meshRef.current.rotation.y += 0.01;
      
      // Update position if dragging
      if (isDragging && dragStart) {
        // Convert mouse position to 3D world coordinates
        const vector = new THREE.Vector3(mouse.x, mouse.y, 0.5);
        vector.unproject(camera);
        
        const dir = vector.sub(camera.position).normalize();
        const distance = -camera.position.z / dir.z;
        const pos = camera.position.clone().add(dir.multiplyScalar(distance));
        
        setCurrentPosition([pos.x, pos.y, pos.z]);
      }

      // Animate trajectory if launched
      if (isLaunched && trajectory && trajectory.length > 0) {
        const time = state.clock.getElapsedTime();
        const progress = Math.min(1, time / 5); // 5 second animation
        setTrajectoryProgress(progress);
        
        if (progress >= 1 && !showImpact) {
          setShowImpact(true);
        }
      }
    }
  });

  const handlePointerDown = (event: any) => {
    event.stopPropagation();
    setIsDragging(true);
    setDragStart(currentPosition);
  };

  const handlePointerUp = (event: any) => {
    if (isDragging && onLaunch) {
      // Launch asteroid toward Earth (position [0, 0, 0])
      onLaunch([0, 0, 0]);
    }
    setIsDragging(false);
    setDragStart(null);
  };

  const handlePointerMove = (event: any) => {
    if (isDragging) {
      // Update mouse position for dragging
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
  };

  return (
    <group position={currentPosition}>
      <Sphere
        ref={meshRef}
        args={[asteroidSize, 16, 16]}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
      >
        <meshPhongMaterial
          color={isDragging ? "#FF6B6B" : "#8B4513"}
          shininess={30}
          transparent
          opacity={isDragging ? 0.8 : 1}
        />
      </Sphere>
      
      {/* Trajectory line */}
      {trajectory && trajectory.length > 0 && (
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={trajectory.length}
              array={new Float32Array(trajectory.flat())}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#00FFFF" transparent opacity={0.6} />
        </line>
      )}
      
      {/* Glow effect when dragging */}
      {isDragging && (
        <Sphere args={[asteroidSize * 1.5, 16, 16]}>
          <meshBasicMaterial
            color="#FF6B6B"
            transparent
            opacity={0.2}
          />
        </Sphere>
      )}
    </group>
  );
}

// Add trajectory and impact effects outside the main component
export function AsteroidWithEffects(props: AsteroidProps) {
  const { energyReleased } = useAsteroidStore();
  const asteroid = useAsteroidStore(state => state.asteroids.find(a => a.id === props.id));
  
  return (
    <>
      <Asteroid {...props} />
      {asteroid?.trajectory && (
        <Trajectory 
          trajectory={asteroid.trajectory}
          isActive={asteroid.isLaunched}
          progress={0.8} // This would be animated based on time
        />
      )}
      {asteroid?.isLaunched && asteroid.energyReleased && (
        <ImpactEffect
          position={[0, 0, 0]} // Impact at Earth center
          energy={asteroid.energyReleased}
          isActive={true}
        />
      )}
    </>
  );
}
