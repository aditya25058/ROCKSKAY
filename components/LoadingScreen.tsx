
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Opportunities don't happen, you create them.", author: "Chris Grosser" },
  { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
  { text: "Your talent determines what you can do. Your motivation determines how much you are willing to do.", author: "Lou Holtz" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" }
];

// Strictly using web app theme colors
const THEME_COLORS = [
  '#1e4b8f', // Shield Blue
  '#e5b64c', // Gold
];

export const LoadingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const brand = "ROCKSKAY".split("");

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    const quoteTimer = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % QUOTES.length);
    }, 4000);

    return () => {
      clearInterval(timer);
      clearInterval(quoteTimer);
    };
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-6"
    >
      {/* Dynamic Juggling Letters */}
      <div className="flex gap-1 md:gap-3 mb-16">
        {brand.map((letter, i) => {
          // Varied bounce heights based on index
          const bounceHeight = -25 - (i % 3) * 12;
          const rotation = i % 2 === 0 ? 10 : -10;
          
          return (
            <motion.span
              key={i}
              initial={{ y: 0, rotate: 0, scale: 1 }}
              animate={{ 
                y: [0, bounceHeight, 0],
                rotate: [0, rotation, 0],
                scale: [1, 1.15, 1],
                color: [
                  THEME_COLORS[i % THEME_COLORS.length], 
                  THEME_COLORS[(i + 1) % THEME_COLORS.length], 
                  THEME_COLORS[i % THEME_COLORS.length]
                ]
              }}
              transition={{ 
                duration: 1.4, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: i * 0.12 
              }}
              className="text-6xl md:text-8xl font-extrabold tracking-tighter select-none"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {letter}
            </motion.span>
          );
        })}
      </div>

      {/* Ultra-Thin Minimalist Progress Bar */}
      <div className="w-full max-w-sm h-[2px] bg-slate-50 rounded-full overflow-hidden mb-8">
        <motion.div 
          className="h-full bg-gradient-to-r from-[#1e4b8f] to-[#e5b64c]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ ease: "linear" }}
        />
      </div>

      {/* Progress Metric */}
      <motion.div 
        className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.5em] mb-20"
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Syncing Credentials • {progress}%
      </motion.div>

      {/* Caligraphic Quotes Overlay */}
      <div className="w-full max-w-3xl text-center h-48 flex items-center justify-center relative px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={quoteIndex}
            initial={{ y: 20, opacity: 0, filter: 'blur(10px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -20, opacity: 0, filter: 'blur(10px)' }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-6"
          >
            <span className="text-3xl md:text-5xl text-slate-800 font-calligraphy italic leading-tight max-w-2xl">
              "{QUOTES[quoteIndex].text}"
            </span>
            <div className="flex items-center gap-3">
              <div className="w-8 h-[1px] bg-slate-200"></div>
              <span className="text-[10px] font-serif-elegant font-bold uppercase tracking-[0.3em] text-[#e5b64c]">
                {QUOTES[quoteIndex].author}
              </span>
              <div className="w-8 h-[1px] bg-slate-200"></div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle Atmosphere */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.2, 0.1],
            x: ['-50%', '-45%', '-50%'],
            y: ['-50%', '-52%', '-50%']
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 w-[800px] h-[800px] bg-slate-50 rounded-full blur-[120px]"
        />
      </div>
    </motion.div>
  );
};
