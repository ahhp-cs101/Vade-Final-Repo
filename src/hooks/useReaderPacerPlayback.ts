import { useCallback, useEffect, useRef, type MutableRefObject } from 'react';
import type { SpreadPagePair } from '../lib/readerSpread';
import type { useReaderReadingAids } from './useReaderReadingAids';
import {
  computePacerChunkDwellMs, findFirstReadableWordIndex, resolveReadableWordRange,
} from '../lib/bionicReading';
import { planPacerStep } from '../lib/pacerStep';

type PlaybackState = Pick<ReturnType<typeof useReaderReadingAids>,
  'wordPacer' | 'pacerPageWordsRef' | 'pacerPendingTargetRef' | 'syncPacerCursor' |
  'pacerCursorStore' | 'pacerIsPlaying' | 'pacerIsPlayingRef' | 'setPacerIsPlaying' |
  'pacerWordsVersion' | 'updateWordPacer'>;

interface PlaybackOptions {
  pageNumberRef: MutableRefObject<number>;
  totalPagesRef: MutableRefObject<number>;
  effectiveTwoPageSpreadRef: MutableRefObject<boolean>;
  spreadPairRef: MutableRefObject<SpreadPagePair>;
  setPageNumber: (page: number) => void;
  stopDockSpeech: () => void;
  flashNotice: (message: string) => void;
}

export function useReaderPacerPlayback(
  { wordPacer, pacerPageWordsRef, pacerPendingTargetRef, syncPacerCursor, pacerCursorStore,
    pacerIsPlaying, pacerIsPlayingRef, setPacerIsPlaying, pacerWordsVersion, updateWordPacer }: PlaybackState,
  { pageNumberRef, totalPagesRef, effectiveTwoPageSpreadRef, spreadPairRef,
    setPageNumber, stopDockSpeech, flashNotice }: PlaybackOptions
) {
  const showPage = useCallback((page: number) => {
    const visible = effectiveTwoPageSpreadRef.current
      ? page === spreadPairRef.current.leftPage || page === spreadPairRef.current.rightPage
      : page === pageNumberRef.current;
    if (!visible) setPageNumber(page);
  }, [effectiveTwoPageSpreadRef, spreadPairRef, pageNumberRef, setPageNumber]);

  const step = useCallback((direction: 1 | -1, sentence: boolean) => {
    if (!wordPacer.enabled) return;
    const next = planPacerStep(pacerPageWordsRef.current, pacerCursorStore.getSnapshot(),
      totalPagesRef.current, direction, sentence ? 'sentence' : wordPacer.chunkSize);
    if (next.kind === 'boundary') {
      setPacerIsPlaying(false);
      flashNotice(next.message);
      return;
    }
    if (next.kind === 'word') {
      showPage(next.page);
      pacerCursorStore.setCursor(next.page, next.index, !pacerIsPlayingRef.current);
      return;
    }
    if (next.page !== pageNumberRef.current) setPageNumber(next.page);
    if (next.kind === 'pending') {
      pacerPendingTargetRef.current = { page: next.page, edge: next.edge };
      syncPacerCursor(next.page, null);
    } else {
      syncPacerCursor(next.page, next.index);
      if (next.index === null) setPacerIsPlaying(false);
    }
  }, [wordPacer.enabled, wordPacer.chunkSize, pacerPageWordsRef, pacerCursorStore, totalPagesRef,
      setPacerIsPlaying, flashNotice, showPage, pacerIsPlayingRef, pageNumberRef, setPageNumber,
      pacerPendingTargetRef, syncPacerCursor]);
  const stepPacer = useCallback((direction: 1 | -1) => step(direction, false), [step]);
  const stepPacerSentence = useCallback((direction: 1 | -1) => step(direction, true), [step]);

  const handleTogglePacerPlay = useCallback(() => {
    if (!wordPacer.enabled) return;
    if (pacerIsPlayingRef.current) {
      setPacerIsPlaying(false);
      return;
    }

    const snap = pacerCursorStore.getSnapshot();
    const targetPage = Math.max(1, Math.min(totalPagesRef.current, snap.activePage));
    const curWordIndex = snap.wordIndex;
    showPage(targetPage);

    const words = pacerPageWordsRef.current.get(targetPage);
    if (!words) {
      if (curWordIndex === null) {
        pacerPendingTargetRef.current = { page: targetPage, edge: 'first' };
      }
      pacerCursorStore.bumpFocus();
      setPacerIsPlaying(true);
      return;
    }
    if (words.length === 0) {
      pacerCursorStore.bumpFocus();
      if (targetPage < totalPagesRef.current) {
        setPacerIsPlaying(true);
        stepPacer(1);
        return;
      }
      flashNotice('No selectable text on this page');
      return;
    }
    if (curWordIndex === null) {
      const first = findFirstReadableWordIndex(words);
      if (first === null) {
        flashNotice('No selectable text on this page');
        return;
      }
      syncPacerCursor(targetPage, first, true);
    } else {
      pacerCursorStore.bumpFocus();
    }
    setPacerIsPlaying(true);
  }, [wordPacer.enabled, showPage, stepPacer, flashNotice, pacerCursorStore, syncPacerCursor]);

  const handleCloseWordPacer = useCallback(() => {
    setPacerIsPlaying(false);
    stopDockSpeech();
    pacerCursorStore.setWordIndex(null);
    pacerPendingTargetRef.current = null;
    updateWordPacer((prev) => ({ ...prev, enabled: false }));
  }, [updateWordPacer, pacerCursorStore, stopDockSpeech]);

  const stepPacerRef = useRef(stepPacer);
  stepPacerRef.current = stepPacer;
  const togglePacerPlayRef = useRef(handleTogglePacerPlay);
  togglePacerPlayRef.current = handleTogglePacerPlay;

  // Auto-pace WPM timer advancing active word chunk by chunk (subscribes without parent re-renders)
  useEffect(() => {
    if (!wordPacer.enabled || !pacerIsPlaying) return;
    let timer: number | null = null;

    const scheduleNext = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      const snap = pacerCursorStore.getSnapshot();
      if (snap.wordIndex === null) return;
      const words = pacerPageWordsRef.current.get(snap.activePage);
      if (!words || words.length === 0) return;

      const activeIndices = resolveReadableWordRange(
        words,
        snap.wordIndex,
        wordPacer.chunkSize
      );
      if (activeIndices.length === 0) return;

      const activeTexts = activeIndices.map((idx) => words[idx]?.text ?? '');
      const dwellMs = computePacerChunkDwellMs(
        activeTexts,
        wordPacer.wpm,
        wordPacer.punctuationPauses
      );

      timer = window.setTimeout(() => {
        timer = null;
        stepPacerRef.current(1);
      }, dwellMs);
    };

    scheduleNext();
    const unsubscribe = pacerCursorStore.subscribe(scheduleNext);
    return () => {
      unsubscribe();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [
    wordPacer.enabled,
    wordPacer.wpm,
    wordPacer.chunkSize,
    wordPacer.punctuationPauses,
    pacerIsPlaying,
    pacerWordsVersion,
    pacerCursorStore,
  ]);

  return { stepPacer, stepPacerSentence, stepPacerRef, handleTogglePacerPlay,
    togglePacerPlayRef, handleCloseWordPacer };
}
