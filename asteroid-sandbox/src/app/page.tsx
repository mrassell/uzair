'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import EarthScene from '@/components/EarthScene';
import AsteroidDrawer from '@/components/AsteroidDrawer';
import TimeControls from '@/components/TimeControls';
import EducationalPanel from '@/components/EducationalPanel';

export default function Home() {
  return (
    <div className="h-screen w-screen bg-black overflow-hidden relative">
      {/* Main 3D Scene */}
      <div className="absolute inset-0">
        <Canvas
          camera={{ position: [0, 0, 5], fov: 75 }}
          className="bg-gradient-to-b from-gray-900 to-black"
        >
          <Suspense fallback={null}>
            <EarthScene />
          </Suspense>
        </Canvas>
      </div>

      {/* UI Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Asteroid Drawer */}
        <div className="absolute left-4 top-4 bottom-4 w-80 pointer-events-auto">
          <AsteroidDrawer />
        </div>

        {/* Time Controls */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <TimeControls />
        </div>

        {/* Educational Panel */}
        <div className="absolute right-4 top-4 w-80 pointer-events-auto">
          <EducationalPanel />
        </div>

        {/* Title */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 pointer-events-none">
          <h1 className="text-4xl font-bold text-white text-center">
            🪐 Asteroid Sandbox
          </h1>
          <p className="text-gray-400 text-center mt-2">
            Drag asteroids from the left panel and launch them at Earth
          </p>
        </div>
      </div>
    </div>
  );
}