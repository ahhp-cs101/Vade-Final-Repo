import { useSettings } from '../lib/settings';
import { VadeSelect } from './VadeSelect';
import { navigateChoices } from './SegmentedTabs';
import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
  Undo2,
  Upload,
  Volume2,
} from 'lucide-react';
import type { ReviewRating, StudyCard, TextbookMeta } from '../types/vade';
import { getCardImageBlob } from '../lib/vadeStorage';
import { blobToDataUrl } from '../lib/cardImageCodec';
import {
  previewFsrsIntervals,
  resolveReviewQueueState,
} from '../lib/topicEngine';
import {
  computeReviewArchiveCounts,
  filterReviewArchiveCards,
  type ReviewArchiveScope,
} from '../lib/reviewArchiveFilter';
import { useBackHandler } from '../lib/backNavigation';
import {
  isEditableEventTarget,
  resolveReviewShortcutAction,
} from '../lib/ergonomicsPreferences';
import { CardDiagramView } from './CardDiagramView';
import { MarkdownRichText } from './MarkdownRichText';
import { UnifiedMarkdownEditor } from './noteEditor/UnifiedMarkdownEditor';
import {
  isClozeCardText,
  stripClozeSyntax,
} from '../lib/smartClozeEngine';
import { saveTextFileWithAndroidSafFallback } from '../lib/nativeSafBridge';
import { useKeyboardViewport } from '../lib/keyboardViewport';

import type { EnqueueToastOptions } from '../lib/toastQueue';
import { loadSpeechPreferences, type SpeechPreferences } from '../lib/speechPreferences';
import {
  openAndroidTtsSettings,
  speakClinicalPassage,
  stopAllActiveVadeSpeech,
  type SpeechSessionHandle,
  type SpeechUnavailableInfo,
} from '../lib/hybridSpeechEngine';
import {
  preloadCardImageIds,
  selectUpcomingCardImageBlobIds,
} from '../lib/cardImagePreloadCache';

interface ReviewViewProps {
  cards: StudyCard[];
  books?: TextbookMeta[];
  onGradeCard: (cardId: string, rating: ReviewRating) => void;
  onUpdateCard?: (cardId: string, patch: { front: string; back: string; topicTitle?: string }) => void;
  onDeleteCard: (cardId: string) => void;
  onJumpToSource: (bookId: string, pageNumber: number, topicId?: string) => void;
  onAddManualCard: (front: string, back: string) => void;
  onImportCards?: (
    drafts: Omit<
      StudyCard,
      'id' | 'createdAt' | 'stabilityDays' | 'difficulty' | 'reps' | 'lapses' | 'dueAt'
    >[]
  ) => void;
  onOpenSmartCloze?: (initialText?: string) => void;
  onNotify?: (toast: EnqueueToastOptions) => void;
  speechPreferences?: SpeechPreferences;
  shortcutsDisabled?: boolean;
  nowMs?: number;
  canUndoGrade?: boolean;
  lastGradedRating?: ReviewRating | null;
  onUndoGrade?: () => void;
}

const RATING_BUTTONS: {
  rating: ReviewRating;
  label: string;
  shortcutKey: string;
  toneClass: string;
}[] = [
  {
    rating: 'again',
    label: 'Again',
    shortcutKey: '1',
    toneClass:
      'border-rose-300/80 dark:border-rose-900/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-rose-800 dark:text-rose-300 eink:text-black eink-dark:text-white eink:bg-white eink-dark:bg-black hover:bg-rose-50 dark:hover:bg-rose-950/40 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900',
  },
  {
    rating: 'hard',
    label: 'Hard',
    shortcutKey: '2',
    toneClass:
      'border-amber-300/80 dark:border-amber-900/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-amber-800 dark:text-amber-300 eink:text-black eink-dark:text-white eink:bg-white eink-dark:bg-black hover:bg-amber-50 dark:hover:bg-amber-950/40 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900',
  },
  {
    rating: 'good',
    label: 'Good',
    shortcutKey: '3',
    toneClass:
      'border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white hover:bg-[var(--vade-accent-tint)] eink:hover:bg-neutral-800 eink-dark:hover:bg-neutral-200',
  },
  {
    rating: 'easy',
    label: 'Easy',
    shortcutKey: '4',
    toneClass:
      'border-slate-300 dark:border-slate-700 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white eink:bg-white eink-dark:bg-black hover:bg-slate-100 dark:hover:bg-slate-800/70 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900',
  },
];

const ARCHIVE_PAGE_STEP = 40;

export const ReviewView: React.FC<ReviewViewProps> = ({
  cards,
  books,
  onGradeCard,
  onUpdateCard,
  onDeleteCard,
  onJumpToSource,
  onAddManualCard,
  onImportCards,
  onOpenSmartCloze,
  onNotify,
  speechPreferences,
  shortcutsDisabled = false,
  nowMs,
  canUndoGrade = false,
  lastGradedRating = null,
  onUndoGrade,
}) => {
  const {values:prefs}=useSettings();
  const swipeStart=useRef<{x:number;y:number;card:string}|null>(null);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [subMode, setSubMode] = useState<'queue' | 'archive'>('queue');
  const [revealed, setRevealed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [archiveScope, setArchiveScope] = useState<ReviewArchiveScope>('all');
  const [archiveBookId, setArchiveBookId] = useState<string>('all');
  const [archiveVisibleLimit, setArchiveVisibleLimit] = useState(ARCHIVE_PAGE_STEP);
  const [showAddForm, setShowAddForm] = useState(false);
  const [manualFront, setManualFront] = useState('');
  const [manualBack, setManualBack] = useState('');
  const [formError, setFormError] = useState('');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editFront, setEditFront] = useState('');
  const [editBack, setEditBack] = useState('');
  const [editTopicTitle, setEditTopicTitle] = useState('');
  const [editError, setEditError] = useState('');
  const [earlyReviewCardId, setEarlyReviewCardId] = useState<string | null>(null);
  const [fallbackNow, setFallbackNow] = useState<number>(() => Date.now());
  const [speakingSection, setSpeakingSection] = useState<'front' | 'back' | null>(null);
  const speechSessionRef = useRef<SpeechSessionHandle | null>(null);
  const speechRunNonceRef = useRef<number>(0);
  const autoReadCardIdRef = useRef<string | null>(null);
  const ankiFileInputRef = useRef<HTMLInputElement>(null);
  const [ankiBusy, setAnkiBusy] = useState(false);
  const { isCompactLandscape } = useKeyboardViewport();

  const effectiveSpeechPrefs = useMemo(
    () => speechPreferences ?? loadSpeechPreferences(),
    [speechPreferences]
  );

  const stopCardSpeech = useCallback(() => {
    speechRunNonceRef.current += 1;
    if (speechSessionRef.current) {
      speechSessionRef.current.stop();
      speechSessionRef.current = null;
    } else {
      stopAllActiveVadeSpeech();
    }
    setSpeakingSection(null);
  }, []);

  useEffect(() => {
    return () => {
      speechRunNonceRef.current += 1;
      if (speechSessionRef.current) {
        speechSessionRef.current.stop();
        speechSessionRef.current = null;
      }
      stopAllActiveVadeSpeech();
    };
  }, []);

  useEffect(() => {
    if (typeof nowMs === 'number') return;
    const id = window.setInterval(() => setFallbackNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, [nowMs]);

  const effectiveNow = typeof nowMs === 'number' ? nowMs : fallbackNow;

  useBackHandler(
    () => {
      if (editingCardId) {
        setEditingCardId(null);
        setEditError('');
        return true;
      }
      if (showAddForm) {
        setShowAddForm(false);
        return true;
      }
      return false;
    },
    showAddForm || Boolean(editingCardId),
    { dismissOnEscape: true }
  );

  const {
    dueCards,
    nextUpcomingCard,
    nextUpcomingMinutes,
    activeCard,
    isEarlyReview,
    intervals,
  } = useMemo(() => {
    const queue = resolveReviewQueueState(cards, effectiveNow, earlyReviewCardId,prefs.difficult);
    return {
      ...queue,
      intervals: queue.activeCard
        ? previewFsrsIntervals(queue.activeCard, effectiveNow,prefs)
        : null,
    };
  }, [cards, effectiveNow, earlyReviewCardId,prefs]);

  const activeCardBookAbbreviations = useMemo(
    () => (activeCard ? books?.find((b) => b.id === activeCard.bookId)?.abbreviations : undefined),
    [books, activeCard]
  );

  useEffect(() => {
    speechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, activeCardBookAbbreviations);
  }, [effectiveSpeechPrefs, activeCardBookAbbreviations]);

  useEffect(() => {
    if (dueCards.length > 0 && earlyReviewCardId !== null) {
      setEarlyReviewCardId(null);
    }
  }, [dueCards.length, earlyReviewCardId]);

  useEffect(() => {
    setRevealed(false);
    setEditingCardId(null);
    setEditError('');
    stopCardSpeech();
  }, [activeCard?.id, stopCardSpeech]);

  useEffect(() => {
    if (subMode !== 'queue' || showAddForm || shortcutsDisabled || Boolean(editingCardId)) {
      stopCardSpeech();
    }
  }, [subMode, showAddForm, shortcutsDisabled, editingCardId, stopCardSpeech]);

  useEffect(() => {
    if (subMode !== 'queue') return;
    if(!prefs.prefetch)return;
    const ids = selectUpcomingCardImageBlobIds(dueCards, activeCard?.id, prefs.prefetch);
    if (ids.length > 0) {
      void preloadCardImageIds(ids);
    }
  }, [subMode, dueCards, activeCard?.id,prefs.prefetch]);
  useEffect(()=>{
    if(!prefs.reveal||revealed||subMode!=='queue'||!activeCard||editingCardId||showAddForm)return;
    const timer=setTimeout(()=>{if(!document.hidden&&!document.querySelector('[aria-modal="true"]'))setRevealed(true);},prefs.reveal*1000);
    return ()=>clearTimeout(timer);
  },[prefs.reveal,revealed,subMode,activeCard?.id,editingCardId,showAddForm]);

  useEffect(() => {
    setArchiveVisibleLimit(ARCHIVE_PAGE_STEP);
  }, [subMode, deferredSearchQuery, archiveScope, archiveBookId]);

  const [ttsPrompt, setTtsPrompt] = useState<SpeechUnavailableInfo | null>(null);

  const speakCardSection = useCallback(
    (section: 'front' | 'back') => {
      if (!activeCard) return;
      if (speakingSection === section) {
        stopCardSpeech();
        return;
      }
      stopCardSpeech();
      setTtsPrompt(null);
      const runNonce = ++speechRunNonceRef.current;
      const rawText = section === 'front' ? activeCard.front : activeCard.back;
      const shouldMaskCloze = section === 'front' && !revealed;
      setSpeakingSection(section);
      speechSessionRef.current = speakClinicalPassage({
        text: rawText,
        pageNumber: activeCard.pageNumber,
        prefs: effectiveSpeechPrefs,
        bookAbbreviations: activeCardBookAbbreviations,
        maskCloze: shouldMaskCloze,
        mediaContext: {
          title: activeCard.topicTitle || 'Spaced Recall',
          subtitle: activeCard.bookTitle || 'Clinical Flashcard',
        },
        onStatusChange: (snap) => {
          if (speechRunNonceRef.current !== runNonce) return;
          if (snap.status === 'idle') {
            speechSessionRef.current = null;
            setSpeakingSection(null);
          }
        },
        onSpeechUnavailable: (info) => {
          if (speechRunNonceRef.current !== runNonce) return;
          speechSessionRef.current = null;
          setSpeakingSection(null);
          setTtsPrompt(info);
          onNotify?.({
            tone: 'warning',
            message: info.message,
          });
        },
        onComplete: () => {
          if (speechRunNonceRef.current !== runNonce) return;
          speechSessionRef.current = null;
          setSpeakingSection(null);
        },
      });
    },
    [
      activeCard,
      activeCardBookAbbreviations,
      effectiveSpeechPrefs,
      onNotify,
      revealed,
      speakingSection,
      stopCardSpeech,
    ]
  );

  useEffect(() => {
    if (!activeCard) {
      autoReadCardIdRef.current = null;
      return;
    }
    if (
      !effectiveSpeechPrefs.autoReadReviewCards ||
      subMode !== 'queue' ||
      showAddForm ||
      shortcutsDisabled
    ) {
      return;
    }
    if (autoReadCardIdRef.current === activeCard.id) return;
    autoReadCardIdRef.current = activeCard.id;
    const runNonce = ++speechRunNonceRef.current;
    const rawText = activeCard.front;
    setSpeakingSection('front');
    speechSessionRef.current = speakClinicalPassage({
      text: rawText,
      pageNumber: activeCard.pageNumber,
      prefs: effectiveSpeechPrefs,
      bookAbbreviations: activeCardBookAbbreviations,
      maskCloze: true,
      mediaContext: {
        title: activeCard.topicTitle || 'Spaced Recall',
        subtitle: activeCard.bookTitle || 'Clinical Flashcard',
      },
      onStatusChange: (snap) => {
        if (speechRunNonceRef.current !== runNonce) return;
        if (snap.status === 'idle') {
          speechSessionRef.current = null;
          setSpeakingSection(null);
        }
      },
      onSpeechUnavailable: (info) => {
        if (speechRunNonceRef.current !== runNonce) return;
        speechSessionRef.current = null;
        setSpeakingSection(null);
        setTtsPrompt(info);
      },
      onComplete: () => {
        if (speechRunNonceRef.current !== runNonce) return;
        speechSessionRef.current = null;
        setSpeakingSection(null);
      },
    });
  }, [
    activeCard,
    activeCardBookAbbreviations,
    effectiveSpeechPrefs,
    shortcutsDisabled,
    showAddForm,
    subMode,
  ]);

  const archiveCounts = useMemo(
    () => computeReviewArchiveCounts(cards, effectiveNow),
    [cards, effectiveNow]
  );

  const archiveBookOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const c of cards) {
      if (c.bookId !== '__study_note__' && c.bookId !== 'manual' && !seen.has(c.bookId)) {
        seen.set(c.bookId, c.bookTitle);
      }
    }
    return Array.from(seen.entries()).map(([id, title]) => ({ id, title }));
  }, [cards]);

  const filteredArchive = useMemo(
    () =>
      filterReviewArchiveCards(cards, {
        query: deferredSearchQuery,
        scope: archiveScope,
        bookId: archiveBookId,
        nowMs: effectiveNow,
      }),
    [cards, deferredSearchQuery, archiveScope, archiveBookId, effectiveNow]
  );

  const visibleArchiveCards = useMemo(
    () => filteredArchive.slice(0, archiveVisibleLimit),
    [filteredArchive, archiveVisibleLimit]
  );

  const startEditingCard = (card: StudyCard) => {
    stopCardSpeech();
    setEditingCardId(card.id);
    setEditFront(card.front);
    setEditBack(card.back);
    setEditTopicTitle(card.topicTitle);
    setEditError('');
  };

  const cancelEditingCard = () => {
    setEditingCardId(null);
    setEditError('');
  };

  const handleSaveCardEdit = (e: React.FormEvent, cardId: string) => {
    e.preventDefault();
    if (!onUpdateCard) return;
    if (editFront.trim().length < 2 || editBack.trim().length < 2) {
      setEditError('Enter both a clinical prompt and answer (at least 2 characters each).');
      return;
    }
    onUpdateCard(cardId, {
      front: editFront.trim(),
      back: editBack.trim(),
      topicTitle: editTopicTitle.trim() || undefined,
    });
    setEditingCardId(null);
    setEditError('');
    onNotify?.({
      tone: 'success',
      message: 'Flashcard updated.',
    });
  };

  const handleGrade = (rating: ReviewRating) => {
    if (!activeCard) return;
    autoReadCardIdRef.current = null;
    stopCardSpeech();
    onGradeCard(activeCard.id, rating);
    setEarlyReviewCardId(null);
    setRevealed(false);
  };

  const handleUndo = () => {
    if (!canUndoGrade || !onUndoGrade) return;
    autoReadCardIdRef.current = null;
    stopCardSpeech();
    onUndoGrade();
    setEarlyReviewCardId(null);
    setRevealed(false);
  };

  // Desktop & Bluetooth keyboard ergonomics: Space/Enter reveal, 1-4 FSRS grading, S open source, Z/Ctrl+Z undo
  useEffect(() => {
    if (shortcutsDisabled || subMode !== 'queue' || showAddForm || Boolean(editingCardId)) return;
    const undoAvailable = Boolean(canUndoGrade && onUndoGrade);
    if (!activeCard && !undoAvailable) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const isUndoChord =
        (e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'z' || e.key === 'Z');
      const action = resolveReviewShortcutAction(e.key, {
        revealed,
        hasActiveCard: Boolean(activeCard),
        hasSourcePage: Boolean(activeCard && activeCard.bookId !== 'manual'),
        isTypingInInput: isEditableEventTarget(e.target),
        hasModifierKey: Boolean(e.metaKey || e.ctrlKey || e.altKey),
        canUndo: undoAvailable,
        isUndoChord,
      });
      if (!action) return;

      e.preventDefault();
      if (action.type === 'reveal') {
        setRevealed(true);
      } else if (action.type === 'grade' && activeCard) {
        stopCardSpeech();
        onGradeCard(activeCard.id, action.rating);
        setRevealed(false);
      } else if (action.type === 'open_source' && activeCard) {
        stopCardSpeech();
        onJumpToSource(activeCard.bookId, activeCard.pageNumber, activeCard.topicId);
      } else if (action.type === 'undo' && onUndoGrade) {
        stopCardSpeech();
        onUndoGrade();
        setRevealed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    shortcutsDisabled,
    subMode,
    showAddForm,
    editingCardId,
    activeCard,
    revealed,
    canUndoGrade,
    onUndoGrade,
    onGradeCard,
    onJumpToSource,
    stopCardSpeech,
  ]);

  const formatCardFieldMd = (label: string, text: string): string => {
    if (!text.includes('\n')) return `- **${label}:** ${text}`;
    const indented = text
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => (line.trim() ? `  ${line}` : ''))
      .join('\n');
    return `- **${label}:**\n\n${indented}`;
  };

  const handleExportMarkdown = () => {
    const md = cards
      .map(
        (c) =>
          `### ${c.topicTitle} (${c.bookTitle}, p. ${c.pageNumber})\n${formatCardFieldMd('Prompt', c.front)}\n${formatCardFieldMd('Answer', c.back)}\n`
      )
      .join('\n');
    const fileName = `vade_clinical_pearls_${new Date().toISOString().slice(0, 10)}.md`;
    void saveTextFileWithAndroidSafFallback(fileName, md, 'text/markdown');
    onNotify?.({
      tone: 'success',
      message: `Exported ${cards.length} flashcard${cards.length === 1 ? '' : 's'} to Markdown.`,
    });
  };

  const handleExportAnkiApkg = async () => {
    if (cards.length === 0 || ankiBusy) return;
    setAnkiBusy(true);
    try {
      const { exportCardsToApkg, triggerBinaryDownload } = await import('../lib/ankiApkg');
      const result = await exportCardsToApkg({
        deckName: 'Vade Clinical Recall',
        cards,
        resolveCardImageDataUrl: async (card) => {
          if (!card.imageBlobId) return null;
          const blob = await getCardImageBlob(card.imageBlobId);
          return blob ? blobToDataUrl(blob) : null;
        },
      });
      triggerBinaryDownload(result.bytes, result.fileName, 'application/octet-stream');
      onNotify?.({
        tone: 'success',
        message: `Exported ${result.exportedCount} card${result.exportedCount === 1 ? '' : 's'} (${result.mediaCount} media) to ${result.fileName}.`,
      });
    } catch (err) {
      onNotify?.({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Could not export Anki .apkg deck.',
      });
    } finally {
      setAnkiBusy(false);
    }
  };

  const handleImportAnkiApkgFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportCards) return;
    setAnkiBusy(true);
    try {
      const buf = await file.arrayBuffer();
      const { importCardsFromApkg } = await import('../lib/ankiApkg');
      const imported = await importCardsFromApkg(new Uint8Array(buf), {
        fallbackDeckName: file.name.replace(/\.apkg$/i, '') || 'Imported Anki Deck',
      });
      if (imported.cards.length === 0) {
        onNotify?.({
          tone: 'warning',
          message: 'No importable cards were found inside that .apkg file.',
        });
        return;
      }
      onImportCards(
        imported.cards.map((c) => ({
          bookId: c.bookId,
          bookTitle: c.bookTitle,
          topicId: c.topicId,
          topicTitle: c.topicTitle,
          pageNumber: c.pageNumber,
          front: c.front,
          back: c.back,
          ...(c.imageDataUrl ? { imageDataUrl: c.imageDataUrl } : undefined),
        }))
      );
      onNotify?.({
        tone: 'success',
        message: `Imported ${imported.cards.length} card${imported.cards.length === 1 ? '' : 's'} from "${imported.deckName}".`,
      });
    } catch (err) {
      onNotify?.({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Could not import Anki .apkg deck.',
      });
    } finally {
      setAnkiBusy(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualFront.trim().length < 4 || manualBack.trim().length < 4) {
      setFormError('Enter both a clinical prompt and answer (at least 4 characters each).');
      return;
    }
    onAddManualCard(manualFront.trim(), manualBack.trim());
    setManualFront('');
    setManualBack('');
    setFormError('');
    setShowAddForm(false);
    onNotify?.({
      tone: 'success',
      message: 'Flashcard saved to Spaced Recall.',
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12">
      {/* Header & mode switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white">
        <div className="min-w-0">
          <h1 className="font-display vade-fluid-heading font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
            Spaced Recall
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 font-mono-num">
            {dueCards.length} due · {cards.length} total
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div
            role="tablist"
            aria-label="Review view mode"
            onKeyDown={navigateChoices}
            className="vade-segmented-track inline-flex items-center gap-1 max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subMode === 'queue'}
              id="review-queue" aria-controls="review-panel" tabIndex={subMode === 'queue' ? 0 : -1}
              onClick={() => setSubMode('queue')}
              className={`relative min-h-[34px] px-3.5 py-1.5 vade-fluid-btn font-medium rounded-lg transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${
                subMode === 'queue'
                  ? 'bg-white dark:bg-[#1F2833] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold'
                  : 'text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Queue ({dueCards.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subMode === 'archive'}
              id="review-archive" aria-controls="review-panel" tabIndex={subMode === 'archive' ? 0 : -1}
              onClick={() => setSubMode('archive')}
              className={`relative min-h-[34px] px-3.5 py-1.5 vade-fluid-btn font-medium rounded-lg transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${
                subMode === 'archive'
                  ? 'bg-white dark:bg-[#1F2833] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold'
                  : 'text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              All ({cards.length})
            </button>
          </div>

          {subMode === 'queue' && canUndoGrade && onUndoGrade && (
            <button
              type="button"
              data-testid="review-undo-btn"
              onClick={handleUndo}
              title={
                lastGradedRating
                  ? `Undo last "${lastGradedRating}" rating (Z)`
                  : 'Undo last rating (Z)'
              }
              aria-label={
                lastGradedRating
                  ? `Undo last ${lastGradedRating} rating`
                  : 'Undo last rating'
              }
              className="vade-btn-secondary vade-fluid-btn"
            >
              <Undo2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Undo</span>
              <kbd className="hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[10px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white">
                Z
              </kbd>
            </button>
          )}

          <input
            ref={ankiFileInputRef}
            type="file"
            accept=".apkg"
            className="hidden"
            onChange={(e) => void handleImportAnkiApkgFile(e)}
          />

          {onImportCards && (
            <button
              type="button"
              disabled={ankiBusy}
              data-testid="review-import-apkg-btn"
              onClick={() => ankiFileInputRef.current?.click()}
              title="Import Anki .apkg deck"
              className="vade-btn-ghost vade-fluid-btn text-xs disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Import .apkg</span>
            </button>
          )}

          {cards.length > 0 && (
            <button
              type="button"
              disabled={ankiBusy}
              data-testid="review-export-apkg-btn"
              onClick={() => void handleExportAnkiApkg()}
              title="Export deck to Anki .apkg"
              className="vade-btn-ghost vade-fluid-btn text-xs disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Export .apkg</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="vade-btn-secondary vade-fluid-btn"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>New</span>
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleManualSubmit}
          className={`mt-4 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white ${
            isCompactLandscape ? 'p-3.5 space-y-3' : 'mt-5 p-5 space-y-4'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
              Add Clinical Pearl to Deck
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenSmartCloze && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    onOpenSmartCloze(manualFront.trim() || manualBack.trim() || undefined);
                  }}
                  className="vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]"
                >
                  Auto-Cloze Builder
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="vade-btn-ghost text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
          <div className={isCompactLandscape ? 'grid grid-cols-12 gap-3 items-start' : 'space-y-4'}>
            <div className={`${isCompactLandscape ? 'col-span-6' : ''} space-y-1.5 min-w-0`}>
              <label
                htmlFor="manual-card-front"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
              >
                Clinical Question / Cue
              </label>
              <UnifiedMarkdownEditor
                editorKey="manual-card-front"
                density="compact"
                defaultMode="edit"
                textareaId="manual-card-front"
                value={manualFront}
                onChange={(next) => {
                  setManualFront(next);
                  setFormError('');
                }}
                rows={isCompactLandscape ? 3 : manualFront.includes('\n') ? 4 : 2}
                renderVariant="compact"
                clozeMode="masked"
                noteTitle="Clinical Question / Cue"
                placeholder="Prompt (supports Markdown, {{c1::cloze}}, / commands & | tables |)..."
                ariaLabel="Clinical question or cue"
                testIdPrefix="manual-card-front-md"
              />
            </div>
            <div className={`${isCompactLandscape ? 'col-span-6' : ''} space-y-1.5 min-w-0`}>
              <label
                htmlFor="manual-card-back"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
              >
                Answer / Mechanism
              </label>
              <UnifiedMarkdownEditor
                editorKey="manual-card-back"
                density="compact"
                defaultMode="edit"
                textareaId="manual-card-back"
                value={manualBack}
                onChange={(next) => {
                  setManualBack(next);
                  setFormError('');
                }}
                rows={isCompactLandscape ? 3 : manualBack.includes('\n') ? 4 : 3}
                renderVariant="compact"
                clozeMode="plain"
                noteTitle="Answer / Mechanism"
                placeholder="Answer, Markdown list, / commands, or | comparison | table |..."
                ariaLabel="Answer or mechanism"
                testIdPrefix="manual-card-back-md"
              />
            </div>
          </div>
          {formError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white">
              {formError}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              className="vade-btn-primary text-sm"
            >
              Save Card
            </button>
          </div>
        </form>
      )}

      <div id="review-panel" role="tabpanel" aria-labelledby={`review-${subMode}`} tabIndex={0}>
      {subMode === 'queue' ? (
        <div className="mt-4 sm:mt-6">
          {activeCard ? (
            <div className="mx-auto max-w-2xl min-h-0 flex flex-col gap-4">
              <div className="rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 sm:p-8 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 min-w-0">
                  <span className="min-w-0 break-words">
                    {activeCard.bookTitle} · {activeCard.topicTitle}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onUpdateCard && (
                      <button
                        type="button"
                        data-testid="review-edit-active-card-btn"
                        onClick={() =>
                          editingCardId === activeCard.id
                            ? cancelEditingCard()
                            : startEditingCard(activeCard)
                        }
                        aria-label="Edit current flashcard"
                        className="vade-btn-ghost text-xs"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{editingCardId === activeCard.id ? 'Close' : 'Edit'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="review-listen-front-btn"
                      onClick={() => speakCardSection('front')}
                      aria-label={speakingSection === 'front' ? 'Stop reading prompt aloud' : 'Read clinical prompt aloud'}
                      className={`vade-btn-secondary text-xs ${
                        speakingSection === 'front'
                          ? 'border-[var(--vade-accent)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                          : ''
                      }`}
                    >
                      {speakingSection === 'front' ? (
                        <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{speakingSection === 'front' ? 'Stop' : 'Listen'}</span>
                    </button>
                    {activeCard.bookId !== 'manual' && (
                      <button
                        type="button"
                        data-testid="review-open-source-btn"
                        onClick={() => {
                          stopCardSpeech();
                          onJumpToSource(activeCard.bookId, activeCard.pageNumber, activeCard.topicId);
                        }}
                        className="vade-btn-ghost -mr-1.5 text-xs font-medium text-[var(--vade-accent-muted)]"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-mono-num">
                          {activeCard.bookId === '__study_note__'
                            ? 'Open Note'
                            : `Open p. ${activeCard.pageNumber}`}
                        </span>
                        <kbd className="hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[10px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white">
                          S
                        </kbd>
                      </button>
                    )}
                  </div>
                </div>

                {ttsPrompt && (
                  <div
                    role="alert"
                    data-testid="review-tts-setup-banner"
                    className="mt-4 rounded-xl border border-amber-300 dark:border-amber-700/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/80 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white">
                      {ttsPrompt.message}
                    </span>
                    <div className="flex items-center gap-2">
                      {ttsPrompt.platform === 'android' && (
                        <button
                          type="button"
                          onClick={() => {
                            void openAndroidTtsSettings();
                          }}
                          className="vade-btn-primary text-[11px]"
                        >
                          Open Android TTS Settings
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setTtsPrompt(null)}
                        className="vade-btn-ghost text-[11px]"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}

                {editingCardId === activeCard.id ? (
                  <form
                    onSubmit={(e) => handleSaveCardEdit(e, activeCard.id)}
                    data-testid="review-inline-edit-form"
                    className="mt-5 pt-4 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white space-y-4"
                  >
                    <div className="space-y-1.5">
                      <label
                        htmlFor="review-edit-topic"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                      >
                        Topic / Label
                      </label>
                      <input
                        id="review-edit-topic"
                        type="text"
                        value={editTopicTitle}
                        onChange={(e) => setEditTopicTitle(e.target.value)}
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)]"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <label
                        htmlFor="review-edit-front"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                      >
                        Clinical Question / Cue
                      </label>
                      <UnifiedMarkdownEditor
                        editorKey={`review-edit-front:${activeCard.id}`}
                        density="compact"
                        defaultMode="edit"
                        textareaId="review-edit-front"
                        value={editFront}
                        onChange={(next) => {
                          setEditFront(next);
                          setEditError('');
                        }}
                        rows={3}
                        renderVariant="compact"
                        clozeMode="masked"
                        noteTitle="Clinical Question / Cue"
                        ariaLabel="Clinical question or cue"
                        testIdPrefix="review-edit-front-md"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <label
                        htmlFor="review-edit-back"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                      >
                        Answer / Mechanism
                      </label>
                      <UnifiedMarkdownEditor
                        editorKey={`review-edit-back:${activeCard.id}`}
                        density="compact"
                        defaultMode="edit"
                        textareaId="review-edit-back"
                        value={editBack}
                        onChange={(next) => {
                          setEditBack(next);
                          setEditError('');
                        }}
                        rows={3}
                        renderVariant="compact"
                        clozeMode="plain"
                        noteTitle="Answer / Mechanism"
                        ariaLabel="Answer or mechanism"
                        testIdPrefix="review-edit-back-md"
                      />
                    </div>
                    {editError && (
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white">
                        {editError}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEditingCard}
                        className="vade-btn-ghost text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        data-testid="review-save-edit-btn"
                        className="vade-btn-primary text-xs"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                ) : (
                  <div
                    className={`relative transition-transform ${swipeOffset === 0 ? 'duration-150' : 'duration-0'}`}
                    style={swipeOffset !== 0 ? { transform: `translateX(${swipeOffset}px)` } : undefined}
                    onTouchStart={e=>{
                      if(!revealed||!prefs.swipeGrade||e.touches.length!==1||(e.target as Element).closest('a,button,input'))return;
                      swipeStart.current={x:e.touches[0].clientX,y:e.touches[0].clientY,card:activeCard.id};
                    }}
                    onTouchMove={e=>{
                      const start=swipeStart.current;
                      if(!start||start.card!==activeCard.id||!window.getSelection()?.isCollapsed)return;
                      const dx=e.touches[0].clientX-start.x,dy=e.touches[0].clientY-start.y;
                      if(Math.abs(dy)>56){swipeStart.current=null;setSwipeOffset(0);return;}
                      if(Math.abs(dx)>12)setSwipeOffset(Math.max(-120,Math.min(120,dx)));
                    }}
                    onTouchCancel={()=>{swipeStart.current=null;setSwipeOffset(0);}}
                    onTouchEnd={e=>{
                      const start=swipeStart.current;swipeStart.current=null;setSwipeOffset(0);
                      if(!start||start.card!==activeCard.id||!window.getSelection()?.isCollapsed)return;
                      const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;
                      const dirDx=document.documentElement.dir==='rtl'?-dx:dx;
                      if(Math.abs(dx)>90&&Math.abs(dy)<56)handleGrade(dirDx>0?'good':'again');
                    }}
                  >
                {Math.abs(swipeOffset) > 32 && (() => {
                  const dirDx = document.documentElement.dir === 'rtl' ? -swipeOffset : swipeOffset;
                  const ready = Math.abs(swipeOffset) > 90;
                  const isGood = dirDx > 0;
                  return (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-2 ${isGood ? 'end-2' : 'start-2'} z-10 px-2.5 py-1 rounded-md border text-xs font-semibold ${
                        ready
                          ? isGood
                            ? 'bg-emerald-600 text-white border-emerald-700 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                            : 'bg-rose-600 text-white border-rose-700 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                          : 'bg-[var(--vade-surface-card)] text-[var(--vade-ink-muted)] border-[var(--vade-border)]'
                      }`}
                    >
                      {isGood ? 'Good' : 'Again'}
                    </div>
                  );
                })()}
                {/* Front (supports both standard prompts and native {{c1::...}} Cloze Deletions) */}
                <div className="mt-5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400">
                      {isClozeCardText(activeCard.front) ? 'Cloze Recall' : 'Prompt'}
                      {activeCard.lapses >= 2 ? ` · ${activeCard.lapses} lapses` : ''}
                      {isEarlyReview && nextUpcomingMinutes !== null
                        ? ` · Early learning review (due in ${nextUpcomingMinutes}m)`
                        : ''}
                    </p>
                    {isEarlyReview && (
                      <button
                        type="button"
                        data-testid="review-exit-early-btn"
                        onClick={() => setEarlyReviewCardId(null)}
                        className="text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:underline"
                      >
                        Wait until due
                      </button>
                    )}
                  </div>
                  <div
                    dir="auto"
                    data-testid="review-card-front"
                    className="mt-2 text-[var(--vade-ink)] eink:text-black eink-dark:text-white min-w-0"
                  >
                    <MarkdownRichText
                      text={activeCard.front}
                      variant="prompt"
                      clozeMode={revealed ? 'revealed' : 'masked'}
                    />
                  </div>
                </div>

                {/* Optional Snipped Diagram / Table with Interactive Image Occlusion */}
                {(activeCard.imageBlobId || activeCard.imageDataUrl) && (
                  <CardDiagramView card={activeCard} revealedAll={revealed} />
                )}

                {/* Revealed Clinical Answer */}
                {revealed && (
                  <div
                    data-testid="review-answer-section"
                    className="vade-answer mt-5 min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--vade-accent-text)]">
                        Clinical Answer
                      </p>
                      <button
                        type="button"
                        data-testid="review-listen-back-btn"
                        onClick={() => speakCardSection('back')}
                        aria-label={speakingSection === 'back' ? 'Stop reading answer aloud' : 'Read clinical answer aloud'}
                        className={`vade-btn-secondary text-xs ${
                          speakingSection === 'back'
                            ? 'border-[var(--vade-accent)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                            : ''
                        }`}
                      >
                        {speakingSection === 'back' ? (
                          <Square className="w-3 h-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{speakingSection === 'back' ? 'Stop' : 'Read Answer'}</span>
                      </button>
                    </div>
                    <div dir="auto">
                      <MarkdownRichText
                        text={activeCard.back}
                        variant="default"
                        clozeMode="plain"
                        className="mt-2 text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white"
                      />
                    </div>
                  </div>
                )}
                  </div>
                )}
              </div>

              {/* Lower Thumb-Zone FSRS Action Dock */}
              <div data-testid="review-action-dock" className="pt-1 @container">
                {revealed ? (
                  <div className="grid grid-cols-2 @[19rem]:grid-cols-4 gap-1.5 sm:gap-2.5">
                    {RATING_BUTTONS.map((btn) => (
                      <button
                        key={btn.rating}
                        type="button"
                        data-testid={`rate-${btn.rating}-btn`}
                        onClick={() => handleGrade(btn.rating)}
                        className={`relative flex flex-col items-center justify-center min-h-[48px] px-1 py-2 rounded-lg border text-sm font-medium transition-colors ${btn.toneClass}`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span>{btn.label}</span>
                          <kbd className="hidden @[32rem]:inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded border border-current/25 text-xs font-mono-num">
                            {btn.shortcutKey}
                          </kbd>
                        </span>
                        <span className="font-mono-num text-xs mt-0.5">
                          {prefs.intervals&&intervals?.[btn.rating]}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="review-show-answer-btn"
                    onClick={() => setRevealed(true)}
                    className="w-full vade-btn-primary !min-h-[42px] !py-2.5"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>Show Answer</span>
                    <kbd className="hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-white/15 dark:bg-black/15 eink:bg-white/20 eink-dark:bg-black/20 text-[10px] font-mono-num">
                      Space
                    </kbd>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-lg rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center">
              <CheckCircle2
                className="w-10 h-10 mx-auto text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-display text-xl font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                {cards.length === 0 ? 'Your recall deck is empty' : 'All caught up for now'}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 eink:text-neutral-900 eink-dark:text-neutral-200">
                {cards.length === 0
                  ? 'Highlight passages or snip diagrams while reading to generate FSRS cards automatically, or create your first clinical pearl manually.'
                  : 'No cards are due for spaced recall right now. Highlight passages or snip clinical figures while reading to keep your deck growing naturally.'}
              </p>
              {cards.length === 0 && (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(true)}
                    className="vade-btn-primary text-xs"
                  >
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Create Flashcard</span>
                  </button>
                  {onOpenSmartCloze && (
                    <button
                      type="button"
                      onClick={() => onOpenSmartCloze()}
                      className="vade-btn-secondary text-xs font-semibold"
                    >
                      <span>Cloze Builder</span>
                    </button>
                  )}
                </div>
              )}
              {nextUpcomingMinutes !== null && nextUpcomingCard && (
                <div className="mt-4 flex flex-col items-center gap-2">
                  <p
                    data-testid="review-next-due-countdown"
                    className="text-xs font-mono-num font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
                  >
                    Learning card due in {nextUpcomingMinutes}{' '}
                    {nextUpcomingMinutes === 1 ? 'min' : 'mins'}
                  </p>
                  <button
                    type="button"
                    data-testid="review-early-btn"
                    onClick={() => {
                      setEarlyReviewCardId(nextUpcomingCard.id);
                      setRevealed(false);
                    }}
                    className="vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)]"
                  >
                    <span>
                      Again card due in {nextUpcomingMinutes}m · Review early
                    </span>
                  </button>
                </div>
              )}
              {canUndoGrade && onUndoGrade && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    data-testid="review-empty-undo-btn"
                    onClick={handleUndo}
                    className="vade-btn-secondary text-xs font-semibold"
                  >
                    <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Undo Last Rating</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pearls, textbooks, or topics..."
                  aria-label="Search study cards"
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] eink:focus:ring-black eink-dark:focus:ring-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {archiveBookOptions.length > 1 && (
                  <div className="min-w-[160px] max-w-[240px]">
                    <VadeSelect
                      aria-label="Filter cards by textbook"
                      value={archiveBookId}
                      className="!min-h-[38px] !py-1.5 text-xs"
                      options={[
                        { value: 'all', label: 'All Textbooks' },
                        ...archiveBookOptions.map((b) => ({ value: b.id, label: b.title })),
                      ]}
                      onChange={setArchiveBookId}
                    />
                  </div>
                )}

                {cards.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    className="vade-btn-secondary text-xs"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export Markdown</span>
                  </button>
                )}
              </div>
            </div>

            {cards.length > 0 && (
              <div
                role="radiogroup"
                onKeyDown={navigateChoices}
                aria-label="Filter archive flashcards"
                className="flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar py-0.5"
              >
                {(
                  [
                    { id: 'all', label: 'All', count: archiveCounts.all },
                    { id: 'due', label: 'Due Now', count: archiveCounts.due },
                    { id: 'notes', label: 'Notes & Manual', count: archiveCounts.notes },
                    { id: 'books', label: 'Textbooks', count: archiveCounts.books },
                  ] as const
                ).map((scope) => {
                  const active = archiveScope === scope.id;
                  return (
                    <button
                      key={scope.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      data-testid={`review-archive-scope-${scope.id}`}
                      onClick={() => {
                        setArchiveScope(scope.id);
                        if (scope.id === 'notes') setArchiveBookId('all');
                      }}
                      className={`relative min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
                        active
                          ? 'border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
                          : 'border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      <span>{scope.label}</span>{' '}
                      <span className="font-mono-num opacity-80">({scope.count})</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {filteredArchive.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
                {cards.length === 0 ? 'No flashcards created yet.' : 'No matching study pearls found.'}
              </p>
              {(searchQuery.trim().length > 0 || archiveScope !== 'all' || archiveBookId !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setArchiveScope('all');
                    setArchiveBookId('all');
                  }}
                  className="vade-btn-ghost text-xs font-semibold text-[var(--vade-accent-muted)]"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden">
                {visibleArchiveCards.map((card) => (
                  <div key={card.id} className="p-5 min-w-0">
                    {editingCardId === card.id ? (
                      <form
                        onSubmit={(e) => handleSaveCardEdit(e, card.id)}
                        data-testid={`review-archive-edit-form-${card.id}`}
                        className="space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1.5 min-w-0">
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white">
                              Clinical Question / Cue
                            </label>
                            <UnifiedMarkdownEditor
                              editorKey={`review-archive-edit-front:${card.id}`}
                              density="compact"
                              defaultMode="edit"
                              value={editFront}
                              onChange={(next) => {
                                setEditFront(next);
                                setEditError('');
                              }}
                              rows={3}
                              renderVariant="compact"
                              clozeMode="masked"
                              noteTitle="Clinical Question / Cue"
                              ariaLabel="Clinical question or cue"
                              testIdPrefix="review-archive-front-md"
                            />
                          </div>
                          <div className="space-y-1.5 min-w-0">
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white">
                              Answer / Mechanism
                            </label>
                            <UnifiedMarkdownEditor
                              editorKey={`review-archive-edit-back:${card.id}`}
                              density="compact"
                              defaultMode="edit"
                              value={editBack}
                              onChange={(next) => {
                                setEditBack(next);
                                setEditError('');
                              }}
                              rows={3}
                              renderVariant="compact"
                              clozeMode="plain"
                              noteTitle="Answer / Mechanism"
                              ariaLabel="Answer or mechanism"
                              testIdPrefix="review-archive-back-md"
                            />
                          </div>
                        </div>
                        {editError && (
                          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                            {editError}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <input
                            type="text"
                            value={editTopicTitle}
                            onChange={(e) => setEditTopicTitle(e.target.value)}
                            aria-label="Card topic title"
                            placeholder="Topic title"
                            className="min-h-[36px] flex-1 max-w-xs px-3 rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={cancelEditingCard}
                              className="vade-btn-ghost text-xs"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              data-testid={`review-archive-save-btn-${card.id}`}
                              className="vade-btn-primary text-xs"
                            >
                              Save Card
                            </button>
                          </div>
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 min-w-0">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                            <span className="break-words">{card.bookTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span className="break-words">{card.topicTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              {card.bookId === '__study_note__' ? 'Study Note' : `p. ${card.pageNumber}`}
                            </span>
                            {card.dueAt <= effectiveNow && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                                  Due
                                </span>
                              </>
                            )}
                          </div>
                          <div className="mt-1.5 font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white min-w-0">
                            <MarkdownRichText text={card.front} variant="compact" clozeMode="plain" />
                          </div>
                          <div className="mt-1.5 text-slate-600 dark:text-slate-300 eink:text-neutral-900 eink-dark:text-neutral-200 min-w-0">
                            <MarkdownRichText text={card.back} variant="compact" clozeMode="plain" />
                          </div>
                          {(card.imageBlobId || card.imageDataUrl) && (
                            <CardDiagramView card={card} compact />
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {card.bookId !== 'manual' && (
                            <button
                              type="button"
                              onClick={() => onJumpToSource(card.bookId, card.pageNumber, card.topicId)}
                              aria-label={
                                card.bookId === '__study_note__'
                                  ? `Open study note ${card.topicTitle}`
                                  : `Open page ${card.pageNumber} for ${card.topicTitle}`
                              }
                              className="vade-btn-ghost text-xs font-medium text-[var(--vade-accent-muted)]"
                            >
                              {card.bookId === '__study_note__' ? 'Open Note' : `Open p. ${card.pageNumber}`}
                            </button>
                          )}
                          {onUpdateCard && (
                            <button
                              type="button"
                              data-testid={`review-edit-card-btn-${card.id}`}
                              onClick={() => startEditingCard(card)}
                              aria-label={`Edit card "${card.front}"`}
                              className="vade-icon-btn text-slate-400 hover:text-[var(--vade-accent-text)]"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteCard(card.id)}
                            aria-label={`Delete card "${card.front}"`}
                            className="vade-icon-btn text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {filteredArchive.length > archiveVisibleLimit && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setArchiveVisibleLimit((lim) => lim + ARCHIVE_PAGE_STEP)}
                    className="vade-btn-secondary text-xs sm:text-sm font-mono-num"
                  >
                    Show more cards ({filteredArchive.length - archiveVisibleLimit} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};
