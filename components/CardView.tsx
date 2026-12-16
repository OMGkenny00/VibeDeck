import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageCard, Rarity } from '../types';
import { getCardMetadata, shortenTitle } from '../utils';
import { playSynthSound } from '../services/audioService';
import { categoryThemes } from './PackView';

interface CardViewProps {
  card: ImageCard;
  onReveal: () => void;
  isTop?: boolean;
  stackIndex: number;
  startFlipped?: boolean;
  isRevealStage?: boolean;
}

export const rarityConfig: Record<Rarity, {
  name: string;
  accentColor: string;
  borderColor: string;
  textColor: string;
  glow: string;
  bgGradient: string;
}> = {
  common: {
    name: 'COMMON',
    accentColor: '#3f3f46',
    borderColor: 'border-zinc-800',
    textColor: 'text-zinc-400',
    glow: 'shadow-zinc-950/60',
    bgGradient: 'from-zinc-950 to-black',
  },
  uncommon: {
    name: 'UNCOMMON',
    accentColor: '#D2F53E',
    borderColor: 'border-[#D2F53E]/40',
    textColor: 'text-[#D2F53E]',
    glow: 'shadow-[#D2F53E]/10',
    bgGradient: 'from-zinc-950 via-[#D2F53E]/5 to-black',
  },
  rare: {
    name: 'RARE',
    accentColor: '#00E5FF',
    borderColor: 'border-[#00E5FF]/40',
    textColor: 'text-[#00E5FF]',
    glow: 'shadow-[#00E5FF]/20',
    bgGradient: 'from-zinc-950 via-[#00E5FF]/5 to-black',
  },
  legendary: {
    name: 'LEGENDARY',
    accentColor: '#facc15',
    borderColor: 'border-amber-400 border-[2px]',
    textColor: 'text-amber-400 font-extrabold',
    glow: 'shadow-[0_0_35px_rgba(245,158,11,0.5)]',
    bgGradient: 'from-zinc-950 via-amber-500/10 to-black',
  },
  mythic: {
    name: 'MYTHIC',
    accentColor: '#FF007F',
    borderColor: 'border-[#FF007F] border-[2px.5px]',
    textColor: 'text-[#FF007F] font-black',
    glow: 'shadow-[0_0_45px_rgba(255,0,127,0.7),0_0_20px_rgba(0,229,255,0.4)]',
    bgGradient: 'from-zinc-950 via-[#FF007F]/15 to-black',
  },
};

const tagStyles: Record<string, string> = {
  wholesome: 'bg-emerald-500/10 text-emerald-450 border-emerald-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(16,185,129,0.15)]',
  gaming: 'bg-pink-500/10 text-pink-450 border-pink-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(236,72,153,0.15)]',
  funny: 'bg-orange-500/10 text-orange-400 border-orange-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(249,115,22,0.15)]',
  programming: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(6,182,212,0.15)]',
  animals: 'bg-amber-500/10 text-amber-400 border-amber-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(245,158,11,0.15)]',
  aesthetic: 'bg-purple-500/10 text-purple-400 border-purple-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(168,85,247,0.15)]',
  anime: 'bg-red-500/10 text-red-400 border-red-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(239,68,68,0.15)]',
  music: 'bg-teal-500/10 text-teal-400 border-teal-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(20,184,166,0.15)]',
  cyberpunk: 'bg-gradient-to-r from-yellow-300/25 via-cyan-500/20 to-fuchsia-500/25 text-[#f0ed3a] border-yellow-400/50 shadow-[0_0_15px_rgba(240,237,58,0.45)] animate-pulse font-extrabold tracking-[0.25em] font-mono',
  naruto: 'bg-gradient-to-r from-[#FF4500]/50 via-yellow-500/30 to-red-600/50 text-[#FFD700] border-orange-500/80 shadow-[0_0_20px_rgba(255,100,0,0.65)] animate-pulse font-extrabold tracking-[0.25em] font-mono',
  other: 'bg-zinc-850/50 text-zinc-400 border-zinc-700/50',
};

const CardView: React.FC<CardViewProps> = ({ card, onReveal, isTop, stackIndex, startFlipped, isRevealStage }) => {
  const config = rarityConfig[card.rarity] || rarityConfig.common;
  const meta = getCardMetadata(card);

  const packTheme = categoryThemes[card.tags?.[0] || 'all'] || categoryThemes.all;

  const [mediaUrl, setMediaUrl] = useState(card.imageUrl);
  const [isVideofied, setIsVideofied] = useState(card.mediaType === 'video');
  const [isFlipped, setIsFlipped] = useState(startFlipped || false);
  const [selectedCardBack, setSelectedCardBack] = useState('default');

  useEffect(() => {
    setMediaUrl(card.imageUrl);
    setIsVideofied(card.mediaType === 'video');
  }, [card.imageUrl, card.mediaType]);

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const stored = localStorage.getItem('vibedeck_selected_card_back') || 'default';
        setSelectedCardBack(stored);
      } catch {}
    };
    handleStorageChange();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('vibedeck_cardback_changed', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('vibedeck_cardback_changed', handleStorageChange);
    };
  }, []);

  // Card stacking positions
  const xOffset = isTop ? 0 : -6 * Math.min(stackIndex, 3);
  const yOffset = isTop ? 0 : 6 * Math.min(stackIndex, 3);
  const zOffset = isTop ? 0 : -12 * Math.min(stackIndex, 3);
  const scale = 1 - Math.min(stackIndex, 3) * 0.012;
  const opacity = Math.max(0, 1 - stackIndex * 0.18);

  const rotateX = isTop ? 0 : 5 - Math.min(stackIndex, 3) * 1;
  const rotateY = isTop ? 0 : -5 + Math.min(stackIndex, 3) * 1;
  const rotateZ = isTop ? 0 : -0.5 * stackIndex;

  return (
    <motion.div
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        margin: '0 auto',
        transformOrigin: 'bottom center',
        zIndex: 50 - stackIndex,
        cursor: isTop ? 'grab' : 'default',
        touchAction: 'none',
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
      }}
      drag={isTop ? 'y' : false}
      dragConstraints={{ top: -800, bottom: 0 }}
      dragElastic={{ top: 0.5, bottom: 0.1 }}
      onDragEnd={(event, info) => {
        if (info.offset.y < -80 || info.velocity.y < -250) {
          onReveal();
        }
      }}
      onClick={(e) => {
        // Fix target elements so button click does not propagate
        const target = e.target as HTMLElement;
        if (target.closest('button') || target.closest('a')) {
          e.stopPropagation();
          return;
        }
        if (isTop) {
          setIsFlipped(prev => {
            const next = !prev;
            playSynthSound('cardFlip');
            return next;
          });
        }
      }}
      initial={{ 
        opacity: 0, 
        y: yOffset + 240, 
        scale: scale * 0.85, 
        rotateX: rotateX + 8,
        rotateY: rotateY,
        rotateZ: rotateZ - 1,
      }}
      animate={{
        x: xOffset,
        y: yOffset,
        z: zOffset,
        scale: scale,
        opacity: opacity,
        rotateX: rotateX,
        rotateY: rotateY,
        rotateZ: rotateZ,
      }}
      whileHover={isTop ? {
        rotateX: 4,
        rotateY: -4,
        scale: 1.02,
        y: yOffset - 3,
        transition: { duration: 0.2 }
      } : {}}
      exit={{
        y: -1000,
        rotateZ: -12,
        scale: 1.05,
        opacity: 0,
        transition: { 
          type: 'spring',
          stiffness: 200,
          damping: 20,
        }
      }}
      transition={{
        type: 'spring',
        stiffness: 220,
        damping: 25,
        mass: 0.8,
      }}
      className="group"
    >
      <style>{`
        @keyframes sweep {
          0% { transform: translate(-150%, -150%) rotate(-45deg); opacity: 0; }
          15% { opacity: 0.9; }
          40% { transform: translate(150%, 150%) rotate(-45deg); opacity: 0; }
          100% { transform: translate(150%, 150%) rotate(-45deg); opacity: 0; }
        }
        @keyframes floatingSpecs {
          0% { transform: translateY(0) translateX(0) scale(1) rotate(0deg); opacity: 0; }
          20% { opacity: 0.95; }
          60% { transform: translateY(-80px) translateX(25px) scale(0.8) rotate(45deg); opacity: 0.95; }
          100% { transform: translateY(-160px) translateX(-10px) scale(0.4) rotate(90deg); opacity: 0; }
        }
        @keyframes floatingSpecs2 {
          0% { transform: translateY(0) translateX(0) scale(1) rotate(0deg); opacity: 0; }
          20% { opacity: 0.95; }
          60% { transform: translateY(-90px) translateX(-30px) scale(0.9) rotate(-30deg); opacity: 0.95; }
          100% { transform: translateY(-180px) translateX(15px) scale(0.5) rotate(-60deg); opacity: 0; }
        }
        @keyframes mythicGlow {
          0%, 100% { 
            box-shadow: 0 0 35px rgba(255, 0, 127, 0.6), 0 0 15px rgba(0, 229, 255, 0.4);
            border-color: rgba(255, 0, 127, 1);
          }
          33% {
            box-shadow: 0 0 45px rgba(124, 58, 237, 0.8), 0 0 25px rgba(255, 0, 127, 0.5);
            border-color: rgba(124, 58, 237, 1);
          }
          66% {
            box-shadow: 0 0 35px rgba(0, 229, 255, 0.7), 0 0 20px rgba(124, 58, 237, 0.4);
            border-color: rgba(0, 229, 255, 1);
          }
        }
        @keyframes mythicGlitch {
          0%, 95%, 100% { transform: none; filter: none; }
          96% { transform: translate(-2px, 1px) skewX(2deg); filter: hue-rotate(90deg); }
          97% { transform: translate(2px, -1px) skewX(-2deg); filter: saturate(1.5); }
          98% { transform: translate(-1px, -2px); filter: contrast(1.2); }
        }
        @keyframes legendaryPulse {
          0%, 100% { box-shadow: 0 0 30px rgba(245, 158, 11, 0.45); }
          50% { box-shadow: 0 0 50px rgba(245, 158, 11, 0.8), 0 0 15px rgba(250, 204, 21, 0.4); }
        }
        @keyframes holoGradient {
          0% { background-position: 0% 0%; }
          50% { background-position: 100% 100%; }
          100% { background-position: 0% 0%; }
        }
      `}</style>

      {/* 3D Flippable card content container */}
      <motion.div
        initial={{ rotateY: startFlipped ? 180 : 0 }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="w-full h-full relative"
      >
        
        {/* ==================== FRONT SIDE OF CARD ==================== */}
        <div 
          className={`absolute inset-0 w-full h-full flex flex-col bg-[#050508] rounded-[2.2rem] border-2 transition-all duration-350 overflow-hidden select-none ${config.borderColor} ${isTop ? config.glow : 'shadow-none'} 
            ${card.rarity === 'mythic' && isTop ? 'animate-[mythicGlow_5s_infinite_ease-in-out,mythicGlitch_6s_infinite_linear]' : ''} 
            ${card.rarity === 'legendary' && isTop ? 'animate-[legendaryPulse_3.5s_infinite_ease-in-out]' : ''}
          `}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            opacity: isFlipped ? 0 : 1,
            pointerEvents: isFlipped ? 'none' : 'auto',
            transition: 'opacity 0.22s ease-in-out',
          }}
        >
          {/* Holographic foil reflection for legendary and mythic cards */}
          {(card.rarity === 'legendary' || card.rarity === 'mythic') && (
            <div className="absolute inset-0 pointer-events-none rounded-[2rem] overflow-hidden z-[40] mix-blend-screen">
              {/* Metallic gloss layer */}
              <div 
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage: 'linear-gradient(115deg, transparent 20%, rgba(255, 255, 255, 0.25) 30%, rgba(255, 255, 255, 0.6) 45%, rgba(255, 255, 255, 0.25) 60%, transparent 80%)',
                  backgroundSize: '300% 300%',
                  animation: 'holoGradient 5s ease-in-out infinite'
                }}
              />
              {/* Rainbow holographic layer */}
              <div 
                className="absolute inset-0 opacity-25 mix-blend-screen"
                style={{
                  backgroundImage: card.rarity === 'legendary' 
                    ? 'linear-gradient(135deg, rgba(255, 200, 0, 0.6) 0%, rgba(40, 20, 0, 0.4) 40%, rgba(255, 220, 0, 0.6) 100%)'
                    : 'linear-gradient(135deg, rgba(255, 0, 128, 0.6) 0%, rgba(128, 0, 255, 0.5) 40%, rgba(0, 229, 255, 0.6) 100%)',
                  backgroundSize: '250% 250%',
                  animation: 'holoGradient 7s ease-in-out infinite alternate'
                }}
              />
            </div>
          )}

          {/* HEADER BAR (Rarity & Serial) */}
          <div className="flex justify-between items-center px-4 py-2.5 bg-zinc-950/90 border-b border-zinc-900/60 relative z-20">
            <span className={`text-[10px] font-black tracking-widest ${config.textColor} flex items-center gap-1`}>
              ◢ {config.name}
            </span>
            <span className="text-[7px] text-zinc-650 font-black tracking-[0.18em] font-mono uppercase">
              APPROVED
            </span>
          </div>

          {/* Rarity Specific Front Frame Accents */}

          {/* RARE Frame: Angular Frame Cuts (Blue/Cyan Highlights) */}
          {card.rarity === 'rare' && (
            <>
              {/* Corner triangular styling */}
              <div className="absolute top-10 left-0 w-6 h-6 bg-gradient-to-br from-[#00E5FF]/20 to-transparent pointer-events-none z-30 [clip-path:polygon(0_0,100%_0,0_100%)]" />
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-gradient-to-tl from-[#00E5FF]/20 to-transparent pointer-events-none z-30 [clip-path:polygon(100%_100%,100%_0,0_100%)]" />
              {/* Angular frame lines */}
              <div className="absolute top-[20%] left-1.5 w-[2px] h-10 bg-[#00E5FF] opacity-60 pointer-events-none z-30" />
              <div className="absolute bottom-[20%] right-1.5 w-[2px] h-10 bg-[#00E5FF] opacity-60 pointer-events-none z-30" />
            </>
          )}

          {/* LEGENDARY Frame: Gold Frame, Layered Border, Premium Shine Effect */}
          {card.rarity === 'legendary' && (
            <>
              <div className="absolute inset-1 border border-amber-400/40 rounded-[2.1rem] pointer-events-none z-20" />
              <div className="absolute inset-2 border border-amber-500/10 rounded-[2rem] pointer-events-none z-20" />
              {/* Golden metallic corners */}
              <div className="absolute top-[42px] left-3.5 w-2 h-2 bg-amber-400 rounded-sm pointer-events-none z-30 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              <div className="absolute top-[42px] right-3.5 w-2 h-2 bg-amber-400 rounded-sm pointer-events-none z-30 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              
              {/* Floating legendary gold dust */}
              <div className="absolute inset-0 z-25 pointer-events-none overflow-hidden">
                <div className="absolute w-2 h-2 bg-amber-300 rounded-full bottom-10 left-10 shadow-[0_0_12px_rgba(251,191,36,1)]" style={{ animation: 'floatingSpecs 2.2s infinite ease-out' }} />
                <div className="absolute w-1 h-1 bg-amber-100 rounded-full bottom-20 right-16 shadow-[0_0_8px_rgba(253,230,138,1)]" style={{ animation: 'floatingSpecs2 2.8s infinite ease-out 0.4s' }} />
                <div className="absolute w-2.5 h-2.5 bg-amber-500 rounded-full bottom-12 left-1/3 shadow-[0_0_15px_rgba(245,158,11,1)]" style={{ animation: 'floatingSpecs 3s infinite ease-out 1.1s' }} />
                <div className="absolute w-1.5 h-1.5 bg-amber-200 rounded-full bottom-32 right-1/4 shadow-[0_0_10px_rgba(251,191,36,0.9)]" style={{ animation: 'floatingSpecs2 2.5s infinite ease-out 0.8s' }} />
                <div className="absolute w-1 h-1 bg-white rounded-full top-32 right-8 animate-ping shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
              </div>

              {/* Premium shining overlay sweep (Faster, cleaner, more visible) */}
              <div 
                className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-300/30 to-transparent z-15 pointer-events-none mix-blend-screen"
                style={{
                  animation: 'sweep 3.5s infinite ease-in-out',
                }}
              />
            </>
          )}

          {/* MYTHIC Frame: Frame Breaking, Floating Particles, Strong Visual Distinction */}
          {card.rarity === 'mythic' && (
            <>
              {/* Cyber laser multicolor borders */}
              <div className="absolute inset-1 border border-purple-500/30 rounded-[2.1rem] pointer-events-none z-20 shadow-[inset_0_0_15px_rgba(168,85,247,0.3)]" />
              <div className="absolute inset-1.5 border-2 border-dashed border-[#FF007F]/60 rounded-[2rem] pointer-events-none z-20 animate-[pulse_2s_infinite]" />
              
              {/* Corner tech decals */}
              <div className="absolute top-10 left-1 w-3 h-0.5 bg-[#FF007F] pointer-events-none z-30 shadow-[0_0_8px_rgba(255,0,127,0.8)]" />
              <div className="absolute top-10 right-1 w-3 h-0.5 bg-[#FF007F] pointer-events-none z-30 shadow-[0_0_8px_rgba(255,0,127,0.8)]" />
              <div className="absolute bottom-12 left-1.5 w-1 h-3 bg-[#00E5FF] pointer-events-none z-30 shadow-[0_0_8px_rgba(0,229,255,0.8)]" />
              <div className="absolute bottom-12 right-1.5 w-1 h-3 bg-[#00E5FF] pointer-events-none z-30 shadow-[0_0_8px_rgba(0,229,255,0.8)]" />

              {/* Floating digital particles/specs (Denser, faster) */}
              <div className="absolute inset-0 z-25 pointer-events-none overflow-hidden">
                <div className="absolute w-2.5 h-2.5 bg-[#FF007F] rounded-full bottom-8 left-12 shadow-[0_0_15px_rgba(255,0,127,1)]" style={{ animation: 'floatingSpecs 1.8s infinite ease-out' }} />
                <div className="absolute w-1.5 h-1.5 bg-[#00E5FF] rounded-full bottom-16 right-10 shadow-[0_0_10px_rgba(0,229,255,1)]" style={{ animation: 'floatingSpecs2 2.2s infinite ease-out 0.2s' }} />
                <div className="absolute w-2 h-2 bg-purple-500 rounded-full bottom-24 left-1/4 shadow-[0_0_12px_rgba(168,85,247,1)]" style={{ animation: 'floatingSpecs 2.6s infinite ease-out 0.5s' }} />
                <div className="absolute w-1.5 h-1.5 bg-yellow-300 rounded-full bottom-10 right-1/4 shadow-[0_0_10px_rgba(253,224,71,1)]" style={{ animation: 'floatingSpecs2 2.8s infinite ease-out 0.9s' }} />
                <div className="absolute w-2 h-2 bg-white rounded-full bottom-20 left-1/2 shadow-[0_0_15px_rgba(255,255,255,0.9)]" style={{ animation: 'floatingSpecs 2s infinite ease-out 1.2s' }} />
                <div className="absolute w-1 h-1 bg-white rounded-full top-24 right-12 animate-[ping_1.5s_infinite] shadow-[0_0_10px_rgba(255,255,255,0.9)]" />
              </div>

              {/* Holographic shifting rainbow overlays */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#FF007F]/15 via-purple-500/10 to-[#00E5FF]/15 pointer-events-none mix-blend-screen z-10" />
            </>
          )}

          {/* IMAGE WORK AREA (Redesigned: Occupies ~73% of Card Height) */}
          <div className="relative w-full h-[73%] bg-[#020203] flex items-center justify-center overflow-hidden border-b border-zinc-900/70 group z-10">
            {/* Soft scanline */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:100%_16px] pointer-events-none z-10 opacity-70" />

            {/* Uncommon accents restricted only on the image itself */}
            {card.rarity === 'uncommon' && (
              <>
                <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#D2F53E] pointer-events-none z-30" />
                <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#D2F53E] pointer-events-none z-30" />
                <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#D2F53E] pointer-events-none z-30" />
                <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#D2F53E] pointer-events-none z-30" />
              </>
            )}

            {isVideofied ? (
              <video
                src={mediaUrl}
                className="w-full h-full object-contain bg-black select-none pointer-events-none transition-transform duration-500 group-hover:scale-[1.04]"
                autoPlay
                loop
                muted
                playsInline
                onError={() => {
                  setIsVideofied(false);
                  setMediaUrl(`https://picsum.photos/seed/${card.id}/800/1000`);
                }}
              />
            ) : (
              <img
                src={mediaUrl}
                alt={card.title}
                className="w-full h-full object-contain bg-black select-none pointer-events-none transition-transform duration-500 group-hover:scale-[1.04]"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => {
                  setMediaUrl(`https://picsum.photos/seed/${card.id}/800/1000`);
                }}
              />
            )}

            {/* Glowing reflection filter */}
            {card.rarity !== 'common' && (
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none mix-blend-overlay z-10" />
            )}

            {/* Natural gradient fade at bottom to blend into information section */}
            <div className="absolute inset-x-0 bottom-[-1px] h-14 bg-gradient-to-t from-[#050508] to-transparent pointer-events-none z-10" />
          </div>

          {/* INFORMATION COMPARTMENT (Approx 27% weight, ultra-clean, nicely padded) */}
          <div className="flex-grow px-5 pt-3 pb-5 flex flex-col justify-between bg-zinc-950/20 relative z-20 min-h-0">
            {/* Category directly below image */}
            <div className="flex items-center justify-between">
              {card.tags && card.tags.length > 0 ? (
                <span className={`px-2.5 py-1 sm:px-3 sm:py-1 border rounded-md text-[7.5px] sm:text-[8.5px] font-black uppercase tracking-[0.18em] relative overflow-hidden flex items-center gap-1 shrink-0 ${tagStyles[card.tags[0]] || tagStyles.other}`}>
                  {/* Shiny sweep neon glow on collab tags */}
                  {(card.tags[0] === 'naruto' || card.tags[0] === 'cyberpunk') && (
                    <span 
                      className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full"
                      style={{ animation: 'sweep 2.5s infinite ease-in-out' }}
                    />
                  )}
                  {card.tags[0] === 'naruto' ? 'NARUTO × BORUTO' : card.tags[0] === 'cyberpunk' ? 'CYBERPUNK × EDGERUNNERS' : card.tags[0]}
                </span>
              ) : (
                <span className={`px-2.5 py-1 sm:px-3 sm:py-1 border rounded-md text-[7.5px] sm:text-[8.5px] font-black uppercase tracking-[0.18em] ${tagStyles.other}`}>
                  ARCHIVE
                </span>
              )}

              {/* Subtle tap guidance */}
              <span className="text-[6.5px] sm:text-[7.5px] font-mono tracking-widest text-zinc-500 uppercase select-none">
                [ TAP TO FLIP ]
              </span>
            </div>

            {/* Title-Simplified descriptive word labels (Strictly shortened to collectible model) */}
            <div className="my-1.5 text-left">
              <h2 className="text-[11px] sm:text-[12.5px] font-black tracking-tight text-white leading-tight uppercase line-clamp-1 truncate">
                {card.customName || shortenTitle(card.title, card.tags?.[0], card.id)}
              </h2>
            </div>

            {/* METADATA AT BOTTOM Grid (Views, Trend, Est Value from card back) */}
            <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-zinc-900/50 text-[7px] sm:text-[8px] font-mono leading-none">
              <div className="text-left py-0.5">
                <span className="text-zinc-600 font-extrabold uppercase text-[5px] sm:text-[5.5px] tracking-wider block mb-0.5">VIEWS</span>
                <span className="text-zinc-350 font-bold">{card.views.toLocaleString()}</span>
              </div>
              <div className="text-left py-0.5">
                <span className="text-zinc-600 font-extrabold uppercase text-[5px] sm:text-[5.5px] tracking-wider block mb-0.5">TREND</span>
                <span className={`font-bold ${meta.trend.isPositive ? 'text-[#00FF88]' : 'text-zinc-500'}`}>
                  {meta.trend.value}
                </span>
              </div>
              <div className="text-right py-0.5">
                <span className="text-zinc-600 font-extrabold uppercase text-[5px] sm:text-[5.5px] tracking-wider block mb-0.5">EST. VALUE</span>
                <span className="text-[#D2F53E] font-bold truncate max-w-[55px] inline-block">
                  {meta.estimatedValue}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== CARD BACK ==================== */}
        {(() => {
          const isCustomBackActive = selectedCardBack !== 'default';
          
          let backAccent = config.accentColor;
          let backBorder = config.borderColor;
          let backBgClass = card.tags?.includes('naruto') || card.tags?.includes('cyberpunk') ? '' : 'bg-[#050508]';
          let backGlow = isTop ? config.glow : 'shadow-none';

          if (selectedCardBack === 'gold') {
            backAccent = '#facc15';
            backBorder = 'border-amber-450 border-2';
            backBgClass = 'bg-gradient-to-tr from-amber-950/45 via-zinc-950 to-yellow-950/45';
            backGlow = isTop ? 'shadow-[0_0_25px_rgba(250,204,21,0.35)]' : 'shadow-none';
          } else if (selectedCardBack === 'cosmic') {
            backAccent = '#d946ef';
            backBorder = 'border-fuchsia-500/60 border-2';
            backBgClass = 'bg-gradient-to-tr from-[#1b0336]/40 via-[#05010a] to-[#26053b]/40';
            backGlow = isTop ? 'shadow-[0_0_25px_rgba(168,85,247,0.35)]' : 'shadow-none';
          } else if (selectedCardBack === 'retrowave') {
            backAccent = '#ec4899';
            backBorder = 'border-pink-500/70 border-2';
            backBgClass = 'bg-gradient-to-tr from-[#020d1c]/45 via-[#03010b] to-[#210214]/45';
            backGlow = isTop ? 'shadow-[0_0_25px_rgba(236,72,153,0.35)]' : 'shadow-none';
          } else if (selectedCardBack === 'chakra') {
            backAccent = '#f97316';
            backBorder = 'border-orange-500/70 border-2';
            backBgClass = 'bg-gradient-to-tr from-[#3a0a00]/40 via-[#0a0200] to-[#4a1000]/40';
            backGlow = isTop ? 'shadow-[0_0_25px_rgba(249,115,22,0.35)]' : 'shadow-none';
          }

          return (
            <div 
              className={`absolute inset-0 w-full h-full flex flex-col rounded-[2.2rem] transition-all duration-350 p-5 pb-5 justify-between relative select-none overflow-hidden ${backBorder} ${backGlow} ${backBgClass}`}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                opacity: isFlipped ? 1 : 0,
                pointerEvents: isFlipped ? 'auto' : 'none',
                transition: 'opacity 0.22s ease-in-out',
                backgroundImage: isCustomBackActive ? 'none' : card.tags?.includes('naruto') ? 'url(/NarutoBack.png)' : card.tags?.includes('cyberpunk') ? 'url(/CyberpunkBack.png)' : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              {/* Realistic Foil Reflection for special editions & legendary/mythic */}
              {(card.tags?.includes('naruto') || card.tags?.includes('cyberpunk') || card.rarity === 'legendary' || card.rarity === 'mythic' || isCustomBackActive) && (
                <div className="absolute inset-0 pointer-events-none rounded-[2rem] overflow-hidden z-[5] mix-blend-screen">
                  {/* Metallic gloss layer */}
                  <div 
                    className="absolute inset-0 opacity-50"
                    style={{
                      backgroundImage: 'linear-gradient(115deg, transparent 20%, rgba(255, 255, 255, 0.3) 30%, rgba(255, 255, 255, 0.7) 45%, rgba(255, 255, 255, 0.3) 60%, transparent 80%)',
                      backgroundSize: '300% 300%',
                      animation: 'holoGradient 5s ease-in-out infinite'
                    }}
                  />
                  {/* Rainbow holographic layer */}
                  <div 
                    className="absolute inset-0 opacity-30 mix-blend-screen"
                    style={{
                      backgroundImage: selectedCardBack === 'gold'
                        ? 'linear-gradient(135deg, rgba(250, 204, 21, 0.6) 0%, rgba(30, 25, 5, 0.4) 40%, rgba(253, 224, 71, 0.6) 100%)'
                        : selectedCardBack === 'cosmic'
                        ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.6) 0%, rgba(20, 5, 30, 0.4) 40%, rgba(217, 70, 239, 0.6) 100%)'
                        : selectedCardBack === 'retrowave'
                        ? 'linear-gradient(135deg, rgba(236, 72, 153, 0.6) 0%, rgba(5, 10, 30, 0.4) 40%, rgba(6, 182, 212, 0.6) 100%)'
                        : selectedCardBack === 'chakra'
                        ? 'linear-gradient(135deg, rgba(249, 115, 22, 0.6) 0%, rgba(25, 5, 2, 0.4) 40%, rgba(250, 204, 21, 0.6) 100%)'
                        : card.tags?.includes('naruto')
                        ? 'linear-gradient(135deg, rgba(255, 61, 0, 0.7) 0%, rgba(13, 4, 1, 0.6) 40%, rgba(255, 160, 0, 0.7) 100%)'
                        : card.tags?.includes('cyberpunk')
                        ? 'linear-gradient(135deg, rgba(10, 0, 31, 0.7) 0%, rgba(16, 12, 2, 0.6) 40%, rgba(240, 237, 58, 0.7) 100%)'
                        : card.rarity === 'legendary'
                        ? 'linear-gradient(135deg, rgba(255, 200, 0, 0.7) 0%, rgba(40, 20, 0, 0.6) 40%, rgba(255, 220, 0, 0.7) 100%)'
                        : card.rarity === 'mythic'
                        ? 'linear-gradient(135deg, rgba(255, 0, 128, 0.7) 0%, rgba(128, 0, 255, 0.6) 40%, rgba(0, 229, 255, 0.7) 100%)'
                        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(100, 100, 100, 0.4) 40%, rgba(255, 255, 255, 0.4) 100%)',
                      backgroundSize: '250% 250%',
                      animation: 'holoGradient 7s ease-in-out infinite alternate'
                    }}
                  />
                </div>
              )}

              {/* Cybernetic Grid & Geometric Accents inside Back */}
              {(!(card.tags?.includes('naruto') || card.tags?.includes('cyberpunk')) || isCustomBackActive) && (
                <>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(215,245,62,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(215,245,62,0.012)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none rounded-[2rem]" />
                  <div className="absolute inset-2 border border-zinc-800/60 rounded-[1.8rem] pointer-events-none" style={{ borderColor: `${backAccent}20` }} />
                  <div className="absolute inset-2.5 bg-radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.8)_95%) pointer-events-none" />

                  {/* Custom Background Decors */}
                  {selectedCardBack === 'gold' && (
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(250,204,21,0.06)_1.5px,transparent_1.5px)] bg-[size:15px_15px] pointer-events-none opacity-50" />
                  )}
                  {selectedCardBack === 'cosmic' && (
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.08)_1px,transparent_1px)] bg-[size:8px_8px] pointer-events-none opacity-60 animate-[pulse_6s_infinite_ease-in-out]" />
                  )}
                  {selectedCardBack === 'retrowave' && (
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(236,72,153,0.04)_1px,transparent_1px)] bg-[size:100%_12px] pointer-events-none opacity-70" />
                  )}
                  {selectedCardBack === 'chakra' && (
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.07)_2px,transparent_2px)] bg-[size:18px_18px] pointer-events-none opacity-50" />
                  )}

                  <svg className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] pointer-events-none opacity-20" overflow="hidden">
                    <line x1="0" y1="0" x2="100%" y2="100%" stroke={backAccent} strokeWidth="1" strokeDasharray="4 8" />
                    <line x1="100%" y1="0" x2="0" y2="100%" stroke={backAccent} strokeWidth="1" strokeDasharray="4 8" />
                    <circle cx="50%" cy="50%" r="22%" fill="none" stroke={backAccent} strokeWidth="1.5" strokeDasharray="6 3" />
                    <circle cx="50%" cy="50%" r="30%" fill="none" stroke={backAccent} strokeWidth="0.5" />
                  </svg>

                  <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 pointer-events-none animate-pulse" style={{ borderColor: backAccent }} />
                  <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 pointer-events-none animate-pulse" style={{ borderColor: backAccent }} />
                  <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 pointer-events-none" style={{ borderColor: backAccent }} />
                  <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 pointer-events-none" style={{ borderColor: backAccent }} />
                </>
              )}
              
              {/* BACK HEADER */}
              <div className="flex justify-between items-center z-10 w-full relative">
                <span className="text-[6.5px] font-mono text-zinc-550 font-black tracking-[0.3em]">
                  VIBEDECK © 2026
                </span>
                {/* Subtle tap guidance */}
                <span className="text-[6.5px] font-mono tracking-widest text-[#D2F53E]/45 uppercase select-none">
                  [ TAP TO FLIP ]
                </span>
              </div>

              {/* CORE EMBLEM & LOGO ZONE - centered absolutely to match the SVG circle perfectly */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 select-none flex items-center justify-center">
                {/* Concentric glowing dynamic core capsule */}
                <div className="relative flex items-center justify-center">
                  <div 
                    className="absolute w-44 h-44 rounded-full blur-2xl opacity-20"
                    style={{ backgroundColor: backAccent }}
                  />
                  <div 
                    className="absolute w-36 h-36 rounded-full border border-current opacity-25 animate-[spin_30s_linear_infinite]"
                    style={{ color: backAccent }}
                  />
                  <div 
                    className="absolute w-40 h-40 rounded-full border border-dashed border-zinc-800/80 animate-[spin_50s_linear_infinite_reverse]"
                  />
                  
                  {/* Complex outer technical ring with compass notch/crosshair tabs */}
                  <div 
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-double flex items-center justify-center relative shadow-2xl"
                    style={{ borderColor: `${backAccent}50`, backgroundColor: 'rgba(5, 5, 8, 0.45)' }}
                  >
                    {/* Micro tech notches (top, bottom, left, right) */}
                    <div className="absolute -top-1 w-1 h-3 rounded-full bg-current" style={{ color: backAccent }} />
                    <div className="absolute -bottom-1 w-1 h-3 rounded-full bg-current" style={{ color: backAccent }} />
                    <div className="absolute -left-1 h-1 w-3 rounded-full bg-current" style={{ color: backAccent }} />
                    <div className="absolute -right-1 h-1 w-3 rounded-full bg-current" style={{ color: backAccent }} />
                    {/* Main hardware collectible coin shield - bigger and overlaps the circle */}
                    <div className="w-24 h-24 sm:w-26 sm:h-26 rounded-full border border-zinc-800 bg-[#06060a] flex items-center justify-center relative shadow-xl">
                      {/* Internal rotating tech coordinates ring */}
                      <div 
                        className="absolute inset-1 rounded-full border border-dashed text-[4px] font-mono opacity-20 animate-[spin_25s_linear_infinite]"
                        style={{ borderColor: backAccent }}
                      />
                      <div 
                        className="w-20 h-20 sm:w-22 sm:h-22 rounded-full border bg-[#030305] flex flex-col items-center justify-center relative overflow-hidden"
                        style={{ 
                          borderColor: `${backAccent}35`,
                          boxShadow: `inset 0px 0px 16px ${backAccent}30` 
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none" />
                        
                        <span className="text-[22px] sm:text-[26px] font-black leading-none text-white font-sans tracking-wide uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] select-none">VIBE</span>
                        <span 
                          className="text-[22px] sm:text-[26px] font-black leading-none tracking-[0.08em] font-sans uppercase mt-1 drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)] select-none" 
                          style={{ color: backAccent }}
                        >DECK</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Catchphrase positioned absolutely beneath the centered core circle, preventing shift */}
              <div className="absolute left-1/2 -translate-x-1/2 top-[calc(50%+4.8rem)] sm:top-[calc(50%+5.5rem)] z-10 w-full flex justify-center">
                <p 
                  className="text-[6.5px] sm:text-[7.5px] font-black uppercase tracking-[0.25em] bg-[#020205]/95 px-3.5 py-1.5 border rounded-xl text-center shadow-lg whitespace-nowrap animate-pulse"
                  style={{ color: backAccent, borderColor: `${backAccent}35` }}
                >
                  COLLECT THE INTERNET
                </p>
              </div>

              {/* BACK REVERSE FOOTER METRICS */}
              <div className="w-full flex flex-col gap-2.5 z-10 border-t border-zinc-900/85 pt-3 select-none">
                <div className="grid grid-cols-3 gap-x-2 bg-[#09090D] border border-zinc-900/80 px-2.5 py-2.5 rounded-xl text-left font-mono text-[7px] sm:text-[7.5px] leading-tight flex-grow">
                  <div>
                    <span className="text-zinc-650 font-extrabold block text-[5.5px] tracking-wider uppercase">PULL RATE</span>
                    <span className="text-zinc-320 font-black tracking-wider block mt-0.5">{meta.pullOdds}</span>
                  </div>
                  <div>
                    <span className="text-zinc-650 font-extrabold block text-[5.5px] tracking-wider uppercase">DATE FOUND</span>
                    <span className="text-zinc-320 font-black tracking-[0.1em] block mt-0.5 text-[6.5px] truncate max-w-full">{meta.foundDate}</span>
                  </div>
                  <div>
                    <span className="text-zinc-650 font-extrabold block text-[5.5px] tracking-wider uppercase">PACK SOURCE</span>
                    <span className="font-black uppercase tracking-wider block mt-0.5 truncate max-w-full" style={{ color: backAccent }}>{meta.packSource}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[5.5px] sm:text-[6.5px] text-zinc-550 font-mono tracking-[0.25em] font-medium uppercase">
                  <span className="text-zinc-500 font-bold tracking-[0.1em] lowercase bg-zinc-950 px-1 rounded truncate max-w-[130px] border border-zinc-900 leading-none py-0.5">
                    {card.searchQuery ? `q: ${card.searchQuery}` : ''}
                  </span>
                  <span className="text-zinc-600 font-bold tracking-[0.2em]">first edition</span>
                </div>
              </div>
            </div>
          );
        })()}

      </motion.div>
    </motion.div>
  );
};

export default CardView;
