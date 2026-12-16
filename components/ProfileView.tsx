import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Trophy, 
  Award, 
  Activity, 
  ArrowLeftRight, 
  Clock, 
  Coins, 
  Layers, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Check, 
  TrendingUp, 
  ShieldCheck, 
  HelpCircle,
  Sparkles,
  Search,
  Gem,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { ImageCard, Rarity } from '../types';
import { getCardMetadata, getLevelAndProgress } from '../utils';

interface ProfileViewProps {
  onBackToExtract: () => void;
  user: { username: string; isGuest: boolean } | null;
  collection: ImageCard[];
  vibeCredits: number;
  aetherGems: number;
  setVibeCredits: React.Dispatch<React.SetStateAction<number>>;
  setAetherGems: React.Dispatch<React.SetStateAction<number>>;
  setCollection: React.Dispatch<React.SetStateAction<ImageCard[]>>;
  vibePassXp: number;
  onAddXp: (amount: number) => void;
  activeColor: string;
}

interface UserTrade {
  id: string;
  cards: ImageCard[];
  askingPrice: number;
  durationHours: number;
  timeLeftSeconds: number;
  createdAt: number;
}

interface MarketTrade {
  id: string;
  sellerName: string;
  cards: ImageCard[];
  askingPrice: number;
  durationHours: number;
  timeLeftSeconds: number;
}

// Predefined mock cards for other sellers
const MOCK_SELLER_CARDS: Record<string, ImageCard[]> = {
  NeonPilot: [
    {
      id: "market-card-1",
      title: "Giga Chad Neon",
      creator: "CyberArtist",
      views: 133700,
      rarity: "legendary",
      imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80",
      sourceUrl: "",
      mediaType: "image",
      source: "archive",
      tags: ["cyberpunk", "aesthetic"]
    }
  ],
  MemeLord99: [
    {
      id: "market-card-2",
      title: "Doge Space Warp",
      creator: "RetroMeme",
      views: 250000,
      rarity: "mythic",
      imageUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=400&q=80",
      sourceUrl: "",
      mediaType: "image",
      source: "archive",
      tags: ["funny", "scifi"]
    }
  ],
  ChakraMaster: [
    {
      id: "market-card-3",
      title: "Shinobi Frog Hermit",
      creator: "LeafVillager",
      views: 95000,
      rarity: "rare",
      imageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80",
      sourceUrl: "",
      mediaType: "image",
      source: "archive",
      tags: ["naruto", "anime"]
    },
    {
      id: "market-card-4",
      title: "Ninja Scroll Artifact",
      creator: "LeafVillager",
      views: 45000,
      rarity: "uncommon",
      imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
      sourceUrl: "",
      mediaType: "image",
      source: "archive",
      tags: ["naruto"]
    }
  ],
  GlitchRunner: [
    {
      id: "market-card-5",
      title: "Syntax Terror Hacker",
      creator: "CodeBreaker",
      views: 74200,
      rarity: "legendary",
      imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80",
      sourceUrl: "",
      mediaType: "image",
      source: "archive",
      tags: ["programming", "tech"]
    }
  ]
};

export const ProfileView: React.FC<ProfileViewProps> = ({
  onBackToExtract,
  user,
  collection,
  vibeCredits,
  aetherGems,
  setVibeCredits,
  setAetherGems,
  setCollection,
  vibePassXp,
  onAddXp,
  activeColor
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'stats' | 'achievements' | 'missions' | 'trade' | 'settings'>('stats');
  const [tradeSubSection, setTradeSubSection] = useState<'market' | 'my-listings' | 'create'>('market');

  // --- SETTINGS STATE ---
  const [tempUsername, setTempUsername] = useState(user?.username || '');
  const [selectedBadge, setSelectedBadge] = useState(() => {
    return localStorage.getItem('vibedeck_pilot_badge') || '🎖️ Rookie Pilot';
  });
  const [tiltEnabled, setTiltEnabled] = useState(() => {
    return localStorage.getItem('vibedeck_card_tilt') !== 'false';
  });
  const [holoShaderEnabled, setHoloShaderEnabled] = useState(() => {
    return localStorage.getItem('vibedeck_holo_shaders') !== 'false';
  });
  const [musicVolume, setMusicVolume] = useState(() => {
    return Math.round(parseFloat(localStorage.getItem('vibedeck_music_volume') || '0.5') * 100);
  });
  const [sfxVolume, setSfxVolume] = useState(() => {
    return Math.round(parseFloat(localStorage.getItem('vibedeck_sfx_volume') || '0.7') * 100);
  });
  const [musicOn, setMusicOn] = useState(() => {
    return localStorage.getItem('vibedeck_music_enabled') !== 'false';
  });
  const [sfxOn, setSfxOn] = useState(() => {
    return localStorage.getItem('vibedeck_sfx_enabled') !== 'false';
  });
  const [openingMusic, setOpeningMusic] = useState(() => {
    return localStorage.getItem('vibedeck_opening_music') || 'default';
  });
  const [selectedCardBackSetting, setSelectedCardBackSetting] = useState(() => {
    return localStorage.getItem('vibedeck_selected_card_back') || 'default';
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync tempUsername with prop in case it changes externally
  useEffect(() => {
    if (user?.username) {
      setTempUsername(user.username);
    }
  }, [user]);

  const handleSaveSettings = () => {
    try {
      // 1. Save Profile
      if (tempUsername.trim()) {
        const updatedUser = { username: tempUsername.trim(), isGuest: user?.isGuest ?? true };
        localStorage.setItem('vibedeck_user', JSON.stringify(updatedUser));
        window.dispatchEvent(new Event('vibedeck_user_updated'));
      }
      localStorage.setItem('vibedeck_pilot_badge', selectedBadge);

      // 2. Save Graphics
      localStorage.setItem('vibedeck_card_tilt', String(tiltEnabled));
      localStorage.setItem('vibedeck_holo_shaders', String(holoShaderEnabled));

      // 3. Save Audio
      localStorage.setItem('vibedeck_music_enabled', String(musicOn));
      localStorage.setItem('vibedeck_sfx_enabled', String(sfxOn));
      localStorage.setItem('vibedeck_music_volume', String(musicVolume / 100));
      localStorage.setItem('vibedeck_sfx_volume', String(sfxVolume / 100));
      localStorage.setItem('vibedeck_opening_music', openingMusic);

      // 4. Save Card Back
      localStorage.setItem('vibedeck_selected_card_back', selectedCardBackSetting);
      window.dispatchEvent(new Event('vibedeck_cardback_changed'));

      // Show success notification
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);

      // Play sfx confirmation
      import('../services/audioService').then(m => {
        m.playSynthSound('purchase');
      });
    } catch (err) {
      console.error(err);
    }
  };

  // --- STATS DATA ---
  const levelData = getLevelAndProgress(vibePassXp);
  const totalValuation = collection.reduce((acc, card) => {
    const meta = getCardMetadata(card);
    return acc + (meta.sellValue || 0);
  }, 0);

  const rarityCounts = collection.reduce((acc, card) => {
    acc[card.rarity] = (acc[card.rarity] || 0) + 1;
    return acc;
  }, {} as Record<Rarity, number>);

  // --- LOCAL STORAGE BACKED USER TRADES ---
  const [userTrades, setUserTrades] = useState<UserTrade[]>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_user_trades');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Keep countdown timers running
  useEffect(() => {
    const interval = setInterval(() => {
      setUserTrades(prevTrades => {
        let changed = false;
        const updated = prevTrades.map(trade => {
          if (trade.timeLeftSeconds > 0) {
            changed = true;
            return { ...trade, timeLeftSeconds: trade.timeLeftSeconds - 1 };
          }
          return trade;
        });
        if (changed) {
          localStorage.setItem('vibedeck_user_trades', JSON.stringify(updated));
          return updated;
        }
        return prevTrades;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // --- MARKET TRADES ---
  const [marketTrades, setMarketTrades] = useState<MarketTrade[]>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_market_trades');
      if (stored) return JSON.parse(stored);
    } catch {}
    
    // Initial Seed for Market Trades
    return [
      {
        id: "market-trade-1",
        sellerName: "NeonPilot",
        cards: MOCK_SELLER_CARDS.NeonPilot,
        askingPrice: 1500,
        durationHours: 12,
        timeLeftSeconds: 12 * 3600
      },
      {
        id: "market-trade-2",
        sellerName: "MemeLord99",
        cards: MOCK_SELLER_CARDS.MemeLord99,
        askingPrice: 2200,
        durationHours: 24,
        timeLeftSeconds: 24 * 3600
      },
      {
        id: "market-trade-3",
        sellerName: "ChakraMaster",
        cards: MOCK_SELLER_CARDS.ChakraMaster,
        askingPrice: 1200,
        durationHours: 8,
        timeLeftSeconds: 8 * 3600
      },
      {
        id: "market-trade-4",
        sellerName: "GlitchRunner",
        cards: MOCK_SELLER_CARDS.GlitchRunner,
        askingPrice: 3000,
        durationHours: 18,
        timeLeftSeconds: 18 * 3600
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('vibedeck_market_trades', JSON.stringify(marketTrades));
  }, [marketTrades]);

  // Market countdowns
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketTrades(prev => {
        return prev.map(t => {
          if (t.timeLeftSeconds > 0) {
            return { ...t, timeLeftSeconds: t.timeLeftSeconds - 1 };
          }
          // Reset to seed if expired to keep the demo fresh
          return { ...t, timeLeftSeconds: t.durationHours * 3600 };
        });
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // --- CREATE TRADE FORM STATE ---
  const [selectedCardsToSell, setSelectedCardsToSell] = useState<string[]>([]);
  const [customTradeValue, setCustomTradeValue] = useState<string>('');
  const [tradeDuration, setTradeDuration] = useState<number>(6); // Default 6 hours

  // Compute default value of selected cards
  const totalSelectedValue = selectedCardsToSell.reduce((acc, cardId) => {
    const card = collection.find(c => c.id === cardId);
    if (!card) return acc;
    const meta = getCardMetadata(card);
    return acc + (meta.sellValue || 0);
  }, 0);

  const handleToggleCardForSale = (cardId: string) => {
    setSelectedCardsToSell(prev => {
      if (prev.includes(cardId)) {
        return prev.filter(id => id !== cardId);
      } else {
        return [...prev, cardId];
      }
    });
  };

  const handlePublishTrade = () => {
    if (selectedCardsToSell.length === 0) return;
    const value = customTradeValue ? parseInt(customTradeValue, 10) : totalSelectedValue;
    if (isNaN(value) || value <= 0) return;

    // Create trade object
    const cardsToPublish = selectedCardsToSell
      .map(id => collection.find(c => c.id === id))
      .filter((c): c is ImageCard => !!c);

    const newTrade: UserTrade = {
      id: `user-trade-${Date.now()}`,
      cards: cardsToPublish,
      askingPrice: value,
      durationHours: tradeDuration,
      timeLeftSeconds: tradeDuration * 3600,
      createdAt: Date.now()
    };

    // Update States
    const updatedTrades = [newTrade, ...userTrades];
    setUserTrades(updatedTrades);
    localStorage.setItem('vibedeck_user_trades', JSON.stringify(updatedTrades));

    // Remove these cards from my active collection so they are "locked" in the trade!
    const updatedCollection = collection.filter(c => !selectedCardsToSell.includes(c.id));
    setCollection(updatedCollection);
    localStorage.setItem('vibedeck_collection', JSON.stringify(updatedCollection));

    // Reset Form
    setSelectedCardsToSell([]);
    setCustomTradeValue('');
    setTradeSubSection('my-listings');
    onAddXp(200); // 200 XP reward for publishing a trade!
  };

  const handleCancelUserTrade = (tradeId: string) => {
    const trade = userTrades.find(t => t.id === tradeId);
    if (!trade) return;

    // Put cards back in collection
    const restoredCollection = [...collection, ...trade.cards];
    setCollection(restoredCollection);
    localStorage.setItem('vibedeck_collection', JSON.stringify(restoredCollection));

    // Remove trade listing
    const updatedTrades = userTrades.filter(t => t.id !== tradeId);
    setUserTrades(updatedTrades);
    localStorage.setItem('vibedeck_user_trades', JSON.stringify(updatedTrades));
  };

  // --- PURCHASING OTHER PLAYER'S TRADE ---
  const [activeFulfillTrade, setActiveFulfillTrade] = useState<MarketTrade | null>(null);
  const [selectedTradeInCards, setSelectedTradeInCards] = useState<string[]>([]);

  // Compute total value of trade-in cards
  const tradeInValuation = selectedTradeInCards.reduce((acc, cardId) => {
    const card = collection.find(c => c.id === cardId);
    if (!card) return acc;
    const meta = getCardMetadata(card);
    return acc + (meta.sellValue || 0);
  }, 0);

  const handleToggleTradeInCard = (cardId: string) => {
    setSelectedTradeInCards(prev => {
      if (prev.includes(cardId)) {
        return prev.filter(id => id !== cardId);
      } else {
        return [...prev, cardId];
      }
    });
  };

  const handleConfirmFulfillTrade = () => {
    if (!activeFulfillTrade) return;

    const cacheCost = Math.max(0, activeFulfillTrade.askingPrice - tradeInValuation);
    if (vibeCredits < cacheCost) {
      alert("Insufficient Cache to cover the difference!");
      return;
    }

    // 1. Deduct remaining cache
    setVibeCredits(prev => prev - cacheCost);

    // 2. Remove selected trade-in cards from collection, add the bought cards
    const collectionWithoutTradeIns = collection.filter(c => !selectedTradeInCards.includes(c.id));
    const newCollection = [...collectionWithoutTradeIns, ...activeFulfillTrade.cards];
    setCollection(newCollection);
    localStorage.setItem('vibedeck_collection', JSON.stringify(newCollection));

    // 3. Remove from market listings
    const updatedMarketTrades = marketTrades.filter(t => t.id !== activeFulfillTrade.id);
    setMarketTrades(updatedMarketTrades);

    // 4. Reset dialog state
    setActiveFulfillTrade(null);
    setSelectedTradeInCards([]);
    onAddXp(350); // XP Reward for trading!
  };

  // Format countdown text helper
  const formatTime = (totalSeconds: number) => {
    if (totalSeconds <= 0) return 'EXPIRED';
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- ACHIEVEMENTS STATE ---
  const [claimedAchievements, setClaimedAchievements] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('vibedeck_claimed_achievements');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const ACHIEVEMENTS_LIST = [
    {
      id: 'rookie_collector',
      title: 'Booster Recruit',
      desc: 'Collect your first 5 meme cards',
      target: 5,
      current: collection.length,
      rewardType: 'cache',
      rewardAmount: 1000,
    },
    {
      id: 'veteran_collector',
      title: 'Curator Status',
      desc: 'Collect 15 unique meme cards',
      target: 15,
      current: collection.length,
      rewardType: 'cache',
      rewardAmount: 2500,
    },
    {
      id: 'mythic_hunter',
      title: 'Cosmic Seeker',
      desc: 'Own at least one Mythic rarity card',
      target: 1,
      current: collection.filter(c => c.rarity === 'mythic').length,
      rewardType: 'gems',
      rewardAmount: 50,
    },
    {
      id: 'legendary_hoarder',
      title: 'Divine Pilot',
      desc: 'Own at least one Legendary rarity card',
      target: 1,
      current: collection.filter(c => c.rarity === 'legendary').length,
      rewardType: 'gems',
      rewardAmount: 120,
    },
    {
      id: 'cache_millionaire',
      title: 'Vibe Capitalist',
      desc: 'Accumulate a collection worth over 5,000 Cache total valuation',
      target: 5000,
      current: totalValuation,
      rewardType: 'cache',
      rewardAmount: 3000,
    },
    {
      id: 'level_five',
      title: 'Hyper Pilot',
      desc: 'Reach Level 5 Pilot status',
      target: 5,
      current: levelData.level,
      rewardType: 'cache',
      rewardAmount: 1500,
    }
  ];

  const handleClaimAchievement = (achId: string, rewardType: string, amount: number) => {
    if (claimedAchievements.includes(achId)) return;
    
    if (rewardType === 'cache') {
      setVibeCredits(prev => prev + amount);
    } else {
      setAetherGems(prev => prev + amount);
    }

    const updated = [...claimedAchievements, achId];
    setClaimedAchievements(updated);
    localStorage.setItem('vibedeck_claimed_achievements', JSON.stringify(updated));
    onAddXp(300);
  };

  // --- MISSIONS STATE ---
  const [missions, setMissions] = useState(() => {
    const defaultMissions = [
      { id: 'm1', title: 'Booster Crack', desc: 'Acquire new cards from Packs', target: 5, current: Math.min(5, collection.length % 7), xpReward: 250, cashReward: 500, completed: false, claimed: false },
      { id: 'm2', title: 'Trading Post', desc: 'List a card for trade in the custom board', target: 1, current: userTrades.length > 0 ? 1 : 0, xpReward: 300, cashReward: 800, completed: false, claimed: false },
      { id: 'm3', title: 'Renaming Artifact', desc: 'Give any card in your collection a custom alias', target: 1, current: collection.some(c => c.customName) ? 1 : 0, xpReward: 150, cashReward: 300, completed: false, claimed: false }
    ];
    try {
      const stored = localStorage.getItem('vibedeck_missions_list');
      return stored ? JSON.parse(stored) : defaultMissions;
    } catch {
      return defaultMissions;
    }
  });

  // Keep missions synchronized with actual actions
  useEffect(() => {
    setMissions(prev => {
      const updated = prev.map(m => {
        let current = m.current;
        if (m.id === 'm1') current = Math.min(5, collection.length);
        if (m.id === 'm2') current = userTrades.length > 0 ? 1 : 0;
        if (m.id === 'm3') current = collection.some(c => c.customName) ? 1 : 0;
        
        const completed = current >= m.target;
        return { ...m, current, completed };
      });
      localStorage.setItem('vibedeck_missions_list', JSON.stringify(updated));
      return updated;
    });
  }, [collection, userTrades]);

  const handleClaimMission = (missionId: string, xp: number, cash: number) => {
    setMissions(prev => {
      const updated = prev.map(m => {
        if (m.id === missionId) return { ...m, claimed: true };
        return m;
      });
      localStorage.setItem('vibedeck_missions_list', JSON.stringify(updated));
      return updated;
    });
    setVibeCredits(prev => prev + cash);
    onAddXp(xp);
  };

  // Simulating instant mission progression if desired
  const handleSimulateMission = (missionId: string) => {
    setMissions(prev => {
      const updated = prev.map(m => {
        if (m.id === missionId) {
          const nextVal = Math.min(m.target, m.current + 1);
          return { ...m, current: nextVal, completed: nextVal >= m.target };
        }
        return m;
      });
      localStorage.setItem('vibedeck_missions_list', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <div className="absolute inset-0 overflow-y-auto max-w-md mx-auto px-4 py-6 text-zinc-100 flex flex-col no-scrollbar pb-28">
      {/* Decorative Top glow */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 w-96 h-24 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Upper Navigation Header aligned exactly with other menus */}
      <div className="flex flex-col mb-4 flex-shrink-0 text-left">
        <span className="text-[8px] font-mono font-black tracking-[0.25em] uppercase" style={{ color: activeColor || '#a855f7' }}>Pilot Profile</span>
        <span className="text-[7px] font-mono font-bold text-zinc-500 uppercase tracking-widest mt-0.5">Stats, Missions & Trade Markets</span>
      </div>

      {/* Primary Tab Navigation */}
      <div className="grid grid-cols-5 gap-1 p-1 bg-zinc-950/80 border border-zinc-900 rounded-2xl mb-4 relative z-10">
        <button
          onClick={() => setActiveSubTab('stats')}
          className={`py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all
            ${activeSubTab === 'stats' 
              ? 'bg-zinc-900 text-white shadow-md' 
              : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={activeSubTab === 'stats' ? { borderBottom: `2px solid ${activeColor}` } : undefined}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Stats</span>
        </button>
        
        <button
          onClick={() => setActiveSubTab('achievements')}
          className={`py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all
            ${activeSubTab === 'achievements' 
              ? 'bg-zinc-900 text-white shadow-md' 
              : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={activeSubTab === 'achievements' ? { borderBottom: `2px solid ${activeColor}` } : undefined}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>Badges</span>
        </button>

        <button
          onClick={() => setActiveSubTab('missions')}
          className={`py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all
            ${activeSubTab === 'missions' 
              ? 'bg-zinc-900 text-white shadow-md' 
              : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={activeSubTab === 'missions' ? { borderBottom: `2px solid ${activeColor}` } : undefined}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Quests</span>
        </button>

        <button
          onClick={() => setActiveSubTab('trade')}
          className={`py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all relative
            ${activeSubTab === 'trade' 
              ? 'bg-zinc-900 text-white shadow-md' 
              : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={activeSubTab === 'trade' ? { borderBottom: `2px solid ${activeColor}` } : undefined}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Trades</span>
          {marketTrades.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-purple-500 text-white font-mono font-black text-[7px] w-4 h-4 rounded-full flex items-center justify-center border border-black animate-pulse shadow-md">
              {marketTrades.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all
            ${activeSubTab === 'settings' 
              ? 'bg-zinc-900 text-white shadow-md' 
              : 'text-zinc-500 hover:text-zinc-300'}
          `}
          style={activeSubTab === 'settings' ? { borderBottom: `2px solid ${activeColor}` } : undefined}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Config</span>
        </button>
      </div>

      {/* Main Tab Content Area */}
      <div className="flex-grow pb-12 relative z-10">
        <AnimatePresence mode="wait">
          {/* STATS TAB */}
          {activeSubTab === 'stats' && (
            <motion.div
              key="stats-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Profile Card Info with Level Progress */}
              <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl group-hover:bg-purple-500/10 transition-colors" />
                
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-black shadow-[0_4px_20px_rgba(168,85,247,0.3)]">
                    {user?.username?.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-grow text-left">
                    <span className="text-[7px] font-mono text-zinc-500 uppercase tracking-widest block leading-none">PILOT</span>
                    <h3 className="text-white font-black text-lg uppercase tracking-wide block mt-1.5 leading-none">{user?.username}</h3>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="text-zinc-550 font-mono text-[7px] uppercase tracking-wider">{user?.isGuest ? 'Guest Mode' : 'Secure Mode'}</span>
                    </div>
                  </div>
                </div>

                {/* Level Bar */}
                <div className="space-y-2 bg-zinc-900/40 border border-zinc-900/60 p-4 rounded-2xl">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-black text-[9px]">
                        L
                      </span>
                      <span className="text-[10px] font-black uppercase text-zinc-400">Level Progress</span>
                    </div>
                    <span className="text-[9px] font-mono font-black text-purple-400 uppercase">
                      LVL {levelData.level}
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-zinc-950 border border-zinc-900/60 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-600 ease-out"
                      style={{ 
                        width: `${levelData.progressPercent}%`,
                        boxShadow: '0 0 8px rgba(168,85,247,0.4)'
                      }} 
                    />
                  </div>

                  <div className="flex justify-between text-[7px] font-mono text-zinc-500 uppercase tracking-wide">
                    <span>{levelData.xpInCurrentLevel.toLocaleString()} XP</span>
                    <span>{levelData.progressPercent}% ({levelData.xpRequiredForNext - levelData.xpInCurrentLevel} XP left)</span>
                    <span>{levelData.xpRequiredForNext.toLocaleString()} XP next</span>
                  </div>
                </div>
              </div>

              {/* Grid of Key Stats & Valuation */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-950/60 border border-zinc-900 p-4 rounded-2xl text-left">
                  <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-[0.15em] block">TOTAL VALUE</span>
                  <div className="text-lg font-mono font-black text-amber-500 mt-1.5 flex items-center gap-1.5">
                    <span>🪙</span>
                    <span>{totalValuation.toLocaleString()}</span>
                  </div>
                  <span className="text-[7px] font-mono text-zinc-550 block mt-1 uppercase">Estimated worth</span>
                </div>

                <div className="bg-zinc-950/60 border border-zinc-900 p-4 rounded-2xl text-left">
                  <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-[0.15em] block">TOTAL CARDS</span>
                  <div className="text-lg font-mono font-black text-white mt-1.5 flex items-center gap-1.5">
                    <span>🎴</span>
                    <span>{collection.length}</span>
                  </div>
                  <span className="text-[7px] font-mono text-zinc-550 block mt-1 uppercase">Owned cards</span>
                </div>
              </div>

              {/* Rarity breakdown graph/table */}
              <div className="bg-zinc-950/60 border border-zinc-900 p-4 rounded-2xl text-left">
                <h4 className="text-[8px] font-mono font-bold uppercase tracking-wider text-zinc-500 mb-4">Rarities</h4>
                
                <div className="space-y-3">
                  {[
                    { key: 'mythic', label: 'Mythic', color: 'bg-gradient-to-r from-red-500 to-orange-500', text: 'text-orange-500' },
                    { key: 'legendary', label: 'Legendary', color: 'bg-gradient-to-r from-yellow-300 to-yellow-500', text: 'text-yellow-400' },
                    { key: 'rare', label: 'Rare', color: 'bg-indigo-500', text: 'text-indigo-400' },
                    { key: 'uncommon', label: 'Uncommon', color: 'bg-teal-500', text: 'text-teal-400' },
                    { key: 'common', label: 'Common', color: 'bg-zinc-500', text: 'text-zinc-500' }
                  ].map(rar => {
                    const count = rarityCounts[rar.key as Rarity] || 0;
                    const pct = collection.length > 0 ? (count / collection.length) * 100 : 0;

                    return (
                      <div key={rar.key} className="space-y-1">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className={`font-black uppercase tracking-wide ${rar.text}`}>{rar.label}</span>
                          <span className="text-white font-black">{count} owned <span className="text-zinc-600 font-medium">({pct.toFixed(0)}%)</span></span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-900/60 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${rar.color}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* ACHIEVEMENTS TAB */}
          {activeSubTab === 'achievements' && (
            <motion.div
              key="achievements-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3 text-left"
            >
              {ACHIEVEMENTS_LIST.map(ach => {
                const isCompleted = ach.current >= ach.target;
                const isClaimed = claimedAchievements.includes(ach.id);
                const progressPct = Math.min(100, (ach.current / ach.target) * 100);

                return (
                  <div 
                    key={ach.id}
                    className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4
                      ${isClaimed 
                        ? 'bg-zinc-950/20 border-zinc-900/50 opacity-60' 
                        : isCompleted 
                          ? 'bg-purple-950/10 border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.05)]' 
                          : 'bg-zinc-950/60 border-zinc-900/80'}
                    `}
                  >
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`p-1.5 rounded-lg border text-xs leading-none
                          ${isCompleted ? 'bg-purple-500/20 border-purple-500/40 text-purple-400' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}
                        `}>
                          🏆
                        </span>
                        <div>
                          <h4 className="text-xs font-black uppercase text-white tracking-wide leading-none">{ach.title}</h4>
                          <p className="text-[10px] font-medium text-zinc-400 mt-1 leading-snug">{ach.desc}</p>
                        </div>
                      </div>

                      {/* Progress Line */}
                      <div className="space-y-1">
                        <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900/40">
                          <div 
                            className={`h-full rounded-full ${isCompleted ? 'bg-purple-500' : 'bg-zinc-650'}`} 
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[8px] font-mono text-zinc-500">
                          <span>Progress: {ach.current.toLocaleString()} / {ach.target.toLocaleString()}</span>
                          <span>{progressPct.toFixed(0)}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Claim/Completed Action Button */}
                    <div>
                      {isClaimed ? (
                        <span className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-850 text-emerald-500 font-mono text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                          <Check className="w-3 h-3" /> Claimed
                        </span>
                      ) : isCompleted ? (
                        <button
                          onClick={() => handleClaimAchievement(ach.id, ach.rewardType, ach.rewardAmount)}
                          className="py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-black font-mono text-[9px] uppercase tracking-wider active:scale-95 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                        >
                          Claim +{ach.rewardAmount.toLocaleString()} {ach.rewardType === 'cache' ? 'Cache' : 'Frag'}
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-850 text-zinc-500 font-mono text-[9px] font-black uppercase tracking-wider flex items-center gap-1 select-none">
                          +{ach.rewardAmount} {ach.rewardType === 'cache' ? 'Cache' : 'Frag'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* MISSIONS TAB */}
          {activeSubTab === 'missions' && (
            <motion.div
              key="missions-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3 text-left"
            >
              <div className="p-3 bg-zinc-950/30 border border-zinc-900 rounded-xl mb-2 flex items-start gap-2.5">
                <span className="text-[12px]">📡</span>
                <p className="text-[10px] font-mono font-bold uppercase text-zinc-400 tracking-wide leading-normal">
                  Complete missions below to earn Cache bonuses and XP level-ups.
                </p>
              </div>

              {missions.map((m: any) => {
                const isClaimed = m.claimed;
                const isCompleted = m.completed;
                const progressPct = Math.min(100, (m.current / m.target) * 100);

                return (
                  <div 
                    key={m.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col gap-3
                      ${isClaimed 
                        ? 'bg-zinc-950/20 border-zinc-900/50 opacity-65' 
                        : isCompleted 
                          ? 'bg-indigo-950/10 border-indigo-500/30' 
                          : 'bg-zinc-950/60 border-zinc-900/80'}
                    `}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <span className="text-[7.5px] font-mono text-purple-400 uppercase tracking-widest block font-bold">MISSION</span>
                        <h4 className="text-xs font-black uppercase text-white tracking-wide">{m.title}</h4>
                        <p className="text-[10px] font-medium text-zinc-400 leading-snug">{m.desc}</p>
                      </div>

                      {/* Manual simulation button for testing instantly */}
                      {!isCompleted && !isClaimed && (
                        <button
                          onClick={() => handleSimulateMission(m.id)}
                          className="py-1 px-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[8px] font-mono text-zinc-400 hover:text-white cursor-pointer active:scale-95 transition-all"
                        >
                          +1 progress
                        </button>
                      )}
                    </div>

                    {/* Progress tracking */}
                    <div className="flex items-center gap-3 bg-zinc-900/30 p-2.5 rounded-xl border border-zinc-900/60">
                      <div className="flex-1 space-y-1">
                        <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${isCompleted ? 'bg-indigo-500' : 'bg-zinc-600'}`} 
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[8px] font-mono text-zinc-500">
                          <span>Progress: {m.current} / {m.target}</span>
                          <span>{progressPct.toFixed(0)}%</span>
                        </div>
                      </div>

                      <div>
                        {isClaimed ? (
                          <span className="px-2 py-1 rounded bg-zinc-950 border border-zinc-850 text-zinc-500 font-mono text-[8px] font-black uppercase flex items-center gap-1">
                            Claimed
                          </span>
                        ) : isCompleted ? (
                          <button
                            onClick={() => handleClaimMission(m.id, m.xpReward, m.cashReward)}
                            className="py-1 px-2.5 rounded bg-indigo-500 hover:bg-indigo-400 text-black font-black font-mono text-[8px] uppercase tracking-wider active:scale-95 transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                          >
                            Claim
                          </button>
                        ) : (
                          <div className="text-right font-mono text-[8.5px] text-zinc-400 flex flex-col justify-center">
                            <span className="text-amber-400 font-bold">🪙 +{m.cashReward}</span>
                            <span className="text-purple-400 font-bold">⚡ +{m.xpReward} XP</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* TRADE CENTER TAB */}
          {activeSubTab === 'trade' && (
            <motion.div
              key="trade-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Trade Navigation Options */}
              <div className="flex gap-1 bg-zinc-950 border border-zinc-900 p-1 rounded-xl">
                <button
                  onClick={() => setTradeSubSection('market')}
                  className={`flex-1 py-1.5 rounded-lg font-black uppercase text-[8.5px] tracking-wider transition-all
                    ${tradeSubSection === 'market' ? 'bg-purple-500 text-black shadow-md' : 'text-zinc-400 hover:text-zinc-200'}
                  `}
                >
                  Market
                </button>
                <button
                  onClick={() => setTradeSubSection('my-listings')}
                  className={`flex-1 py-1.5 rounded-lg font-black uppercase text-[8.5px] tracking-wider transition-all relative
                    ${tradeSubSection === 'my-listings' ? 'bg-purple-500 text-black shadow-md' : 'text-zinc-400 hover:text-zinc-200'}
                  `}
                >
                  My Listings
                  {userTrades.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-amber-400 text-black font-mono font-black text-[7px] w-3.5 h-3.5 rounded-full flex items-center justify-center border border-black">
                      {userTrades.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setTradeSubSection('create')}
                  className={`flex-1 py-1.5 rounded-lg font-black uppercase text-[8.5px] tracking-wider transition-all
                    ${tradeSubSection === 'create' ? 'bg-purple-500 text-black shadow-md' : 'text-zinc-400 hover:text-zinc-200'}
                  `}
                >
                  New Trade
                </button>
              </div>

              {/* SECTION: MARKET LISTINGS */}
              {tradeSubSection === 'market' && (
                <div className="space-y-3 text-left">
                  <div className="p-3 bg-purple-950/10 border border-purple-500/15 rounded-xl flex items-start gap-2">
                    <span className="text-[12px]">🛸</span>
                    <p className="text-[9.5px] font-mono font-bold uppercase text-purple-400 tracking-wide leading-normal">
                      P2P Trades: Trade-in cards to lower the Cache cost.
                    </p>
                  </div>

                  {marketTrades.length === 0 ? (
                    <div className="p-8 text-center bg-zinc-950/40 rounded-2xl border border-zinc-900">
                      <span className="text-2xl block mb-2">📥</span>
                      <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-wider">No active market trades currently. Check back shortly!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {marketTrades.map(trade => {
                        const totalWorth = trade.cards.reduce((sum, c) => sum + (getCardMetadata(c).sellValue || 0), 0);
                        return (
                          <div key={trade.id} className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-4 flex flex-col justify-between gap-3 relative group hover:border-purple-500/30 transition-all">
                            {/* Seller name and remaining time header */}
                            <div className="flex justify-between items-center pb-2 border-b border-zinc-900/60">
                              <div className="flex items-center gap-1.5">
                                <span className="w-5 h-5 rounded-md bg-purple-500/10 flex items-center justify-center text-[9px]">👤</span>
                                <div>
                                  <span className="text-zinc-550 font-mono text-[7px] block uppercase">SELLER</span>
                                  <span className="text-white font-black text-[9.5px] uppercase tracking-wide">{trade.sellerName}</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-zinc-550 font-mono text-[7px] block uppercase">TIME LEFT</span>
                                <span className="text-amber-400 font-mono text-[9px] font-bold flex items-center justify-end gap-1">
                                  <Clock className="w-2.5 h-2.5" />
                                  {formatTime(trade.timeLeftSeconds)}
                                </span>
                              </div>
                            </div>

                            {/* Cards details list */}
                            <div className="space-y-2">
                              <span className="text-zinc-550 font-mono text-[7px] block uppercase">OFFERING ({trade.cards.length} card{trade.cards.length !== 1 ? 's' : ''})</span>
                              
                              <div className="flex flex-wrap gap-2">
                                {trade.cards.map((card, idx) => {
                                  const metadata = getCardMetadata(card);
                                  return (
                                    <div key={idx} className="flex items-center gap-2 bg-zinc-900/80 p-1.5 rounded-xl border border-zinc-850 flex-1 min-w-[130px]">
                                      <img src={card.imageUrl} alt={card.title} className="w-8 h-8 rounded-lg object-cover bg-zinc-950" referrerPolicy="no-referrer" />
                                      <div className="text-left min-w-0">
                                        <h5 className="text-[8.5px] font-black text-white uppercase truncate tracking-wide">{card.title}</h5>
                                        <div className="flex gap-1 mt-0.5">
                                          <span className="text-[6.5px] font-mono text-purple-400 uppercase leading-none">{card.rarity}</span>
                                          <span className="text-[6.5px] font-mono text-zinc-550 leading-none">({metadata.sellValue})</span>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Asking price and Buy/Trade Action */}
                            <div className="flex justify-between items-center pt-2 border-t border-zinc-900/40">
                              <div>
                                <span className="text-zinc-550 font-mono text-[7px] block uppercase">PRICE</span>
                                <span className="text-amber-400 font-mono text-xs font-black block">🪙 {trade.askingPrice.toLocaleString()} Cache</span>
                              </div>

                              <button
                                onClick={() => {
                                  setActiveFulfillTrade(trade);
                                  setSelectedTradeInCards([]);
                                }}
                                className="py-2 px-3.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-black font-black font-mono text-[9.5px] uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-purple-500/10 active:scale-95"
                              >
                                Trade
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION: MY LISTINGS */}
              {tradeSubSection === 'my-listings' && (
                <div className="space-y-3 text-left">
                  {userTrades.length === 0 ? (
                    <div className="p-10 text-center bg-zinc-950/40 rounded-2xl border border-zinc-900 flex flex-col items-center">
                      <span className="text-2xl block mb-2">📦</span>
                      <p className="text-zinc-400 font-mono text-[10px] uppercase tracking-wider font-black mb-1">No active listings</p>
                      <p className="text-zinc-650 font-mono text-[8.5px] max-w-[240px] text-center leading-relaxed">
                        Cards you put up for trade will show here. Click "New Trade" to list assets.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {userTrades.map(trade => (
                        <div key={trade.id} className="bg-zinc-950/80 border border-zinc-900 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3">
                              <span className="px-2 py-0.5 rounded bg-amber-400/10 border border-amber-400/20 text-amber-400 font-mono text-[8px] font-bold uppercase tracking-wider">
                                Active
                              </span>
                              <span className="text-zinc-550 font-mono text-[9px] flex items-center gap-1 uppercase">
                                <Clock className="w-3 h-3 text-amber-500" />
                                {formatTime(trade.timeLeftSeconds)}
                              </span>
                            </div>

                            {/* Cards in this trade */}
                            <div className="flex flex-wrap gap-2">
                              {trade.cards.map((card, index) => (
                                <div key={index} className="flex items-center gap-2 bg-zinc-900/60 p-1.5 rounded-xl border border-zinc-850 min-w-[140px]">
                                  <img src={card.imageUrl} alt={card.title} className="w-7 h-7 rounded-lg object-cover" referrerPolicy="no-referrer" />
                                  <div className="text-left">
                                    <h5 className="text-[8px] font-black text-white uppercase tracking-wide truncate max-w-[100px]">{card.title}</h5>
                                    <span className="text-[6.5px] font-mono text-zinc-550 uppercase">{card.rarity}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex sm:flex-col justify-between items-end gap-2 w-full sm:w-auto border-t sm:border-t-0 border-zinc-900 pt-2 sm:pt-0">
                            <div className="text-left sm:text-right">
                              <span className="text-zinc-550 font-mono text-[7px] block uppercase">ASKING PRICE</span>
                              <span className="text-amber-400 font-mono text-[11px] font-black">🪙 {trade.askingPrice.toLocaleString()} Cache</span>
                            </div>

                            <button
                              onClick={() => handleCancelUserTrade(trade.id)}
                              className="py-1.5 px-3 rounded-lg border border-red-500/20 hover:border-red-500 bg-red-950/10 hover:bg-red-500 text-red-400 hover:text-black font-black font-mono text-[8px] uppercase tracking-wider transition-all cursor-pointer active:scale-95"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION: CREATE TRADE */}
              {tradeSubSection === 'create' && (
                <div className="space-y-4 text-left bg-zinc-950/60 border border-zinc-900 p-5 rounded-2xl">
                  <div>
                    <h3 className="text-xs font-black uppercase text-white tracking-wide mb-1">Create Trade</h3>
                    <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Post cards to public trade board</p>
                  </div>

                  {/* Step 1: Select Cards from Collection */}
                  <div className="space-y-2">
                    <span className="text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-wider block">
                      Select Cards to Trade ({selectedCardsToSell.length})
                    </span>

                    {collection.length === 0 ? (
                      <div className="p-6 text-center bg-zinc-900/30 rounded-xl border border-zinc-850">
                        <p className="text-zinc-500 font-mono text-[8.5px] uppercase">Your active collection is empty.</p>
                      </div>
                    ) : (
                      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar max-h-36">
                        {collection.map(card => {
                          const isSelected = selectedCardsToSell.includes(card.id);
                          const metadata = getCardMetadata(card);
                          return (
                            <button
                              key={card.id}
                              onClick={() => handleToggleCardForSale(card.id)}
                              className={`flex-shrink-0 w-24 p-1.5 rounded-xl border text-center transition-all relative flex flex-col items-center gap-1
                                ${isSelected 
                                  ? 'bg-purple-500/10 border-purple-500' 
                                  : 'bg-zinc-900/60 border-zinc-850 hover:border-zinc-750'}
                              `}
                            >
                              <img src={card.imageUrl} alt={card.title} className="w-16 h-12 rounded object-cover bg-zinc-950" referrerPolicy="no-referrer" />
                              <span className="text-[7.5px] font-black uppercase text-white truncate w-full mt-1">{card.title}</span>
                              <span className="text-[6px] font-mono text-zinc-500 block">Value: {metadata.sellValue}</span>

                              {isSelected && (
                                <div className="absolute top-1 right-1 bg-purple-500 text-black w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold">
                                  ✓
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Step 2: Set Trade Valuation */}
                  <div className="space-y-3 pt-2 border-t border-zinc-900/60">
                    <span className="text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-wider block">
                      Set Asking Price & Duration
                    </span>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1">
                        <label className="text-[7.5px] font-mono text-zinc-550 uppercase tracking-wide block mb-1">Asking Price (Empty for card value)</label>
                        <div className="relative">
                          <input
                            type="number"
                            placeholder={totalSelectedValue > 0 ? totalSelectedValue.toString() : "0"}
                            value={customTradeValue}
                            onChange={(e) => setCustomTradeValue(e.target.value)}
                            disabled={selectedCardsToSell.length === 0}
                            className="w-full bg-zinc-900 border border-zinc-850 focus:border-purple-500/80 outline-none text-xs text-white p-2.5 rounded-xl font-mono text-amber-400"
                          />
                          <span className="absolute right-3 top-2 text-xs font-mono font-black text-amber-400">CACHE</span>
                        </div>
                      </div>

                      <div className="w-full sm:w-48">
                        <label className="text-[7.5px] font-mono text-zinc-550 uppercase tracking-wide block mb-1">Time Limit</label>
                        <select
                          value={tradeDuration}
                          onChange={(e) => setTradeDuration(parseInt(e.target.value, 10))}
                          disabled={selectedCardsToSell.length === 0}
                          className="w-full bg-zinc-900 border border-zinc-850 text-xs text-zinc-350 p-2.5 rounded-xl focus:border-purple-500/80 outline-none font-mono"
                        >
                          <option value={2}>2 Hours</option>
                          <option value={6}>6 Hours</option>
                          <option value={12}>12 Hours</option>
                          <option value={24}>24 Hours</option>
                        </select>
                      </div>
                    </div>

                    {selectedCardsToSell.length > 0 && (
                      <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-850/60 text-[9px] font-mono text-zinc-400 space-y-1.5 uppercase">
                        <div className="flex justify-between">
                          <span>Original Card Value:</span>
                          <span className="text-zinc-300 font-bold">{totalSelectedValue.toLocaleString()} Cache</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Set Asking Price:</span>
                          <span className="text-amber-400 font-bold">{(customTradeValue ? parseInt(customTradeValue, 10) : totalSelectedValue).toLocaleString()} Cache</span>
                        </div>
                        <div className="flex justify-between border-t border-zinc-850/60 pt-1">
                          <span>Bonus XP Reward:</span>
                          <span className="text-purple-400 font-bold">+200 XP</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Publish Button */}
                  <button
                    onClick={handlePublishTrade}
                    disabled={selectedCardsToSell.length === 0}
                    className={`w-full py-3.5 rounded-xl font-black uppercase tracking-widest text-[10px] active:scale-97 transition-all flex items-center justify-center gap-2
                      ${selectedCardsToSell.length > 0 
                        ? 'bg-purple-500 hover:bg-purple-400 text-black cursor-pointer shadow-lg shadow-purple-500/25' 
                        : 'bg-zinc-900 text-zinc-650 cursor-not-allowed border border-zinc-850'}
                    `}
                  >
                    Post Trade
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* SETTINGS TAB */}
          {activeSubTab === 'settings' && (
            <motion.div
              key="settings-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5 text-left pb-16"
            >
              {/* Profile Config Card */}
              <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-900 pb-2.5">
                  <User className="w-4 h-4 text-purple-400" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-white">Profile Registration</span>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Pilot Callsign</label>
                  <input
                    type="text"
                    value={tempUsername}
                    onChange={(e) => setTempUsername(e.target.value)}
                    placeholder="Enter pilot name..."
                    className="w-full bg-zinc-900/60 border border-zinc-900 text-xs text-white px-3 py-2.5 rounded-xl focus:border-purple-500/80 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Display Badge</label>
                  <select
                    value={selectedBadge}
                    onChange={(e) => setSelectedBadge(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 text-xs text-zinc-350 p-2.5 rounded-xl focus:border-purple-500/80 outline-none font-mono"
                  >
                    <option value="🎖️ Rookie Pilot">🎖️ Rookie Pilot</option>
                    <option 
                      value="🌀 Rift Walker" 
                      disabled={levelData.level < 3}
                    >
                      🌀 Rift Walker {levelData.level < 3 ? '🔒 (Lvl 3)' : '✓'}
                    </option>
                    <option 
                      value="💻 Code Weaver" 
                      disabled={!collection.some(c => c.tags?.includes('programming'))}
                    >
                      💻 Code Weaver {!collection.some(c => c.tags?.includes('programming')) ? '🔒 (Needs Tech Card)' : '✓'}
                    </option>
                    <option 
                      value="🔥 Chakra Sage" 
                      disabled={!collection.some(c => c.tags?.includes('naruto'))}
                    >
                      🔥 Chakra Sage {!collection.some(c => c.tags?.includes('naruto')) ? '🔒 (Needs Naruto Card)' : '✓'}
                    </option>
                    <option 
                      value="🚀 Cosmic Hunter" 
                      disabled={levelData.level < 5 && !collection.some(c => c.rarity === 'mythic')}
                    >
                      🚀 Cosmic Hunter {levelData.level < 5 && !collection.some(c => c.rarity === 'mythic') ? '🔒 (Lvl 5 / Mythic)' : '✓'}
                    </option>
                  </select>
                </div>
              </div>

              {/* Graphics & Performance adjusting Card */}
              <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-900 pb-2.5">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-white">Performance Settings</span>
                </div>
                
                <p className="text-[8.5px] text-zinc-500 font-mono leading-relaxed uppercase">Adjust graphics presets below to optimize rendering speeds on low-performance devices.</p>

                <div className="flex items-center justify-between py-1 border-b border-zinc-900/40">
                  <div>
                    <span className="text-[9.5px] font-black text-zinc-300 uppercase block tracking-wide">3D Tilt Interaction</span>
                    <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5 block">Tilt cards following cursor/touch movements</span>
                  </div>
                  <button
                    onClick={() => setTiltEnabled(!tiltEnabled)}
                    className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center ${tiltEnabled ? 'bg-cyan-500' : 'bg-zinc-800'}`}
                  >
                    <div className={`bg-black w-4 h-4 rounded-full shadow-md transform transition-transform ${tiltEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <span className="text-[9.5px] font-black text-zinc-300 uppercase block tracking-wide">Holographic Overlays</span>
                    <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5 block">Dynamic shining and rainbow foil shaders</span>
                  </div>
                  <button
                    onClick={() => setHoloShaderEnabled(!holoShaderEnabled)}
                    className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center ${holoShaderEnabled ? 'bg-cyan-500' : 'bg-zinc-800'}`}
                  >
                    <div className={`bg-black w-4 h-4 rounded-full shadow-md transform transition-transform ${holoShaderEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>

              {/* Audio settings */}
              <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-900 pb-2.5">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-white">Audio Settings</span>
                </div>

                {/* SFX Controls */}
                <div className="space-y-2 py-1 border-b border-zinc-900/40 pb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[9.5px] font-black text-zinc-300 uppercase tracking-wide">Master SFX Engine</span>
                    <button
                      onClick={() => setSfxOn(!sfxOn)}
                      className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center ${sfxOn ? 'bg-emerald-500' : 'bg-zinc-800'}`}
                    >
                      <div className={`bg-black w-4 h-4 rounded-full shadow-md transform transition-transform ${sfxOn ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {sfxOn && (
                    <div className="flex items-center gap-3">
                      <span className="text-[8px] font-mono text-zinc-555 w-6">VOL</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={sfxVolume}
                        onChange={(e) => setSfxVolume(parseInt(e.target.value, 10))}
                        className="flex-grow accent-emerald-500 bg-zinc-900 h-1 rounded-full border-none"
                      />
                      <span className="text-[8px] font-mono text-emerald-400 w-6 text-right">{sfxVolume}%</span>
                    </div>
                  )}
                </div>

                {/* Music Controls */}
                <div className="space-y-2 py-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[9.5px] font-black text-zinc-300 uppercase tracking-wide">Background Soundtrack</span>
                    <button
                      onClick={() => setMusicOn(!musicOn)}
                      className={`w-11 h-6 rounded-full p-1 transition-colors flex items-center ${musicOn ? 'bg-emerald-500' : 'bg-zinc-800'}`}
                    >
                      <div className={`bg-black w-4 h-4 rounded-full shadow-md transform transition-transform ${musicOn ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {musicOn && (
                    <div className="flex items-center gap-3">
                      <span className="text-[8px] font-mono text-zinc-555 w-6">VOL</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={musicVolume}
                        onChange={(e) => setMusicVolume(parseInt(e.target.value, 10))}
                        className="flex-grow accent-emerald-500 bg-zinc-900 h-1 rounded-full border-none"
                      />
                      <span className="text-[8px] font-mono text-emerald-400 w-6 text-right">{musicVolume}%</span>
                    </div>
                  )}
                </div>

                {/* Custom Pack Opening Music */}
                <div className="space-y-1.5 pt-2">
                  <label className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Pack Opening Soundtrack</label>
                  <select
                    value={openingMusic}
                    onChange={(e) => setOpeningMusic(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 text-xs text-zinc-300 p-2.5 rounded-xl focus:border-emerald-500/80 outline-none font-mono"
                  >
                    <option value="default">🌀 Thematic Default (Match Pack Theme)</option>
                    <option value="naruto">🦊 Forced Naruto Swirl Theme</option>
                    <option value="cyberpunk">🌃 Forced Cyberpunk Beat Theme</option>
                    <option value="none">🔇 No Music (SFX Only)</option>
                  </select>
                </div>
              </div>

              {/* Card and Pack Customization settings */}
              <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-900 pb-2.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-white">Custom Card Backs</span>
                </div>
                
                <p className="text-[8.5px] text-zinc-500 font-mono leading-relaxed uppercase">Unlock customizeable hologram themes by progressing your pilot achievements!</p>

                {/* Grid of options */}
                <div className="grid grid-cols-1 gap-2.5">
                  {/* Option 1: Default */}
                  <button
                    onClick={() => setSelectedCardBackSetting('default')}
                    className={`p-3 rounded-2xl text-left border flex items-center justify-between transition-all cursor-pointer
                      ${selectedCardBackSetting === 'default' 
                        ? 'bg-zinc-900/90 border-zinc-700 shadow-md shadow-zinc-950/40' 
                        : 'bg-zinc-950/40 border-zinc-900/60 hover:border-zinc-800'}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 font-bold text-xs">
                        GRID
                      </div>
                      <div>
                        <span className="text-[9.5px] font-black uppercase block text-white">Classic Cyber Grid</span>
                        <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5 block">Dynamic tag-based themes</span>
                      </div>
                    </div>
                    <span className="text-[8px] font-mono text-zinc-600 uppercase font-black bg-zinc-950 px-2 py-1 rounded border border-zinc-900">Active</span>
                  </button>

                  {/* Option 2: Gold */}
                  {(() => {
                    const isUnlocked = levelData.level >= 5;
                    return (
                      <button
                        onClick={() => isUnlocked && setSelectedCardBackSetting('gold')}
                        className={`p-3 rounded-2xl text-left border flex items-center justify-between transition-all
                          ${!isUnlocked ? 'opacity-50 cursor-not-allowed border-zinc-900/30' : 'cursor-pointer'}
                          ${selectedCardBackSetting === 'gold' 
                            ? 'bg-yellow-950/20 border-amber-400/80 shadow-md shadow-amber-950/20' 
                            : 'bg-zinc-950/40 border-zinc-900/60 hover:border-zinc-800'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-yellow-600 to-amber-400 flex items-center justify-center text-black font-black text-xs shadow-lg">
                            GOLD
                          </div>
                          <div>
                            <span className="text-[9.5px] font-black uppercase block text-white">Golden Royal</span>
                            <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5 block">
                              {isUnlocked ? 'High-Fi luxurious royal overlay' : 'Unlock: Reach Pilot level 5'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[8px] font-mono uppercase font-black bg-zinc-950 px-2 py-1 rounded border border-zinc-900">
                          {isUnlocked ? (selectedCardBackSetting === 'gold' ? 'Selected' : 'Equip') : '🔒 Lock'}
                        </span>
                      </button>
                    );
                  })()}

                  {/* Option 3: Cosmic */}
                  {(() => {
                    const isUnlocked = collection.some(c => c.rarity === 'mythic');
                    return (
                      <button
                        onClick={() => isUnlocked && setSelectedCardBackSetting('cosmic')}
                        className={`p-3 rounded-2xl text-left border flex items-center justify-between transition-all
                          ${!isUnlocked ? 'opacity-50 cursor-not-allowed border-zinc-900/30' : 'cursor-pointer'}
                          ${selectedCardBackSetting === 'cosmic' 
                            ? 'bg-purple-950/20 border-fuchsia-500/80 shadow-md shadow-purple-950/20' 
                            : 'bg-zinc-950/40 border-zinc-900/60 hover:border-zinc-800'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-indigo-700 to-fuchsia-500 flex items-center justify-center text-white font-black text-xs shadow-lg">
                            VOID
                          </div>
                          <div>
                            <span className="text-[9.5px] font-black uppercase block text-white">Deep Cosmic Void</span>
                            <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5 block">
                              {isUnlocked ? 'Starfield galaxy dust shaders' : 'Unlock: Obtain 1 Mythic Card'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[8px] font-mono uppercase font-black bg-zinc-950 px-2 py-1 rounded border border-zinc-900">
                          {isUnlocked ? (selectedCardBackSetting === 'cosmic' ? 'Selected' : 'Equip') : '🔒 Lock'}
                        </span>
                      </button>
                    );
                  })()}

                  {/* Option 4: Retrowave */}
                  {(() => {
                    const isUnlocked = collection.length >= 15;
                    return (
                      <button
                        onClick={() => isUnlocked && setSelectedCardBackSetting('retrowave')}
                        className={`p-3 rounded-2xl text-left border flex items-center justify-between transition-all
                          ${!isUnlocked ? 'opacity-50 cursor-not-allowed border-zinc-900/30' : 'cursor-pointer'}
                          ${selectedCardBackSetting === 'retrowave' 
                            ? 'bg-pink-950/20 border-pink-500/80 shadow-md shadow-pink-950/20' 
                            : 'bg-zinc-950/40 border-zinc-900/60 hover:border-zinc-800'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-[#020d1c] to-pink-500 flex items-center justify-center text-white font-black text-xs shadow-lg">
                            WAVE
                          </div>
                          <div>
                            <span className="text-[9.5px] font-black uppercase block text-white">Cyberpunk Wave</span>
                            <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5 block">
                              {isUnlocked ? 'Outrun grid lines and magenta light' : 'Unlock: Collect 15 Cards'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[8px] font-mono uppercase font-black bg-zinc-950 px-2 py-1 rounded border border-zinc-900">
                          {isUnlocked ? (selectedCardBackSetting === 'retrowave' ? 'Selected' : 'Equip') : '🔒 Lock'}
                        </span>
                      </button>
                    );
                  })()}

                  {/* Option 5: Chakra Sage */}
                  {(() => {
                    const isUnlocked = collection.some(c => c.tags?.includes('naruto'));
                    return (
                      <button
                        onClick={() => isUnlocked && setSelectedCardBackSetting('chakra')}
                        className={`p-3 rounded-2xl text-left border flex items-center justify-between transition-all
                          ${!isUnlocked ? 'opacity-50 cursor-not-allowed border-zinc-900/30' : 'cursor-pointer'}
                          ${selectedCardBackSetting === 'chakra' 
                            ? 'bg-orange-950/20 border-orange-500/80 shadow-md shadow-orange-950/20' 
                            : 'bg-zinc-950/40 border-zinc-900/60 hover:border-zinc-800'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-red-650 to-orange-400 flex items-center justify-center text-white font-black text-xs shadow-lg">
                            CHKR
                          </div>
                          <div>
                            <span className="text-[9.5px] font-black uppercase block text-white">Nine-Tails Sage</span>
                            <span className="text-[7.5px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5 block">
                              {isUnlocked ? 'Flames and orange swirl chakra' : 'Unlock: Collect Naruto Card'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[8px] font-mono uppercase font-black bg-zinc-950 px-2 py-1 rounded border border-zinc-900">
                          {isUnlocked ? (selectedCardBackSetting === 'chakra' ? 'Selected' : 'Equip') : '🔒 Lock'}
                        </span>
                      </button>
                    );
                  })()}
                </div>
              </div>

              {/* Success Notification Alert */}
              <AnimatePresence>
                {saveSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="bg-emerald-500 text-black border border-emerald-450 p-4 rounded-2xl flex items-center gap-2 font-mono text-[9px] uppercase font-black shadow-lg"
                  >
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Pilot mainframe updated! Settings successfully saved.</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Main Actions save */}
              <button
                onClick={handleSaveSettings}
                className="w-full py-4 bg-purple-500 hover:bg-purple-400 text-black font-black uppercase text-xs tracking-widest rounded-2xl transition-all shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Framework Config</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DIALOG/MODAL FOR PEER EXCHANGE TRADING */}
      <AnimatePresence>
        {activeFulfillTrade && (
          <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              className="bg-zinc-950 border border-zinc-900 rounded-[2.5rem] p-5 max-w-lg w-full shadow-2xl relative max-h-[90dvh] flex flex-col justify-between overflow-hidden"
            >
              {/* Close Button */}
              <button 
                onClick={() => {
                  setActiveFulfillTrade(null);
                  setSelectedTradeInCards([]);
                }}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                ✕
              </button>

              <div className="overflow-y-auto no-scrollbar space-y-4 pr-1 text-left">
                {/* Header info */}
                <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
                  <div className="p-1.5 rounded bg-purple-500/10 text-xs">🤝</div>
                  <div>
                    <h3 className="text-sm font-black uppercase text-white">Trade Exchange</h3>
                    <p className="text-[8.5px] font-mono text-zinc-550 uppercase tracking-wider">Trading with {activeFulfillTrade.sellerName}</p>
                  </div>
                </div>

                {/* Seller's Offer */}
                <div className="space-y-2">
                  <span className="text-[7.5px] font-mono text-zinc-550 uppercase tracking-widest block font-bold">You will receive</span>
                  <div className="grid grid-cols-2 gap-2">
                    {activeFulfillTrade.cards.map((card, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 bg-zinc-900/50 p-2 rounded-xl border border-zinc-900">
                        <img src={card.imageUrl} alt={card.title} className="w-9 h-9 rounded object-cover" referrerPolicy="no-referrer" />
                        <div>
                          <h4 className="text-[8px] sm:text-[9px] font-black text-white uppercase tracking-wide truncate max-w-[100px]">{card.title}</h4>
                          <span className="text-[6.5px] font-mono text-purple-400 uppercase">{card.rarity}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Asking Price details */}
                <div className="bg-purple-950/10 p-3.5 rounded-2xl border border-purple-500/10">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-zinc-400">Asking price:</span>
                    <span className="text-amber-400 font-bold">{activeFulfillTrade.askingPrice.toLocaleString()} Cache</span>
                  </div>
                </div>

                {/* Trade-In Options */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[7.5px] font-mono text-zinc-550 uppercase tracking-widest block font-bold">Add Trade-In Cards</span>
                    <span className="text-[8px] font-mono text-zinc-500">Offset Value: +{tradeInValuation.toLocaleString()} Cache</span>
                  </div>

                  {collection.length === 0 ? (
                    <div className="p-4 text-center bg-zinc-900/30 rounded-xl border border-zinc-900">
                      <p className="text-zinc-500 font-mono text-[8px] uppercase">No cards available for trade-in</p>
                    </div>
                  ) : (
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar max-h-24">
                      {collection.map(card => {
                        const isSelected = selectedTradeInCards.includes(card.id);
                        const metadata = getCardMetadata(card);
                        return (
                          <button
                            key={card.id}
                            onClick={() => handleToggleTradeInCard(card.id)}
                            className={`flex-shrink-0 w-20 p-1.5 rounded-lg border text-center transition-all relative flex flex-col items-center gap-1
                              ${isSelected 
                                ? 'bg-purple-500/10 border-purple-500' 
                                : 'bg-zinc-900/40 border-zinc-900 hover:border-zinc-800'}
                            `}
                          >
                            <img src={card.imageUrl} alt={card.title} className="w-12 h-10 rounded object-cover" referrerPolicy="no-referrer" />
                            <span className="text-[6.5px] font-black text-white truncate w-full">{card.title}</span>
                            <span className="text-[5.5px] font-mono text-zinc-500">+{metadata.sellValue}</span>

                            {isSelected && (
                              <div className="absolute top-0.5 right-0.5 bg-purple-500 text-black w-3 h-3 rounded-full flex items-center justify-center text-[7px] font-black">
                                ✓
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Final Exchange calculation */}
                <div className="bg-zinc-900 p-3 rounded-2xl border border-zinc-850 text-[9px] font-mono uppercase space-y-2">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Total Purchase Ask:</span>
                    <span>{activeFulfillTrade.askingPrice.toLocaleString()} Cache</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Trade-in Offset:</span>
                    <span className="text-emerald-400">-{tradeInValuation.toLocaleString()} Cache</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-zinc-800 pt-2 text-xs">
                    <span className="text-white">Remaining Cache Balance:</span>
                    <span className="text-amber-400">{(Math.max(0, activeFulfillTrade.askingPrice - tradeInValuation)).toLocaleString()} Cache</span>
                  </div>
                </div>

                {vibeCredits < Math.max(0, activeFulfillTrade.askingPrice - tradeInValuation) && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex gap-2 items-center text-[9px] text-red-400 uppercase font-mono">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Insufficient Cache balance to cover the difference!</span>
                  </div>
                )}
              </div>

              {/* Action Buttons footer */}
              <div className="flex gap-2.5 mt-5">
                <button
                  onClick={() => {
                    setActiveFulfillTrade(null);
                    setSelectedTradeInCards([]);
                  }}
                  className="flex-1 py-3 border border-zinc-800 hover:bg-zinc-900 rounded-xl font-black uppercase font-mono text-[9px] tracking-wider text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmFulfillTrade}
                  disabled={vibeCredits < Math.max(0, activeFulfillTrade.askingPrice - tradeInValuation)}
                  className={`flex-1 py-3 rounded-xl font-black uppercase font-mono text-[9px] tracking-widest transition-all active:scale-95 flex items-center justify-center gap-1.5
                    ${vibeCredits >= Math.max(0, activeFulfillTrade.askingPrice - tradeInValuation)
                      ? 'bg-purple-500 hover:bg-purple-400 text-black cursor-pointer shadow-lg shadow-purple-500/25'
                      : 'bg-zinc-900 text-zinc-650 cursor-not-allowed border border-zinc-850'}
                  `}
                >
                  Confirm Trade
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
