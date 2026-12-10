import { getCardImageBlob } from './vadeStorage';
import type { StudyCard } from '../types/vade';

const DEFAULT_MAX_CARD_IMAGE_URLS = 6;

export interface CardImagePreloadCacheOptions {
  maxEntries?: number;
  loadBlob?: (blobId: string) => Promise<Blob | undefined>;
  createObjectUrl?: (blob: Blob) => string;
  revokeObjectUrl?: (url: string) => void;
}

export interface CardImagePreloadCache {
  getCachedUrl: (blobId: string | undefined | null) => string | undefined;
  loadOrGetUrl: (blobId: string | undefined | null) => Promise<string | undefined>;
  preloadIds: (blobIds: ReadonlyArray<string | undefined | null>) => Promise<void>;
  evict: (blobId: string | undefined | null) => void;
  clear: () => void;
  size: () => number;
}

export function createCardImagePreloadCache(
  options: CardImagePreloadCacheOptions = {}
): CardImagePreloadCache {
  const maxEntries = Math.max(1, options.maxEntries ?? DEFAULT_MAX_CARD_IMAGE_URLS);
  const loadBlob = options.loadBlob ?? getCardImageBlob;
  const createObjectUrl =
    options.createObjectUrl ??
    ((blob: Blob) => URL.createObjectURL(blob));
  const revokeObjectUrl =
    options.revokeObjectUrl ??
    ((url: string) => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore environment without revokeObjectURL
      }
    });

  const urlCache = new Map<string, string>();
  const inFlight = new Map<string, Promise<string | undefined>>();

  const touch = (blobId: string, url: string) => {
    urlCache.delete(blobId);
    urlCache.set(blobId, url);
  };

  const evictOldestIfNeeded = () => {
    while (urlCache.size > maxEntries) {
      const oldest = urlCache.entries().next();
      if (oldest.done) break;
      const [oldestId, oldestUrl] = oldest.value;
      urlCache.delete(oldestId);
      revokeObjectUrl(oldestUrl);
    }
  };

  const getCachedUrl = (blobId: string | undefined | null): string | undefined => {
    if (!blobId) return undefined;
    const hit = urlCache.get(blobId);
    if (!hit) return undefined;
    touch(blobId, hit);
    return hit;
  };

  const loadOrGetUrl = async (
    blobId: string | undefined | null
  ): Promise<string | undefined> => {
    if (!blobId) return undefined;
    const cached = getCachedUrl(blobId);
    if (cached) return cached;

    const existingPromise = inFlight.get(blobId);
    if (existingPromise) return existingPromise;

    const promise = (async () => {
      try {
        const blob = await loadBlob(blobId);
        if (!blob) return undefined;
        const nextUrl = createObjectUrl(blob);
        touch(blobId, nextUrl);
        evictOldestIfNeeded();
        return nextUrl;
      } catch {
        return undefined;
      } finally {
        inFlight.delete(blobId);
      }
    })();

    inFlight.set(blobId, promise);
    return promise;
  };

  const preloadIds = async (
    blobIds: ReadonlyArray<string | undefined | null>
  ): Promise<void> => {
    const unique: string[] = [];
    for (const id of blobIds) {
      if (!id || unique.includes(id)) continue;
      unique.push(id);
      if (unique.length >= maxEntries) break;
    }
    await Promise.all(unique.map((id) => loadOrGetUrl(id)));
  };

  const evict = (blobId: string | undefined | null) => {
    if (!blobId) return;
    const existing = urlCache.get(blobId);
    if (existing) {
      urlCache.delete(blobId);
      revokeObjectUrl(existing);
    }
  };

  const clear = () => {
    for (const url of urlCache.values()) {
      revokeObjectUrl(url);
    }
    urlCache.clear();
  };

  return {
    getCachedUrl,
    loadOrGetUrl,
    preloadIds,
    evict,
    clear,
    size: () => urlCache.size,
  };
}

const defaultCache = createCardImagePreloadCache();

export function getCachedCardImageUrl(
  blobId: string | undefined | null
): string | undefined {
  return defaultCache.getCachedUrl(blobId);
}

export function loadOrGetCardImageUrl(
  blobId: string | undefined | null
): Promise<string | undefined> {
  return defaultCache.loadOrGetUrl(blobId);
}

export function preloadCardImageIds(
  blobIds: ReadonlyArray<string | undefined | null>
): Promise<void> {
  return defaultCache.preloadIds(blobIds);
}

export function clearCardImagePreloadCache(): void {
  defaultCache.clear();
}

/**
 * Selects the active card + next `lookaheadCount` queued due cards' diagram blob IDs
 * so occluded diagrams render synchronously with zero pop-in on card transitions.
 */
export function selectUpcomingCardImageBlobIds(
  dueCards: ReadonlyArray<StudyCard>,
  activeCardId: string | undefined | null,
  lookaheadCount = 2
): string[] {
  if (dueCards.length === 0) return [];
  const startIdx = activeCardId
    ? Math.max(
        0,
        dueCards.findIndex((c) => c.id === activeCardId)
      )
    : 0;
  const maxSlice = Math.max(1, 1 + lookaheadCount);
  const out: string[] = [];
  for (let i = startIdx; i < dueCards.length && out.length < maxSlice; i++) {
    const blobId = dueCards[i]?.imageBlobId;
    if (blobId && !out.includes(blobId)) {
      out.push(blobId);
    }
  }
  return out;
}
