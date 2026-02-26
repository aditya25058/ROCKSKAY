
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '../constants';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] bg-[#020617] flex items-center justify-center overflow-hidden"
    >
      {/* Background Glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute w-[600px] h-[600px] bg-blue-900/30 rounded-full blur-[120px]"
      />

      <div className="relative flex items-center justify-center">
        {/* The Magnifying Glass Animation */}
        <motion.div
          initial={{ scale: 0.2, opacity: 0, rotate: -45 }}
          animate={{ 
            scale: [0.2, 2.5, 1], 
            opacity: [0, 1, 1],
            rotate: [-45, 0, 0],
            x: [0, 0, 0],
            y: [0, 0, 0]
          }}
          transition={{ 
            duration: 2.5, 
            times: [0, 0.6, 1],
            ease: "circOut" 
          }}
          className="relative z-20"
        >
          {/* Glass Circle / Lens */}
          <div className="w-32 h-32 rounded-full border-8 border-slate-700/50 bg-white/5 backdrop-blur-md relative shadow-2xl flex items-center justify-center">
            {/* Handle of the magnifying glass */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-4 h-20 bg-gradient-to-b from-slate-700 to-slate-900 rounded-b-xl shadow-lg" />
            
            {/* Inner Lens Shine */}
            <div className="absolute inset-2 rounded-full border border-white/10 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
          </div>
        </motion.div>

        {/* The Logo Reveal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5, filter: 'blur(10px)' }}
          animate={{ 
            opacity: [0, 0, 1],
            scale: [0.5, 1.5, 1],
            filter: ['blur(10px)', 'blur(5px)', 'blur(0px)']
          }}
          transition={{ 
            duration: 2.8, 
            times: [0, 0.6, 1],
            ease: "easeInOut" 
          }}
          className="absolute z-10"
        >
          <Logo hideText size={100} />
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8, duration: 0.8 }}
            className="mt-8 text-center"
          >
            <h2 className="text-white text-3xl font-black tracking-[0.2em] uppercase">ROCKSKAY</h2>
            <p className="text-blue-400/60 text-[10px] font-bold tracking-[0.4em] uppercase mt-2">Personalizing Your Journey</p>
          </motion.div>
        </motion.div>
      </div>

      {/* Particle Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 0.8, 0],
              scale: [0, 1.5, 0],
              x: Math.random() * 1000 - 500,
              y: Math.random() * 1000 - 500 
            }}
            transition={{ 
              duration: 2 + Math.random() * 2, 
              repeat: Infinity,
              delay: Math.random() * 2 
            }}
            className="absolute top-1/2 left-1/2 w-1 h-1 bg-blue-500 rounded-full"
          />
        ))}
      </div>
    </motion.div>
  );
};
