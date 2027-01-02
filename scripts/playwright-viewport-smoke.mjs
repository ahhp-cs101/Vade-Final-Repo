import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { PDFArray, PDFDocument, PDFName } from 'pdf-lib';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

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
      if (el.closest('[inert]')) continue;
      if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      // Measure the painted portion of a scrolled control. Rows clipped by the
      // panel's scrollport cannot overlap its fixed header or adjacent panels.
      let { left,top,right,bottom } = r;
      if (style.position !== 'fixed') {
        for (let parent = el.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
          const css = getComputedStyle(parent);
          if (css.overflowX === 'visible' && css.overflowY === 'visible') continue;
          const bounds = parent.getBoundingClientRect();
          if (css.overflowX !== 'visible') {
            left = Math.max(left,bounds.left);
            right = Math.min(right,bounds.right);
          }
          if (css.overflowY !== 'visible') {
            top = Math.max(top,bounds.top);
            bottom = Math.min(bottom,bounds.bottom);
          }
          if (css.position === 'fixed') break;
        }
      }
      if (right <= left || bottom <= top) continue;
      visible.push({
        el,
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('data-testid') || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 48),
        testid: el.getAttribute('data-testid') || '',
        rect: { left,top,right,bottom,width:right-left,height:bottom-top },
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

async function checkChoice(page, group, key, expected) {
  const selected = group.locator('[aria-selected=true], [aria-checked=true]');
  await selected.focus();
  await page.keyboard.press(key);
  await expected.waitFor({state:'visible', timeout:4000});
  assert.ok(await expected.evaluate(el => el === document.activeElement && el.tabIndex === 0 &&
    el.matches('[aria-selected=true], [aria-checked=true]')), `Selection and focus after ${key}`);
  assert.equal(await group.locator('button[tabindex="0"]').count(), 1);
}

async function checkDialogLayout(page, surface, vp, screenshotDir, name) {
  const original = await page.evaluate(() => document.documentElement.style.fontSize);
  try {
    for (const [width, height, scale] of [[360, 780, 130], [360, 780, 200], [640, 320, 200]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(value => { document.documentElement.style.fontSize = `${value}%`; }, scale);
      await surface.evaluate(async el => {
        await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {})));
      });
      const failures = await surface.evaluate(el => {
        const errors = [];
        for (const node of el.querySelectorAll('h2,button,[data-testid="backup-counts"],#delete-book-name,.vade-dialog-body')) {
          if (!node.clientWidth) continue;
          const r = node.getBoundingClientRect();
          if (node.scrollWidth > node.clientWidth + 2 || r.left < -1 || r.right > innerWidth + 1) {
            errors.push(`${node.dataset.testid || node.tagName}: ${node.innerText.slice(0, 30)}`);
          }
        }
        if (el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflowY === 'hidden') errors.push('hidden vertical overflow');
        return errors;
      });
      assert.deepEqual(failures, [], `${name} ${width}px at ${scale}%: ${failures.join(', ')}`);
      await maybeShot(page, screenshotDir, `${name}-${width}-${scale}.png`);
      if (height === 320) {
        await surface.evaluate(el => { el.scrollTop = 0; });
        await page.mouse.move(width / 2, height * .75);
        await page.mouse.wheel(0, 100);
        await page.waitForFunction(el => el.scrollTop > 0, await surface.elementHandle(), {timeout: 2000});
      }
      const action = page.getByTestId(name === 'remove' ? 'confirm-delete-book-btn' : 'export-backup-btn');
      await action.scrollIntoViewIfNeeded();
      assert.ok(await action.evaluate(el => {
        const r = el.getBoundingClientRect();
        return [r.top + 4, r.bottom - 4].every(y => el.contains(document.elementFromPoint(r.left + r.width / 2, y)));
      }), `${name} action must remain reachable`);
    }
  } finally {
    await page.evaluate(size => { document.documentElement.style.fontSize = size; }, original);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await surface.evaluate(el => {
      el.scrollTop = 0;
      el.querySelector('.vade-dialog-body').scrollTop = 0;
    });
  }
}

async function maybeShot(page, screenshotDir, fileName) {
  if (!screenshotDir) return;
  await fs.mkdir(screenshotDir, { recursive: true });
  await page.screenshot({ path: path.join(screenshotDir, fileName), fullPage: false });
}

async function checkReaderCapture(page) {
  const composer=page.getByTestId('reader-card-composer');
  const openComposer=async()=>{
    await page.getByTestId('reader-tools-trigger').click({timeout:5000});
    await page.getByRole('button',{name:'New Clinical Pearl Flashcard'}).click({timeout:5000});
    await composer.waitFor({state:'visible',timeout:5000});
  };
  await openComposer();
  const saveCard=composer.getByRole('button',{name:'Save to Deck'});
  await saveCard.click();
  await composer.getByText(/Please add both a clinical prompt/).waitFor({timeout:4000});
  await composer.locator('#reader-card-front').fill('Discard this draft');
  await composer.getByRole('button',{name:'Cancel',exact:true}).click();
  await openComposer();
  assert.equal(await composer.locator('#reader-card-front').inputValue(),'');
  await composer.locator('#reader-card-front').fill('Which page did I capture?');
  await composer.locator('#reader-card-back').fill('The current page.');
  await saveCard.click();
  await composer.waitFor({state:'hidden',timeout:4000});
  await page.getByText('Clinical pearl saved to your spaced-review deck').waitFor({timeout:4000});
  // A preview must survive the handoff to the mask editor, then be released on cancel.
  await page.getByTestId('reader-tools-trigger').click({timeout:5000});
  await page.getByTestId('tools-mode-snip').click({timeout:5000});
  const overlay=page.locator('[data-testid="pdf-drag-overlay"],[data-testid^="pdf-vertical-snip-overlay-"]');
  await overlay.first().waitFor({state:'visible',timeout:5000});
  await page.getByTestId('reader-tools-sheet').waitFor({state:'hidden',timeout:5000});
  await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="pdf-drag-overlay"],[data-testid^="pdf-vertical-snip-overlay-"]')].some(node => {
    const r = node.getBoundingClientRect();
    const x = Math.max(12, r.left) + 25, y = Math.max(120, r.top) + 20;
    return node.contains(document.elementFromPoint(x, y));
  }));
  const area=await overlay.evaluateAll(nodes=>nodes.map(node=>{
    const r=node.getBoundingClientRect();
    const left=Math.max(12,r.left),top=Math.max(120,r.top);
    return {left,top,width:Math.min(innerWidth-12,r.right)-left,height:Math.min(innerHeight-125,r.bottom)-top};
  }).find(r=>r.width>150&&r.height>100));
  assert.ok(area,'A rendered page should be available for capture');
  await page.mouse.move(area.left+25,area.top+20);
  await page.mouse.down();
  await page.mouse.move(area.left+140,area.top+90,{steps:8});
  await page.mouse.up();
  const preview=page.getByTestId('reader-snip-destination-modal').locator('img');
  const url=await preview.getAttribute('src',{timeout:5000});
  await page.evaluate(()=>{
    const revoke=URL.revokeObjectURL;
    window.revokedPreviews=[];
    URL.revokeObjectURL=src=>{
      window.revokedPreviews.push(src);
      revoke.call(URL,src);
    };
    window.restoreRevoke=()=>{URL.revokeObjectURL=revoke;};
  });
  await page.getByTestId('snip-dest-occlusion').click();
  const editorImage=composer.getByTestId('occlusion-draw-stage').locator('img');
  assert.equal(await editorImage.getAttribute('src',{timeout:5000}),url);
  await editorImage.evaluate(img=>img.decode());
  assert.ok(!await page.evaluate(src=>window.revokedPreviews.includes(src),url));
  await composer.getByRole('button',{name:'Cancel',exact:true}).click();
  await composer.waitFor({state:'hidden',timeout:4000});
  await page.waitForFunction(src=>window.revokedPreviews.includes(src),url,{timeout:4000});
  await page.evaluate(()=>window.restoreRevoke());
}

function addReaderLinks(pdf) {
  const source = pdf.getPage(11);
  const next = pdf.getPage(12);
  function link(from, to, x, y) {
    from.node.addAnnot(pdf.context.register(pdf.context.obj({
      Type: 'Annot', Subtype: 'Link', Rect: [x, 540, x + 100, 586],
      Dest: [to.ref, 'XYZ', 0, y, null], Border: [0, 0, 0],
    })));
  }
  link(source, source, 90, 300);
  link(source, next, 260, 700);
  link(next, source, 120, 500);
}

async function checkReaderLinks(page) {
  const link = n => page.locator(`[data-testid="pdf-internal-link"][data-target-page="${n}"]:visible`).first();
  const back = page.getByTestId('pdf-jump-back-btn');
  await link(12).click({timeout:5000});
  await back.waitFor({state:'visible',timeout:4000});
  assert.equal(await back.getAttribute('aria-label'),'Return to page 12');
  await page.keyboard.press('Alt+ArrowLeft');
  await back.waitFor({state:'hidden',timeout:4000});
  await link(13).click({timeout:5000});
  await page.getByText('Jumped to p. 13 (from p. 12)').waitFor({timeout:4000});
  await page.getByTestId('reader-tools-trigger').click({timeout:4000});
  await page.getByTestId('reader-tools-sheet').waitFor({timeout:4000});
  await page.keyboard.press('Escape');
  await page.getByTestId('reader-tools-sheet').waitFor({state:'hidden',timeout:4000});
  await back.click({timeout:4000});
  await back.waitFor({state:'hidden',timeout:4000});
  await link(13).waitFor({timeout:5000});
}

async function checkReaderPacer(page) {
  await page.getByTestId('reader-tools-trigger').click({timeout:5000});
  await page.getByTestId('tools-word-pacer-toggle').click({timeout:5000});
  const dock = page.getByTestId('reader-word-pacer-dock');
  await dock.waitFor({timeout:4000});
  await dock.getByTestId('pacer-mode-menu-btn').click();
  await dock.getByTestId('pacer-mode-visual-btn').click();
  const play = dock.getByTestId('pacer-play-pause-btn');
  await play.click();
  await page.getByLabel('Pause word pacer').waitFor({timeout:4000});
  await page.getByTestId('reader-toc-btn').click({timeout:4000});
  await page.getByTestId('reader-toc-panel').waitFor({timeout:4000});
  await page.keyboard.press('Escape');
  await page.getByLabel('Play word pacer').waitFor({timeout:4000});
  await dock.getByTestId('pacer-step-next-btn').click();
  await dock.getByTestId('pacer-mode-menu-btn').click();
  await dock.getByTestId('pacer-mode-speech-btn').click();
  await dock.getByTestId('speech-next-word-btn').waitFor({timeout:4000});
  await dock.getByTestId('pacer-close-btn').click();
  await dock.waitFor({state:'hidden',timeout:4000});
}

async function checkReaderLayouts(page, vp) {
  const select = async id => {
    await page.getByTestId('reader-tools-trigger').click({timeout:5000});
    await page.getByTestId(id).click({timeout:5000});
    await page.getByTestId('reader-tools-sheet').waitFor({state:'hidden',timeout:4000});
  };
  await select('layout-mode-vertical');
  await page.getByTestId('pdf-vertical-scroll-view').waitFor({timeout:6000});
  await select('layout-mode-reflow');
  await page.getByTestId('pdf-reflow-view').waitFor({timeout:6000});
  await select('layout-mode-horizontal');
  const canvas=page.getByTestId('pdf-page-surface').locator('canvas').first();
  await canvas.waitFor({timeout:6000});
  if(vp.width>=1024){
    await select('two-page-spread-toggle');
    const companion=page.getByTestId('pdf-spread-secondary-page');
    await companion.waitFor({timeout:6000});
    await select('two-page-spread-toggle');
    await companion.waitFor({state:'hidden',timeout:4000});
  }
  const before=await canvas.evaluate(el=>el.getBoundingClientRect().width);
  await page.keyboard.press('=');
  await page.waitForFunction(width=>document.querySelector('[data-testid="pdf-page-surface"] canvas')
    ?.getBoundingClientRect().width>width,before,{timeout:5000});
  await page.keyboard.press('0');
}

async function runSmokeSuite() {
  const { screenshotDir, url: providedUrl } = parseArgs(process.argv.slice(2));
  const pdf = await PDFDocument.create();
  for (let i = 1; i <= 120; i++) pdf.addPage().drawText(`Reader test page ${i}`, { x: 60, y: 520 });
  addReaderLinks(pdf);
  const pdfBase64 = await pdf.saveAsBase64();
  const port = 4177;
  const targetUrl = providedUrl || `http://127.0.0.1:${port}/`;
  const server = providedUrl ? null : await preview({
    preview: { host: '127.0.0.1', port, strictPort: true },
  });
  let browser;

  const viewports = [
    { name: 'mobile-360x780', width: 360, height: 780 },
    { name: 'tablet-1024x768', width: 1024, height: 768 },
  ];

  const consoleErrors = [];
  const pageErrors = [];

  try {
    browser = await chromium.launch({ headless: true });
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

      // A denied open must offer recovery, never show an empty library or first-run setup.
      await page.addInitScript(() => {
        if (sessionStorage.getItem('smokeStorageAvailable')) return;
        const open = IDBFactory.prototype.open;
        IDBFactory.prototype.open = function (name, ...rest) {
          if (name === 'vade_offline_library_v1' && !sessionStorage.getItem('smokeStorageAvailable')) {
            throw new DOMException('Storage unavailable for smoke test', 'SecurityError');
          }
          return open.call(this, name, ...rest);
        };
      });
      await page.goto(targetUrl, { waitUntil: 'networkidle' });
      const retry = page.getByRole('button', { name: 'Retry opening library' });
      await retry.waitFor({ timeout: 10_000 });
      await auditViewportGeometry(page, 'StorageRecovery', vp);
      await page.evaluate(() => sessionStorage.setItem('smokeStorageAvailable', '1'));
      await retry.click();
      await retry.waitFor({ state: 'hidden', timeout: 10_000 });

      // 1. Check first-run setup screen before entering main workspace
      await page.getByRole('heading', { name: 'Set Up Vade' }).waitFor({ timeout: 10_000 });
      await auditViewportGeometry(page, 'FirstRunSetup', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-00-setup.png`);
      const themes = page.getByRole('radiogroup', {name:'Display theme'});
      await checkChoice(page, themes, 'End', page.getByTestId('setup-theme-eink-dark'));
      await checkChoice(page, themes, 'Home', page.getByTestId('setup-theme-light'));

      // Skip setup & reload with seeded realistic book + highlight + card + study note
      await page.evaluate(async (base64) => {
        const pdfBlob = new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], {
          type: 'application/pdf',
        });
        localStorage.setItem(
          'vade_first_run_setup_v1',
          JSON.stringify({ completedAt: Date.now(), version: '6.3.0' })
        );
        await new Promise((resolve, reject) => {
          // Seed the actual app-created schema; a missing migration should fail the test.
          const req = indexedDB.open('vade_offline_library_v1');
          req.onupgradeneeded = () => req.transaction.abort();
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction(
              ['pdf_blobs', 'books', 'annotations', 'cards', 'study_notebooks', 'study_notes', 'page_text_index'],
              'readwrite'
            );
            const now = Date.now();
            tx.objectStore('pdf_blobs').put(pdfBlob, 'book_smoke_miller');
            tx.objectStore('books').put({
              id: 'book_smoke_miller',
              title: "Miller's Clinical Anesthesia",
              fileName: 'miller.pdf',
              fileSizeBytes: pdfBlob.size,
              totalPages: 120,
              addedAt: now - 10000,
              lastOpenedAt: now,
              lastViewedPage: 12,
              detectionMethod: 'outline',
              coreStartPage: 1,
              coreEndPage: 120,
              unsavedAnnotationCount: 1,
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
              source: 'vade',
              syncedToPdf: false,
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
                '# Airway Reversal\n\nUse sugammadex 16 mg/kg when immediate rescue is required ([Miller p. 12](vade://book/book_smoke_miller/page/12?topic=topic_airway_smoke)).\n\n- Check **breathing**\n- Check pulse\n- [ ] Record findings\n\n| Drug | Monitoring |\n| --- | --- |\n| Propofol | Oxygen saturation |\n\nAfter the table.',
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
      }, pdfBase64);

      if(vp.width>=800){
        // Capture actual browser utterances after rendering Markdown and applying preferences.
        const speechPage=await context.newPage();
        await speechPage.addInitScript(()=>{
          window.spoken=[];
          Object.defineProperty(window,'speechSynthesis',{value:{
            getVoices:()=>[],cancel(){},resume(){},pause(){},
            speak(u){
              window.spoken.push(u.text);
              u.onstart?.();
              setTimeout(()=>u.onend?.(),20);
            }
          }});
        });
        for(const mode of ['read','skip','summary']){
          await page.evaluate(mode=>localStorage.setItem('vade_speech_preferences_v1',JSON.stringify({
            tableFigureMode:mode,voiceProvider:'device',naturalPauses:false,
          })),mode);
          await speechPage.goto(targetUrl,{waitUntil:'networkidle'});
          await speechPage.locator('nav button:visible').filter({hasText:'Notebook'}).first().click({timeout:5000});
          await speechPage.getByTestId('study-note-list-item-note_smoke_1').click({timeout:5000});
          await speechPage.getByRole('button',{name:'Open Follow & Listen bar and read aloud'}).first().click({timeout:5000});
          await speechPage.waitForFunction(()=>window.spoken.some(t=>/After the table/i.test(t)),undefined,{timeout:10000});
          const spoken=await speechPage.evaluate(()=>window.spoken.join(' '));
          const utterances=await speechPage.evaluate(()=>window.spoken);
          for(const item of ['Check breathing','Check pulse','Record findings']) {
            assert.ok(utterances.some(text=>text.replace(/\.$/,'')===item),`${mode}: ${JSON.stringify(utterances)}`);
          }
          assert.equal(/Propofol/i.test(spoken),mode==='read',`${mode}: ${spoken}`);
          if(mode==='read') assert.match(spoken,/Drug: Propofol;\s*Monitoring: Oxygen saturation/i);
          assert.equal(/Monitoring/i.test(spoken),mode!=='skip',`${mode}: ${spoken}`);
          assert.equal(/Table: Drug, Monitoring\. Continuing below\./i.test(spoken),mode==='summary',`${mode}: ${spoken}`);
          assert.doesNotMatch(spoken,/tap to inspect/i);
        }
        await speechPage.close();
        await page.evaluate(()=>localStorage.removeItem('vade_speech_preferences_v1'));
      }
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('nav button:visible', { timeout: 10_000 });
      await auditViewportGeometry(page, 'WorkspaceExplore', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-01-explore.png`);
      const scope = page.getByTestId('explore-scope-switcher');
      assert.ok(await page.getByTestId('explore-scope-multi').isDisabled());
      await checkChoice(page, scope, 'ArrowRight', page.getByTestId('explore-scope-single'));
      await checkChoice(page, scope, 'ArrowRight', page.getByTestId('explore-scope-all'));
      await page.getByTestId('study-plans').click();
      await page.getByRole('button', { name:'New study plan' }).click();
      await page.getByLabel('Plan name').fill('Reading test');
      await page.getByLabel('Finish by').fill(new Date(Date.now()+14*86400000).toISOString().slice(0,10));
      await page.getByRole('checkbox', { name: /Miller/ }).check();
      await page.getByRole('button', { name:'Save plan' }).click();
      await page.getByText('Reading test',{exact:true}).waitFor({timeout:5000});
      await page.keyboard.press('Escape');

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
        await page.getByTestId('sheet-verify-ocr-book-book_smoke_miller').click();
        await page.getByRole('heading',{name:'OCR quality report'}).waitFor({timeout:5000});
        await page.getByRole('button',{name:'Verify Text Layer with OCR'}).waitFor({timeout:5000});
        await auditViewportGeometry(page,'OCR report',vp);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
      }
      await maybeShot(page, screenshotDir, `${vp.name}-02-library.png`);
      if (vp.width === 360) {
        await bookActionsBtn.click();
        await page.getByTestId('sheet-delete-book-book_smoke_miller').click();
        const keep = page.getByTestId('delete-choice-keep-cards');
        assert.ok(await keep.isChecked());
        await keep.focus();
        await page.keyboard.press('ArrowDown');
        assert.ok(await page.getByTestId('delete-choice-delete-cards').isChecked());
        await checkDialogLayout(page, page.locator('.vade-removal'), vp, screenshotDir, 'remove');
        await page.keyboard.press('ArrowUp');
        assert.ok(await keep.isChecked());
        await page.getByRole('button', { name: 'Cancel', exact: true }).click();
        await page.getByTestId('delete-book-modal').waitFor({state:'hidden'});
      }

      // Exercise Notebook view (Study Notes list + Note Editor + CitationPeekPopover + Book Highlights + Distill button)
      await page.locator('nav button:visible').filter({ hasText: 'Notebook' }).first().click();
      await page.waitForTimeout(350);
      await auditViewportGeometry(page, 'Notebook-List', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-03-notebook.png`);
      const notebookMode = page.getByRole('tablist', {name:'Notebook workspace mode'});
      await checkChoice(page, notebookMode, 'End', page.getByTestId('notebook-mode-map'));
      await page.getByTestId('clinical-relationship-map').waitFor({state:'visible', timeout:5000});
      await auditViewportGeometry(page, 'Notebook-Map', vp);
      await checkChoice(page, notebookMode, 'ArrowLeft', page.getByTestId('notebook-mode-highlights'));
      await checkChoice(page, notebookMode, 'Home', page.getByTestId('notebook-mode-notes'));

      const seededNoteBtn = page.getByTestId('study-note-list-item-note_smoke_1');
      if (await seededNoteBtn.count()) {
        await seededNoteBtn.click();
        await page.waitForTimeout(300);
        await auditViewportGeometry(page, 'Notebook-ReadNote', vp);
        const table=page.getByTestId('markdown-table-wrap').first();
        await table.waitFor({state:'visible',timeout:5000});
        assert.equal(await table.locator('[data-testid^="table-col-resize"],[data-testid^="table-row-resize"]').count(),0);
        // Chromium serializes pan-x pan-y pinch-zoom as manipulation.
        assert.match(await table.evaluate(el=>getComputedStyle(el).touchAction),/pan-y|manipulation/);
        await maybeShot(page, screenshotDir, `${vp.name}-04-note-read.png`);
        if(vp.width>=800){
          await page.getByTestId('pacer-close-btn').click({timeout:5000});
          await page.getByTestId('reader-word-pacer-dock').waitFor({state:'hidden',timeout:4000});
        }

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

        await page.getByTestId('study-note-mode-edit-btn').click({timeout:5000});
        const editor = page.getByTestId('study-note-body-textarea');
        const original = await editor.inputValue();
        await editor.fill(`${original}\n\nTemporary edit`);
        await page.getByTestId('study-note-md-undo').click({timeout:5000});
        assert.equal(await editor.inputValue(), original);
        if (vp.width >= 1024) {
          await page.getByTestId('study-note-mode-split-btn').click();
          await table.getByTestId('table-col-resize-0').waitFor({timeout:5000});
        }
        await page.getByTestId('study-note-mode-read-btn').click();
        await table.waitFor({timeout:5000});
        assert.equal(await table.getByTestId('table-col-resize-0').count(), 0);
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
          if (rateBox && navBox && navBox.y > 400) {
            assert.ok(
              rateBox.y + rateBox.height <= navBox.y + 2,
              `Expected rate-good-btn (bottom=${Math.round(rateBox.y + rateBox.height)}) to clear bottom nav (top=${Math.round(navBox.y)})`
            );
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(100);
        }
      }
      await maybeShot(page, screenshotDir, `${vp.name}-06-review.png`);
      const reviewMode = page.getByRole('tablist', {name:'Review view mode'});
      await checkChoice(page, reviewMode, 'ArrowRight', page.locator('#review-archive'));
      await checkChoice(page, reviewMode, 'ArrowLeft', page.locator('#review-queue'));
      await page.locator('nav button:visible').filter({ hasText: 'Explore' }).first().click();
      await page.getByTestId('study-plans').waitFor();

      // Verify Global Search bilingual snippet dir="auto"
      await page.keyboard.press('Control+k');
      await page.waitForTimeout(200);
      const searchInput = page.getByTestId('global-search-input');
      await searchInput.waitFor({state:'visible',timeout:10000});
      {
        await searchInput.fill('Sugammadex');
        await page.waitForTimeout(250);
        const firstResult = page.getByTestId('global-search-result-0');
        if (await firstResult.count()) {
          assert.ok((await firstResult.locator('[dir="auto"]').count()) > 0, 'Expected dir="auto" on global search snippet');
        }
        await page.getByRole('button',{name:/Check sources/}).click({timeout:6000});
        const preview=page.getByRole('dialog',{name:'Check sources'});
        await preview.locator('canvas').waitFor({state:'visible',timeout:10000});
        await preview.getByRole('button',{name:'Close Check sources'}).click();
        await preview.waitFor({state:'detached',timeout:3000});
        await page.waitForFunction(()=>document.activeElement?.textContent?.startsWith('Check sources'),undefined,{timeout:3000});
        await page.keyboard.press('Escape');
        await searchInput.waitFor({state:'hidden',timeout:3000});
      }

      // Open Display Drawer -> Backup & Restore Modal -> Sync + WebDAV + Health
      await page.getByTestId('preferences-drawer-trigger').click();
      await page.getByTestId('preferences-drawer').waitFor({state:'visible',timeout:10000});
      await auditViewportGeometry(page, 'PreferencesDrawer', vp);
      const settings=page.getByTestId('preferences-drawer');
      const navigation=settings.locator('#settings-navigation');
      await maybeShot(page,screenshotDir,`${vp.name}-settings.png`);
      const queryField=settings.getByLabel('Search settings');
      await queryField.fill('Tables & figures');
      await queryField.press('Enter');
      for(const mode of ['read','skip','summary']){
        await settings.getByTestId(`speech-table-mode-${mode}`).click({timeout:5000});
        await page.waitForFunction(m=>JSON.parse(localStorage.vade_speech_preferences_v1??'{}').tableFigureMode===m,mode,{timeout:4000});
      }
      await settings.getByRole('button',{name:'Back to settings'}).click();
      await queryField.fill('Rounded corners');
      await queryField.press('Enter');
      const corners=settings.locator('#setting-shape');
      for(const [checked,radius] of [[false,'0px'],[true,'10px']]){
        await corners.setChecked(checked,{timeout:5000});
        await page.waitForFunction(r=>getComputedStyle(document.querySelector('#setting-shape')).borderRadius===r,radius,{timeout:4000});
        assert.equal(await queryField.evaluate(el=>getComputedStyle(el).borderRadius),radius);
      }
      await settings.getByRole('button',{name:'Back to settings'}).click();
      await queryField.fill('');
      if (vp.width >= 800) {
        await settings.locator('.settings-shortcuts:visible').getByRole('button',{name:/Text size/}).click({timeout:4000});
      } else {
        await navigation.getByRole('button',{name:/Accessibility/}).click({timeout:4000});
        await settings.locator('#setting-scale').focus({timeout:4000});
      }
      await page.waitForSelector('#setting-scale:focus',{timeout:4000});
      await settings.getByRole('button',{name:'Back to settings'}).click();
      await queryField.fill('zzzzzzzzzz');
      await settings.getByText('No matching settings.').waitFor({timeout:4000});
      await settings.getByRole('button',{name:'Show all settings'}).click();
      await queryField.fill('pen thickness');
      await queryField.press('Enter');
      await page.waitForSelector('#setting-width:focus',{timeout:4000});
      const slider=await settings.locator('#setting-width').boundingBox();
      await page.mouse.move(slider.x+slider.width*.3,slider.y+slider.height/2);
      await page.mouse.down();
      await page.mouse.move(slider.x+slider.width*.8,slider.y+slider.height/2,{steps:6});
      await page.mouse.up();
      assert.ok(Number(await settings.locator('#setting-width').inputValue())>7);
      await settings.getByRole('button',{name:'Undo',exact:true}).click({timeout:4000});
      assert.equal(await settings.locator('#setting-width').inputValue(),'2.6');
      await page.keyboard.press('Escape');
      await navigation.locator('[data-destination="width"]:focus').waitFor({timeout:4000});
      assert.equal(await queryField.inputValue(),'pen thickness');
      await auditViewportGeometry(page,'Settings search results',vp);
      await settings.getByRole('button',{name:'Clear search'}).click();
      if(vp.width>=800){
        await settings.locator('.settings-themes').getByRole('button',{name:'Dark',exact:true}).click();
        await page.waitForSelector('html.dark',{timeout:4000});
        await maybeShot(page,screenshotDir,`${vp.name}-dark.png`);
        await settings.getByRole('button',{name:'Undo',exact:true}).click();
        await page.waitForSelector('html:not(.dark)',{timeout:4000});
      }
      const categories=navigation.locator('section button.settings-link');
      const count=await categories.count();
      assert.equal(count,21);
      for(let i=0;i<count;i++){
        const label=await categories.nth(i).innerText();
        await categories.nth(i).click({timeout:5000});
        await auditViewportGeometry(page,`Settings ${label}`,vp);
        if(i===4)await maybeShot(page,screenshotDir,`${vp.name}-access.png`);
        await settings.getByRole('button',{name:'Back to settings'}).click({timeout:5000});
      }
      await page.getByLabel('Search settings').fill('toolbar');
      await page.getByRole('button',{name:'Pin Reader toolbar',exact:true}).click();
      await page.getByRole('button',{name:/Reader toolbar.*Interface/}).first().click();
      await page.getByRole('button',{name:/^compact$/i}).click({timeout:5000});
      await page.waitForSelector('html[data-density="compact"]');
      await page.getByRole('button',{name:/^comfortable$/i}).click({timeout:5000});
      await page.getByLabel('Search settings').fill('pen thickness');
      await page.getByRole('button',{name:/Pen thickness.*Annotations/}).first().click();
      await page.locator('#setting-width').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#setting-width').inputValue(),'2.7');
      await page.getByRole('button',{name:'Undo',exact:true}).last().click();
      assert.equal(await page.locator('#setting-width').inputValue(),'2.6');
      const bookSelector=settings.locator('[data-setting="overrides"] button[aria-haspopup="listbox"]');
      // Short landscape windows force the options to scroll in both picker layouts.
      await page.setViewportSize({width:vp.width,height:340});
      await settings.locator('#setting-color').click({timeout:5000});
      const pickerList=page.getByRole('listbox');
      await pickerList.waitFor({state:'visible',timeout:4000});
      assert.ok(await pickerList.evaluate(el=>el.scrollHeight>el.clientHeight));
      await pickerList.hover();
      await page.mouse.wheel(0,500);
      await page.waitForFunction(()=>document.querySelector('[role=listbox]')?.scrollTop>0,undefined,{timeout:4000});
      await page.keyboard.press('Escape');
      await pickerList.waitFor({state:'hidden',timeout:4000});
      await page.setViewportSize({width:vp.width,height:vp.height});
      await bookSelector.click();
      await page.getByRole('option').nth(1).click();
      await page.locator('#setting-width').press('ArrowRight');
      await bookSelector.click();
      await page.getByRole('option',{name:'Global defaults'}).click();
      assert.equal(await page.locator('#setting-width').inputValue(),'2.6');
      await bookSelector.click();
      await page.getByRole('option').nth(1).click();
      assert.equal(await page.locator('#setting-width').inputValue(),'2.7');
      await settings.getByText('Reset this book’s reader and pen overrides').click();
      assert.equal(await page.locator('#setting-width').inputValue(),'2.6');
      await page.keyboard.press('Control+k');
      assert.ok(await settings.getByLabel('Search settings').evaluate(el=>el===document.activeElement));
      await settings.getByLabel('Search settings').fill('Profiles');
      await navigation.getByRole('button',{name:'Profiles',exact:true}).click({timeout:4000});
      const presets=settings.locator('.settings-profiles');
      assert.equal(await presets.locator('button').count(),7);
      assert.ok(await presets.evaluate(el=>el.scrollHeight<=el.clientHeight+1));
      const lastPreset=presets.locator('button').last();
      await lastPreset.scrollIntoViewIfNeeded();
      assert.ok(await lastPreset.evaluate(el=>{
        const panel=el.closest('.settings-panel').getBoundingClientRect();
        const rect=el.getBoundingClientRect();
        return rect.top>=panel.top-1&&rect.bottom<=panel.bottom+1;
      }));
      await maybeShot(page,screenshotDir,`${vp.name}-profiles.png`);
      await settings.getByLabel('Profile name').fill('Study setup');
      await settings.getByText('Save custom profile').click();
      await settings.getByText('Study setup',{exact:true}).click();
      await page.getByLabel('Search settings').fill('Export or import');
      await page.getByRole('button',{name:/Export or import preferences.*Advanced/}).first().click();
      const [settingsDownload]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export preferences',exact:true}).click()]);
      const settingsArchive=JSON.parse(await fs.readFile(await settingsDownload.path(),'utf8'));
      assert.equal(settingsArchive.ocr,'eng');
      assert.ok(settingsArchive.settings.favorites.includes('toolbar'));
      assert.equal(settingsArchive.settings.profiles[0].preferences.ocr,'eng');
      await settings.getByRole('button',{name:'Reset preferences',exact:true}).click();
      await settings.getByRole('alertdialog').getByRole('button',{name:'Confirm'}).click({timeout:5000});
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.vade_settings_v1).profiles.length),0);
      await settings.getByLabel('Search settings').fill('Export or import');
      await settings.getByRole('button',{name:/Export or import preferences.*Advanced/}).first().click();
      await settings.getByTestId('settings-import-preferences-input').setInputFiles(await settingsDownload.path());
      await settings.getByRole('alertdialog').getByRole('button',{name:'Confirm'}).click({timeout:5000});
      await settings.getByRole('alertdialog').waitFor({state:'hidden',timeout:3000});
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.vade_settings_v1).profiles.length),1);
      await page.getByLabel('Search settings').fill('backup');

      const backupBtn = page.locator('button:visible').filter({ hasText: 'Backup & Restore' }).first();
      await backupBtn.click();
      await page.getByTestId('pref-open-backup-btn').click();
      await page.waitForTimeout(300);
      await auditViewportGeometry(page, 'BackupModal-Sync', vp);
      if (vp.width === 360) await checkDialogLayout(page, page.locator('.vade-backup'), vp, screenshotDir, 'backup');
      const [backup] = await Promise.all([
        page.waitForEvent('download',{timeout:8000}),
        page.getByTestId('export-backup-btn').click({timeout:5000}),
      ]);
      const [picker] = await Promise.all([
        page.waitForEvent('filechooser',{timeout:5000}),
        page.getByTestId('restore-backup-pick-btn').click(),
      ]);
      const archive = JSON.parse(await fs.readFile(await backup.path(),'utf8'));
      assert.equal(archive.studyPreferences.plans[0].name,'Reading test');
      assert.ok(archive.studyPreferences.tools.includes('markup'));
      assert.equal(archive.studyPreferences.settings.profiles[0].name,'Study setup');
      await picker.setFiles(await backup.path());
      await page.getByText('Restore preview · merge').waitFor({timeout:5000});
      await page.getByRole('button',{name:'Replace workspace',exact:true}).click();
      await page.getByTestId('confirm-restore-backup-btn').click();
      await page.getByRole('alertdialog').getByText('Cancel').click({timeout:5000});
      await page.getByTestId('confirm-restore-backup-btn').locator('..').getByText('Cancel').click();
      await page.getByTestId('confirm-restore-backup-btn').waitFor({state:'hidden',timeout:5000});

      await page.getByRole('button',{name:/Manual backup protection/}).click();
      await page.getByLabel('Password-protect this manual export').check();
      const secret='temporary browser test passphrase';
      await page.getByLabel('Export password',{exact:true}).fill(secret);
      await page.getByLabel('Repeat export password').fill(secret);
      const [encrypted]=await Promise.all([page.waitForEvent('download',{timeout:12000}),page.getByTestId('export-backup-btn').click()]);
      assert.match(encrypted.suggestedFilename(),/\.vade-sec$/);
      await page.getByLabel(/Restore password for/).fill(secret);
      const [encryptedPicker]=await Promise.all([page.waitForEvent('filechooser'),page.getByTestId('restore-backup-pick-btn').click()]);
      await encryptedPicker.setFiles(await encrypted.path());
      await page.getByLabel(/Also replace settings profiles/).waitFor({timeout:8000});
      assert.equal(await page.getByLabel(/Also replace settings profiles/).isChecked(),false);
      await page.getByTestId('confirm-restore-backup-btn').locator('..').getByText('Cancel').click();
      await page.getByRole('button',{name:/Manual backup protection/}).click();

      await page.getByTestId('backup-tab-backup').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.getByTestId('backup-tab-sync').getAttribute('aria-selected'), 'true');
      const webdavInput = page.getByTestId('webdav-url-input');
      await webdavInput.scrollIntoViewIfNeeded();
      await webdavInput.waitFor({ state: 'visible', timeout: 5_000 });
      await auditViewportGeometry(page, 'BackupModal-WebDAV', vp);
      await maybeShot(page, screenshotDir, `${vp.name}-07-backup-sync.png`);

      await page.getByTestId('backup-tab-sync').focus();
      await page.keyboard.press('End');
      assert.equal(await page.getByTestId('backup-tab-health').getAttribute('aria-selected'), 'true');
      await auditViewportGeometry(page, 'BackupModal-Health', vp);
      await page.keyboard.press('Home');
      await page.getByTestId('export-backup-btn').waitFor();

      await page.keyboard.press('Escape');
      // Open the seeded PDF, embed the highlight, and verify the downloaded document.
      await page.reload({ waitUntil: 'networkidle' });
      await page.locator('nav button:visible').filter({ hasText: 'Library' }).first().click();
      await page.getByTestId('continue-reading-btn-book_smoke_miller').click();
      await page.locator('canvas:visible').first().waitFor({ timeout: 10_000 });
      await checkReaderLinks(page);
      await checkReaderPacer(page);
      await checkReaderLayouts(page,vp);
      await checkReaderCapture(page);
      await page.getByRole('button',{ name:'Annotations & OCR' }).click();
      await page.getByLabel('Preset name').fill('Blue pen');
      await page.getByRole('button',{name:'Save preset'}).click();
      await page.getByText(/Saved preset/).waitFor({timeout:5000});
      await page.getByRole('button',{name:/Verify & correct page OCR text/}).click();
      await page.getByRole('button',{name:'Run page OCR'}).click();
      await page.getByText(/Offline Tesseract/).waitFor({timeout:40000});
      const corrected=page.getByLabel('Correct recognized text');
      assert.match(await corrected.inputValue(),/Reader|test|page/i);
      await corrected.fill('Corrected OCR sample text');
      assert.ok(await page.getByRole('button',{name:'Replace indexed page text'}).isDisabled());
      await page.getByRole('checkbox',{name:/I checked the edited text/}).check();
      await page.getByRole('button',{name:'Replace indexed page text'}).click();
      await page.getByText(/Correction saved locally/).waitFor({timeout:10000});
      await page.keyboard.press('Escape');
      await page.getByRole('button',{name:'Annotations & OCR'}).click({timeout:5000});
      await page.getByRole('button',{name:/Verify & correct page OCR text/}).click();
      await page.getByText('Showing your saved correction.').waitFor({timeout:5000});
      assert.match(await corrected.inputValue(),/Corrected OCR sample text/);
      await page.getByText('Previous revision',{exact:true}).click();
      await page.getByRole('button',{name:'Load previous revision'}).click();
      assert.doesNotMatch(await corrected.inputValue(),/Corrected OCR sample text/);
      assert.ok(await page.getByRole('button',{name:'Replace indexed page text'}).isDisabled());
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Save 1 highlights into PDF' }).click();
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10_000 }),
        page.getByRole('button', { name: 'Embed & Share / Save Annotated PDF' }).click(),
      ]);
      const saved = await PDFDocument.load(await fs.readFile(await download.path()));
      assert.equal(saved.getPageCount(), 120);
      const annotations=saved.getPage(11).node.lookup(PDFName.of('Annots'), PDFArray);
      assert.deepEqual(annotations.asArray().map(ref=>saved.context.lookup(ref).get(PDFName.of('Subtype')).toString()).sort(),
        ['/Highlight','/Link','/Link']);
      await page.getByRole('button', { name: 'Save highlights into PDF', exact: true }).waitFor();
      await page.evaluate(() => localStorage.setItem('vade_pending_v1:old:note:note_smoke_1',JSON.stringify({
        kind:'note',at:Date.now(),value:{id:'note_smoke_1',title:'Interrupted note',content:'Draft content',tags:[],bookCitations:[]},
      })));
      await page.reload({waitUntil:'networkidle'});
      await page.getByRole('button',{name:'Recover copy'}).click({timeout:5000});
      await page.waitForFunction(() => !localStorage.getItem('vade_pending_v1:old:note:note_smoke_1'),undefined,{timeout:5000});
      await context.close();
    }
  } finally {
    await Promise.all([browser?.close(), server?.close()]);
  }

  assert.equal(pageErrors.length, 0, `Uncaught page errors:\n${pageErrors.join('\n')}`);
  assert.equal(consoleErrors.length, 0, `Console errors:\n${consoleErrors.join('\n')}`);
  console.log('Playwright viewport smoke suite passed across 360x780 & 1024x768 with 0 overlaps & 0 errors.');
}

runSmokeSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
