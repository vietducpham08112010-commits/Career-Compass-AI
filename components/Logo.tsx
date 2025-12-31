
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  isThinking?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = 48, isThinking = false }) => {
  return (
    <div 
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center ${className} ${!isThinking ? 'logo-magnetic' : ''}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_0_12px_rgba(99,102,241,0.4)]">
        <defs>
          <linearGradient id="logoIndigo" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id="logoCyan" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>
          <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        
        {/* Vòng tròn ngoài hòa hợp website */}
        <circle cx="50" cy="50" r="46" fill="rgba(0,0,0,0.8)" stroke="white" strokeWidth="0.5" className="opacity-20" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="white" strokeWidth="1" strokeDasharray="1 6" className="opacity-30" />
        
        {/* Kim la bàn - Cập nhật màu Indigo & Cyan */}
        <g className={isThinking ? 'animate-compass-thinking' : ''}>
          {/* Kim trên - Indigo */}
          <path d="M50 12 L58 48 L50 54 L42 48 Z" fill="url(#logoIndigo)" stroke="white" strokeWidth="0.2" />
          {/* Kim dưới - Cyan */}
          <path d="M50 88 L42 52 L50 46 L58 52 Z" fill="url(#logoCyan)" stroke="white" strokeWidth="0.2" className="opacity-90" />
          
          {/* Tâm la bàn phát sáng */}
          <circle cx="50" cy="50" r="4" fill="url(#centerGlow)" />
          <circle cx="50" cy="50" r="1.5" fill="white" />
        </g>
      </svg>
      
      {isThinking && (
        <div className="absolute inset-0 rounded-full border border-indigo-400/30 animate-ping opacity-30"></div>
      )}
    </div>
  );
};
