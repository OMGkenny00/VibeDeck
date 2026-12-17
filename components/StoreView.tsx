import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import NeonTubeIcon from './NeonTubeIcon';
import { ImageCard } from '../types';
import { getCardMetadata, getBaseCardId, shortenTitle } from '../utils';
import { PackCover, categoryThemes } from './PackView';
import { 
  CreditCard, 
  Sparkles, 
  Check, 
  ShoppingBag, 
  ShieldCheck, 
  Loader, 
  Package, 
  Zap, 
  Gift, 
  Lock,
  Coins,
  Gem,
  Plus
} from 'lucide-react';

interface PackProduct {
  id: string;
  category: string;
  name: string;
  emoji: string;
  priceVC: number;
  priceGems: number;
  description: string;
  accentColor: string;
  glowColor: string;
}

interface GemProduct {
  id: string;
  name: string;
  gemsCount: number;
  priceUSD: string;
  badges: string[];
  color: string;
  glow: string;
  accent: string;
  isPopular?: boolean;
}

const CacheIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* High-fidelity glowing electronic Cache microchip / storage cell design */}
    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" className="text-amber-500/30" fill="rgba(245, 158, 11, 0.05)" />
    {/* Grid circuitry line details */}
    <line x1="8" y1="3" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="16" y1="3" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="8" y1="18" x2="8" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="16" y1="18" x2="16" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="3" y1="8" x2="6" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="3" y1="16" x2="6" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="18" y1="8" x2="21" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="18" y1="16" x2="21" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    {/* Core silicon processor with cyber dot */}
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
    {/* Geometric, multi-faceted crystal fragment representation */}
    <path 
      d="M12 2L5 9L12 22L19 9L12 2ZM12 2V22M5 9H19M8.5 6L12 9L15.5 6M8.5 12L12 9L15.5 12" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinejoin="round" 
      fill="rgba(6, 182, 212, 0.25)" 
    />
  </svg>
);

interface StoreViewProps {
  onBackToExtract: () => void;
  packInventory: Record<string, number>;
  vibeCredits: number;
  aetherGems: number;
  collection: ImageCard[];
  onSellCard: (cardId: string, sellAmount: number) => void;
  onSellAllRepeats?: (repeatsToSell: { baseId: string; sellValuePerCard: number }[]) => void;
  onBuyPack: (category: string, costAmount: number, costType: 'vc' | 'gems', countBought: number) => void;
  onBuyGems: (gemsCount: number) => void;
  onClaimFreeSandbox: () => void;
  onResetAccount?: () => void;
  activeColor?: string;
}

const PACK_PRODUCTS: PackProduct[] = [
  {
    id: 'pack_cyberpunk',
    category: 'cyberpunk',
    name: 'Cyberpunk x Edgerunners Pack',
    emoji: '🌆',
    priceVC: 10000,
    priceGems: 3,
    description: 'Dystopian neural networks, neon gridlines, and street hacker artifacts.',
    accentColor: '#f0ed3a',
    glowColor: 'shadow-[#f0ed3a]/15'
  },
  {
    id: 'pack_naruto',
    category: 'naruto',
    name: 'Naruto x Boruto Pack',
    emoji: '🦊',
    priceVC: 10000,
    priceGems: 3,
    description: 'Shinobi scrolls, hidden leaf lore, and dynamic anime action battles.',
    accentColor: '#FF4500',
    glowColor: 'shadow-[#FF4500]/15'
  },
  {
    id: 'pack_chaos',
    category: 'all',
    name: 'Chaos Pack',
    emoji: '🌀',
    priceVC: 4500,
    priceGems: 1,
    description: 'A randomized mix of cards pulled from every single collection.',
    accentColor: '#00F9C4',
    glowColor: 'shadow-[#00F9C4]/10'
  },
  {
    id: 'pack_funny',
    category: 'funny',
    name: 'Funny Pack',
    emoji: '🎭',
    priceVC: 6000,
    priceGems: 2,
    description: 'High-signal humorous clips, epic reactions, and timeless ironic response cards.',
    accentColor: '#FF5500',
    glowColor: 'shadow-[#FF5500]/10'
  },
  {
    id: 'pack_gaming',
    category: 'gaming',
    name: 'Gaming Pack',
    emoji: '🎮',
    priceVC: 6000,
    priceGems: 2,
    description: 'Elite gaming artifacts, glitch aesthetics, and legendary console lore.',
    accentColor: '#0070FF',
    glowColor: 'shadow-[#0070FF]/10'
  },
  {
    id: 'pack_wholesome',
    category: 'wholesome',
    name: 'Wholesome Pack',
    emoji: '🌸',
    priceVC: 6000,
    priceGems: 2,
    description: 'Inspirational warm frames, cozy animals, and joyful vibe triggers.',
    accentColor: '#FACC15',
    glowColor: 'shadow-[#FACC15]/10'
  },
  {
    id: 'pack_programming',
    category: 'programming',
    name: 'Programming Pack',
    emoji: '💻',
    priceVC: 6000,
    priceGems: 2,
    description: 'Relatable programming lore, compiling disasters, git jokes, and visual anomalies.',
    accentColor: '#00E5FF',
    glowColor: 'shadow-[#00E5FF]/10'
  },
  {
    id: 'pack_animals',
    category: 'animals',
    name: 'Animals Pack',
    emoji: '🐱',
    priceVC: 6000,
    priceGems: 2,
    description: 'Dynamic animal frames, high-vibe cats, chaos raccoons, and majestic wildlife.',
    accentColor: '#10B981',
    glowColor: 'shadow-[#10B981]/10'
  },
  {
    id: 'pack_aesthetic',
    category: 'aesthetic',
    name: 'Aesthetic Pack',
    emoji: '🌌',
    priceVC: 6000,
    priceGems: 2,
    description: 'Vaporware neon palettes, retro captures, and clean geometric loops.',
    accentColor: '#A855F7',
    glowColor: 'shadow-[#A855F7]/10'
  },
  {
    id: 'pack_anime',
    category: 'anime',
    name: 'Anime Pack',
    emoji: '⛩️',
    priceVC: 8000,
    priceGems: 3,
    description: 'Exclusive anime captures, clean high-frame rate scenes, and beautiful graphic panels.',
    accentColor: '#FF007F',
    glowColor: 'shadow-[#FF007F]/10'
  },
  {
    id: 'pack_music',
    category: 'music',
    name: 'Music Pack',
    emoji: '🎵',
    priceVC: 8000,
    priceGems: 3,
    description: 'Vibrant soundwaves, vinyl records, synthesizers, and energetic visuals.',
    accentColor: '#00F9C4',
    glowColor: 'shadow-[#00F9C4]/10'
  },
  {
    id: 'pack_tech',
    category: 'tech',
    name: 'Tech Pack',
    emoji: '🔌',
    priceVC: 8000,
    priceGems: 3,
    description: 'Hardware concepts, robotic dynamics, and virtual interface simulations.',
    accentColor: '#3B82F6',
    glowColor: 'shadow-[#3B82F6]/10'
  }   ,
  {
    id: 'pack_sports',
    category: 'sports',
    name: 'Sports Pack',
    emoji: '🏆',
    priceVC: 8000,
    priceGems: 3,
    description: 'Legendary sports action, athletic humor, and incredible stadium captures.',
    accentColor: '#EF4444',
    glowColor: 'shadow-[#EF4444]/15'
  },
  {
    id: 'pack_crypto',
    category: 'crypto',
    name: 'Crypto Pack',
    emoji: '🪙',
    priceVC: 10000,
    priceGems: 3,
    description: 'Blockchain anomalies, chart fluctuations, and web3 culture clips.',
    accentColor: '#f7931a',
    glowColor: 'shadow-[#f7931a]/15'
  },
  {
    id: 'pack_space',
    category: 'space',
    name: 'Deep Space Edition',
    emoji: '🪐',
    priceVC: 12000,
    priceGems: 4,
    description: 'Special edition: real NASA photography of nebulae, planets and astronauts.',
    accentColor: '#60a5fa',
    glowColor: 'shadow-[#60a5fa]/15'
  },
  {
    id: 'pack_scifi',
    category: 'scifi',
    name: 'Sci-Fi Pack',
    emoji: '🚀',
    priceVC: 10000,
    priceGems: 3,
    description: 'Deep starfields, wormholes, advanced tech, and spaceship consoles.',
    accentColor: '#ac73ff',
    glowColor: 'shadow-[#ac73ff]/15'
  },
  {
    id: 'pack_vintage',
    category: 'vintage',
    name: 'Vintage Pack',
    emoji: '📻',
    priceVC: 10000,
    priceGems: 3,
    description: 'Sepia captures, analog cameras, nostalgic CRT monitors, and historical highlights.',
    accentColor: '#cca43b',
    glowColor: 'shadow-[#cca43b]/15'
  }
];

const GEM_PRODUCTS: GemProduct[] = [
  {
    id: 'gems_pouch',
    name: 'Pouch of Fragments',
    gemsCount: 10,
    priceUSD: '$0.99',
    badges: ['Basic'],
    color: 'from-zinc-940 to-black',
    glow: 'shadow-zinc-500/5',
    accent: 'text-zinc-400 border-zinc-850'
  },
  {
    id: 'gems_chest',
    name: 'Chest of Fragments',
    gemsCount: 30,
    priceUSD: '$2.49',
    badges: ['Hot', 'Bonus +2'],
    color: 'from-emerald-950/20 via-zinc-950 to-black',
    glow: 'shadow-emerald-500/10',
    accent: 'text-emerald-400 border-emerald-900/50',
    isPopular: true
  },
  {
    id: 'gems_vault',
    name: 'Royal Fragments Vault',
    gemsCount: 100,
    priceUSD: '$6.99',
    badges: ['Best Value', 'Bonus +10'],
    color: 'from-purple-950/20 via-zinc-950 to-black',
    glow: 'shadow-purple-500/15',
    accent: 'text-purple-400 border-purple-900/50'
  }
];

export const StoreView: React.FC<StoreViewProps> = ({ 
  onBackToExtract, 
  packInventory, 
  vibeCredits, 
  aetherGems, 
  collection,
  onSellCard,
  onSellAllRepeats,
  onBuyPack, 
  onBuyGems,
  onClaimFreeSandbox,
  onResetAccount,
  activeColor
}) => {
  const [activeTab, setActiveTab] = useState<'packs' | 'gems' | 'sell'>('packs');
  // Determine and group repeated cards by their base template ID
  const repeatsList = useMemo(() => {
    const groups: Record<string, { card: ImageCard; count: number }> = {};
    collection.forEach(card => {
      const baseId = getBaseCardId(card.id);
      if (!groups[baseId]) {
        groups[baseId] = { card, count: 0 };
      }
      groups[baseId].count += 1;
    });

    return Object.values(groups)
      .filter(g => g.count > 1)
      .map(({ card, count }) => {
        const meta = getCardMetadata(card);
        const sellValue = meta.sellValue || 150;
        return {
          card,
          count,
          repeatCount: count - 1,
          sellValuePerCard: sellValue,
          totalValue: (count - 1) * sellValue,
          baseId: getBaseCardId(card.id)
        };
      })
      .sort((a, b) => b.totalValue - a.totalValue);
  }, [collection]);

  const totalRepeatsCount = useMemo(() => {
    return repeatsList.reduce((acc, item) => acc + item.repeatCount, 0);
  }, [repeatsList]);

  const totalGainedCache = useMemo(() => {
    return repeatsList.reduce((acc, item) => acc + item.totalValue, 0);
  }, [repeatsList]);

  const [selectedGemProduct, setSelectedGemProduct] = useState<GemProduct | null>(null);
  
  // Checkout process simulation
  const [checkoutStep, setCheckoutStep] = useState<'details' | 'processing' | 'success'>('details');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  
  // Free Claims Feedback Overlay
  const [claimFeedback, setClaimFeedback] = useState(false);

  // 24 Hours Countdown
  const [lastClaimTime, setLastClaimTime] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_last_claim_time');
      return stored ? parseInt(stored, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now();
      const nextClaim = lastClaimTime + 24 * 60 * 60 * 1000;
      if (now < nextClaim) {
        setTimeRemaining(nextClaim - now);
      } else {
        setTimeRemaining(0);
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [lastClaimTime]);

  const formatRemaining = (ms: number) => {
    const hrs = Math.floor(ms / (3600 * 1000));
    const mins = Math.floor((ms % (3600 * 1000)) / (60 * 1000));
    const secs = Math.floor((ms % (60 * 1000)) / 1000);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Card formatting
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    const trimmed = raw.substring(0, 16);
    const parts = [];
    for (let i = 0; i < trimmed.length; i += 4) {
      parts.push(trimmed.substring(i, i + 4));
    }
    setCardNumber(parts.join(' '));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    const trimmed = raw.substring(0, 4);
    if (trimmed.length > 2) {
      setCardExpiry(`${trimmed.substring(0, 2)}/${trimmed.substring(2)}`);
    } else {
      setCardExpiry(trimmed);
    }
  };

  const startCheckout = (gemProduct: GemProduct) => {
    setSelectedGemProduct(gemProduct);
    setCheckoutStep('details');
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setLogs([]);
  };

  useEffect(() => {
    if (checkoutStep === 'processing' && selectedGemProduct) {
      const messages = [
        '[Secure Node] Initiating quantum handshake connection with Visa/Mastercard sandbox...',
        '[Stripe Engine] Executing zero-trust charge parameter check...',
        `[Transaction] Simulating sandbox credit settlement of ${selectedGemProduct.priceUSD}...`,
        `[Authorized] Handshake finished. Depositing ${selectedGemProduct.gemsCount} Fragments into your wallet...`
      ];

      setLogs([messages[0]]);

      const timers = messages.slice(1).map((msg, idx) => {
        return setTimeout(() => {
          setLogs(prev => [...prev, msg]);
          if (idx === messages.length - 2) {
            setTimeout(() => {
              onBuyGems(selectedGemProduct.gemsCount);
              setCheckoutStep('success');
            }, 800);
          }
        }, (idx + 1) * 900);
      });

      return () => timers.forEach(clearTimeout);
    }
  }, [checkoutStep, selectedGemProduct, onBuyGems]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvv || !cardName) return;
    setCheckoutStep('processing');
  };

  const claimFaucet = () => {
    if (timeRemaining > 0) return;
    onClaimFreeSandbox();
    const now = Date.now();
    localStorage.setItem('vibedeck_last_claim_time', now.toString());
    setLastClaimTime(now);
    setClaimFeedback(true);
    setTimeout(() => setClaimFeedback(false), 2000);
  };

  return (
    <div className="absolute inset-0 overflow-y-auto max-w-md mx-auto px-4 py-6 text-zinc-100 flex flex-col no-scrollbar pb-28">
      
      {/* Upper Navigation Header */}
      <div className="flex flex-col mb-4 flex-shrink-0 text-left">
        <span className="text-[8px] font-mono font-black tracking-[0.25em] uppercase" style={{ color: activeColor || '#fbbf24' }}>VIBESHOP SUPPLY CO</span>
        <span className="text-[7px] font-mono font-bold text-zinc-500 uppercase tracking-widest mt-0.5">EXCHANGE CURRENCIES & BOOSTER PACKS</span>
      </div>

      {/* Segment Tab Selection Zone (Booster Pack Style Tabs) */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <button
          onClick={() => setActiveTab('packs')}
          className={`py-2.5 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all duration-300 border text-center relative overflow-hidden active:scale-95
            ${activeTab === 'packs' 
              ? 'bg-white text-black border-transparent shadow-[0_4px_16px_rgba(255,255,255,0.12)]' 
              : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-800'}`}
        >
          Buy Packs
        </button>
        <button
          onClick={() => setActiveTab('gems')}
          className={`py-2.5 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all duration-300 border text-center relative overflow-hidden active:scale-95
            ${activeTab === 'gems' 
              ? 'bg-white text-black border-transparent shadow-[0_4px_16px_rgba(255,255,255,0.12)]' 
              : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-800'}`}
        >
          Buy Fragments
        </button>
        <button
          onClick={() => {
            setActiveTab('sell');
            if (checkoutStep !== 'details') {
              setCheckoutStep('details');
            }
          }}
          className={`py-2.5 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all duration-300 border text-center relative overflow-hidden active:scale-95
            ${activeTab === 'sell' 
              ? 'bg-white text-black border-transparent shadow-[0_4px_16px_rgba(255,255,255,0.12)]' 
              : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-800'}`}
        >
          Sell Repeats
        </button>
      </div>

      {/* Currency Vault Display Cards (Layered under the tabs) */}
      <div className="grid grid-cols-2 gap-2.5 mb-3.5">
        <div className="bg-zinc-950 border border-zinc-900 px-4 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-inner relative overflow-hidden group border-amber-500/10">
          <div className="absolute inset-0 bg-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 flex-shrink-0">
            <CacheIcon className="w-5 h-5 text-amber-500" />
          </div>
          <div className="min-w-0">
            <span className="text-[7.5px] font-black uppercase text-zinc-550 tracking-widest block leading-none">Cache</span>
            <span className="text-xs sm:text-sm font-mono font-black text-amber-500 mt-0.5 block truncate">{vibeCredits.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 px-4 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-inner relative overflow-hidden group border-cyan-500/10">
          <div className="absolute inset-0 bg-[#00E5FF]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 flex-shrink-0">
            <FragmentIcon className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <div className="min-w-0">
            <span className="text-[7.5px] font-black uppercase text-zinc-550 tracking-widest block leading-none">Fragments</span>
            <span className="text-xs sm:text-sm font-mono font-black text-cyan-400 mt-0.5 block truncate">{aetherGems.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Free Reward claim styled elegantly as requested */}
      <div className="mb-6">
        <button
          onClick={claimFaucet}
          disabled={timeRemaining > 0}
          className={`w-full border text-[9px] font-black uppercase tracking-[0.18em] py-2.5 rounded-xl flex items-center justify-center gap-1.5 relative overflow-hidden group transition-all active:scale-95
            ${timeRemaining > 0 
              ? 'bg-zinc-950/40 text-zinc-650 border-zinc-950 cursor-not-allowed' 
              : 'bg-zinc-950 hover:bg-zinc-900 border-amber-500/15 text-amber-500 hover:border-amber-500/30'}`}
        >
          <span>{timeRemaining > 0 ? `Claimed (${formatRemaining(timeRemaining)})` : 'Claim Free Cache & Fragments'}</span>
          {claimFeedback && (
            <span className="absolute inset-0 bg-emerald-500 text-black text-[9px] font-black uppercase tracking-wider flex items-center justify-center">
              +500 Cache & +5 Fragments Claimed!
            </span>
          )}
        </button>
      </div>

      {/* SHELF 1: PACKS SHELF */}
      {activeTab === 'packs' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5">
            {PACK_PRODUCTS.map((prod) => {
              const ownedCount = packInventory[prod.category] || 0;
              return (
                <div 
                  key={prod.id}
                  className="bg-zinc-950 border border-zinc-900 rounded-[2rem] p-5 pr-4 flex flex-row items-stretch justify-between gap-5 relative overflow-hidden group hover:border-[#202025] transition-all shadow-[inset_0_4px_20px_rgba(0,0,0,0.6)]"
                >
                  {/* Decorative neon corner glow style */}
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-[0.03] blur-[32px] pointer-events-none group-hover:opacity-[0.065] transition-opacity duration-500" style={{ backgroundColor: prod.accentColor }} />
                  
                  {/* Left Column: Core Pack metadata and purchase handlers */}
                  <div className="flex-grow flex flex-col justify-between min-w-0">
                    <div>
                      {(prod.category === 'cyberpunk' || prod.category === 'naruto') && (
                        <div className="inline-flex items-center justify-center px-3 py-1 rounded border mb-3 bg-amber-500/10 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-amber-500 animate-pulse whitespace-nowrap pt-px">
                            ★ Special Edition ★
                          </span>
                        </div>
                      )}
                      {/* Header line with Emoji + Category */}
                      <div className="flex justify-between items-start mb-4 gap-2">
                        <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center shadow-inner border border-zinc-800">
                          <NeonTubeIcon category={prod.category} color={prod.accentColor} size={20} />
                        </div>
                        <div className="text-right">
                          <span className="text-[7px] font-mono font-black text-zinc-650 uppercase tracking-widest block">Owned Count</span>
                          <span 
                            className="text-[10px] font-mono font-black px-2 py-0.5 rounded-lg inline-block mt-0.5 border"
                            style={{ 
                              color: prod.accentColor, 
                              borderColor: `${prod.accentColor}30`, 
                              backgroundColor: `${prod.accentColor}10` 
                            }}
                          >
                            {ownedCount} Owned
                          </span>
                        </div>
                      </div>

                      {/* Pack Metadata */}
                      <div className="space-y-1">
                        <h3 className="text-base font-black uppercase text-white tracking-tight flex items-center gap-1.5">
                          <span>{prod.name}</span>
                        </h3>
                        <p className="text-zinc-500 text-[11px] leading-relaxed pr-2">
                          {prod.description}
                        </p>
                      </div>
                    </div>

                    {/* Buttons shelf for currencies */}
                    <div className="border-t border-zinc-900/60 pt-4 mt-4 space-y-2">
                      <span className="text-[7.5px] font-black uppercase tracking-[0.2em] text-zinc-550 block">Buy Booster Pack</span>
                      
                      <button
                        onClick={() => onBuyPack(prod.category, prod.priceVC, 'vc', 1)}
                        className={`w-full py-3 px-4 rounded-xl font-black text-[10px] uppercase tracking-[0.18em] flex items-center justify-center gap-2 border transition-all active:scale-95 cursor-pointer
                          ${vibeCredits >= prod.priceVC
                            ? 'bg-zinc-900 border-zinc-805 hover:bg-zinc-850 hover:border-zinc-750 text-white'
                            : 'bg-zinc-950/40 text-zinc-700 border-zinc-955/50 hover:border-rose-950/40'
                          }`}
                      >
                        <CacheIcon className="w-4 h-4" style={{ color: vibeCredits >= prod.priceVC ? '#F59E0B' : '#4b5563' }} />
                        <span style={{ color: vibeCredits >= prod.priceVC ? '#F59E0B' : '#4b5563' }}>{prod.priceVC} Cache</span>
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Physical 3D Booster Pack illustration */}
                  <div className="shrink-0 flex flex-col items-center justify-center pl-1 select-none gap-2">
                    <div className="relative w-24 h-[144px] group/pack transition-all duration-500 hover:scale-[1.04] overflow-hidden rounded-2xl flex-shrink-0 shadow-[0_12px_24px_rgba(0,0,0,0.85)] z-0 border border-black">
                      <div className="absolute top-0 left-0 origin-top-left" style={{ width: '240px', height: '360px', transform: 'scale(0.4)' }}>
                        <PackCover 
                          theme={categoryThemes[prod.category] || categoryThemes.all} 
                          category={prod.category} 
                          availableCount={ownedCount} 
                          showTearLine={true} 
                        />
                      </div>
                      
                      {/* Reflection highlight overlay */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover/pack:translate-x-full transition-transform duration-1000 ease-out pointer-events-none z-50" />
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SHELF 2: PREMIUM GEM REPLACEMENT SHELF (CREDIT CARD GATEWAY) */}
      {activeTab === 'gems' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {GEM_PRODUCTS.map((gemsProd) => {
              return (
                <motion.div
                  key={gemsProd.id}
                  whileHover={{ y: -5, scale: 1.01 }}
                  className={`relative rounded-[2rem] border overflow-hidden p-[1.5px] bg-zinc-950 h-full flex flex-col justify-between transition-shadow duration-300 ${gemsProd.isPopular ? 'border-emerald-500/30 shadow-[0_15px_35px_rgba(16,185,129,0.1)]' : 'border-zinc-800/60 shadow-xl'}`}
                >
                  {gemsProd.isPopular && (
                    <div className="absolute top-[1.5px] left-1/2 -translate-x-1/2 bg-emerald-500 text-black text-[8px] font-black uppercase tracking-[0.3em] px-4 py-1 rounded-b-xl z-20 flex items-center gap-1">
                      <Zap className="w-3 h-3 fill-current" /> Recommended Choice
                    </div>
                  )}

                  <div className="bg-[#07070a] rounded-[1.9rem] p-6 pr-5 flex-grow flex flex-col justify-between relative space-y-6">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full opacity-[0.04] blur-[50px] pointer-events-none" />

                    <div className="space-y-4 pt-4">
                      {/* Badge header log */}
                      <div className="flex gap-1.5 flex-wrap">
                        {gemsProd.badges.map(b => (
                          <span key={b} className="text-[8px] font-black uppercase tracking-widest px-2.5 py-0.5 bg-zinc-900/40 border border-white/5 rounded-full text-zinc-500">
                            {b}
                          </span>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                          <FragmentIcon className="w-5 h-5 text-cyan-400 animate-pulse" />
                          {gemsProd.name}
                        </h3>
                        <p className="text-zinc-500 text-xs leading-relaxed min-h-[3.5rem]">
                          Increase your Fragment count by adding {gemsProd.gemsCount} fresh Fragments immediately via safe sandbox simulation payment.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-zinc-900/80">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-[9px] font-black uppercase text-zinc-550 tracking-wider block mb-1">Fragments Granted</span>
                          <p className="text-2xl font-mono font-black italic tracking-tighter text-white flex items-center gap-1.5 leading-none">
                            <FragmentIcon className="w-6 h-6 text-cyan-400" />
                            <span>{gemsProd.gemsCount}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Gateway Price</span>
                          <p className="text-2xl font-black tracking-tight text-emerald-400">
                            {gemsProd.priceUSD}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => startCheckout(gemsProd)}
                        className={`w-full py-4 rounded-xl font-black text-[11px] uppercase tracking-[0.3em] active:scale-95 transition-all text-center flex items-center justify-center gap-2
                          ${gemsProd.isPopular 
                            ? 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_10px_20px_rgba(16,185,129,0.15)] hover:shadow-[0_10px_25px_rgba(16,185,129,0.25)]' 
                            : 'bg-white text-black hover:bg-zinc-100 hover:shadow-[0_10px_20px_rgba(255,255,255,0.05)]'}
                        `}
                      >
                        Acquire Fragments
                      </button>
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* SHELF 3: SELL REPEATS SHELF */}
      {activeTab === 'sell' && (
        <div className="space-y-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-[2rem] p-5 flex flex-col gap-4 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-[0.03] blur-[32px] pointer-events-none bg-rose-500" />
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-white">Sell All Repeats</h3>
                <p className="text-zinc-500 text-[10px] sm:text-[11.5px] leading-relaxed max-w-[280px]">
                  Recycle extra duplicate copies in bulk. Keeps 1 primary copy of each card in your collection.
                </p>
              </div>
            </div>

            {totalRepeatsCount > 0 ? (
              <div className="pt-2">
                <button
                  onClick={() => {
                    if (onSellAllRepeats) {
                      const payload = repeatsList.map(r => ({
                        baseId: r.baseId,
                        sellValuePerCard: r.sellValuePerCard
                      }));
                      onSellAllRepeats(payload);
                    }
                  }}
                  className="w-full bg-rose-600 hover:bg-rose-500 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.25em] active:scale-95 transition-all shadow-[0_8px_20px_rgba(225,29,72,0.2)] flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <span>Bulk Sell Repeats</span>
                  <span className="text-[10px] text-rose-200 font-mono tracking-normal font-bold">
                    +{totalGainedCache.toLocaleString()} Cache (+{totalRepeatsCount} Card{totalRepeatsCount > 1 ? 's' : ''})
                  </span>
                </button>
              </div>
            ) : (
              <div className="pt-2">
                <button
                  disabled
                  className="w-full bg-zinc-900 text-zinc-650 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.25em] border border-zinc-950/40 cursor-not-allowed"
                >
                  No Repeats to Sell
                </button>
              </div>
            )}
          </div>

          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-1 mt-4">
            Repeats Queue ({repeatsList.length} Unique Cards)
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {repeatsList.length === 0 ? (
              <div className="text-center py-12 px-6 bg-zinc-950/20 border border-zinc-900/60 rounded-[2rem] flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-zinc-900/40 flex items-center justify-center text-cyan-400 border border-zinc-850 mb-3 select-none">
                  <FragmentIcon className="w-5 h-5 text-cyan-400" />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400 mb-1">Clean Inventory</h4>
                <p className="text-zinc-550 text-[10px] sm:text-[11px] leading-relaxed max-w-[245px]">
                  You have no repeated cards in your collection. Every single card you own is unique!
                </p>
              </div>
            ) : (
              repeatsList.map((item) => {
                return (
                  <motion.div 
                    layout
                    key={item.baseId}
                    className="bg-zinc-950 border border-zinc-900 rounded-2xl p-3 flex items-center gap-3 relative overflow-hidden group hover:border-rose-500/20 transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                  >
                    {/* Left side: card thumbnail rendering */}
                    <div className="w-10 h-16 bg-zinc-950 rounded-lg overflow-hidden border border-zinc-905 shadow-inner relative flex-shrink-0 flex items-center justify-center">
                      <img 
                        src={item.card.imageUrl} 
                        alt={item.card.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                      <span className="absolute bottom-0.5 right-0.5 text-[6px] font-mono px-0.5 rounded bg-black/85 text-zinc-400 uppercase leading-none border border-zinc-805">
                        {item.card.rarity.substring(0, 3)}
                      </span>
                    </div>

                    {/* Middle: Text Meta */}
                    <div className="flex-grow min-w-0">
                      <h4 className="text-[11.5px] font-black uppercase text-white tracking-tight truncate leading-tight">
                        {shortenTitle(item.card.title, item.card.tags?.[0], item.card.id)}
                      </h4>
                      
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[7.5px] font-mono text-zinc-550 uppercase">
                          Owned: <span className="text-zinc-350 font-bold">{item.count}</span>
                        </span>
                        
                        <span className="text-[7px] font-black uppercase tracking-wider px-1 py-0.5 rounded bg-rose-500/15 border border-rose-500/20 text-rose-400">
                          {item.repeatCount} repeat{item.repeatCount > 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* Cash Redeem display */}
                      <div className="flex items-center gap-1 mt-1.5 text-amber-500 font-mono text-[9px] font-bold">
                        <CacheIcon className="w-3.5 h-3.5 text-amber-500" />
                        <span>+{item.totalValue.toLocaleString()} Cache</span>
                      </div>
                    </div>

                    {/* Right side: selling button */}
                    <div className="flex-shrink-0">
                      <button
                        onClick={() => onSellCard(item.card.id, item.sellValuePerCard)}
                        className="px-3 py-1.5 rounded-lg text-[8.5px] font-black uppercase tracking-wider bg-rose-600 hover:bg-rose-500 active:scale-95 text-white shadow-md shadow-rose-950/20 transition-all text-center font-bold"
                      >
                        Sell 1
                      </button>
                    </div>

                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Trust disclaimer card */}
      <div className="bg-zinc-950/40 border border-zinc-900/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-2xl mx-auto text-center sm:text-left select-none mt-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center flex-shrink-0">
            <Lock className="w-5 h-5 text-zinc-500" />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white">Sandbox Gateway Active</h4>
            <p className="text-zinc-500 text-[11px] leading-relaxed">
              No real life credits or money transactions occur here. Enjoy free unlimited faucet claims and sandbox checkout test loops.
            </p>
          </div>
        </div>
        <div className="flex gap-2 text-zinc-700 text-[10px] font-mono tracking-widest font-bold">
          <span>PCI-DSS</span>
          <span>•</span>
          <span>SSL-AES</span>
        </div>
      </div>

      {/* SECURE SUB-MODAL OVERLAY FOR GATEWAY PURCHASING */}
      <AnimatePresence>
        {selectedGemProduct && (
          <div className="fixed inset-0 bg-black/95 z-[500] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 30 }}
              className="relative bg-[#07070a] border border-zinc-900 rounded-[2.5rem] w-full max-w-md p-6 overflow-hidden flex flex-col space-y-6 shadow-[0_0_50px_rgba(0,0,0,0.8)]"
            >
              
              {/* Radial glow background item */}
              <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full opacity-[0.06] blur-[80px] pointer-events-none bg-emerald-500" />

              {/* Top Banner Control Header */}
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3 z-10">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2 text-zinc-400">
                  <CreditCard className="w-4 h-4 text-emerald-400" /> Secure checkout gateway
                </span>
                {checkoutStep === 'details' && (
                  <button
                    onClick={() => setSelectedGemProduct(null)}
                    className="p-1 px-3 bg-zinc-900/60 rounded-xl border border-white/5 text-zinc-500 hover:text-white transition-colors text-[9px] font-black uppercase tracking-wider flex items-center gap-1"
                  >
                    × CANCEL
                  </button>
                )}
              </div>

              {/* Offer Summary banner */}
              <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900 relative z-10 flex items-center justify-between select-none">
                <div>
                  <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500 block">Acquiring Fragments</span>
                  <h4 className="text-sm font-black text-white">{selectedGemProduct.name}</h4>
                  <p className="text-[10px] text-zinc-600 font-mono mt-0.5">{selectedGemProduct.gemsCount} Fragments</p>
                </div>
                <div className="text-right">
                  <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500 block">Total Sandbox Due</span>
                  <span className="text-lg font-black text-amber-400">{selectedGemProduct.priceUSD}</span>
                </div>
              </div>

              {/* Conditional body slides */}
              {checkoutStep === 'details' && (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4 relative z-10">
                  
                  {/* Cardholder Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 block">Cardholder Name</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. MONA LISA"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      className="w-full bg-black/40 border border-zinc-900/80 rounded-xl px-4 py-3 text-xs font-mono text-white placeholder-zinc-800 focus:outline-none focus:border-zinc-800 focus:bg-black/80 transition-colors uppercase"
                    />
                  </div>

                  {/* Card Number */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 block">Credit Card Number</label>
                    <div className="relative">
                      <input
                        required
                        type="text"
                        placeholder="•••• •••• •••• ••••"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        className="w-full bg-black/40 border border-zinc-900/80 rounded-xl pl-4 pr-10 py-3 text-xs font-mono text-white placeholder-zinc-800 focus:outline-none focus:border-zinc-800 focus:bg-black/80 transition-colors"
                      />
                      <CreditCard className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-700 pointer-events-none" />
                    </div>
                  </div>

                  {/* Double field (Expiry and CVC) */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 block">Expiry Date</label>
                      <input
                        required
                        type="text"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        className="w-full bg-black/40 border border-zinc-900/80 rounded-xl px-4 py-3 text-xs font-mono text-white placeholder-zinc-800 focus:outline-none focus:border-zinc-800 focus:bg-black/80 transition-colors text-center"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 block">Verification Code</label>
                      <input
                        required
                        type="password"
                        placeholder="CVC/CVV"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-black/40 border border-zinc-900/80 rounded-xl px-4 py-3 text-xs font-mono text-white placeholder-zinc-800 focus:outline-none focus:border-zinc-800 focus:bg-black/80 transition-colors text-center"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    id="submit-payment-btn-store"
                    type="submit"
                    className="w-full bg-gradient-to-r from-emerald-600 to-emerald-400 text-white font-black text-xs uppercase tracking-[0.3em] py-4 rounded-xl shadow-lg shadow-emerald-500/10 active:scale-95 transition-all mt-4 hover:brightness-110 flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4 fill-current" /> Complete Sandbox Authorization
                  </button>
                  
                  <div className="flex items-center justify-center gap-1.5 pt-1.5 opacity-45">
                    <Lock className="w-3 h-3 text-zinc-500" />
                    <span className="text-[8px] tracking-wider uppercase font-black text-zinc-500">AES-256 Bit Secure Sandbox Encryption Sandbox</span>
                  </div>

                </form>
              )}

              {/* Processing Loader Log terminal */}
              {checkoutStep === 'processing' && (
                <div className="space-y-6 py-6 flex flex-col items-center justify-center z-10 select-none">
                  <div className="relative w-16 h-16">
                    <Loader className="w-16 h-16 text-emerald-500 animate-spin opacity-40" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-5 h-5 text-emerald-400" />
                    </div>
                  </div>
                  
                  <div className="w-full text-center space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white">Verifying signature...</h4>
                    <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">Do not disconnect checkout pipeline</p>
                  </div>

                  {/* Animated Terminal Simulator logs */}
                  <div className="w-full bg-black border border-zinc-900 rounded-xl p-4 font-mono text-[9px] text-zinc-500 space-y-1.5 min-h-[100px] max-h-[140px] overflow-auto text-left select-none scrollbar-none">
                    {logs.map((log, idx) => (
                      <div key={idx} className={`${idx === logs.length - 1 ? 'text-emerald-400' : 'opacity-80'}`}>
                        {">"} {log}
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* Success Screen celebrate modal */}
              {checkoutStep === 'success' && (
                <div className="space-y-6 pt-4 text-center z-10 flex flex-col items-center justify-center select-none">
                  
                  <motion.div
                    initial={{ scale: 0.6, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                    className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/20"
                  >
                    <Check className="w-10 h-10 text-black stroke-[3.5]" />
                  </motion.div>

                  <div className="space-y-2">
                    <h3 className="text-2xl font-black italic tracking-tighter text-white uppercase leading-none">FRAGMENTS RECEIVED</h3>
                    <p className="text-zinc-550 text-[11px] leading-relaxed max-w-xs mx-auto">
                      Sandbox purchase successful! {selectedGemProduct.gemsCount} Fragments have been loaded into your secure profile account wallet.
                    </p>
                  </div>

                  <div className="bg-zinc-950 border border-zinc-900/80 px-6 py-3 rounded-2xl flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-400/10 border border-[#00E5FF]/20 flex items-center justify-center">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400 fill-current" />
                    </div>
                    <span className="text-[10px] font-mono font-black tracking-wider text-cyan-400 uppercase">
                      +{selectedGemProduct.gemsCount} Fragments Deposited
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedGemProduct(null);
                    }}
                    className="w-full bg-white text-black font-black text-xs uppercase tracking-[0.3em] py-4 rounded-xl mt-4 active:scale-95 transition-all hover:bg-emerald-50"
                  >
                    Confirm & Proceed
                  </button>

                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
