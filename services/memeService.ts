
import { ImageCard, Rarity, MemeTag } from '../types';
import { fetchArchiveByKeyword } from './archiveService';

// --- Throttling and Budgeting Logic ---
let lastRequestTime = 0;
const MIN_DELAY_MS = 500; // 2 req/sec max
let externalRequestCount = 0;
const MAX_REQUESTS_PER_SESSION = 200;

// Internal cache for pool results (TTL: 5 minutes)
const poolCache: Record<string, { cards: ImageCard[]; timestamp: number }> = {};

/**
 * Ensures a minimum delay between network requests.
 */
async function throttledFetch(input: RequestInfo, init?: RequestInit) {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_DELAY_MS) {
    await new Promise(res => setTimeout(res, MIN_DELAY_MS - elapsed));
  }
  lastRequestTime = Date.now();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 4000); // 4-second timeout limit for all stream requests

  try {
    const response = await fetch(input, { ...init, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * Wraps fetch with session-level request caps and global throttling.
 */
export async function guardedFetch(url: string, init?: RequestInit, log?: (m: string) => void) {
  if (externalRequestCount >= MAX_REQUESTS_PER_SESSION) {
    if (log) log('GUARD: Session request cap reached');
    throw new Error('Request cap reached');
  }
  externalRequestCount++;
  return throttledFetch(url, init);
}

const TAG_SUBREDDITS: Record<MemeTag, string[]> = {
  funny: ['memes', 'dankmemes'],
  gaming: ['gamingmemes', 'gaming'],
  wholesome: ['wholesomememes'],
  programming: ['ProgrammerHumor', 'codingmemes'],
  animals: ['aww', 'cats', 'dogs'],
  aesthetic: ['vaporwaveaesthetic', 'aestheticwallpapers'],
  anime: ['animemes', 'anime'],
  music: ['musicmemes', 'music'],
  tech: ['technology', 'techsupportgore', 'softwaregore'],
  sports: ['sports', 'SportsMemes'],
  cyberpunk: ['cyberpunk', 'cyberpunk_aesthetic', 'Edgerunners'],
  crypto: ['cryptocurrencymemes', 'dogecoin'],
  scifi: ['space', 'scifi'],
  space: [],
  vintage: ['oldschoolcool', 'retro'],
  naruto: ['dankruto', 'narutomemes', 'naruto', 'Boruto'],
};

// --- API Fetchers ---

async function fetchRedditCategoryPool(tag: MemeTag, targetCount: number, log: (m: string) => void): Promise<ImageCard[]> {
  log(`REDDIT: start tag=${tag} target=${targetCount}`);
  const subreddits = TAG_SUBREDDITS[tag] ?? ['memes'];
  const perSubreddit = Math.max(20, Math.ceil(targetCount / subreddits.length));
  const results: ImageCard[] = [];

  for (const sub of subreddits) {
    try {
      const response = await guardedFetch(`https://www.reddit.com/r/${sub}/hot.json?limit=${perSubreddit * 2}`, undefined, log);
      if (!response.ok) {
        log(`REDDIT: sub r/${sub} HTTP ${response.status}`);
        continue;
      }
      
      const data = await response.json();
      const entries = data.data.children || [];
      let countBefore = results.length;

      for (const entry of entries) {
        const item = entry.data;
        if (!item.url || item.is_video || item.over_18) continue;
        
        const url = item.url.toLowerCase();
        const isImage = url.endsWith('.jpg') || url.endsWith('.png') || url.endsWith('.webp') || url.endsWith('.gif');
        if (!isImage) continue;

        results.push({
          id: `reddit-${item.id}`,
          title: item.title,
          creator: `r/${sub}`,
          views: item.ups || item.score || 0,
          rarity: 'common' as Rarity,
          imageUrl: item.url,
          sourceUrl: `https://reddit.com${item.permalink}`,
          mediaType: url.endsWith('.gif') ? 'gif' : 'image',
          source: 'reddit',
          tags: [tag]
        });

        if (results.length >= targetCount) break;
      }
      log(`REDDIT: +${results.length - countBefore} from r/${sub}`);
      if (results.length >= targetCount) break;
    } catch (e: any) {
      log(`REDDIT: error r/${sub} - ${e.message}`);
      continue;
    }
  }
  return results;
}

export async function fetchMemeApiMemes(count: number, tag: MemeTag | 'all', log: (m: string) => void): Promise<ImageCard[]> {
  const subs = (tag === 'all' || tag === 'funny'
    ? ['memes', 'dankmemes', 'me_irl', 'wholesomememes']
    : TAG_SUBREDDITS[tag] ?? ['memes']).slice(0, 4);
  // Ask every subreddit for this theme, so a short one never needs filler
  const perSub = Math.min(50, Math.max(20, Math.ceil(count / subs.length)));
  log(`MEME-API: start tag=${tag} subs=${subs.join(',')}`);

  const batches = await Promise.all(subs.map(async (sub): Promise<ImageCard[]> => {
    try {
      const res = await guardedFetch(`https://meme-api.com/gimme/${sub}/${perSub}`, undefined, log);
      if (!res.ok) {
        log(`MEME-API: r/${sub} HTTP ${res.status}`);
        return [];
      }
      const data = await res.json();
      return (data.memes || [])
        .filter((m: any) => !m.nsfw && !m.spoiler && m.url && m.postLink)
        .map((m: any): ImageCard => ({
          id: `ma-${m.postLink.split('/').pop()}`,
          title: m.title || 'Artifact',
          creator: `r/${m.subreddit}`,
          views: m.ups || 0,
          rarity: 'common',
          imageUrl: m.url,
          sourceUrl: m.postLink,
          mediaType: m.url.toLowerCase().endsWith('.gif') ? 'gif' : 'image',
          source: 'meme-api',
          tags: [tag === 'all' ? 'funny' : tag],
        }));
    } catch (e: any) {
      log(`MEME-API: r/${sub} - ${e.message}`);
      return [];
    }
  }));
  return batches.flat();
}

export async function fetchHumorApiMemes(count: number, tag: MemeTag | 'all', log: (m: string) => void): Promise<ImageCard[]> {
  const HUMOR_API_KEY = process.env.HUMOR_API_KEY;
  if (!HUMOR_API_KEY) return [];

  const query = tag === 'all' ? 'meme' : tag;
  const url = `https://api.humorapi.com/memes/search?api-key=${HUMOR_API_KEY}&number=${count}&keywords=${encodeURIComponent(query)}`;

  log(`HUMORAPI: start query=${query} count=${count}`);

  try {
    const res = await guardedFetch(url, undefined, log);
    if (!res.ok) {
      log(`HUMORAPI: HTTP ${res.status}`);
      return [];
    }
    const data = await res.json();
    const memes = data.memes || [];
    const mapped = memes.map((m: any): ImageCard => ({
      id: `humor-${m.id}`,
      title: m.title || 'Artifact',
      creator: 'humorapi',
      views: m.upvotes || Math.floor(Math.random() * 50000),
      rarity: 'common',
      imageUrl: m.url,
      sourceUrl: m.url,
      mediaType: 'image',
      source: 'humorapi',
      tags: [tag === 'all' ? 'funny' : (tag as MemeTag)],
    }));
    log(`HUMORAPI: got ${mapped.length} items`);
    return mapped;
  } catch (e: any) {
    log(`HUMORAPI: error - ${e.message}`);
    return [];
  }
}

// Deep Space Edition: real NASA imagery (free, no API key).
const SPACE_QUERIES = ['nebula', 'galaxy', 'saturn', 'jupiter', 'astronaut spacewalk', 'aurora from space', 'mars surface', 'hubble', 'webb telescope', 'earthrise'];

async function fetchSpacePool(log: (m: string) => void): Promise<ImageCard[]> {
  const queries = [...SPACE_QUERIES].sort(() => 0.5 - Math.random()).slice(0, 3);
  const batches = await Promise.all(queries.map(async (q) => {
    try {
      const res = await guardedFetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&page_size=60`, undefined, log);
      if (!res.ok) return [];
      const data = await res.json();
      return (data.collection?.items || []) as any[];
    } catch (e: any) {
      log(`NASA: ${e.message} for "${q}"`);
      return [];
    }
  }));

  const seen = new Set<string>();
  const items = batches.flat().filter((item) => {
    const id = item.data?.[0]?.nasa_id;
    const thumb = item.links?.[0]?.href;
    if (!id || !thumb || seen.has(id)) return false;
    seen.add(id);
    return true;
  }).sort(() => 0.5 - Math.random());

  if (items.length < 20) throw new Error('NASA image library is unreachable. Try again in a moment.');

  return items.map((item, i): ImageCard => {
    const info = item.data[0];
    const thumb: string = item.links[0].href;
    // Fixed spread so every pool can fill all rarity slots: 3% mythic, 7% legendary, 20% rare, 30% uncommon, 40% common
    const slot = i % 100;
    const views = slot % 33 === 0 ? 25 : slot % 14 === 1 ? 150 : slot % 5 === 2 ? 1500 : slot % 10 < 5 ? 15000 : 40000;
    return {
      id: `nasa-${info.nasa_id}`,
      title: info.title || 'Deep Space',
      creator: info.photographer || info.center || 'NASA',
      views,
      rarity: 'common',
      imageUrl: encodeURI(thumb.replace('~thumb', '~medium')),
      sourceUrl: `https://images.nasa.gov/details/${encodeURIComponent(info.nasa_id)}`,
      mediaType: 'image',
      source: 'nasa',
      tags: ['space'],
    };
  });
}

export function getSemanticTag(title: string, creator: string, imageUrl: string): MemeTag {
  const text = `${title} ${creator} ${imageUrl}`.toLowerCase();
  
  if (text.includes('programmer') || text.includes('coding') || text.includes('coder') || text.includes('github') || text.includes('javascript') || text.includes('typescript') || text.includes('python')) {
    return 'programming';
  }
  if (text.includes('gaming') || text.includes('gamer') || text.includes('xbox') || text.includes('playstation') || text.includes('nintendo') || text.includes('minecraft') || text.includes('steam')) {
    return 'gaming';
  }
  if (text.includes('wholesome') || text.includes('adorable') || text.includes('heartwarming') || text.includes('cute')) {
    return 'wholesome';
  }
  if (text.includes('cat') || text.includes('kitty') || text.includes('dog') || text.includes('puppy') || text.includes('animal') || text.includes('aww') || text.includes('pet')) {
    return 'animals';
  }
  if (text.includes('cyberpunk') || text.includes('synthwave') || text.includes('neon') || text.includes('futuristic')) {
    return 'cyberpunk';
  }
  if (text.includes('crypto') || text.includes('bitcoin') || text.includes('eth') || text.includes('doge') || text.includes('coin') || text.includes('btc')) {
    return 'crypto';
  }
  if (text.includes('space') || text.includes('scifi') || text.includes('galaxy') || text.includes('alien') || text.includes('astronaut')) {
    return 'scifi';
  }
  if (text.includes('vintage') || text.includes('retro') || text.includes('oldschool') || text.includes('1980') || text.includes('1990') || text.includes('antique') || text.includes('yesterday') || text.includes('historic')) {
    return 'vintage';
  }
  if (text.includes('aesthetic') || text.includes('vaporwave') || text.includes('lofi') || text.includes('glitch')) {
    return 'aesthetic';
  }
  if (text.includes('naruto') || text.includes('dankruto') || text.includes('rasengan') || text.includes('shinobi') || text.includes('sasuke') || text.includes('konoha')) {
    return 'naruto';
  }
  if (text.includes('anime') || text.includes('manga') || text.includes('otaku') || text.includes('goku')) {
    return 'anime';
  }
  if (text.includes('music') || text.includes('song') || text.includes('guitar') || text.includes('piano') || text.includes('album') || text.includes('concert')) {
    return 'music';
  }
  if (text.includes('tech') || text.includes('technology') || text.includes('computer') || text.includes('software') || text.includes('hardware')) {
    return 'tech';
  }
  if (text.includes('sports') || text.includes('football') || text.includes('basketball') || text.includes('soccer') || text.includes('athlete')) {
    return 'sports';
  }
  
  // Default to funny for general memes
  return 'funny';
}

// --- Combined Pool Logic ---

export async function fetchCombinedMemePool(targetCount: number = 150, activeTag: MemeTag | 'all' = 'all', log: (m: string) => void): Promise<ImageCard[]> {
  const now = Date.now();
  const cacheKey = activeTag;
  
  // 1. Tag-based Cache Check (5 min TTL)
  if (poolCache[cacheKey] && now - poolCache[cacheKey].timestamp < 5 * 60 * 1000) {
    log(`POOL: Using cached pool for tag=${cacheKey} (size=${poolCache[cacheKey].cards.length})`);
    return [...poolCache[cacheKey].cards];
  }

  if (activeTag === 'space') {
    const cards = await fetchSpacePool(log);
    poolCache[cacheKey] = { cards, timestamp: now };
    return [...cards];
  }

  log(`POOL: Building new pool target=${targetCount} tag=${activeTag}`);
  
  const promises: Promise<ImageCard[]>[] = [];

  // 2. Determine Ratios and Queries
  // Cap the internet archive count to a max of 12 images to prevent slow metadata overloading / timeout.
  const archiveCount = Math.min(12, Math.round(targetCount * 0.4));
  const redditCount = Math.round(targetCount * 0.2);
  const remainingCount = targetCount - archiveCount - redditCount;
  const memeApiCount = remainingCount;

  // Internet Archive Keyword Logic
  let archiveQuery = 'meme OR funny';
  if (activeTag === 'funny') archiveQuery = 'funny meme OR hilarious meme OR dank meme';
  else if (activeTag === 'gaming') archiveQuery = 'gaming meme';
  else if (activeTag === 'wholesome') archiveQuery = 'wholesome meme';
  else if (activeTag === 'programming') archiveQuery = 'programming meme OR code';
  else if (activeTag === 'animals') archiveQuery = 'animal meme OR cat meme OR dog';
  else if (activeTag === 'aesthetic') archiveQuery = 'vaporwave OR aesthetic';
  else if (activeTag === 'anime') archiveQuery = 'anime meme OR manga';
  else if (activeTag === 'music') archiveQuery = 'music meme';
  else if (activeTag === 'tech') archiveQuery = 'technology OR computer OR tech';
  else if (activeTag === 'sports') archiveQuery = 'sports OR athletic OR football OR basketball';
  else if (activeTag === 'cyberpunk') archiveQuery = 'cyberpunk OR edgerunners OR synthwave';
  else if (activeTag === 'crypto') archiveQuery = 'crypto meme OR cryptocurrency OR bitcoin';
  else if (activeTag === 'scifi') archiveQuery = 'sci-fi meme OR scifi OR space';
  else if (activeTag === 'vintage') archiveQuery = 'vintage photo OR retro OR oldschoolcool';
  else if (activeTag === 'naruto') archiveQuery = 'naruto OR dankruto OR boruto OR shinobi OR rasengan';

  // 3. Queue Providers
  promises.push(fetchArchiveByKeyword(archiveQuery, archiveCount, activeTag, log));
  
  // Tag-based selection for other providers
  promises.push(fetchRedditCategoryPool(activeTag === 'all' ? 'funny' : activeTag, redditCount, log));
  promises.push(fetchMemeApiMemes(memeApiCount, activeTag, log));

  const results = await Promise.all(promises);
  let combined = results.flat();

  // Filter to ensure absolute category relevance and brand consistency
  if (activeTag !== 'all') {
    combined = combined.filter(card => 
      card.tags?.includes(activeTag as MemeTag)
    );
  }

  // 4. Deduplication
  const seenUrls = new Set<string>();
  combined = combined.filter(card => {
    if (seenUrls.has(card.imageUrl)) return false;
    seenUrls.add(card.imageUrl);
    return true;
  });

  // Assign dynamic category tags to all cards if in Chaos Pack (all) using the semantic tag-assigner
  if (activeTag === 'all') {
    combined = combined.map((card) => {
      const semanticTag = getSemanticTag(card.title, card.creator, card.imageUrl);
      return {
        ...card,
        tags: [semanticTag]
      };
    });
  }

  log(`POOL: Combined total dedupe=${combined.length}`);

  // 5. Never pad with unrelated filler: fail honestly if a pack cannot be filled
  if (combined.length < 10) {
    throw new Error('Not enough images for this theme right now. Try again in a moment.');
  }

  // Save to cache before returning
  poolCache[cacheKey] = { cards: combined, timestamp: now };

  return combined;
}


/**
 * Helper to check if a specific tag cache is valid.
 */
export function isCacheValid(tag: string): boolean {
  const cached = poolCache[tag];
  return !!(cached && Date.now() - cached.timestamp < 5 * 60 * 1000);
}

/**
 * Force clear cache for a tag.
 */
export function clearTagCache(tag: string) {
  delete poolCache[tag];
}
