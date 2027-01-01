// Run after the production build. Only disposable, synthetic browser profiles are used.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

async function makePdf(id) {
  const pdf = await PDFDocument.create();
  for (let i = 1; i <= 4; i++) {
    pdf.addPage().drawText(`Synthetic volume ${id} page ${i} - Airway study material`, { x: 40, y: 650, size: 14 });
  }
  return Buffer.from(await pdf.save());
}

async function seed(files) {
  localStorage.setItem('vade_first_run_setup_v1', '1');
  if (!files) return;
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('vade_offline_library_v1');
    request.onupgradeneeded = () => request.transaction.abort();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  const tx = db.transaction(['books', 'pdf_blobs', 'annotations', 'cards', 'study_notes', 'study_note_summaries'], 'readwrite');
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  const bookCitations = [];
  for (const [id, data] of Object.entries(files)) {
    const blob = new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'application/pdf' });
    const fileName = `${id}.pdf`;
    const title = 'Same title';
    const pageNumber = id === 'alpha' ? 2 : 3;
    const topicId = `topic-${id}`;
    tx.objectStore('pdf_blobs').put(blob, id);
    tx.objectStore('books').put({
      id, title, fileName, fileSizeBytes: blob.size, totalPages: 4, addedAt: 1, lastViewedPage: 1,
      detectionMethod: 'outline', coreStartPage: 1, coreEndPage: 4, unsavedAnnotationCount: 1,
      topics: [{ id: topicId, bookId: id, title: 'Airway', startPage: 1, endPage: 4, pageCount: 4,
        depth: 1, excluded: false, status: 'unread', readCount: 0 }],
    });
    const location = { bookId: id, bookTitle: title, pageNumber, topicId };
    bookCitations.push({ ...location, id: `cite-${id}`, source: { fileName, bytes: blob.size, capturedAt: 1 } });
    tx.objectStore('annotations').put({
      ...location, id: `mark-${id}`, kind: 'highlight', selectedText: `Airway passage ${id}`,
      color: 'rose', source: 'vade', syncedToPdf: false, createdAt: 1, updatedAt: 1,
      rects: [{ x1: 40, y1: 650, x2: 120, y2: 661 }],
    });
    tx.objectStore('cards').put({
      ...location, id: `card-${id}`, front: `Airway question ${id}`, back: `Answer ${id}`,
      topicTitle: 'Airway', createdAt: 1, difficulty: 3, stabilityDays: 1, reps: 0, lapses: 0, dueAt: 1,
    });
  }
  bookCitations.push({ id: 'lost', bookId: 'missing', bookTitle: 'Missing volume', pageNumber: 2 });
  const summary = {
    id: 'comparison', title: 'Compare sources', tags: [], bookCitations,
    createdAt: 1, updatedAt: 1,
  };
  tx.objectStore('study_notes').put({ ...summary, content: 'Synthetic note' });
  tx.objectStore('study_note_summaries').put({
    ...summary, citedBookIds: ['alpha', 'beta', 'missing'], wordCount: 2, contentLength: 14,
  });
  await done;
  db.close();
}

async function openBackup(page) {
  await page.getByTestId('preferences-drawer-trigger').click();
  await page.getByLabel('Search settings').fill('backup');
  await page.locator('button:visible').filter({ hasText: 'Backup & Restore' }).first().click();
  await page.getByTestId('pref-open-backup-btn').click();
}

async function library(page) {
  await page.locator('nav button:visible').filter({ hasText: 'Library' }).first().click();
}

async function followLinks(page, changed) {
  await library(page);
  await page.getByTestId('continue-reading-btn-alpha').click();
  await page.locator('canvas:visible').first().waitFor();
  await page.getByTestId('dock-cross-lookup-btn').click();
  const drawer = page.getByTestId('reader-cross-lookup-drawer');
  await drawer.getByLabel('Cross-book lookup query').fill('Airway');
  await drawer.getByText(/Notes citing matched pages/).click();
  const link = drawer.getByRole('button', { name: /Compare sources/ });
  assert.match(await link.innerText(), /p\. 3/);
  assert.equal((await link.innerText()).includes('File or edition changed'), changed);
  const reads = await page.evaluate(() => window.noteReads);
  assert.equal(reads.bodies, 0, 'Browsing and citation lookup should leave full notes on disk');
  assert.ok(reads.indexed > 0, 'Single-book lookup should query by_cited_book');
  await link.click();
  await page.getByText('Book unavailable', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.noteReads.bodies), 1);
  assert.ok(await page.getByRole('button', { name: /^Missing volume/ }).isDisabled());
  for (const [id, number] of [['alpha', 2], ['beta', 3]]) {
    const group = page.getByTestId(`cited-page-${id}-${number}`);
    await group.locator('summary').first().click();
    await group.getByText(`Airway passage ${id}`).waitFor();
    await group.getByText(`Airway question ${id}`).click();
    await group.getByText(`Answer ${id}`).waitFor();
    assert.equal((await group.innerText()).includes('File or edition changed'), changed && id === 'beta');
  }
  await page.getByTestId('cited-page-beta-3').getByRole('button', { name: /Preview source/ }).click();
  await page.getByTestId('citation-peek-open-reader-btn').click();
  const tab = page.getByTestId('reader-tab-beta');
  await tab.waitFor({ state: 'attached' });
  assert.equal(await tab.getAttribute('aria-selected'), 'true');
  assert.match(await tab.textContent(), /p\.3$/);
  await page.waitForFunction(() => {
    const canvas = document.querySelector('[data-vertical-page="3"] canvas');
    return canvas && canvas.width > 100 && canvas.height > 100;
  });
}

const server = await preview({ preview: { host: '127.0.0.1', port: 4189, strictPort: true } });
const url = 'http://localhost:4189/';
const dir = await mkdtemp(join(tmpdir(), 'vade-links-'));
let context;
let page;
const errors = [];
async function launch(profile, offline = false, viewport = { width: 1024, height: 768 }) {
  await context?.close();
  context = await chromium.launchPersistentContext(join(dir, profile), { viewport, offline });
  page = context.pages()[0];
  await page.addInitScript(() => {
    window.noteReads = { bodies: 0, indexed: 0 };
    const read = IDBObjectStore.prototype.getAll;
    IDBObjectStore.prototype.getAll = function (...args) {
      if (this.name === 'study_notes') window.noteReads.bodies++;
      return read.apply(this, args);
    };
    const query = IDBIndex.prototype.getAll;
    IDBIndex.prototype.getAll = function (...args) {
      if (this.name === 'by_cited_book') window.noteReads.indexed++;
      return query.apply(this, args);
    };
  });
  page.on('pageerror', err => errors.push(err.message));
  page.setDefaultTimeout(9000);
  // Allow the first page load and the local precache to finish on busy CI runners.
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });
  if (!offline) {
    await page.getByRole('heading', { name: 'Set Up Vade' }).waitFor();
    await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated',
      undefined, {timeout: 30_000});
  }
}

try {
  const files = { alpha: await makePdf('alpha'), beta: await makePdf('beta') };
  await launch('source');
  await page.evaluate(seed, { alpha: files.alpha.toString('base64'), beta: files.beta.toString('base64') });
  await page.reload();
  await followLinks(page, false);
  await page.reload();
  await openBackup(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-backup-btn').click()]);
  const buffer = await readFile(await download.path());
  assert.equal(JSON.parse(buffer).studyNotes[0].bookCitations.length, 3);
  assert.equal(JSON.parse(buffer).studyNotes[0].content, 'Synthetic note');
  console.log('Reader → note → cited PDF and export passed.');

  await launch('restored');
  await page.evaluate(seed);
  await page.reload();
  await openBackup(page);
  const [picker] = await Promise.all([page.waitForEvent('filechooser'), page.getByTestId('restore-backup-pick-btn').click()]);
  await picker.setFiles({ name: 'synthetic.json', mimeType: 'application/json', buffer });
  // Fail late in the actual IndexedDB transaction, after books and cards
  // have been queued. The same preview must remain usable for a retry.
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'study_notes' && this.transaction.objectStoreNames.contains('books')) {
        IDBObjectStore.prototype.put = put;
        throw new DOMException('Synthetic storage pressure', 'QuotaExceededError');
      }
      return put.apply(this, args);
    };
  });
  await page.getByTestId('confirm-restore-backup-btn').click();
  await page.getByText(/Restore rolled back/).waitFor();
  const counts = await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('vade_offline_library_v1');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const names = ['books', 'annotations', 'cards', 'study_notes'];
    const tx = db.transaction(names);
    const queries = names.map(name => tx.objectStore(name).count());
    db.close();
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
    return queries.map(query => query.result);
  });
  assert.deepEqual(counts, [0, 0, 0, 0]);
  await page.getByTestId('confirm-restore-backup-btn').click();
  await page.getByText(/Workspace restored cleanly/).waitFor();
  await page.reload();
  await library(page);
  for (const [id, pdf] of Object.entries(files)) {
    const [input] = await Promise.all([page.waitForEvent('filechooser'), page.getByTestId(`relink-pdf-btn-${id}`).click()]);
    const name = id === 'beta' ? 'renamed.pdf' : 'alpha.pdf';
    await input.setFiles({ name, mimeType: 'application/pdf', buffer: pdf });
    await page.getByText(`Relinked "Same title" to ${name}.`, { exact: true }).first().waitFor();
  }
  console.log('Simulated quota rollback, retry in a fresh profile and both PDF relinks passed.');
  for (const viewport of [{ width: 1024, height: 768 }, { width: 360, height: 780 }]) {
    await launch('restored', true, viewport);
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    await followLinks(page, true);
    console.log(`Offline restart, changed file warning and source navigation passed at ${viewport.width}px.`);
  }
  assert.deepEqual(errors, []);
} catch (err) {
  if (page && !page.isClosed()) console.error((await page.locator('body').innerText()).slice(-900), errors);
  throw err;
} finally {
  await context?.close();
  await server.close();
  await rm(dir, { recursive: true, force: true });
}
