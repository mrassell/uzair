'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, FastForward, Rewind } from 'lucide-react';

export default function TimeControls() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [maxTime] = useState(100);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleTimeScaleChange = (scale: number) => {
    setTimeScale(scale);
  };

  const handleTimeChange = (time: number) => {
    setCurrentTime(time);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900/80 backdrop-blur-md rounded-lg p-4 flex items-center gap-4"
    >
      {/* Play/Pause Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handlePlayPause}
        className={`p-2 rounded-full transition-colors ${
          isPlaying
            ? 'bg-red-500 hover:bg-red-600'
            : 'bg-green-500 hover:bg-green-600'
        }`}
      >
        {isPlaying ? (
          <Pause className="w-5 h-5 text-white" />
        ) : (
          <Play className="w-5 h-5 text-white" />
        )}
      </motion.button>

      {/* Reset Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleReset}
        className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
      >
        <RotateCcw className="w-5 h-5 text-white" />
      </motion.button>

      {/* Time Scale Controls */}
      <div className="flex items-center gap-2">
        <Rewind
          className="w-4 h-4 text-gray-400 cursor-pointer hover:text-white transition-colors"
          onClick={() => handleTimeScaleChange(Math.max(0.1, timeScale - 0.5))}
        />
        <span className="text-sm text-gray-300 min-w-[60px] text-center">
          {timeScale}x
        </span>
        <FastForward
          className="w-4 h-4 text-gray-400 cursor-pointer hover:text-white transition-colors"
          onClick={() => handleTimeScaleChange(Math.min(10, timeScale + 0.5))}
        />
      </div>

      {/* Time Slider */}
      <div className="flex items-center gap-2 min-w-[200px]">
        <span className="text-xs text-gray-400">0s</span>
        <input
          type="range"
          min="0"
          max={maxTime}
          value={currentTime}
          onChange={(e) => handleTimeChange(Number(e.target.value))}
          className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
          style={{
            background: `linear-gradient(to right, #00FFFF 0%, #00FFFF ${(currentTime / maxTime) * 100}%, #374151 ${(currentTime / maxTime) * 100}%, #374151 100%)`
          }}
        />
        <span className="text-xs text-gray-400">{maxTime}s</span>
      </div>

      {/* Current Time Display */}
      <div className="text-sm text-white font-mono min-w-[80px] text-center">
        {currentTime.toFixed(1)}s
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #00FFFF;
          cursor: pointer;
          box-shadow: 0 0 8px rgba(0, 255, 255, 0.5);
        }

        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #00FFFF;
          cursor: pointer;
          border: none;
          box-shadow: 0 0 8px rgba(0, 255, 255, 0.5);
        }
      `}</style>
    </motion.div>
  );
}
