
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic';

export type MemeTag = 'funny' | 'gaming' | 'wholesome' | 'programming' | 'animals' | 'aesthetic' | 'anime' | 'music' | 'tech' | 'sports' | 'cyberpunk' | 'crypto' | 'scifi' | 'vintage' | 'naruto' | 'space';

export interface ImageCard {
  id: string;
  title: string;
  creator: string;
  views: number;
  rarity: Rarity;
  imageUrl: string;
  sourceUrl: string;
  mediaType: 'image' | 'gif' | 'video';
  source: 'meme-api' | 'api-league' | 'archive' | 'mock' | 'reddit' | 'humorapi' | 'tenor' | 'nasa';
  tags?: MemeTag[];
  displayIndex?: number; // Used for absolute sequential reveal in pack
  searchQuery?: string; // Add temporary test query word field
  customName?: string; // Optional custom name from user
}

export interface Pack {
  id: string;
  cards: ImageCard[];
}

export interface RarityBuckets {
  common: ImageCard[];
  uncommon: ImageCard[];
  rare: ImageCard[];
  legendary: ImageCard[];
  mythic: ImageCard[];
}
