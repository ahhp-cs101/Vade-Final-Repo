import { createNoteMediaUrlCache } from './noteMedia';
import { getNoteMediaBlob } from './vadeStorage';

const sharedNoteMediaCache = createNoteMediaUrlCache({
  maxEntries: 36,
  loadBlob: getNoteMediaBlob,
});

export function getCachedNoteMediaUrl(mediaId: string | undefined | null): string | undefined {
  return sharedNoteMediaCache.getCachedUrl(mediaId);
}

export function loadOrGetNoteMediaUrl(
  mediaId: string | undefined | null
): Promise<string | undefined> {
  return sharedNoteMediaCache.loadOrGetUrl(mediaId);
}

export function evictNoteMediaUrl(mediaId: string | undefined | null): void {
  sharedNoteMediaCache.evict(mediaId);
}

export function clearNoteMediaUrlCache(): void {
  sharedNoteMediaCache.clear();
}
