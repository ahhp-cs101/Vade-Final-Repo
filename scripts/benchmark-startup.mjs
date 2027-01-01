// Run against a production build. Only temporary browser profiles are ever opened.
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const large = {
  books: 20, annotations: 10000, cards: 5000, logs: 2000,
  study_notebooks: 20, study_note_folders: 100, study_notes: 1793, note_media_meta: 500,
};
const empty = Object.fromEntries(Object.keys(large).map(store => [store, 0]));
const runs = Number(process.argv[2] ?? 5);
assert.ok(Number.isInteger(runs) && runs > 0 && runs <= 30, 'Expected 1–30 runs per fixture');
const viewport = { width: 360, height: 780 };
const fixtures = { empty, large };
if (process.argv[3] === '--compare') {
  for (const key of ['annotations', 'cards', 'study_notes']) {
    fixtures[`without_${key}`] = { ...large, [key]: 0 };
  }
}
let browserVersion;

async function seed(counts) {
  localStorage.setItem('vade_first_run_setup_v1', JSON.stringify({ completedAt: Date.now() }));
  localStorage.setItem('vade_settings_v1', JSON.stringify({
    version: 1, values: { startup: 'library' }, favorites: [], books: {},
    weekdays: [1, 2, 3, 4, 5], profiles: [], accentColor: '#1e4d45',
  }));
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('vade_offline_library_v1');
    request.onupgradeneeded = () => request.transaction.abort();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const now = Date.now();
  const tx = db.transaction([...Object.keys(counts), 'study_note_summaries'], 'readwrite');
  const complete = new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  const content = 'Synthetic study text for offline review. '.repeat(210);
  for (const [store, count] of Object.entries(counts)) {
    const target = tx.objectStore(store);
    for (let i = 0; i < count; i++) {
      const n = i % counts.books;
      const bookId = `book-${n}`;
      const bookTitle = `Volume ${n}`;
      const topic = { bookId, topicId: `topic-${n}`, topicTitle: 'Chapter' };
      const createdAt = now - i * 1000;
      const pageNumber = 1 + (i % 500);
      const base = { id: `${store}-${i}`, createdAt };
      const notebookId = `study_notebooks-${n}`;
      switch (store) {
        case 'books':
          target.add({ id: bookId, title: bookTitle, fileName: `${bookId}.pdf`, fileSizeBytes: 0,
            totalPages: 500, addedAt: createdAt, lastViewedPage: 1, detectionMethod: 'outline',
            coreStartPage: 1, coreEndPage: 500, unsavedAnnotationCount: 0,
            topics: [{ id: topic.topicId, bookId, title: topic.topicTitle, startPage: 1,
              endPage: 500, pageCount: 500, depth: 1, excluded: false, status: 'unread', readCount: 0 }] });
          break;
        case 'annotations':
          target.add({ ...base, bookId, pageNumber, source: 'vade', kind: 'highlight',
            color: 'rose', selectedText: content.slice(0, 180), syncedToPdf: true,
            rects: [{ x1: 20, y1: 40, x2: 180, y2: 60 }], updatedAt: createdAt });
          break;
        case 'cards':
          target.add({ ...base, ...topic, bookTitle, pageNumber, front: `Question ${i}`,
            back: content.slice(0, 240), stabilityDays: 1, difficulty: 4, reps: 1, lapses: 0,
            dueAt: now + (i % 2 ? 86400000 : -86400000) });
          break;
        case 'logs':
          target.add({ ...base, ...topic, bookTitle, completedAt: createdAt,
            pageRange: '1-3', confidence: 'solid', cardsCaptured: 1 });
          break;
        case 'study_notebooks':
          target.add({ ...base, name: `Notebook ${i}`, color: 'sage', updatedAt: createdAt });
          break;
        case 'study_note_folders':
          target.add({ ...base, name: `Folder ${i}`, notebookId, updatedAt: createdAt });
          break;
        case 'study_notes': {
          const summary = { ...base, title: `Note ${i}`, notebookId, folderId: `study_note_folders-${i % 100}`,
            tags: ['review'], bookCitations: [], updatedAt: createdAt };
          const body = `${i}\n${content}`;
          target.add({ ...summary, content: body });
          tx.objectStore('study_note_summaries').add({ ...summary, citedBookIds: [],
            contentLength: body.length, wordCount: body.trim().split(/\s+/).length });
          break;
        }
        case 'note_media_meta':
          target.add({ ...base, fileName: `${i}.webp`, kind: 'image', mimeType: 'image/webp', sizeBytes: 0 });
          break;
      }
    }
  }
  await complete;
  db.close();
}

// Inject before the first app script. Never inspect or export record contents.
function observe(counts) {
  const reads = {};
  const original = IDBObjectStore.prototype.getAll;
  IDBObjectStore.prototype.getAll = function (...args) {
    const name = this.name;
    const start = performance.now();
    const request = original.apply(this, args);
    if (this.transaction.db.name === 'vade_offline_library_v1' &&
        (Object.hasOwn(counts, name) || name === 'study_note_summaries') && !reads[name]) {
      const entry = reads[name] = { start };
      this.transaction.addEventListener('complete', () => {
        entry.end = performance.now();
        entry.count = request.result.length;
      }, { once: true });
    }
    return request;
  };
  const selector = counts.books ? '[data-testid="book-actions-btn-book-0"]'
    : '[data-testid="library-empty-setup-btn"]';
  let peak = 0;
  let visible = false;
  function frame() {
    peak = Math.max(peak, performance.memory.usedJSHeapSize);
    const button = document.querySelector(selector);
    const ready = Boolean(button?.offsetWidth && !button.disabled);
    if (ready && visible) {
      window.startupReport = { reads, libraryMs: performance.now(), heapMiB: peak / 1048576 };
      return;
    }
    visible = ready;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

async function sample(url, counts) {
  const profile = await mkdtemp(join(tmpdir(), 'vade-startup-'));
  const launch = () => chromium.launchPersistentContext(profile, {
    viewport, serviceWorkers: 'block', args: ['--enable-precise-memory-info'],
  });
  try {
    const setup = await launch();
    try {
      const page = setup.pages()[0];
      await page.goto(url);
      await page.getByRole('heading', { name: 'Set Up Vade' }).waitFor();
      await page.evaluate(seed, counts);
    } finally {
      await setup.close();
    }
    const context = await launch();
    try {
      browserVersion = context.browser()?.version();
      const page = context.pages()[0];
      const errors = [];
      page.on('pageerror', error => errors.push(error.name));
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await page.addInitScript(observe, counts);
      await page.goto(url, { waitUntil: 'commit' });
      await page.waitForFunction(() => window.startupReport, undefined, { timeout: 20000 });
      const { reads, libraryMs, heapMiB } = await page.evaluate(() => window.startupReport);
      assert.deepEqual(errors, []);
      assert.ok(heapMiB > 0);
      const times = {};
      for (const [name, expected] of Object.entries(counts)) {
        if (name === 'study_notes' && (!reads[name] || reads[name].end === undefined)) {
          times[name] = 0;
          continue;
        }
        assert.equal(reads[name]?.count, expected, `Unexpected ${name} count`);
        times[name] = reads[name].end - reads[name].start;
      }
      const entries = Object.values(reads).filter(r => r.end !== undefined);
      const readSpanMs = Math.max(...entries.map(r => r.end)) - Math.min(...entries.map(r => r.start));
      const deferredNotes = (!reads.study_notes || reads.study_notes.end === undefined) ? 1 : 0;
      if (counts.books) {
        await page.locator('nav button:visible').filter({ hasText: 'Explore' }).first().click();
        await page.waitForFunction(() => window.startupReport.reads.study_note_summaries?.end !== undefined);
        const after = await page.evaluate(() => window.startupReport.reads);
        assert.equal(after.study_note_summaries.count, counts.study_notes);
        assert.equal(after.study_notes, undefined, 'Library and Explore should not load note bodies');
      }
      return { libraryMs, readSpanMs, heapMiB, deferredNotes, ...times };
    } finally {
      await context.close();
    }
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}

function summarize(samples) {
  return Object.fromEntries(Object.keys(samples[0]).map(key => {
    const sorted = samples.map(row => row[key]).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    return [key, { min: sorted[0], median, max: sorted.at(-1) }];
  }));
}

const server = await preview({ preview: { host: '127.0.0.1', port: 4188, strictPort: true } });
try {
  const names = Object.keys(fixtures);
  const results = Object.fromEntries(names.map(name => [name, []]));
  for (let i = 0; i < runs; i++) {
    for (let j = 0; j < names.length; j++) {
      const key = names[(i + j) % names.length];
      results[key].push(await sample(server.resolvedUrls.local[0], fixtures[key]));
    }
  }
  console.log(JSON.stringify({
    platform: process.platform, arch: process.arch, node: process.version, viewport, runs,
    cpu: cpus()[0]?.model, chromium: browserVersion, counts: fixtures,
    ...Object.fromEntries(names.map(name => [name, summarize(results[name])])),
  }, (_, value) => typeof value === 'number' ? Math.round(value * 100) / 100 : value, 2));
} finally {
  await server.close();
}
