'use client';

import { useAsteroidStore } from '@/store/useAsteroidStore';
import { OrbitControls, Sphere, Stars } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { AsteroidWithEffects } from './Asteroid';

function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.005;
    }
  });

  return (
    <Sphere ref={earthRef} args={[1, 64, 64]} position={[0, 0, 0]}>
      <meshPhongMaterial
        color="#4A90E2"
        shininess={100}
        specular="#FFFFFF"
        transparent
        opacity={0.9}
      />
    </Sphere>
  );
}

function OrbitalGrid() {
  const gridRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.rotation.y += 0.001;
    }
  });

  return (
    <group ref={gridRef}>
      {/* Orbital rings */}
      {[1.5, 2, 2.5, 3].map((radius, index) => (
        <mesh key={index} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius, radius + 0.01, 64]} />
          <meshBasicMaterial
            color="#00FFFF"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      
      {/* Grid lines */}
      {Array.from({ length: 8 }).map((_, i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6, 0.01]} />
            <meshBasicMaterial
              color="#00FFFF"
              transparent
              opacity={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Atmosphere() {
  const atmosphereRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y += 0.005;
    }
  });

  return (
    <Sphere ref={atmosphereRef} args={[1.1, 32, 32]} position={[0, 0, 0]}>
      <meshBasicMaterial
        color="#87CEEB"
        transparent
        opacity={0.1}
        side={THREE.BackSide}
      />
    </Sphere>
  );
}

export default function EarthScene() {
  const { asteroids, launchAsteroid } = useAsteroidStore();

  const handleAsteroidLaunch = (asteroidId: string, targetPosition: [number, number, number]) => {
    launchAsteroid(asteroidId, targetPosition);
  };

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#87CEEB" />

      {/* Stars background */}
      <Stars
        radius={100}
        depth={50}
        count={5000}
        factor={4}
        saturation={0}
        fade
        speed={1}
      />

      {/* Earth */}
      <Earth />

      {/* Atmosphere */}
      <Atmosphere />

      {/* Orbital Grid */}
      <OrbitalGrid />

      {/* Asteroids */}
      {asteroids.map((asteroid) => (
        <AsteroidWithEffects
          key={asteroid.id}
          id={asteroid.id}
          name={asteroid.name}
          diameter={asteroid.diameter}
          velocity={asteroid.velocity}
          position={asteroid.position}
          trajectory={asteroid.trajectory}
          isLaunched={asteroid.isLaunched}
          onLaunch={(targetPosition) => handleAsteroidLaunch(asteroid.id, targetPosition)}
        />
      ))}

      {/* Camera Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={10}
        autoRotate={false}
      />
    </>
  );
}
