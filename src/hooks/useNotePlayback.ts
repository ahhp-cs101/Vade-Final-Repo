import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { StudyNote, StudyNotebook } from '../types/vade';
import type { EnqueueToastOptions } from '../lib/toastQueue';
import {
  computePacerChunkDwellMs,
  findFirstReadableWordIndex,
  findLastReadableChunkStartIndex,
  findNextReadableWordIndex,
  findNextSentenceStartWordIndex,
  loadWordPacerConfig,
  resolveReadableWordRange,
  saveWordPacerConfig,
  type PacerWordTokenLike,
  type WordPacerConfig,
} from '../lib/bionicReading';
import { createPacerCursorStore } from '../lib/pacerCursorStore';
import { buildPageSpeechChunks, type SpeechSentenceChunk } from '../lib/clinicalSpeechNormalizer';
import { prepareKokoro } from '../lib/nativeTtsBridge';
import { useOfflineSpeechLead } from './useOfflineSpeechLead';
import {
  openAndroidTtsSettings,
  startHybridSpeechSession,
  stopAllActiveVadeSpeech,
  type SpeechEngineSource,
  type SpeechPlaybackStatus,
  type SpeechSessionHandle,
  type SpeechUnavailableInfo,
} from '../lib/hybridSpeechEngine';
import {
  saveSpeechPreferences,
  type SpeechPreferences,
  type WordGlowDockMode,
} from '../lib/speechPreferences';

interface NotePlaybackOptions {
  speechPreferences: SpeechPreferences;
  activeNote: StudyNote | null;
  effectiveNoteMode: 'edit' | 'read' | 'split';
  isMobileNoteOpen: boolean;
  isDesktopSplit: boolean;
  onNoteSpeechDockActiveChange: ((active: boolean) => void) | undefined;
  onUpdateSpeechPreferences: ((prefs: SpeechPreferences) => void) | undefined;
  onNotify: ((toast: EnqueueToastOptions) => void) | undefined;
  activeNotebookMeta: StudyNotebook | null;
  handleDoneEditing: () => void;
}

export function useNotePlayback({
  speechPreferences,
  activeNote,
  effectiveNoteMode,
  isMobileNoteOpen,
  isDesktopSplit,
  onNoteSpeechDockActiveChange,
  onUpdateSpeechPreferences,
  onNotify,
  activeNotebookMeta,
  handleDoneEditing,
}: NotePlaybackOptions) {
  const [noteDockOpen, setNoteDockOpen] = useState<boolean>(() => {
    try {
      return (
        typeof localStorage !== 'undefined' &&
        localStorage.getItem('vade_notes_follow_dock_v1') === '1'
      );
    } catch {
      return false;
    }
  });
  const [pacerConfig, setPacerConfig] = useState<WordPacerConfig>(() => loadWordPacerConfig());
  const [localSpeechPrefs, setLocalSpeechPrefs] = useState<SpeechPreferences>(speechPreferences);
  const speechPrefsRef = useRef<SpeechPreferences>(localSpeechPrefs);
  speechPrefsRef.current = localSpeechPrefs;

  const pacerCursorStore = useMemo(() => createPacerCursorStore(1), []);
  const noteWordsRef = useRef<ReadonlyArray<PacerWordTokenLike>>([]);
  const [noteWordsCount, setNoteWordsCount] = useState(0);
  const [noteWordsVersion, setNoteWordsVersion] = useState(0);
  const [pacerIsPlaying, setPacerIsPlaying] = useState(false);
  const pacerIsPlayingRef = useRef(false);
  pacerIsPlayingRef.current = pacerIsPlaying;
  const pacerTimerRef = useRef<number | null>(null);

  const [noteSpeechStatus, setNoteSpeechStatus] = useState<SpeechPlaybackStatus>('idle');
  const noteSpeechStatusRef = useRef<SpeechPlaybackStatus>('idle');
  noteSpeechStatusRef.current = noteSpeechStatus;
  const [noteSpeechSource, setNoteSpeechSource] = useState<SpeechEngineSource | null>(null);
  const noteSpeechSessionRef = useRef<SpeechSessionHandle | null>(null);
  const noteSpeechChunksRef = useRef<SpeechSentenceChunk[]>([]);
  const noteSpeechChunkIdxRef = useRef<number>(0);
  const noteSpeechRunNonceRef = useRef<number>(0);
  const pendingAutoSpeechRef = useRef<boolean>(false);

  useEffect(() => {
    if (activeNote && effectiveNoteMode === 'read' && localSpeechPrefs.voiceProvider === 'kokoro') {
      prepareKokoro(localSpeechPrefs.kokoroSpeaker);
    }
  }, [activeNote?.id, effectiveNoteMode, localSpeechPrefs.voiceProvider, localSpeechPrefs.kokoroSpeaker]);

  useEffect(() => {
    setLocalSpeechPrefs(speechPreferences);
    speechPrefsRef.current = speechPreferences;
  }, [speechPreferences]);

  useEffect(() => {
    return () => {
      if (pacerTimerRef.current !== null) {
        window.clearTimeout(pacerTimerRef.current);
      }
      noteSpeechSessionRef.current?.stop();
    };
  }, []);

  const isNoteDockActive =
    Boolean(activeNote) &&
    effectiveNoteMode === 'read' &&
    noteDockOpen &&
    (isMobileNoteOpen || isDesktopSplit);

  useOfflineSpeechLead(isNoteDockActive && noteSpeechStatus === 'idle', 1,
    noteWordsRef.current, pacerCursorStore, localSpeechPrefs);

  useEffect(() => {
    onNoteSpeechDockActiveChange?.(isNoteDockActive);
    return () => onNoteSpeechDockActiveChange?.(false);
  }, [isNoteDockActive, onNoteSpeechDockActiveChange]);

  const persistNoteDockOpen = useCallback((open: boolean) => {
    setNoteDockOpen(open);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('vade_notes_follow_dock_v1', open ? '1' : '0');
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const updateNoteSpeechPrefs = useCallback(
    (updater: (prev: SpeechPreferences) => SpeechPreferences) => {
      const next = saveSpeechPreferences(updater(speechPrefsRef.current));
      speechPrefsRef.current = next;
      setLocalSpeechPrefs(next);
      onUpdateSpeechPreferences?.(next);
    },
    [onUpdateSpeechPreferences],
  );

  const handleStopNoteSpeech = useCallback(() => {
    noteSpeechRunNonceRef.current += 1;
    pendingAutoSpeechRef.current = false;
    if (noteSpeechSessionRef.current) {
      noteSpeechSessionRef.current.stop();
      noteSpeechSessionRef.current = null;
    }
    noteSpeechChunksRef.current = [];
    noteSpeechChunkIdxRef.current = 0;
    setNoteSpeechStatus('idle');
    setNoteSpeechSource(null);
  }, []);

  // Pause/stop active note pacer or read aloud when leaving Read mode or switching notes
  useEffect(() => {
    if (!isNoteDockActive) {
      setPacerIsPlaying(false);
      handleStopNoteSpeech();
    }
  }, [isNoteDockActive, handleStopNoteSpeech]);

  useEffect(() => {
    setPacerIsPlaying(false);
    handleStopNoteSpeech();
    pacerCursorStore.setCursor(1, null, false);
  }, [activeNote?.id, handleStopNoteSpeech, pacerCursorStore]);

  const pendingSpeechRebuild = useRef(false);
  const startNoteSpeechFromWord = useCallback(
    (targetWordIndex = 0, preferLastChunk = false) => {
      if (!activeNote) return;
      const runNonce = ++noteSpeechRunNonceRef.current;
      pendingSpeechRebuild.current = false;
      setPacerIsPlaying(false);
      stopAllActiveVadeSpeech();
      if (noteSpeechSessionRef.current) {
        noteSpeechSessionRef.current.stop();
        noteSpeechSessionRef.current = null;
      }

      const words = noteWordsRef.current;
      const prefs = speechPrefsRef.current;
      const chunks = buildPageSpeechChunks(1, words, {
        voiceProvider: prefs.voiceProvider,
        expandClinicalNotation: prefs.expandClinicalNotation,
        cleanNarration: prefs.cleanNarration,
        naturalPauses: prefs.naturalPauses,
        tableFigureMode: prefs.tableFigureMode,
        customRules: prefs.customPronunciations,
      });

      if (chunks.length === 0) {
        setNoteSpeechStatus('idle');
        onNotify?.({
          tone: 'info',
          message: 'Add readable text to this note before listening.',
        });
        return;
      }

      let startChunkIdx = 0;
      if (preferLastChunk) {
        startChunkIdx = chunks.length - 1;
      } else if (targetWordIndex > 0) {
        const matchedIdx = chunks.findIndex((c) => c.endWordIndex >= targetWordIndex);
        if (matchedIdx < 0) {
          setNoteSpeechStatus('idle');
          pacerCursorStore.setCursor(1, null, false);
          return;
        }
        startChunkIdx = matchedIdx;
      }

      const startWord = chunks[startChunkIdx].startWordIndex;
      pacerCursorStore.setCursor(1, startWord, true);

      noteSpeechChunksRef.current = chunks;
      noteSpeechChunkIdxRef.current = startChunkIdx;

      const session = startHybridSpeechSession({
        chunks,
        startChunkIndex: startChunkIdx,
        prefs,
        mediaContext: {
          title: activeNote.title || 'Study Note',
          subtitle: activeNotebookMeta?.name ?? 'Personal Study Notes',
        },
        callbacks: {
          onStatusChange: (snap) => {
            if (noteSpeechRunNonceRef.current !== runNonce) return;
            setNoteSpeechStatus(snap.status);
            setNoteSpeechSource(snap.source);
            noteSpeechChunkIdxRef.current = snap.chunkIndex;
          },
          onWordChange: (_chunkPg, wordIdx) => {
            if (noteSpeechRunNonceRef.current !== runNonce) return;
            pacerCursorStore.setCursor(1, wordIdx, false);
          },
          onChunkStart: (chunk) => {
            if (noteSpeechRunNonceRef.current !== runNonce) return;
            noteSpeechChunkIdxRef.current = chunk.chunkIndex;
          },
          onSpeechUnavailable: (info: SpeechUnavailableInfo) => {
            if (noteSpeechRunNonceRef.current !== runNonce) return;
            noteSpeechSessionRef.current = null;
            setNoteSpeechStatus('idle');
            setNoteSpeechSource(null);
            onNotify?.({
              tone: 'warning',
              message: info.message,
              ...(info.platform === 'android' && info.reason !== 'kokoro_unavailable'
                ? {
                    actionLabel: 'TTS Settings',
                    onAction: () => {
                      void openAndroidTtsSettings();
                    },
                  }
                : {}),
            });
          },
          onSequenceComplete: () => {
            if (noteSpeechRunNonceRef.current !== runNonce) return;
            noteSpeechSessionRef.current = null;
            setNoteSpeechStatus('idle');
          },
          onRequestPrevTrack: () => {
            void startNoteSpeechFromWord(0, false);
          },
          onRequestNextTrack: () => {
            noteSpeechSessionRef.current?.stop();
            noteSpeechSessionRef.current = null;
            setNoteSpeechStatus('idle');
          },
        },
      });

      if (noteSpeechRunNonceRef.current !== runNonce) {
        session.stop();
        return;
      }
      noteSpeechSessionRef.current = session;
    },
    [activeNote, activeNotebookMeta?.name, onNotify, pacerCursorStore],
  );

  const lastNoteSpeechNotationRef = useRef<string>('');
  useEffect(() => {
    noteSpeechSessionRef.current?.updatePreferences(localSpeechPrefs);
    const notationKey = JSON.stringify({
      expand: localSpeechPrefs.expandClinicalNotation,
      clean: localSpeechPrefs.cleanNarration,
      pauses: localSpeechPrefs.naturalPauses,
      tables: localSpeechPrefs.tableFigureMode,
      rules: localSpeechPrefs.customPronunciations,
    });
    if (
      lastNoteSpeechNotationRef.current &&
      lastNoteSpeechNotationRef.current !== notationKey &&
      noteSpeechSessionRef.current &&
      (noteSpeechStatusRef.current === 'playing' ||
        noteSpeechStatusRef.current === 'loading' ||
        noteSpeechStatusRef.current === 'paused')
    ) {
      const snap = pacerCursorStore.getSnapshot();
      const wasPaused = noteSpeechStatusRef.current === 'paused';
      if (wasPaused) pendingSpeechRebuild.current = true;
      else startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
    }
    lastNoteSpeechNotationRef.current = notationKey;
  }, [localSpeechPrefs, pacerCursorStore, startNoteSpeechFromWord]);

  // Adaptive Visual Follow timer loop
  useEffect(() => {
    if (!isNoteDockActive || localSpeechPrefs.dockMode === 'speech' || !pacerIsPlaying) {
      if (pacerTimerRef.current !== null) {
        window.clearTimeout(pacerTimerRef.current);
        pacerTimerRef.current = null;
      }
      return;
    }

    let cancelled = false;

    const scheduleNextTick = () => {
      if (cancelled || !pacerIsPlayingRef.current) return;
      const words = noteWordsRef.current;
      if (words.length === 0) {
        setPacerIsPlaying(false);
        return;
      }
      const snap = pacerCursorStore.getSnapshot();
      const curIdx = snap.wordIndex ?? findFirstReadableWordIndex(words);
      if (curIdx === null) {
        setPacerIsPlaying(false);
        return;
      }
      if (snap.wordIndex === null) {
        pacerCursorStore.setCursor(1, curIdx, false);
      }

      const activeIndices = resolveReadableWordRange(words, curIdx, pacerConfig.chunkSize);
      const chunkTexts = activeIndices.map((i) => words[i]?.text ?? '').filter(Boolean);
      const dwellMs = computePacerChunkDwellMs(
        chunkTexts,
        pacerConfig.wpm,
        pacerConfig.punctuationPauses,
      );

      pacerTimerRef.current = window.setTimeout(() => {
        if (cancelled || !pacerIsPlayingRef.current) return;
        const latestWords = noteWordsRef.current;
        const nextIdx = findNextReadableWordIndex(latestWords, curIdx, 1, pacerConfig.chunkSize);
        if (nextIdx === null) {
          setPacerIsPlaying(false);
          onNotify?.({ tone: 'info', message: 'Reached end of note.' });
          return;
        }
        pacerCursorStore.setCursor(1, nextIdx, false);
        scheduleNextTick();
      }, dwellMs);
    };

    scheduleNextTick();

    return () => {
      cancelled = true;
      if (pacerTimerRef.current !== null) {
        window.clearTimeout(pacerTimerRef.current);
        pacerTimerRef.current = null;
      }
    };
  }, [
    isNoteDockActive,
    localSpeechPrefs.dockMode,
    pacerIsPlaying,
    pacerConfig.wpm,
    pacerConfig.chunkSize,
    pacerConfig.punctuationPauses,
    noteWordsVersion,
    pacerCursorStore,
    onNotify,
  ]);

  const handleNotePacerWordsChange = useCallback(
    (words: ReadonlyArray<PacerWordTokenLike>) => {
      noteWordsRef.current = words;
      setNoteWordsCount(words.length);
      setNoteWordsVersion((v) => v + 1);

      const snap = pacerCursorStore.getSnapshot();
      if (words.length === 0) {
        if (snap.wordIndex !== null) pacerCursorStore.setCursor(1, null, false);
        pendingAutoSpeechRef.current = false;
        return;
      }

      if (snap.wordIndex === null || snap.wordIndex >= words.length) {
        const first = findFirstReadableWordIndex(words);
        if (first !== null) {
          pacerCursorStore.setCursor(1, first, false);
        }
      }

      if (pendingAutoSpeechRef.current) {
        pendingAutoSpeechRef.current = false;
        const nextSnap = pacerCursorStore.getSnapshot();
        startNoteSpeechFromWord(nextSnap.wordIndex ?? 0, false);
      }
    },
    [pacerCursorStore, startNoteSpeechFromWord],
  );

  const handleToggleNotePacerPlay = useCallback(() => {
    if (!isNoteDockActive) return;
    handleStopNoteSpeech();
    if (pacerIsPlayingRef.current) {
      setPacerIsPlaying(false);
      return;
    }
    const words = noteWordsRef.current;
    const first = findFirstReadableWordIndex(words);
    if (first === null) {
      onNotify?.({ tone: 'info', message: 'No readable text in this note.' });
      return;
    }
    const snap = pacerCursorStore.getSnapshot();
    if (snap.wordIndex === null || snap.wordIndex >= words.length) {
      pacerCursorStore.setCursor(1, first, true);
    }
    setPacerIsPlaying(true);
  }, [isNoteDockActive, handleStopNoteSpeech, pacerCursorStore, onNotify]);

  const handleStepNotePacer = useCallback(
    (direction: 1 | -1) => {
      const words = noteWordsRef.current;
      if (words.length === 0) return;
      const snap = pacerCursorStore.getSnapshot();
      const nextIdx =
        snap.wordIndex !== null
          ? findNextReadableWordIndex(words, snap.wordIndex, direction, pacerConfig.chunkSize)
          : direction === 1
            ? findFirstReadableWordIndex(words)
            : findLastReadableChunkStartIndex(words, pacerConfig.chunkSize);
      if (nextIdx !== null) {
        pacerCursorStore.setCursor(1, nextIdx, true);
      } else {
        setPacerIsPlaying(false);
      }
    },
    [pacerConfig.chunkSize, pacerCursorStore],
  );

  const handleStepNotePacerSentence = useCallback(
    (direction: 1 | -1) => {
      const words = noteWordsRef.current;
      if (words.length === 0) return;
      const snap = pacerCursorStore.getSnapshot();
      const nextIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, direction);
      if (nextIdx !== null) {
        pacerCursorStore.setCursor(1, nextIdx, true);
      } else {
        setPacerIsPlaying(false);
      }
    },
    [pacerCursorStore],
  );

  const handleAdjustNotePacerWpm = useCallback((delta: number) => {
    setPacerConfig((prev) => {
      const next: WordPacerConfig = {
        ...prev,
        wpm: Math.max(120, Math.min(600, prev.wpm + delta)),
      };
      saveWordPacerConfig(next);
      return next;
    });
  }, []);

  const handleCycleNotePacerChunkSize = useCallback(() => {
    setPacerConfig((prev) => {
      const nextChunk: 1 | 2 | 3 = prev.chunkSize === 1 ? 2 : prev.chunkSize === 2 ? 3 : 1;
      const next: WordPacerConfig = { ...prev, chunkSize: nextChunk };
      saveWordPacerConfig(next);
      return next;
    });
  }, []);

  const handleToggleNoteSpeechPlay = useCallback(() => {
    if (!isNoteDockActive) return;
    if (noteSpeechStatusRef.current === 'playing' || noteSpeechStatusRef.current === 'loading') {
      noteSpeechSessionRef.current?.pause();
      return;
    }
    if (noteSpeechStatusRef.current === 'paused' && noteSpeechSessionRef.current) {
      if (pendingSpeechRebuild.current)
        startNoteSpeechFromWord(pacerCursorStore.getSnapshot().wordIndex ?? 0);
      else noteSpeechSessionRef.current.resume();
      return;
    }
    const snap = pacerCursorStore.getSnapshot();
    startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
  }, [isNoteDockActive, pacerCursorStore, startNoteSpeechFromWord]);

  const handleNoteSpeechStepWord = useCallback(
    (direction: 1 | -1) => {
      const words = noteWordsRef.current;
      if (words.length === 0) return;
      const snap = pacerCursorStore.getSnapshot();
      const nextWordIdx =
        snap.wordIndex !== null
          ? findNextReadableWordIndex(words, snap.wordIndex, direction, 1)
          : direction === 1
            ? findFirstReadableWordIndex(words)
            : findLastReadableChunkStartIndex(words, 1);
      if (nextWordIdx === null) return;
      pacerCursorStore.setCursor(1, nextWordIdx, true);
      if (noteSpeechSessionRef.current) {
        const jumped = noteSpeechSessionRef.current.jumpToWord(nextWordIdx);
        if (!jumped && noteSpeechStatusRef.current !== 'paused') {
          startNoteSpeechFromWord(nextWordIdx, false);
        }
      }
    },
    [pacerCursorStore, startNoteSpeechFromWord],
  );

  const handleNoteSpeechStepSentence = useCallback(
    (direction: 1 | -1) => {
      const chunks = noteSpeechChunksRef.current;
      const curChunkIdx = noteSpeechChunkIdxRef.current;
      if (noteSpeechSessionRef.current && chunks.length > 0) {
        const targetIdx = curChunkIdx + direction;
        if (targetIdx >= 0 && targetIdx < chunks.length) {
          noteSpeechSessionRef.current.jumpToChunk(targetIdx);
        }
        return;
      }
      const words = noteWordsRef.current;
      const snap = pacerCursorStore.getSnapshot();
      const nextSentenceIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, direction);
      if (nextSentenceIdx !== null) {
        startNoteSpeechFromWord(nextSentenceIdx, false);
      }
    },
    [pacerCursorStore, startNoteSpeechFromWord],
  );

  const handleNoteSpeechRewindSeconds = useCallback(
    (seconds = 10) => {
      if (noteSpeechSessionRef.current) {
        noteSpeechSessionRef.current.rewindSeconds(seconds);
        return;
      }
      const words = noteWordsRef.current;
      const snap = pacerCursorStore.getSnapshot();
      const prevIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, -1);
      if (prevIdx !== null) {
        startNoteSpeechFromWord(prevIdx, false);
      }
    },
    [pacerCursorStore, startNoteSpeechFromWord],
  );

  const handleChangeNoteDockMode = useCallback(
    (nextMode: WordGlowDockMode) => {
      if (nextMode === 'speech') {
        setPacerIsPlaying(false);
      } else {
        handleStopNoteSpeech();
      }
      updateNoteSpeechPrefs((prev) => ({ ...prev, dockMode: nextMode }));
    },
    [handleStopNoteSpeech, updateNoteSpeechPrefs],
  );

  const handleNoteSelectWord = useCallback(
    (wordIndex: number) => {
      const words = noteWordsRef.current;
      const range = words.length > 0 ? resolveReadableWordRange(words, wordIndex, 1) : [wordIndex];
      const resolvedIdx = range[0] ?? wordIndex;
      pacerCursorStore.setCursor(1, resolvedIdx, true);
      if (
        speechPrefsRef.current.dockMode === 'speech' &&
        (noteSpeechSessionRef.current !== null || noteSpeechStatusRef.current !== 'idle')
      ) {
        startNoteSpeechFromWord(resolvedIdx, false);
      }
    },
    [pacerCursorStore, startNoteSpeechFromWord],
  );

  const handleTopListenButtonClick = useCallback(() => {
    if (!activeNote) return;
    if (effectiveNoteMode !== 'read') {
      handleDoneEditing();
    }
    if (noteSpeechStatusRef.current === 'playing' || noteSpeechStatusRef.current === 'loading') {
      noteSpeechSessionRef.current?.pause();
      return;
    }
    if (pacerIsPlayingRef.current) {
      setPacerIsPlaying(false);
      return;
    }
    if (noteSpeechStatusRef.current === 'paused' && noteSpeechSessionRef.current) {
      persistNoteDockOpen(true);
      updateNoteSpeechPrefs((prev) => ({ ...prev, dockMode: 'speech' }));
      if (pendingSpeechRebuild.current)
        startNoteSpeechFromWord(pacerCursorStore.getSnapshot().wordIndex ?? 0);
      else noteSpeechSessionRef.current.resume();
      return;
    }

    updateNoteSpeechPrefs((prev) => ({ ...prev, dockMode: 'speech' }));
    if (isNoteDockActive && noteWordsRef.current.length > 0) {
      const snap = pacerCursorStore.getSnapshot();
      startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
    } else {
      pendingAutoSpeechRef.current = true;
      persistNoteDockOpen(true);
    }
  }, [
    activeNote,
    effectiveNoteMode,
    handleDoneEditing,
    persistNoteDockOpen,
    updateNoteSpeechPrefs,
    isNoteDockActive,
    pacerCursorStore,
    startNoteSpeechFromWord,
  ]);

  const handleToggleFollowListenDock = useCallback(() => {
    if (noteDockOpen) {
      setPacerIsPlaying(false);
      handleStopNoteSpeech();
      persistNoteDockOpen(false);
    } else {
      if (effectiveNoteMode !== 'read') {
        handleDoneEditing();
      }
      persistNoteDockOpen(true);
    }
  }, [noteDockOpen, effectiveNoteMode, handleDoneEditing, handleStopNoteSpeech, persistNoteDockOpen]);

  const handleCloseNoteDock = useCallback(() => {
    setPacerIsPlaying(false);
    handleStopNoteSpeech();
    persistNoteDockOpen(false);
  }, [handleStopNoteSpeech, persistNoteDockOpen]);

  const isSpeechActive = noteSpeechStatus === 'playing' || noteSpeechStatus === 'loading';
  const isSpeakingThisNote = noteSpeechStatus !== 'idle';
  const isFollowingOrSpeaking = isSpeechActive || pacerIsPlaying;

  return {
    isNoteDockActive,
    pacerConfig,
    pacerIsPlaying,
    noteWordsCount,
    localSpeechPrefs,
    noteSpeechStatus,
    noteSpeechSource,
    handleChangeNoteDockMode,
    handleToggleNoteSpeechPlay,
    handleNoteSpeechRewindSeconds,
    handleNoteSpeechStepWord,
    handleNoteSpeechStepSentence,
    updateNoteSpeechPrefs,
    handleToggleNotePacerPlay,
    handleStepNotePacer,
    handleStepNotePacerSentence,
    handleAdjustNotePacerWpm,
    handleCycleNotePacerChunkSize,
    handleCloseNoteDock,
    handleTopListenButtonClick,
    isFollowingOrSpeaking,
    noteDockOpen,
    isSpeakingThisNote,
    isSpeechActive,
    handleStopNoteSpeech,
    pacerCursorStore,
    handleNotePacerWordsChange,
    handleNoteSelectWord,
    handleToggleFollowListenDock,
  };
}
