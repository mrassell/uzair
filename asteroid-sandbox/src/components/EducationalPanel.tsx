'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Zap, Shield, Target, BookOpen } from 'lucide-react';

interface EducationalContent {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: string;
  details: string[];
}

const educationalContent: EducationalContent[] = [
  {
    id: 'kinetic-energy',
    title: 'Kinetic Energy',
    icon: <Zap className="w-5 h-5" />,
    content: 'The energy of motion. When an asteroid hits Earth, its kinetic energy is converted into heat, sound, and destructive force.',
    details: [
      'KE = ½ × mass × velocity²',
      'A 100m asteroid at 20 km/s = ~4 megatons TNT',
      'Tunguska event (1908) was ~10-15 megatons',
      'Chicxulub impact (dinosaur extinction) was ~100,000 megatons'
    ]
  },
  {
    id: 'atmospheric-entry',
    title: 'Atmospheric Entry',
    icon: <Target className="w-5 h-5" />,
    content: 'As asteroids enter Earth\'s atmosphere, they experience extreme heating and pressure that can cause them to break apart.',
    details: [
      'Entry heating can reach 20,000°C',
      'Small asteroids (<50m) often explode in airburst',
      'Larger asteroids may survive to ground impact',
      'Entry angle affects survivability and damage pattern'
    ]
  },
  {
    id: 'mitigation',
    title: 'Mitigation Strategies',
    icon: <Shield className="w-5 h-5" />,
    content: 'Scientists are developing methods to deflect or destroy threatening asteroids before they reach Earth.',
    details: [
      'Kinetic impactors (DART mission)',
      'Gravity tractors',
      'Nuclear deflection',
      'Early detection is key - years of warning needed'
    ]
  }
];

export default function EducationalPanel() {
  const [activeTab, setActiveTab] = useState('kinetic-energy');
  const [isExpanded, setIsExpanded] = useState(false);

  const activeContent = educationalContent.find(content => content.id === activeTab);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-gray-900/80 backdrop-blur-md rounded-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            Learn
          </h2>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded text-gray-400 hover:text-white transition-colors"
          >
            <Info className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-700">
        {educationalContent.map((content) => (
          <motion.button
            key={content.id}
            whileHover={{ backgroundColor: 'rgba(0, 255, 255, 0.1)' }}
            onClick={() => setActiveTab(content.id)}
            className={`flex-1 p-3 text-xs font-medium transition-colors ${
              activeTab === content.id
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <div className="flex flex-col items-center gap-1">
              {content.icon}
              <span className="hidden sm:block">{content.title}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          className="p-4"
        >
          <div className="space-y-3">
            <p className="text-sm text-gray-300 leading-relaxed">
              {activeContent?.content}
            </p>
            
            <div className="space-y-2">
              {activeContent?.details.map((detail, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2 text-xs text-gray-400"
                >
                  <div className="w-1 h-1 bg-cyan-400 rounded-full mt-2 flex-shrink-0"></div>
                  <span>{detail}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Impact Calculator */}
      <div className="p-4 border-t border-gray-700 bg-gray-800/50">
        <h3 className="text-sm font-semibold text-white mb-2">Quick Impact Calculator</h3>
        <div className="text-xs text-gray-400 space-y-1">
          <div>Diameter: 100m → Energy: ~4 megatons TNT</div>
          <div>Diameter: 1km → Energy: ~40,000 megatons TNT</div>
          <div>Diameter: 10km → Energy: ~4,000,000 megatons TNT</div>
        </div>
        <div className="text-xs text-gray-500 mt-2">
          * Approximate values for educational purposes
        </div>
      </div>
    </motion.div>
  );
}
