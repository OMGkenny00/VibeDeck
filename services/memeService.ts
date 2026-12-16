
import { ImageCard, Rarity, MemeTag } from '../types';
import { fetchArchiveByKeyword } from './archiveService';
import { TENOR_API_KEY } from '../keys';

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
  log(`MEME-API: start count=${count} tag=${tag}`);
  
  const sub =
    tag === 'all'
      ? 'memes'
      : tag === 'funny'
      ? 'memes'
      : TAG_SUBREDDITS[tag as MemeTag]?.[0] || 'memes';

  const safeCount = Math.min(count, 50);

  // New Memes-API endpoint
  const url = `https://memesapi.vercel.app/give/${sub}/${safeCount}`;
  
  try {
    const res = await guardedFetch(url, undefined, log);
    if (!res.ok) {
      log(`MEME-API: HTTP ${res.status}`);
      return [];
    }
    const data = await res.json();
    const memes = data.memes || [];
    
    let mapped = memes.map((m: any) => ({
      id: `ma-${m.postLink.split('/').pop()}`,
      title: m.title || 'Artifact',
      creator: `r/${m.subreddit}`,
      views: m.ups || 0,
      rarity: 'common' as Rarity,
      imageUrl: m.url,
      sourceUrl: m.postLink,
      mediaType: m.url.toLowerCase().endsWith('.gif') ? 'gif' : 'image',
      source: 'meme-api',
      tags: [tag === 'all' ? 'funny' : tag as MemeTag],
      subreddit: m.subreddit ? m.subreddit.toLowerCase() : ''
    }));

    if (tag !== 'all') {
      const allowedSubs = (TAG_SUBREDDITS[tag as MemeTag] || []).map(s => s.toLowerCase());
      if (allowedSubs.length > 0) {
        mapped = mapped.filter((item: any) => allowedSubs.includes(item.subreddit));
      }
    }
    log(`MEME-API: got ${mapped.length} items`);
    return mapped;
  } catch (e: any) {
    log(`MEME-API: error - ${e.message}`);
    return [];
  }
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

const CATEGORY_KEYWORDS: Record<MemeTag, string[]> = {
  programming: ["programming meme", "coding python code", "web developer server", "compiled language bug", "javascript frontend master", "git merge conflict dev"],
  gaming: ["gaming console gamer", "pixel dynamic player", "boss battle level select", "arcade coins retro screen", "coop multiplayer gaming friends", "speedrunner glitches play"],
  wholesome: ["cute wholesome love support", "cute kittens cats sleeping together", "fluffy smiling golden puppy", "wholesome friendship positive energy", "cozy home hugs warm cup", "comforting smiles happiness family"],
  animals: ["funny silly raccoon thief", "majestic fox winter wilderness", "fat cat stuck paper box", "derpy retriever golden puppies", "fluffy bunny carrot munching", "clumsy baby panda play"],
  aesthetic: ["vaporwave grid sunset palm", "nostalgic crt television display lofi", "neon glowing night light rain", "pastel gradient dreamy dusk sky", "aesthetic prism lens reflection", "cozy chill library ambient warm"],
  anime: ["anime super cosmic attack", "one piece luffy gear", "epic fantasy swordsman duel", "chibi cute anime mascot", "mecha pilot starry robot", "waifu anime heart sparkles"],
  naruto: ["naruto rasengan jutsu", "sasuke sharingan anime", "kakashi chidori fight", "itachi akatsuki cloak", "madara uchiha susanoo", "pain akatsuki shinra tensei", "boruto karma seal", "gaara sand shinobi", "shinobi kunai shuriken", "kurama nine tails chakra"],
  cyberpunk: ["cyberpunk edgerunners lucy", "cyberpunk edgerunners rebecca", "david martinez sandevistan", "cyberpunk night city neon", "cyberpunk netrunner hack", "johnny silverhand 2077", "cyberpunk mantis blades", "adam smasher cyberpunk"],
  music: ["vocal singer stage lights", "vinyl record spinning player", "synthesizer audio controller sound", "dj dropping bass rave", "acoustic guitar music warm", "classic vintage boombox stereo"],
  tech: ["quantum server liquid glowing", "futuristic robotic hand assembly", "hologram user dashboard tactical", "custom pc water loop rig", "microscopic silicon chip pathway", "network firewall digital lock active"],
  sports: ["basketball slam dunk athletic", "stadium field green championship floodlights", "skateboarding pool kickflip trick", "snowboarder powder snow spin", "formula race track curve drift", "boxing training speedbag heavy"],
  crypto: ["candlestick chart analysis green", "golden physical bitcoin coin currency", "cryptocurrency blockchain ledger", "dogecoin dog cute", "moon shot rocket space future", "hardware wallet secure seed"],
  scifi: ["massive spaceship orbiting planet", "warp hyperdrive stars blue", "universe modular station void", "extraterrestrial landscape alien sunset", "glowing singularity containment core", "space cadet astronaut exploring"],
  vintage: ["vintage camera photograph manual", "retro typewriter poetry paper", "old paper sepia photo classic", "vintage automobile gas station 1950", "antique leather luggage clock tower", "cozy vinyl record retro home"],
  funny: ["funny expression cat face", "relatable desk busy workplace fail", "me when meme joke template", "scream reaction face humor", "clumsy cartoon logic run", "awkward silence looking sideways"],
};

export async function fetchTenorGifs(count: number, tag: MemeTag | 'all', log: (m: string) => void): Promise<ImageCard[]> {
  if (!TENOR_API_KEY) {
    log('TENOR: Missing Key');
    return [];
  }

  const activeTag = tag === 'all' ? 'funny' : tag;
  const keywordsPool = CATEGORY_KEYWORDS[activeTag] || CATEGORY_KEYWORDS.funny;

  // Selected up to 3 distinct randomized keywords from the category keyword pool
  const shuffled = [...keywordsPool].sort(() => 0.5 - Math.random());
  const selectedKeywords = shuffled.slice(0, Math.min(3, count));

  log(`TENOR MULTI-QUERY: tag="${activeTag}" pools=${selectedKeywords.join(' | ')}`);

  const promises = selectedKeywords.map(async (query, qIdx) => {
    const batchSize = Math.max(3, Math.ceil(count / selectedKeywords.length));
    const url = 'https://tenor.googleapis.com/v2/search' +
      `?q=${encodeURIComponent(query)}` +
      `&key=${TENOR_API_KEY}` +
      `&client_key=vibedeck` +
      `&limit=${Math.min(batchSize, 40)}` +
      `&media_filter=gif,tinygif,mp4` +
      `&contentfilter=low` +
      `&locale=en_US`;

    log(`TENOR SUB-QUERY: start query="${query}" batchSize=${batchSize}`);

    try {
      const res = await guardedFetch(url, undefined, log);
      if (!res.ok) {
        log(`TENOR SUB-QUERY HTTP ERROR: ${res.status} for query="${query}"`);
        return [];
      }
      const data = await res.json();
      const results = data.results || [];
      return results.map((r: any, idx: number): ImageCard | null => {
        const media = r.media_formats?.mp4 || r.media_formats?.gif || r.media_formats?.tinygif;
        const mediaUrl = media?.url || '';
        if (!mediaUrl) return null;

        return {
          id: `tenor-${r.id}-${qIdx}-${idx}`,
          title: r.content_description || 'Artifact',
          creator: 'tenor',
          views: Math.floor(Math.random() * 85000) + 1500,
          rarity: 'common' as Rarity,
          imageUrl: mediaUrl,
          sourceUrl: `https://tenor.com/view/${r.id}`,
          mediaType: mediaUrl.endsWith('.mp4') ? 'video' : 'gif',
          source: 'tenor',
          tags: [activeTag],
          searchQuery: query,
        };
      }).filter((c: any): c is ImageCard => c !== null);
    } catch (e: any) {
      log(`TENOR SUB-QUERY ERROR: ${e.message} for query="${query}"`);
      return [];
    }
  });

  const allResults = await Promise.all(promises);
  const flattened = allResults.flat();
  log(`TENOR: got ${flattened.length} items from multi-query`);
  return flattened;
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

  log(`POOL: Building new pool target=${targetCount} tag=${activeTag}`);
  
  const promises: Promise<ImageCard[]>[] = [];

  // 2. Determine Ratios and Queries
  // Cap the internet archive count to a max of 12 images to prevent slow metadata overloading / timeout.
  const archiveCount = Math.min(12, Math.round(targetCount * 0.4));
  const redditCount = Math.round(targetCount * 0.2);
  const remainingCount = targetCount - archiveCount - redditCount;
  const tenorCount = Math.round(remainingCount * 0.5);
  const memeApiCount = remainingCount - tenorCount;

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
  if (activeTag === 'aesthetic') {
    // Aesthetics rely more heavily on archive, but can use Tenor for dynamic feel
    promises.push(fetchTenorGifs(remainingCount, activeTag, log));
  } else {
    promises.push(fetchRedditCategoryPool(activeTag === 'all' ? 'funny' : activeTag, redditCount, log));
    promises.push(fetchTenorGifs(tenorCount, activeTag, log));
    promises.push(fetchMemeApiMemes(memeApiCount, activeTag, log));
  }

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

  // 5. Mock Injection for empty pools
  if (combined.length < 20) {
    log('POOL: Sources thin, injecting local mocks');
    const subList = MOCK_TITLES[activeTag === 'all' ? 'funny' : activeTag] || MOCK_TITLES.funny;
    const mocks = Array.from({ length: 120 }).map((_, i) => {
      const idx = i % subList.length;
      // Introduce subtle random variation or extra context labels based on index
      let rawTitle = subList[idx];
      if (i >= subList.length && i < subList.length * 2) {
        rawTitle = rawTitle.replace('when ', 'how it feels when ')
                          .replace('me ', 'everyone ')
                          .replace('my ', 'the ');
      } else if (i >= subList.length * 2) {
        rawTitle = `Rare ${rawTitle}`;
      }

      const tagList = [activeTag === 'all' ? (['funny', 'gaming', 'wholesome', 'programming', 'animals', 'aesthetic', 'anime', 'music', 'tech', 'sports', 'cyberpunk', 'crypto', 'scifi', 'vintage', 'naruto'][i % 15] as MemeTag) : activeTag as MemeTag];
      
      return {
        id: `mock-${i}-${activeTag}`,
        title: rawTitle,
        creator: 'System_Protocol',
        views: i < 10 ? 10 : i < 30 ? 150 : i < 60 ? 1500 : 15000,
        rarity: 'common' as Rarity,
        imageUrl: `https://picsum.photos/seed/mock${i}${activeTag}/1080/1920`,
        sourceUrl: 'https://picsum.photos',
        mediaType: 'image' as const,
        source: 'mock' as const,
        tags: tagList,
      };
    });
    combined = [...combined, ...mocks];
  }

  // Save to cache before returning
  poolCache[cacheKey] = { cards: combined, timestamp: now };

  return combined;
}

const MOCK_TITLES: Record<string, string[]> = {
  programming: [
    "when the senior developer approves my pull request without reading it",
    "me trying to understand a backend node framework in 5 minutes",
    "debugging this single lines of legacy code in manufacturing system",
    "git push force to master production server right before weekend",
    "compiler finding 47 errors in the simple print statement",
    "how it feels when stack overflow solution actually works on first try",
    "learning python coding syntax as a javascript expert master",
    "my brain trying to solve simple algorithms at 3am on friday",
    "explaining to the client why the system is offline again",
    "when css alignment makes the entire frontend layout break completely"
  ],
  gaming: [
    "completing the final boss with only 1 HP remaining",
    "when lag kicks in during an intense ranked battle match",
    "speedrunning a retro console game from early 90s archive",
    "how gamers feel when the game server goes offline for maintenance",
    "buying steam games that i will definitely never play in my life",
    "when a level level 1 player triggers the hidden optional boss",
    "choosing the cute custom skins instead of stats armor",
    "staying up late playing survival coop with friends till morning",
    "achievement unlocked finally finding all collectible golden cups",
    "that intense combo streak in local multiplayer arcade battles"
  ],
  wholesome: [
    "when my dog waits patiently at the door for me to return home",
    "sleeping kittens cuddling together under a fluffy warm blanket",
    "comforting your best friend after a long stressful day",
    "grandparents holding hands in the quiet park during autumn sunset",
    "the cute ducklings crossing the road safely with their parents",
    "friendly reminder that you are doing an amazing job today",
    "receiving a sweet surprise package from your childhood penpal",
    "when someone remembers a tiny detail about your hobbies and tastes",
    "finding a cozy tiny coffee shop with delicious warm cinnamon rolls",
    "cozy cup of hot chocolate on a rainy cold winter evening"
  ],
  animals: [
    "funny chaos raccoon trying to steal snacks from kitchen shelves",
    "a majestic wild fox running on beautiful soft winter snow",
    "chubby fat cat sleeping in a ridiculously small paper box",
    "happy puppy playing with a dynamic automatic garden sprinkler",
    "cute fluffy bunny munching on green fresh lettuce leaves",
    "angry squirrel yelling at a bird on the wooden fence",
    "funny hamster stuffing its cheeks with giant roasted peanuts",
    "derpy golden retriever catching a giant yellow tennis ball",
    "majestic owl staring directly into your soul from the tree branch",
    "tiny hedgehog curled into a small cute round ball"
  ],
  aesthetic: [
    "quiet empty midnight street with bright pink purple neon signs",
    "glowing nostalgic crt monitor playing retro pixel futuristic games",
    "vaporwave pastel colored cassette tapes lying on a sandy beach",
    "gentle sunset over a quiet misty retro computer room grid",
    "dreamy lo-fi rainy sky background with soft cozy blue hues",
    "classic pink vintage automobile parked under golden light palms",
    "geometric rotating neon glass pyramid floating in void",
    "analog camera with vintage sepia polaroids scattered on table",
    "warm glowing sunset sky reflecting on clean high-rise glass building",
    "retro neon grid wave moving towards the endless digital sea"
  ],
  anime: [
    "anime hero preparing their final ultimate power charge attack",
    "beautiful sakura cherry blossom petals falling on cozy school path",
    "cute chibi master trying to summon their ancient giant robot",
    "mecha warrior standing powerful under a starry dark galactic sky",
    "legendary legendary super saiyan aura power up sequence",
    "waifu heart hands pose under colorful digital lights decoration",
    "quiet evening reading manga in a small Tokyo library room",
    "group of anime shinobi standing on high dynamic wire lines",
    "funny cute neko character stealing fish from cozy japanese grill",
    "epic fantasy swordsman preparing for duel in bamboo forest"
  ],
  naruto: [
    "shinobi shadow clones running through dense mystical green forests",
    "power of red chakra swirling in dynamic sphere energy rasengan",
    "hidden leaf village stone monuments glowing under peaceful orange sunset",
    "ninja throwing kunai throwing knives with incredible agility",
    "young shinobi orange jumpsuit trying to master secret running jutsu",
    "mystical fox seal pattern glowing bright red on shinobi chest",
    "rival shinobi sasuke and naruto preparing for epic waterfall duel",
    "legendary hokage stone faces watching over the peaceful town",
    "eating giant warm bowl of ramen at ichiraku noodle shop",
    "funny toad sage summoning giant dynamic wooden battle scroll"
  ],
  music: [
    "vibrant colorful laser lights illuminating a giant concert stage",
    "close up of classic vinyl record spinning on vintage turntable",
    "dynamic modern synthesizer with glowing red and blue knobs",
    "dj dropping a major heavy bass drop beat at music festival",
    "acoustic guitar resting on a cozy woolen rug next to fireplace",
    "retro boombox stereo player blasting loud 80s techno tunes",
    "recording studio microphones under soft ambient vocal recording lights",
    "dynamic sound waves bouncing on digital audio visualizer screen",
    "talented pianist playing rapid chords on grand black piano",
    "funny cat wearing giant studio headphones scratching the beats"
  ],
  tech: [
    "futuristic quantum computer processor illuminated in deep neon green",
    "robotic mechanical arm assembling high-tech microchips on factory belt",
    "holographic virtual reality interface displaying complex tactical coordinate data",
    "when server room cooling fans glow bright neon cyan in darkness",
    "microscopic tracks on high performance silicon circuit board wafer",
    "futuristic smart glasses projecting virtual screens on clean white walls",
    "laser beam engraving dynamic metallic serial codes on carbon casing",
    "cyber security digital padlock protection screen displaying active firewall status",
    "diy desktop pc setup with beautifully organized custom loop watercooling",
    "explaining tech support ticket issue to a highly confused client"
  ],
  sports: [
    "stunning aerial stadium view under bright sparkling championship floodlights",
    "viral athletic capture of a player slamming a spectacular basketball dunk",
    "professional runners sprinting past the finish line ribbon in championship",
    "how soccer players react after scoring a legendary overhead bicycle kick",
    "practicing skateboarding flip tricks at local urban concrete skatepark",
    "olympic gold medal resting beautifully on a dark velvet display cushion",
    "intense tennis match rally on vintage red clay court arena",
    "snowboarder performing a giant zero-gravity spin over snow mountain peak",
    "formula race car drift corner leaving thick clouds of white tire smoke",
    "intense boxing training session hitting heavy leather punching speedbag"
  ],
  cyberpunk: [
    "street netrunner deck plugged directly into cybernetic head port",
    "dystopian cityscape with towering skyscrapers and mega advertising holograms",
    "neon drenched rain slicked back alley in a sprawling cyber metropolis",
    "cyborg street vendor offering futuristic synthetic noodles under red lanterns",
    "virtual reality cyber helmet glowing wire connection streams",
    "hacker terminal screen scrolling endless yellow decryption strings",
    "highly modified chrome cybernetic hand holding a laser glowing katana",
    "flying neon delivery drone navigating through dense electric skyways",
    "dystopian mercenary gang standing under flashing neon billboard",
    "high speed hover bike chase through underground illuminated transit tunnels"
  ],
  crypto: [
    "minting a rare block blockchain token ledger transaction certificate",
    "when blockchain mining hash rate surges to an all time secret high",
    "watching the volatile green candlestick chart break above resistance level",
    "gold physical coin btc token reflecting on high tech digital trading screens",
    "how crypto traders look after staying awake for 48 hours active trading",
    "securing hardware wallet seed phrase backup inside a heavy steel vault",
    "decentralized finance rocket aiming directly for the lunar orbit moon",
    "the funny dogecoin dog waving flag on virtual blockchain terminal",
    "explaining gas fees transaction congestion to a complete web3 beginner",
    "digital ledger ledger node synchronization progress reaching 100 percent"
  ],
  scifi: [
    "colossal modular space station orbiting a giant turquoise gas planet",
    "warp speed starlight travel lines viewed from spaceship bridge console",
    "astronaut exploring a beautiful deep purple galactic crystal cave",
    "advanced zero-gravity thruster engines pulsing with bright cyan flame ion",
    "scenic view of triple suns setting over pristine retro sci-fi space colony",
    "exploring mysterious ancient alien glyph monolith on dusty red martian ruins",
    "futuristic scout flying vessel entering a spinning swirling wormhole vortex",
    "quantum singularity hyperdrive core safe containment shielding chamber",
    "starship fleets preparing for orbital deep galaxy fleet exploration",
    "receiving clear alien radio signals on high polar parabolic array"
  ],
  vintage: [
    "classic analog retro camera lens resting on old typewriter papers",
    "sepia family summer picnic portrait captured in late 1920s countryside",
    "playing retro arcade cabinet classic games on low pixel crt monitors",
    "vintage sepia photo of crowded downtown city streets in general 1950s",
    "classic tape deck player recording vinyl tunes on magnetic cassette tape",
    "dusty antique leather trunk opened to reveal nostalgic letters and keys",
    "old school analog clock tower ticking quietly in a historic cobblestone square",
    "beautiful retro typewriter machine with a half typed cozy poetry page",
    "vintage historic automobile parked next to retro gasoline station pump",
    "nostalgic analog photographs hung drying on a thin wooden laundry string"
  ],
  funny: [
    "me pretend to be highly busy when boss walks past my office desk",
    "that moment when you walk into a room and instantly forget what you wanted",
    "how it feels to explain simple memes to your highly literal parents",
    "the funny expression face of a kitten realizing its food bowl is half empty",
    "getting a push notification coupon after you just spent full price",
    "trying to find the end of the clear packing tape roll in dark",
    "when sleep schedule says 10pm but brain says research deep sea creatures",
    "pretending to understand the plot of a complex high intellectual movie",
    "accidental selfie attempt opening camera app to a gorgeous double chin",
    "when the easy tutorial level suddenly gets incredibly difficult out of nowhere"
  ],
};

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
