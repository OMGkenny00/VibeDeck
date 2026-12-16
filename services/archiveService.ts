
import { ImageCard, MemeTag } from '../types';
import { guardedFetch } from './memeService';

const IA_BASE_URL = 'https://archive.org';

/**
 * Fetch from Internet Archive by keyword(s) and limit.
 */
export async function fetchArchiveByKeyword(
  query: string,
  limit: number,
  tag: MemeTag | 'all',
  log?: (m: string) => void
): Promise<ImageCard[]> {
  if (log) log(`ARCHIVE: start query="${query}" limit=${limit} tag=${tag}`);
  
  // Searching for mediaType image with specific query terms
  const fullQuery = `(mediatype:image) AND (${query})`;
  const url = `${IA_BASE_URL}/advancedsearch.php?q=${encodeURIComponent(fullQuery)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=downloads&sort[]=downloads+desc&rows=${limit}&output=json`;
  
  try {
    const response = await guardedFetch(url, undefined, log);
    if (!response.ok) {
      if (log) log(`ARCHIVE: HTTP ${response.status}`);
      throw new Error('Archive search failed');
    }
    const data = await response.json();
    // Slice docs by limit to ensure we only proceed with metadata requests for the requested amount
    const docs = (data.response?.docs || []).slice(0, limit);

    const cardPromises = docs.map(async (doc: any) => {
      try {
        const metaUrl = `${IA_BASE_URL}/metadata/${doc.identifier}`;
        const metaRes = await guardedFetch(metaUrl, undefined, log);
        if (!metaRes.ok) return null;
        const meta = await metaRes.json();
        const files = meta.files || [];

        const exts = ['.jpg', '.jpeg', '.png', '.webp'];
        const imageFile = files.find((file: any) => {
          const name = (file.name || '').toLowerCase();
          const hasExt = exts.some(ext => name.endsWith(ext));
          const isMeta = name.endsWith('.xml') || name.endsWith('.sqlite') || name.endsWith('.json');
          return hasExt && !isMeta;
        });

        if (!imageFile) return null;

        const imageUrl = `${IA_BASE_URL}/download/${doc.identifier}/${imageFile.name}`;
        const views = parseInt(doc.downloads || meta.metadata?.item_views || '0', 10) || 0;

        return {
          id: `ia-${doc.identifier}`,
          title: doc.title || meta.metadata?.title || 'Archive Artifact',
          creator: doc.creator || meta.metadata?.creator || 'Internet Archive',
          views,
          rarity: 'common' as const,
          imageUrl,
          sourceUrl: `${IA_BASE_URL}/details/${doc.identifier}`,
          mediaType: 'image' as const,
          source: 'archive' as const,
          tags: [tag === 'all' ? 'other' : tag]
        };
      } catch (e) {
        return null;
      }
    });

    const results = (await Promise.all(cardPromises)).filter((card): card is ImageCard => card !== null);
    if (log) log(`ARCHIVE: got ${results.length} items`);
    return results;
  } catch (err) {
    if (log) log(`ARCHIVE: error - ${(err as any).message}`);
    return [];
  }
}

/**
 * Legacy wrapper for the specific generic fetch.
 */
export async function fetchArchiveImageCards(limit: number = 40, log?: (m: string) => void): Promise<ImageCard[]> {
  return fetchArchiveByKeyword('meme OR funny', limit, 'all', log);
}
