import 'fake-indexeddb/auto';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { extractReflowPageSlicesFromRange } from './reflowWordSelection';

let dom: JSDOM;
let React: typeof import('react');
let createRoot: typeof import('react-dom/client').createRoot;
let act: typeof import('react').act;
let UnifiedMarkdownEditor: typeof import('../components/noteEditor/UnifiedMarkdownEditor').UnifiedMarkdownEditor;
let StudyNoteTemplatesModal: typeof import('../components/notes/StudyNoteFocusReadModal').StudyNoteTemplatesModal;
let MarkdownRichText: typeof import('../components/MarkdownRichText').MarkdownRichText;

function installDomGlobals(instance: JSDOM) {
  const g = globalThis as Record<string, unknown>;
  g.IS_REACT_ACT_ENVIRONMENT = true;
  g.window = instance.window;
  g.document = instance.window.document;
  g.HTMLElement = instance.window.HTMLElement;
  g.HTMLDivElement = instance.window.HTMLDivElement;
  g.HTMLSpanElement = instance.window.HTMLSpanElement;
  g.HTMLTextAreaElement = instance.window.HTMLTextAreaElement;
  g.HTMLInputElement = instance.window.HTMLInputElement;
  g.Element = instance.window.Element;
  g.Node = instance.window.Node;
  g.Text = instance.window.Text;
  g.Range = instance.window.Range;
  g.Event = instance.window.Event;
  g.MouseEvent = instance.window.MouseEvent;
  g.KeyboardEvent = instance.window.KeyboardEvent;
  g.DOMRect = instance.window.DOMRect;

  if (!g.navigator) {
    Object.defineProperty(globalThis, 'navigator', {
      value: instance.window.navigator,
      configurable: true,
    });
  }

  // Polyfill PointerEvent for JSDOM pointer-drag tests
  class JsdomPointerEvent extends instance.window.MouseEvent {
    pointerId: number;
    pointerType: string;
    isPrimary: boolean;
    constructor(type: string, params: Record<string, unknown> = {}) {
      super(type, params);
      this.pointerId = Number(params.pointerId ?? 1);
      this.pointerType = String(params.pointerType ?? 'mouse');
      this.isPrimary = Boolean(params.isPrimary ?? true);
    }
  }
  (instance.window as unknown as Record<string, unknown>).PointerEvent = JsdomPointerEvent;
  g.PointerEvent = JsdomPointerEvent;

  if (!instance.window.matchMedia) {
    instance.window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList;
  }
  g.matchMedia = instance.window.matchMedia;

  if (!g.ResizeObserver) {
    g.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
  if (!g.requestAnimationFrame) {
    g.requestAnimationFrame = (cb: FrameRequestCallback) => setTimeout(() => cb(Date.now()), 0) as unknown as number;
    g.cancelAnimationFrame = (id: number) => clearTimeout(id);
  }
}

before(async () => {
  dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost:3000/',
    pretendToBeVisual: true,
  });
  Object.defineProperty(dom.window, 'innerWidth', { value: 360, configurable: true, writable: true });
  Object.defineProperty(dom.window, 'innerHeight', { value: 780, configurable: true, writable: true });
  installDomGlobals(dom);

  React = await import('react');
  ({ act } = React);
  ({ createRoot } = await import('react-dom/client'));
  ({ UnifiedMarkdownEditor } = await import('../components/noteEditor/UnifiedMarkdownEditor'));
  ({ StudyNoteTemplatesModal } = await import('../components/notes/StudyNoteFocusReadModal'));
  ({ MarkdownRichText } = await import('../components/MarkdownRichText'));
});

after(() => {
  dom?.window.close();
});

test('paused note speech applies table preferences on resume and stops on a note switch', async (t) => {
  const { useNotePlayback } = await import('../hooks/useNotePlayback');
  const { DEFAULT_SPEECH_PREFERENCES } = await import('./speechPreferences');
  const spoken: string[] = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'SpeechSynthesisUtterance');
  const synth = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', previous);
    else Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance');
    if (synth) Object.defineProperty(window, 'speechSynthesis', synth);
    else Reflect.deleteProperty(window, 'speechSynthesis');
  });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    configurable: true, value: class { constructor(public text: string) {} },
  });
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => [], cancel() {},
    speak(u: SpeechSynthesisUtterance) {
      spoken.push(u.text);
      u.onstart?.call(u, {} as SpeechSynthesisEvent);
    },
  } });
  let playback: ReturnType<typeof useNotePlayback>;
  function Harness({ id, mode }: { id: string; mode: 'read' | 'skip' }) {
    const speechPreferences = React.useMemo(() => ({
      ...DEFAULT_SPEECH_PREFERENCES, voiceProvider: 'device' as const, dockMode: 'speech' as const,
      tableFigureMode: mode, naturalPauses: false,
    }), [mode]);
    playback = useNotePlayback({
      activeNote: { id, title: id, content: '', tags: [], bookCitations: [], createdAt: 1, updatedAt: 1 },
      speechPreferences,
      effectiveNoteMode: 'read', isDesktopSplit: true, isMobileNoteOpen: false,
      handleDoneEditing() {}, activeNotebookMeta: null, onNoteSpeechDockActiveChange: undefined,
      onUpdateSpeechPreferences: undefined, onNotify: undefined,
    });
    return null;
  }
  const root = createRoot(document.createElement('div'));
  const render = (id: string, mode: 'read' | 'skip') =>
    act(async () => root.render(React.createElement(Harness, { id, mode })));
  try {
    await render('first', 'read');
    await act(async () => playback.handleToggleFollowListenDock());
    await act(async () => playback.handleNotePacerWordsChange([
      { text: 'Propofol.', blockKind: 'table', blockId: 'tbl' },
      { text: 'Afterward.', blockKind: 'paragraph', blockId: 'body' },
    ]));
    await act(async () => playback.handleToggleNoteSpeechPlay());
    assert.match(spoken[0], /Propofol/i);
    await act(async () => playback.handleToggleNoteSpeechPlay());
    await render('first', 'skip');
    assert.equal(playback!.noteSpeechStatus, 'paused');
    assert.equal(spoken.length, 1);
    await act(async () => playback.handleToggleNoteSpeechPlay());
    assert.match(spoken[1], /Afterward/i);
    await render('second', 'skip');
    assert.equal(playback!.noteSpeechStatus, 'idle');
    assert.equal(playback!.pacerCursorStore.getSnapshot().wordIndex, null);
  } finally {
    await act(async () => root.unmount());
  }
});

test('cross-book lookup opens cited notes and note cards without sending note IDs to PDF navigation', async () => {
  const { ReaderCrossLookupDrawer } = await import('../components/reader/ReaderCrossLookupDrawer');
  const book = {
    id: 'other', title: 'Other volume', fileName: 'other.pdf', fileSizeBytes: 50, totalPages: 10,
    topics: [], addedAt: 1, detectionMethod: 'outline' as const, coreStartPage: 1, coreEndPage: 10,
    unsavedAnnotationCount: 0,
  };
  const activeBook = { ...book, id: 'active', title: 'Active volume' };
  const card = {
    id: 'c', bookId: book.id, bookTitle: book.title, topicId: 'topic', topicTitle: 'Chapter',
    pageNumber: 4, front: 'Airway review', back: 'Airway', createdAt: 1, stabilityDays: 1,
    difficulty: 1, reps: 0, lapses: 0, dueAt: 1,
  };
  const note = {
    id: 'n', title: 'My outline', content: '', tags: [], createdAt: 1, updatedAt: 1,
    bookCitations: [{ id: 'ref', bookId: book.id, bookTitle: book.title, pageNumber: 4 }],
  };
  const opened: string[] = [];
  const host = document.createElement('div');
  const root = createRoot(host);
  const render = (status: 'ready' | 'loading') => act(async () => root.render(
    React.createElement(ReaderCrossLookupDrawer, {
      open: true, initialQuery: 'Airway', activeBook, allBooks: [activeBook, book], annotations: [],
      studyNotes: [note], noteLinkStatus: status,
      cards: [card, { ...card, id: 'nc', bookId: '__study_note__', topicId: 'n', front: 'Airway note card' }],
      onClose() {}, onOpenStudyNote(id) { opened.push(id); },
      onJumpToLocation(id, page) { opened.push(`${id}:${page}`); },
    })
  ));
  const click = (label: string) => act(async () => {
    const button = Array.from(host.querySelectorAll('button')).find(b => b.textContent?.includes(label));
    assert.ok(button, label);
    button.click();
  });
  try {
    await render('loading');
    assert.match(host.textContent!, /Loading linked notes/);
    assert.doesNotMatch(host.textContent!, /My outline|Airway note card/);
    await render('ready');
    await click('Airway review');
    host.querySelector('summary')!.click();
    await click('My outline');
    await click('All Library');
    await click('Airway note card');
    assert.deepEqual(opened, ['other:4', 'n', 'n']);
  } finally {
    await act(async () => root.unmount());
  }
});

test('failed restore retains the preview for retry and cancellation clears replacement approval', async () => {
  const { useBackupRestore } = await import('../hooks/useBackupRestore');
  const { buildVadeBackupPayload } = await import('./backupRestore');
  const archive = JSON.stringify(buildVadeBackupPayload({
    books: [], annotations: [], cards: [], logs: [],
  }));
  let restore: ReturnType<typeof useBackupRestore>;
  const modes: string[] = [];
  let reads = 0;
  const noop = () => {};
  function Harness() {
    const [error, setErrorMsg] = React.useState<string | null>(null);
    const [busy, setBusy] = React.useState(false);
    restore = useBackupRestore({
      notesLoaded: false,
      async ensureNotesLoaded() {
        if (++reads === 1) throw new Error('Notes unavailable');
        return [];
      },
      books: [], annotations: [], cards: [], logs: [], studyNotes: [],
      studyNoteFolders: [], studyNotebooks: [], noteMediaMeta: [],
      setErrorMsg, setBusy, setSuccessMsg: noop, setExportProgressLabel: noop,
      setLastSyncSummary: noop, setLastSyncMergedPayload: noop,
      async onRestoreBackup(_, mode) {
        modes.push(mode);
        if (modes.length === 1) throw new Error('Write failed');
        return { missingPdfCount: 0, autoRelinkedCount: 0 };
      },
    });
    return busy ? 'busy' : error;
  }
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    await act(async () => root.render(React.createElement(Harness)));
    await act(async () => restore.handleLoadBackupInput(archive, 'study.json'));
    assert.equal(host.textContent, 'Notes unavailable');
    assert.equal(restore!.pendingPayload, null);
    assert.deepEqual(modes, []);
    await act(async () => restore.handleLoadBackupInput(archive, 'study.json'));
    await act(async () => restore.handleConfirmRestore());
    assert.equal(host.textContent, 'Write failed');
    assert.ok(restore!.preview);
    await act(async () => restore.handleConfirmRestore());
    assert.equal(restore!.pendingPayload, null);
    await act(async () => restore.handleLoadBackupInput(archive, 'study.json'));
    await act(async () => {
      restore.setRestoreMode('replace');
      restore.setReplaceConfirm(true);
    });
    await act(async () => restore.cancelRestore());
    assert.equal(restore!.replaceConfirm, false);
    assert.equal(restore!.pendingPayload, null);
    assert.deepEqual(modes, ['merge', 'merge']);
  } finally {
    await act(async () => root.unmount());
  }
});

test('WebDAV sync and picker overrides both apply metadata without replacing attachments', async (t) => {
  const { BackupRestoreModal } = await import('../components/BackupRestoreModal');
  const { buildVadeBackupPayload } = await import('./backupRestore');
  const { DEFAULT_SYNC_CONFIG, saveSyncProviderConfig } = await import('./syncProvider');
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: dom.window.localStorage });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
  saveSyncProviderConfig({ ...DEFAULT_SYNC_CONFIG, endpointUrl: 'https://example.org/dav' });
  const local = {
    id: 'shared', title: 'Shared', content: 'local', createdAt: 1, updatedAt: 2, tags: [], bookCitations: [],
  };
  let data = JSON.stringify(buildVadeBackupPayload({
    books: [], annotations: [], cards: [], logs: [], studyNotes: [{ ...local, content: 'remote' }],
  }));
  const fetchMock: typeof fetch = async (url, init) => {
    if (init?.method === 'GET') return new Response(data, { headers: { ETag: '"rev"' } });
    if (String(url).endsWith('/vade-sync.json')) data = String(init?.body);
    return new Response(null, { status: 204 });
  };
  t.mock.method(globalThis, 'fetch', fetchMock);
  const calls: string[] = [];
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  const click = async (id: string) => {
    const button = host.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`);
    assert.ok(button, `Missing ${id}: ${host.textContent}`);
    await act(async () => button.click());
  };
  try {
    await act(async () => root.render(React.createElement(BackupRestoreModal, {
      open: true, books: [], annotations: [], cards: [], logs: [], studyNotes: [local],
      onClose: () => {},
      onRestoreBackup: async (payload, mode) => {
        calls.push(`${mode}:${payload.studyNotes?.[0].content}`);
        return { missingPdfCount: 0, autoRelinkedCount: 0 };
      },
      autoBackupSettings: { enabled: false, frequency: 'weekly' },
      onChangeAutoBackupSettings: () => {},
      onPickAutoBackupFolder: async () => ({ ok: false, message: '' }),
      onRunAutoBackupNow: async () => ({ ok: false, message: '' }),
      storageHealth: null, savedTextbookFolderName: null, indexingBusy: false, indexingStatusLabel: null,
      onRefreshStorageHealth: async () => {},
      onPurgeOrphanedImages: async () => ({ purgedCount: 0, freedBytes: 0 }),
      onIndexAllBooksOffline: async () => {}, onCancelIndexing: () => {}, onClearSearchIndex: async () => {},
      onAutoRelinkMissingPdfs: async () => ({ matchedCount: 0, unmatchedCount: 0, message: '' }),
    })));
    const waitForCalls = async (count: number) => {
      const deadline = Date.now() + 2000;
      while (calls.length < count && Date.now() < deadline) {
        await act(async () => {
          await new Promise((r) => setTimeout(r, 10));
        });
      }
    };
    await click('backup-tab-sync');
    await click('webdav-sync-now-btn');
    await waitForCalls(1);
    assert.deepEqual(calls, ['sync:remote']);
    await click('webdav-review-conflicts-btn');
    await click('sync-pick-local-shared');
    await click('sync-conflict-apply-btn');
    await waitForCalls(2);
    assert.deepEqual(calls, ['sync:remote', 'sync:local']);
    assert.equal(JSON.parse(data).studyNotes[0].content, 'local');
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});

test('extractReflowPageSlicesFromRange splits cross-page selections, skips folio chrome, and joins hyphenated continuations', () => {
  const container = document.createElement('div');
  container.innerHTML = `
    <section data-reflow-page="14">
      <div data-reflow-folio="true">p. 14</div>
      <p data-reflow-block-text="Positive pressure may cause systemic hypoten-">Positive pressure may cause <span id="start-span">systemic hypoten-</span></p>
      <span data-reflow-stitched="true" data-reflow-join-hyphenated="true" data-reflow-page="15">
        <span data-reflow-block-text="sion in patients with right ventricular failure." id="end-span">sion in patients with RV failure.</span>
      </span>
    </section>
  `;
  document.body.appendChild(container);

  try {
    const startText = container.querySelector('#start-span')!.firstChild as Text;
    const endText = container.querySelector('#end-span')!.firstChild as Text;
    const range = document.createRange();
    range.setStart(startText, 0);
    range.setEnd(endText, 'sion in patients'.length);

    const { slices, combinedText } = extractReflowPageSlicesFromRange(range, container, 14);
    assert.equal(slices.length, 2);
    assert.deepEqual(
      slices.map((s) => ({ pageNumber: s.pageNumber, text: s.text, joinNoSpaceFromPrev: s.joinNoSpaceFromPrev })),
      [
        { pageNumber: 14, text: 'systemic hypoten-', joinNoSpaceFromPrev: false },
        { pageNumber: 15, text: 'sion in patients', joinNoSpaceFromPrev: true },
      ]
    );
    assert.equal(combinedText, 'systemic hypoten-sion in patients');
  } finally {
    container.remove();
  }
});

test('Mounted UnifiedMarkdownEditor supports in-place table column/row pointer drag resizing and double-click auto-fit reset', async () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);

  let latestMarkdown = [
    '| Drug | Dose |',
    '| :--- | ---: |',
    '| Propofol | 2 mg/kg |',
  ].join('\n');

  const renderEditor = async (value: string) => {
    await act(async () => {
      root.render(
        React.createElement(UnifiedMarkdownEditor, {
          value,
          onChange: (next) => {
            latestMarkdown = next;
          },
          mode: 'split',
          hideViewModeTabs: false,
        })
      );
    });
  };

  try {
    await renderEditor(latestMarkdown);

    // Column drag handle exists with accessible separator semantics
    const colHandle = host.querySelector('[data-testid="table-col-resize-0"]') as HTMLElement | null;
    assert.ok(colHandle, 'expected column resize handle in split view rendered table');
    assert.equal(colHandle.getAttribute('role'), 'separator');

    // Drag column 0 right by +65px (default initial width fallback 120 -> 185)
    await act(async () => {
      colHandle.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 100, pointerType: 'mouse' })
      );
    });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, clientX: 165, pointerType: 'mouse' })
      );
    });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent('pointerup', { bubbles: true, clientX: 165, pointerType: 'mouse' })
      );
    });

    assert.match(latestMarkdown, /^%%vade-table:\{"cols":\[185\]\}%%/);
    await renderEditor(latestMarkdown);

    // Drag header row bottom handle down by +28px (default initial height fallback 36 -> 64)
    const rowHandle = host.querySelector('[data-testid="table-row-resize-0"]') as HTMLElement | null;
    assert.ok(rowHandle, 'expected header row resize handle');

    await act(async () => {
      rowHandle.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, button: 0, clientY: 100, pointerType: 'mouse' })
      );
    });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, clientY: 128, pointerType: 'mouse' })
      );
    });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent('pointerup', { bubbles: true, clientY: 128, pointerType: 'mouse' })
      );
    });

    assert.match(latestMarkdown, /^%%vade-table:\{"cols":\[185\],"rows":\[64\]\}%%/);
    await renderEditor(latestMarkdown);

    // Double-clicking handles resets each axis back to auto-fit and cleans metadata when all null
    await act(async () => {
      host.querySelector('[data-testid="table-col-resize-0"]')?.dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true })
      );
    });
    assert.match(latestMarkdown, /^%%vade-table:\{"rows":\[64\]\}%%/);
    await renderEditor(latestMarkdown);

    await act(async () => {
      host.querySelector('[data-testid="table-row-resize-0"]')?.dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true })
      );
    });
    assert.equal(latestMarkdown.includes('%%vade-table:'), false);
  } finally {
    await act(async () => {
      root.unmount();
    });
    host.remove();
  }
});

test('Mobile 360px layout preserves safe-area top inset on modals, clean wrap/overflow toolbars, and keyboard table resizing', async () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);

  let editedTableMd = ['| A | B |', '| --- | --- |', '| 1 | 2 |'].join('\n');

  try {
    await act(async () => {
      root.render(
        React.createElement(
          React.Fragment,
          null,
          React.createElement(UnifiedMarkdownEditor, {
            value: editedTableMd,
            onChange: (next) => {
              editedTableMd = next;
            },
            density: 'compact',
            mode: 'split',
          }),
          React.createElement(StudyNoteTemplatesModal, {
            open: true,
            onClose: () => {},
            onSelectTemplate: () => {},
          })
        )
      );
    });

    // Safe-area top clearance present on modal portal so header never overlaps Android status bar
    const modalBackdrop = document.body.querySelector('[data-testid="study-note-templates-modal"]') as HTMLElement | null;
    assert.ok(modalBackdrop, 'expected templates modal portal');
    assert.match(modalBackdrop.className, /safe-area-inset-top/);

    // Compact split editor wraps controls or uses horizontal scroll strip to prevent flex overlap on 360px phone viewport
    const editorToolbarStrip = host.querySelector('[role="toolbar"] > div') as HTMLElement | null;
    assert.ok(editorToolbarStrip, 'expected editor formatting toolbar strip');
    assert.match(editorToolbarStrip.className, /overflow-x-auto|flex-wrap/);

    // Keyboard ArrowRight on column resize separator increments column width by +16px
    const colHandle = host.querySelector('[data-testid="table-col-resize-0"]') as HTMLElement | null;
    assert.ok(colHandle);
    await act(async () => {
      colHandle.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
    });
    assert.match(editedTableMd, /%%vade-table:\{"cols":\[136\]\}%%/);

    // MarkdownRichText renders Callout + Table inside one document without throwing
    await act(async () => {
      root.render(
        React.createElement(MarkdownRichText, {
          text: '> [!warning] Airway Check\n> Verify capnography.\n\n| Drug | Dose |\n| --- | --- |\n| Rocuronium | 1.2 mg/kg |',
        })
      );
    });
    assert.ok(host.textContent?.includes('Airway Check'));
    assert.ok(host.textContent?.includes('Rocuronium'));
  } finally {
    await act(async () => {
      root.unmount();
    });
    host.remove();
  }
});
