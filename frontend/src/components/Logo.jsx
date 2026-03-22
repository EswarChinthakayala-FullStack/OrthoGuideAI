import React from 'react';

export const Logo = ({ size = 32, className = "", hideText = false, textColor = "text-gray-900" }) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 40 40" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
      >
        <rect width="40" height="40" rx="10" fill="url(#logo-grad)" />
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#16a34a" />
            <stop offset="1" stopColor="#15803d" />
          </linearGradient>
        </defs>
        
        {/* Stylized Aligner/Smile Shape */}
        <path d="M12 20C12 20 12 28 20 28C28 28 28 20 28 20" stroke="white" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 18V14C12 13.4477 12.4477 13 13 13H15C15.5523 13 16 13.4477 16 14V16" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 16V14C24 13.4477 24.4477 13 25 13H27C27.5523 13 28 13.4477 28 14V18" stroke="white" strokeWidth="2" strokeLinecap="round" />
        
        {/* Sparkle/Guide Dot */}
        <circle cx="30" cy="12" r="4" fill="#86efac" />
      </svg>
      {!hideText && (
        <span className={`font-black tracking-tight ${textColor}`} style={{ fontSize: size * 0.55 }}>
          Ortho<span className="text-green-600">Guide</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
