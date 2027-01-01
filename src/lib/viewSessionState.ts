import type { HighlightColor } from '../types/vade';
import type { NotebookGroupBy, NotebookKindFilter } from './clinicalNotebook';
import type { ExploreScopeMode, ExploreTopicStatusFilter } from './topicEngine';
import { getActiveScrollLockCount } from './scrollLock';

export interface LibraryViewSessionState {
  searchQuery: string;
  visibleBookLimit: number;
  scrollY: number;
}

export type NotebookWorkspaceMode = 'notes' | 'highlights' | 'map';

export interface NotebookViewSessionState {
  mode: NotebookWorkspaceMode;
  activeNotebookId: string;
  activeFolderId: string;
  activeTag: string | null;
  activeNoteId: string | null;
  noteSearchQuery: string;
  mobilePane: 'browse' | 'editor';
  noteMode: 'read' | 'edit' | 'split';
  selectedBookId: string;
  selectedColor: HighlightColor | 'all';
  selectedKind: NotebookKindFilter;
  groupBy: NotebookGroupBy;
  bookGroupBy: NotebookGroupBy;
  expandedTopicIdsByBook: Record<string, string[]>;
  expandedHighlightCardIds: string[];
  searchQuery: string;
  visibleEntryLimit: number;
  scrollY: number;
}

export interface ExploreViewSessionState {
  scopeMode: ExploreScopeMode;
  singleBookId: string | null;
  multiBookIds: string[];
  statusFilter: ExploreTopicStatusFilter;
  query: string;
  showAllMatching: boolean;
  visibleLimit: number;
  scrollY: number;
}

const DEFAULT_LIBRARY_STATE: LibraryViewSessionState = {
  searchQuery: '',
  visibleBookLimit: 24,
  scrollY: 0,
};

const DEFAULT_NOTEBOOK_STATE: NotebookViewSessionState = {
  mode: 'notes',
  activeNotebookId: 'all',
  activeFolderId: 'all',
  activeTag: null,
  activeNoteId: null,
  noteSearchQuery: '',
  mobilePane: 'browse',
  noteMode: 'read',
  selectedBookId: 'all',
  selectedColor: 'all',
  selectedKind: 'all',
  groupBy: 'book',
  bookGroupBy: 'chapter',
  expandedTopicIdsByBook: {},
  expandedHighlightCardIds: [],
  searchQuery: '',
  visibleEntryLimit: 40,
  scrollY: 0,
};

const DEFAULT_EXPLORE_STATE: ExploreViewSessionState = {
  scopeMode: 'all',
  singleBookId: null,
  multiBookIds: [],
  statusFilter: 'all',
  query: '',
  showAllMatching: false,
  visibleLimit: 40,
  scrollY: 0,
};

let libraryState: LibraryViewSessionState = { ...DEFAULT_LIBRARY_STATE };
let notebookState: NotebookViewSessionState = {
  ...DEFAULT_NOTEBOOK_STATE,
  expandedTopicIdsByBook: {},
  expandedHighlightCardIds: [],
};
let exploreState: ExploreViewSessionState = {
  ...DEFAULT_EXPLORE_STATE,
  multiBookIds: [],
};

export function getLibraryViewSession(): LibraryViewSessionState {
  return libraryState;
}

export function updateLibraryViewSession(patch: Partial<LibraryViewSessionState>): void {
  libraryState = { ...libraryState, ...patch };
}

export function getNotebookViewSession(): NotebookViewSessionState {
  return notebookState;
}

export function updateNotebookViewSession(patch: Partial<NotebookViewSessionState>): void {
  notebookState = { ...notebookState, ...patch };
}

export function getExploreViewSession(): ExploreViewSessionState {
  return exploreState;
}

export function updateExploreViewSession(patch: Partial<ExploreViewSessionState>): void {
  exploreState = { ...exploreState, ...patch };
}

export function resetAllViewSessionsForTest(): void {
  libraryState = { ...DEFAULT_LIBRARY_STATE };
  notebookState = {
    ...DEFAULT_NOTEBOOK_STATE,
    expandedTopicIdsByBook: {},
    expandedHighlightCardIds: [],
  };
  exploreState = { ...DEFAULT_EXPLORE_STATE, multiBookIds: [] };
}

/**
 * Tracks `window.scrollY` while no modal/reader scroll lock is active,
 * and restores the last saved `scrollY` immediately after view mount.
 */
export function attachWindowScrollPreservation(
  getSavedScrollY: () => number,
  saveScrollY: (scrollY: number) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const targetY = Math.max(0, Math.round(getSavedScrollY()));
  let rafRestoreId: number | null = null;
  if (targetY > 0 && getActiveScrollLockCount() === 0) {
    rafRestoreId = window.requestAnimationFrame(() => {
      rafRestoreId = null;
      if (getActiveScrollLockCount() === 0 && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    });
  }

  let scrollRafId: number | null = null;
  const onScroll = () => {
    if (getActiveScrollLockCount() > 0) return;
    if (scrollRafId !== null) return;
    scrollRafId = window.requestAnimationFrame(() => {
      scrollRafId = null;
      if (getActiveScrollLockCount() === 0) {
        saveScrollY(Math.max(0, window.scrollY || 0));
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    window.removeEventListener('scroll', onScroll);
    if (rafRestoreId !== null) window.cancelAnimationFrame(rafRestoreId);
    if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
    if (getActiveScrollLockCount() === 0) {
      saveScrollY(Math.max(0, window.scrollY || 0));
    }
  };
}
