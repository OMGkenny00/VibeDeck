import { ImageCard, Rarity } from './types';

/**
 * Generates deterministic, highly immersive Zenless Zone Zero (ZZZ) themed 
 * metadata for any digital meme card based on its ID and properties.
 */
export function getCardMetadata(card: ImageCard) {
  // Simple solid helper hash of the card's ID
  let hash = 0;
  const idStr = card.id || 'vibe-card';
  for (let i = 0; i < idStr.length; i++) {
    hash = idStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // 1. Generate 6-letter base serial like "A7K29F"
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let baseSerial = '';
  let tempHash = Math.abs(hash);
  for (let i = 0; i < 6; i++) {
    const idx = (tempHash + i) % chars.length;
    baseSerial += chars[idx];
    tempHash = Math.floor(tempHash / chars.length) || tempHash + 89;
  }
  
  // 2. Full Serial index padding like "#A7K29F019"
  // Take a deterministic index modulo 900 + 100 for a consistent 3 digit pad
  const indexPad = String((Math.abs(hash) % 899) + 100);
  const serialNumber = `${baseSerial}${indexPad}`;
  
  // 3. Discovery Date (FOUND) in YYYY.MM.DD format, safely seeded within year 2026
  const monthVal = (Math.abs(hash) % 12) + 1;
  const month = String(monthVal).padStart(2, '0');
  // Avoid month-length overflows by capping to 28 days
  const day = String((Math.abs(hash + 31) % 28) + 1).padStart(2, '0');
  const foundDate = `2026.${month}.${day}`;
  
  // 4. Trend System with positive energetic / negative subdued styling
  const isPositive = (Math.abs(hash) % 2) === 0;
  // Dynamic but stable realistic percentages
  const trendPercent = (Math.abs(hash >> 3) % 19) + 3; // 3% to 21%
  const trend = {
    isPositive,
    value: `${isPositive ? '▲' : '▼'} ${isPositive ? '+' : '-'}${trendPercent}%`
  };
  
  // 5. Pull Rate / Odds calculation
  let pullOdds = '1 : 12';
  let estValueRange = [40, 90]; // Common avg 65
  if (card.rarity === 'uncommon') {
    pullOdds = '1 : 35';
    estValueRange = [100, 220]; // Uncommon avg 160
  } else if (card.rarity === 'rare') {
    pullOdds = '1 : 120';
    estValueRange = [350, 700]; // Rare avg 525
  } else if (card.rarity === 'mythic') {
    pullOdds = '1 : 680';
    estValueRange = [1000, 2200]; // Mythic avg 1600
  } else if (card.rarity === 'legendary') {
    pullOdds = '1 : 18,000';
    estValueRange = [3000, 6000]; // Legendary avg 4500
  }

  // Deterministic estimated value points inside the range
  const premiumPoints = estValueRange[0] + (Math.abs(hash) % (estValueRange[1] - estValueRange[0]));

  // 6. Source representation (e.g., TENOR, INTERNET ARCHIVE)
  let rawSource = (card.source || 'internet').toLowerCase();
  let sourceLabel = 'SOURCE INTERNET ARCHIVE';
  if (rawSource.includes('nasa')) {
    sourceLabel = 'SOURCE NASA';
  } else if (rawSource.includes('tenor')) {
    sourceLabel = 'SOURCE TENOR';
  } else if (rawSource.includes('giphy')) {
    sourceLabel = 'SOURCE GIPHY';
  } else if (rawSource.includes('reddit')) {
    sourceLabel = 'SOURCE REDDIT';
  }

  // 7. Deterministic Pack classification
  const tag = (card.tags && card.tags[0]) ? card.tags[0].toLowerCase() : 'other';
  let packSource = 'Chaos Pack';
  
  if (Math.abs(hash) % 3 === 0) {
    packSource = 'Chaos Pack';
  } else {
    if (tag === 'funny') packSource = 'Funny Pack';
    else if (tag === 'wholesome') packSource = 'Wholesome Pack';
    else if (tag === 'gaming') packSource = 'Gaming Pack';
    else if (tag === 'animals') packSource = 'Animals Pack';
    else if (tag === 'aesthetic') packSource = 'Aesthetic Pack';
    else if (tag === 'programming') packSource = 'Programming Pack';
    else if (tag === 'naruto') packSource = 'Naruto Pack';
    else packSource = 'Chaos Pack';
  }
  
  return {
    baseSerial,
    serialNumber,
    foundDate,
    trend,
    pullOdds,
    estimatedValue: premiumPoints.toLocaleString() + ' CACHE',
    sellValue: premiumPoints,
    sourceLabel,
    packSource: tag === 'space' ? 'Deep Space Edition' : packSource
  };
}

/**
 * Automatically cleans and beautifies titles into highly readable,
 * premium collectible trading card labels using the actual description words.
 */
export function shortenTitle(title: string, tag?: string, cardId?: string): string {
  const meta = getCardMetadata({ id: cardId || title || 'vibe' } as any);
  return `ARTIFACT ${meta.serialNumber}`;
}

/**
 * Extract base card ID without instance suffix.
 */
export function getBaseCardId(id: string): string {
  if (!id) return '';
  return id.split('-inst-')[0];
}

function getFallbackTitle(tag?: string, cardId?: string): string {
  const activeTag = (tag || 'funny').toLowerCase();
  const list = FALLBACK_TITLES[activeTag] || FALLBACK_TITLES.funny;
  let hash = 0;
  const seed = cardId || 'vibe';
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % list.length;
  return list[idx];
}

function getFallbackTitleSuffix(tag?: string, cardId?: string): string {
  const activeTag = (tag || 'funny').toLowerCase();
  const list = FALLBACK_SUFFIXES[activeTag] || FALLBACK_SUFFIXES.funny;
  let hash = 0;
  const seed = cardId || 'vibe';
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % list.length;
  return list[idx];
}

const FALLBACK_TITLES: Record<string, string[]> = {
  programming: ["Source Code", "Syntax Flow", "Kernel Pulse", "Data Stream", "Git Commit", "Binary Signal"],
  gaming: ["Arcade Retro", "Level Boss", "Pixel Warrior", "Combo Break", "Respawn Point", "Mana Spark"],
  wholesome: ["Warm Heart", "Pure Bliss", "Cozy Glow", "Kind Soul", "Sweet Smile", "Joyful Light"],
  animals: ["Puppy Eyes", "Kitten Paw", "Critter Charm", "Feather Wing", "Animal Spark", "Nature Vibe"],
  aesthetic: ["Vapor Drift", "Neon Haze", "Pastel Dusk", "Prism Lens", "Dream Fade", "Static Glow"],
  anime: ["Kami Spirit", "Shonen Power", "Sakura Petal", "Senpai Vibe", "Mecha Core", "Waifu Heart"],
  naruto: ["Shinobi Will", "Chakra Swirl", "Leaf Shadow", "Kunai Strike", "Rasengan Path", "Fox Seal"],
  music: ["Beat Drop", "Tempo Wave", "Melody Echo", "Rhythm Loop", "Sonic Glow", "Decibel High"],
  tech: ["Silicon Link", "Quantum Chip", "Cyber Network", "Circuit Vector", "Holo Display", "Laser Stream"],
  sports: ["Apex Victory", "Sprint Velocity", "Arena Legend", "Active Reflex", "Trophy Chase", "Gold Ring"],
  cyberpunk: ["Netrunner Proxy", "Neon Circuit", "Street Glitch", "Dystopian Deck", "Virtual Horizon", "Helix Core"],
  crypto: ["Block Ledger", "Hash Stream", "Token Vault", "Coin Surge", "Yield Mint", "Bull Horizon"],
  scifi: ["Void Cruiser", "Warp Signal", "Stellar Orbit", "Cosmic Vortex", "Nebula Phase", "Astral Leap"],
  vintage: ["Analog Tape", "Nostalgia Lens", "Classic Roll", "Sepia Frame", "Aged Relic", "Antique Patina"],
  funny: ["Comedy Core", "Chuckle Node", "Giggle Wave", "Silly Spark", "Humor Byte", "Irony Loop"],
};

const FALLBACK_SUFFIXES: Record<string, string[]> = {
  programming: ["Source", "Syntax", "Kernel", "Flow", "Data", "Binary"],
  gaming: ["Retro", "Boss", "Pixel", "Combo", "Respawn", "Voxel"],
  wholesome: ["Heart", "Bliss", "Glow", "Soul", "Smile", "Light"],
  animals: ["Paw", "Kitten", "Pup", "Critter", "Vibe", "Charm"],
  aesthetic: ["Wave", "Neon", "Fade", "Dust", "Vibe", "Drift"],
  anime: ["Spirit", "Power", "Vibe", "Core", "Heart", "Manga"],
  naruto: ["Chakra", "Will", "Shadow", "Kunai", "Shinobi", "Fox"],
  music: ["Beat", "Tempo", "Wave", "Loop", "Echo", "Track"],
  tech: ["Link", "Chip", "Network", "Vector", "Display", "Stream"],
  sports: ["Apex", "Sprint", "Arena", "Gold", "Rival", "Burst"],
  cyberpunk: ["Proxy", "Circuit", "Glitch", "Deck", "Horizon", "Helix"],
  crypto: ["Block", "Ledger", "Token", "Coin", "Yield", "Bull"],
  scifi: ["Void", "Warp", "Stellar", "Vortex", "Nebula", "Astral"],
  vintage: ["Classic", "Nostalgia", "Relic", "Frame", "Analog", "Tape"],
  funny: ["Comedy", "Chuckle", "Giggle", "Spark", "Humor", "Vibe"],
};

export function getLevelAndProgress(cumulativeXp: number): {
  level: number;
  xpInCurrentLevel: number;
  xpRequiredForNext: number;
  progressPercent: number;
  isMaxed: boolean;
} {
  let tempXp = cumulativeXp;
  let level = 1;
  const maxLevel = 100;

  while (level < maxLevel) {
    const required = 1000 + (level - 1) * 200; // progressive difficulty scaling
    if (tempXp >= required) {
      tempXp -= required;
      level++;
    } else {
      break;
    }
  }

  const isMaxed = level >= maxLevel;
  const xpRequiredForNext = 1000 + (level - 1) * 200;
  const progressPercent = isMaxed ? 100 : Math.min(100, Math.floor((tempXp / xpRequiredForNext) * 100));

  return {
    level,
    xpInCurrentLevel: tempXp,
    xpRequiredForNext,
    progressPercent,
    isMaxed
  };
}


