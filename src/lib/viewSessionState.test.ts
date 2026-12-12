import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attachWindowScrollPreservation,
  getExploreViewSession,
  getLibraryViewSession,
  getNotebookViewSession,
  resetAllViewSessionsForTest,
  updateExploreViewSession,
  updateLibraryViewSession,
  updateNotebookViewSession,
} from './viewSessionState.ts';
import { acquireScrollLock } from './scrollLock.ts';

test('viewSessionState persists and updates Library, Notebook, and Explore filters independently', () => {
  resetAllViewSessionsForTest();

  assert.equal(getLibraryViewSession().searchQuery, '');
  assert.equal(getLibraryViewSession().visibleBookLimit, 24);
  updateLibraryViewSession({ searchQuery: 'miller', visibleBookLimit: 48, scrollY: 320 });
  assert.deepEqual(getLibraryViewSession(), {
    searchQuery: 'miller',
    visibleBookLimit: 48,
    scrollY: 320,
  });

  updateNotebookViewSession({
    selectedBookId: 'b1',
    selectedKind: 'note',
    groupBy: 'color',
    bookGroupBy: 'color',
    expandedTopicIdsByBook: { b1: ['chapter:b1:Airway'] },
    expandedHighlightCardIds: ['a-1'],
    visibleEntryLimit: 80,
    scrollY: 640,
  });
  assert.equal(getNotebookViewSession().selectedBookId, 'b1');
  assert.equal(getNotebookViewSession().selectedKind, 'note');
  assert.equal(getNotebookViewSession().groupBy, 'color');
  assert.equal(getNotebookViewSession().bookGroupBy, 'color');
  assert.deepEqual(getNotebookViewSession().expandedTopicIdsByBook, { b1: ['chapter:b1:Airway'] });
  assert.deepEqual(getNotebookViewSession().expandedHighlightCardIds, ['a-1']);
  assert.equal(getNotebookViewSession().visibleEntryLimit, 80);
  assert.equal(getNotebookViewSession().scrollY, 640);

  updateExploreViewSession({
    scopeMode: 'multi',
    multiBookIds: ['b1', 'b2'],
    statusFilter: 'in_progress',
    query: 'airway',
    showAllMatching: true,
    visibleLimit: 80,
    scrollY: 180,
  });
  assert.deepEqual(getExploreViewSession(), {
    scopeMode: 'multi',
    singleBookId: null,
    multiBookIds: ['b1', 'b2'],
    statusFilter: 'in_progress',
    query: 'airway',
    showAllMatching: true,
    visibleLimit: 80,
    scrollY: 180,
  });

  resetAllViewSessionsForTest();
  assert.equal(getLibraryViewSession().scrollY, 0);
  assert.equal(getNotebookViewSession().selectedBookId, 'all');
  assert.equal(getNotebookViewSession().bookGroupBy, 'chapter');
  assert.deepEqual(getNotebookViewSession().expandedTopicIdsByBook, {});
  assert.deepEqual(getNotebookViewSession().expandedHighlightCardIds, []);
  assert.equal(getExploreViewSession().scopeMode, 'all');
});

test('attachWindowScrollPreservation restores saved scroll and ignores locked scroll resets', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;
  const listeners = new Map<string, Set<() => void>>();
  const scrollTopCalls: number[] = [];
  let savedY = 420;

  const mockWindow = {
    scrollY: 0,
    requestAnimationFrame(cb: () => void) {
      cb();
      return 1;
    },
    cancelAnimationFrame() {},
    scrollTo(opts: { top: number }) {
      scrollTopCalls.push(opts.top);
      this.scrollY = opts.top;
    },
    addEventListener(name: string, fn: () => void) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name)!.add(fn);
    },
    removeEventListener(name: string, fn: () => void) {
      listeners.get(name)?.delete(fn);
    },
  };

  const noopClassList = { add() {}, remove() {} };
  Object.defineProperty(globalThis, 'window', { value: mockWindow, configurable: true });
  Object.defineProperty(globalThis, 'document', {
    value: {
      documentElement: { style: {}, classList: noopClassList },
      body: { style: {}, classList: noopClassList },
      addEventListener() {},
      removeEventListener() {},
    },
    configurable: true,
  });

  let releaseLock: (() => void) | null = null;
  try {
    const detach = attachWindowScrollPreservation(
      () => savedY,
      (y) => {
        savedY = y;
      }
    );

    // Mount restored saved scroll position
    assert.deepEqual(scrollTopCalls, [420]);
    assert.equal(mockWindow.scrollY, 420);

    // User scrolls down while unlocked
    mockWindow.scrollY = 780;
    for (const fn of listeners.get('scroll') ?? []) fn();
    assert.equal(savedY, 780);

    // Modal/reader scroll lock activates and resets scrollY to 0 temporarily
    releaseLock = acquireScrollLock();
    mockWindow.scrollY = 0;
    for (const fn of listeners.get('scroll') ?? []) fn();
    assert.equal(savedY, 780);

    // Detaching while locked still preserves 780 instead of overwriting with 0
    detach();
    assert.equal(savedY, 780);
  } finally {
    releaseLock?.();
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      Object.defineProperty(globalThis, 'window', { value: prevWindow, configurable: true });
    }
    if (prevDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      Object.defineProperty(globalThis, 'document', { value: prevDocument, configurable: true });
    }
  }
});
