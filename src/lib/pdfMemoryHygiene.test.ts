import assert from 'node:assert/strict';
import test from 'node:test';
import { runPdfMemoryTrim } from './pdfMemoryHygiene';

test('runPdfMemoryTrim preserves active book handle when hidden but clears bitmaps on Android', async () => {
  const calls: string[] = [];
  await runPdfMemoryTrim('hidden', {
    getActiveBookId: () => 'book-1',
    releaseInactiveBooks: (keep) => {
      calls.push(`releaseInactive:${keep}`);
    },
    clearActiveBitmaps: (id) => {
      calls.push(`clearBitmaps:${id}`);
    },
    releaseMuPdf: () => {
      calls.push('releaseMuPdf');
    },
    terminateReflow: () => {
      calls.push('terminateReflow');
    },
    isAndroid: () => true,
  });

  assert.deepEqual(calls, ['releaseInactive:book-1', 'clearBitmaps:book-1', 'releaseMuPdf']);
});

test('runPdfMemoryTrim terminates worker and clears all handles on pagehide', async () => {
  const calls: string[] = [];
  await runPdfMemoryTrim('pagehide', {
    getActiveBookId: () => 'book-1',
    releaseInactiveBooks: (keep) => {
      calls.push(`releaseInactive:${keep}`);
    },
    clearActiveBitmaps: (id) => {
      calls.push(`clearBitmaps:${id}`);
    },
    releaseMuPdf: () => {
      calls.push('releaseMuPdf');
    },
    terminateReflow: () => {
      calls.push('terminateReflow');
    },
    isAndroid: () => false,
  });

  assert.deepEqual(calls, [
    'releaseInactive:null',
    'clearBitmaps:book-1',
    'releaseMuPdf',
    'terminateReflow',
  ]);
});
