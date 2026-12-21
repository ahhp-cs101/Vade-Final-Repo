import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { safeDestroyPdfHandle } from './pdfReaderEngine';
import { findMatchesInPageTextItems } from './inDocSearch';
import { extractBookAbbreviationsOffline } from './pdfReaderEngine';
import type { TextbookMeta } from '../types/vade';

const ROOT = path.resolve(process.cwd());

test('safeDestroyPdfHandle resolves promptly even when destroy() hangs forever', async () => {
  const start = Date.now();
  await safeDestroyPdfHandle(
    {
      destroy: () => new Promise<void>(() => {}),
    },
    120
  );
  const elapsed = Date.now() - start;
  assert.ok(elapsed < 1000, `Expected bounded timeout, got ${elapsed}ms`);
});

test('safeDestroyPdfHandle swallows destroy rejections and handles null safely', async () => {
  await safeDestroyPdfHandle(null, 100);
  await safeDestroyPdfHandle(undefined, 100);
  await safeDestroyPdfHandle(
    {
      destroy: async () => {
        throw new Error('worker already terminated');
      },
    },
    100
  );
});

test('extractBookAbbreviationsOffline immediately honors pre-aborted AbortSignal', async () => {
  const controller = new AbortController();
  controller.abort();
  const fakeBook: TextbookMeta = {
    id: 'b-abbr-abort',
    title: 'Clinical Test',
    fileName: 'test.pdf',
    fileSizeBytes: 1024,
    totalPages: 10,
    coreStartPage: 1,
    coreEndPage: 10,
    unsavedAnnotationCount: 0,
    addedAt: Date.now(),
    lastOpenedAt: Date.now(),
    topics: [],
    detectionMethod: 'scanned_fallback',
  };

  const result = await extractBookAbbreviationsOffline(
    fakeBook,
    new Blob(['%PDF-1.4']),
    undefined,
    [1, 2, 3],
    { signal: controller.signal }
  );
  assert.equal(result.aborted, true);
  assert.deepEqual(result.entries, []);
  assert.deepEqual(result.scannedPages, []);
});

test('findMatchesInPageTextItems matches ligatures and Arabic diacritics/presentation forms', () => {
  const ligMatches = findMatchesInPageTextItems(
    [{ str: 'In\uFB01ltration and \uFB02uid therapy', x: 10, y: 100, width: 200, height: 12 }],
    'infiltration',
    5
  );
  assert.equal(ligMatches.length, 1);
  assert.equal(ligMatches[0].pageNumber, 5);
  assert.ok(ligMatches[0].rects[0].x2 > ligMatches[0].rects[0].x1);

  const arabicMatches = findMatchesInPageTextItems(
    [{ str: 'ارتفاع ضَغْط الدم الشرياني', x: 10, y: 80, width: 220, height: 12 }],
    'ضغط',
    9
  );
  assert.equal(arabicMatches.length, 1);
  assert.equal(arabicMatches[0].pageNumber, 9);
  assert.ok(arabicMatches[0].excerpt.includes('ضَغْط'));

  const alefMatches = findMatchesInPageTextItems(
    [{ str: 'إدارة الألم بعد الجراحة', x: 10, y: 60, width: 220, height: 12 }],
    'ادارة الالم',
    11
  );
  assert.equal(alefMatches.length, 1);
  assert.equal(alefMatches[0].pageNumber, 11);
});

test('Android native autocomplete preserves Unicode/Arabic letters and SafPdfPlugin scales ioExecutor', () => {
  const javaDb = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/vade/clinicalreader/VadeSearchDatabaseHelper.java'),
    'utf8'
  );
  assert.ok(
    javaDb.includes('replaceAll("[^\\\\p{L}\\\\p{N}-]", "")'),
    'Expected Unicode-safe regex in VadeSearchDatabaseHelper.autocompleteTerms'
  );
  assert.ok(
    !javaDb.includes('replaceAll("[^a-z0-9-]", "")'),
    'ASCII-only sanitization must not remain in autocompleteTerms'
  );

  const safPlugin = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/vade/clinicalreader/SafPdfPlugin.java'),
    'utf8'
  );
  assert.ok(
    safPlugin.includes('Executors.newFixedThreadPool(4)'),
    'Expected SafPdfPlugin ioExecutor to have 4 threads'
  );
});

test('BookAbbreviationsModal exposes Cancel button and wires AbortSignal safely', () => {
  const modal = fs.readFileSync(
    path.join(ROOT, 'src/components/BookAbbreviationsModal.tsx'),
    'utf8'
  );
  assert.ok(modal.includes('cancel-book-abbreviations-scan-btn'));
  assert.ok(modal.includes('signal: controller.signal'));
  assert.ok(modal.includes('onPauseBackgroundIndexing?.()'));
});

test('Search and reflow worker clients enforce RPC timeouts', () => {
  const intel = fs.readFileSync(path.join(ROOT, 'src/lib/intelligenceClient.ts'), 'utf8');
  const reflow = fs.readFileSync(path.join(ROOT, 'src/lib/reflowWorkerClient.ts'), 'utf8');
  assert.ok(intel.includes('timed out after'));
  assert.ok(reflow.includes('timed out after'));
});

test('idbInvertedBackend handles blocked upgrades and timeout on openDb', () => {
  const idb = fs.readFileSync(path.join(ROOT, 'src/lib/idbInvertedBackend.ts'), 'utf8');
  assert.ok(idb.includes('req.onblocked'));
  assert.ok(idb.includes('Timed out opening Vade search index DB'));
  assert.ok(idb.includes('indexedDB.cmp'));
});
