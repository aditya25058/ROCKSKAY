
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '../constants';

interface CinematicSplashProps {
  onComplete: () => void;
}

export const CinematicSplash: React.FC<CinematicSplashProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    // Phase 0: Darkness & Ambient Navy (0-2s)
    // Phase 1: Pre-splash text (2-4.5s)
    // Phase 2: Logo Reveal (4.5-7s)
    // Phase 3: Welcome Text (7-9s)
    
    const timers = [
      setTimeout(() => setPhase(1), 2000),
      setTimeout(() => setPhase(2), 4500),
      setTimeout(() => setPhase(3), 7500),
      setTimeout(() => onComplete(), 10500),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[200] bg-[#020617] flex items-center justify-center overflow-hidden">
      {/* Ambient Gradient Background */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 3 }}
        className="absolute inset-0 bg-gradient-to-b from-[#0D1B2A] via-[#020617] to-black"
      />

      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: '50%', y: '50%' }}
            animate={{ 
              opacity: [0, 0.4, 0],
              x: `${Math.random() * 100}%`,
              y: `${Math.random() * 100}%`,
              scale: [0, 1.2, 0]
            }}
            transition={{ 
              duration: 5 + Math.random() * 10, 
              repeat: Infinity,
              delay: Math.random() * 5 
            }}
            className="absolute w-1 h-1 bg-blue-400 rounded-full blur-[1px]"
          />
        ))}
      </div>

      {/* Scanning Beam (Flashes across intermittently) */}
      <motion.div
        animate={{ x: ['-100%', '200%'] }}
        transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 4, ease: "linear" }}
        className="absolute top-1/2 -translate-y-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent blur-md z-10"
      />

      <AnimatePresence mode="wait">
        {phase === 1 && (
          <motion.div
            key="pre-splash"
            className="flex flex-col items-center gap-2"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, filter: 'blur(10px)' }}
                transition={{ duration: 1.2 }}
                className="text-white text-2xl md:text-3xl font-light tracking-[0.2em]"
              >
                Opportunities are
              </motion.span>
              <div className="relative">
                <motion.span
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.5, filter: 'blur(20px)' }}
                  transition={{ duration: 1.2, delay: 0.3 }}
                  className="text-white text-2xl md:text-3xl font-light tracking-[0.2em]"
                >
                  everywhere.
                </motion.span>
                {/* Dissolve Particles Simulation */}
                <motion.div
                  initial={{ opacity: 0 }}
                  exit={{ opacity: 1 }}
                  className="absolute inset-0"
                >
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      exit={{ 
                        x: (Math.random() - 0.5) * 150, 
                        y: (Math.random() - 0.5) * 150,
                        opacity: 0,
                        scale: 0
                      }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="absolute top-1/2 left-1/2 w-1 h-1 bg-blue-300 rounded-full"
                    />
                  ))}
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {phase === 2 && (
          <motion.div
            key="logo-reveal"
            className="flex flex-col items-center"
          >
            {/* Energy Ignite Flash */}
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 4, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, ease: "circOut" }}
              className="absolute w-32 h-32 bg-white rounded-full blur-2xl z-20"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, filter: 'blur(15px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <Logo hideText size={120} />
              <motion.div 
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute inset-0 bg-blue-500/10 blur-3xl rounded-full"
              />
            </motion.div>
          </motion.div>
        )}

        {phase === 3 && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            <h1 className="text-white text-3xl md:text-4xl font-extralight tracking-[0.5em] uppercase">
              Welcome to ROCKSKAY
            </h1>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: 64 }}
              transition={{ delay: 0.8, duration: 1 }}
              className="h-[1px] bg-blue-500/40 mt-6"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
