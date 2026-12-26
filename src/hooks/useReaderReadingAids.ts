import { useCallback, useMemo, useRef, useState } from 'react';
import {
  loadReadingRulerConfig, saveReadingRulerConfig, type ReadingRulerConfig, type ReflowTypographyMetrics,
} from '../lib/readingRuler';
import {
  loadBionicConfig, saveBionicConfig, loadWordPacerConfig, saveWordPacerConfig,
  type BionicReadingConfig, type WordPacerConfig, type PacerChunkSize, type PacerWordTokenLike,
} from '../lib/bionicReading';
import { createPacerCursorStore } from '../lib/pacerCursorStore';
import { loadSpeechPreferences, saveSpeechPreferences, type SpeechPreferences } from '../lib/speechPreferences';
import type { SpeechPlaybackStatus } from '../lib/hybridSpeechEngine';

export function useReaderReadingAids(
  initialPage: number,
  speechPrefsProp?: SpeechPreferences,
  onChangeSpeechPreferences?: (next: SpeechPreferences | ((prev: SpeechPreferences) => SpeechPreferences)) => void
) {
  // Reading Ruler / Focus Mask (works across PDF Scroll, Page Flip, and Text Reflow)
  const [readingRuler, setReadingRuler] = useState<ReadingRulerConfig>(() =>
    loadReadingRulerConfig()
  );
  const [reflowTypography, setReflowTypography] = useState<ReflowTypographyMetrics>({
    fontSize: 17,
    lineHeight: 1.68,
  });
  const updateReadingRuler = useCallback(
    (updater: (prev: ReadingRulerConfig) => ReadingRulerConfig) => {
      setReadingRuler((prev) => {
        const next = updater(prev);
        saveReadingRulerConfig(next);
        return next;
      });
    },
    []
  );

  // Bionic Reading (Reflow Mode) & Word-by-Word Glow Pacer (Reflow + All PDF Views)
  const [bionicReading, setBionicReading] = useState<BionicReadingConfig>(() =>
    loadBionicConfig()
  );
  const updateBionicReading = useCallback(
    (updater: (prev: BionicReadingConfig) => BionicReadingConfig) => {
      setBionicReading((prev) => {
        const next = updater(prev);
        saveBionicConfig(next);
        return next;
      });
    },
    []
  );

  const [wordPacer, setWordPacer] = useState<WordPacerConfig>(() =>
    loadWordPacerConfig()
  );
  const updateWordPacer = useCallback(
    (updater: (prev: WordPacerConfig) => WordPacerConfig) => {
      setWordPacer((prev) => {
        const next = updater(prev);
        saveWordPacerConfig(next);
        return next;
      });
    },
    []
  );
  const [pacerIsPlaying, setPacerIsPlaying] = useState<boolean>(false);
  const pacerIsPlayingRef = useRef<boolean>(pacerIsPlaying);
  pacerIsPlayingRef.current = pacerIsPlaying;
  const [pacerActivePage, setPacerActivePage] = useState<number>(initialPage);
  const pacerActivePageRef = useRef<number>(pacerActivePage);
  pacerActivePageRef.current = pacerActivePage;
  const pacerCursorStore = useMemo(() => createPacerCursorStore(initialPage), []);
  const pacerPageWordsRef = useRef<Map<number, ReadonlyArray<PacerWordTokenLike>>>(new Map());
  const pacerPendingTargetRef = useRef<{ page: number; edge: 'first' | 'last' } | null>(null);
  const [pacerWordsVersion, setPacerWordsVersion] = useState<number>(0);
  const lastHorizontalFocusNonceRef = useRef<number>(0);

  const syncPacerCursor = useCallback(
    (page: number, wordIndex: number | null, bumpFocus = false) => {
      if (page !== pacerActivePageRef.current) {
        pacerActivePageRef.current = page;
        setPacerActivePage(page);
      }
      pacerCursorStore.setCursor(page, wordIndex, bumpFocus);
    },
    [pacerCursorStore]
  );

  // Smart Medical Speech state (synced with Workspace Preferences when provided)
  const [localSpeechPrefs, setLocalSpeechPrefs] = useState<SpeechPreferences>(() =>
    speechPrefsProp ?? loadSpeechPreferences()
  );
  const effectiveSpeechPrefs = speechPrefsProp ?? localSpeechPrefs;
  const speechPrefsRef = useRef<SpeechPreferences>(effectiveSpeechPrefs);
  speechPrefsRef.current = effectiveSpeechPrefs;

  const updateSpeechPrefs = useCallback(
    (updater: SpeechPreferences | ((prev: SpeechPreferences) => SpeechPreferences)) => {
      if (onChangeSpeechPreferences) {
        onChangeSpeechPreferences(updater);
        return;
      }
      setLocalSpeechPrefs((prev) => {
        const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
        return saveSpeechPreferences(nextRaw);
      });
    },
    [onChangeSpeechPreferences]
  );

  const [speechStatus, setSpeechStatus] = useState<SpeechPlaybackStatus>('idle');
  const speechStatusRef = useRef<SpeechPlaybackStatus>(speechStatus);
  speechStatusRef.current = speechStatus;
  const effectiveWordPacerChunkSize: PacerChunkSize =
    effectiveSpeechPrefs.dockMode === 'speech' || speechStatus !== 'idle'
      ? 1
      : wordPacer.chunkSize;
  const effectiveSurfaceWordPacer = useMemo<WordPacerConfig>(
    () =>
      effectiveWordPacerChunkSize === wordPacer.chunkSize
        ? wordPacer
        : { ...wordPacer, chunkSize: effectiveWordPacerChunkSize },
    [wordPacer, effectiveWordPacerChunkSize]
  );
  return {
    readingRuler, updateReadingRuler, reflowTypography, setReflowTypography,
    bionicReading, updateBionicReading, wordPacer, updateWordPacer, setWordPacer,
    pacerIsPlaying, setPacerIsPlaying, pacerIsPlayingRef, pacerActivePage, pacerActivePageRef,
    pacerCursorStore, pacerPageWordsRef, pacerPendingTargetRef, pacerWordsVersion,
    setPacerWordsVersion, lastHorizontalFocusNonceRef, syncPacerCursor, effectiveSpeechPrefs,
    speechPrefsRef, updateSpeechPrefs, speechStatus, setSpeechStatus, speechStatusRef,
    effectiveWordPacerChunkSize, effectiveSurfaceWordPacer,
  };
}
