'use client';

import { useAsteroidStore } from '@/store/useAsteroidStore';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface Asteroid {
  id: string;
  name: string;
  estimated_diameter: {
    meters: {
      estimated_diameter_min: number;
      estimated_diameter_max: number;
    };
  };
  close_approach_data: Array<{
    close_approach_date: string;
    relative_velocity: {
      kilometers_per_second: string;
    };
    miss_distance: {
      kilometers: string;
    };
  }>;
  is_potentially_hazardous: boolean;
}

export default function AsteroidDrawer() {
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsteroid, setSelectedAsteroid] = useState<Asteroid | null>(null);
  const { addAsteroid, asteroids: sceneAsteroids } = useAsteroidStore();

  useEffect(() => {
    fetchAsteroids();
  }, []);

  const fetchAsteroids = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await fetch(
        `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=DEMO_KEY`
      );
      const data = await response.json();
      
      // Extract asteroids from the response
      const asteroidList: Asteroid[] = [];
      Object.values(data.near_earth_objects).forEach((dayAsteroids: any) => {
        asteroidList.push(...dayAsteroids);
      });
      
      setAsteroids(asteroidList.slice(0, 10)); // Limit to 10 for demo
    } catch (error) {
      console.error('Error fetching asteroids:', error);
      // Fallback data for demo
      setAsteroids([
        {
          id: '2000433',
          name: '433 Eros',
          estimated_diameter: {
            meters: {
              estimated_diameter_min: 16000,
              estimated_diameter_max: 34000
            }
          },
          close_approach_data: [{
            close_approach_date: '2024-01-15',
            relative_velocity: { kilometers_per_second: '12.5' },
            miss_distance: { kilometers: '50000000' }
          }],
          is_potentially_hazardous: false
        },
        {
          id: '2001862',
          name: '1862 Apollo',
          estimated_diameter: {
            meters: {
              estimated_diameter_min: 1200,
              estimated_diameter_max: 2700
            }
          },
          close_approach_data: [{
            close_approach_date: '2024-02-20',
            relative_velocity: { kilometers_per_second: '15.2' },
            miss_distance: { kilometers: '25000000' }
          }],
          is_potentially_hazardous: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDistance = (km: string) => {
    const distance = parseFloat(km);
    if (distance > 1000000) {
      return `${(distance / 1000000).toFixed(1)}M km`;
    }
    return `${(distance / 1000).toFixed(0)}k km`;
  };

  const getDiameterRange = (asteroid: Asteroid) => {
    const min = asteroid.estimated_diameter.meters.estimated_diameter_min;
    const max = asteroid.estimated_diameter.meters.estimated_diameter_max;
    return `${(min / 1000).toFixed(1)}-${(max / 1000).toFixed(1)} km`;
  };

  const addAsteroidToScene = (asteroid: Asteroid) => {
    const avgDiameter = (asteroid.estimated_diameter.meters.estimated_diameter_min + 
                        asteroid.estimated_diameter.meters.estimated_diameter_max) / 2;
    const velocity = parseFloat(asteroid.close_approach_data[0].relative_velocity.kilometers_per_second);
    
    // Position asteroid in orbit around Earth
    const angle = Math.random() * Math.PI * 2;
    const distance = 3 + Math.random() * 2; // Random distance between 3-5 units
    const position: [number, number, number] = [
      Math.cos(angle) * distance,
      Math.sin(angle) * distance,
      (Math.random() - 0.5) * 2
    ];

    addAsteroid({
      name: asteroid.name,
      diameter: avgDiameter,
      velocity: velocity,
      position: position
    });
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-gray-900/80 backdrop-blur-md rounded-lg p-4 h-full"
      >
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-gray-900/80 backdrop-blur-md rounded-lg p-4 h-full overflow-y-auto"
    >
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        🪨 Near-Earth Objects
        <span className="text-sm text-gray-400">({asteroids.length})</span>
      </h2>
      
      <div className="space-y-3">
        {asteroids.map((asteroid) => (
          <motion.div
            key={asteroid.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
              selectedAsteroid?.id === asteroid.id
                ? 'border-cyan-400 bg-cyan-400/10'
                : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
            }`}
            onClick={() => setSelectedAsteroid(asteroid)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-white text-sm">
                  {asteroid.name}
                </h3>
                <div className="text-xs text-gray-400 mt-1">
                  <div>Diameter: {getDiameterRange(asteroid)}</div>
                  <div>Speed: {parseFloat(asteroid.close_approach_data[0].relative_velocity.kilometers_per_second).toFixed(1)} km/s</div>
                  <div>Approach: {formatDate(asteroid.close_approach_data[0].close_approach_date)}</div>
                  <div>Distance: {formatDistance(asteroid.close_approach_data[0].miss_distance.kilometers)}</div>
                </div>
              </div>
              {asteroid.is_potentially_hazardous && (
                <div className="text-red-400 text-xs font-bold">
                  ⚠️ HAZARDOUS
                </div>
              )}
            </div>
            
            <div className="mt-2 flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => addAsteroidToScene(asteroid)}
                className="px-2 py-1 text-xs bg-cyan-500 hover:bg-cyan-600 text-white rounded transition-colors"
              >
                Add to Scene
              </motion.button>
              <div className="text-xs text-gray-500 flex-1">
                Click asteroid in 3D scene to drag & launch
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Scene Asteroids */}
      {sceneAsteroids.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-green-400/10 border border-green-400/30 rounded-lg"
        >
          <h4 className="font-semibold text-green-400 mb-2">
            🪨 Asteroids in Scene ({sceneAsteroids.length})
          </h4>
          <div className="space-y-2">
            {sceneAsteroids.map((asteroid) => (
              <div key={asteroid.id} className="text-xs text-gray-300">
                <div className="font-medium">{asteroid.name}</div>
                <div>Size: {(asteroid.diameter / 1000).toFixed(1)}km</div>
                <div>Speed: {asteroid.velocity.toFixed(1)} km/s</div>
                {asteroid.isLaunched && (
                  <div className="text-red-400">🚀 LAUNCHED!</div>
                )}
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-400 mt-2">
            Click asteroids in 3D scene to drag and launch them at Earth
          </div>
        </motion.div>
      )}

      {selectedAsteroid && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-cyan-400/10 border border-cyan-400/30 rounded-lg"
        >
          <h4 className="font-semibold text-cyan-400 mb-2">
            Selected: {selectedAsteroid.name}
          </h4>
          <div className="text-xs text-gray-300 space-y-1">
            <div>Click "Add to Scene" to place this asteroid in orbit</div>
            <div>Then click the asteroid in 3D scene to drag & launch</div>
            <div>Watch the trajectory and impact simulation</div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
