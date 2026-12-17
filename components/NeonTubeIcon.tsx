import React from 'react';

interface NeonTubeIconProps {
  category: string;
  color: string;
  size?: number | string;
}

export const NeonTubeIcon: React.FC<NeonTubeIconProps> = ({ category, color, size = 32 }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className="transition-all duration-300 transform group-hover:scale-110"
      style={{ filter: `drop-shadow(0 0 3px ${color}) drop-shadow(0 0 6px ${color})` }}
    >
      {category === 'all' && (
        <>
          <circle cx="12" cy="12" r="6" />
          <path d="M12 2v20M2 12h20" />
          <path d="m17 17 3 3M7 7l-3-3M17 7l3-3M7 17l-3 3" />
        </>
      )}
      {category === 'funny' && (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14c1.5 2 2.5 2 4 2s2.5 0 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="3" />
          <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="3" />
        </>
      )}
      {category === 'gaming' && (
        <>
          <rect x="2" y="6" width="20" height="12" rx="4" />
          <path d="M6 12h4M8 10v4" />
          <circle cx="15" cy="11" r="1" fill={color} />
          <circle cx="17" cy="13" r="1" fill={color} />
        </>
      )}
      {category === 'wholesome' && (
        <>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </>
      )}
      {category === 'programming' && (
        <>
          <path d="m18 16 4-4-4-4M6 8l-4 4 4 4M14 4l-4 16" />
        </>
      )}
      {category === 'animals' && (
        <>
          <circle cx="12" cy="14" r="4" />
          <circle cx="6.5" cy="8.5" r="2.5" />
          <circle cx="10" cy="5.5" r="2.5" />
          <circle cx="14" cy="5.5" r="2.5" />
          <circle cx="17.5" cy="8.5" r="2.5" />
        </>
      )}
      {category === 'aesthetic' && (
        <>
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          <path d="M19 3v3M17.5 4.5h3" strokeWidth="1" />
        </>
      )}
      {category === 'anime' && (
        <>
          <path d="M4 6h16M2 4h20M6 6v14M18 6v14M9 10h6" />
        </>
      )}
      {category === 'music' && (
        <>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </>
      )}
      {category === 'tech' && (
        <>
          <rect x="5" y="5" width="14" height="14" rx="3" />
          <rect x="9" y="9" width="6" height="6" rx="1" />
          <path d="M9 1v4M15 1v4M9 19v4M15 19v4M19 9h4M19 15h4M1 9h4M1 15h4" />
        </>
      )}
      {category === 'sports' && (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12M2 12h20M12 2v20" />
        </>
      )}
      {category === 'cyberpunk' && (
        <>
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          <rect x="2" y="10" width="4" height="4" rx="1" />
          <rect x="18" y="10" width="4" height="4" rx="1" />
        </>
      )}
      {category === 'crypto' && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 6v12M10 8h3.5a1.5 1.5 0 1 1 0 3M10 11h4a1.5 1.5 0 1 1 0 3H10" />
        </>
      )}
      {category === 'scifi' && (
        <>
          <path d="M12 2v16M8 12c-2 2-2 5-2 5h12s0-3-2-5" />
          <path d="M12 2c2 3 3 7 3 10H9C9 9 10 5 12 2Z" />
        </>
      )}
      {category === 'space' && (
        <>
          <circle cx="12" cy="12" r="6" />
          <ellipse cx="12" cy="12" rx="11" ry="3.5" transform="rotate(-20 12 12)" />
        </>
      )}
      {category === 'vintage' && (
        <>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <rect x="5" y="9" width="4" height="4" rx="1" />
          <circle cx="15" cy="11" r="3" />
        </>
      )}
      {category === 'naruto' && (
        <>
          {/* Beautiful ninja leaf protector plate details */}
          <rect x="3" y="8" width="18" height="8" rx="2" strokeWidth="1.5" />
          <circle cx="5" cy="12" r="0.75" fill={color} />
          <circle cx="19" cy="12" r="0.75" fill={color} />
          {/* High-impact Leaf Village swirl symbol inside */}
          <path d="M12 12c-1.2 0-2-.8-2-1.8 0-1 .8-1.7 1.8-1.7 1.3 0 2.2 1.1 2.2 2.3 0 1.6-1.5 2.7-4 3" strokeWidth="1.5" />
          <path d="M9.5 11l-1.5 1.5M9.5 11l1.5-1.5" strokeWidth="1" />
        </>
      )}
    </svg>
  );
};

export default NeonTubeIcon;
