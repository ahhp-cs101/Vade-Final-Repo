import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import type { BookAbbreviationEntry, TopicSection } from '../types/vade';
import { findTopicForPage } from '../lib/topicEngine';
import {
  findFirstReadableWordIndex,
  findLastReadableChunkStartIndex,
  findNextReadableWordIndex,
  resolveReadableWordRange,
  type PacerWordTokenLike,
  type WordPacerConfig,
} from '../lib/bionicReading';
import type { PacerCursorStore } from '../lib/pacerCursorStore';
import { prepareKokoro } from '../lib/nativeTtsBridge';
import {
  type CustomPronunciationRule,
  type SpeechPreferences,
  type WordGlowDockMode,
} from '../lib/speechPreferences';
import {
  buildPageSpeechChunks,
  planAndroidNarration,
  type SpeechSentenceChunk,
} from '../lib/clinicalSpeechNormalizer';
import {
  openAndroidTtsSettings,
  speakClinicalPassage,
  startHybridSpeechSession,
  usesMultiTts,
  stopAllActiveVadeSpeech,
  type SpeechEngineSource,
  type SpeechPlaybackStatus,
  type SpeechSessionHandle,
  type SpeechUnavailableInfo,
} from '../lib/hybridSpeechEngine';

interface UseReaderSpeechControllerOptions {
  bookId: string;
  bookTitle: string;
  bookAbbreviations: BookAbbreviationEntry[] | undefined;
  activeTopicId: string | undefined;
  wordPacer: WordPacerConfig;
  effectiveSpeechPrefs: SpeechPreferences;
  updateSpeechPrefs: (
    updater: SpeechPreferences | ((prev: SpeechPreferences) => SpeechPreferences)
  ) => void;
  speechPrefsRef: MutableRefObject<SpeechPreferences>;
  speechStatus: SpeechPlaybackStatus;
  setSpeechStatus: (status: SpeechPlaybackStatus) => void;
  speechStatusRef: MutableRefObject<SpeechPlaybackStatus>;
  totalPagesRef: MutableRefObject<number>;
  pageNumberRef: MutableRefObject<number>;
  bookTitleRef: MutableRefObject<string>;
  bookTopicsRef: MutableRefObject<TopicSection[]>;
  bookAbbreviationsRef: MutableRefObject<BookAbbreviationEntry[] | undefined>;
  effectiveTwoPageSpreadRef: MutableRefObject<boolean>;
  spreadPairRef: MutableRefObject<{ leftPage: number; rightPage: number | null }>;
  pacerPageWordsRef: MutableRefObject<Map<number, ReadonlyArray<PacerWordTokenLike>>>;
  pacerPendingTargetRef: MutableRefObject<{ page: number; edge: 'first' | 'last' } | null>;
  pacerCursorStore: PacerCursorStore;
  setPageNumber: (page: number) => void;
  setPacerIsPlaying: (playing: boolean) => void;
  syncPacerCursor: (page: number, wordIdx: number | null, focus?: boolean) => void;
  extractReadableWordsForPage: (targetPg: number) => Promise<ReadonlyArray<PacerWordTokenLike>>;
  flashNotice: (
    message: string,
    action?: { actionLabel: string; onAction: () => void }
  ) => void;
  keepChromeAwake: () => void;
}

export function useReaderSpeechController({
  bookId,
  bookTitle,
  bookAbbreviations,
  activeTopicId,
  wordPacer,
  effectiveSpeechPrefs,
  updateSpeechPrefs,
  speechPrefsRef,
  speechStatus,
  setSpeechStatus,
  speechStatusRef,
  totalPagesRef,
  pageNumberRef,
  bookTitleRef,
  bookTopicsRef,
  bookAbbreviationsRef,
  effectiveTwoPageSpreadRef,
  spreadPairRef,
  pacerPageWordsRef,
  pacerPendingTargetRef,
  pacerCursorStore,
  setPageNumber,
  setPacerIsPlaying,
  syncPacerCursor,
  extractReadableWordsForPage,
  flashNotice,
  keepChromeAwake,
}: UseReaderSpeechControllerOptions) {
  const [speechActiveSource, setSpeechActiveSource] = useState<SpeechEngineSource | null>(null);
  const [isSpeakingSelection, setIsSpeakingSelection] = useState<boolean>(false);
  const [showSpeechRuleModal, setShowSpeechRuleModal] = useState<boolean>(false);
  const [speechRuleInitialTerm, setSpeechRuleInitialTerm] = useState<string>('');

  const speechSessionRef = useRef<SpeechSessionHandle | null>(null);
  const speechSessionChunksRef = useRef<SpeechSentenceChunk[]>([]);
  const speechSessionChunkIdxRef = useRef<number>(0);
  const speechSessionPageRef = useRef<number>(pageNumberRef.current);
  const speechRunNonceRef = useRef<number>(0);
  const preparedPage = useRef<{
    bookId: string; page: number; words: readonly PacerWordTokenLike[];
    settings: SpeechPreferences; abbreviations?: BookAbbreviationEntry[];
    chunks: SpeechSentenceChunk[];
  } | null>(null);
  const selectionSpeechSessionRef = useRef<SpeechSessionHandle | null>(null);
  const speechFallbackNotifiedRef = useRef<boolean>(false);
  const selectionSpeechNonceRef = useRef<number>(0);
  const pendingRebuildOnResumeRef = useRef<boolean>(false);

  useEffect(() => {
    if (effectiveSpeechPrefs.voiceProvider === 'kokoro') prepareKokoro(effectiveSpeechPrefs.kokoroSpeaker);
  }, [bookId, effectiveSpeechPrefs.voiceProvider, effectiveSpeechPrefs.kokoroSpeaker, wordPacer.enabled]);

  const lastAppliedSpeechNotationRef = useRef<{
    expandClinicalNotation: boolean;
    cleanNarration: boolean;
    naturalPauses: boolean;
    tableFigureMode: SpeechPreferences['tableFigureMode'];
    customJson: string;
    bookAbbrJson: string;
  }>({
    expandClinicalNotation: effectiveSpeechPrefs.expandClinicalNotation,
    cleanNarration: effectiveSpeechPrefs.cleanNarration,
    naturalPauses: effectiveSpeechPrefs.naturalPauses,
    tableFigureMode: effectiveSpeechPrefs.tableFigureMode,
    customJson: JSON.stringify(effectiveSpeechPrefs.customPronunciations),
    bookAbbrJson: JSON.stringify(bookAbbreviations ?? []),
  });

  const stopDockSpeech = useCallback(() => {
    speechRunNonceRef.current += 1;
    if (speechSessionRef.current) {
      speechSessionRef.current.stop();
      speechSessionRef.current = null;
    }
    speechSessionChunksRef.current = [];
    speechSessionChunkIdxRef.current = 0;
    pendingRebuildOnResumeRef.current = false;
    setSpeechStatus('idle');
    setSpeechActiveSource(null);
  }, []);

  const stopSelectionSpeech = useCallback(() => {
    selectionSpeechNonceRef.current += 1;
    if (selectionSpeechSessionRef.current) {
      selectionSpeechSessionRef.current.stop();
      selectionSpeechSessionRef.current = null;
    }
    setIsSpeakingSelection(false);
  }, []);

  useEffect(() => {
    return () => {
      preparedPage.current = null;
      speechRunNonceRef.current += 1;
      selectionSpeechNonceRef.current += 1;
      stopAllActiveVadeSpeech();
      speechSessionRef.current = null;
      selectionSpeechSessionRef.current = null;
    };
  }, [bookId]);

  const startSpeechFromPage = useCallback(
    async (
      requestedPage: number,
      targetWordIndex = 0,
      preferLastChunk = false
    ) => {
      const runNonce = ++speechRunNonceRef.current;
      pendingRebuildOnResumeRef.current = false;
      stopSelectionSpeech();
      setPacerIsPlaying(false);
      if (speechSessionRef.current) {
        speechSessionRef.current.stop();
        speechSessionRef.current = null;
      }

      const maxPages = Math.max(1, totalPagesRef.current);
      let scanPg = Math.max(1, Math.min(maxPages, requestedPage));
      const prefs = speechPrefsRef.current;
      let chunks: SpeechSentenceChunk[] = [];
      const pageChunks = async (page: number, settings: SpeechPreferences, ahead = false) => {
        const words = await extractReadableWordsForPage(page);
        if (speechRunNonceRef.current !== runNonce) return [];
        const abbreviations = bookAbbreviationsRef.current;
        const prepared = preparedPage.current;
        preparedPage.current = null;
        // Reuse only the exact tokens and settings, including OCR edits and view changes.
        if (prepared && prepared.bookId === bookId && prepared.page === page &&
            prepared.words === words && prepared.settings === settings &&
            prepared.abbreviations === abbreviations) {
          return prepared.chunks;
        }
        const result = buildPageSpeechChunks(page, words, {
          voiceProvider: settings.voiceProvider,
          expandClinicalNotation: settings.expandClinicalNotation,
          cleanNarration: settings.cleanNarration,
          naturalPauses: settings.naturalPauses,
          tableFigureMode: settings.tableFigureMode,
          customRules: settings.customPronunciations,
          bookAbbreviations: abbreviations,
        });
        if (ahead) preparedPage.current = { bookId, page, words, settings, abbreviations, chunks: result };
        return result;
      };

      // Resolve readable body words, auto-skipping scanned image pages when auto-advance is on
      while (scanPg >= 1 && scanPg <= maxPages) {
        if (speechRunNonceRef.current !== runNonce) return;
        chunks = await pageChunks(scanPg, prefs);
        if (speechRunNonceRef.current !== runNonce) return;
        if (chunks.length && (preferLastChunk || chunks[chunks.length-1].endWordIndex >= targetWordIndex)) break;
        if (!prefs.autoAdvancePages || (preferLastChunk ? scanPg <= 1 : scanPg >= maxPages)) {
          setSpeechStatus('idle');
          flashNotice(
            scanPg >= maxPages
              ? 'Reached end of book'
              : `No selectable text on page ${scanPg}`
          );
          return;
        }
        scanPg += preferLastChunk ? -1 : 1;
        targetWordIndex = 0;
      }

      if (scanPg !== requestedPage) {
        flashNotice(`Continuing on p. ${scanPg}`);
      }

      if (chunks.length === 0) {
        setSpeechStatus('idle');
        flashNotice(`No readable text on page ${scanPg}`);
        return;
      }

      let startChunkIdx = 0;
      if (preferLastChunk) {
        startChunkIdx = chunks.length - 1;
      } else if (targetWordIndex > 0) {
        const matchedIdx = chunks.findIndex((c) => c.endWordIndex >= targetWordIndex);
        startChunkIdx = matchedIdx >= 0 ? matchedIdx : 0;
      }

      if (scanPg !== pageNumberRef.current) {
        setPageNumber(scanPg);
      }
      pacerPendingTargetRef.current = null;
      const startWord = chunks[startChunkIdx].startWordIndex;
      syncPacerCursor(scanPg, startWord, true);

      speechSessionPageRef.current = scanPg;
      speechSessionChunksRef.current = chunks;
      speechSessionChunkIdxRef.current = startChunkIdx;
      speechFallbackNotifiedRef.current = false;

      const pageTopic = findTopicForPage(bookTopicsRef.current, scanPg, activeTopicId)?.title;
      const session = startHybridSpeechSession({
        chunks,
        nextPageLead: scanPg < maxPages ? async () => {
          const settings = speechPrefsRef.current;
          const upcoming = await pageChunks(scanPg + 1, settings, true);
          if (speechRunNonceRef.current !== runNonce) return;
          return usesMultiTts(settings) ? planAndroidNarration(upcoming, { ...settings, multiTts:true })[0] : upcoming[0];
        } : undefined,
        startChunkIndex: startChunkIdx,
        prefs,
        bookAbbreviations: bookAbbreviationsRef.current,
        mediaContext: {
          title: bookTitleRef.current || bookTitle,
          subtitle: pageTopic ? `${pageTopic} · p. ${scanPg}` : `Page ${scanPg} of ${maxPages}`,
        },
        callbacks: {
          onStatusChange: (snap) => {
            if (speechRunNonceRef.current !== runNonce) return;
            setSpeechStatus(snap.status);
            setSpeechActiveSource(snap.source);
            speechSessionChunkIdxRef.current = snap.chunkIndex;
            if (snap.fallbackNotice && !speechFallbackNotifiedRef.current) {
              speechFallbackNotifiedRef.current = true;
              flashNotice(snap.fallbackNotice);
            }
          },
          onWordChange: (chunkPg, wordIdx) => {
            if (speechRunNonceRef.current !== runNonce) return;
            syncPacerCursor(chunkPg, wordIdx, false);
          },
          onChunkStart: (chunk) => {
            if (speechRunNonceRef.current !== runNonce) return;
            speechSessionChunkIdxRef.current = chunk.chunkIndex;
            if (
              speechPrefsRef.current.autoAdvancePages &&
              speechPrefsRef.current.voiceProvider !== 'kokoro' &&
              !usesMultiTts(speechPrefsRef.current) &&
              scanPg < maxPages &&
              chunks.length > 0 &&
              chunk.chunkIndex >= Math.max(0, chunks.length - 2)
            ) {
              void extractReadableWordsForPage(scanPg + 1);
            }
          },
          onSpeechUnavailable: (info: SpeechUnavailableInfo) => {
            if (speechRunNonceRef.current !== runNonce) return;
            speechSessionRef.current = null;
            setSpeechStatus('idle');
            setSpeechActiveSource(null);
            flashNotice(
              info.message,
              info.platform === 'android' && info.reason !== 'kokoro_unavailable'
                ? {
                    actionLabel: 'TTS Settings',
                    onAction: () => {
                      void openAndroidTtsSettings();
                    },
                  }
                : undefined
            );
          },
          onSequenceComplete: () => {
            if (speechRunNonceRef.current !== runNonce) return;
            speechSessionRef.current = null;
            if (speechPrefsRef.current.autoAdvancePages && scanPg < maxPages) {
              void startSpeechFromPage(scanPg + 1, 0, false);
            } else {
              setSpeechStatus('idle');
              if (scanPg >= maxPages) {
                flashNotice('Finished reading book aloud');
              }
            }
          },
          onRequestPrevTrack: () => {
            if (scanPg > 1) {
              void startSpeechFromPage(scanPg - 1, 0, true);
            }
          },
          onRequestNextTrack: () => {
            if (scanPg < maxPages) {
              void startSpeechFromPage(scanPg + 1, 0, false);
            }
          },
        },
      });

      if (speechRunNonceRef.current !== runNonce) {
        session.stop();
        return;
      }
      speechSessionRef.current = session;
    },
    [
      activeTopicId,
      bookId,
      bookAbbreviationsRef,
      bookTitle,
      bookTitleRef,
      bookTopicsRef,
      extractReadableWordsForPage,
      flashNotice,
      pageNumberRef,
      pacerPendingTargetRef,
      setPageNumber,
      setPacerIsPlaying,
      speechPrefsRef,
      stopSelectionSpeech,
      syncPacerCursor,
      totalPagesRef,
    ]
  );

  const handleToggleSpeechPlay = useCallback(() => {
    if (!wordPacer.enabled) return;
    if (speechStatus === 'playing' || speechStatus === 'loading') {
      speechSessionRef.current?.pause();
      return;
    }
    if (speechStatus === 'paused' && speechSessionRef.current) {
      if (pendingRebuildOnResumeRef.current) {
        pendingRebuildOnResumeRef.current = false;
        const snap = pacerCursorStore.getSnapshot();
        const anchorPg = Math.max(
          1,
          Math.min(
            totalPagesRef.current,
            speechSessionPageRef.current || snap.activePage || pageNumberRef.current
          )
        );
        void startSpeechFromPage(anchorPg, snap.wordIndex ?? 0, false);
        return;
      }
      speechSessionRef.current.resume();
      return;
    }
    const snap = pacerCursorStore.getSnapshot();
    const anchorPg = Math.max(
      1,
      Math.min(totalPagesRef.current, snap.activePage || pageNumberRef.current)
    );
    void startSpeechFromPage(anchorPg, snap.wordIndex ?? 0, false);
  }, [
    wordPacer.enabled,
    speechStatus,
    pacerCursorStore,
    totalPagesRef,
    pageNumberRef,
    startSpeechFromPage,
  ]);

  const handleSpeechRewindSeconds = useCallback(
    (seconds = 10) => {
      if (!wordPacer.enabled) return;
      if (speechSessionRef.current) {
        speechSessionRef.current.rewindSeconds(seconds);
        return;
      }
      const snap = pacerCursorStore.getSnapshot();
      const anchorPg = Math.max(
        1,
        Math.min(totalPagesRef.current, snap.activePage || pageNumberRef.current)
      );
      void startSpeechFromPage(anchorPg, Math.max(0, (snap.wordIndex ?? 0) - 18), false);
    },
    [
      wordPacer.enabled,
      pacerCursorStore,
      totalPagesRef,
      pageNumberRef,
      startSpeechFromPage,
    ]
  );

  const handleSpeechStepSentence = useCallback(
    (direction: 1 | -1) => {
      if (!wordPacer.enabled) return;
      const chunks = speechSessionChunksRef.current;
      const curChunkIdx = speechSessionChunkIdxRef.current;
      if (speechSessionRef.current && chunks.length > 0) {
        const targetIdx = curChunkIdx + direction;
        if (targetIdx >= 0 && targetIdx < chunks.length) {
          speechSessionRef.current.jumpToChunk(targetIdx);
          return;
        }
        const curPg = speechSessionPageRef.current;
        if (direction === 1 && curPg < totalPagesRef.current) {
          void startSpeechFromPage(curPg + 1, 0, false);
          return;
        }
        if (direction === -1 && curPg > 1) {
          void startSpeechFromPage(curPg - 1, 0, true);
          return;
        }
        flashNotice(direction === 1 ? 'Reached end of book' : 'At start of book');
        return;
      }

      const snap = pacerCursorStore.getSnapshot();
      const curPg = snap.activePage || pageNumberRef.current;
      if (direction === -1 && curPg > 1) {
        void startSpeechFromPage(curPg - 1, 0, true);
      } else if (direction === 1 && curPg < totalPagesRef.current) {
        void startSpeechFromPage(curPg + 1, 0, false);
      } else {
        void startSpeechFromPage(curPg, snap.wordIndex ?? 0, false);
      }
    },
    [
      wordPacer.enabled,
      totalPagesRef,
      flashNotice,
      pacerCursorStore,
      pageNumberRef,
      startSpeechFromPage,
    ]
  );

  const handleSpeechStepWord = useCallback(
    (direction: 1 | -1) => {
      if (!wordPacer.enabled) return;
      const maxPages = Math.max(1, totalPagesRef.current);
      const snap = pacerCursorStore.getSnapshot();
      const activeSessionPg = speechSessionRef.current ? speechSessionPageRef.current : 0;
      const curPg = Math.max(
        1,
        Math.min(maxPages, activeSessionPg || snap.activePage || pageNumberRef.current)
      );
      const words = pacerPageWordsRef.current.get(curPg) ?? [];

      const nextWordIdx =
        words.length > 0
          ? snap.wordIndex !== null
            ? findNextReadableWordIndex(words, snap.wordIndex, direction, 1)
            : direction === 1
            ? findFirstReadableWordIndex(words)
            : findLastReadableChunkStartIndex(words, 1)
          : null;

      if (nextWordIdx !== null) {
        const visibleInView = effectiveTwoPageSpreadRef.current
          ? curPg === spreadPairRef.current.leftPage ||
            curPg === spreadPairRef.current.rightPage
          : curPg === pageNumberRef.current;
        if (!visibleInView) {
          setPageNumber(curPg);
        }
        syncPacerCursor(curPg, nextWordIdx, true);

        if (speechSessionRef.current) {
          const jumped = speechSessionRef.current.jumpToWord(nextWordIdx);
          if (!jumped && speechStatusRef.current !== 'paused') {
            void startSpeechFromPage(curPg, nextWordIdx, false);
          }
        }
        return;
      }

      const isActivePlaying =
        speechStatusRef.current === 'playing' || speechStatusRef.current === 'loading';

      if (direction === 1) {
        if (curPg >= maxPages) {
          flashNotice('Reached end of book');
          return;
        }
        const nextPage = curPg + 1;
        if (isActivePlaying) {
          void startSpeechFromPage(nextPage, 0, false);
          return;
        }
        stopDockSpeech();
        if (nextPage !== pageNumberRef.current) {
          setPageNumber(nextPage);
        }
        const nextWords = pacerPageWordsRef.current.get(nextPage);
        if (nextWords) {
          syncPacerCursor(nextPage, findFirstReadableWordIndex(nextWords), true);
        } else {
          pacerPendingTargetRef.current = { page: nextPage, edge: 'first' };
          syncPacerCursor(nextPage, null, true);
        }
      } else {
        if (curPg <= 1) {
          flashNotice('At start of book');
          return;
        }
        const prevPage = curPg - 1;
        if (isActivePlaying) {
          void (async () => {
            const prevWords =
              pacerPageWordsRef.current.get(prevPage) ??
              (await extractReadableWordsForPage(prevPage));
            const lastIdx = prevWords ? findLastReadableChunkStartIndex(prevWords, 1) : null;
            void startSpeechFromPage(prevPage, lastIdx ?? 0, lastIdx === null);
          })();
          return;
        }
        stopDockSpeech();
        if (prevPage !== pageNumberRef.current) {
          setPageNumber(prevPage);
        }
        const prevWords = pacerPageWordsRef.current.get(prevPage);
        if (prevWords) {
          syncPacerCursor(prevPage, findLastReadableChunkStartIndex(prevWords, 1), true);
        } else {
          pacerPendingTargetRef.current = { page: prevPage, edge: 'last' };
          syncPacerCursor(prevPage, null, true);
        }
      }
    },
    [
      wordPacer.enabled,
      totalPagesRef,
      pacerCursorStore,
      pageNumberRef,
      pacerPageWordsRef,
      effectiveTwoPageSpreadRef,
      spreadPairRef,
      setPageNumber,
      syncPacerCursor,
      speechStatusRef,
      startSpeechFromPage,
      flashNotice,
      stopDockSpeech,
      pacerPendingTargetRef,
      extractReadableWordsForPage,
    ]
  );

  const handleChangeDockMode = useCallback(
    (nextMode: WordGlowDockMode) => {
      if (nextMode === 'speech') {
        setPacerIsPlaying(false);
      } else {
        stopDockSpeech();
      }
      updateSpeechPrefs((prev) => ({ ...prev, dockMode: nextMode }));
    },
    [setPacerIsPlaying, stopDockSpeech, updateSpeechPrefs]
  );

  const handleListenSelection = useCallback(
    (text: string, pgNumber: number) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      if (isSpeakingSelection) {
        stopSelectionSpeech();
        return;
      }
      setPacerIsPlaying(false);
      stopDockSpeech();
      const selNonce = ++selectionSpeechNonceRef.current;
      setIsSpeakingSelection(true);
      selectionSpeechSessionRef.current = speakClinicalPassage({
        text: cleaned,
        pageNumber: pgNumber,
        prefs: speechPrefsRef.current,
        bookAbbreviations: bookAbbreviationsRef.current,
        mediaContext: {
          title: bookTitleRef.current || bookTitle,
          subtitle: `Selected passage · p. ${pgNumber}`,
        },
        onSpeechUnavailable: (info: SpeechUnavailableInfo) => {
          if (selectionSpeechNonceRef.current !== selNonce) return;
          selectionSpeechSessionRef.current = null;
          setIsSpeakingSelection(false);
          flashNotice(
            info.message,
            info.platform === 'android' && info.reason !== 'kokoro_unavailable'
              ? {
                  actionLabel: 'TTS Settings',
                  onAction: () => {
                    void openAndroidTtsSettings();
                  },
                }
              : undefined
          );
        },
        onComplete: () => {
          if (selectionSpeechNonceRef.current !== selNonce) return;
          selectionSpeechSessionRef.current = null;
          setIsSpeakingSelection(false);
        },
      });
    },
    [
      bookAbbreviationsRef,
      bookTitle,
      bookTitleRef,
      flashNotice,
      isSpeakingSelection,
      setPacerIsPlaying,
      speechPrefsRef,
      stopDockSpeech,
      stopSelectionSpeech,
    ]
  );

  // Live-update active speech sessions and rebuild page chunks cleanly when notation/clean narration/table handling/pauses change
  useEffect(() => {
    const curCustomJson = JSON.stringify(effectiveSpeechPrefs.customPronunciations);
    const curBookAbbrJson = JSON.stringify(bookAbbreviations ?? []);
    const chunkShapeChanged =
      lastAppliedSpeechNotationRef.current.expandClinicalNotation !==
        effectiveSpeechPrefs.expandClinicalNotation ||
      lastAppliedSpeechNotationRef.current.cleanNarration !==
        effectiveSpeechPrefs.cleanNarration ||
      lastAppliedSpeechNotationRef.current.naturalPauses !==
        effectiveSpeechPrefs.naturalPauses ||
      lastAppliedSpeechNotationRef.current.tableFigureMode !==
        effectiveSpeechPrefs.tableFigureMode ||
      lastAppliedSpeechNotationRef.current.customJson !== curCustomJson ||
      lastAppliedSpeechNotationRef.current.bookAbbrJson !== curBookAbbrJson;
    lastAppliedSpeechNotationRef.current = {
      expandClinicalNotation: effectiveSpeechPrefs.expandClinicalNotation,
      cleanNarration: effectiveSpeechPrefs.cleanNarration,
      naturalPauses: effectiveSpeechPrefs.naturalPauses,
      tableFigureMode: effectiveSpeechPrefs.tableFigureMode,
      customJson: curCustomJson,
      bookAbbrJson: curBookAbbrJson,
    };

    if (
      chunkShapeChanged &&
      speechSessionRef.current &&
      (speechStatusRef.current === 'playing' || speechStatusRef.current === 'loading')
    ) {
      pendingRebuildOnResumeRef.current = false;
      const snap = pacerCursorStore.getSnapshot();
      const curPg = speechSessionPageRef.current || snap.activePage || pageNumberRef.current;
      void startSpeechFromPage(curPg, snap.wordIndex ?? 0, false);
    } else if (
      chunkShapeChanged &&
      speechSessionRef.current &&
      speechStatusRef.current === 'paused'
    ) {
      pendingRebuildOnResumeRef.current = true;
      speechSessionRef.current.updatePreferences(effectiveSpeechPrefs, bookAbbreviations);
    } else {
      speechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, bookAbbreviations);
    }
    selectionSpeechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, bookAbbreviations);
  }, [
    bookAbbreviations,
    effectiveSpeechPrefs,
    pageNumberRef,
    pacerCursorStore,
    speechStatusRef,
    startSpeechFromPage,
  ]);

  const handleOpenSpeechRuleComposer = useCallback(
    (explicitTerm?: string) => {
      let seed = (explicitTerm ?? '').replace(/\s+/g, ' ').trim();
      if (!seed) {
        const snap = pacerCursorStore.getSnapshot();
        const words = pacerPageWordsRef.current.get(snap.activePage);
        if (words && snap.wordIndex !== null && words[snap.wordIndex]) {
          seed = words[snap.wordIndex].text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
        }
      }
      setSpeechRuleInitialTerm(seed.slice(0, 80));
      setShowSpeechRuleModal(true);
      keepChromeAwake();
    },
    [keepChromeAwake, pacerCursorStore, pacerPageWordsRef]
  );

  const handleSaveSpeechRule = useCallback(
    (rule: Omit<CustomPronunciationRule, 'id'>) => {
      const id = `pron_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      updateSpeechPrefs((prev) => ({
        ...prev,
        customPronunciations: [
          { id, ...rule },
          ...prev.customPronunciations.filter(
            (r) =>
              !(
                (rule.matchCase ? r.pattern : r.pattern.toLowerCase()) ===
                  (rule.matchCase ? rule.pattern : rule.pattern.toLowerCase()) &&
                r.wholeWord === rule.wholeWord
              )
          ),
        ],
      }));
      flashNotice(`Saved reading rule: ${rule.pattern}`);
    },
    [flashNotice, updateSpeechPrefs]
  );

  const handleDeleteSpeechRule = useCallback(
    (ruleId: string) => {
      updateSpeechPrefs((prev) => ({
        ...prev,
        customPronunciations: prev.customPronunciations.filter((r) => r.id !== ruleId),
      }));
    },
    [updateSpeechPrefs]
  );

  const handlePacerSelectWord = useCallback(
    (targetPage: number, wordIndex: number) => {
      pacerPendingTargetRef.current = null;
      const words = pacerPageWordsRef.current.get(targetPage);
      let resolvedIdx = wordIndex;
      if (words && words.length > 0) {
        const range = resolveReadableWordRange(words, wordIndex, 1);
        resolvedIdx = range[0] ?? wordIndex;
      }
      syncPacerCursor(targetPage, resolvedIdx);
      if (targetPage !== pageNumberRef.current) {
        setPageNumber(targetPage);
      }
      if (
        speechPrefsRef.current.dockMode === 'speech' &&
        (speechSessionRef.current !== null ||
          speechStatus === 'playing' ||
          speechStatus === 'loading' ||
          speechStatus === 'paused')
      ) {
        void startSpeechFromPage(targetPage, resolvedIdx, false);
      }
    },
    [
      pageNumberRef,
      pacerPageWordsRef,
      pacerPendingTargetRef,
      setPageNumber,
      speechPrefsRef,
      speechStatus,
      startSpeechFromPage,
      syncPacerCursor,
    ]
  );

  return {
    speechStatus,
    speechActiveSource,
    isSpeakingSelection,
    showSpeechRuleModal,
    setShowSpeechRuleModal,
    speechRuleInitialTerm,
    speechSessionRef,
    speechSessionPageRef,
    stopDockSpeech,
    stopSelectionSpeech,
    startSpeechFromPage,
    handleToggleSpeechPlay,
    handleSpeechRewindSeconds,
    handleSpeechStepSentence,
    handleSpeechStepWord,
    handleChangeDockMode,
    handleListenSelection,
    handleOpenSpeechRuleComposer,
    handleSaveSpeechRule,
    handleDeleteSpeechRule,
    handlePacerSelectWord,
  };
}
