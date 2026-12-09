import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canUseTwoPageSpread,
  computeSpreadPages,
  formatSpreadPageLabel,
  partitionSpreadMatches,
  stepSpreadPage,
  TWO_PAGE_SPREAD_MIN_WIDTH,
} from './readerSpread';
import {
  addOrUpdateBookmark,
  applyBookmarksToBook,
  buildBookmarkTreeIndex,
  computeVisibleBookmarkRows,
  createBookmarkFolder,
  findBookmarkForPage,
  mergeBookBookmarks,
  moveBookmarkToParent,
  removeBookmark,
  wouldCreateBookmarkCycle,
} from './readerBookmarks';
import { mergeVadeBackup } from './backupRestore';
import type { PdfAnnotation, TextbookMeta } from '../types/vade';

function makeBook(overrides?: Partial<TextbookMeta>): TextbookMeta {
  return {
    id: 'book_1',
    title: 'Anesthesia Compendium',
    fileName: 'anesthesia.pdf',
    fileSizeBytes: 1024 * 1024,
    totalPages: 400,
    addedAt: 1000,
    detectionMethod: 'outline',
    coreStartPage: 1,
    coreEndPage: 400,
    topics: [],
    unsavedAnnotationCount: 0,
    ...overrides,
  };
}

test('2-Page Landscape Spread enforces minimum landscape viewport width and pairs pages cleanly', () => {
  assert.equal(canUseTwoPageSpread(TWO_PAGE_SPREAD_MIN_WIDTH - 1, 700), false);
  assert.equal(canUseTwoPageSpread(900, 1200), false); // portrait tablet
  assert.equal(canUseTwoPageSpread(1024, 768), true); // landscape tablet

  const pair1 = computeSpreadPages(1, 14, true);
  assert.deepEqual(pair1, { leftPage: 1, rightPage: 2, isSpreadActive: true });
  assert.equal(formatSpreadPageLabel(pair1, 14), 'pp. 1–2 / 14');

  const pair4 = computeSpreadPages(4, 14, true);
  assert.deepEqual(pair4, { leftPage: 3, rightPage: 4, isSpreadActive: true });

  // Odd final page has no right companion
  const pairOddEnd = computeSpreadPages(15, 15, true);
  assert.deepEqual(pairOddEnd, { leftPage: 15, rightPage: null, isSpreadActive: true });
  assert.equal(formatSpreadPageLabel(pairOddEnd, 15), 'p. 15 / 15');

  // Stepping moves by 2 pages in spread mode and 1 page in single mode
  assert.equal(stepSpreadPage(1, 1, 14, true), 3);
  assert.equal(stepSpreadPage(4, 1, 14, true), 5);
  assert.equal(stepSpreadPage(5, -1, 14, true), 3);
  assert.equal(stepSpreadPage(13, 1, 14, true), 13); // stays at last valid spread anchor
  assert.equal(stepSpreadPage(4, 1, 14, false), 5);
});

test('partitionSpreadMatches routes search hits strictly to left primary vs right companion page', () => {
  const hits = [
    { id: 'm10', pageNumber: 10 },
    { id: 'm11', pageNumber: 11 },
    { id: 'm12a', pageNumber: 12 },
    { id: 'm12b', pageNumber: 12 },
  ];

  // Even pageNumber (12) in 2-page spread displays leftPage=11, rightPage=12
  const spreadPair = computeSpreadPages(12, 16, true);
  assert.deepEqual(spreadPair, { leftPage: 11, rightPage: 12, isSpreadActive: true });

  const spreadPartition = partitionSpreadMatches(hits, spreadPair);
  assert.deepEqual(
    spreadPartition.primary.map((m) => m.id),
    ['m11']
  );
  assert.deepEqual(
    spreadPartition.secondary.map((m) => m.id),
    ['m12a', 'm12b']
  );

  // Single-page mode keeps page 12 hits on primary and leaves secondary empty
  const singlePair = computeSpreadPages(12, 16, false);
  const singlePartition = partitionSpreadMatches(hits, singlePair);
  assert.deepEqual(
    singlePartition.primary.map((m) => m.id),
    ['m12a', 'm12b']
  );
  assert.deepEqual(singlePartition.secondary, []);
});

test('Quick Bookmarks / Pinned Protocols support add, same-page update, remove, and deduped merge', () => {
  let list = addOrUpdateBookmark(undefined, {
    pageNumber: 12,
    label: 'MH Crisis Dantrolene',
    category: 'crisis',
    nowMs: 1000,
  });
  list = addOrUpdateBookmark(list, {
    pageNumber: 4,
    label: 'Sugammadex Dosing Table',
    category: 'dosing',
    nowMs: 2000,
  });

  // Sorted ascending by pageNumber
  assert.equal(list.length, 2);
  assert.equal(list[0].pageNumber, 4);
  assert.equal(list[1].pageNumber, 12);

  // Updating the same page replaces in place rather than duplicating
  list = addOrUpdateBookmark(list, {
    pageNumber: 12,
    label: 'MH Crisis Protocol (Updated)',
    category: 'crisis',
    nowMs: 3000,
  });
  assert.equal(list.length, 2);
  assert.equal(findBookmarkForPage(list, 12)?.label, 'MH Crisis Protocol (Updated)');

  const merged = mergeBookBookmarks(list, [
    {
      id: 'remote_dup',
      pageNumber: 4,
      label: 'sugammadex dosing table',
      category: 'dosing',
      createdAt: 4000,
    },
    {
      id: 'remote_new',
      pageNumber: 9,
      label: 'Difficult Airway Algorithm',
      category: 'table',
      createdAt: 5000,
    },
  ]);
  assert.equal(merged.length, 3);
  assert.deepEqual(
    merged.map((b) => b.pageNumber),
    [4, 9, 12]
  );

  const afterRemove = removeBookmark(merged, 'remote_new');
  assert.equal(afterRemove.length, 2);

  const updatedBook = applyBookmarksToBook(makeBook(), afterRemove);
  assert.equal(updatedBook.bookmarks?.length, 2);
});

test('mergeVadeBackup preserves pinned bookmarks and recolored/edited highlight notes', () => {
  const existingAnn: PdfAnnotation = {
    id: 'ann_1',
    bookId: 'book_1',
    pageNumber: 4,
    kind: 'highlight',
    color: 'amber',
    rects: [{ x1: 72, y1: 140, x2: 420, y2: 158 }],
    selectedText: 'TOF ratio >= 0.90',
    createdAt: 1000,
    source: 'vade',
    syncedToPdf: false,
  };
  const editedAnn: PdfAnnotation = {
    ...existingAnn,
    color: 'rose',
    noteText: 'Critical extubation threshold',
    createdAt: 2000,
  };

  const merged = mergeVadeBackup(
    {
      books: [
        makeBook({
          bookmarks: [
            { id: 'bm_a', pageNumber: 4, label: 'TOF Dosing', category: 'dosing', createdAt: 1000 },
          ],
        }),
      ],
      annotations: [existingAnn],
      cards: [],
      logs: [],
    },
    {
      books: [
        makeBook({
          bookmarks: [
            { id: 'bm_b', pageNumber: 12, label: 'MH Crisis', category: 'crisis', createdAt: 2000 },
          ],
        }),
      ],
      annotations: [editedAnn],
      cards: [],
      logs: [],
    },
    'merge'
  );

  assert.equal(merged.books[0].bookmarks?.length, 2);
  assert.equal(merged.annotations[0].color, 'rose');
  assert.equal(merged.annotations[0].noteText, 'Critical extubation threshold');
});

test('Nested Bookmarks & Folders support multi-level nesting, cycle guards, filtering, delete cascade/reparent, and backup merge', () => {
  let list = createBookmarkFolder(undefined, {
    label: 'Airway & Crisis',
    category: 'crisis',
    nowMs: 1000,
  });
  const rootFolder = list[0];
  assert.equal(rootFolder.isFolder, true);

  list = createBookmarkFolder(list, {
    label: 'Difficult Intubation',
    category: 'crisis',
    parentId: rootFolder.id,
    nowMs: 1100,
  });
  const subFolder = list.find((b) => b.label === 'Difficult Intubation')!;
  assert.equal(subFolder.parentId, rootFolder.id);

  // Nested sub-bookmarks inside subfolder & under a pinned page bookmark
  list = addOrUpdateBookmark(list, {
    pageNumber: 42,
    label: 'ASA Difficult Airway Algorithm',
    category: 'crisis',
    parentId: subFolder.id,
    nowMs: 1200,
  });
  const algoPin = list.find((b) => b.pageNumber === 42)!;

  list = addOrUpdateBookmark(list, {
    pageNumber: 45,
    label: 'Awake Fiberoptic Setup',
    category: 'table',
    parentId: algoPin.id,
    nowMs: 1300,
  });
  const awakePin = list.find((b) => b.pageNumber === 45)!;

  // Cycle protection: cannot move rootFolder underneath its grandchild algoPin
  assert.equal(wouldCreateBookmarkCycle(list, rootFolder.id, algoPin.id), true);
  const unchanged = moveBookmarkToParent(list, rootFolder.id, algoPin.id);
  assert.equal(unchanged.find((b) => b.id === rootFolder.id)?.parentId, undefined);

  // Tree indexing & visibility across expand/collapse & search filtering
  const tree = buildBookmarkTreeIndex(list);
  assert.equal(tree.anyNested, true);
  assert.equal(tree.descendantCountByParent.get(rootFolder.id), 3);

  const collapsed = computeVisibleBookmarkRows(tree, new Set<string>(), 'all', '');
  assert.equal(collapsed.length, 1);
  assert.equal(collapsed[0].bookmark.id, rootFolder.id);
  assert.equal(collapsed[0].firstTargetPage, 42);

  // Expanding all ancestors reveals full 4-level bookmark hierarchy
  const expanded = computeVisibleBookmarkRows(
    tree,
    new Set([rootFolder.id, subFolder.id, algoPin.id]),
    'all',
    ''
  );
  assert.deepEqual(
    expanded.map((r) => [r.bookmark.label, r.depth]),
    [
      ['Airway & Crisis', 0],
      ['Difficult Intubation', 1],
      ['ASA Difficult Airway Algorithm', 2],
      ['Awake Fiberoptic Setup', 3],
    ]
  );

  // Filtering by query matches deep leaf and auto-includes ancestor folder chain
  const filtered = computeVisibleBookmarkRows(tree, new Set<string>(), 'all', 'Fiberoptic');
  assert.equal(filtered.length, 4);
  assert.equal(filtered[3].bookmark.id, awakePin.id);

  // Deleting non-folder parent reparents its child bookmark instead of orphaning it
  const reparented = removeBookmark(list, algoPin.id);
  assert.equal(reparented.find((b) => b.id === awakePin.id)?.parentId, subFolder.id);

  // Deleting a folder cascades cleanly through nested descendants
  const cascaded = removeBookmark(reparented, rootFolder.id);
  assert.equal(cascaded.length, 0);

  // mergeBookBookmarks deduplicates folders across backups without colliding on pageNumber === 0
  const mergedFolders = mergeBookBookmarks(
    [
      { id: 'f1', pageNumber: 0, label: 'Dosing', category: 'dosing', isFolder: true, createdAt: 10 },
      { id: 'p1', pageNumber: 12, label: 'Propofol', category: 'dosing', parentId: 'f1', createdAt: 20 },
    ],
    [
      { id: 'f1_dup', pageNumber: 0, label: 'dosing', category: 'dosing', isFolder: true, createdAt: 30 },
      { id: 'f2', pageNumber: 0, label: 'Ventilation', category: 'table', isFolder: true, createdAt: 40 },
    ]
  );
  assert.equal(mergedFolders.length, 3);
});
