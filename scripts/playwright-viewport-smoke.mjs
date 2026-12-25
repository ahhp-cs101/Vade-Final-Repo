import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

async function loadChromium() {
  const candidates = [
    'playwright',
    'playwright-core',
    '/usr/local/share/bun-global/node_modules/playwright-core/index.mjs',
  ];
  for (const mod of candidates) {
    try {
      const target = mod.startsWith('/') ? pathToFileURL(mod).href : mod;
      const loaded = await import(target);
      if (loaded?.chromium) return loaded.chromium;
      if (loaded?.default?.chromium) return loaded.default.chromium;
    } catch {
      // Try next candidate
    }
  }
  throw new Error(
    'Unable to locate playwright or playwright-core. Install playwright or ensure PLAYWRIGHT_CORE is present.'
  );
}

function parseArgs(argv) {
  let screenshotDir = null;
  let url = process.env.VADE_SMOKE_URL || null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--screenshots' && argv[i + 1]) {
      screenshotDir = path.resolve(argv[i + 1]);
      i++;
    } else if (argv[i] === '--url' && argv[i + 1]) {
      url = argv[i + 1];
      i++;
    }
  }
  return { screenshotDir, url };
}

async function waitForServer(url, timeoutMs = 20_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Retry until ready
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function auditViewportGeometry(page, label, viewport) {
  const report = await page.evaluate(() => {
    const vw = window.innerWidth;
    const sw = document.documentElement.scrollWidth;

    const nodes = Array.from(
      document.querySelectorAll('button, a[href], [role="tab"], input:not([type="hidden"]), select')
    );

    const visible = [];
    for (const el of nodes) {
      if (!(el instanceof HTMLElement)) continue;
      if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      // Ignore off-screen horizontally scrolled chip strips cleanly clamped by an overflow container
      const clipAncestor = el.closest('[class*="overflow-x-auto"], [class*="overflow-hidden"]');
      if (clipAncestor) {
        const cr = clipAncestor.getBoundingClientRect();
        if (r.right <= cr.left + 2 || r.left >= cr.right - 2) continue;
      }
      visible.push({
        el,
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('data-testid') || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 48),
        testid: el.getAttribute('data-testid') || '',
        rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
      });
    }

    const overlaps = [];
    for (let i = 0; i < visible.length; i++) {
      for (let j = i + 1; j < visible.length; j++) {
        const a = visible[i];
        const b = visible[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        // Skip elements in different stacking portals (e.g. dimmed backdrop behind active modal/drawer)
        const aModal = a.el.closest('[role="dialog"], [aria-modal="true"]');
        const bModal = b.el.closest('[role="dialog"], [aria-modal="true"]');
        if (aModal !== bModal) continue;

        const ix = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const iy = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (ix > 4 && iy > 4) {
          overlaps.push({
            a: `${a.tag}(${a.testid || a.text})`,
            b: `${b.tag}(${b.testid || b.text})`,
            ix: Math.round(ix),
            iy: Math.round(iy),
          });
        }
      }
    }

    return {
      vw,
      sw,
      horizontalOverflowPx: Math.max(0, sw - vw),
      overlaps,
      interactiveCount: visible.length,
    };
  });

  assert.ok(
    report.horizontalOverflowPx <= 2,
    `[${viewport.name} · ${label}] Horizontal overflow detected: scrollWidth=${report.sw}px > innerWidth=${report.vw}px`
  );
  assert.equal(
    report.overlaps.length,
    0,
    `[${viewport.name} · ${label}] Overlapping interactive controls: ${JSON.stringify(report.overlaps)}`
  );
  return report;
}

async function maybeShot(page, screenshotDir, fileName) {
  if (!screenshotDir) return;
  await fs.mkdir(screenshotDir, { recursive: true });
  await page.screenshot({ path: path.join(screenshotDir, fileName), fullPage: false });
}

async function runSmokeSuite() {
  const { screenshotDir, url: providedUrl } = parseArgs(process.argv.slice(2));
  const port = 4177;
  const targetUrl = providedUrl || `http://127.0.0.1:${port}/`;
  let previewProc = null;

  if (!providedUrl) {
    previewProc = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
      stdio: 'ignore',
      detached: false,
    });
    await waitForServer(targetUrl);
  }

  const chromium = await loadChromium();
  const browser = await chromium.launch({ headless: true });

  const viewports = [
    { name: 'mobile-360x780', width: 360, height: 780 },
    { name: 'tablet-1024x768', width: 1024, height: 768 },
  ];

  const consoleErrors = [];
  const pageErrors = [];

  try {
    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(`[${vp.name}] ${msg.text()}`);
        }
      });
      page.on('pageerror', (err) => {
        pageErrors.push(`[${vp.name}] ${err.stack || err.message}`);
      });

      // 1. Check first-run setup screen before entering main workspace
      await page.goto(targetUrl, { waitUntil: 'networkidle' });
      await page.waitForSelector('button', { timeout: 10_000 });
      await auditViewportGeometry(page, 'FirstRunSetup', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-00-setup.png`);

      // Skip setup & reload with seeded realistic book + highlight + card + study note
      await page.evaluate(async () => {
        localStorage.setItem(
          'vade_first_run_setup_v1',
          JSON.stringify({ completedAt: Date.now(), version: '6.3.0' })
        );
        await new Promise((resolve, reject) => {
          const req = indexedDB.open('vade_offline_library_v1', 6);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('pdf_blobs')) db.createObjectStore('pdf_blobs');
            if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('annotations')) {
              const s = db.createObjectStore('annotations', { keyPath: 'id' });
              s.createIndex('by_book', 'bookId', { unique: false });
            }
            if (!db.objectStoreNames.contains('cards')) db.createObjectStore('cards', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('logs')) db.createObjectStore('logs', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('card_images')) db.createObjectStore('card_images');
            if (!db.objectStoreNames.contains('page_text_index')) {
              const s = db.createObjectStore('page_text_index', { keyPath: 'id' });
              s.createIndex('by_book', 'bookId', { unique: false });
            }
            if (!db.objectStoreNames.contains('inverted_postings')) {
              db.createObjectStore('inverted_postings', { keyPath: 'token' });
            }
            if (!db.objectStoreNames.contains('index_meta')) db.createObjectStore('index_meta', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('concept_facts')) {
              const s = db.createObjectStore('concept_facts', { keyPath: 'id' });
              s.createIndex('by_book', 'bookId', { unique: false });
              s.createIndex('by_concept', 'conceptIds', { unique: false, multiEntry: true });
            }
            if (!db.objectStoreNames.contains('study_notebooks')) {
              db.createObjectStore('study_notebooks', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('study_note_folders')) {
              const s = db.createObjectStore('study_note_folders', { keyPath: 'id' });
              s.createIndex('by_notebook', 'notebookId', { unique: false });
            }
            if (!db.objectStoreNames.contains('study_notes')) {
              const s = db.createObjectStore('study_notes', { keyPath: 'id' });
              s.createIndex('by_notebook', 'notebookId', { unique: false });
              s.createIndex('by_folder', 'folderId', { unique: false });
              s.createIndex('by_daily_date', 'dailyDateIso', { unique: false });
            }
            if (!db.objectStoreNames.contains('note_media')) db.createObjectStore('note_media');
            if (!db.objectStoreNames.contains('note_media_meta')) {
              const s = db.createObjectStore('note_media_meta', { keyPath: 'id' });
              s.createIndex('by_fileName', 'fileName', { unique: false });
            }
          };
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction(
              ['pdf_blobs', 'books', 'annotations', 'cards', 'study_notebooks', 'study_notes', 'page_text_index'],
              'readwrite'
            );
            const now = Date.now();
            tx.objectStore('pdf_blobs').put(
              new Blob(['%PDF-1.4\n%%EOF\n'], { type: 'application/pdf' }),
              'book_smoke_miller'
            );
            tx.objectStore('books').put({
              id: 'book_smoke_miller',
              title: "Miller's Clinical Anesthesia",
              fileName: 'miller.pdf',
              fileSizeBytes: 2048000,
              totalPages: 120,
              addedAt: now - 10000,
              lastOpenedAt: now,
              lastViewedPage: 12,
              detectionMethod: 'outline',
              coreStartPage: 1,
              coreEndPage: 120,
              unsavedAnnotationCount: 0,
              topics: [
                {
                  id: 'topic_airway_smoke',
                  bookId: 'book_smoke_miller',
                  title: 'Airway Management & Rapid Sequence',
                  startPage: 1,
                  endPage: 40,
                  pageCount: 40,
                  depth: 1,
                  excluded: false,
                  status: 'unread',
                  readCount: 1,
                },
              ],
            });
            tx.objectStore('annotations').put({
              id: 'ann_smoke_1',
              bookId: 'book_smoke_miller',
              pageNumber: 12,
              kind: 'highlight',
              color: 'rose',
              selectedText: 'Sugammadex 16 mg/kg provides immediate reversal of rocuronium blockade.',
              noteText: 'Critical crisis dosing pearl',
              rects: [{ x1: 60, y1: 520, x2: 340, y2: 540 }],
              createdAt: now - 5000,
              updatedAt: now - 5000,
            });
            tx.objectStore('cards').put({
              id: 'card_smoke_1',
              bookId: 'book_smoke_miller',
              topicId: 'topic_airway_smoke',
              topicTitle: 'Airway Management & Rapid Sequence',
              pageNumber: 12,
              cardType: 'cloze',
              front: 'ما هي الجرعة الفورية لـ {{c1::Sugammadex 16 mg/kg}} لعكس rocuronium؟',
              back: 'الجرعة القياسية أعلى من 2-4 mg/kg في حالات الطوارئ.',
              intervalDays: 1,
              easeFactor: 2.5,
              reps: 1,
              lapses: 0,
              dueAt: now - 1000,
              createdAt: now - 4000,
            });
            tx.objectStore('study_notebooks').put({
              id: 'nb_smoke',
              name: 'Daily Study Logs',
              color: 'sage',
              createdAt: now - 8000,
              updatedAt: now - 8000,
            });
            tx.objectStore('study_notes').put({
              id: 'note_smoke_1',
              title: 'Airway Reversal Notes',
              notebookId: 'nb_smoke',
              tags: ['airway', 'reversal'],
              bookCitations: [
                {
                  id: 'cite_smoke_1',
                  bookId: 'book_smoke_miller',
                  bookTitle: "Miller's Clinical Anesthesia",
                  pageNumber: 12,
                  topicId: 'topic_airway_smoke',
                  topicTitle: 'Airway Management & Rapid Sequence',
                  label: 'Miller p. 12',
                  createdAt: now - 3000,
                },
              ],
              content:
                '# Airway Reversal\n\nUse sugammadex 16 mg/kg when immediate rescue is required ([Miller p. 12](vade://book/book_smoke_miller/page/12?topic=topic_airway_smoke)).',
              createdAt: now - 3000,
              updatedAt: now - 3000,
            });
            tx.objectStore('page_text_index').put({
              id: 'book_smoke_miller::12',
              bookId: 'book_smoke_miller',
              pageNumber: 12,
              text: 'Sugammadex 16 mg/kg rapidly encapsulates aminosteroid neuromuscular blockers. جرعة الطوارئ 2 mg/kg؟',
              updatedAt: now - 2000,
              indexVersion: 2,
            });
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          };
          req.onerror = () => reject(req.error);
        });
      });

      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('nav button:visible', { timeout: 10_000 });
      await auditViewportGeometry(page, 'WorkspaceExplore', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-01-explore.png`);

      // Switch across primary tabs cleanly
      for (const tabLabel of ['Library', 'Notebook', 'Review', 'Explore']) {
        const btn = page.locator('nav button:visible').filter({ hasText: tabLabel }).first();
        assert.ok((await btn.count()) > 0, `Expected visible nav button "${tabLabel}" on ${vp.name}`);
        await btn.click();
        await page.waitForTimeout(300);
        await auditViewportGeometry(page, `Tab-${tabLabel}`, vp);
      }

      // Exercise Library view + Re-OCR Scanned Pages action sheet flow
      await page.locator('nav button:visible').filter({ hasText: 'Library' }).first().click();
      await page.waitForTimeout(300);
      await auditViewportGeometry(page, 'Library', vp);
      const bookActionsBtn = page.getByTestId('book-actions-btn-book_smoke_miller');
      if (await bookActionsBtn.count()) {
        await bookActionsBtn.click();
        const sheet = page.getByTestId('book-actions-sheet');
        await sheet.waitFor({ state: 'visible', timeout: 5_000 });
        const reocrBtn = page.getByTestId('sheet-reocr-book-book_smoke_miller');
        await reocrBtn.waitFor({ state: 'visible', timeout: 5_000 });
        assert.match(await reocrBtn.innerText(), /Re-OCR/i);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
      }
      await maybeShot(page, screenshotDir, `${vp.name}-02-library.png`);

      // Exercise Notebook view (Study Notes list + Note Editor + CitationPeekPopover + Book Highlights + Distill button)
      await page.locator('nav button:visible').filter({ hasText: 'Notebook' }).first().click();
      await page.waitForTimeout(350);
      await auditViewportGeometry(page, 'Notebook-List', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-03-notebook.png`);

      const seededNoteBtn = page.getByTestId('study-note-list-item-note_smoke_1');
      if (await seededNoteBtn.count()) {
        await seededNoteBtn.click();
        await page.waitForTimeout(300);
        await auditViewportGeometry(page, 'Notebook-ReadNote', vp);
        await maybeShot(page, screenshotDir, `${vp.name}-04-note-read.png`);

        // Click Textbook Citation entry to open CitationPeekPopover & inspect snippet
        const citeBtn = page
          .locator('button:visible')
          .filter({ hasText: "Miller's Clinical Anesthesia" })
          .first();
        if (await citeBtn.count()) {
          await citeBtn.click();
          const peekModal = page.getByTestId('citation-peek-modal');
          await peekModal.waitFor({ state: 'visible', timeout: 5000 });
          await page.waitForTimeout(150);
          await auditViewportGeometry(page, 'Notebook-CitationPeek', vp);
          assert.ok((await peekModal.count()) > 0, `Expected citation-peek-modal to open on ${vp.name}`);
          const snippet = await page.getByTestId('citation-peek-snippet').innerText();
          assert.match(snippet, /Sugammadex 16 mg\/kg/i);
          await maybeShot(page, screenshotDir, `${vp.name}-05-citation-peek.png`);
          await page.getByTestId('citation-peek-close-btn').click();
          await page.waitForTimeout(150);
        }

        const backToListBtn = page.getByRole('button', { name: 'Back to study notes list' });
        if ((await backToListBtn.count()) && (await backToListBtn.isVisible())) {
          await backToListBtn.click();
          await page.waitForTimeout(200);
        }
      }

      // Switch to Book Highlights segment & test Distill button if present
      const highlightsTab = page.locator('button:visible').filter({ hasText: 'Book Highlights' }).first();
      if (await highlightsTab.count()) {
        await highlightsTab.click();
        await page.waitForTimeout(250);
        await auditViewportGeometry(page, 'Notebook-BookHighlights', vp);
        const distillBtn = page.getByTestId('distill-chapter-btn').first();
        if (await distillBtn.count()) {
          await distillBtn.click();
          await page.waitForTimeout(250);
          await auditViewportGeometry(page, 'Notebook-AfterDistill', vp);
          const backAfterDistill = page.getByRole('button', { name: 'Back to study notes list' });
          if ((await backAfterDistill.count()) && (await backAfterDistill.isVisible())) {
            await backAfterDistill.click();
            await page.waitForTimeout(150);
          }
        }
      }

      // Exercise Review view & bilingual cloze reveal direction
      await page.locator('nav button:visible').filter({ hasText: 'Review' }).first().click();
      await page.waitForTimeout(300);
      await auditViewportGeometry(page, 'Review-Queue', vp);
      const cardFront = page.getByTestId('review-card-front');
      if (await cardFront.count()) {
        assert.equal(await cardFront.getAttribute('dir'), 'auto');
        const showAnswerBtn = page.getByTestId('review-show-answer-btn');
        if (await showAnswerBtn.count()) {
          await showAnswerBtn.click();
          await page.waitForTimeout(150);
          const ansSection = page.getByTestId('review-answer-section');
          await ansSection.waitFor({ state: 'visible', timeout: 5_000 });
          assert.ok((await ansSection.locator('[dir="auto"]').count()) > 0, 'Expected dir="auto" on revealed answer');
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
          await page.waitForTimeout(150);
          const rateGood = page.getByTestId('rate-good-btn');
          const bottomNav = page.locator('nav:visible').first();
          const [rateBox, navBox] = await Promise.all([rateGood.boundingBox(), bottomNav.boundingBox()]);
          if (rateBox && navBox && navBox.top > 400) {
            assert.ok(
              rateBox.y + rateBox.height <= navBox.y + 2,
              `Expected rate-good-btn (bottom=${Math.round(rateBox.y + rateBox.height)}) to clear bottom nav (top=${Math.round(navBox.y)})`
            );
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(100);
          // Switch back to unrevealed card view before auditing drawer
          await page.locator('nav button:visible').filter({ hasText: 'Explore' }).first().click();
          await page.waitForTimeout(200);
        }
      }
      await maybeShot(page, screenshotDir, `${vp.name}-06-review.png`);

      // Verify Global Search bilingual snippet dir="auto"
      await page.keyboard.press('Control+k');
      await page.waitForTimeout(200);
      const searchInput = page.getByTestId('global-search-input');
      if (await searchInput.isVisible().catch(() => false)) {
        await searchInput.fill('Sugammadex');
        await page.waitForTimeout(250);
        const firstResult = page.getByTestId('global-search-result-0');
        if (await firstResult.count()) {
          assert.ok((await firstResult.locator('[dir="auto"]').count()) > 0, 'Expected dir="auto" on global search snippet');
        }
        await page.keyboard.press('Escape');
        await page.waitForTimeout(150);
      }

      // Open Display Drawer -> Backup & Restore Modal -> Sync + WebDAV + Health
      await page.getByTestId('preferences-drawer-trigger').click();
      await page.waitForTimeout(250);
      await auditViewportGeometry(page, 'PreferencesDrawer', vp);

      const backupBtn = page.locator('button:visible').filter({ hasText: 'Backup & Restore' }).first();
      await backupBtn.click();
      await page.waitForTimeout(300);
      await auditViewportGeometry(page, 'BackupModal-Sync', vp);

      const webdavToggle = page.getByTestId('sync-provider-webdav');
      if (await webdavToggle.count()) {
        await webdavToggle.click();
        await page.waitForTimeout(150);
      }
      const webdavInput = page.getByTestId('webdav-url-input');
      await webdavInput.scrollIntoViewIfNeeded();
      await webdavInput.waitFor({ state: 'visible', timeout: 5_000 });
      await auditViewportGeometry(page, 'BackupModal-WebDAV', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-07-backup-sync.png`);

      const healthTab = page.locator('button:visible').filter({ hasText: /Search Index/i }).first();
      if (await healthTab.count()) {
        await healthTab.click();
        await page.waitForTimeout(200);
        await auditViewportGeometry(page, 'BackupModal-Health', vp);
      }

      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      await context.close();
    }
  } finally {
    await browser.close();
    if (previewProc) {
      previewProc.kill('SIGTERM');
    }
  }

  assert.equal(pageErrors.length, 0, `Uncaught page errors:\n${pageErrors.join('\n')}`);
  assert.equal(consoleErrors.length, 0, `Console errors:\n${consoleErrors.join('\n')}`);
  console.log('Playwright viewport smoke suite passed across 360x780 & 1024x768 with 0 overlaps & 0 errors.');
}

runSmokeSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
