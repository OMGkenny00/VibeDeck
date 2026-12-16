
import { Rarity, ImageCard, RarityBuckets, Pack } from '../types';

/**
 * Maps view counts to rarity levels based on the specific thresholds.
 */
export function rarityFromPopularity(views: number): Rarity {
  if (views <= 50) return 'mythic';
  if (views <= 250) return 'legendary';
  if (views <= 2500) return 'rare';
  if (views <= 25000) return 'uncommon';
  return 'common';
}

export function bucketByRarity(cards: ImageCard[]): RarityBuckets {
  const buckets: RarityBuckets = {
    common: [],
    uncommon: [],
    rare: [],
    legendary: [],
    mythic: [],
  };
  
  cards.forEach(card => {
    const actualRarity = rarityFromPopularity(card.views);
    const updatedCard = { ...card, rarity: actualRarity };
    
    if (buckets[actualRarity]) {
      buckets[actualRarity].push(updatedCard);
    }
  });
  
  return buckets;
}

/**
 * Builds a 10-card pack with the STRICT sequence and explicit displayIndex:
 * Index 0-4: 5 Commons
 * Index 5-6: 2 Uncommons
 * Index 7-8: 2 Rares
 * Index 9: 1 Wildcard (Mythic -> Legendary -> Rare)
 */
export function buildPackFromPool(pool: RarityBuckets, logToUiConsole?: (msg: string) => void): { pack: Pack; remaining: RarityBuckets } {
  const localBuckets: RarityBuckets = {
    common: [...pool.common],
    uncommon: [...pool.uncommon],
    rare: [...pool.rare],
    legendary: [...pool.legendary],
    mythic: [...pool.mythic],
  };

  const packCards: ImageCard[] = [];

  const drawOne = (rarity: Rarity): ImageCard | null => {
    const bucket = localBuckets[rarity];
    if (bucket && bucket.length > 0) {
      const idx = Math.floor(Math.random() * bucket.length);
      const [card] = bucket.splice(idx, 1);
      return card;
    }
    return null;
  };

  const drawAnyFallback = (): ImageCard | null => {
    const priorities: Rarity[] = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];
    for (const r of priorities) {
      const card = drawOne(r);
      if (card) return card;
    }
    return null;
  };

  // 1. Draw 5 COMMONS (Slots 0-4)
  for (let i = 0; i < 5; i++) {
    const card = drawOne('common') || drawAnyFallback();
    if (card) packCards.push(card);
  }

  // 2. Draw 2 UNCOMMONS (Slots 5-6)
  for (let i = 0; i < 2; i++) {
    const card = drawOne('uncommon') || drawAnyFallback();
    if (card) packCards.push(card);
  }

  // 3. Draw 2 RARES (Slots 7-8)
  for (let i = 0; i < 2; i++) {
    const card = drawOne('rare') || drawAnyFallback();
    if (card) packCards.push(card);
  }

  // 4. Draw 1 WILDCARD (Slot 9) - Probabilistic pull rates to introduce proper card variance
  const roll = Math.random() * 100;
  let wildcard: ImageCard | null = null;
  if (roll < 1.5) {
    // 1.5% chance of Mythic
    wildcard = drawOne('mythic') || drawOne('legendary') || drawOne('rare') || drawOne('uncommon') || drawAnyFallback();
  } else if (roll < 6.5) {
    // 5.0% chance of Legendary
    wildcard = drawOne('legendary') || drawOne('mythic') || drawOne('rare') || drawOne('uncommon') || drawAnyFallback();
  } else if (roll < 31.5) {
    // 25.0% chance of Rare
    wildcard = drawOne('rare') || drawOne('uncommon') || drawOne('legendary') || drawOne('mythic') || drawAnyFallback();
  } else {
    // 68.5% chance of Uncommon
    wildcard = drawOne('uncommon') || drawOne('rare') || drawOne('legendary') || drawOne('mythic') || drawAnyFallback();
  }
  
  if (wildcard) packCards.push(wildcard);

  // Validation
  if (packCards.length < 10) {
    if (logToUiConsole) logToUiConsole('PACK BUILD FAILED – not enough cards for 10‑card recipe');
    return { pack: { id: 'empty', cards: [] }, remaining: pool };
  }

  if (logToUiConsole) {
    logToUiConsole(
      `PACK BUILT len=${packCards.length} ` +
      `C=${packCards.filter(c => c.rarity === 'common').length} ` +
      `U=${packCards.filter(c => c.rarity === 'uncommon').length} ` +
      `R=${packCards.filter(c => c.rarity === 'rare').length} ` +
      `L=${packCards.filter(c => c.rarity === 'legendary').length} ` +
      `M=${packCards.filter(c => c.rarity === 'mythic').length}`
    );
  }

  // Assign FIXED displayIndex and unique instance ID to enforce 5-2-2-1 in the UI
  const finalSortedPack = packCards.map((card, index) => {
    const uniqueSuffix = `inst-${Math.random().toString(36).slice(2, 8)}`;
    return {
      ...card,
      id: card.id.includes('-inst-') ? card.id : `${card.id}-${uniqueSuffix}`,
      displayIndex: index,
    };
  });

  return {
    pack: {
      id: Math.random().toString(36).slice(2, 9),
      cards: finalSortedPack,
    },
    remaining: localBuckets,
  };
}
