import React, { useState, useEffect, useRef } from 'react';
import { PackCover, categoryThemes } from './PackView';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Sparkles, 
  Lock, 
  Coins, 
  Hexagon, 
  Layers,
  ArrowRight,
  Flame,
  Star,
  Crown,
  Check,
  Zap,
  Clock,
  Gem,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Info
} from 'lucide-react';
import { getLevelAndProgress } from '../utils';

interface Reward {
  level: number;
  type: 'cache' | 'gems' | 'pack';
  amount: number;
  packCategory?: string;
  label: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
}

interface PremiumReward {
  level: number;
  type: 'cache' | 'gems' | 'pack' | 'cosmetic' | 'title';
  amount: number;
  packCategory?: string;
  label: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
}

const BASE_PASS_REWARDS: Reward[] = [
  { level: 1, type: 'cache', amount: 1500, label: 'Starter Cache Boon', rarity: 'common' },
  { level: 2, type: 'gems', amount: 10, label: '10 Fragments', rarity: 'uncommon' },
  { level: 3, type: 'pack', amount: 1, packCategory: 'all', label: 'Chaos Booster', rarity: 'uncommon' },
  { level: 4, type: 'cache', amount: 3500, label: '3,500 Cache', rarity: 'common' },
  { level: 5, type: 'pack', amount: 1, packCategory: 'funny', label: 'Funny Booster', rarity: 'rare' },
  { level: 6, type: 'gems', amount: 20, label: '20 Fragments', rarity: 'uncommon' },
  { level: 7, type: 'pack', amount: 1, packCategory: 'programming', label: 'Code Pack', rarity: 'epic' },
  { level: 8, type: 'cache', amount: 6000, label: '6,000 Cache', rarity: 'uncommon' },
  { level: 9, type: 'pack', amount: 1, packCategory: 'anime', label: 'Anime Pack', rarity: 'rare' },
  { level: 10, type: 'gems', amount: 40, label: '40 Fragments', rarity: 'epic' },
  { level: 11, type: 'pack', amount: 2, packCategory: 'gaming', label: 'Double Gaming Packs', rarity: 'legendary' },
  { level: 12, type: 'cache', amount: 10000, label: '10,000 Cache', rarity: 'rare' },
  { level: 13, type: 'pack', amount: 1, packCategory: 'cyberpunk', label: 'Cyberpunk Pack', rarity: 'epic' },
  { level: 14, type: 'gems', amount: 80, label: '80 Fragments', rarity: 'legendary' },
  { level: 15, type: 'pack', amount: 2, packCategory: 'scifi', label: 'Double Sci-Fi Packs', rarity: 'legendary' },
  { level: 16, type: 'cache', amount: 20000, label: '20,000 Cache', rarity: 'legendary' },
  { level: 17, type: 'pack', amount: 2, packCategory: 'crypto', label: 'Double Crypto Packs', rarity: 'mythic' },
  { level: 18, type: 'gems', amount: 150, label: '150 Fragments', rarity: 'mythic' },
  { level: 19, type: 'pack', amount: 2, packCategory: 'vintage', label: 'Double Vintage Packs', rarity: 'mythic' },
  { level: 20, type: 'pack', amount: 3, packCategory: 'all', label: '3x Godly Chaos Packs', rarity: 'mythic' },
];

const BASE_PREMIUM_REWARDS: PremiumReward[] = [
  { level: 1, type: 'pack', amount: 1, packCategory: 'cyberpunk', label: 'Cyberpunk Foil Pack', rarity: 'rare' },
  { level: 2, type: 'gems', amount: 50, label: '50 Fragments', rarity: 'epic' },
  { level: 3, type: 'cosmetic', amount: 1, label: 'Cyber Skull Back', rarity: 'legendary' },
  { level: 4, type: 'cache', amount: 5000, label: '5,000 Cache', rarity: 'uncommon' },
  { level: 5, type: 'pack', amount: 2, packCategory: 'gaming', label: '2x Pro Gaming Packs', rarity: 'rare' },
  { level: 6, type: 'gems', amount: 100, label: '100 Fragments', rarity: 'epic' },
  { level: 7, type: 'title', amount: 1, label: 'Pixel Gold Title', rarity: 'legendary' },
  { level: 8, type: 'cache', amount: 12000, label: '12,000 Cache', rarity: 'rare' },
  { level: 9, type: 'pack', amount: 2, packCategory: 'anime', label: '2x Godly Anime Packs', rarity: 'legendary' },
  { level: 10, type: 'gems', amount: 200, label: '200 Fragments', rarity: 'epic' },
  { level: 11, type: 'cosmetic', amount: 1, label: 'Obsidian Void Back', rarity: 'mythic' },
  { level: 12, type: 'cache', amount: 25000, label: '25,000 Cache', rarity: 'legendary' },
  { level: 13, type: 'pack', amount: 2, packCategory: 'scifi', label: '2x Elite Sci-Fi Packs', rarity: 'legendary' },
  { level: 14, type: 'gems', amount: 400, label: '400 Fragments', rarity: 'mythic' },
  { level: 15, type: 'cosmetic', amount: 1, label: 'Neon Crown Back', rarity: 'mythic' },
  { level: 16, type: 'cache', amount: 50000, label: '50,000 Cache', rarity: 'mythic' },
  { level: 17, type: 'pack', amount: 3, packCategory: 'cyberpunk', label: '3x Premium Cyber Packs', rarity: 'mythic' },
  { level: 18, type: 'gems', amount: 1000, label: '1,000 Fragments', rarity: 'mythic' },
  { level: 19, type: 'title', amount: 1, label: 'Internet Legend Frame', rarity: 'mythic' },
  { level: 20, type: 'pack', amount: 5, packCategory: 'all', label: '5x Ultimate Packs Cluster', rarity: 'mythic' },
];

export const PASS_REWARDS: Reward[] = (() => {
  const list = [...BASE_PASS_REWARDS];
  const categories = ['all', 'funny', 'gaming', 'wholesome', 'programming', 'animals', 'aesthetic', 'anime', 'music', 'tech', 'sports', 'cyberpunk', 'crypto', 'scifi', 'vintage', 'naruto'];
  for (let l = 21; l <= 100; l++) {
    const isPack = l % 3 === 0;
    const isGems = l % 3 === 1;
    if (isPack) {
      const cat = categories[l % categories.length];
      list.push({
        level: l,
        type: 'pack',
        amount: l % 10 === 0 ? 2 : 1,
        packCategory: cat,
        label: `${l % 10 === 0 ? '2x ' : ''}${cat.toUpperCase()} Pack`,
        rarity: l % 20 === 0 ? 'mythic' : l % 10 === 0 ? 'legendary' : 'epic'
      });
    } else if (isGems) {
      const amt = 50 + (l - 20) * 12;
      list.push({
        level: l,
        type: 'gems',
        amount: amt,
        label: `${amt} Fragments`,
        rarity: l % 10 === 0 ? 'legendary' : 'rare'
      });
    } else {
      const amt = 10000 + (l - 20) * 2000;
      list.push({
        level: l,
        type: 'cache',
        amount: amt,
        label: `${amt.toLocaleString()} Cache`,
        rarity: l % 10 === 0 ? 'epic' : 'uncommon'
      });
    }
  }
  return list;
})();

export const PREMIUM_REWARDS: PremiumReward[] = (() => {
  const list = [...BASE_PREMIUM_REWARDS];
  const categories = ['all', 'funny', 'gaming', 'wholesome', 'programming', 'animals', 'aesthetic', 'anime', 'music', 'tech', 'sports', 'cyberpunk', 'crypto', 'scifi', 'vintage', 'naruto'];
  for (let l = 21; l <= 100; l++) {
    const isPack = l % 3 === 1;
    const isGems = l % 3 === 2;
    if (isPack) {
      const cat = categories[(l + 5) % categories.length];
      list.push({
        level: l,
        type: 'pack',
        amount: l % 10 === 0 ? 3 : 2,
        packCategory: cat,
        label: `Elite ${cat.toUpperCase()} pack`,
        rarity: l % 20 === 0 ? 'mythic' : 'legendary'
      });
    } else if (isGems) {
      const amt = 150 + (l - 20) * 25;
      list.push({
        level: l,
        type: 'gems',
        amount: amt,
        label: `Premium ${amt} Frags`,
        rarity: l % 10 === 0 ? 'mythic' : 'epic'
      });
    } else {
      const amt = 20000 + (l - 20) * 4500;
      list.push({
        level: l,
        type: 'cache',
        amount: amt,
        label: `Premium ${amt.toLocaleString()} Cache`,
        rarity: l % 10 === 0 ? 'mythic' : 'legendary'
      });
    }
  }
  return list;
})();

const THEMED_BOOSTER_DECORATIONS: Record<string, { color: string; label: string }> = {
  all: { color: 'text-amber-400', label: 'Chaos' },
  funny: { color: 'text-orange-500', label: 'Funny' },
  gaming: { color: 'text-[#0070FF]', label: 'Gaming' },
  wholesome: { color: 'text-yellow-400', label: 'Wholesome' },
  programming: { color: 'text-cyan-400', label: 'Code' },
  animals: { color: 'text-emerald-500', label: 'Animals' },
  aesthetic: { color: 'text-[#A855F7]', label: 'Aesthetic' },
  anime: { color: 'text-pink-500', label: 'Anime' },
  music: { color: 'text-[#00F9C4]', label: 'Music' },
  tech: { color: 'text-blue-500', label: 'Tech' },
  sports: { color: 'text-red-500', label: 'Sports' },
  cyberpunk: { color: 'text-yellow-300', label: 'Cyber' },
  crypto: { color: 'text-[#f7931a]', label: 'Crypto' },
  scifi: { color: 'text-purple-400', label: 'Sci-Fi' },
  vintage: { color: 'text-yellow-600', label: 'Vintage' },
};

const RARITY_STYLING = {
  common: {
    colorText: 'text-zinc-400',
    colorBg: 'bg-zinc-950',
    colorBorder: 'border-zinc-805',
    pillBg: 'bg-zinc-900 text-zinc-400 border-zinc-800',
    glowHex: '#71717a'
  },
  uncommon: {
    colorText: 'text-emerald-400',
    colorBg: 'bg-emerald-950/5',
    colorBorder: 'border-emerald-500/10',
    pillBg: 'bg-emerald-950/10 text-emerald-400 border-emerald-550/20',
    glowHex: '#10b981'
  },
  rare: {
    colorText: 'text-blue-400',
    colorBg: 'bg-blue-950/5',
    colorBorder: 'border-blue-500/10',
    pillBg: 'bg-blue-950/10 text-blue-400 border-blue-550/20',
    glowHex: '#3b82f6'
  },
  epic: {
    colorText: 'text-purple-400',
    colorBg: 'bg-purple-950/5',
    colorBorder: 'border-purple-500/15',
    pillBg: 'bg-purple-950/10 text-purple-400 border-purple-550/20',
    glowHex: '#8b5cf6'
  },
  legendary: {
    colorText: 'text-amber-400',
    colorBg: 'bg-amber-950/5',
    colorBorder: 'border-amber-500/15',
    pillBg: 'bg-amber-950/10 text-amber-400 border-amber-550/20',
    glowHex: '#eab308'
  },
  mythic: {
    colorText: 'text-pink-400',
    colorBg: 'bg-pink-950/5',
    colorBorder: 'border-pink-500/20',
    pillBg: 'bg-pink-950/10 text-pink-400 border-pink-550/20',
    glowHex: '#ec4899'
  }
};

interface VibePassViewProps {
  onBackToExtract: () => void;
  vibePassXp: number;
  claimedVibePassRewards: number[];
  onClaimReward: (level: number, type: 'cache' | 'gems' | 'pack', amount: number, packCategory?: string) => void;
  onAddXp: (amount: number) => void;
  vibeCredits: number;
  aetherGems: number;
  activeColor?: string;
}

// Visual Mini-Icons instead of emojis
const CacheIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" className="text-amber-500/30" fill="rgba(245, 158, 11, 0.05)" />
    <line x1="8" y1="3" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="16" y1="3" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="8" y1="18" x2="8" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="16" y1="18" x2="16" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="3" y1="8" x2="6" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="3" y1="16" x2="6" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="18" y1="8" x2="21" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="18" y1="16" x2="21" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="8" y="8" width="8" height="8" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="rgba(245, 158, 11, 0.2)" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" className="animate-pulse text-amber-500" />
  </svg>
);

const FragmentIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M12 2L5 9L12 22L19 9L12 2ZM12 2V22M5 9H19M8.5 6L12 9L15.5 6M8.5 12L12 9L15.5 12" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinejoin="round" 
      fill="rgba(6, 182, 212, 0.25)" 
    />
  </svg>
);

const BoosterIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-5 h-5", color = "#38bdf8" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="4" width="14" height="16" rx="2" fill="rgba(56, 189, 248, 0.08)" stroke={color} />
    <path d="M9 8h6M9 12h6" stroke={color} strokeWidth="2" />
  </svg>
);

const CardBackIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <Award className={`${className} text-pink-400`} />
);

const XpIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <Flame className={`${className} text-[#D2F53E] animate-pulse`} />
);

const PremiumIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <Crown className={`${className} text-amber-400 animate-bounce`} />
);

export const VibePassView: React.FC<VibePassViewProps> = ({
  onBackToExtract,
  vibePassXp,
  claimedVibePassRewards,
  onClaimReward,
  onAddXp,
  vibeCredits,
  aetherGems,
  activeColor
}) => {
  // Premium lane state managers
  const [claimedPremiumRewards, setClaimedPremiumRewards] = useState<number[]>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_pass_premium_claimed');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isPremiumUnlocked, setIsPremiumUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vibedeck_pass_premium_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  const [justClaimedLevel, setJustClaimedLevel] = useState<number | null>(null);
  const [justLeveledUp, setJustLeveledUp] = useState<boolean>(false);
  const [celebratePremium, setCelebratePremium] = useState<boolean>(false);
  const [claimingLane, setClaimingLane] = useState<'free' | 'premium' | null>(null);

  const prevXpRef = useRef<number>(vibePassXp);

  // Sync claimed premium items
  useEffect(() => {
    localStorage.setItem('vibedeck_pass_premium_claimed', JSON.stringify(claimedPremiumRewards));
  }, [claimedPremiumRewards]);

  // Compute tier values
  const levelInfo = getLevelAndProgress(vibePassXp);
  const vibePassLevel = levelInfo.level;
  const currentLevelXp = levelInfo.xpInCurrentLevel;
  const isLevelMaxed = levelInfo.isMaxed;
  const progressPercent = levelInfo.progressPercent;
  const xpRequiredForNext = levelInfo.xpRequiredForNext;

  // Level Up triggers
  useEffect(() => {
    const oldLevel = getLevelAndProgress(prevXpRef.current).level;
    const newLevel = getLevelAndProgress(vibePassXp).level;
    if (newLevel > oldLevel) {
      setJustLeveledUp(true);
      setTimeout(() => setJustLeveledUp(false), 3000);
    }
    prevXpRef.current = vibePassXp;
  }, [vibePassXp]);

  const unlockPremiumTierAction = () => {
    setIsPremiumUnlocked(true);
    setCelebratePremium(true);
    localStorage.setItem('vibedeck_pass_premium_unlocked', 'true');
  };

  const handleCollectPremiumBenefit = (reward: PremiumReward) => {
    if (!isPremiumUnlocked || vibePassLevel < reward.level) return;
    if (claimedPremiumRewards.includes(reward.level)) return;

    setClaimedPremiumRewards(prev => [...prev, reward.level]);
    setJustClaimedLevel(reward.level);
    setClaimingLane('premium');
    setTimeout(() => {
      setJustClaimedLevel(null);
      setClaimingLane(null);
    }, 1500);

    // Give actual reward to inventory
    onClaimReward(reward.level, reward.type === 'cosmetic' || reward.type === 'title' ? 'gems' : reward.type, reward.amount, reward.packCategory);
  };

  const getRewardIcon = (type: string, category?: string) => {
    if (type === 'cache') return <CacheIcon className="w-9 h-9" />;
    if (type === 'gems') return <FragmentIcon className="w-9 h-9" />;
    if (type === 'pack') {
      const theme = categoryThemes[category || 'all'] || categoryThemes.all;
      return (
        <div className="relative w-[36px] h-[54px] rounded-md overflow-hidden bg-black border border-zinc-800 shadow-md">
          <div className="absolute top-0 left-0 origin-top-left" style={{ width: '240px', height: '360px', transform: 'scale(0.15)' }}>
            <PackCover theme={theme} category={category || 'all'} availableCount={0} showTearLine={false} />
          </div>
        </div>
      );
    }
    return <CardBackIcon className="w-9 h-9" />;
  };

  const getColorHex = (categoryKey: string): string => {
    const decorations: Record<string, string> = {
      all: '#D2F53E', funny: '#FF5500', gaming: '#0070FF', wholesome: '#FACC15',
      programming: '#00E5FF', animals: '#10B981', aesthetic: '#A855F7', anime: '#FF007F',
      music: '#00F9C4', tech: '#3B82F6', sports: '#EF4444', cyberpunk: '#f0ed3a',
      crypto: '#f7931a', scifi: '#ac73ff', vintage: '#cca43b'
    };
    return decorations[categoryKey] || '#38bdf8';
  };

  // Helper to determine if a full tier is claimed
  const isTierFullyClaimed = (levelNum: number): boolean => {
    const freeClaimed = claimedVibePassRewards.includes(levelNum);
    const premiumClaimed = claimedPremiumRewards.includes(levelNum);
    return isPremiumUnlocked ? (freeClaimed && premiumClaimed) : freeClaimed;
  };

  return (
    <div className="w-full max-w-sm sm:max-w-md mx-auto h-full flex flex-col overflow-hidden bg-[#040406] text-white selection:bg-purple-800/30">
      
      {/* Upper Navigation Header */}
      <div className="px-6 py-4 border-b border-zinc-900/50 bg-[#040406]/95 flex flex-col shrink-0 text-left">
        <span className="text-[8px] font-mono font-black tracking-[0.25em] uppercase" style={{ color: activeColor || '#a855f7' }}>VIBE PASS REWARDS</span>
        <span className="text-[7px] font-mono font-bold text-zinc-500 uppercase tracking-widest mt-0.5">COLLECT XP TO UNLOCK SEASONAL BOOSTER GEAR</span>
      </div>

      {/* Primary body scrollable stream */}
      <div className="flex-grow overflow-y-auto px-6 pt-4 pb-28 space-y-6 scrollbar-none">
        
        {/* Season Title and info block with the Level hexagon badge next to it */}
        <div className="flex items-center gap-4 py-3 bg-zinc-950/40 p-4 rounded-2.5xl border border-zinc-900/60">
          {/* Hexagonal level badge */}
          <div className="relative w-14 h-16 shrink-0 flex items-center justify-center filter drop-shadow-[0_0_12px_rgba(0,249,196,0.3)]">
            <div className="absolute inset-0 bg-[#00F9C4]" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }} />
            <div className="absolute inset-[2.5px] bg-black" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }} />
            <span className="font-display font-black text-lg text-white leading-none z-10">{vibePassLevel}</span>
          </div>

          <div className="flex-grow space-y-1.5 min-w-0">
            <div className="flex justify-between items-baseline">
              <h1 className="text-xl font-display font-black tracking-wider text-white uppercase leading-none">VIBE PASS</h1>
              <span className="text-[7.5px] font-mono font-black text-[#00F9C4] tracking-widest uppercase">SEASON 01</span>
            </div>

            {/* XP progress text and bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-zinc-500 font-mono text-[7px] font-bold uppercase tracking-wider">
                <span>{isLevelMaxed ? 'MAX LEVEL' : `${currentLevelXp.toLocaleString()} / ${xpRequiredForNext.toLocaleString()} XP`}</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden p-[1px] border border-zinc-850/60">
                <motion.div 
                  className="h-full rounded-full bg-[#00F9C4]"
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* Countdown indicator */}
            <div className="flex items-center gap-1 text-zinc-500 font-mono text-[6.5px] font-black uppercase tracking-widest leading-none">
              <Clock className="w-2.5 h-2.5 text-[#00F9C4]" />
              <span>SEASON ENDS IN 24D 12H</span>
            </div>
          </div>
        </div>

        {/* Premium pass upgrade ribbon */}
        {!isPremiumUnlocked ? (
          <div className="bg-gradient-to-r from-purple-950/40 via-[#120726] to-purple-950/40 border border-purple-900/30 p-4 rounded-2xl flex justify-between items-center shadow-[inset_0_1px_3px_rgba(147,51,234,0.1)]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-900/20 border border-purple-800/30 flex items-center justify-center text-purple-400">
                <Crown className="w-4 h-4 text-amber-400 animate-pulse" />
              </div>
              <div className="text-left">
                <span className="text-[10px] font-extrabold text-white block uppercase tracking-wide leading-none">PREMIUM UPGRADE</span>
                <span className="text-zinc-500 text-[8px] font-mono block mt-1 uppercase">Unlock 20 premium reward tiers</span>
              </div>
            </div>
            <button
              onClick={unlockPremiumTierAction}
              className="bg-[#00F9C4] text-black font-display font-black text-[9px] uppercase tracking-widest px-4 py-2 rounded-full active:scale-95 transition-all flex items-center gap-1 shadow-[0_4px_12px_rgba(0,249,196,0.25)] hover:brightness-110 cursor-pointer"
            >
              <span>UPGRADE</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-emerald-950/20 via-[#072418] to-emerald-950/20 border border-emerald-900/20 p-3.5 rounded-2xl flex items-center justify-between text-emerald-400 font-mono text-[8px] font-black uppercase tracking-wider">
            <span className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              Premium Rewards Lane Active
            </span>
            <span className="text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-950/40 border border-emerald-800/40 leading-none text-[7px] font-bold">VIP ACTIVE</span>
          </div>
        )}

        {/* Reward Track Heading */}
        <div className="flex items-center justify-between pt-2">
          <span className="font-display font-black text-[10px] text-zinc-400 uppercase tracking-[0.2em]">REWARDS TRACK</span>
          <div className="h-px bg-zinc-900/60 flex-grow ml-4" />
        </div>
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[9px] font-black text-zinc-500 uppercase tracking-widest flex-1 text-center">FREE PASS</span>
          <span className="font-mono text-[9px] font-black text-purple-400 uppercase tracking-widest flex-1 text-center">PREMIUM PASS</span>
        </div>

        {/* REBUILT ULTRA-POLISHED VERTICAL TIER STREAM OF EMBEDDED DYNAMIC REWARDS */}
        <div className="flex flex-col relative w-full pt-2 pb-10">
          {/* Central Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-[3px] bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 -translate-x-1/2 z-0" />
          {/* Filled Central Line for Unlocked Levels */}
          <div 
            className="absolute left-1/2 top-0 w-[3px] bg-gradient-to-b from-[#D2F53E] to-emerald-500 -translate-x-1/2 z-0 transition-all duration-500" 
            style={{ height: `${Math.min(100, (vibePassLevel / 20) * 100)}%` }} // Adjust max height based on displayed levels
          />

          {PASS_REWARDS.map((freeReward, index) => {
            const levelNum = freeReward.level;
            const premiumReward = PREMIUM_REWARDS.find(r => r.level === levelNum);
            if (!premiumReward) return null;

            const isUnlocked = vibePassLevel >= levelNum;
            const isFreeClaimed = claimedVibePassRewards.includes(levelNum);
            const isPremiumClaimed = claimedPremiumRewards.includes(levelNum);
            
            return (
              <div key={levelNum} className="relative flex w-full items-center mb-6 z-10">
                {/* Free Lane (Left) */}
                <div className="flex-1 flex justify-end pr-6 sm:pr-8">
                  <div className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 w-28 bg-zinc-950 border-zinc-800 ${isFreeClaimed ? 'opacity-60' : 'shadow-lg shadow-black/50'} relative`}>
                    {!isUnlocked && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center z-10">
                        <Lock className="w-3 h-3 text-zinc-500" />
                      </div>
                    )}
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-b from-zinc-800 to-zinc-900 border border-zinc-700 shadow-inner">
                      {getRewardIcon(freeReward.type, freeReward.packCategory)}
                    </div>
                    <div className="text-center h-8 flex items-center justify-center">
                      <span className="text-[9.5px] font-black text-white leading-tight block drop-shadow-md">
                        {freeReward.type === 'cache' ? `${freeReward.amount.toLocaleString()} CACHE` : freeReward.type === 'gems' ? `${freeReward.amount} FRAGMENTS` : freeReward.label}
                      </span>
                    </div>
                    {isUnlocked && !isFreeClaimed ? (
                      <button
                        onClick={() => onClaimReward(levelNum, freeReward.type, freeReward.amount, freeReward.packCategory)}
                        className="w-full py-1.5 rounded-lg bg-gradient-to-b from-[#D2F53E] to-[#b3d42e] hover:brightness-110 text-black font-black text-[9.5px] uppercase tracking-wider active:scale-95 transition-all shadow-[0_2px_10px_rgba(210,245,62,0.2)]"
                      >
                        Claim
                      </button>
                    ) : isFreeClaimed ? (
                      <div className="w-full py-1.5 rounded-lg bg-zinc-900 text-zinc-500 flex items-center justify-center gap-1.5 text-[8.5px] font-mono font-black uppercase">
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Claimed
                      </div>
                    ) : (
                      <div className="w-full py-1.5 rounded-lg bg-zinc-900/50 text-zinc-650 flex items-center justify-center text-[8.5px] font-mono font-black uppercase">
                        Locked
                      </div>
                    )}
                  </div>
                </div>

                {/* Central Level Marker */}
                <div className="absolute left-1/2 -translate-x-1/2 w-9 h-10 bg-zinc-900 border-2 flex items-center justify-center z-20 shadow-xl"
                  style={{
                    clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                    borderColor: isUnlocked ? '#D2F53E' : '#3f3f46',
                    backgroundColor: isUnlocked ? '#1a2107' : '#18181b'
                  }}
                >
                  <div className="w-7 h-8 flex items-center justify-center"
                    style={{
                      clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                      backgroundColor: isUnlocked ? '#D2F53E' : '#27272a'
                    }}
                  >
                    <span className={`text-[11px] font-black ${isUnlocked ? 'text-black' : 'text-zinc-500'}`}>{levelNum}</span>
                  </div>
                </div>

                {/* Premium Lane (Right) */}
                <div className="flex-1 flex justify-start pl-6 sm:pl-8">
                  <div className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 w-28 bg-gradient-to-b from-[#140b2a] to-zinc-950 border-purple-500/30 ${isPremiumClaimed ? 'opacity-60' : 'shadow-lg shadow-purple-900/20'} relative`}>
                    {!isUnlocked || !isPremiumUnlocked ? (
                      <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-[#1c0d38] border border-purple-500/30 flex items-center justify-center z-10">
                        <Lock className="w-3 h-3 text-purple-400/50" />
                      </div>
                    ) : null}
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-[#2d1257] to-[#120726] border border-purple-400/40 shadow-inner">
                      {getRewardIcon(premiumReward.type, premiumReward.packCategory)}
                    </div>
                    <div className="text-center h-8 flex items-center justify-center">
                      <span className="text-[9.5px] font-black text-white leading-tight block drop-shadow-md">
                        {premiumReward.type === 'cache' ? `${premiumReward.amount.toLocaleString()} CACHE` : premiumReward.type === 'gems' ? `${premiumReward.amount} FRAGMENTS` : premiumReward.label}
                      </span>
                    </div>
                    {isUnlocked && isPremiumUnlocked && !isPremiumClaimed ? (
                       <button
                         onClick={() => handleCollectPremiumBenefit(premiumReward)}
                         className="w-full py-1.5 rounded-lg bg-gradient-to-r from-purple-500 to-[#8B5CF6] hover:brightness-110 text-white font-black text-[9.5px] uppercase tracking-wider active:scale-95 transition-all shadow-[0_2px_15px_rgba(139,92,246,0.4)]"
                       >
                         Claim
                       </button>
                    ) : isPremiumClaimed ? (
                      <div className="w-full py-1.5 rounded-lg bg-zinc-900 text-zinc-500 flex items-center justify-center gap-1.5 text-[8.5px] font-mono font-black uppercase">
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Claimed
                      </div>
                    ) : !isPremiumUnlocked ? (
                      <button
                        onClick={unlockPremiumTierAction}
                        className="w-full py-1.5 rounded-lg bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 font-black text-[8.5px] uppercase tracking-wider active:scale-95 transition-all border border-purple-500/20"
                      >
                        Upgrade
                      </button>
                    ) : (
                      <div className="w-full py-1.5 rounded-lg bg-zinc-900/50 text-zinc-650 flex items-center justify-center text-[8.5px] font-mono font-black uppercase border border-transparent">
                        Locked
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* COMPACT STATIC SPEED XP ADDER STAT - FOR QUICK DEBUGGING & XP CLAIM GAINS */}
        <div className="bg-zinc-950 border border-zinc-900 p-4.5 rounded-2xl">
          <div className="flex justify-between items-center mb-2.5">
            <span className="font-mono text-[9px] font-black text-zinc-400 uppercase tracking-widest">XP BOOSTER STATION</span>
          </div>
          <p className="text-zinc-500 text-[10px] leading-relaxed mb-4">
            Progress instantly by applying boosters. Gain XP surge rewards directly:
          </p>
          <div className="grid grid-cols-2 gap-3 pb-0.5">
            <button
              id="btn-xp-boost-small"
              onClick={() => onAddXp(250)}
              className="bg-zinc-900 hover:bg-zinc-850 text-zinc-350 font-extrabold text-[9px] uppercase tracking-wide py-3 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 border border-zinc-800"
            >
              <Zap className="w-3.5 h-3.5 text-[#D2F53E]" />
              <span>+250 XP Boost</span>
            </button>
            <button
              id="btn-xp-boost-large"
              onClick={() => onAddXp(1500)}
              className="bg-purple-950/20 hover:bg-purple-950/30 border border-[#8B5CF6]/30 text-purple-300 font-extrabold text-[9px] uppercase tracking-wide py-3 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>+1500 XP Surge</span>
            </button>
          </div>
        </div>

      </div>

      {/* Floating Level Up feedback notification popups */}
      <AnimatePresence>
        {justLeveledUp && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute inset-x-6 bottom-6 z-50 bg-[#0A0A0F] border border-[#D2F53E]/40 p-5 rounded-2xl shadow-[0_12px_35px_rgba(0,0,0,0.95)] text-center"
          >
            <Sparkles className="w-5 h-5 text-[#D2F53E] mx-auto animate-bounce mb-1.5" />
            <span className="text-[10px] font-black text-[#D2F53E] tracking-widest uppercase font-mono block">▲ TIER UPGRADE ▲</span>
            <span className="text-base font-black text-white leading-tight uppercase block mt-0.5">
              Level {vibePassLevel} Unlocked
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium upgrade modal backdrop overlay */}
      <AnimatePresence>
        {celebratePremium && (
          <motion.div 
            id="premium-celebrate-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/95 z-[500] flex flex-col items-center justify-center text-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="space-y-4 max-w-xs"
            >
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#8B5CF6] via-purple-550 to-amber-400 p-[1.5px] mx-auto shadow-2xl flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                  <Crown className="w-8 h-8 text-amber-400 animate-pulse" />
                </div>
              </div>

              <div>
                <span className="text-[#a855f7] font-mono text-[9px] font-black tracking-[0.2em] uppercase block">PREMIUM UNLOCKED</span>
                <h3 className="text-xl font-black text-white tracking-tighter uppercase mt-0.5">ELITE TRACK ACTIVE</h3>
              </div>

              <p className="text-zinc-500 text-[10px] leading-relaxed">
                Premium status is now active. Claim all elite rewards instantly on the progress track!
              </p>

              <button
                id="btn-close-premium-celebrate"
                onClick={() => setCelebratePremium(false)}
                className="bg-[#D2F53E] hover:bg-[#c2e434] text-black font-black text-[9.5px] uppercase tracking-widest py-3 px-6 rounded-xl cursor-pointer w-full transition-all shadow-lg text-center"
              >
                Enter Pass
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
