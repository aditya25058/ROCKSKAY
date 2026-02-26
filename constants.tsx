
import React from 'react';

export const COLORS = {
  primary: '#1e4b8f', // Shield Blue from logo
  accent: '#e5b64c',  // Gold from handshake
  accentHover: '#d4a137',
  bgLight: '#f0f4f8',
  textMain: '#1e293b',
  textMuted: '#64748b',
};

export const Logo: React.FC<{ className?: string; hideText?: boolean; size?: number }> = ({ 
  className = "", 
  hideText = false,
  size = 56 
}) => (
  <div className={`flex items-center gap-4 group cursor-pointer ${className}`}>
    <div 
      className="relative flex items-center justify-center transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3"
      style={{ width: size, height: size * 1.2 }}
    >
      <svg viewBox="0 0 120 150" className="w-full h-full drop-shadow-2xl">
        {/* Above the Shield: Person & Cloud */}
        <path d="M45 40 C45 35 50 30 55 30 S65 35 65 40" stroke="#e5b64c" fill="none" strokeWidth="2" /> {/* Cloud hint */}
        <circle cx="50" cy="25" r="4" fill="#e5b64c" /> {/* Head */}
        <path d="M50 29 L50 45 L35 30 M50 29 L65 15" stroke="#e5b64c" strokeWidth="3" strokeLinecap="round" /> {/* Reaching Body */}
        <path d="M68 12 L71 18 L77 18 L73 22 L75 28 L70 24 L65 28 L67 22 L63 18 L69 18 Z" fill="#e5b64c" /> {/* Star */}
        
        {/* Shield */}
        <path 
          d="M10 50 L110 50 L110 90 C110 120 60 145 60 150 C60 145 10 120 10 90 Z" 
          fill="#1e4b8f" 
        />
        
        {/* Mountains inside shield */}
        <path d="M10 90 L35 65 L55 85 L85 60 L110 90" fill="#163a70" opacity="0.5" />
        <path d="M25 90 L50 70 L70 85 L95 65 L110 85 V90 Z" fill="#e5b64c" opacity="0.3" />

        {/* Handshake */}
        <g transform="translate(30, 95) scale(0.6)" fill="#e5b64c">
          <path d="M40 10 C35 10 30 15 30 20 L10 40 C5 45 5 55 10 60 L30 80 C35 85 45 85 50 80 L70 60 C75 55 75 45 70 40 L50 20 C50 15 45 10 40 10 Z" opacity="0.2" />
          <path d="M20 45 L40 65 M30 35 L50 55 M60 45 L40 65" stroke="#e5b64c" strokeWidth="6" strokeLinecap="round" />
          <path d="M15 50 Q30 65 45 50 M45 50 Q60 35 75 50" stroke="#e5b64c" strokeWidth="4" fill="none" />
        </g>
      </svg>
    </div>
    
    {!hideText && (
      <div className="flex flex-col">
        <span className="text-slate-800 font-extrabold text-3xl tracking-tight leading-none uppercase">ROCKSKAY</span>
        <span className="text-[10px] font-medium text-blue-600/60 tracking-[0.4em] uppercase mt-1">Partners in Success</span>
      </div>
    )}
  </div>
);
