import React from 'react';
import { motion } from 'motion/react';
import { MemeTag } from '../types';
import NeonTubeIcon from './NeonTubeIcon';

interface PackViewProps {
  onOpen: () => void;
  isOpening: boolean;
  category: MemeTag | 'all';
  availableCount: number;
}

export const categoryThemes: Record<string, { 
  color: string; 
  border: string; 
  glow: string; 
  bg: string; 
  accent: string;
  sealColor: string;
  emoji: string;
  pattern: React.ReactNode; 
}> = {
  all: { 
    color: 'text-[#00F9C4]', 
    border: 'border-[#00F9C4]/30', 
    glow: 'shadow-[0_0_20px_rgba(0,249,196,0.25)]', 
    bg: 'from-[#FF007F] via-zinc-950/95 to-[#00F9C4]', 
    accent: '#00F9C4',
    sealColor: '#00F9C4',
    emoji: '🌀',
    pattern: (
      <div className="absolute inset-0 opacity-25 overflow-hidden pointer-events-none">
        {/* Chaos glitch background grid */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08)_1px,transparent_1.5px)] bg-[size:10px_10px]" />
        <div className="absolute inset-x-0 top-1/4 h-8 bg-gradient-to-r from-zinc-500/10 via-zinc-400/10 to-transparent skew-y-3" />
        <div className="absolute inset-x-0 bottom-1/4 h-12 bg-gradient-to-l from-white/5 via-zinc-700/5 to-transparent -skew-y-3" />
      </div>
    )
  },
  funny: { 
    color: 'text-[#FF5500]', 
    border: 'border-[#FF5500]/40', 
    glow: 'shadow-[0_0_25px_rgba(255,85,0,0.35)]', 
    bg: 'from-[#7A000D] via-[#05050C] to-[#E65100]', 
    accent: '#FF5500',
    sealColor: '#FF5500',
    emoji: '🎭',
    pattern: (
      <div className="absolute inset-0 opacity-25 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,85,0,0.08)_1px,transparent_1.5px)] bg-[size:10px_10px]" />
      </div>
    )
  },
  gaming: { 
    color: 'text-[#0070FF]', 
    border: 'border-[#0070FF]/40', 
    glow: 'shadow-[0_0_25px_rgba(0,112,255,0.35)]', 
    bg: 'from-[#0052D4] via-[#04040F] to-[#FF0055]', 
    accent: '#0070FF',
    sealColor: '#0070FF',
    emoji: '🎮',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,112,255,0.15)_1.5px,transparent_1.5px)] bg-[size:16px_16px]" />
        <div className="absolute top-[25%] left-10 w-4 h-4 border-t-2 border-l-2 border-[#0070FF]/40" />
        <div className="absolute bottom-[25%] right-10 w-4 h-4 border-b-2 border-r-2 border-[#0070FF]/40" />
      </div>
    )
  },
  wholesome: { 
    color: 'text-[#FACC15]', 
    border: 'border-[#FACC15]/40', 
    glow: 'shadow-[0_0_25px_rgba(250,204,21,0.35)]', 
    bg: 'from-[#5A007A] via-[#040409] to-[#FACC15]', 
    accent: '#FACC15',
    sealColor: '#FACC15',
    emoji: '🌸',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute w-72 h-72 rounded-full bg-[#FACC15]/5 blur-3xl -top-20 -left-20" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(250,204,21,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(250,204,21,0.02)_1px,transparent_1px)] bg-[size:30px_30px]" />
      </div>
    )
  },
  programming: { 
    color: 'text-[#00E5FF]', 
    border: 'border-[#00E5FF]/40', 
    glow: 'shadow-[0_0_25px_rgba(0,229,255,0.35)]', 
    bg: 'from-[#0A0026] via-[#021014] to-[#00E5FF]', 
    accent: '#00E5FF',
    sealColor: '#00E5FF',
    emoji: '💻',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,229,255,0.03)_1.5px,transparent_1.5px),linear-gradient(90deg,rgba(0,229,255,0.03)_1.5px,transparent_1.5px)] bg-[size:16px_16px]" />
      </div>
    )
  },
  animals: { 
    color: 'text-[#10B981]', 
    border: 'border-[#10B981]/40', 
    glow: 'shadow-[0_0_25px_rgba(16,185,129,0.35)]', 
    bg: 'from-[#064E3B] via-[#02140C] to-[#A855F7]', 
    accent: '#10B981',
    sealColor: '#10B981',
    emoji: '🐱',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.08)_1px,transparent_1.5px)] bg-[size:10px_10px]" />
      </div>
    )
  },
  aesthetic: { 
    color: 'text-[#A855F7]', 
    border: 'border-[#A855F7]/40', 
    glow: 'shadow-[0_0_25px_rgba(168,85,247,0.35)]', 
    bg: 'from-[#3B0066] via-[#0C021B] to-[#FF007F]', 
    accent: '#A855F7',
    sealColor: '#A855F7',
    emoji: '🌌',
    pattern: (
      <div className="absolute inset-0 opacity-25 pointer-events-none overflow-hidden">
        <div 
          className="absolute inset-x-0 bottom-0 h-44 bg-[linear-gradient(rgba(168,85,247,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.12)_1px,transparent_1px)] bg-[size:14px_14px]" 
          style={{ transform: 'perspective(50px) rotateX(45deg)', transformOrigin: 'bottom' }} 
        />
      </div>
    )
  },
  anime: { 
    color: 'text-[#FF007F]', 
    border: 'border-[#FF007F]/40', 
    glow: 'shadow-[0_0_25px_rgba(255,0,127,0.35)]', 
    bg: 'from-[#EC008C] via-[#090212] to-[#FC6767]', 
    accent: '#FF007F',
    sealColor: '#FF007F',
    emoji: '⛩️',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,0,127,0.12)_1px,transparent_1.5px)] bg-[size:12px_12px]" />
        <div className="absolute inset-x-0 top-1/3 h-px bg-gradient-to-r from-transparent via-[#FF007F]/30 to-transparent" />
      </div>
    )
  },
  music: { 
    color: 'text-[#00F9C4]', 
    border: 'border-[#00F9C4]/40', 
    glow: 'shadow-[0_0_25px_rgba(0,249,196,0.35)]', 
    bg: 'from-[#00F9C4] via-[#020C1F] to-[#8F00FF]', 
    accent: '#00F9C4',
    sealColor: '#00F9C4',
    emoji: '🎵',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-y-0 left-1/4 w-12 bg-gradient-to-b from-transparent via-[#00F9C4]/10 to-transparent animate-pulse" />
        <div className="absolute inset-y-0 right-1/4 w-12 bg-gradient-to-b from-[#00F9C4]/10 via-transparent to-transparent animate-pulse" />
      </div>
    )
  },
  tech: { 
    color: 'text-[#3B82F6]', 
    border: 'border-[#3B82F6]/40', 
    glow: 'shadow-[0_0_25px_rgba(59,130,246,0.35)]', 
    bg: 'from-[#1A2A6C] via-[#03030A] to-[#F25300]', 
    accent: '#3B82F6',
    sealColor: '#3B82F6',
    emoji: '🔌',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1.5px,transparent_1.5px),linear-gradient(90deg,rgba(59,130,246,0.03)_1.5px,transparent_1.5px)] bg-[size:16px_16px]" />
      </div>
    )
  },
  sports: { 
    color: 'text-[#EF4444]', 
    border: 'border-[#EF4444]/40', 
    glow: 'shadow-[0_0_25px_rgba(239,68,68,0.35)]', 
    bg: 'from-[#FF416C] via-[#0E0209] to-[#8A2387]', 
    accent: '#EF4444',
    sealColor: '#EF4444',
    emoji: '🏆',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute bottom-6 inset-x-0 h-10 bg-gradient-to-r from-transparent via-[#EF4444]/15 to-transparent skew-y-3" />
      </div>
    )
  },
  cyberpunk: { 
    color: 'text-[#f0ed3a]', 
    border: 'border-[#f0ed3a]/45', 
    glow: 'shadow-[0_0_25px_rgba(240,237,58,0.35)]', 
    bg: 'from-[#0A001F] via-[#100C02] to-[#f0ed3a]', 
    accent: '#f0ed3a',
    sealColor: '#f0ed3a',
    emoji: '🤖',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(240,237,58,0.03)_1.5px,transparent_1.5px),linear-gradient(90deg,rgba(240,237,58,0.03)_1.5px,transparent_1.5px)] bg-[size:12px_12px]" />
      </div>
    )
  },
  naruto: { 
    color: 'text-[#FFA100]', 
    border: 'border-[#FF4500]/50', 
    glow: 'shadow-[0_0_25px_rgba(255,69,0,0.45)]', 
    bg: 'from-[#FF3D00] via-[#0D0401] to-[#FFA000]', 
    accent: '#FF4500',
    sealColor: '#FF4500',
    emoji: '🦊',
    pattern: (
      <div className="absolute inset-0 opacity-25 pointer-events-none overflow-hidden">
        {/* Swirl/Chakra and Fire elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,69,0,0.12)_1.5px,transparent_1.5px)] bg-[size:14px_14px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border border-dashed border-[#FF4500]/25 animate-[spin_20s_linear_infinite]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-double border-[#00C8FF]/15 animate-[spin_10s_linear_infinite_reverse]" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FF3D00]/20 to-transparent filter blur-md" />
      </div>
    )
  },
  crypto: { 
    color: 'text-[#f7931a]', 
    border: 'border-[#f7931a]/40', 
    glow: 'shadow-[0_0_25px_rgba(247,147,26,0.35)]', 
    bg: 'from-[#1B1102] via-[#050403] to-[#f7931a]', 
    accent: '#f7931a',
    sealColor: '#f7931a',
    emoji: '🪙',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(247,147,26,0.06)_2px,transparent_2px)] bg-[size:20px_20px]" />
      </div>
    )
  },
  space: { 
    color: 'text-[#60a5fa]', 
    border: 'border-[#60a5fa]/40', 
    glow: 'shadow-[0_0_25px_rgba(96,165,250,0.35)]', 
    bg: 'from-[#020b24] via-[#02020A] to-[#60a5fa]', 
    accent: '#60a5fa',
    sealColor: '#60a5fa',
    emoji: '🪐',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(96,165,250,0.08)_1px,transparent_1px)] bg-[size:10px_10px]" />
      </div>
    )
  },
  scifi: { 
    color: 'text-[#ac73ff]', 
    border: 'border-[#ac73ff]/40', 
    glow: 'shadow-[0_0_25px_rgba(172,115,255,0.35)]', 
    bg: 'from-[#0E0221] via-[#02020A] to-[#ac73ff]', 
    accent: '#ac73ff',
    sealColor: '#ac73ff',
    emoji: '🚀',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(172,115,255,0.08)_1px,transparent_1px)] bg-[size:10px_10px]" />
      </div>
    )
  },
  vintage: { 
    color: 'text-[#cca43b]', 
    border: 'border-[#cca43b]/40', 
    glow: 'shadow-[0_0_25px_rgba(204,164,59,0.35)]', 
    bg: 'from-[#2E1D02] via-[#0A0703] to-[#cca43b]', 
    accent: '#cca43b',
    sealColor: '#cca43b',
    emoji: '⏳',
    pattern: (
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(204,164,59,0.02)_2px,transparent_2px)] bg-[size:100%_12px]" />
      </div>
    )
  },
  other: { 
    color: 'text-[#9CA3AF]', 
    border: 'border-zinc-800', 
    glow: 'shadow-zinc-500/10', 
    bg: 'from-zinc-950 to-black', 
    accent: '#9CA3AF',
    sealColor: '#9CA3AF',
    emoji: '🌀',
    pattern: (
      <div className="absolute inset-0 opacity-15 flex flex-col justify-between p-4 pointer-events-none">
        <div className="w-full h-full bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:15px_15px]" />
      </div>
    )
  },
};

// Custom design for the card backs that rise out of the wrapper
const CardBack: React.FC<{ theme: any; rotate: number; x: number; scale: number; delay: number }> = ({ theme, rotate, x, scale, delay }) => (
  <motion.div
    initial={{ y: 280, scale: 0.82, opacity: 0, rotate: 0 }}
    animate={{ 
      y: -25, 
      scale, 
      opacity: 1, 
      rotate,
      x,
    }}
    transition={{
      type: 'spring',
      stiffness: 320,
      damping: 22,
      delay: delay * 0.2,
    }}
    className={`absolute w-[8.5rem] h-[12rem] xs:w-[10rem] xs:h-[14rem] sm:w-[12.5rem] sm:h-[17.5rem] md:w-[15rem] md:h-[21rem] bg-[#020204] rounded-[0.8rem] sm:rounded-[1.2rem] border-2 border-zinc-900 flex flex-col justify-between shadow-[0_25px_50px_rgba(0,0,0,0.95)] overflow-hidden flex-shrink-0 p-3 bg-gradient-to-tr from-zinc-950 via-zinc-900/50 to-zinc-950`}
    style={{ transformOrigin: 'bottom center', borderColor: theme.accent + '65' }}
  >
    {/* Holographic glowing borders & grids */}
    <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/5 pointer-events-none animate-[pulse_4s_infinite_ease-in-out]" />
    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:10px_10px] pointer-events-none" />
    
    <div className="absolute inset-1 border border-white/5 rounded-[0.6rem] sm:rounded-[0.9rem] flex flex-col items-center justify-between p-2 sm:p-3 bg-zinc-950/95">
      <svg className="absolute inset-1.5 w-[calc(100%-0.75rem)] h-[calc(100%-0.75rem)] pointer-events-none opacity-20 animate-pulse" overflow="visible">
        <line x1="0" y1="0" x2="100%" y2="100%" stroke={theme.accent} strokeWidth="1" strokeDasharray="3 5" />
        <line x1="100%" y1="0" x2="0" y2="100%" stroke={theme.accent} strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="50%" cy="50%" r="35%" fill="none" stroke={theme.accent} strokeWidth="0.75" strokeDasharray="6 3" />
      </svg>

      <div className="w-full flex justify-between select-none z-10" style={{ color: theme.accent }}>
        <div className="w-2 h-2 border-t-2 border-l-2 border-current opacity-60" />
        <span className="text-[5px] sm:text-[6.5px] tracking-[0.3em] opacity-50 font-mono font-black">VIBEDECK © 2026</span>
        <div className="w-2 h-2 border-t-2 border-r-2 border-current opacity-60" />
      </div>

      {/* PERFECTLY CENTERED CENTRAL ENGINE BLOCK */}
      <div className="absolute top-[50%] left-1/2 -translate-x-1/2 -translate-y-[50%] flex flex-col justify-center items-center gap-2 sm:gap-3.5 select-none z-10 w-full px-2">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-12 h-12 sm:w-16 sm:h-16 rounded-full blur-2xl opacity-25" style={{ backgroundColor: theme.accent }} />
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border border-zinc-800 bg-neutral-950 flex items-center justify-center shadow-lg">
            <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-zinc-950 flex flex-col items-center justify-center" style={{ boxShadow: `0px 0px 10px ${theme.accent}60` }}>
              <span className="text-[5.5px] sm:text-[7px] font-black leading-none text-white font-sans uppercase">VIBE</span>
              <span className="text-[5.5px] sm:text-[7px] font-black leading-none tracking-wider font-sans uppercase mt-0.5" style={{ color: theme.accent }}>DECK</span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <p className="text-[4.5px] sm:text-[6px] font-black uppercase tracking-[0.18em] bg-zinc-950/80 px-2 py-1 border border-zinc-900/60 rounded-lg text-center shadow-md animate-pulse" style={{ color: theme.accent }}>
            COLLECT THE INTERNET
          </p>
        </div>
      </div>

      <div className="w-full h-1" /> {/* Placeholder/spacer to balance flow */}

      <div className="w-full flex justify-between items-center select-none z-10" style={{ color: theme.accent }}>
        <div className="w-2 h-2 border-b-2 border-l-2 border-current opacity-60" />
        <span className="text-[3.5px] sm:text-[4.5px] tracking-[0.15em] text-zinc-500 font-bold font-mono">1ST EDITION CARD</span>
        <div className="w-2 h-2 border-b-2 border-r-2 border-current opacity-60" />
      </div>
    </div>
  </motion.div>
);

export const PackCover: React.FC<{ theme: any; category: string; availableCount: number; showTearLine?: boolean }> = ({ theme, category, availableCount, showTearLine = true }) => (
  <div className={`absolute inset-0 bg-[linear-gradient(115deg,var(--tw-gradient-stops))] ${theme.bg} p-3 xs:p-4 flex flex-col items-center justify-between text-center select-none h-full w-full overflow-hidden rounded-[4px] border border-white/10`}>

    {/* Thematic Background Pattern Grid */}
    {theme.pattern}
    
    {/* REDESIGNED PACK PREMIUM BASE GLARE */}
    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none mix-blend-overlay z-20 opacity-90" />

    {/* Ambient radial lighting flares underneath elements */}
    <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 xs:w-44 xs:h-44 sm:w-56 sm:h-56 rounded-full filter blur-[45px] opacity-25 pointer-events-none" style={{ backgroundColor: theme.accent }} />

    {/* Left Metallic Side Heat Seal Seam */}
    <div className="absolute left-0 top-0 bottom-0 w-3 xs:w-4 sm:w-5 bg-gradient-to-r from-zinc-800 via-zinc-700/60 to-zinc-900 border-r border-black/30 opacity-40 z-20 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.15)_1.5px,transparent_1.5px)] bg-[size:100%_4px]" />
    </div>

    {/* Right Metallic Side Heat Seal Seam */}
    <div className="absolute right-0 top-0 bottom-0 w-3 xs:w-4 sm:w-5 bg-gradient-to-l from-zinc-800 via-zinc-700/60 to-zinc-900 border-l border-black/30 opacity-40 z-20 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.15)_1.5px,transparent_1.5px)] bg-[size:100%_4px]" />
    </div>

    {/* Top Crimpled ridged teeth seal (High-fidelity shiny metallic feel) */}
    <div className="absolute top-0 left-0 right-0 h-[1rem] xs:h-[1.2rem] sm:h-[1.5rem] flex justify-between bg-[#060609] overflow-hidden px-1 border-b border-white/10 shadow-[inset_0_-4px_8px_rgba(0,0,0,0.9),0_1px_3px_rgba(0,0,0,0.8)] z-10">
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none mix-blend-overlay" />
      {[...Array(40)].map((_, i) => (
        <div key={i} className="w-[3px] xs:w-[4px] h-full bg-gradient-to-r from-zinc-700 via-zinc-950 to-zinc-700 border-r border-black/50" />
      ))}
      <div className="absolute inset-x-3 top-0 bottom-0 flex justify-between items-center pointer-events-none z-20 select-none opacity-40 font-mono text-[5px] xs:text-[6px] text-zinc-300 uppercase tracking-widest">
        <span>V.2026 // PACK</span>
        <span>◀ SECURE PACK ▶</span>
      </div>
    </div>

    {/* Sibling element now processes unclipped rendering for maximum reliability */}
    {showTearLine && (
      <div className="absolute left-[3px] right-[3px] border-t-2 border-dashed border-white/20 z-5 pointer-events-none" style={{ top: '13%' }} />
    )}

    {/* Authentic Packaging Decal Details */}
    <div className="absolute top-6 left-3 right-3 flex justify-between items-center pointer-events-none z-10 select-none opacity-50">
      <span className="font-mono text-[4.5px] xs:text-[5.5px] tracking-[0.25em] text-zinc-400 font-bold uppercase">VIBEDECK © 2026</span>
      <span className="font-mono text-[4.5px] xs:text-[5.5px] tracking-[0.2em] text-zinc-400 font-black flex items-center gap-1 uppercase">
        <span className="inline-block w-1 h-1 rounded-full bg-zinc-400 animate-pulse" /> SECURE SEAL
      </span>
    </div>

    {/* Pack Logo Brand Indicator - Glowing Neon Circle with Proper Neon Icon */}
    <div className="relative z-10 mt-6 xs:mt-8 flex items-center justify-center select-none">
      <div 
        className="w-14 h-14 xs:w-16 xs:h-16 rounded-full border-2 bg-zinc-950/95 flex items-center justify-center relative shadow-lg"
        style={{ 
          borderColor: theme.accent, 
          boxShadow: `0 0 16px ${theme.accent}70, inset 0 0 8px ${theme.accent}30` 
        }}
      >
        <div className="absolute inset-0 rounded-full blur-md opacity-25" style={{ backgroundColor: theme.accent }} />
        <NeonTubeIcon category={category} color={theme.accent} size={28} />
      </div>
    </div>

    {/* Title Section (Upgraded with robust collectible style) */}
    <div className="flex-grow flex flex-col justify-center items-center relative z-10 w-full mb-1 sm:mb-2">
      <h3 className="text-[22px] xs:text-[28px] sm:text-[36px] font-black text-white leading-[0.85] tracking-tight text-center uppercase italic drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
        VIBE<br/>DECK
      </h3>
      
      {/* Dynamic pill indicating specific pack category */}
      <div className="mt-1.5 xs:mt-2.5 px-3 py-0.5 rounded-full bg-zinc-950/90 border border-zinc-900 select-none" style={{ borderColor: `${theme.accent}40` }}>
        <p className="text-[6px] xs:text-[7.5px] font-mono font-black tracking-[0.25em] uppercase text-center" style={{ color: theme.accent }}>
          {category === 'all' ? 'CHAOS PACK' : `${category.toUpperCase()} PACK`}
        </p>
      </div>

      {/* Available inventory quantity badge */}
      <div className="mt-1.5 xs:mt-2 flex items-center justify-center gap-1 text-[6px] xs:text-[7px] font-mono font-extrabold tracking-[0.15em] uppercase text-zinc-300 bg-[#07070a]/90 py-0.5 px-2 rounded-full border border-zinc-900/80 shadow-lg select-none">
        <span className="w-1 xs:w-1.5 h-1 xs:h-1.5 rounded-full relative flex">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: theme.accent }} />
          <span className="relative inline-flex rounded-full h-1 xs:h-1.5 w-1 xs:w-1.5" style={{ backgroundColor: theme.accent }} />
        </span>
        <span>{availableCount} AVAILABLE</span>
      </div>
    </div>

    {/* Bottom Details (Authentic layout featuring proper collectible credentials) */}
    <div className="w-full flex flex-col items-center relative z-10 pb-3 xs:pb-4 pt-1 xs:pt-2 border-t border-zinc-900/40">
      <p className="text-white text-[7.5px] xs:text-[8.5px] font-mono font-black tracking-[0.35em] uppercase leading-none">
        10 RANDOM CARDS
      </p>
      <span className="text-[5px] xs:text-[6px] font-mono font-bold tracking-[0.2em] text-zinc-550 uppercase select-none mt-1">
        SECURE PACK CONTAINER
      </span>
    </div>

    {/* Bottom Crimped ridged teeth seal */}
    <div className="absolute bottom-0 left-0 right-0 h-[1rem] xs:h-[1.2rem] sm:h-[1.5rem] flex justify-between bg-[#060609] overflow-hidden px-1 border-t border-white/10 shadow-[inset_0_4px_8px_rgba(0,0,0,0.9),0_-1px_3px_rgba(0,0,0,0.8)] z-10">
      <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent pointer-events-none opacity-50" />
      {[...Array(40)].map((_, i) => (
        <div key={i} className="w-[3px] xs:w-[4px] h-full bg-gradient-to-r from-zinc-700 via-zinc-950 to-zinc-700 border-r border-black/50" />
      ))}
      <div className="absolute inset-x-3 top-0 bottom-0 flex justify-between items-center pointer-events-none z-20 select-none opacity-40 font-mono text-[5px] xs:text-[6px] text-zinc-300 uppercase tracking-widest">
        <span>VIBEDECK // CO</span>
        <span>1ST EDITION</span>
      </div>
    </div>

    {/* REDESIGNED HIGH-END PHOTOREALISTIC HOLO SPECTRAL REFLECTIONS (FROM SCRATCH) */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl xs:rounded-3xl z-25">
      {/* 1. Subtle Shimmer glittering metallic flakes */}
      <div className="absolute inset-0 animate-shimmer-grain opacity-10" />
      {/* 2. Slow breathing Rainbow spectrum glaze overlay */}
      <div className="absolute inset-0 animate-holo-spectrum opacity-25 mix-blend-screen" />
      {/* 3. Sleek Glass Gloss sheen line 1 */}
      <div className="absolute top-0 bottom-0 w-12 animate-glass-sheen-1 opacity-25 bg-white/15" />
      {/* 4. Secondary Soft sheen line 2 */}
      <div className="absolute top-0 bottom-0 w-28 animate-glass-sheen-2 opacity-15 bg-white/10" />
    </div>
  </div>
);

const PackView: React.FC<PackViewProps> = ({ onOpen, isOpening, category, availableCount }) => {
  const theme = categoryThemes[category] || categoryThemes.all;

  // Horizontal split coordinate at 12.5% of the container height with realistic serration, curved waistline taper, and deep triangular V-notch tear points
  const topClipPath = 'polygon(0% 1.5%, 2.5% 0%, 5% 1.5%, 7.5% 0%, 10% 1.5%, 12.5% 0%, 15% 1.5%, 17.5% 0%, 20% 1.5%, 22.5% 0%, 25% 1.5%, 27.5% 0%, 30% 1.5%, 32.5% 0%, 35% 1.5%, 37.5% 0%, 40% 1.5%, 42.5% 0%, 45% 1.5%, 47.5% 0%, 50% 1.5%, 52.5% 0%, 55% 1.5%, 57.5% 0%, 60% 1.5%, 62.5% 0%, 65% 1.5%, 67.5% 0%, 70% 1.5%, 72.5% 0%, 75% 1.5%, 77.5% 0%, 80% 1.5%, 82.5% 0%, 85% 1.5%, 87.5% 0%, 90% 1.5%, 92.5% 0%, 95% 1.5%, 97.5% 0%, 100% 1.5%, 99.2% 3%, 100% 7%, 100% 11%, 95.5% 12.5%, 90% 11.5%, 85% 13.5%, 80% 11.5%, 75% 13.5%, 70% 11.5%, 65% 13.5%, 60% 11.5%, 55% 13.5%, 50% 11.5%, 45% 13.5%, 40% 11.5%, 35% 13.5%, 30% 11.5%, 25% 13.5%, 20% 11.5%, 15% 13.5%, 10% 11.5%, 5% 13.5%, 4.5% 12.5%, 0% 11%, 0% 7%, 0.8% 3%, 0% 1.5%)';
  const bottomClipPath = 'polygon(4.5% 12.5%, 10% 11.5%, 15% 13.5%, 20% 11.5%, 25% 13.5%, 30% 11.5%, 35% 13.5%, 40% 11.5%, 45% 13.5%, 50% 11.5%, 55% 13.5%, 60% 11.5%, 65% 13.5%, 70% 11.5%, 75% 13.5%, 80% 11.5%, 85% 13.5%, 90% 11.5%, 95.5% 12.5%, 100% 14%, 99.4% 20%, 98.6% 32%, 98.0% 45%, 97.6% 52%, 98.0% 60%, 98.6% 72%, 99.4% 85%, 100% 98.5%, 97.5% 100%, 95% 98.5%, 92.5% 100%, 90% 98.5%, 87.5% 100%, 85% 98.5%, 82.5% 100%, 80% 98.5%, 77.5% 100%, 75% 98.5%, 72.5% 100%, 70% 98.5%, 67.5% 100%, 65% 98.5%, 62.5% 100%, 60% 98.5%, 57.5% 100%, 55% 98.5%, 52.5% 100%, 50% 98.5%, 47.5% 100%, 45% 98.5%, 42.5% 100%, 40% 98.5%, 37.5% 100%, 35% 98.5%, 32.5% 100%, 30% 98.5%, 27.5% 100%, 25% 98.5%, 22.5% 100%, 20% 98.5%, 17.5% 100%, 15% 98.5%, 12.5% 100%, 10% 98.5%, 7.5% 100%, 5% 98.5%, 2.5% 100%, 0% 98.5%, 0.6% 85%, 1.4% 72%, 2.0% 60%, 2.4% 52%, 2.0% 45%, 1.4% 32%, 0.6% 20%, 0% 14%, 4.5% 12.5%)';

  const handleAction = () => {
    if (!isOpening) {
      onOpen();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 xs:p-4 w-full relative" style={{ perspective: '1200px' }}>
      
      {/* Container for the 3D pack alignment - perfectly scaled for smartphone screens */}
      <div className="relative w-44 h-[18.5rem] xs:w-52 xs:h-[22rem] sm:w-64 sm:h-[27rem] md:w-76 md:h-[32rem] flex items-center justify-center">
        
        {/* CARD STACK: Rising cards that emerge out of the packet with a satisfying sliding pull-up */}
        {isOpening && (
          <div className="absolute z-20 inset-0 flex items-center justify-center pointer-events-none">
            {/* Card 1: Back/Left */}
            <CardBack theme={theme} rotate={-6} x={-12} scale={0.92} delay={0.15} />
            {/* Card 2: Back/Right */}
            <CardBack theme={theme} rotate={5} x={8} scale={0.95} delay={0.25} />
            {/* Card 3: Main Front/Center */}
            <CardBack theme={theme} rotate={-1} x={0} scale={1.0} delay={0.35} />
            
            {/* Inner glow rising effect */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 0 }}
              animate={{ opacity: [0, 0.5, 0], scale: [0.8, 1.3, 1], y: -50 }}
              transition={{ duration: 1.0, delay: 0.1, ease: 'easeOut' }}
              className="absolute w-40 h-40 sm:w-56 sm:h-56 rounded-full blur-3xl pointer-events-none z-30"
              style={{ backgroundColor: theme.accent }}
            />
          </div>
        )}

        {/* TOP HALF OF THE FOIL WRAPPER: Rips off upwards, to the right & spins away like a clean tear */}
        <motion.div
          onClick={handleAction}
          initial={{ y: 0, x: 0, rotate: 0, opacity: 1, rotateY: 0, rotateX: 0 }}
          animate={isOpening ? {
            y: -260,
            x: 100,
            rotate: 45,
            opacity: 0,
            scale: 0.85,
          } : {
            y: 0,
            x: 0,
            rotate: 0,
            opacity: 1,
          }}
          whileHover={!isOpening ? { 
            scale: 1.04, 
            rotateY: 8, 
            rotateX: -4,
            transition: { duration: 0.4 }
          } : {}}
          whileTap={!isOpening ? { scale: 0.97 } : {}}
          transition={isOpening ? {
            type: 'spring',
            stiffness: 380,
            damping: 24,
            mass: 0.7,
          } : {
            type: 'spring',
            stiffness: 125,
            damping: 18,
          }}
          className="absolute inset-0 cursor-pointer z-40 select-none rounded-[4px]"
          style={{
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            filter: 'drop-shadow(0px 8px 16px rgba(0,0,0,0.65))',
          }}
        >
          {/* Clipped pack face content */}
          <div 
            className="absolute inset-0 bg-zinc-950 overflow-hidden rounded-[4px] border border-zinc-900/60"
            style={{
              clipPath: topClipPath,
              WebkitClipPath: topClipPath,
            }}
          >
            <PackCover theme={theme} category={category} availableCount={availableCount} showTearLine={false} />
          </div>
        </motion.div>

        {/* BOTTOM HALF OF THE FOIL WRAPPER: Sinks downwards gently and fades to reveal rising slide-up deck */}
        <motion.div
          onClick={handleAction}
          initial={{ y: 0, rotate: 0, opacity: 1, rotateY: 0, rotateX: 0 }}
          animate={isOpening ? {
            y: 90,
            rotate: 3,
            opacity: 0,
            scale: 0.95,
          } : {
            y: 0,
            rotate: 0,
            opacity: 1,
          }}
          whileHover={!isOpening ? { 
            scale: 1.04, 
            rotateY: 8, 
            rotateX: -4,
            transition: { duration: 0.4 }
          } : {}}
          whileTap={!isOpening ? { scale: 0.97 } : {}}
          transition={isOpening ? {
            type: 'spring',
            stiffness: 380,
            damping: 24,
            mass: 0.7,
          } : {
            type: 'spring',
            stiffness: 125,
            damping: 18,
          }}
          className="absolute inset-0 cursor-pointer z-30 select-none rounded-[4px]"
          style={{
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            filter: 'drop-shadow(0px 12px 28px rgba(0,0,0,0.75))',
          }}
        >
          {/* Clipped pack face content */}
          <div 
            className="absolute inset-0 bg-zinc-950 overflow-hidden rounded-[4px] border border-zinc-900/60"
            style={{
              clipPath: bottomClipPath,
              WebkitClipPath: bottomClipPath,
            }}
          >
            <PackCover theme={theme} category={category} availableCount={availableCount} showTearLine={true} />
          </div>
        </motion.div>

      </div>

      {/* Subtle bottom shadow floor indicator closer to base */}
      <motion.div 
        animate={isOpening ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 0.5 }}
        transition={{ duration: 0.6 }}
        className="mt-1 w-28 h-1.5 bg-black/60 blur-lg rounded-[100%] pointer-events-none"
      />
    </div>
  );
};

export default PackView;
