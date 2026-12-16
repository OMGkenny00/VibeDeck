
import { ImageCard } from '../types';

export const mockCards: ImageCard[] = [
  // Mythic (0-50 views)
  // Fix: Replaced 'sourceType' with 'source' and added 'mediaType' to satisfy ImageCard interface
  { id: 'm1', title: 'Lost Signal 001', creator: 'Null_Vector', views: 12, rarity: 'common', imageUrl: 'https://picsum.photos/seed/m1/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'm2', title: 'Void Glimpse', creator: 'Xeno', views: 45, rarity: 'common', imageUrl: 'https://picsum.photos/seed/m2/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'm3', title: 'Absolute Zero', creator: 'Cold_Eye', views: 8, rarity: 'common', imageUrl: 'https://picsum.photos/seed/m3/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'm4', title: 'Genesis Bloom', creator: 'Alpha', views: 31, rarity: 'common', imageUrl: 'https://picsum.photos/seed/m4/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'm5', title: 'Silent Archive', creator: 'The_Watcher', views: 2, rarity: 'common', imageUrl: 'https://picsum.photos/seed/m5/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },

  // Legendary (51-250 views)
  { id: 'l1', title: 'Neon Pulse', creator: 'Volt', views: 120, rarity: 'common', imageUrl: 'https://picsum.photos/seed/l1/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'l2', title: 'Crystal Flow', creator: 'Geode', views: 240, rarity: 'common', imageUrl: 'https://picsum.photos/seed/l2/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'l3', title: 'Iron Heart', creator: 'Forge', views: 180, rarity: 'common', imageUrl: 'https://picsum.photos/seed/l3/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'l4', title: 'Deep Horizon', creator: 'Abyss', views: 88, rarity: 'common', imageUrl: 'https://picsum.photos/seed/l4/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'l5', title: 'Eternal Flame', creator: 'Ember', views: 215, rarity: 'common', imageUrl: 'https://picsum.photos/seed/l5/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },

  // Rare (251-2500 views)
  { id: 'r1', title: 'Sunset Boulevard', creator: 'Goldie', views: 1200, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r1/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r2', title: 'Mountain Peak', creator: 'Summit', views: 2450, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r2/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r3', title: 'Oceanic Drift', creator: 'Wave', views: 600, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r3/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r4', title: 'Forest Whisper', creator: 'Leaf', views: 1800, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r4/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r5', title: 'Stone Age', creator: 'Cave', views: 2200, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r5/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r6', title: 'Desert Rose', creator: 'Sand', views: 950, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r6/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r7', title: 'Arctic Light', creator: 'Frost', views: 1100, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r7/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r8', title: 'Marshland', creator: 'Bog', views: 1400, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r8/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r9', title: 'Thunderhead', creator: 'Storm', views: 2300, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r9/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'r10', title: 'Golden Hour', creator: 'Flare', views: 400, rarity: 'common', imageUrl: 'https://picsum.photos/seed/r10/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },

  // Uncommon (2501-25000 views)
  { id: 'u1', title: 'City Lights', creator: 'Metro', views: 15000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u1/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u2', title: 'Highway Run', creator: 'Road', views: 8000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u2/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u3', title: 'Market Day', creator: 'Trade', views: 22000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u3/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u4', title: 'Quiet Street', creator: 'Walk', views: 5000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u4/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u5', title: 'Morning Coffee', creator: 'Bean', views: 12000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u5/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u6', title: 'Train Station', creator: 'Rail', views: 19000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u6/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u7', title: 'Park Bench', creator: 'Rest', views: 24000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u7/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u8', title: 'Rainy Window', creator: 'Drip', views: 6500, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u8/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u9', title: 'Skyline', creator: 'Tower', views: 17500, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u9/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },
  { id: 'u10', title: 'Subway Maze', creator: 'Tunnel', views: 3000, rarity: 'common', imageUrl: 'https://picsum.photos/seed/u10/1080/1920', sourceUrl: 'https://picsum.photos', mediaType: 'image', source: 'mock' },

  // Common (25000+ views)
  ...Array.from({ length: 30 }).map((_, i) => ({
    id: `c${i}`,
    title: `Generic Capture ${i + 1}`,
    creator: 'Public_Eye',
    views: 30000 + i * 5000,
    rarity: 'common' as const,
    imageUrl: `https://picsum.photos/seed/c${i}/1080/1920`,
    sourceUrl: 'https://picsum.photos',
    // Fix: Added missing mediaType and source properties for dynamically generated mock cards
    mediaType: 'image' as const,
    source: 'mock' as const
  }))
];
