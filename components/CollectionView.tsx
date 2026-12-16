import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageCard, Rarity, MemeTag } from '../types';
import { Search, AlertCircle, X, ExternalLink, Flame, SlidersHorizontal } from 'lucide-react';
import { getCardMetadata, shortenTitle, getBaseCardId } from '../utils';
import CardView, { rarityConfig } from './CardView';

interface CollectionViewProps {
  collection: ImageCard[];
  onBackToExtract: () => void;
  onSellCard?: (cardId: string, sellAmount: number) => void;
  onRenameCard?: (cardId: string, newName: string) => void;
  activeColor?: string;
}

const RARITIES: (Rarity | 'all')[] = ['all', 'common', 'uncommon', 'rare', 'legendary', 'mythic'];
const CATEGORIES: (MemeTag | 'all')[] = ['all', 'funny', 'gaming', 'wholesome', 'programming', 'animals', 'aesthetic', 'anime', 'music', 'tech', 'sports'];

const tagCellStyles: Record<string, string> = {
  wholesome: 'bg-emerald-500/10 text-emerald-400 border-emerald-950/40',
  gaming: 'bg-pink-500/10 text-pink-400 border-pink-950/40',
  funny: 'bg-orange-500/10 text-orange-400 border-orange-950/40',
  programming: 'bg-cyan-500/10 text-cyan-400 border-cyan-950/40',
  animals: 'bg-amber-500/10 text-amber-400 border-amber-950/40',
  aesthetic: 'bg-purple-500/10 text-purple-400 border-purple-950/40',
  anime: 'bg-red-500/10 text-red-350 border-red-950/40',
  music: 'bg-teal-500/10 text-teal-400 border-teal-950/40',
  tech: 'bg-blue-500/10 text-blue-400 border-blue-950/40',
  sports: 'bg-red-500/10 text-red-400 border-red-950/40',
  all: 'bg-rose-500/10 text-rose-400 border-rose-950/40',
  other: 'bg-zinc-800/40 text-zinc-400 border-zinc-700/40',
};

interface CollectionCardCellProps {
  card: ImageCard;
  index: number;
  onClick: () => void;
  count?: number;
}

const CollectionCardCell: React.FC<CollectionCardCellProps> = ({ card, index, onClick, count }) => {
  const config = rarityConfig[card.rarity] || rarityConfig.common;
  const meta = getCardMetadata(card);

  const [mediaUrl, setMediaUrl] = useState(card.imageUrl);
  const [isVideofied, setIsVideofied] = useState(card.mediaType === 'video');

  React.useEffect(() => {
    setMediaUrl(card.imageUrl);
    setIsVideofied(card.mediaType === 'video');
  }, [card.imageUrl, card.mediaType]);

  return (
    <motion.div
      key={card.id + '-' + index}
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.22 }}
      whileHover={{ y: -6, scale: 1.03 }}
      onClick={onClick}
      className={`relative aspect-[1/1.6] rounded-[2rem] border overflow-hidden cursor-pointer bg-[#050508] p-[1.5px] transition-all duration-300 ${config.borderColor} ${config.glow} group flex flex-col justify-between
        ${card.rarity === 'mythic' ? 'animate-[mythicGlow_5s_infinite_ease-in-out]' : ''}
        ${card.rarity === 'legendary' ? 'animate-[legendaryPulse_3.5s_infinite_ease-in-out]' : ''}
      `}
    >
      {/* Accent frame details based on rarity (Ensures instant visual spotting) */}
      {card.rarity === 'rare' && (
        <div className="absolute top-2 left-0 w-4 h-4 bg-gradient-to-br from-[#00E5FF]/20 to-transparent pointer-events-none z-30 [clip-path:polygon(0_0,100%_0,0_100%)]" />
      )}
      {card.rarity === 'legendary' && (
        <>
          <div className="absolute inset-0.5 border border-amber-400/30 rounded-[1.95rem] pointer-events-none z-30" />
          <div className="absolute top-2.5 left-2.5 w-1.5 h-1.5 bg-amber-400 rounded-sm pointer-events-none z-30 animate-pulse" />
          <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-amber-400 rounded-sm pointer-events-none z-30 animate-pulse" />
          {/* Subtle slow metallic glimmer */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-300/10 to-transparent pointer-events-none z-25 mix-blend-color-dodge animate-[sweep_4.5s_infinite_ease-in-out]" />
        </>
      )}
      {card.rarity === 'mythic' && (
        <>
          <div className="absolute inset-0.5 border border-dashed border-[#FF007F]/40 rounded-[1.95rem] pointer-events-none z-30 animate-pulse" />
          <div className="absolute top-2.5 left-2.5 w-2 h-0.5 bg-[#FF007F] pointer-events-none z-30 animate-ping" />
          <div className="absolute top-2.5 right-2.5 w-2 h-0.5 bg-[#FF007F] pointer-events-none z-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF007F]/5 via-purple-500/5 to-[#00E5FF]/5 pointer-events-none mix-blend-color-dodge z-20" />
          <div className="absolute inset-x-0 bottom-4 overflow-hidden z-25 pointer-events-none h-12">
            <div className="absolute w-1 h-1 bg-[#FF007F] rounded-full bottom-2 left-4" style={{ animation: 'floatingSpecs 2.5s infinite linear' }} />
            <div className="absolute w-1 h-1 bg-[#00E5FF] rounded-full bottom-6 right-6" style={{ animation: 'floatingSpecs 3s infinite linear 0.5s' }} />
          </div>
        </>
      )}

      {/* Image Panel (Redesigned: High density ~73% area) */}
      <div className="w-full h-[73%] bg-[#020203] rounded-t-[1.8rem] overflow-hidden relative flex items-center justify-center border-b border-zinc-900/50">
        {card.rarity === 'uncommon' && (
          <div className="absolute top-2 left-2 w-2.5 h-2.5 border-t-2 border-l-2 border-[#D2F53E] pointer-events-none z-30" />
        )}
        {isVideofied ? (
          <video
            src={mediaUrl}
            className="w-full h-full object-contain group-hover:scale-105 duration-500 transition-transform"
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
            className="w-full h-full object-contain group-hover:scale-105 duration-500 transition-transform"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => {
              setMediaUrl(`https://picsum.photos/seed/${card.id}/800/1000`);
            }}
          />
        )}
        
        {/* Shadow blend at the bottom of inside the image area */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#050508] to-transparent pointer-events-none z-10" />

        {/* Upper Left Rarity Badge */}
        <div className="absolute top-3 left-3 z-15 flex flex-col items-start gap-1">
          <span className={`inline-block px-1.5 py-0.5 rounded-md text-[6.5px] font-black uppercase tracking-widest bg-zinc-950/95 border ${config.borderColor} ${config.textColor} leading-none`}>
            ◢ {config.name}
          </span>
          {count && count > 1 && (
            <span className="inline-block px-1.5 py-0.5 rounded-md text-[7px] font-black uppercase tracking-wider bg-amber-500 text-zinc-950 shadow-[0_0_12px_rgba(242,158,11,0.6)] leading-none animate-[pulse_2.5s_infinite_ease-in-out]">
              x{count} Owned
            </span>
          )}
        </div>

        {/* Upper Right Serial Code */}
        <div className="absolute top-3.5 right-3.5 font-mono text-[6px] text-zinc-500 font-bold select-none z-15 tracking-widest">
          #{meta.baseSerial}
        </div>
      </div>

      {/* Info Compartment: Category, Title and Metadata (compact, no empty space) */}
      <div className="flex-grow p-2.5 bg-zinc-950/20 flex flex-col justify-between rounded-b-[1.8rem] min-h-0">
        {/* Category directly below image */}
        <div className="flex justify-between items-center leading-none">
          <span className={`px-1.5 py-0.5 border rounded-md text-[6px] sm:text-[6.5px] font-black uppercase tracking-[0.2em] ${card.tags && card.tags.length > 0 ? (tagCellStyles[card.tags[0]] || tagCellStyles.other) : tagCellStyles.other}`}>
            {card.tags && card.tags.length > 0 ? card.tags[0] : 'ARTIST'}
          </span>
          <span className="text-[5.5px] sm:text-[6.5px] font-mono tracking-widest text-zinc-500 uppercase select-none">[ TAP TO FLIP ]</span>
        </div>

        {/* Title below category (DESCRIPTIVE AUTOMATIC SHORTENING) */}
        <div className="my-[1px] text-left">
          <h5 className="text-[9px] sm:text-[10px] font-black text-white truncate leading-tight uppercase">
            {shortenTitle(card.title, card.tags?.[0], card.id)}
          </h5>
        </div>

        {/* Metadata section (Views, Trend, Est Value) at bottom */}
        <div className="grid grid-cols-3 gap-0.5 pt-1 border-t border-zinc-900/40 font-mono text-[6.5px] leading-none">
          <div className="text-left">
            <span className="text-zinc-650 font-bold uppercase block text-[4.5px] sm:text-[5px]">VIEWS</span>
            <span className="text-zinc-400 font-bold truncate block">{card.views.toLocaleString()}</span>
          </div>
          <div className="text-left">
            <span className="text-zinc-650 font-bold uppercase block text-[4.5px] sm:text-[5px]">TREND</span>
            <span className={`font-bold ${meta.trend.isPositive ? 'text-[#00FF88]' : 'text-zinc-500'}`}>
              {meta.trend.value}
            </span>
          </div>
          <div className="text-right">
            <span className="text-zinc-650 font-bold uppercase block text-[4.5px] sm:text-[5px]">EST. VALUE</span>
            <span className="text-[#D2F53E] font-bold truncate block">
              {meta.estimatedValue}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const CollectionView: React.FC<CollectionViewProps> = ({ collection, onBackToExtract, onSellCard, onRenameCard, activeColor }) => {
  const [search, setSearch] = useState('');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<MemeTag | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'rarity' | 'views'>('newest');
  const [showRepeatsOnly, setShowRepeatsOnly] = useState<boolean>(false);
  const [activeDetailCard, setActiveDetailCard] = useState<ImageCard | null>(null);
  
  // States for dynamic artifact renaming
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  
  // Custom double-face flippable toggle inside the details modal
  const [isDetailFlipped, setIsDetailFlipped] = useState(false);

  // Advanced toggles for filter panel to match mockup
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Pagination limit for rendering optimization (avoids crash for 400+ cards)
  const [visibleLimit, setVisibleLimit] = useState(24);

  // Reset pagination limit when active filters change to maintain top speed
  React.useEffect(() => {
    setVisibleLimit(24);
  }, [search, selectedRarity, selectedCategory, sortBy, showRepeatsOnly]);

  // Group collection by base card ID to detect counts of repeats
  const groupedList = useMemo(() => {
    const groups: Record<string, { card: ImageCard; count: number }> = {};
    collection.forEach(card => {
      const baseId = getBaseCardId(card.id);
      if (!groups[baseId]) {
        groups[baseId] = { card, count: 0 };
      }
      groups[baseId].count += 1;
    });
    return Object.values(groups);
  }, [collection]);

  const totalRepeatsCount = useMemo(() => {
    return groupedList.reduce((acc, item) => acc + (item.count > 1 ? item.count - 1 : 0), 0);
  }, [groupedList]);

  // Filtered and sorted collection
  const filteredCollection = useMemo(() => {
    let result = [...groupedList];

    // Search query matching
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        item => item.card.title.toLowerCase().includes(q) || (item.card.creator && item.card.creator.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(item => {
        if (!item.card.tags || item.card.tags.length === 0) {
          return selectedCategory === 'other';
        }
        return item.card.tags.includes(selectedCategory);
      });
    }

    // Rarity filter
    if (selectedRarity !== 'all') {
      result = result.filter(item => item.card.rarity === selectedRarity);
    }

    // Repeats only filter
    if (showRepeatsOnly) {
      result = result.filter(item => item.count > 1);
    }

    // Sorting
    const rarityValue: Record<Rarity, number> = {
      common: 1,
      uncommon: 2,
      rare: 3,
      legendary: 4,
      mythic: 5,
    };

    if (sortBy === 'newest') {
      result.sort((a, b) => {
        const indexA = collection.findLastIndex(c => getBaseCardId(c.id) === getBaseCardId(a.card.id));
        const indexB = collection.findLastIndex(c => getBaseCardId(c.id) === getBaseCardId(b.card.id));
        return indexB - indexA;
      });
    } else if (sortBy === 'rarity') {
      result.sort((a, b) => rarityValue[b.card.rarity] - rarityValue[a.card.rarity]);
    } else if (sortBy === 'views') {
      result.sort((a, b) => b.card.views - a.card.views);
    }

    return result;
  }, [collection, groupedList, search, selectedCategory, selectedRarity, sortBy, showRepeatsOnly]);

  // Statistics
  const stats = useMemo(() => {
    const total = collection.length;
    const rareCount = collection.filter(c => ['rare', 'legendary', 'mythic'].includes(c.rarity)).length;
    return { total, rareCount };
  }, [collection]);

  return (
    <div className="absolute inset-0 overflow-y-auto max-w-md mx-auto px-4 py-6 text-zinc-100 flex flex-col no-scrollbar pb-28">
      <style>{`
        @keyframes detailSweep {
          0% { transform: translate(-100%, -100%) rotate(-45deg); opacity: 0; }
          15% { opacity: 0.6; }
          85% { opacity: 0.6; }
          100% { transform: translate(150%, 150%) rotate(-45deg); opacity: 0; }
        }
      `}</style>

      {/* Upper Navigation Header */}
      <div className="flex flex-col mb-4 flex-shrink-0 text-left">
        <span className="text-[8px] font-mono font-black tracking-[0.25em] uppercase" style={{ color: activeColor || '#00F9C4' }}>SECURE CARD ARCHIVE</span>
        <span className="text-[7px] font-mono font-bold text-zinc-500 uppercase tracking-widest mt-0.5">VIEW & MANAGE YOUR DISCOVERED DIGITAL MEMES</span>
      </div>

      {/* Header and Back navigation */}
      <div className="flex flex-col mb-6">
        
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-black tracking-wider uppercase text-white leading-none">COLLECTION</h2>
            <p className="text-zinc-500 text-[10px] font-mono tracking-widest mt-1.5 uppercase font-bold">{stats.total} CARDS • 24 SETS</p>
          </div>
          
          <div className="text-right text-[10px] font-mono text-zinc-500 font-bold bg-zinc-950/80 border border-zinc-900/60 px-3 py-1.5 rounded-full">
            <span style={{ color: activeColor || '#00F9C4' }}>{stats.rareCount}</span> HIGH-TIER
          </div>
        </div>
      </div>

      {/* Modern Filter and search bar following mockup */}
      <div className="flex flex-col gap-4 mb-6">
        {/* Search input with toggle filters button */}
        <div className="flex gap-2 items-center">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input
              id="search-collection-input"
              type="text"
              placeholder="Search cards, sets, or themes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl py-3.5 pl-11 pr-11 text-xs font-medium text-white placeholder-zinc-700 focus:outline-none focus:border-zinc-800 transition-colors"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          
          <button
            onClick={() => setShowAdvancedFilters(prev => !prev)}
            className={`w-12 h-12 rounded-2xl bg-zinc-950 border flex items-center justify-center transition-all duration-200 shrink-0
              ${showAdvancedFilters 
                ? 'border-[#00F9C4] text-[#00F9C4] shadow-[0_0_12px_rgba(0,249,196,0.15)] bg-[#00F9C4]/5' 
                : 'border-zinc-900 text-zinc-500 hover:text-zinc-300 hover:border-zinc-800'
              }
            `}
            title="Toggle advanced sorting & rarity filters"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Category horizontal scrolling pills - exactly matching mockup design */}
        <div className="relative -mx-4 overflow-hidden select-none">
          <div className="flex gap-2 overflow-x-auto pb-1 px-4 no-scrollbar scroll-smooth">
            {CATEGORIES.map(cat => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all duration-200
                    ${isSelected 
                      ? 'bg-[#00F9C4] text-black border-[#00F9C4] shadow-[0_4px_12px_rgba(0,249,196,0.3)] font-extrabold' 
                      : 'bg-zinc-900/60 text-zinc-500 border-zinc-800/50 hover:text-zinc-300 hover:bg-zinc-850 hover:border-zinc-700'
                    }
                  `}
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Collapsable advanced sorting & rarity class section */}
        <AnimatePresence>
          {showAdvancedFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden bg-zinc-950 rounded-2xl border border-zinc-900 p-4 space-y-4"
            >
              {/* Sorting and repeats toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-[9px] font-black uppercase text-zinc-600 tracking-wider text-left block">Sort by:</span>
                  <div className="flex bg-black/40 rounded-xl p-1 border border-zinc-900/50">
                    {(['newest', 'rarity', 'views'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setSortBy(mode)}
                        className={`flex-1 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors
                          ${sortBy === mode ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'}
                        `}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] font-black uppercase text-zinc-600 tracking-wider text-left block">Duplicates:</span>
                  <div className="flex bg-black/40 rounded-xl p-1 border border-zinc-900/50">
                    <button
                      type="button"
                      onClick={() => setShowRepeatsOnly(false)}
                      className={`flex-1 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors
                        ${!showRepeatsOnly ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-350'}
                      `}
                    >
                      Show All
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRepeatsOnly(true)}
                      className={`flex-1 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors
                        ${showRepeatsOnly ? 'bg-rose-950/45 text-rose-400 border border-rose-900/40 font-bold' : 'text-zinc-500 hover:text-zinc-350'}
                      `}
                    >
                      Repeats ({totalRepeatsCount})
                    </button>
                  </div>
                </div>
              </div>

              {/* Rarity filter classes */}
              <div className="space-y-1.5 pt-2 border-t border-zinc-900/40">
                <span className="text-[9px] font-black uppercase text-zinc-600 tracking-widest text-left block">Rarity Class:</span>
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {RARITIES.map(rar => {
                    const configStyle = rar !== 'all' ? rarityConfig[rar] : null;
                    const isSelected = selectedRarity === rar;
                    return (
                      <button
                        key={rar}
                        onClick={() => setSelectedRarity(rar)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors
                          ${isSelected 
                            ? 'bg-zinc-900 text-white border border-zinc-800 shadow-md' 
                            : 'bg-black/20 text-zinc-500 border-transparent hover:text-zinc-200'
                          }
                        `}
                        style={{
                          color: isSelected && configStyle ? configStyle.textColor : undefined
                        }}
                      >
                        {rar === 'all' ? 'All Classes' : (configStyle?.name || rar)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid of cards */}
      {filteredCollection.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-zinc-900 rounded-[2.5rem] my-4">
          <AlertCircle className="w-8 h-8 text-zinc-700 mb-3" />
          <h4 className="text-white font-black text-sm uppercase tracking-wider">No matching extraction items</h4>
          <p className="text-zinc-600 text-xs max-w-sm mt-1 leading-relaxed text-center">
            {collection.length === 0 
              ? 'Unlock encrypted packs from the Extraction deck to register digital artifacts in your secure log database.' 
              : 'Adjust category filters or modify the search term to examine other synced archive cells.'}
          </p>
          {collection.length === 0 && (
            <button 
              onClick={onBackToExtract}
              className="mt-6 bg-white text-black font-black text-[10px] uppercase tracking-[0.2em] px-6 py-3 rounded-xl hover:bg-zinc-200 active:scale-95 transition-all"
            >
              Boot extraction protocol
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pb-4">
            {filteredCollection.slice(0, visibleLimit).map((item, index) => (
              <CollectionCardCell
                key={item.card.id + '-' + index}
                card={item.card}
                count={item.count}
                index={index}
                onClick={() => {
                  setIsDetailFlipped(false);
                  setActiveDetailCard(item.card);
                }}
              />
            ))}
          </div>

          {/* Glowing futuristic sync loader button to safely load next batches */}
          {visibleLimit < filteredCollection.length && (
            <div className="flex justify-center mt-6 mb-12">
              <button
                onClick={() => setVisibleLimit(prev => Math.min(prev + 24, filteredCollection.length))}
                className="bg-zinc-950/80 border border-zinc-800 hover:border-zinc-750 text-white text-[10px] font-black uppercase tracking-[0.25em] px-8 py-4 rounded-xl hover:bg-zinc-900 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.02)] hover:shadow-[0_0_35px_rgba(255,255,255,0.15)]"
              >
                ▲ SYNC NEXT {Math.min(24, filteredCollection.length - visibleLimit)} / {filteredCollection.length - visibleLimit} ENTRIES
              </button>
            </div>
          )}
        </>
      )}

      {/* OVERLAY GLASS DETAIL PANEL (Popup Modal with interactive 3D Flip - matches CARD REVEAL stage exactly) */}
      <AnimatePresence>
        {activeDetailCard && (
          <div className="fixed inset-0 bg-black/95 z-[1100] flex flex-col items-center overflow-y-auto p-4 pt-12 pb-16 backdrop-blur-xl animate-in fade-in duration-300 overscroll-contain">
            {/* Top clean navigation bar with a simple close button */}
            <div className="w-full max-w-[340px] xs:max-w-[380px] sm:max-w-[420px] flex justify-end mb-6 z-20">
              <button
                id="close-card-detail"
                onClick={() => setActiveDetailCard(null)}
                className="text-zinc-500 hover:text-white transition-colors text-[10px] sm:text-xs font-black tracking-[0.3em] uppercase flex items-center gap-1.5 cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            {/* Immersive 3D Stage of CardView - identical dimensions and styling as the opening reveal stage */}
            <div className="relative w-[280px] xs:w-[315px] sm:w-[350px] md:w-[385px] h-[490px] xs:h-[550px] sm:h-[610px] md:h-[675px] flex items-center justify-center animate-in fade-in zoom-in-95 duration-500" style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}>
              <CardView
                card={activeDetailCard}
                onReveal={() => {}}
                isTop={true}
                stackIndex={0}
                startFlipped={false}
              />
            </div>

            {/* Options Underneath Card */}
            <div className="w-full max-w-[280px] xs:max-w-[315px] sm:max-w-[350px] md:max-w-[385px] mt-4 sm:mt-6 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center font-mono text-[9px] text-zinc-400 uppercase tracking-[0.2em] flex items-center justify-center gap-2 bg-zinc-950/60 py-2 border border-zinc-900 rounded-xl">
                 <Flame className="w-3.5 h-3.5 text-amber-500" />
                 <span>REDEEM VALUE: <strong className="text-amber-400 font-extrabold">{getCardMetadata(activeDetailCard).sellValue} CACHE</strong></span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 pb-1">
                <button
                  onClick={() => {
                    const sellVal = getCardMetadata(activeDetailCard).sellValue;
                    if (onSellCard) {
                      onSellCard(activeDetailCard.id, sellVal);
                      setActiveDetailCard(null); // Close detail modal
                    }
                  }}
                  className="bg-zinc-950 hover:bg-rose-950/20 border border-zinc-900 hover:border-rose-500/30 text-rose-400 font-bold text-[8.5px] uppercase tracking-wider py-2.5 rounded-lg transition-all cursor-pointer text-center active:scale-95 flex items-center justify-center gap-1"
                >
                  Sell
                </button>
                <button
                  onClick={() => {
                    // Trade does nothing for now as per instructions
                  }}
                  className="bg-zinc-950 border border-zinc-900 text-zinc-500 font-bold text-[8.5px] uppercase tracking-wider py-2.5 rounded-lg transition-all hover:bg-zinc-900 active:scale-95 cursor-pointer text-center"
                >
                  Trade
                </button>
                <button
                  onClick={() => {
                    setIsRenaming(true);
                    setRenameInput(activeDetailCard.customName || shortenTitle(activeDetailCard.title, activeDetailCard.tags?.[0], activeDetailCard.id));
                  }}
                  className="bg-zinc-950 hover:bg-indigo-950/20 border border-zinc-900 hover:border-indigo-500/30 text-indigo-400 font-bold text-[8.5px] uppercase tracking-wider py-2.5 rounded-lg transition-all cursor-pointer text-center active:scale-95 flex items-center justify-center gap-1"
                >
                  Rename
                </button>
              </div>

              {/* Collapsible Rename Input box */}
              <AnimatePresence>
                {isRenaming && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden space-y-2 bg-zinc-950/80 p-3 border border-zinc-900 rounded-xl"
                  >
                    <label className="text-[7.5px] font-mono font-black text-zinc-500 uppercase tracking-widest block text-left">
                      Custom Name Choice
                    </label>
                    <div className="flex gap-2 items-stretch h-9">
                      <input
                        type="text"
                        autoFocus
                        value={renameInput}
                        onChange={(e) => setRenameInput(e.target.value)}
                        onFocus={(e) => {
                          const target = e.target;
                          setTimeout(() => {
                            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }, 300);
                        }}
                        onTouchStart={(e) => e.stopPropagation()}
                        style={{ WebkitUserSelect: 'text', userSelect: 'text' }}
                        placeholder="Enter choice name..."
                        className="flex-grow bg-zinc-900 border border-zinc-850 focus:border-indigo-500/50 rounded-lg px-3 h-full text-xs text-white placeholder-zinc-650 focus:outline-none transition-all select-text pointer-events-auto"
                        maxLength={26}
                      />
                      <button
                        onClick={() => {
                          if (onRenameCard && renameInput.trim()) {
                            onRenameCard(activeDetailCard.id, renameInput.trim());
                            setActiveDetailCard(prev => prev ? { ...prev, customName: renameInput.trim() } : null);
                          }
                          setIsRenaming(false);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-bold px-3 h-full rounded-lg uppercase tracking-wider transition-all active:scale-95 cursor-pointer shrink-0 flex items-center justify-center"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setIsRenaming(false)}
                        className="bg-zinc-900 hover:bg-zinc-850 text-zinc-400 text-[9px] font-bold px-3 h-full rounded-lg uppercase tracking-wider transition-all active:scale-95 cursor-pointer border border-zinc-850 shrink-0 flex items-center justify-center"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
