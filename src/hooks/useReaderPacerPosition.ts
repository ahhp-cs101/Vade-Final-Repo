import { useCallback, useEffect, useRef, type MutableRefObject } from 'react';
import type { SpreadPagePair } from '../lib/readerSpread';
import type { useReaderReadingAids } from './useReaderReadingAids';
import type { ReaderScrollMode } from '../types/vade';
import {
  findFirstReadableWordIndex, findLastReadableChunkStartIndex, type PacerWordTokenLike,
} from '../lib/bionicReading';

type CursorState = Pick<ReturnType<typeof useReaderReadingAids>,
  'wordPacer' | 'pacerPageWordsRef' | 'pacerPendingTargetRef' | 'syncPacerCursor' |
  'pacerCursorStore' | 'pacerActivePage' | 'pacerActivePageRef' | 'pacerIsPlaying' |
  'pacerIsPlayingRef' | 'setPacerIsPlaying' | 'pacerWordsVersion' | 'setPacerWordsVersion' |
  'speechStatus' | 'speechStatusRef'>;

interface PositionOptions {
  bookId: string;
  initialPage: number;
  pageNumber: number;
  pageNumberRef: MutableRefObject<number>;
  primaryDisplayPage: number;
  effectiveTwoPageSpread: boolean;
  spreadPair: SpreadPagePair;
  reflowMode: boolean;
  scrollMode: ReaderScrollMode;
  pausedByOverlay: boolean;
}

export function useReaderPacerPosition(
  { wordPacer, pacerPageWordsRef, pacerPendingTargetRef, syncPacerCursor, pacerCursorStore,
    pacerActivePage, pacerActivePageRef, pacerIsPlaying, pacerIsPlayingRef, setPacerIsPlaying,
    pacerWordsVersion, setPacerWordsVersion, speechStatus, speechStatusRef }: CursorState,
  { bookId, initialPage, pageNumber, pageNumberRef, primaryDisplayPage, effectiveTwoPageSpread,
    spreadPair, reflowMode, scrollMode, pausedByOverlay }: PositionOptions
) {
  // Reset ephemeral pacer state when switching books.
  useEffect(() => {
    setPacerIsPlaying(false);
    pacerPageWordsRef.current.clear();
    pacerPendingTargetRef.current = { page: initialPage, edge: 'first' };
    syncPacerCursor(initialPage, null);
    setPacerWordsVersion((v) => v + 1);
  }, [bookId, syncPacerCursor]);

  // Synchronously clear stale page word maps BEFORE child surfaces mount when switching
  // reading surface (Reflow / Vertical / Horizontal), never wiping child maps when toggling pacer.
  const readingSurfaceKey = reflowMode ? 'reflow' : scrollMode;
  const prevReadingSurfaceKeyRef = useRef<string>(readingSurfaceKey);
  if (prevReadingSurfaceKeyRef.current !== readingSurfaceKey) {
    prevReadingSurfaceKeyRef.current = readingSurfaceKey;
    pacerPageWordsRef.current.clear();
    if (wordPacer.enabled) {
      pacerPendingTargetRef.current = { page: pageNumberRef.current, edge: 'first' };
    }
  }

  useEffect(() => {
    setPacerWordsVersion((v) => v + 1);
    if (!wordPacer.enabled) return;
    const anchorPage = pageNumberRef.current;
    const existing = pacerPageWordsRef.current.get(anchorPage);
    if (existing) {
      pacerPendingTargetRef.current = null;
      syncPacerCursor(anchorPage, findFirstReadableWordIndex(existing));
    } else {
      pacerPendingTargetRef.current = { page: anchorPage, edge: 'first' };
      syncPacerCursor(anchorPage, null);
    }
  }, [readingSurfaceKey, wordPacer.enabled, syncPacerCursor]);

  // Re-anchor Word Glow onto the newly visible page when manually scrolling or flipping while paused
  useEffect(() => {
    if (!wordPacer.enabled || pacerIsPlaying || speechStatus !== 'idle') return;
    const isVisible =
      !reflowMode && scrollMode !== 'vertical'
        ? effectiveTwoPageSpread && spreadPair.rightPage !== null
          ? pacerActivePage === spreadPair.leftPage || pacerActivePage === spreadPair.rightPage
          : pacerActivePage === primaryDisplayPage
        : pacerActivePage === pageNumber;
    if (isVisible) return;

    const anchorPage =
      !reflowMode && scrollMode !== 'vertical' ? primaryDisplayPage : pageNumber;
    const existing = pacerPageWordsRef.current.get(anchorPage);
    if (existing) {
      pacerPendingTargetRef.current = null;
      syncPacerCursor(anchorPage, findFirstReadableWordIndex(existing));
    } else {
      pacerPendingTargetRef.current = { page: anchorPage, edge: 'first' };
      syncPacerCursor(anchorPage, null);
    }
  }, [
    wordPacer.enabled,
    pacerIsPlaying,
    speechStatus,
    pacerActivePage,
    pageNumber,
    primaryDisplayPage,
    effectiveTwoPageSpread,
    spreadPair.leftPage,
    spreadPair.rightPage,
    reflowMode,
    scrollMode,
    syncPacerCursor,
  ]);

  useEffect(() => {
    if (pausedByOverlay && pacerIsPlaying) setPacerIsPlaying(false);
  }, [pausedByOverlay, pacerIsPlaying, setPacerIsPlaying]);

  const handlePacerPageWordsChange = useCallback(
    (pg: number, words: ReadonlyArray<PacerWordTokenLike>) => {
      const prev = pacerPageWordsRef.current.get(pg);
      if (prev === words) return;
      pacerPageWordsRef.current.set(pg, words);
      setPacerWordsVersion((v) => v + 1);
    },
    []
  );

  // Resolve pending edge / initial word when a page's words hydrate
  useEffect(() => {
    if (!wordPacer.enabled) return;
    const resolveForActivePage = () => {
      if (speechStatusRef.current !== 'idle') return;
      const activePage = pacerActivePageRef.current;
      const words = pacerPageWordsRef.current.get(activePage);
      if (!words) return;

      const curWordIndex = pacerCursorStore.getSnapshot().wordIndex;

      if (pacerPendingTargetRef.current?.page === activePage) {
        const edge = pacerPendingTargetRef.current.edge;
        pacerPendingTargetRef.current = null;
        const resolved =
          edge === 'last'
            ? findLastReadableChunkStartIndex(words, wordPacer.chunkSize)
            : findFirstReadableWordIndex(words);
        syncPacerCursor(activePage, resolved);
        if (resolved === null && pacerIsPlayingRef.current) {
          setPacerIsPlaying(false);
        }
        return;
      }

      if (words.length === 0) {
        if (curWordIndex !== null) {
          pacerCursorStore.setWordIndex(null);
        }
        if (pacerIsPlayingRef.current) {
          setPacerIsPlaying(false);
        }
        return;
      }

      if (curWordIndex === null || curWordIndex >= words.length) {
        const first = findFirstReadableWordIndex(words);
        if (first !== null) {
          syncPacerCursor(activePage, first);
        }
      }
    };

    resolveForActivePage();
    return pacerCursorStore.subscribe(resolveForActivePage);
  }, [
    wordPacer.enabled,
    wordPacer.chunkSize,
    pacerActivePage,
    pacerWordsVersion,
    pacerIsPlaying,
    pacerCursorStore,
    syncPacerCursor,
  ]);

  return handlePacerPageWordsChange;
}
