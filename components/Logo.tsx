
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  dark?: boolean;
  isThinking?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = 48, dark = false, isThinking = false }) => {
  const primaryColor = "#818cf8"; // Indigo-400
  const accentColor = "#22d3ee"; // Cyan-400
  const whiteColor = "#FFFFFF";
  
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 512 512" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} transition-all duration-700 ease-in-out`}
    >
      <defs>
        <filter id="hyperGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="15" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={whiteColor} />
          <stop offset="100%" stopColor={primaryColor} />
        </linearGradient>
      </defs>
      
      <style>
        {`
          @keyframes needle-random-search {
            0% { transform: rotate(0deg); }
            15% { transform: rotate(160deg); }
            35% { transform: rotate(45deg); }
            55% { transform: rotate(280deg); }
            75% { transform: rotate(110deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes needle-gentle-drift {
            0%, 100% { transform: rotate(-5deg); }
            50% { transform: rotate(15deg); }
          }
          .animate-needle-thinking {
            animation: needle-random-search 5s infinite cubic-bezier(0.4, 0, 0.2, 1);
            transform-origin: center;
          }
          .animate-needle-idle {
            animation: needle-gentle-drift 6s infinite ease-in-out;
            transform-origin: center;
          }
        `}
      </style>
      
      <g>
        {/* Outer Ring */}
        <circle cx="256" cy="256" r="235" stroke="url(#glowGrad)" strokeWidth="12" strokeDasharray="60 30" opacity="0.6" />
        <circle cx="256" cy="256" r="215" stroke={whiteColor} strokeWidth="1" opacity="0.2" />
        
        {/* Direction Points */}
        <circle cx="256" cy="30" r="12" fill={whiteColor} filter="url(#hyperGlow)" />
        <circle cx="256" cy="482" r="8" fill={whiteColor} opacity="0.3" />
        <circle cx="30" cy="256" r="8" fill={whiteColor} opacity="0.3" />
        <circle cx="482" cy="256" r="8" fill={whiteColor} opacity="0.3" />

        {/* Needle */}
        <g className={isThinking ? "animate-needle-thinking" : "animate-needle-idle"}>
          {/* North - Brighter */}
          <path 
            d="M256 50L315 256L256 220L197 256L256 50Z" 
            fill={whiteColor} 
            stroke={primaryColor} 
            strokeWidth="3" 
            strokeLinejoin="round"
            filter="url(#hyperGlow)"
          />
          {/* South */}
          <path 
            d="M256 462L197 256L256 292L315 256L256 462Z" 
            fill={primaryColor} 
            stroke={whiteColor} 
            strokeWidth="1" 
            opacity="0.5"
          />
          {/* Center Hub */}
          <circle cx="256" cy="256" r="30" fill="black" stroke={whiteColor} strokeWidth="5" />
          <circle cx="256" cy="256" r="14" fill={accentColor} filter="url(#hyperGlow)" />
        </g>
      </g>
    </svg>
  );
};
