import { create } from 'zustand';

export interface Asteroid {
  id: string;
  name: string;
  diameter: number; // in meters
  velocity: number; // in km/s
  position: [number, number, number];
  trajectory: [number, number, number][];
  isLaunched: boolean;
  impactTime?: number;
  energyReleased?: number; // in megatons TNT
}

interface AsteroidState {
  asteroids: Asteroid[];
  selectedAsteroid: Asteroid | null;
  isSimulating: boolean;
  currentTime: number;
  timeScale: number;
  
  // Actions
  addAsteroid: (asteroid: Omit<Asteroid, 'id' | 'isLaunched' | 'trajectory'>) => void;
  removeAsteroid: (id: string) => void;
  selectAsteroid: (id: string | null) => void;
  launchAsteroid: (id: string, targetPosition: [number, number, number]) => void;
  updateAsteroidPosition: (id: string, position: [number, number, number]) => void;
  setSimulating: (simulating: boolean) => void;
  setCurrentTime: (time: number) => void;
  setTimeScale: (scale: number) => void;
  resetSimulation: () => void;
}

export const useAsteroidStore = create<AsteroidState>((set, get) => ({
  asteroids: [],
  selectedAsteroid: null,
  isSimulating: false,
  currentTime: 0,
  timeScale: 1,

  addAsteroid: (asteroidData) => {
    const newAsteroid: Asteroid = {
      ...asteroidData,
      id: Math.random().toString(36).substr(2, 9),
      isLaunched: false,
      trajectory: []
    };
    
    set((state) => ({
      asteroids: [...state.asteroids, newAsteroid]
    }));
  },

  removeAsteroid: (id) => {
    set((state) => ({
      asteroids: state.asteroids.filter(asteroid => asteroid.id !== id),
      selectedAsteroid: state.selectedAsteroid?.id === id ? null : state.selectedAsteroid
    }));
  },

  selectAsteroid: (id) => {
    const asteroid = id ? get().asteroids.find(a => a.id === id) : null;
    set({ selectedAsteroid: asteroid });
  },

  launchAsteroid: (id, targetPosition) => {
    set((state) => ({
      asteroids: state.asteroids.map(asteroid => 
        asteroid.id === id 
          ? { 
              ...asteroid, 
              isLaunched: true,
              trajectory: calculateTrajectory(asteroid.position, targetPosition),
              impactTime: calculateImpactTime(asteroid.position, targetPosition, asteroid.velocity),
              energyReleased: calculateEnergy(asteroid.diameter, asteroid.velocity)
            }
          : asteroid
      )
    }));
  },

  updateAsteroidPosition: (id, position) => {
    set((state) => ({
      asteroids: state.asteroids.map(asteroid => 
        asteroid.id === id 
          ? { ...asteroid, position }
          : asteroid
      )
    }));
  },

  setSimulating: (simulating) => {
    set({ isSimulating: simulating });
  },

  setCurrentTime: (time) => {
    set({ currentTime: time });
  },

  setTimeScale: (scale) => {
    set({ timeScale: scale });
  },

  resetSimulation: () => {
    set({
      asteroids: [],
      selectedAsteroid: null,
      isSimulating: false,
      currentTime: 0
    });
  }
}));

// Helper functions for trajectory and energy calculations
function calculateTrajectory(start: [number, number, number], end: [number, number, number]): [number, number, number][] {
  const steps = 50;
  const trajectory: [number, number, number][] = [];
  
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = start[0] + (end[0] - start[0]) * t;
    const y = start[1] + (end[1] - start[1]) * t;
    const z = start[2] + (end[2] - start[2]) * t;
    trajectory.push([x, y, z]);
  }
  
  return trajectory;
}

function calculateImpactTime(start: [number, number, number], end: [number, number, number], velocity: number): number {
  const distance = Math.sqrt(
    Math.pow(end[0] - start[0], 2) +
    Math.pow(end[1] - start[1], 2) +
    Math.pow(end[2] - start[2], 2)
  );
  
  return distance / velocity; // Simplified calculation
}

function calculateEnergy(diameter: number, velocity: number): number {
  // Simplified kinetic energy calculation
  // Assuming spherical asteroid with density of 3000 kg/m³
  const radius = diameter / 2;
  const volume = (4/3) * Math.PI * Math.pow(radius, 3);
  const mass = volume * 3000; // kg
  const velocityMs = velocity * 1000; // m/s
  const kineticEnergy = 0.5 * mass * Math.pow(velocityMs, 2);
  
  // Convert to megatons TNT (1 megaton TNT = 4.184 × 10^15 J)
  return kineticEnergy / (4.184 * Math.pow(10, 15));
}
