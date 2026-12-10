import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCardImagePreloadCache,
  selectUpcomingCardImageBlobIds,
} from './cardImagePreloadCache.ts';
import type { StudyCard } from '../types/vade.ts';

function makeCard(id: string, imageBlobId?: string): StudyCard {
  return {
    id,
    bookId: 'b1',
    bookTitle: 'Miller',
    topicId: 't1',
    topicTitle: 'Airway',
    pageNumber: 10,
    front: 'Q',
    back: 'A',
    imageBlobId,
    createdAt: 1000,
    stabilityDays: 1,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    dueAt: 1000,
  };
}

test('createCardImagePreloadCache deduplicates concurrent loads, updates LRU order, and revokes evicted URLs', async () => {
  let loadCalls = 0;
  let urlSeq = 0;
  const revoked: string[] = [];

  const cache = createCardImagePreloadCache({
    maxEntries: 2,
    loadBlob: async (id) => {
      loadCalls += 1;
      return new Blob([id]);
    },
    createObjectUrl: (blob) => `blob:test-${++urlSeq}-${blob.size}`,
    revokeObjectUrl: (url) => revoked.push(url),
  });

  // Concurrent loads for the same blobId share a single IndexedDB/storage fetch
  const [u1a, u1b] = await Promise.all([
    cache.loadOrGetUrl('img1'),
    cache.loadOrGetUrl('img1'),
  ]);
  assert.equal(u1a, u1b);
  assert.equal(loadCalls, 1);

  const u2 = await cache.loadOrGetUrl('img2');
  assert.ok(u2);
  assert.equal(cache.size(), 2);

  // Touch img1 synchronously so img2 becomes least recently used
  assert.equal(cache.getCachedUrl('img1'), u1a);

  // Loading img3 must evict img2 and revoke u2
  const u3 = await cache.loadOrGetUrl('img3');
  assert.ok(u3);
  assert.equal(cache.size(), 2);
  assert.deepEqual(revoked, [u2]);
  assert.equal(cache.getCachedUrl('img2'), undefined);
  assert.equal(cache.getCachedUrl('img1'), u1a);

  cache.clear();
  assert.equal(cache.size(), 0);
  assert.equal(revoked.length, 3);
});

test('selectUpcomingCardImageBlobIds selects active card plus lookahead queued cards skipping duplicates', () => {
  const dueCards: StudyCard[] = [
    makeCard('c1', 'blob_1'),
    makeCard('c2'),
    makeCard('c3', 'blob_2'),
    makeCard('c4', 'blob_2'),
    makeCard('c5', 'blob_3'),
  ];

  assert.deepEqual(selectUpcomingCardImageBlobIds(dueCards, 'c1', 2), [
    'blob_1',
    'blob_2',
    'blob_3',
  ]);
  assert.deepEqual(selectUpcomingCardImageBlobIds(dueCards, 'c3', 1), [
    'blob_2',
    'blob_3',
  ]);
  assert.deepEqual(selectUpcomingCardImageBlobIds([], undefined, 2), []);
});
