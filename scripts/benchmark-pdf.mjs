// Run against a production build (`npm run build && npm run bench:pdf`).
// Uses only synthetic PDFs and disposable browser profiles.
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const runs = Number(process.argv[2] ?? 3);
assert.ok(Number.isInteger(runs) && runs > 0 && runs <= 20, 'Expected 1–20 runs per viewport');

const viewports = [
  { name: 'phone_360x780@2x', width: 360, height: 780, deviceScaleFactor: 2 },
  { name: 'tablet_1024x768@2x', width: 1024, height: 768, deviceScaleFactor: 2 },
];

const PAGE_COUNT = 40;
const BOOK_ID = 'book_bench_pdf';

async function createSyntheticPdfBase64() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const para =
    'Synthetic clinical reference text covering pharmacokinetics, dose-response curves, ' +
    'airway management algorithms, hemodynamic monitoring, and ventilator mechanics. ';

  for (let i = 1; i <= PAGE_COUNT; i++) {
    const page = pdf.addPage([612, 792]);
    // Header band
    page.drawRectangle({ x: 40, y: 726, width: 532, height: 28, color: rgb(0.92, 0.95, 0.94) });
    page.drawText(`Chapter ${Math.ceil(i / 8)} — Synthetic Benchmark Page ${i}`, {
      x: 50,
      y: 735,
      size: 13,
      font: bold,
      color: rgb(0.1, 0.25, 0.22),
    });

    // Two-column body text
    for (let col = 0; col < 2; col++) {
      const x = col === 0 ? 40 : 316;
      let y = 700;
      for (let line = 0; line < 20; line++) {
        const start = ((i + col * 7 + line * 11) * 3) % (para.length - 44);
        page.drawText(para.slice(start, start + 42), {
          x,
          y,
          size: 8.5,
          font,
          color: rgb(0.12, 0.14, 0.16),
        });
        y -= 13;
      }
    }

    // Vector clinical table grid
    const tableY = 390;
    const rows = 8;
    const cols = 4;
    const colW = 133;
    const rowH = 22;
    for (let r = 0; r <= rows; r++) {
      page.drawLine({
        start: { x: 40, y: tableY - r * rowH },
        end: { x: 40 + cols * colW, y: tableY - r * rowH },
        thickness: r === 0 || r === 1 ? 1.2 : 0.6,
        color: rgb(0.35, 0.42, 0.4),
      });
    }
    for (let c = 0; c <= cols; c++) {
      page.drawLine({
        start: { x: 40 + c * colW, y: tableY },
        end: { x: 40 + c * colW, y: tableY - rows * rowH },
        thickness: 0.6,
        color: rgb(0.35, 0.42, 0.4),
      });
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        page.drawText(r === 0 ? `Metric ${c + 1}` : `Val ${(i * 3 + r * c) % 97} mg`, {
          x: 48 + c * colW,
          y: tableY - r * rowH - 15,
          size: 8,
          font: r === 0 ? bold : font,
          color: rgb(0.12, 0.16, 0.18),
        });
      }
    }

    // Shaded callout box + vector waveform curve
    page.drawRectangle({
      x: 40,
      y: 72,
      width: 532,
      height: 110,
      color: rgb(0.95, 0.96, 0.98),
      borderColor: rgb(0.2, 0.35, 0.45),
      borderWidth: 1,
    });
    for (let s = 0; s < 50; s++) {
      const x1 = 56 + s * 10;
      const x2 = 56 + (s + 1) * 10;
      const y1 = 126 + Math.sin((s + i) * 0.45) * 28;
      const y2 = 126 + Math.sin((s + 1 + i) * 0.45) * 28;
      page.drawLine({
        start: { x: x1, y: y1 },
        end: { x: x2, y: y2 },
        thickness: 1.5,
        color: rgb(0.12, 0.38, 0.34),
      });
    }
  }

  return pdf.saveAsBase64();
}

async function seedPdfWorkspace({ base64, bookId, totalPages }) {
  localStorage.setItem('vade_first_run_setup_v1', JSON.stringify({ completedAt: Date.now() }));
  localStorage.setItem(
    'vade_settings_v1',
    JSON.stringify({
      version: 1,
      values: { startup: 'library' },
      favorites: [],
      books: {},
      weekdays: [1, 2, 3, 4, 5],
      profiles: [],
      accentColor: '#1e4d45',
    }),
  );
  const bytes = Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0));
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('vade_offline_library_v1');
    req.onupgradeneeded = () => req.transaction.abort();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  await new Promise((resolve, reject) => {
    const now = Date.now();
    const tx = db.transaction(['pdf_blobs', 'books'], 'readwrite');
    tx.objectStore('pdf_blobs').put(blob, bookId);
    tx.objectStore('books').put({
      id: bookId,
      title: 'Synthetic PDF Benchmark',
      fileName: 'bench.pdf',
      fileSizeBytes: blob.size,
      totalPages,
      addedAt: now - 5000,
      lastViewedPage: 1,
      detectionMethod: 'outline',
      coreStartPage: 1,
      coreEndPage: totalPages,
      unsavedAnnotationCount: 0,
      topics: [
        {
          id: 'topic_bench_1',
          bookId,
          title: 'Synthetic Chapter 1',
          startPage: 1,
          endPage: totalPages,
          pageCount: totalPages,
          depth: 1,
          excluded: false,
          status: 'unread',
          readCount: 0,
        },
      ],
    });
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  db.close();
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

const waitFrames = (page, count = 2) =>
  page.evaluate(
    (n) =>
      new Promise((resolve) => {
        let left = n;
        const tick = () => (--left <= 0 ? resolve() : requestAnimationFrame(tick));
        requestAnimationFrame(tick);
      }),
    count,
  );

async function measureSample(baseUrl, pdfBase64, vp) {
  const profileDir = await mkdtemp(join(tmpdir(), 'vade-pdf-bench-'));
  const launchOpts = { headless: true };
  if (process.env.CHROME_PATH) launchOpts.executablePath = process.env.CHROME_PATH;
  const context = await chromium.launchPersistentContext(profileDir, {
    ...launchOpts,
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.deviceScaleFactor,
    serviceWorkers: 'block',
    args: ['--enable-precise-memory-info'],
  });
  try {
    const page = context.pages()[0] ?? (await context.newPage());
    const version = context.browser()?.version() ?? 'unknown';
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Set Up Vade' }).waitFor({ timeout: 15_000 });
    await page.evaluate(seedPdfWorkspace, {
      base64: pdfBase64,
      bookId: BOOK_ID,
      totalPages: PAGE_COUNT,
    });
    await page.reload({ waitUntil: 'networkidle' });
    const continueBtn = page.getByTestId(`continue-reading-btn-${BOOK_ID}`);
    await continueBtn.waitFor({ timeout: 15_000 });

    // 1. Open to first rendered non-blank canvas
    const openStart = await page.evaluate(() => performance.now());
    await continueBtn.click();
    await page.waitForFunction(() => {
      const c = document.querySelector('canvas');
      return c && c.width > 100 && c.height > 100;
    }, undefined, { timeout: 20_000 });
    await waitFrames(page, 2);
    const openToFirstCanvasMs = (await page.evaluate(() => performance.now())) - openStart;

    // Ensure horizontal single-page mode for deterministic page turns
    const selectMode = async (id) => {
      const trigger = page.getByTestId('reader-tools-trigger');
      const isInert = await trigger.evaluate((el) => Boolean(el.closest('[inert]')));
      if (isInert) {
        await page.mouse.click(vp.width / 2, vp.height / 2);
        await page.waitForFunction(
          () => !document.querySelector('[data-testid="reader-tools-trigger"]')?.closest('[inert]'),
          undefined,
          { timeout: 4_000 },
        );
      }
      await trigger.click({ timeout: 6_000 });
      await page.getByTestId(id).click({ timeout: 6_000 });
      await page.getByTestId('reader-tools-sheet').waitFor({ state: 'hidden', timeout: 6_000 });
    };
    await selectMode('layout-mode-horizontal');
    await waitFrames(page, 2);

    // 2. Single-page turn latency (5 turns forward)
    const turnSamples = [];
    for (let i = 0; i < 5; i++) {
      const t0 = await page.evaluate(() => performance.now());
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(
        (expected) => document.body.innerText.includes(`${expected} /`) || document.body.innerText.includes(`${expected}/`),
        i + 2,
        { timeout: 10_000 },
      );
      await waitFrames(page, 2);
      turnSamples.push((await page.evaluate(() => performance.now())) - t0);
    }

    // 3. Synthetic pen/ink stroke latency (40 pointer moves via real Playwright input)
    await page.getByTestId('dock-pen-btn').click({ timeout: 5_000 });
    await page.waitForFunction(
      () => document.querySelector('[data-testid="dock-pen-btn"]')?.getAttribute('aria-pressed') === 'true',
      undefined,
      { timeout: 4_000 },
    );
    const surfaceBox = await page.getByTestId('pdf-page-surface').boundingBox();
    assert.ok(surfaceBox && surfaceBox.width > 100 && surfaceBox.height > 100, 'Expected visible PDF surface');

    const startX = surfaceBox.x + surfaceBox.width * 0.2;
    const startY = surfaceBox.y + surfaceBox.height * 0.35;
    const steps = 40;
    const dx = (surfaceBox.width * 0.6) / steps;
    const moveDeltas = [];
    let liveInkSeen = false;

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    for (let i = 1; i <= steps; i++) {
      const t0 = await page.evaluate(() => performance.now());
      await page.mouse.move(startX + i * dx, startY + Math.sin(i * 0.35) * 32);
      const hasLive = await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => {
              const el = document.querySelector('[data-testid="pdf-live-ink-path"]');
              r(Boolean(el && (el.getAttribute('d') || '').length > 0));
            }),
          ),
      );
      if (hasLive) liveInkSeen = true;
      moveDeltas.push((await page.evaluate(() => performance.now())) - t0);
    }
    await page.mouse.up();
    await waitFrames(page, 3);
    const penCommitted = await page.evaluate(
      () => document.querySelectorAll('[data-testid="pdf-ink-group"]').length,
    );
    const penStats = { moveDeltas, committedGroups: penCommitted, liveInkSeen };

    // Exit pen mode so subsequent taps reveal chrome instead of drawing
    const penBtn = page.getByTestId('dock-pen-btn');
    if ((await penBtn.getAttribute('aria-pressed')) === 'true') {
      await penBtn.click({ timeout: 4_000 });
    }

    // 4. Vertical scroll canvas memory & heap sampling
    await selectMode('layout-mode-vertical');
    await page.getByTestId('pdf-vertical-scroll-view').waitFor({ timeout: 8_000 });
    await waitFrames(page, 3);

    let peakCanvases = 0;
    let peakNonZeroCanvases = 0;
    let peakCanvasMiB = 0;
    let peakHeapMiB = 0;
    for (let step = 0; step < 8; step++) {
      const snap = await page.evaluate(async (s) => {
        const scroller = document.querySelector('[data-testid="pdf-vertical-scroll-view"]');
        if (scroller) scroller.scrollTop = s * 700;
        await new Promise((r) => setTimeout(r, 220));
        const canvases = Array.from(document.querySelectorAll('canvas'));
        let bytes = 0;
        let nonZero = 0;
        for (const c of canvases) {
          if (c.width > 0 && c.height > 0) nonZero++;
          bytes += c.width * c.height * 4;
        }
        const heap = performance.memory ? performance.memory.usedJSHeapSize : 0;
        return { count: canvases.length, nonZero, canvasMiB: bytes / (1024 * 1024), heapMiB: heap / (1024 * 1024) };
      }, step);
      peakCanvases = Math.max(peakCanvases, snap.count);
      peakNonZeroCanvases = Math.max(peakNonZeroCanvases, snap.nonZero);
      peakCanvasMiB = Math.max(peakCanvasMiB, snap.canvasMiB);
      peakHeapMiB = Math.max(peakHeapMiB, snap.heapMiB);
    }

    // 5. Reflow switch latency
    const reflowStart = await page.evaluate(() => performance.now());
    await selectMode('layout-mode-reflow');
    await page.getByTestId('pdf-reflow-view').waitFor({ timeout: 10_000 });
    await waitFrames(page, 3);
    const reflowSwitchMs = (await page.evaluate(() => performance.now())) - reflowStart;

    return {
      version,
      openToFirstCanvasMs,
      pageTurnMedianMs: median(turnSamples),
      penMoveMedianMs: median(penStats.moveDeltas),
      penMoveP95Ms: percentile(penStats.moveDeltas, 95),
      penMoveMaxMs: Math.max(...penStats.moveDeltas),
      penCommitted: penStats.committedGroups,
      penLiveInk: penStats.liveInkSeen,
      peakCanvases,
      peakNonZeroCanvases,
      peakCanvasMiB,
      peakHeapMiB,
      reflowSwitchMs,
    };
  } finally {
    await context.close();
    await rm(profileDir, { recursive: true, force: true });
  }
}

async function main() {
  const pdfBase64 = await createSyntheticPdfBase64();
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const baseUrl = server.resolvedUrls.local[0];
  try {
    console.log(
      `PDF benchmark: Node ${process.version}, ${cpus().length} CPUs, ${PAGE_COUNT} synthetic pages, ${runs} runs/viewport`,
    );
    for (const vp of viewports) {
      const samples = [];
      for (let i = 0; i < runs; i++) {
        samples.push(await measureSample(baseUrl, pdfBase64, vp));
      }
      const row = {
        viewport: vp.name,
        chromium: samples[0].version,
        openMs: Number(median(samples.map((s) => s.openToFirstCanvasMs)).toFixed(1)),
        turnMs: Number(median(samples.map((s) => s.pageTurnMedianMs)).toFixed(1)),
        penMedMs: Number(median(samples.map((s) => s.penMoveMedianMs)).toFixed(1)),
        penP95Ms: Number(median(samples.map((s) => s.penMoveP95Ms)).toFixed(1)),
        penMaxMs: Number(median(samples.map((s) => s.penMoveMaxMs)).toFixed(1)),
        penLiveInk: samples.every((s) => s.penLiveInk),
        penCommitted: samples.map((s) => s.penCommitted).join('/'),
        peakCanvases: Math.max(...samples.map((s) => s.peakCanvases)),
        peakNonZeroCanvases: Math.max(...samples.map((s) => s.peakNonZeroCanvases)),
        peakCanvasMiB: Number(median(samples.map((s) => s.peakCanvasMiB)).toFixed(2)),
        peakHeapMiB: Number(median(samples.map((s) => s.peakHeapMiB)).toFixed(2)),
        reflowMs: Number(median(samples.map((s) => s.reflowSwitchMs)).toFixed(1)),
      };
      console.log(JSON.stringify(row));
    }
  } finally {
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
}

await main();
