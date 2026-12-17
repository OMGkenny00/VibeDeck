
import { ImageCard, Rarity, MemeTag, RarityBuckets, Pack } from './types';
import { rarityFromPopularity, buildPackFromPool, bucketByRarity } from './logic/rarity';
import { fetchCombinedMemePool, isCacheValid, clearTagCache } from './services/memeService';
import { motion, AnimatePresence } from 'motion/react';
import CardView from './components/CardView';
import LoadingScreen from './components/LoadingScreen';
import PackView from './components/PackView';
import { CollectionView } from './components/CollectionView';
import { StoreView } from './components/StoreView';
import { VibePassView } from './components/VibePassView';
import { ProfileView } from './components/ProfileView';
import { AuthScreen } from './components/AuthScreen';
import { getBaseCardId, getLevelAndProgress } from './utils';
import { playSynthSound, stopMusic } from './services/audioService';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Grid, Layers, Ticket, ShoppingBag, User, ShieldAlert, Award, Star } from 'lucide-react';

type PackState = 'closed' | 'opening' | 'revealing' | 'finished';

export const CacheIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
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

export const FragmentIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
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

const TAGS: (MemeTag | 'all')[] = ['cyberpunk', 'naruto', 'space', 'all', 'funny', 'gaming', 'wholesome', 'programming', 'animals', 'aesthetic', 'anime', 'music', 'tech', 'sports', 'crypto', 'scifi', 'vintage'];

const tagThemeColors: Record<string, { color: string; hover: string; pulse: string }> = {
  all: { color: 'bg-[#00F9C4] text-black border-[#00F9C4] shadow-[0_4px_16px_rgba(0,249,196,0.35)]', hover: 'hover:border-[#00F9C4]/40 hover:text-[#00F9C4]', pulse: '#00F9C4' },
  funny: { color: 'bg-[#FF5500] text-black border-[#FF5500] shadow-[0_4px_16px_rgba(255,85,0,0.25)]', hover: 'hover:border-[#FF5500]/40 hover:text-[#FF5500]', pulse: '#FF5500' },
  gaming: { color: 'bg-[#0070FF] text-white border-[#0070FF] shadow-[0_4px_16px_rgba(0,112,255,0.25)]', hover: 'hover:border-[#0070FF]/40 hover:text-[#0070FF]', pulse: '#0070FF' },
  wholesome: { color: 'bg-[#FACC15] text-black border-[#FACC15] shadow-[0_4px_16px_rgba(250,204,21,0.25)]', hover: 'hover:border-[#FACC15]/40 hover:text-[#FACC15]', pulse: '#FACC15' },
  programming: { color: 'bg-[#00E5FF] text-black border-[#00E5FF] shadow-[0_4px_16px_rgba(0,229,255,0.25)]', hover: 'hover:border-[#00E5FF]/40 hover:text-[#00E5FF]', pulse: '#00E5FF' },
  animals: { color: 'bg-[#10B981] text-white border-[#10B981] shadow-[0_4px_16px_rgba(16,185,129,0.25)]', hover: 'hover:border-[#10B981]/40 hover:text-[#10B981]', pulse: '#10B981' },
  aesthetic: { color: 'bg-[#A855F7] text-white border-[#A855F7] shadow-[0_4px_16px_rgba(168,85,247,0.25)]', hover: 'hover:border-[#A855F7]/40 hover:text-[#A855F7]', pulse: '#A855F7' },
  anime: { color: 'bg-[#FF007F] text-white border-[#FF007F] shadow-[0_4px_16px_rgba(255,0,127,0.25)]', hover: 'hover:border-[#FF007F]/40 hover:text-[#FF007F]', pulse: '#FF007F' },
  music: { color: 'bg-[#00F9C4] text-black border-[#00F9C4] shadow-[0_4px_16px_rgba(0,249,196,0.25)]', hover: 'hover:border-[#00F9C4]/40 hover:text-[#00F9C4]', pulse: '#00F9C4' },
  tech: { color: 'bg-[#3B82F6] text-white border-[#3B82F6] shadow-[0_4px_16px_rgba(59,130,246,0.25)]', hover: 'hover:border-[#3B82F6]/40 hover:text-[#3B82F6]', pulse: '#3B82F6' },
  sports: { color: 'bg-[#EF4444] text-white border-[#EF4444] shadow-[0_4px_16px_rgba(239,68,68,0.25)]', hover: 'hover:border-[#EF4444]/40 hover:text-[#EF4444]', pulse: '#EF4444' },
  cyberpunk: { color: 'bg-gradient-to-r from-yellow-300/25 via-cyan-500/20 to-fuchsia-500/25 text-[#f0ed3a] border-yellow-400/50 shadow-[0_0_15px_rgba(240,237,58,0.45)] font-mono animate-pulse', hover: 'hover:border-yellow-400/80 hover:text-[#f0ed3a]', pulse: '#f0ed3a' },
  crypto: { color: 'bg-[#f7931a] text-white border-[#f7931a] shadow-[0_4px_16px_rgba(247,147,26,0.25)]', hover: 'hover:border-[#f7931a]/40 hover:text-[#f7931a]', pulse: '#f7931a' },
  scifi: { color: 'bg-[#ac73ff] text-white border-[#ac73ff] shadow-[0_4px_16px_rgba(172,115,255,0.25)]', hover: 'hover:border-[#ac73ff]/40 hover:text-[#ac73ff]', pulse: '#ac73ff' },
  space: { color: 'bg-[#1d4ed8] text-white border-[#60a5fa] shadow-[0_4px_16px_rgba(96,165,250,0.35)]', hover: 'hover:border-[#60a5fa]/40 hover:text-[#60a5fa]', pulse: '#60a5fa' },
  vintage: { color: 'bg-[#cca43b] text-white border-[#cca43b] shadow-[0_4px_16px_rgba(204,164,59,0.25)]', hover: 'hover:border-[#cca43b]/40 hover:text-[#cca43b]', pulse: '#cca43b' },
  naruto: { color: 'bg-gradient-to-r from-[#FF4500]/50 via-yellow-500/30 to-red-600/50 text-[#FFD700] border-orange-500/80 shadow-[0_0_20px_rgba(255,100,0,0.65)] font-mono animate-pulse', hover: 'hover:border-[#FFD700]/80 hover:text-[#FFD700]', pulse: '#FF4500' },
};

function App() {
  const [view, setView] = useState<'extract' | 'collection' | 'store' | 'pass' | 'profile'>('extract');

  const [user, setUser] = useState<{ username: string; isGuest: boolean } | null>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const handleLoginSuccess = (username: string, isGuest: boolean) => {
    const userData = { username, isGuest };
    setUser(userData);
    localStorage.setItem('vibedeck_user', JSON.stringify(userData));
  };

  // Sync username changes from settings menu reactively
  useEffect(() => {
    const handleUserUpdate = () => {
      try {
        const stored = localStorage.getItem('vibedeck_user');
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch {}
    };
    window.addEventListener('vibedeck_user_updated', handleUserUpdate);
    return () => {
      window.removeEventListener('vibedeck_user_updated', handleUserUpdate);
    };
  }, []);
  
  // Vibe Pass State
  const [vibePassXp, setVibePassXp] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_pass_xp');
      return stored ? parseInt(stored, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [claimedVibePassRewards, setClaimedVibePassRewards] = useState<number[]>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_pass_claimed');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [collection, setCollection] = useState<ImageCard[]>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_collection') || localStorage.getItem('underground_echoes_collection');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [forgedDrivePacks, setForgedDrivePacks] = useState<Pack[]>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_forged_drive_packs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const cachedPoolsRef = useRef<Record<string, RarityBuckets>>({});
  const [pool, setPool] = useState<RarityBuckets | null>(null);
  const [currentPack, setCurrentPack] = useState<Pack | null>(null);
  const [packState, setPackState] = useState<PackState>('closed');
  const [cardIndex, setCardIndex] = useState(0);
  const [activeTag, setActiveTag] = useState<MemeTag | 'all'>('all');
  const activeColor = tagThemeColors[activeTag]?.pulse || '#00F9C4';

  const collectedInSet = React.useMemo(() => {
    if (activeTag === 'all') {
      const uniqueIds = new Set(collection.map(c => c.id));
      return uniqueIds.size;
    } else {
      const inTag = collection.filter(c => c.tags?.includes(activeTag));
      const uniqueIds = new Set(inTag.map(c => c.id));
      return uniqueIds.size;
    }
  }, [collection, activeTag]);

  useEffect(() => {
    if (view === 'extract') {
      if (activeTag === 'naruto') {
        playSynthSound('specialNaruto');
      } else if (activeTag === 'cyberpunk') {
        playSynthSound('specialCyberpunk');
      } else {
        stopMusic();
      }
    } else {
      stopMusic();
    }
  }, [view, activeTag]);
  
  // Currencies state (Vibe Credits and Aether Gems)
  const [vibeCredits, setVibeCredits] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_vibe_credits');
      return stored ? parseInt(stored, 10) : 1500;
    } catch {
      return 1500;
    }
  });

  const [aetherGems, setAetherGems] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_aether_gems');
      return stored ? parseInt(stored, 10) : 15;
    } catch {
      return 15;
    }
  });

  // Category specific pack inventories
  const [packInventory, setPackInventory] = useState<Record<string, number>>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_pack_inventory');
      if (stored) return { space: 2, ...JSON.parse(stored) }; // launch gift for existing players
    } catch {}
    return {
      space: 2,
      all: 5,
      funny: 3,
      gaming: 3,
      wholesome: 3,
      programming: 3,
      animals: 3,
      aesthetic: 3,
      anime: 3,
      music: 3,
      tech: 3,
      sports: 3,
      cyberpunk: 3,
      crypto: 3,
      scifi: 3,
      vintage: 3,
      naruto: 3,
      drive: 0,
    };
  });

  // Derived legacy helper value so that external elements can still read sum representation
  const packCount = (Object.values(packInventory) as number[]).reduce((a, b) => a + (b || 0), 0);

  // Hamburger menu open states
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // PWA Install prompt state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    const handleBeforePrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforePrompt);
    
    // Set installable by default on touch screens so they can always view standard instructions
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (isTouch && !isStandalone) {
      setIsInstallable(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforePrompt);
    };
  }, []);

  const triggerInstallFlow = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstallable(false);
      }
    } else {
      setShowInstallGuide(true);
    }
  };

  // Synchronise values directly inside localstorage mechanics
  useEffect(() => {
    localStorage.setItem('vibedeck_vibe_credits', vibeCredits.toString());
  }, [vibeCredits]);

  useEffect(() => {
    localStorage.setItem('vibedeck_aether_gems', aetherGems.toString());
  }, [aetherGems]);

  useEffect(() => {
    localStorage.setItem('vibedeck_pack_inventory', JSON.stringify(packInventory));
  }, [packInventory]);

  useEffect(() => {
    localStorage.setItem('vibedeck_pass_xp', vibePassXp.toString());
  }, [vibePassXp]);

  useEffect(() => {
    localStorage.setItem('vibedeck_pass_claimed', JSON.stringify(claimedVibePassRewards));
  }, [claimedVibePassRewards]);

  useEffect(() => {
    localStorage.setItem('vibedeck_forged_drive_packs', JSON.stringify(forgedDrivePacks));
  }, [forgedDrivePacks]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>('LOADING BOOSTER PACKS...');
  const [logs, setLogs] = useState<string[]>([]);

  const addToCollection = useCallback((card: ImageCard) => {
    setCollection(prev => {
      if (prev.some(c => c.id === card.id)) return prev;
      const updated = [...prev, card];
      localStorage.setItem('vibedeck_collection', JSON.stringify(updated));
      localStorage.setItem('underground_echoes_collection', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [...prev.slice(-15), `${new Date().toLocaleTimeString().split(' ')[0]} - ${msg}`]);
  }, []);

  const handleResetAccount = useCallback(() => {
    setVibeCredits(1500);
    setAetherGems(15);
    setVibePassXp(0);
    setClaimedVibePassRewards([]);
    setForgedDrivePacks([]);
    const defaultInventory = {
      all: 5,
      funny: 3,
      gaming: 3,
      wholesome: 3,
      programming: 3,
      animals: 3,
      aesthetic: 3,
      anime: 3,
      music: 3,
      tech: 3,
      sports: 3,
      cyberpunk: 3,
      crypto: 3,
      scifi: 3,
      space: 2,
      vintage: 3,
      drive: 0,
    };
    setPackInventory(defaultInventory);
    localStorage.setItem('vibedeck_vibe_credits', '1500');
    localStorage.setItem('vibedeck_aether_gems', '15');
    localStorage.setItem('vibedeck_pack_inventory', JSON.stringify(defaultInventory));
    localStorage.setItem('vibedeck_pass_xp', '0');
    localStorage.setItem('vibedeck_pass_claimed', '[]');
    localStorage.setItem('vibedeck_forged_drive_packs', '[]');
    localStorage.removeItem('vibedeck_last_claim_time');
    
    // Force reset components/states and refresh pools
    cachedPoolsRef.current = {};
    setPool(null);
    setCurrentPack(null);
    setCardIndex(0);
    setPackState('closed');
    
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    
    addLog(`SYSTEM RESET: Account & Vibe Pass restored to pristine values!`);
  }, [addLog]);

  const init = useCallback(async (tag: MemeTag | 'all' | 'drive', isFallback = false) => {
    addLog(`INIT: Sector ${tag.toUpperCase()} (Fallback: ${isFallback})`);
    
    if (tag === 'drive') {
      setLoading(true);
      setError(null);
      setCardIndex(0);
      setPackState('closed');
      
      if (forgedDrivePacks.length > 0) {
        setCurrentPack(forgedDrivePacks[0]);
      } else {
        setCurrentPack(null);
      }
      
      setLoading(false);
      return;
    }

    // Check if we already have a usable pool in state cache
    if (cachedPoolsRef.current[tag]) {
      const existingPool = cachedPoolsRef.current[tag];
      const { pack, remaining } = buildPackFromPool(existingPool, addLog);
      
      if (pack && pack.cards.length >= 10) {
        addLog(`CACHE: UI Match found for ${tag}`);
        setCurrentPack(pack);
        setPool(remaining);
        setLoading(false);
        setPackState('closed');
        setCardIndex(0);
        return;
      }
    }

    setLoading(true);
    setError(null);
    setCardIndex(0);
    setPackState('closed');

    try {
      setLoadingStep(`LOADING ${tag === 'all' ? 'DIGITAL' : tag.toUpperCase()} BOOSTER PACK...`);
      let memePool = await fetchCombinedMemePool(150, tag, addLog);
      addLog(`POOL READY tag=${tag} size=${memePool.length}`);

      const freshBuckets = bucketByRarity(memePool);
      const { pack, remaining } = buildPackFromPool(freshBuckets, addLog);
      
      if (!pack || pack.cards.length < 10) {
        addLog(`ERROR: Pack build failed for ${tag}`);
        if (!isFallback && tag !== 'all') {
          addLog(`ACTION: Shifting to ALL sector...`);
          init('all', true);
        } else {
          setError("Archive capacity critically low.");
        }
      } else {
        addLog(`SUCCESS: Pack generated for ${tag}`);
        setCurrentPack(pack);
        setPool(remaining);
        cachedPoolsRef.current[tag] = remaining;
      }
    } catch (err: any) {
      addLog(`CRITICAL: ${err.message}`);
      setError(err.message || "Archive signal lost.");
    } finally {
      setLoading(false);
    }
  }, [addLog, forgedDrivePacks]);

  useEffect(() => {
    init(activeTag);
  }, [activeTag, init]);

  const handleOpenPack = async () => {
    const available = packInventory[activeTag] || 0;
    if (available <= 0) {
      playSynthSound('purchaseFailed');
      setView('store');
      addLog(`WARN: Attempted to open empty pack. Directed to Store.`);
      return;
    }

    setPackState('opening');
    addLog(`OPENING PACK: Starting physical rip simulation for tag: ${activeTag}...`);
    playSynthSound('packRip');
    
    // Support customized opening music selection
    const customOpeningMusic = localStorage.getItem('vibedeck_opening_music') || 'default';
    if (customOpeningMusic === 'naruto') {
      playSynthSound('specialNaruto');
    } else if (customOpeningMusic === 'cyberpunk') {
      playSynthSound('specialCyberpunk');
    } else if (customOpeningMusic === 'none') {
      // Silence background opening music
    } else {
      // Default: thematic music according to active pack tag
      if (activeTag === 'naruto') {
        playSynthSound('specialNaruto');
      } else if (activeTag === 'cyberpunk') {
        playSynthSound('specialCyberpunk');
      }
    }

    // Play card shuffle sound when cards start rising out of the pack
    setTimeout(() => {
      playSynthSound('cardShuffle');
    }, 400);

    // Decrement the category inventory immediately upon ripping the foil pack wrapper
    setPackInventory(prev => ({
      ...prev,
      [activeTag]: Math.max(0, (prev[activeTag] || 0) - 1)
    }));

    // Fetch pool dynamically if we are low/out of cards
    let packToReveal = currentPack;
    let needsFetch = !packToReveal || packToReveal.cards.length < 10;
    const isPoolDepleted = !pool || Object.values(pool).flat().length < 15;

    const fetchPromise = (needsFetch || isPoolDepleted) ? (async () => {
      try {
        addLog(`DYNAMICS: Buffering extra high-quality images for ${activeTag}...`);
        let memePool = await fetchCombinedMemePool(150, activeTag, addLog);
        const freshBuckets = bucketByRarity(memePool);
        const { pack: newPack, remaining } = buildPackFromPool(freshBuckets, addLog);
        if (newPack && newPack.cards.length >= 10) {
          if (needsFetch) {
            packToReveal = newPack;
            setCurrentPack(newPack);
          }
          setPool(remaining);
          cachedPoolsRef.current[activeTag] = remaining;
          addLog(`SUCCESS: Dynamic preloading complete.`);
        }
      } catch (err: any) {
        addLog(`DYNAMICS WARNING: Fallback load failed: ${err.message}`);
      }
    })() : Promise.resolve();

    // Play card shuffle sound exactly when the delay is complete
    const animationDelay = new Promise(resolve => setTimeout(resolve, 450));

    await Promise.all([animationDelay, fetchPromise]);

    // Images failed to load: give the pack back instead of consuming it
    if (!packToReveal || packToReveal.cards.length < 10) {
      setPackInventory(prev => ({ ...prev, [activeTag]: (prev[activeTag] || 0) + 1 }));
      setPackState('closed');
      setError('Could not load images, so your pack was returned. Try again in a moment.');
      return;
    }
    handleAddPassXp(300);

    // Play card slide sound effect when revealing first card
    playSynthSound('cardSlide');

    setPackState('revealing');
    if (packToReveal && packToReveal.cards.length > 0) {
      addToCollection(packToReveal.cards[0]);
    }
  };

  const handleOpenTestPack = async () => {
    setPackState('opening');
    addLog(`OPENING TEST PACK: Simulating...`);
    playSynthSound('packRip');

    setTimeout(() => {
      playSynthSound('cardShuffle');
    }, 200);

    const rarities: Rarity[] = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];
    const createTestCards = (tags: MemeTag[], prefix: string): ImageCard[] => {
      return [...rarities, ...rarities].map((rarity, i) => ({
        id: `test-${prefix}-${i}-${Date.now()}`,
        title: `Test ${prefix} ${rarity}`,
        creator: 'VibeDeck',
        views: 0,
        rarity,
        imageUrl: `https://picsum.photos/seed/test-${prefix}-${i}/1080/1920`,
        sourceUrl: 'https://picsum.photos',
        mediaType: 'image' as const,
        source: 'mock' as const,
        tags,
      }));
    };

    const regular = createTestCards([], 'regular');
    const cyber = createTestCards(['cyberpunk'], 'cyberpunk');
    const naruto = createTestCards(['naruto'], 'naruto');

    const testPack: Pack = {
      id: `test-pack-${Date.now()}`,
      cards: [...regular, ...cyber, ...naruto].map((c, i) => ({ ...c, displayIndex: i }))
    };

    setCurrentPack(testPack);

    await new Promise(resolve => setTimeout(resolve, 450));

    playSynthSound('cardSlide');
    setPackState('revealing');
    if (testPack.cards.length > 0) {
      addToCollection(testPack.cards[0]);
    }
  };

  const handleRevealNext = useCallback(() => {
    if (currentPack) {
      if (cardIndex < currentPack.cards.length - 1) {
        setCardIndex(prev => {
          const nextIndex = prev + 1;
          addToCollection(currentPack.cards[nextIndex]);
          playSynthSound('cardSlide'); // Card sliding up!
          return nextIndex;
        });
      } else {
        setPackState('finished');
      }
    }
  }, [currentPack, cardIndex, addToCollection]);

  const resetForNewPack = async () => {
    if (activeTag === 'drive') {
      const nextPacks = forgedDrivePacks.slice(1);
      setForgedDrivePacks(nextPacks);
      if (nextPacks.length > 0) {
        setCurrentPack(nextPacks[0]);
      } else {
        setCurrentPack(null);
      }
      setCardIndex(0);
      setPackState('closed');
      return;
    }

    if (!pool) return;
    addLog(`RESET: Checking local pool...`);
    
    const { pack, remaining } = buildPackFromPool(pool, addLog);
    
    // If pack built successfully from local pool, just use it
    if (pack && pack.cards.length >= 10) {
      setCurrentPack(pack);
      setPool(remaining);
      cachedPoolsRef.current[activeTag] = remaining;
      setCardIndex(0);
      setPackState('closed');
      return;
    }

    // Local pool exhausted. Check if global cache is stale
    addLog(`INFO: Local pool exhausted for ${activeTag}. Checking staleness...`);
    
    if (!isCacheValid(activeTag)) {
      addLog(`STALE: Clearing cache and refetching ${activeTag}...`);
      clearTagCache(activeTag);
      await init(activeTag);
    } else {
      // Cache is still "young" but we ran out of cards? Re-init with what's in cache
      addLog(`CACHE: Re-seeding from existing cache...`);
      await init(activeTag);
    }
  };

  const handleBuyPack = useCallback((category: string, costAmount: number, costType: 'vc' | 'gems', countBought: number) => {
    if (costType === 'vc') {
      if (vibeCredits < costAmount) {
        playSynthSound('purchaseFailed');
        addLog(`SHOP FAILED: Insufficient Cache for pack.`);
        return;
      }
      setVibeCredits(prev => prev - costAmount);
    } else {
      if (aetherGems < costAmount) {
        playSynthSound('purchaseFailed');
        addLog(`SHOP FAILED: Insufficient Fragments for pack.`);
        return;
      }
      setAetherGems(prev => prev - costAmount);
    }

    setPackInventory(prev => ({
      ...prev,
      [category]: (prev[category] || 0) + countBought
    }));

    playSynthSound('purchase');
    addLog(`SHOP: Sandbox bought 1x ${category.toUpperCase()} pack!`);
  }, [vibeCredits, aetherGems, addLog]);

  const handleBuyGems = useCallback((gemsCount: number) => {
    setAetherGems(prev => prev + gemsCount);
    playSynthSound('purchase');
    addLog(`SHOP: Sandbox Fragment checkout complete. Added ${gemsCount} Fragments.`);
  }, [addLog]);

  const handleClaimFreeSandbox = useCallback(() => {
    setVibeCredits(prev => prev + 30000);
    setAetherGems(prev => prev + 50);
    playSynthSound('purchase');
    addLog(`SHOP: Sandbox Faucet claim success. Added +30,000 Cache & +50 Fragments!`);
  }, [addLog]);

  const handleSellCard = useCallback((cardId: string, sellAmount: number) => {
    setCollection(prev => {
      const idx = prev.findIndex(c => c.id === cardId);
      if (idx === -1) return prev;
      const updated = [...prev];
      updated.splice(idx, 1);
      try {
        localStorage.setItem('vibedeck_collection', JSON.stringify(updated));
        localStorage.setItem('underground_echoes_collection', JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to persist collection changes:", err);
      }
      return updated;
    });
    setVibeCredits(prev => prev + sellAmount);
    addLog(`SELL: Sold 1 copy of card. Gained +${sellAmount.toLocaleString()} Cache!`);
  }, [addLog]);

  const handleRenameCard = useCallback((cardId: string, newName: string) => {
    setCollection(prev => {
      const updated = prev.map(c => {
        if (c.id === cardId) {
          return { ...c, customName: newName };
        }
        return c;
      });
      try {
        localStorage.setItem('vibedeck_collection', JSON.stringify(updated));
        localStorage.setItem('underground_echoes_collection', JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to persist renamed card:", err);
      }
      return updated;
    });
    addLog(`RENAME: Card artifact is now registered as "${newName}"!`);
  }, [addLog]);

  const handleSellAllRepeats = useCallback((repeatsToSell: { baseId: string; sellValuePerCard: number }[]) => {
    if (repeatsToSell.length === 0) return;
    
    let totalGained = 0;
    setCollection(prev => {
      const baseIdCounts: Record<string, number> = {};
      const updated: ImageCard[] = [];
      
      prev.forEach(card => {
        const bId = getBaseCardId(card.id);
        if (!baseIdCounts[bId]) {
          baseIdCounts[bId] = 0;
        }
        baseIdCounts[bId]++;
        
        const isRepeatedCandidate = repeatsToSell.some(r => r.baseId === bId);
        if (isRepeatedCandidate && baseIdCounts[bId] > 1) {
          const match = repeatsToSell.find(r => r.baseId === bId);
          totalGained += match ? match.sellValuePerCard : 150;
        } else {
          updated.push(card);
        }
      });
      
      try {
        localStorage.setItem('vibedeck_collection', JSON.stringify(updated));
        localStorage.setItem('underground_echoes_collection', JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to persist collection changes:", err);
      }
      return updated;
    });
    
    setVibeCredits(prev => prev + totalGained);
    addLog(`BULK SELL: Recycled all duplicate cards. Gained +${totalGained.toLocaleString()} Cache!`);
    // Award 50 XP per duplicate recycled
    const dupCount = repeatsToSell.length;
    if (dupCount > 0) {
      handleAddPassXp(dupCount * 50);
    }
  }, [addLog]);

  const handleClaimPassReward = useCallback((level: number, type: 'cache' | 'gems' | 'pack', amount: number, packCategory?: string) => {
    setClaimedVibePassRewards(prev => {
      if (prev.includes(level)) return prev;
      return [...prev, level];
    });

    if (type === 'cache') {
      setVibeCredits(prev => prev + amount);
      addLog(`VIBE PASS: Claimed Level ${level} reward +${amount.toLocaleString()} Cache!`);
    } else if (type === 'gems') {
      setAetherGems(prev => prev + amount);
      addLog(`VIBE PASS: Claimed Level ${level} reward +${amount} Fragments!`);
    } else if (type === 'pack' && packCategory) {
      setPackInventory(prev => ({
        ...prev,
        [packCategory]: (prev[packCategory] || 0) + amount
      }));
      addLog(`VIBE PASS: Claimed Level ${level} reward x${amount} ${packCategory.toUpperCase()} PACKS!`);
    }
  }, [addLog]);

  const handleAddPassXp = useCallback((amount: number) => {
    setVibePassXp(prev => {
      const nextXp = prev + amount;
      const oldLevel = getLevelAndProgress(prev).level;
      const newLevel = getLevelAndProgress(nextXp).level;
      if (newLevel > oldLevel) {
        setTimeout(() => {
          addLog(`🎉 LEVEL UP! You reached Vibe Pass Level ${newLevel}!`);
          playSynthSound('levelUp');
        }, 100);
      }
      return nextXp;
    });
  }, [addLog]);

  const handleForgeDrivePack = useCallback((cards: ImageCard[]) => {
    const newPack: Pack = {
      id: `drive-pack-${Date.now()}`,
      cards: cards
    };
    setForgedDrivePacks(prev => [...prev, newPack]);
    setPackInventory(prev => ({
      ...prev,
      drive: (prev.drive || 0) + 1
    }));
    handleAddPassXp(500);
    addLog(`COLLAB: Forged 1x custom Google Drive pack! Open in standard extractor.`);
    setView('extract');
    setActiveTag('drive');
  }, [handleAddPassXp, addLog]);

  if (loading) return <LoadingScreen message={loadingStep} />;

  if (!user) return <AuthScreen onLoginSuccess={handleLoginSuccess} />;

  const vibePassLevel = getLevelAndProgress(vibePassXp).level;

  return (
    <div className="h-screen h-[100dvh] bg-[#050508] text-white flex flex-col font-sans selection:bg-emerald-500/30 overflow-hidden relative">
      
      {/* Dynamic Slide-out Drawer Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-[400] flex justify-end">
            {/* Backdrop visual glassmorphism overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
              style={{ contentVisibility: 'auto' }}
            />
            
            {/* Slide up content drawer deck */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 240 }}
              className="w-80 max-w-full h-full bg-[#050508]/98 backdrop-blur-md border-l border-zinc-900 shadow-[0_0_50px_black] relative z-50 flex flex-col justify-between p-6 overflow-hidden"
            >
              {/* Corner accent decorative neon glow item */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#D2F53E]/5 rounded-full blur-[64px] pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[#00F9C4]/5 rounded-full blur-[64px] pointer-events-none" />

              <div className="space-y-6 relative z-10 flex-1 flex flex-col justify-start">
                {/* Header branding close lockup */}
                <div className="flex justify-between items-center pb-2 border-b border-zinc-900/50">
                  <div className="text-left">
                    <span className="text-[9px] font-mono font-black text-[#D2F53E] tracking-[0.25em] block uppercase">VIBEDECK PROFILE</span>
                    <span className="text-[7px] font-mono font-bold text-zinc-500 uppercase tracking-widest block mt-0.5">PILOT CONTROL HUB</span>
                  </div>
                  <button 
                    onClick={() => setIsMenuOpen(false)}
                    className="w-8 h-8 rounded-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 flex items-center justify-center text-lg font-black text-zinc-400 hover:text-white active:scale-95 transition-all duration-200"
                  >
                    ×
                  </button>
                </div>

                {/* User Profile Container */}
                <div className="bg-zinc-950 border border-zinc-900/80 rounded-2xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <span className="text-[7px] font-mono text-zinc-500 uppercase tracking-[0.2em] block leading-none">SECURE PILOT</span>
                      <span className="text-white font-black text-sm uppercase tracking-wider block mt-1.5 leading-none max-w-[130px] truncate">{user?.username}</span>
                      {user?.isGuest && (
                        <span className="text-teal-400 font-mono text-[7px] block uppercase tracking-widest mt-1 leading-none">Guest Mode</span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        localStorage.removeItem('vibedeck_user');
                        setUser(null);
                        setIsMenuOpen(false);
                      }}
                      className="py-1.5 px-3 rounded-lg bg-zinc-900 hover:bg-red-950/20 border border-zinc-850 hover:border-red-500/30 text-[8px] font-mono font-black text-zinc-400 hover:text-red-400 uppercase tracking-widest active:scale-95 transition-all cursor-pointer"
                    >
                      Log Out
                    </button>
                  </div>
                </div>

                {/* Real-time interactive wallet status indicator */}
                <div className="space-y-2 bg-zinc-950 p-4 border border-zinc-900 rounded-2xl relative overflow-hidden group">
                  <div className="flex items-center justify-between text-xs font-mono font-black border-b border-zinc-900/40 pb-2 flex-wrap gap-1">
                    <span className="text-amber-400 font-bold flex items-center gap-1.5 uppercase tracking-wide">
                      <CacheIcon className="w-3.5 h-3.5 text-amber-500" />
                      Cache
                    </span>
                    <span className="text-amber-400 font-bold tracking-wider">{vibeCredits.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono font-black pt-1 flex-wrap gap-1">
                    <span className="text-cyan-400 font-bold flex items-center gap-1.5 uppercase tracking-wide">
                      <FragmentIcon className="w-3.5 h-3.5 text-cyan-400" />
                      Fragments
                    </span>
                    <span className="text-cyan-400 font-bold tracking-wider">{aetherGems.toLocaleString()}</span>
                  </div>
                </div>

                {/* Custom stats block for Profile Drawer */}
                <div className="bg-zinc-950 border border-zinc-900/60 rounded-2xl p-4 space-y-3.5">
                  <h4 className="text-[8px] font-mono font-bold uppercase tracking-wider text-zinc-500">Pilot Statistics</h4>
                  
                  <div className="flex justify-between items-center text-xs font-mono border-b border-zinc-900/40 pb-2">
                    <span className="text-zinc-400">Total Collection:</span>
                    <span className="text-[#00F9C4] font-black">{collection.length} Card{collection.length !== 1 ? 's' : ''}</span>
                  </div>

                  <div className="flex justify-between items-center text-xs font-mono border-b border-zinc-900/40 pb-2">
                    <span className="text-zinc-400">Vibe Pass Level:</span>
                    <span className="text-purple-400 font-black">Level {vibePassLevel}</span>
                  </div>

                  <div className="flex justify-between items-center text-xs font-mono pb-0.5">
                    <span className="text-zinc-400">Packs Remaining:</span>
                    <span className="text-[#D2F53E] font-black">{packCount} Owned</span>
                  </div>
                </div>

                {/* Account maintenance settings */}
                <div className="space-y-2.5 pt-2 flex-1 overflow-y-auto no-scrollbar">
                  <button
                    id="nav-reset-account"
                    onClick={() => { handleResetAccount(); setIsMenuOpen(false); }}
                    className="w-full py-4 px-4 rounded-xl font-black text-[9px] uppercase tracking-[0.25em] text-left flex items-center gap-3 border border-red-500/10 bg-red-950/10 hover:bg-red-900/20 text-red-400 hover:text-red-300 transition-all active:scale-95 duration-200 cursor-pointer"
                  >
                    Reset Account
                  </button>
                </div>
              </div>

              {/* Drawer bottom label indicators */}
              <div className="border-t border-zinc-900/40 pt-4 text-center select-none font-mono text-[6.5px] text-zinc-650 tracking-[0.15em] uppercase">
                © VIBEDECK 2026
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <header className="px-4 py-3 sm:px-6 sm:py-4 z-[100] bg-zinc-950/40 backdrop-blur-md border-b border-zinc-900/40 flex-shrink-0">
        <div className="max-w-md mx-auto">
          {/* Top Row: Logo & Currency Pills */}
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2 group cursor-default">
              <div className="text-left">
                <h1 className="text-base sm:text-lg font-black tracking-tighter uppercase leading-none text-white">
                  VIBE<span className="transition-colors duration-500" style={{ color: tagThemeColors[activeTag]?.pulse || '#00F9C4' }}>DECK</span>
                </h1>
                <span className="text-[6px] sm:text-[7px] font-mono font-black text-zinc-500 uppercase tracking-[0.35em] block mt-0.5 leading-none">COLLECT THE INTERNET</span>
              </div>
            </div>
            
            {/* Unified Currency and User indicators */}
            <div className="flex items-center gap-2">
              {/* Cache Counter Pill */}
              <div className="flex items-center gap-1 bg-zinc-950/80 border border-zinc-900 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full text-[8.5px] sm:text-[9px] font-bold font-mono text-amber-400 shadow-[0_2px_10px_rgba(245,158,11,0.05)]">
                <span className="text-[9.5px] sm:text-[10px]">🪙</span>
                <span>{vibeCredits.toLocaleString()}</span>
              </div>

              {/* Gems/Fragments Counter Pill */}
              <div className="flex items-center gap-1 bg-zinc-950/80 border border-zinc-900/80 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full text-[8.5px] sm:text-[9px] font-bold font-mono text-cyan-400 shadow-[0_2px_10px_rgba(6,182,212,0.05)]">
                <span className="text-[9.5px] sm:text-[10px]">💎</span>
                <span>{aetherGems.toLocaleString()}</span>
              </div>

              {/* Simple User Status Dot Indicator */}
              {user?.isGuest ? (
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse ml-1" title="Guest Mode Active" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-1" title="Secure Link Established" />
              )}
            </div>
          </div>

          {/* Bottom Row: Tags Horizontal Carousel (Only on Extract View) */}
          {view === 'extract' && (
            <div className="relative -mx-4 sm:-mx-6 overflow-hidden select-none mt-2">
              {/* Fade Overlays for smooth scrolling edges */}
              <div className="absolute top-0 bottom-0 left-0 w-6 bg-gradient-to-r from-[#050508] to-transparent z-10 pointer-events-none" />
              <div className="absolute top-0 bottom-0 right-0 w-6 bg-gradient-to-l from-[#050508] to-transparent z-10 pointer-events-none" />

              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar px-4 sm:px-6 flex-shrink-0 scroll-smooth">
                {TAGS.map(t => {
                  const isSelected = activeTag === t;
                  const tTheme = tagThemeColors[t];
                  const count = packInventory[t] || 0;
                  return (
                    <button
                      key={t}
                      onClick={() => setActiveTag(t)}
                      className={`flex-shrink-0 px-4 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-[0.25em] transition-all border outline-none duration-300 relative flex items-center gap-1.5 overflow-hidden
                        ${isSelected 
                          ? `${tTheme.color} scale-103 border-transparent` 
                          : 'bg-zinc-900/60 text-zinc-500 border-zinc-800/50 hover:text-zinc-300 hover:bg-zinc-800 hover:border-zinc-700'}
                      `}
                    >
                      {(t === 'naruto' || t === 'cyberpunk') && (
                        <span 
                          className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full"
                          style={{ animation: 'sweep 2.5s infinite ease-in-out' }}
                        />
                      )}
                      <span className="relative z-10">{t === 'all' ? 'chaos' : t}</span>
                      {count > 0 && (
                        <span className={`px-1.5 py-0.5 rounded-lg text-[8px] font-mono leading-none relative z-10
                          ${isSelected ? 'bg-black text-white' : 'bg-zinc-800 text-zinc-400 border border-zinc-700/40'}
                        `}>
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow min-h-0 relative flex items-center justify-center overflow-hidden px-4 pb-2">
        {/* Immersive Naruto themed background overlay */}
        {view === 'extract' && activeTag === 'naruto' && (
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden bg-[#050000]">
            <div 
              className="absolute inset-0 bg-cover bg-center opacity-70"
              style={{ backgroundImage: "url('/specialbackground/narutobackground.png')" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050000] via-transparent to-[#050000]" />
            {/* Swirling Chakra Energy Rings */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-orange-500/20 border-dashed animate-[spin_30s_linear_infinite]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border-[3px] border-red-500/10 animate-[spin_15s_linear_infinite_reverse]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-orange-600/20 rounded-full blur-[60px]" />
            
            {/* Dramatic fiery bottom upwash */}
            <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-red-600/20 via-orange-600/5 to-transparent blur-2xl" />
            
            {/* Falling glowing embers */}
            <div className="absolute inset-0">
              {[...Array(12)].map((_, i) => (
                <div 
                  key={i} 
                  className="absolute w-5 h-2.5 bg-gradient-to-r from-orange-400 to-red-500 rounded-full opacity-60 blur-[1px] animate-pulse"
                  style={{
                    top: `${10 + i * 8}%`,
                    left: `${5 + Math.sin(i) * 35 + (i * 7.5)}%`,
                    transform: `rotate(${i * 65}deg) scale(${0.8 + (i % 4) * 0.3})`,
                  }}
                />
              ))}
            </div>
            
            {/* Concentrated red energy mesh */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.06)_1px,transparent_1.5px)] bg-[size:24px_24px]" />
          </div>
        )}

        {/* Immersive Cyberpunk themed background overlay */}
        {view === 'extract' && activeTag === 'cyberpunk' && (
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden bg-[#000411]">
            <div 
              className="absolute inset-0 bg-cover bg-center opacity-70"
              style={{ backgroundImage: "url('/specialbackground/cyberpunkbackground.png')" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#000411] via-transparent to-[#000411]" />
            {/* High-contrast neon perspective grid */}
            <div 
              className="absolute inset-x-0 bottom-0 h-[40%] bg-[linear-gradient(rgba(240,237,58,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.1)_1px,transparent_1px)] bg-[size:30px_30px]" 
              style={{ transform: 'perspective(200px) rotateX(65deg)', transformOrigin: 'bottom center' }} 
            />
            {/* Saturated Cyber Gas flares */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-fuchsia-600/15 rounded-full blur-[120px]" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-cyan-500/15 rounded-full blur-[130px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-yellow-400/10 rounded-full blur-[70px]" />

            {/* Glowing tech circuitry lines */}
            <div className="absolute inset-y-0 left-12 w-[2px] bg-gradient-to-b from-transparent via-[#f0ed3a]/40 to-transparent" />
            <div className="absolute inset-y-0 right-12 w-[2px] bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent" />

            {/* Terminal overlays */}
            <div className="absolute top-12 left-8 font-mono text-[8px] text-[#f0ed3a]/40 tracking-widest font-black uppercase">SYSTEM_OVR // NIGHT_CITY</div>
            <div className="absolute bottom-16 right-8 font-mono text-[8px] text-cyan-400/40 tracking-widest font-black uppercase">NEURAL_DECK_ENGAGED</div>
          </div>
        )}

        {view === 'collection' ? (
          <CollectionView collection={collection} onBackToExtract={() => setView('extract')} onSellCard={handleSellCard} onRenameCard={handleRenameCard} activeColor={activeColor} />
        ) : view === 'store' ? (
          <StoreView 
            onBackToExtract={() => setView('extract')} 
            packInventory={packInventory}
            vibeCredits={vibeCredits}
            aetherGems={aetherGems}
            collection={collection}
            onSellCard={handleSellCard}
            onSellAllRepeats={handleSellAllRepeats}
            onBuyPack={handleBuyPack}
            onBuyGems={handleBuyGems}
            onClaimFreeSandbox={handleClaimFreeSandbox}
            onResetAccount={handleResetAccount}
            activeColor={activeColor}
          />
        ) : view === 'pass' ? (
          <VibePassView
            onBackToExtract={() => setView('extract')}
            vibePassXp={vibePassXp}
            claimedVibePassRewards={claimedVibePassRewards}
            onClaimReward={handleClaimPassReward}
            onAddXp={handleAddPassXp}
            vibeCredits={vibeCredits}
            aetherGems={aetherGems}
            activeColor={activeColor}
          />
        ) : view === 'profile' ? (
          <ProfileView
            onBackToExtract={() => setView('extract')}
            user={user}
            collection={collection}
            vibeCredits={vibeCredits}
            aetherGems={aetherGems}
            setVibeCredits={setVibeCredits}
            setAetherGems={setAetherGems}
            setCollection={setCollection}
            vibePassXp={vibePassXp}
            onAddXp={handleAddPassXp}
            activeColor={activeColor}
          />
        ) : error ? (
          <div className="text-center p-10 bg-[#0a0a0f] rounded-[2.5rem] border border-zinc-800 shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-500">
             <h3 className="text-white font-black text-lg mb-2 uppercase tracking-tight">System Halted</h3>
             <p className="text-zinc-500 mb-8 text-sm leading-relaxed">{error}</p>
             <button onClick={() => init(activeTag)} className="w-full bg-white text-black py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.3em] active:scale-95 transition-transform">Retry Link</button>
          </div>
        ) : (
          <div className="w-full max-w-[490px] h-full max-h-[690px] xs:max-h-[770px] sm:max-h-[850px] md:max-h-[920px] relative flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {activeTag === 'drive' && (packInventory.drive || 0) <= 0 ? (
                <motion.div 
                  key="empty-drive"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="text-center p-8 bg-[#0a0a0f] rounded-[2rem] border border-zinc-900 shadow-2xl max-w-sm w-full flex flex-col items-center"
                >
                  <div className="w-12 h-12 rounded-[1.2rem] bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-5">
                    <span className="text-teal-400 font-extrabold text-lg">💡</span>
                  </div>
                  <h3 className="text-teal-400 font-black text-xs mb-1.5 uppercase tracking-[0.2em]">Chamber Empty</h3>
                  <p className="text-zinc-550 mb-6 text-[11px] leading-relaxed max-w-[265px]">
                    You don't have any forged Collab Packs inside your inventory. Head to the Collab Labs station to construct customized folders!
                  </p>
                  <button
                    id="btn-goto-collab"
                    onClick={() => setView('drive')}
                    className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 text-white py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.3em] active:scale-95 transition-all hover:brightness-110"
                  >
                    Enter Labs
                  </button>
                </motion.div>
              ) : packState === 'closed' && packCount <= 0 ? (
                <motion.div 
                  key="empty-packs"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="text-center p-8 bg-[#0a0a0f] rounded-[2rem] border border-zinc-800 shadow-2xl max-w-sm w-full flex flex-col items-center"
                >
                  <div className="w-12 h-12 rounded-[1.2rem] bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-5">
                    <span className="text-amber-500 font-extrabold text-lg">!</span>
                  </div>
                  <h3 className="text-[#facc15] font-black text-xs mb-1.5 uppercase tracking-[0.2em]">Packs Exhausted</h3>
                  <p className="text-zinc-550 mb-6 text-[11px] leading-relaxed max-w-[260px]">
                    All active category packs have been opened. Get more packs at the Shop to continue your pulls!
                  </p>
                  <button
                    onClick={() => setView('store')}
                    className="w-full bg-white text-black py-3 rounded-lg font-black text-[10px] uppercase tracking-[0.3em] active:scale-95 hover:bg-emerald-400 hover:shadow-[0_10px_20px_rgba(16,185,129,0.2)] transition-all"
                  >
                    Pack Shop
                  </button>
                </motion.div>
              ) : packState === 'closed' || packState === 'opening' ? (
                <motion.div 
                  key="pack-closed-opening"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col items-center w-full"
                >
                  {/* HIGH-FIDELITY BOOSTER CARD PACK VIEW */}
                  <PackView onOpen={handleOpenPack} isOpening={packState === 'opening'} category={activeTag} availableCount={packInventory[activeTag] || 0} />
                  
                  {/* DETAIL BOX & BIG OPEN CTA BUTTONS */}
                  {packState === 'closed' && (
                    <div className="w-full max-w-[280px] xs:w-[310px] sm:w-[350px] md:w-[400px] px-2 mt-4 flex flex-col gap-3.5">
                      {/* Tap Instructions */}
                      <div className="text-center py-2 select-none w-full flex flex-col items-center">
                        {(packInventory[activeTag] || 0) > 0 ? (
                          <p className="text-[10px] font-mono font-black tracking-[0.3em] uppercase animate-pulse" style={{ color: activeColor }}>
                            ▲ TAP PACKET TO RIP OPEN ▲
                          </p>
                        ) : (
                          <div className="space-y-3 flex flex-col items-center w-full">
                            <p className="text-[9px] font-mono font-bold tracking-[0.2em] text-zinc-500 uppercase">
                              NO PACKS AVAILABLE FOR THIS SET
                            </p>
                            <button
                              onClick={() => setView('store')}
                              className="px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-[9px] font-mono font-black text-zinc-400 hover:text-white hover:border-zinc-700 transition-all uppercase tracking-[0.2em] cursor-pointer"
                            >
                              Go to Shop
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : packState === 'revealing' && currentPack ? (
                <motion.div 
                  key="pack-revealing"
                  initial={{ opacity: 0, scale: 1.04, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 25 }}
                  className="relative w-full h-full flex flex-col items-center justify-center" 
                  style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
                >
                  <div className="absolute -top-12 z-[100] bg-zinc-900/40 backdrop-blur-xl px-4 py-1.5 rounded-full border border-white/5 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-700">
                    <p className="text-[9px] font-black font-mono text-zinc-500 tracking-[0.2em] flex items-center gap-1.5 uppercase">
                      CARD <span className="text-white text-xs">{cardIndex + 1}</span> <span className="opacity-10">/</span> <span className="text-zinc-650">{currentPack.cards.length}</span>
                    </p>
                  </div>
   
                  <div className="relative w-[280px] xs:w-[315px] sm:w-[350px] md:w-[385px] h-[490px] xs:h-[550px] sm:h-[610px] md:h-[675px] flex items-center justify-center" style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}>
                    <AnimatePresence>
                      {currentPack.cards
                        .slice()
                        .sort((a, b) => (a.displayIndex ?? 0) - (b.displayIndex ?? 0))
                        .slice(cardIndex, cardIndex + 4)
                        .map((card) => {
                          const sortedCards = currentPack.cards
                            .slice()
                            .sort((a, b) => (a.displayIndex ?? 0) - (b.displayIndex ?? 0));
                          const distance = sortedCards.findIndex(c => c.id === card.id) - cardIndex;
                          const isActualTop = distance === 0;
                          return (
                            <CardView
                              key={card.id}
                              card={card}
                              onReveal={handleRevealNext}
                              isTop={isActualTop}
                              stackIndex={distance}
                              isRevealStage={true}
                            />
                          );
                        })}
                    </AnimatePresence>
                  </div>

                  <div className="absolute -bottom-16 sm:-bottom-18 z-[100] flex flex-col items-center gap-1.5 select-none pointer-events-auto">
                    <button
                      onClick={handleRevealNext}
                      className="px-6 py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-850 active:scale-95 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.25em] border border-white/10 hover:border-white/20 text-white shadow-xl flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <span>Reveal Next</span>
                      <span className="opacity-50 text-xs">→</span>
                    </button>
                    <p className="text-[8px] sm:text-[9px] font-mono text-zinc-500 tracking-wider uppercase">
                      Swipe Card Up or Tap Button to Reveal
                    </p>
                  </div>
                </motion.div>
              ) : packState === 'finished' && (
                <motion.div 
                  key="pack-finished"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-center justify-center h-full text-center space-y-6 sm:space-y-10 w-full"
                >
                  <div className="space-y-3">
                    <div className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[8px] sm:text-[10px] font-black tracking-[0.5em] uppercase shadow-lg shadow-emerald-500/5">Pack Opened</div>
                    <h2 className="text-2xl sm:text-4xl font-black italic tracking-tighter text-white leading-none">PACK<br/>REVEALED</h2>
                  </div>
                  <button onClick={resetForNewPack} className="w-full bg-white text-black py-3 sm:py-4 rounded-[2rem] font-black uppercase text-[10px] sm:text-[12px] tracking-[0.4em] shadow-[0_20px_40px_rgba(255,255,255,0.1)] active:scale-95 transition-all hover:bg-emerald-50">Open Next Pack</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>
 
      {/* Persistent Bottom Navigation Hub matching the high-end mockup design */}
      <nav id="bottom-navigation-bar" className="h-16 sm:h-18 bg-zinc-950/98 backdrop-blur-md border-t border-zinc-900 px-4 sm:px-6 flex justify-around items-center select-none z-[300] flex-shrink-0 relative">
        {/* Collection Tab */}
        <button
          onClick={() => { setView('collection'); setIsMenuOpen(false); }}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-200 active:scale-95 cursor-pointer
            ${view === 'collection' ? '' : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={view === 'collection' ? { color: activeColor } : undefined}
        >
          <Grid className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-black uppercase tracking-wider">Collection</span>
        </button>

        {/* Packs Tab */}
        <button
          onClick={() => { setView('extract'); setIsMenuOpen(false); }}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-200 active:scale-95 cursor-pointer relative
            ${view === 'extract' ? '' : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={view === 'extract' ? { color: activeColor } : undefined}
        >
          <Layers className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-black uppercase tracking-wider">Packs</span>
          {packCount > 0 && (
            <span className="absolute top-1.5 right-[18%] sm:right-[22%] bg-amber-400 text-black text-[7.5px] sm:text-[8px] font-black px-1 rounded-full border border-black animate-pulse leading-none">
              {packCount}
            </span>
          )}
        </button>

        {/* Pass Tab */}
        <button
          onClick={() => { setView('pass'); setIsMenuOpen(false); }}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-200 active:scale-95 cursor-pointer
            ${view === 'pass' ? '' : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={view === 'pass' ? { color: activeColor } : undefined}
        >
          <Ticket className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-black uppercase tracking-wider">Pass</span>
        </button>

        {/* Shop Tab */}
        <button
          onClick={() => { setView('store'); setIsMenuOpen(false); }}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-200 active:scale-95 cursor-pointer
            ${view === 'store' ? '' : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={view === 'store' ? { color: activeColor } : undefined}
        >
          <ShoppingBag className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-black uppercase tracking-wider">Shop</span>
        </button>

        {/* Profile Tab */}
        <button
          onClick={() => { setView('profile'); setIsMenuOpen(false); }}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-200 active:scale-95 cursor-pointer
            ${view === 'profile' ? '' : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={view === 'profile' ? { color: activeColor } : undefined}
        >
          <User className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-black uppercase tracking-wider">Profile</span>
        </button>
      </nav>

      {/* PWA Custom Install Guide Modal */}
      <AnimatePresence>
        {showInstallGuide && (
          <div className="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div 
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              className="bg-zinc-950 border border-zinc-900 rounded-[2rem] p-6 max-w-sm w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setShowInstallGuide(false)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                ✕
              </button>
              
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xl text-emerald-400">📱</div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">Add VibeDeck to screen</h3>
                  <p className="text-[10px] font-mono text-zinc-500">Enable standalone full-screen collection mode</p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="bg-zinc-900/60 p-4 rounded-2xl border border-white/5">
                  <p className="font-extrabold text-zinc-300 uppercase text-[9px] tracking-wider mb-2">iOS Safari Instructions</p>
                  <ol className="list-decimal list-inside text-zinc-400 space-y-2 leading-relaxed">
                    <li>Tap the standard <span className="text-white font-bold">Share</span> button in Safari.</li>
                    <li>Scroll down and select <span className="text-white font-bold">Add to Home Screen</span>.</li>
                    <li>Launch from your Home Screen for responsive full-screen!</li>
                  </ol>
                </div>

                <div className="bg-zinc-900/60 p-4 rounded-2xl border border-white/5">
                  <p className="font-extrabold text-zinc-300 uppercase text-[9px] tracking-wider mb-2">Android & Google Chrome</p>
                  <ol className="list-decimal list-inside text-zinc-400 space-y-2 leading-relaxed">
                    <li>Tap the <span className="text-white font-bold">three dots</span> button next to the address bar.</li>
                    <li>Select <span className="text-white font-bold">Install App</span> or <span className="text-white font-bold">Add to Home Screen</span>.</li>
                  </ol>
                </div>
              </div>

              {deferredPrompt && (
                <button
                  onClick={triggerInstallFlow}
                  className="w-full mt-6 bg-emerald-500 text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-400 active:scale-95 transition-all shadow-[0_10px_20px_rgba(16,185,129,0.3)] animate-pulse"
                >
                  🚀 Install Native App
                </button>
              )}

              <button 
                onClick={() => setShowInstallGuide(false)}
                className={`w-full ${deferredPrompt ? 'mt-3' : 'mt-6'} bg-zinc-900 border border-white/5 text-zinc-300 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-zinc-850 hover:text-white transition-colors`}
              >
                Close instructions
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
  );
}

export default App;
