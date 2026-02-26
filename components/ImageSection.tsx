
import React from 'react';
import { motion } from 'framer-motion';
import { Logo } from '../constants';

export const ImageSection: React.FC = () => {
  return (
    <div className="relative h-full w-full rounded-[40px] overflow-hidden shadow-2xl">
      <motion.img 
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.6 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        src="https://images.unsplash.com/photo-1522071823991-b9671f30c46f?auto=format&fit=crop&w=1000&q=80" 
        className="absolute inset-0 w-full h-full object-cover grayscale"
        alt="Professional team"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#1e4b8f]/90 via-[#0f172a]/95 to-black"></div>

      {/* Brand Text */}
      <div className="absolute top-20 left-12 right-12 z-10">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {/* Subtle Watermark Logo */}
          <div className="mb-8 opacity-40">
            <Logo hideText size={120} />
          </div>
          
          <h2 className="text-white text-5xl font-black leading-tight tracking-tighter mb-4">
            FIND YOUR <span className="text-[#e5b64c]">PEAK</span> PERFORMANCE
          </h2>
          <div className="h-2 w-24 bg-[#e5b64c] rounded-full mb-6"></div>
          <p className="text-slate-300 text-lg font-medium leading-relaxed max-w-sm">
            Leveraging AI-driven matching to connect elite talent with visionary companies globally.
          </p>
        </motion.div>
      </div>

      {/* Dynamic Stats UI Elements */}
      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-16 right-12 p-8 bg-white/10 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-2xl w-80"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex flex-col">
            <span className="text-[#e5b64c] text-3xl font-black">2.4k+</span>
            <span className="text-white/60 text-[10px] font-black uppercase tracking-widest">Active Placements</span>
          </div>
          <div className="w-12 h-12 bg-[#e5b64c]/20 rounded-2xl flex items-center justify-center">
            <svg className="w-6 h-6 text-[#e5b64c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>
        
        <div className="space-y-4">
          {[
            { label: 'Market Reach', val: 94, color: '#e5b64c' },
            { label: 'Success Rate', val: 88, color: '#60a5fa' }
          ].map((stat, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between text-[10px] font-black text-white/40 uppercase tracking-widest">
                <span>{stat.label}</span>
                <span>{stat.val}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${stat.val}%` }}
                  transition={{ delay: 1.5 + (i * 0.2), duration: 1.5 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: stat.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Floating Badge with Logo */}
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-2/3 left-12 p-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center gap-4"
      >
        <div className="w-10 h-10 bg-[#e5b64c]/20 rounded-full flex items-center justify-center">
          <Logo hideText size={24} />
        </div>
        <div>
          <p className="text-white text-xs font-black uppercase tracking-wider">Live Tracking</p>
          <p className="text-white/50 text-[10px]">14 Partners looking for Devs</p>
        </div>
      </motion.div>
    </div>
  );
};
