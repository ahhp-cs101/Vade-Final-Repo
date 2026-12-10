import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Folder,
  FolderOpen,
  FolderPlus,
  Hash,
  Layers,
  Maximize2,
  NotebookPen,
  Pause,
  Pin,
  PinOff,
  Play,
  Plus,
  Ruler,
  Search,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import type {
  DisplayTheme,
  HighlightColor,
  NoteTextbookCitation,
  PdfAnnotation,
  ReaderPaperMode,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  TextbookMeta,
} from '../types/vade';
import {
  buildFolderTree,
  collectStudyNoteTagStats,
  createVaultEntityId,
  exportStudyNoteToMarkdown,
  exportStudyNotesCollectionToMarkdown,
  filterStudyNotes,
  formatLocalDateIso,
  formatTextbookCitationMarkdown,
  getFolderBreadcrumbPath,
  mergeTagsWithInlineContent,
  NOTEBOOK_COLOR_ORDER,
  normalizeNoteTitleKey,
  resolveNoteLinkGraph,
  STUDY_NOTEBOOK_COLOR_META,
  toSafeMarkdownFileName,
  type FolderTreeNode,
} from '../lib/studyNotesVault';
import {
  getNotebookViewSession,
  updateNotebookViewSession,
} from '../lib/viewSessionState';
import { saveTextFileWithAndroidSafFallback } from '../lib/nativeSafBridge';
import { copyTextWithFallback } from '../lib/clipboard';
import type { EnqueueToastOptions } from '../lib/toastQueue';
import { loadBionicConfig, saveBionicConfig, type BionicReadingConfig } from '../lib/bionicReading';
import { loadReadingRulerConfig, saveReadingRulerConfig, type ReadingRulerConfig } from '../lib/readingRuler';
import {
  speakClinicalPassage,
  stopAllActiveVadeSpeech,
  subscribeGlobalSpeechState,
  type GlobalSpeechStateSnapshot,
  type SpeechSessionHandle,
} from '../lib/hybridSpeechEngine';
import { DEFAULT_SPEECH_PREFERENCES, type SpeechPreferences } from '../lib/speechPreferences';
import type { ReaderHandedness } from '../lib/ergonomicsPreferences';
import type { ObsidianImportPlan } from '../lib/obsidianImporter';
import { useBackHandler } from '../lib/backNavigation';
import { useScrollLock } from '../lib/scrollLock';
import { MarkdownFormatToolbar } from './MarkdownFormatToolbar';
import { MarkdownRichText } from './MarkdownRichText';
import { ReaderFocusRuler } from './reader/ReaderFocusRuler';
import { ObsidianImportModal } from './ObsidianImportModal';
import { HighlightPickerModal } from './HighlightPickerModal';
import type { SmartCardSeed } from './SmartClozeComposerModal';
import {
  StudyNoteConnectionsPanel,
  TextbookCitationPickerModal,
} from './StudyNoteCitationsAndBacklinks';

const NOTE_FOCUS_FONT_SIZE_KEY = 'vade_note_focus_font_size_v1';

function loadNoteFontSize(): number {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(NOTE_FOCUS_FONT_SIZE_KEY) : null;
    const parsed = raw ? Number(raw) : 16;
    return Number.isFinite(parsed) ? Math.max(14, Math.min(22, Math.round(parsed))) : 16;
  } catch {
    return 16;
  }
}

function toPaperMode(theme: DisplayTheme | undefined): ReaderPaperMode {
  if (theme === 'dark') return 'night';
  if (theme === 'eink') return 'eink';
  if (theme === 'eink-dark') return 'eink-dark';
  return 'paper';
}

interface StudyNotesWorkspaceProps {
  books: TextbookMeta[];
  annotations?: PdfAnnotation[];
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  notes: StudyNote[];
  displayTheme?: DisplayTheme;
  readerHandedness?: ReaderHandedness;
  speechPreferences?: SpeechPreferences;
  externalActiveNoteId?: string | null;
  onClearExternalActiveNoteId?: () => void;
  onSaveNotebook: (notebook: StudyNotebook) => void;
  onDeleteNotebook: (notebookId: string) => void;
  onSaveFolder: (folder: StudyNoteFolder) => void;
  onDeleteFolder: (folderId: string) => void;
  onSaveNoteImmediate: (note: StudyNote) => void;
  onScheduleNoteAutosave: (note: StudyNote) => void;
  onDeleteNote: (noteId: string) => void;
  onOpenOrCreateDailyNote: () => StudyNote;
  onImportVault?: (plan: ObsidianImportPlan) => Promise<void> | void;
  onCreateFlashcardFromNote?: (seed: SmartCardSeed) => void;
  onOpenLocation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onNotify?: (toast: EnqueueToastOptions) => void;
}

interface WikilinkTriggerState {
  startIdx: number;
  endIdx: number;
  query: string;
}

function detectWikilinkTrigger(text: string, cursorPos: number): WikilinkTriggerState | null {
  const before = text.slice(0, cursorPos);
  const openIdx = before.lastIndexOf('[[');
  if (openIdx < 0) return null;
  const segment = before.slice(openIdx + 2);
  if (segment.includes(']]') || segment.includes('\n')) return null;
  return {
    startIdx: openIdx,
    endIdx: cursorPos,
    query: segment,
  };
}

export const StudyNotesWorkspace: React.FC<StudyNotesWorkspaceProps> = ({
  books,
  annotations = [],
  notebooks,
  folders,
  notes,
  displayTheme = 'light',
  readerHandedness = 'right',
  speechPreferences = DEFAULT_SPEECH_PREFERENCES,
  externalActiveNoteId,
  onClearExternalActiveNoteId,
  onSaveNotebook,
  onDeleteNotebook,
  onSaveFolder,
  onDeleteFolder,
  onSaveNoteImmediate,
  onScheduleNoteAutosave,
  onDeleteNote,
  onOpenOrCreateDailyNote,
  onImportVault,
  onCreateFlashcardFromNote,
  onOpenLocation,
  onNotify,
}) => {
  const initialSession = getNotebookViewSession();
  const [activeNotebookId, setActiveNotebookId] = useState<string>(
    () => initialSession.activeNotebookId
  );
  const [activeFolderId, setActiveFolderId] = useState<string>(
    () => initialSession.activeFolderId
  );
  const [activeTag, setActiveTag] = useState<string | null>(() => initialSession.activeTag);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(
    () => externalActiveNoteId ?? initialSession.activeNoteId
  );
  const [searchQuery, setSearchQuery] = useState<string>(() => initialSession.noteSearchQuery);
  const deferredSearch = useDeferredValue(searchQuery);
  const [mobilePane, setMobilePane] = useState<'browse' | 'editor'>(() =>
    externalActiveNoteId ? 'editor' : initialSession.mobilePane
  );
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [expandedFolderIds, setExpandedFolderIds] = useState<Set<string>>(() => new Set());
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [showCitePicker, setShowCitePicker] = useState(false);
  const [showObsidianImport, setShowObsidianImport] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [focusReadOpen, setFocusReadOpen] = useState(false);
  const [focusHistoryIds, setFocusHistoryIds] = useState<string[]>([]);

  // Reader-grade Preview & Focus Read enhancements
  const [bionicConfig, setBionicConfig] = useState<BionicReadingConfig>(() => loadBionicConfig());
  const [rulerConfig, setRulerConfig] = useState<ReadingRulerConfig>(() => loadReadingRulerConfig());
  const [noteFontSize, setNoteFontSize] = useState<number>(() => loadNoteFontSize());

  // TTS state synced with global mini player
  const noteSpeechSessionRef = useRef<SpeechSessionHandle | null>(null);
  const speakingNoteIdRef = useRef<string | null>(null);
  const [globalSpeech, setGlobalSpeech] = useState<GlobalSpeechStateSnapshot | null>(null);

  // Inline creation states (clean forms, no window.prompt)
  const [showNewNotebookForm, setShowNewNotebookForm] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');
  const [newNotebookColor, setNewNotebookColor] = useState<HighlightColor>('amber');

  const [newFolderParentId, setNewFolderParentId] = useState<string | null>(null);
  const [showNewFolderForm, setShowNewFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Wikilink autocomplete popover inside Markdown textarea
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [wikilinkTrigger, setWikilinkTrigger] = useState<WikilinkTriggerState | null>(null);
  const [confirmDeleteNoteId, setConfirmDeleteNoteId] = useState<string | null>(null);

  useScrollLock(focusReadOpen);
  useBackHandler(
    () => {
      if (focusReadOpen) {
        setFocusReadOpen(false);
        return true;
      }
      return false;
    },
    focusReadOpen,
    { dismissOnEscape: true }
  );

  useEffect(() => {
    const unsub = subscribeGlobalSpeechState((snap) => {
      setGlobalSpeech(snap);
      if (!snap.active) {
        speakingNoteIdRef.current = null;
        noteSpeechSessionRef.current = null;
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (externalActiveNoteId) {
      setActiveNoteId(externalActiveNoteId);
      setMobilePane('editor');
      onClearExternalActiveNoteId?.();
    }
  }, [externalActiveNoteId, onClearExternalActiveNoteId]);

  useEffect(() => {
    updateNotebookViewSession({
      activeNotebookId,
      activeFolderId,
      activeTag,
      activeNoteId,
      noteSearchQuery: searchQuery,
      mobilePane,
    });
  }, [activeNotebookId, activeFolderId, activeTag, activeNoteId, searchQuery, mobilePane]);

  const booksById = useMemo(() => new Map(books.map((b) => [b.id, b])), [books]);
  const notebooksById = useMemo(() => new Map(notebooks.map((nb) => [nb.id, nb])), [notebooks]);

  const linkGraph = useMemo(() => resolveNoteLinkGraph(notes), [notes]);
  const tagStats = useMemo(() => collectStudyNoteTagStats(notes), [notes]);

  const folderTree = useMemo(
    () =>
      buildFolderTree({
        folders,
        notes,
        notebookScope: activeNotebookId,
      }),
    [folders, notes, activeNotebookId]
  );

  const filteredNotes = useMemo(
    () =>
      filterStudyNotes({
        notes,
        folders,
        notebooks,
        notebookScope: activeNotebookId,
        folderId: activeFolderId,
        tag: activeTag,
        query: deferredSearch,
      }),
    [notes, folders, notebooks, activeNotebookId, activeFolderId, activeTag, deferredSearch]
  );

  const activeNote = useMemo(() => {
    if (activeNoteId) {
      const exact = notes.find((n) => n.id === activeNoteId);
      if (exact) return exact;
    }
    return filteredNotes[0] ?? notes[0] ?? null;
  }, [notes, activeNoteId, filteredNotes]);

  useEffect(() => {
    if (!activeNote) {
      setConfirmDeleteNoteId(null);
    } else if (confirmDeleteNoteId && confirmDeleteNoteId !== activeNote.id) {
      setConfirmDeleteNoteId(null);
    }
  }, [activeNote, confirmDeleteNoteId]);

  const todayIso = formatLocalDateIso();
  const dailyNoteExistsToday = useMemo(
    () => notes.some((n) => n.dailyDateIso === todayIso),
    [notes, todayIso]
  );

  const noteCountsByNotebook = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      if (note.notebookId) {
        counts.set(note.notebookId, (counts.get(note.notebookId) ?? 0) + 1);
      }
    }
    return counts;
  }, [notes]);

  const unfiledNoteCount = useMemo(
    () => notes.filter((n) => !n.notebookId).length,
    [notes]
  );
  const dailyNoteCount = useMemo(
    () => notes.filter((n) => Boolean(n.isDailyNote || n.dailyDateIso)).length,
    [notes]
  );

  const wikilinkCandidates = useMemo(() => {
    if (!wikilinkTrigger) return [];
    const q = wikilinkTrigger.query.trim().toLowerCase();
    return notes
      .filter((n) => !activeNote || n.id !== activeNote.id)
      .filter((n) => !q || n.title.toLowerCase().includes(q))
      .slice(0, 6);
  }, [wikilinkTrigger, notes, activeNote]);

  const availableFoldersForActiveNote = useMemo(() => {
    if (!activeNote) return [];
    return folders
      .filter((f) =>
        activeNote.notebookId ? !f.notebookId || f.notebookId === activeNote.notebookId : true
      )
      .map((f) => ({
        id: f.id,
        pathLabel: getFolderBreadcrumbPath(f.id, folders).join(' / ') || f.name,
      }))
      .sort((a, b) => a.pathLabel.localeCompare(b.pathLabel));
  }, [activeNote, folders]);

  const activeNoteGraph = useMemo(() => {
    if (!activeNote) {
      return { outgoing: [], backlinks: [] };
    }
    return linkGraph.byNoteId.get(activeNote.id) ?? { outgoing: [], backlinks: [] };
  }, [activeNote, linkGraph]);

  const handleCreateNote = useCallback(
    (overrides?: { title?: string; content?: string }) => {
      const now = Date.now();
      const targetNotebookId =
        activeNotebookId !== 'all' &&
        activeNotebookId !== 'daily' &&
        activeNotebookId !== 'unfiled'
          ? activeNotebookId
          : undefined;
      const targetFolderId = activeFolderId !== 'all' ? activeFolderId : undefined;
      const initialContent = overrides?.content ?? '';
      const initialTags = mergeTagsWithInlineContent(
        activeTag ? [activeTag] : [],
        initialContent
      );
      const created: StudyNote = {
        id: createVaultEntityId('note'),
        title: overrides?.title?.trim() || 'Untitled Note',
        content: initialContent,
        ...(targetNotebookId ? { notebookId: targetNotebookId } : {}),
        ...(targetFolderId ? { folderId: targetFolderId } : {}),
        tags: initialTags,
        bookCitations: [],
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      onSaveNoteImmediate(created);
      setActiveNoteId(created.id);
      setPreviewMode(false);
      setMobilePane('editor');
      return created;
    },
    [activeNotebookId, activeFolderId, activeTag, onSaveNoteImmediate]
  );

  const handleOpenDaily = () => {
    const note = onOpenOrCreateDailyNote();
    setActiveNoteId(note.id);
    setPreviewMode(false);
    setMobilePane('editor');
    onNotify?.({
      tone: 'info',
      message: `Opened Daily Study Log (${note.dailyDateIso ?? todayIso}).`,
    });
  };

  const handleOpenOrCreateWikilinkTarget = useCallback(
    (targetTitle: string) => {
      const key = normalizeNoteTitleKey(targetTitle);
      const existing = linkGraph.byNormalizedTitle.get(key);
      if (existing) {
        setActiveNoteId(existing.id);
        setMobilePane('editor');
        return;
      }
      const created = handleCreateNote({
        title: targetTitle.trim(),
        content: '',
      });
      onNotify?.({
        tone: 'success',
        message: `Created linked note "${created.title}".`,
      });
    },
    [linkGraph.byNormalizedTitle, handleCreateNote, onNotify]
  );

  const handleCreateNotebookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newNotebookName.trim();
    if (!trimmed) return;
    const now = Date.now();
    const nb: StudyNotebook = {
      id: createVaultEntityId('nb'),
      name: trimmed,
      color: newNotebookColor,
      createdAt: now,
      updatedAt: now,
    };
    onSaveNotebook(nb);
    setActiveNotebookId(nb.id);
    setActiveFolderId('all');
    setNewNotebookName('');
    setShowNewNotebookForm(false);
    onNotify?.({ tone: 'success', message: `Created notebook "${nb.name}".` });
  };

  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const now = Date.now();
    const scopedNotebookId =
      newFolderParentId
        ? folders.find((f) => f.id === newFolderParentId)?.notebookId
        : activeNotebookId !== 'all' &&
            activeNotebookId !== 'daily' &&
            activeNotebookId !== 'unfiled'
          ? activeNotebookId
          : undefined;
    const folder: StudyNoteFolder = {
      id: createVaultEntityId('fld'),
      name: trimmed,
      ...(scopedNotebookId ? { notebookId: scopedNotebookId } : {}),
      ...(newFolderParentId ? { parentId: newFolderParentId } : {}),
      createdAt: now,
      updatedAt: now,
    };
    onSaveFolder(folder);
    if (newFolderParentId) {
      setExpandedFolderIds((prev) => new Set(prev).add(newFolderParentId));
    }
    setActiveFolderId(folder.id);
    setNewFolderName('');
    setNewFolderParentId(null);
    setShowNewFolderForm(false);
    onNotify?.({ tone: 'success', message: `Created folder "${folder.name}".` });
  };

  const handleUpdateActiveNote = (patch: Partial<StudyNote>, immediate = false) => {
    if (!activeNote) return;
    const nextContent = patch.content !== undefined ? patch.content : activeNote.content;
    const baseTags = patch.tags !== undefined ? patch.tags : activeNote.tags;
    const nextNote: StudyNote = {
      ...activeNote,
      ...patch,
      tags: mergeTagsWithInlineContent(baseTags, nextContent),
      updatedAt: Date.now(),
    };
    if (immediate) {
      onSaveNoteImmediate(nextNote);
    } else {
      onScheduleNoteAutosave(nextNote);
    }
  };

  const handleTextareaChange = (nextVal: string, cursorPos: number | null) => {
    handleUpdateActiveNote({ content: nextVal }, false);
    if (cursorPos !== null) {
      setWikilinkTrigger(detectWikilinkTrigger(nextVal, cursorPos));
    } else {
      setWikilinkTrigger(null);
    }
  };

  const handleInsertWikilinkSelection = (targetTitle: string) => {
    if (!activeNote) return;
    const trigger = wikilinkTrigger;
    const content = activeNote.content;
    const replacement = `[[${targetTitle}]]`;
    let nextContent: string;
    let nextCursor: number;

    if (trigger) {
      nextContent =
        content.slice(0, trigger.startIdx) + replacement + content.slice(trigger.endIdx);
      nextCursor = trigger.startIdx + replacement.length;
    } else {
      const el = textareaRef.current;
      const start = el ? (el.selectionStart ?? content.length) : content.length;
      const end = el ? (el.selectionEnd ?? content.length) : content.length;
      nextContent = content.slice(0, start) + replacement + content.slice(end);
      nextCursor = start + replacement.length;
    }

    handleUpdateActiveNote({ content: nextContent }, true);
    setWikilinkTrigger(null);
    window.setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(nextCursor, nextCursor);
      }
    }, 15);
  };

  const handleInsertWikilinkFromToolbar = () => {
    if (!activeNote) return;
    if (previewMode) setPreviewMode(false);
    const el = textareaRef.current;
    const start = el ? (el.selectionStart ?? activeNote.content.length) : activeNote.content.length;
    const end = el ? (el.selectionEnd ?? activeNote.content.length) : activeNote.content.length;
    const selected = activeNote.content.slice(start, end).trim();
    const insertion = selected ? `[[${selected}]]` : '[[';
    const nextContent =
      activeNote.content.slice(0, start) + insertion + activeNote.content.slice(end);
    const cursorPos = start + insertion.length;
    handleUpdateActiveNote({ content: nextContent }, false);
    if (!selected) {
      setWikilinkTrigger({ startIdx: start, endIdx: cursorPos, query: '' });
    }
    window.setTimeout(() => {
      const target = textareaRef.current;
      if (target) {
        target.focus();
        target.setSelectionRange(cursorPos, cursorPos);
      }
    }, 15);
  };

  const handleAddCitation = (citation: NoteTextbookCitation, alsoInsertIntoBody: boolean) => {
    if (!activeNote) return;
    const nextCitations = [...activeNote.bookCitations, citation];
    let nextContent = activeNote.content;
    if (alsoInsertIntoBody) {
      const quoteLine = formatTextbookCitationMarkdown(citation);
      nextContent = nextContent.trimEnd()
        ? `${nextContent.trimEnd()}\n\n${quoteLine}\n`
        : `${quoteLine}\n`;
    }
    handleUpdateActiveNote(
      {
        bookCitations: nextCitations,
        ...(alsoInsertIntoBody ? { content: nextContent } : {}),
      },
      true
    );
    onNotify?.({
      tone: 'success',
      message: `Cited ${citation.bookTitle} (p. ${citation.pageNumber}).`,
    });
  };

  const handleInsertPickedHighlight = useCallback(
    (params: { markdown: string; citation: Omit<NoteTextbookCitation, 'id'> }) => {
      if (!activeNote) return;
      const el = textareaRef.current;
      const content = activeNote.content;
      const start = el ? (el.selectionStart ?? content.length) : content.length;
      const end = el ? (el.selectionEnd ?? content.length) : content.length;
      const before = content.slice(0, start).trimEnd();
      const after = content.slice(end).trimStart();
      const nextContent = [before, params.markdown, after].filter(Boolean).join('\n\n');

      const alreadyCited = activeNote.bookCitations.some(
        (c) =>
          c.bookId === params.citation.bookId &&
          c.pageNumber === params.citation.pageNumber &&
          (c.topicId ?? '') === (params.citation.topicId ?? '')
      );
      const nextCitations = alreadyCited
        ? activeNote.bookCitations
        : [
            ...activeNote.bookCitations,
            { id: createVaultEntityId('cite'), ...params.citation },
          ];

      handleUpdateActiveNote(
        {
          content: nextContent,
          bookCitations: nextCitations,
        },
        true
      );
      onNotify?.({
        tone: 'success',
        message: `Inserted highlight from ${params.citation.bookTitle} (p. ${params.citation.pageNumber}).`,
      });
    },
    [activeNote, onNotify]
  );

  const handleToggleBionicNotes = useCallback(() => {
    setBionicConfig((prev) => {
      const next = { ...prev, enabled: !prev.enabled };
      saveBionicConfig(next);
      return next;
    });
  }, []);

  const handleUpdateRulerConfig = useCallback(
    (updater: (prev: ReadingRulerConfig) => ReadingRulerConfig) => {
      setRulerConfig((prev) => {
        const next = updater(prev);
        saveReadingRulerConfig(next);
        return next;
      });
    },
    []
  );

  const handleAdjustNoteFontSize = useCallback((delta: number) => {
    setNoteFontSize((prev) => {
      const next = Math.max(14, Math.min(22, prev + delta));
      try {
        localStorage.setItem(NOTE_FOCUS_FONT_SIZE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleToggleReadNoteAloud = useCallback(() => {
    if (!activeNote) return;
    const isSpeakingThisNote =
      Boolean(globalSpeech?.active) && speakingNoteIdRef.current === activeNote.id;

    if (isSpeakingThisNote && globalSpeech) {
      globalSpeech.togglePause();
      return;
    }

    const spokenBody = [activeNote.title, activeNote.content]
      .filter((s) => Boolean(s?.trim()))
      .join('.\n\n');
    if (!spokenBody.trim()) {
      onNotify?.({ tone: 'info', message: 'Add some text to this note before listening.' });
      return;
    }

    stopAllActiveVadeSpeech();
    speakingNoteIdRef.current = activeNote.id;
    noteSpeechSessionRef.current = speakClinicalPassage({
      text: spokenBody,
      prefs: speechPreferences,
      mediaContext: {
        title: activeNote.title || 'Study Note',
        subtitle: 'Personal Study Notes',
      },
      onSpeechUnavailable: (info) => {
        speakingNoteIdRef.current = null;
        onNotify?.({ tone: 'warning', message: info.message });
      },
      onComplete: () => {
        speakingNoteIdRef.current = null;
        noteSpeechSessionRef.current = null;
      },
    });
  }, [activeNote, globalSpeech, speechPreferences, onNotify]);

  const handleStopNoteSpeech = useCallback(() => {
    stopAllActiveVadeSpeech();
    speakingNoteIdRef.current = null;
    noteSpeechSessionRef.current = null;
  }, []);

  const handleCreateFlashcardFromActiveNote = useCallback(() => {
    if (!activeNote || !onCreateFlashcardFromNote) return;
    const el = textareaRef.current;
    const selStart = el?.selectionStart ?? 0;
    const selEnd = el?.selectionEnd ?? 0;
    const selectedRange =
      !previewMode && selEnd > selStart
        ? activeNote.content.slice(selStart, selEnd).trim()
        : '';
    const sourceText = (selectedRange || activeNote.content).trim();
    if (!sourceText) {
      onNotify?.({ tone: 'info', message: 'Write or select text in your note first.' });
      return;
    }

    const primaryCite = activeNote.bookCitations[0];
    onCreateFlashcardFromNote({
      sourceText,
      noteContext: activeNote.title || undefined,
      bookId: primaryCite ? primaryCite.bookId : '__study_note__',
      bookTitle: primaryCite ? primaryCite.bookTitle : 'Study Notes',
      topicId: primaryCite ? primaryCite.topicId ?? activeNote.id : activeNote.id,
      topicTitle: primaryCite
        ? primaryCite.topicTitle ?? (activeNote.title || 'Study Note')
        : activeNote.title || 'Untitled Note',
      pageNumber: primaryCite ? primaryCite.pageNumber : 1,
    });
  }, [activeNote, previewMode, onCreateFlashcardFromNote, onNotify]);

  const handleFocusOpenWikilink = useCallback(
    (targetTitle: string) => {
      if (activeNote) {
        setFocusHistoryIds((prev) => [...prev.slice(-14), activeNote.id]);
      }
      handleOpenOrCreateWikilinkTarget(targetTitle);
    },
    [activeNote, handleOpenOrCreateWikilinkTarget]
  );

  const handleExportActiveNoteMarkdown = async () => {
    if (!activeNote) return;
    const markdown = exportStudyNoteToMarkdown(activeNote, { notebooks, folders });
    const fileName = toSafeMarkdownFileName(activeNote.title, 'study-note');
    await saveTextFileWithAndroidSafFallback(fileName, markdown, 'text/markdown');
    onNotify?.({ tone: 'success', message: `Exported "${fileName}".` });
  };

  const handleCopyActiveNoteMarkdown = async () => {
    if (!activeNote) return;
    const markdown = exportStudyNoteToMarkdown(activeNote, { notebooks, folders });
    const copied = await copyTextWithFallback(markdown);
    if (copied) {
      setCopiedNoteId(activeNote.id);
      onNotify?.({ tone: 'success', message: 'Copied study note Markdown to clipboard.' });
      window.setTimeout(() => setCopiedNoteId(null), 1800);
    } else {
      void handleExportActiveNoteMarkdown();
    }
  };

  const handleExportVaultCollection = async () => {
    const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
    if (targetNotes.length === 0) return;
    const scopeLabel =
      activeNotebookId === 'daily'
        ? 'Daily Study Logs'
        : activeNotebookId === 'unfiled'
          ? 'Unfiled'
          : activeNotebookId !== 'all'
            ? notebooksById.get(activeNotebookId)?.name
            : activeTag
              ? `#${activeTag}`
              : 'All Study Notes';
    const markdown = exportStudyNotesCollectionToMarkdown(targetNotes, {
      notebooks,
      folders,
      scopeLabel,
    });
    const dateStamp = new Date().toISOString().slice(0, 10);
    const fileName = `vade-study-notes-${dateStamp}.md`;
    await saveTextFileWithAndroidSafFallback(fileName, markdown, 'text/markdown');
    onNotify?.({
      tone: 'success',
      message: `Exported ${targetNotes.length} study note${targetNotes.length === 1 ? '' : 's'} to Markdown.`,
    });
  };

  const renderFolderTreeNodes = (nodes: FolderTreeNode[]): React.ReactNode =>
    nodes.map((node) => {
      const hasChildren = node.children.length > 0;
      const expanded = expandedFolderIds.has(node.folder.id);
      const isSelected = activeFolderId === node.folder.id;
      return (
        <div key={node.folder.id}>
          <div
            style={{ paddingLeft: `${Math.min(node.depth, 4) * 14 + 4}px` }}
            className={`group flex items-center gap-1 rounded-xl pr-1 transition-colors ${
              isSelected
                ? 'bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                : 'text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                if (!hasChildren) return;
                setExpandedFolderIds((prev) => {
                  const next = new Set(prev);
                  if (next.has(node.folder.id)) next.delete(node.folder.id);
                  else next.add(node.folder.id);
                  return next;
                });
              }}
              aria-label={hasChildren ? `Toggle ${node.folder.name}` : undefined}
              className={`min-h-[38px] min-w-[28px] flex items-center justify-center rounded-lg shrink-0 ${
                hasChildren ? 'opacity-80 hover:opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              {expanded ? (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveFolderId(isSelected ? 'all' : node.folder.id);
                if (hasChildren && !expanded) {
                  setExpandedFolderIds((prev) => new Set(prev).add(node.folder.id));
                }
              }}
              className="flex-1 min-w-0 min-h-[38px] flex items-center gap-2 text-left text-xs font-medium"
            >
              {isSelected ? (
                <FolderOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Folder className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
              )}
              <span className="truncate flex-1">{node.folder.name}</span>
              <span
                className={`font-mono-num text-[11px] shrink-0 ${
                  isSelected ? 'opacity-90' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {node.recursiveNoteCount}
              </span>
            </button>

            <button
              type="button"
              title={`New subfolder inside ${node.folder.name}`}
              aria-label={`New subfolder inside ${node.folder.name}`}
              onClick={() => {
                setNewFolderParentId(node.folder.id);
                setShowNewFolderForm(true);
              }}
              className="min-h-[36px] min-w-[28px] flex items-center justify-center rounded-lg opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <Plus className="w-3 h-3" aria-hidden="true" />
            </button>

            <button
              type="button"
              title={`Delete folder ${node.folder.name}`}
              aria-label={`Delete folder ${node.folder.name}`}
              onClick={() => {
                onDeleteFolder(node.folder.id);
                if (activeFolderId === node.folder.id) setActiveFolderId('all');
              }}
              className="min-h-[36px] min-w-[28px] flex items-center justify-center rounded-lg opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>

          {hasChildren && expanded && renderFolderTreeNodes(node.children)}
        </div>
      );
    });

  return (
    <div data-testid="study-notes-workspace" className="mt-5">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="daily-study-log-btn"
            onClick={handleOpenDaily}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.07] dark:bg-[#4DA897]/15 eink:bg-white eink-dark:bg-black text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/12 transition-colors"
          >
            <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {dailyNoteExistsToday ? `Today's Log (${todayIso})` : `Daily Note (${todayIso})`}
            </span>
          </button>

          <button
            type="button"
            data-testid="new-study-note-btn"
            onClick={() => handleCreateNote()}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>New Note</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onImportVault && (
            <button
              type="button"
              onClick={() => setShowObsidianImport(true)}
              data-testid="open-obsidian-import-btn"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Import Vault</span>
            </button>
          )}
          <button
            type="button"
            disabled={notes.length === 0}
            onClick={() => void handleExportVaultCollection()}
            data-testid="export-study-vault-md-btn"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] disabled:opacity-45"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export Notes .md</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid: Vault Navigator + Note Editor Canvas */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start">
        {/* LEFT RAIL: Search, Notebooks, Nested Folders, Tags, & Note List */}
        <aside
          data-testid="study-notes-rail"
          className={`${
            mobilePane === 'editor' ? 'hidden lg:block' : 'block'
          } rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden`}
        >
          {/* Search Input */}
          <div className="p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter notes, #tags, citations..."
                aria-label="Filter study notes"
                data-testid="study-notes-search-input"
                className="w-full min-h-[44px] pl-9 pr-8 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear note filter"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Notebooks Section */}
          <div className="p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Notebooks
              </span>
              <button
                type="button"
                data-testid="add-notebook-toggle-btn"
                onClick={() => setShowNewNotebookForm((v) => !v)}
                aria-label="Create color-coded study notebook"
                className="inline-flex items-center gap-1 min-h-[34px] px-2 rounded-lg text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            {showNewNotebookForm && (
              <form
                onSubmit={handleCreateNotebookSubmit}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white space-y-2"
              >
                <input
                  type="text"
                  value={newNotebookName}
                  onChange={(e) => setNewNotebookName(e.target.value)}
                  placeholder="Notebook name (e.g. ICU Pearls)"
                  aria-label="New notebook name"
                  data-testid="new-notebook-name-input"
                  className="w-full min-h-[40px] px-2.5 rounded-lg bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
                <div className="flex flex-wrap gap-1" role="group" aria-label="Notebook color">
                  {NOTEBOOK_COLOR_ORDER.map((col) => {
                    const meta = STUDY_NOTEBOOK_COLOR_META[col];
                    const selected = newNotebookColor === col;
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setNewNotebookColor(col)}
                        className={`inline-flex items-center gap-1 min-h-[32px] px-2 rounded-lg text-[11px] border ${
                          selected
                            ? 'border-[#1E4D45] bg-[#1E4D45]/10 dark:border-[#4DA897] dark:bg-[#4DA897]/20 eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
                            : 'border-slate-200 dark:border-[#26303B] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: meta.swatchHex }}
                          aria-hidden="true"
                        />
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowNewNotebookForm(false)}
                    className="min-h-[36px] px-2.5 rounded-lg text-[11px] text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="create-notebook-submit-btn"
                    className="min-h-[36px] px-3 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-[11px] font-semibold"
                  >
                    Create
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-0.5">
              {(
                [
                  { id: 'all', label: 'All Study Notes', count: notes.length },
                  { id: 'daily', label: 'Daily Study Logs', count: dailyNoteCount },
                  { id: 'unfiled', label: 'Unfiled', count: unfiledNoteCount },
                ] as const
              ).map((scope) => {
                const active = activeNotebookId === scope.id;
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => {
                      setActiveNotebookId(scope.id);
                      setActiveFolderId('all');
                    }}
                    className={`w-full min-h-[38px] px-2.5 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${
                      active
                        ? 'bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black font-semibold'
                        : 'text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <span className="truncate">{scope.label}</span>
                    <span className="font-mono-num text-[11px] opacity-80 shrink-0">
                      {scope.count}
                    </span>
                  </button>
                );
              })}

              {notebooks.map((nb) => {
                const active = activeNotebookId === nb.id;
                const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
                const count = noteCountsByNotebook.get(nb.id) ?? 0;
                return (
                  <div
                    key={nb.id}
                    className={`group flex items-center gap-1 rounded-xl pr-1 transition-colors ${
                      active
                        ? 'bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                        : 'text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNotebookId(nb.id);
                        setActiveFolderId('all');
                      }}
                      className="flex-1 min-w-0 min-h-[38px] px-2.5 flex items-center gap-2 text-left text-xs font-medium"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: meta.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="truncate flex-1">{nb.name}</span>
                      <span className="font-mono-num text-[11px] opacity-80 shrink-0">
                        {count}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete notebook ${nb.name}`}
                      onClick={() => {
                        onDeleteNotebook(nb.id);
                        if (activeNotebookId === nb.id) setActiveNotebookId('all');
                      }}
                      className="min-h-[34px] min-w-[30px] flex items-center justify-center rounded-lg opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Nested Folders Section */}
          <div className="p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Folders
              </span>
              <div className="flex items-center gap-1">
                {activeFolderId !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setActiveFolderId('all')}
                    className="min-h-[34px] px-2 rounded-lg text-[11px] text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                  >
                    All
                  </button>
                )}
                <button
                  type="button"
                  data-testid="add-folder-toggle-btn"
                  onClick={() => {
                    setNewFolderParentId(null);
                    setShowNewFolderForm((v) => !v);
                  }}
                  aria-label="Create folder"
                  className="inline-flex items-center gap-1 min-h-[34px] px-2 rounded-lg text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                >
                  <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Folder</span>
                </button>
              </div>
            </div>

            {showNewFolderForm && (
              <form
                onSubmit={handleCreateFolderSubmit}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white space-y-2"
              >
                {newFolderParentId && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Inside:{' '}
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {folders.find((f) => f.id === newFolderParentId)?.name}
                    </span>
                  </p>
                )}
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name (e.g. Airway)"
                  aria-label="New folder name"
                  data-testid="new-folder-name-input"
                  className="w-full min-h-[40px] px-2.5 rounded-lg bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewFolderForm(false);
                      setNewFolderParentId(null);
                    }}
                    className="min-h-[36px] px-2.5 rounded-lg text-[11px] text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="create-folder-submit-btn"
                    className="min-h-[36px] px-3 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-[11px] font-semibold"
                  >
                    Create
                  </button>
                </div>
              </form>
            )}

            {folderTree.length === 0 ? (
              <p className="px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400">
                No folders yet.
              </p>
            ) : (
              <div className="space-y-0.5">{renderFolderTreeNodes(folderTree)}</div>
            )}
          </div>

          {/* Inline Tags Section */}
          {tagStats.length > 0 && (
            <div className="p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  Tags
                </span>
                {activeTag && (
                  <button
                    type="button"
                    onClick={() => setActiveTag(null)}
                    className="text-[11px] text-[#1E4D45] dark:text-[#7CD0BF] hover:underline"
                  >
                    Clear #{activeTag}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1">
                {tagStats.slice(0, 18).map((item) => {
                  const selected = activeTag === item.tag;
                  return (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => setActiveTag(selected ? null : item.tag)}
                      className={`inline-flex items-center gap-0.5 min-h-[32px] text-xs font-mono-num transition-colors ${
                        selected
                          ? 'font-semibold underline underline-offset-2 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white'
                          : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-[#1E4D45] dark:hover:text-[#7CD0BF]'
                      }`}
                    >
                      <Hash className="w-3 h-3 opacity-70" aria-hidden="true" />
                      <span>{item.tag}</span>
                      <span className="text-[10px] opacity-65">({item.count})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notes List */}
          <div className="divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 max-h-[380px] lg:max-h-[440px] overflow-y-auto overscroll-contain">
            {filteredNotes.length === 0 ? (
              <div className="p-5 text-center space-y-2">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                  {notes.length === 0 ? 'Start your personal study vault' : 'No matching notes'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {notes.length === 0
                    ? 'Capture clinical findings, link thoughts with [[Wikilinks]], or open today’s Daily Study Log.'
                    : 'Try clearing a folder, notebook, or #tag filter.'}
                </p>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                const nb = note.notebookId ? notebooksById.get(note.notebookId) : undefined;
                const meta = nb ? STUDY_NOTEBOOK_COLOR_META[nb.color] : null;
                const cleanPreview = note.content
                  .replace(/^#+\s*/gm, '')
                  .replace(/\s+/g, ' ')
                  .trim()
                  .slice(0, 90);
                return (
                  <button
                    key={note.id}
                    type="button"
                    data-testid={`study-note-list-item-${note.id}`}
                    onClick={() => {
                      setActiveNoteId(note.id);
                      setMobilePane('editor');
                    }}
                    className={`w-full px-3.5 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-neutral-100 eink-dark:bg-neutral-900'
                        : 'hover:bg-slate-50 dark:hover:bg-[#1A2129]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        {meta && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0 border border-black/20"
                            style={{ backgroundColor: meta.swatchHex }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                          {note.title || 'Untitled Note'}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-num text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                        {note.pinned && <Pin className="w-3 h-3" aria-label="Pinned" />}
                        {new Date(note.updatedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    {cleanPreview && (
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1">
                        {cleanPreview}
                      </p>
                    )}
                    <div className="mt-1 flex items-center gap-2 text-[10px] font-mono-num text-slate-400 dark:text-slate-500 truncate">
                      {nb && <span>{nb.name}</span>}
                      {note.tags.length > 0 && (
                        <span>
                          {nb ? '· ' : ''}
                          {note.tags
                            .slice(0, 3)
                            .map((t) => `#${t}`)
                            .join(' ')}
                        </span>
                      )}
                      {note.bookCitations.length > 0 && (
                        <span>
                          · {note.bookCitations.length}{' '}
                          {note.bookCitations.length === 1 ? 'citation' : 'citations'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT CANVAS: Active Study Note Editor & Preview */}
        <section
          aria-label="Study note editor"
          className={`${
            mobilePane === 'browse' ? 'hidden lg:block' : 'block'
          } rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-6 min-w-0`}
        >
          {!activeNote ? (
            <div className="py-12 text-center space-y-3 max-w-md mx-auto">
              <NotebookPen
                className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white">
                Your Obsidian-Style Study Workspace
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed">
                Write standalone clinical notes outside any textbook, connect ideas with{' '}
                <code className="font-mono-num">[[wikilinks]]</code>, tag topics with{' '}
                <code className="font-mono-num">#tags</code>, and cite textbook pages directly.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenDaily}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/45 text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"
                >
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                  <span>Open Today&apos;s Log</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateNote()}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Create First Note</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Mobile Back Header + Note Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
                <button
                  type="button"
                  onClick={() => setMobilePane('browse')}
                  className="lg:hidden inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>All Notes</span>
                </button>

                {/* Notebook & Folder Placement Selectors */}
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <select
                    aria-label="Assign study notebook"
                    value={activeNote.notebookId ?? ''}
                    onChange={(e) => {
                      const nextNbId = e.target.value || undefined;
                      const curFolder = activeNote.folderId
                        ? folders.find((f) => f.id === activeNote.folderId)
                        : undefined;
                      const keepFolder =
                        curFolder && (!curFolder.notebookId || curFolder.notebookId === nextNbId);
                      handleUpdateActiveNote(
                        {
                          notebookId: nextNbId,
                          folderId: keepFolder ? activeNote.folderId : undefined,
                        },
                        true
                      );
                    }}
                    className="min-h-[40px] max-w-[170px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate"
                  >
                    <option value="">Unfiled</option>
                    {notebooks.map((nb) => (
                      <option key={nb.id} value={nb.id}>
                        {nb.name} ({STUDY_NOTEBOOK_COLOR_META[nb.color].label})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Assign folder"
                    value={activeNote.folderId ?? ''}
                    onChange={(e) =>
                      handleUpdateActiveNote({ folderId: e.target.value || undefined }, true)
                    }
                    className="min-h-[40px] max-w-[170px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate"
                  >
                    <option value="">No Folder</option>
                    {availableFoldersForActiveNote.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.pathLabel}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Note Utility Actions */}
                <div className="flex flex-wrap items-center gap-1 ml-auto">
                  {/* Read Aloud (TTS) */}
                  {(() => {
                    const isSpeakingThisNote =
                      Boolean(globalSpeech?.active) && speakingNoteIdRef.current === activeNote.id;
                    const isPlaying = isSpeakingThisNote && globalSpeech?.status === 'playing';
                    return (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleToggleReadNoteAloud}
                          data-testid="study-note-tts-btn"
                          title={isPlaying ? 'Pause reading note aloud' : 'Read note aloud'}
                          className={`inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border text-xs font-medium transition-colors ${
                            isSpeakingThisNote
                              ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                              : 'border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1D252F]'
                          }`}
                        >
                          {isPlaying ? (
                            <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : isSpeakingThisNote ? (
                            <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{isPlaying ? 'Pause' : isSpeakingThisNote ? 'Resume' : 'Listen'}</span>
                        </button>
                        {isSpeakingThisNote && (
                          <button
                            type="button"
                            onClick={handleStopNoteSpeech}
                            aria-label="Stop note read aloud"
                            className="min-h-[40px] min-w-[36px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#26303B] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                          >
                            <Square className="w-3.5 h-3.5 fill-current" />
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* Distraction-Free Focus Read */}
                  <button
                    type="button"
                    onClick={() => {
                      setFocusHistoryIds([]);
                      setFocusReadOpen(true);
                    }}
                    data-testid="study-note-focus-read-btn"
                    title="Open distraction-free Focus Reading mode"
                    className="inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1D252F]"
                  >
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Focus</span>
                  </button>

                  {/* Create Flashcard / Smart Cloze */}
                  {onCreateFlashcardFromNote && (
                    <button
                      type="button"
                      onClick={handleCreateFlashcardFromActiveNote}
                      data-testid="study-note-create-card-btn"
                      title="Create flashcard or smart cloze from this note"
                      className="inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1D252F]"
                    >
                      <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>+ Card</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                    title={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                    onClick={() =>
                      handleUpdateActiveNote({ pinned: !activeNote.pinned }, true)
                    }
                    className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
                      activeNote.pinned
                        ? 'text-[#1E4D45] dark:text-[#7CD0BF] bg-[#1E4D45]/10 dark:bg-[#4DA897]/15'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1D252F]'
                    }`}
                  >
                    {activeNote.pinned ? (
                      <PinOff className="w-4 h-4" />
                    ) : (
                      <Pin className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    aria-label="Copy note Markdown"
                    title="Copy note as Obsidian Markdown"
                    onClick={() => void handleCopyActiveNoteMarkdown()}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                  >
                    {copiedNoteId === activeNote.id ? (
                      <Check className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    aria-label="Export note as Markdown file"
                    title="Download note .md"
                    onClick={() => void handleExportActiveNoteMarkdown()}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  {confirmDeleteNoteId === activeNote.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        data-testid="confirm-delete-study-note-btn"
                        onClick={() => {
                          const toDelete = activeNote.id;
                          setConfirmDeleteNoteId(null);
                          onDeleteNote(toDelete);
                          setActiveNoteId(null);
                          setMobilePane('browse');
                          onNotify?.({ tone: 'info', message: 'Deleted study note.' });
                        }}
                        className="min-h-[40px] px-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteNoteId(null)}
                        className="min-h-[40px] px-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label="Delete study note"
                      data-testid="delete-study-note-btn"
                      onClick={() => setConfirmDeleteNoteId(activeNote.id)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Editable Title + Zero-Pill Typographic Meta Line */}
              <div>
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => handleUpdateActiveNote({ title: e.target.value }, false)}
                  placeholder="Note title..."
                  aria-label="Study note title"
                  data-testid="study-note-title-input"
                  className="w-full bg-transparent font-display text-xl sm:text-2xl font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-hidden"
                />
                <p className="mt-1 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>
                    Updated {new Date(activeNote.updatedAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span>
                    · {activeNote.content.trim() ? activeNote.content.trim().split(/\s+/).length : 0} words
                  </span>
                  {activeNote.tags.length > 0 && (
                    <span>
                      · {activeNote.tags.map((t) => `#${t}`).join(' ')}
                    </span>
                  )}
                </p>
              </div>

              {/* Markdown Formatting & Link Toolbar */}
              <MarkdownFormatToolbar
                textareaRef={textareaRef}
                value={activeNote.content}
                onChange={(nextVal) => handleUpdateActiveNote({ content: nextVal }, false)}
                preview={previewMode}
                onTogglePreview={() => setPreviewMode((p) => !p)}
                onInsertWikilink={handleInsertWikilinkFromToolbar}
                onInsertBookCitation={() => setShowCitePicker(true)}
                onInsertHighlight={() => setShowHighlightPicker(true)}
                testIdPrefix="study-note-md"
              />

              {/* Markdown Editor or Live Interactive Preview (with Bionic + Focus Ruler) */}
              {previewMode ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleBionicNotes}
                      aria-pressed={bionicConfig.enabled}
                      data-testid="study-note-bionic-toggle"
                      className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border text-[11px] font-medium transition-colors ${
                        bionicConfig.enabled
                          ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                          : 'border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]'
                      }`}
                    >
                      <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Bionic Reading</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateRulerConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
                      }
                      aria-pressed={rulerConfig.enabled}
                      data-testid="study-note-ruler-toggle"
                      className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border text-[11px] font-medium transition-colors ${
                        rulerConfig.enabled
                          ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                          : 'border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]'
                      }`}
                    >
                      <Ruler className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Reading Ruler</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFocusHistoryIds([]);
                        setFocusReadOpen(true);
                      }}
                      className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"
                    >
                      <Maximize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Focus Read</span>
                    </button>
                  </div>

                  <div
                    data-testid="study-note-preview"
                    className="relative min-h-[260px] rounded-xl border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217]/50 eink:bg-white eink-dark:bg-black p-4 sm:p-5 max-w-[75ch] overflow-hidden"
                  >
                    {activeNote.content.trim() ? (
                      <MarkdownRichText
                        text={activeNote.content}
                        variant="default"
                        bionicConfig={bionicConfig}
                        wikilinkExists={(target) =>
                          linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target))
                        }
                        onWikilinkClick={(target) => handleOpenOrCreateWikilinkTarget(target)}
                        onTagClick={(tag) => {
                          setActiveTag(tag);
                          setMobilePane('browse');
                        }}
                        onBookCitationClick={(bookId, pageNumber, topicId) =>
                          onOpenLocation(bookId, pageNumber, topicId)
                        }
                      />
                    ) : (
                      <p className="text-xs italic text-slate-500 dark:text-slate-400">
                        Nothing written yet. Tap Edit to start writing Markdown, [[wikilinks]], or #tags.
                      </p>
                    )}

                    {rulerConfig.enabled && (
                      <ReaderFocusRuler
                        config={rulerConfig}
                        paperMode={toPaperMode(displayTheme)}
                        readerHandedness={readerHandedness}
                        reflowMode={true}
                        zoom={1}
                        reflowMetrics={{ fontSize: 15, lineHeight: 1.65 }}
                        topInset={8}
                        bottomInset={8}
                        onChangeConfig={handleUpdateRulerConfig}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    value={activeNote.content}
                    onChange={(e) =>
                      handleTextareaChange(e.target.value, e.target.selectionStart)
                    }
                    onKeyUp={(e) =>
                      setWikilinkTrigger(
                        detectWikilinkTrigger(
                          e.currentTarget.value,
                          e.currentTarget.selectionStart ?? e.currentTarget.value.length
                        )
                      )
                    }
                    onBlur={() => {
                      onSaveNoteImmediate(activeNote);
                      window.setTimeout(() => setWikilinkTrigger(null), 160);
                    }}
                    placeholder="Write study pearls, differentials, or procedures in Markdown. Type [[ to link another note or #tag to organize..."
                    aria-label="Study note Markdown content"
                    data-testid="study-note-body-textarea"
                    rows={12}
                    className="w-full min-h-[260px] rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 sm:p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 dark:focus:ring-[#4DA897]/40 resize-y"
                  />

                  {/* Live [[Wikilink]] Autocomplete Popover */}
                  {wikilinkTrigger && (
                    <div
                      data-testid="wikilink-autocomplete-menu"
                      className="mt-1.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-slate-100 dark:divide-[#1E252D] overflow-hidden"
                    >
                      {wikilinkCandidates.map((candidate) => (
                        <button
                          key={candidate.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleInsertWikilinkSelection(candidate.title);
                          }}
                          className="w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"
                        >
                          <span className="font-medium truncate">{candidate.title}</span>
                          <span className="text-[11px] font-mono-num text-slate-400 shrink-0">
                            Link note
                          </span>
                        </button>
                      ))}
                      {wikilinkTrigger.query.trim().length > 0 &&
                        !linkGraph.byNormalizedTitle.has(
                          normalizeNoteTitleKey(wikilinkTrigger.query)
                        ) && (
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleInsertWikilinkSelection(wikilinkTrigger.query.trim());
                            }}
                            className="w-full px-3.5 py-2.5 min-h-[42px] flex items-center gap-2 text-left text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"
                          >
                            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              Link &amp; create [[{wikilinkTrigger.query.trim()}]]
                            </span>
                          </button>
                        )}
                      {wikilinkCandidates.length === 0 &&
                        wikilinkTrigger.query.trim().length === 0 && (
                          <p className="px-3.5 py-2 text-[11px] text-slate-500 dark:text-slate-400">
                            Type a note title to link or create a new note...
                          </p>
                        )}
                    </div>
                  )}
                </div>
              )}

              {/* Textbook Citations & Backlinks Panels */}
              <StudyNoteConnectionsPanel
                note={activeNote}
                outgoingLinks={activeNoteGraph.outgoing}
                backlinks={activeNoteGraph.backlinks}
                booksById={booksById}
                onOpenBookCitation={onOpenLocation}
                onRemoveCitation={(citationId) =>
                  handleUpdateActiveNote(
                    {
                      bookCitations: activeNote.bookCitations.filter(
                        (c) => c.id !== citationId
                      ),
                    },
                    true
                  )
                }
                onOpenCitePicker={() => setShowCitePicker(true)}
                onSelectOrCreateNoteByTitle={handleOpenOrCreateWikilinkTarget}
                onOpenNoteById={(noteId) => {
                  setActiveNoteId(noteId);
                  setMobilePane('editor');
                }}
              />
            </div>
          )}
        </section>
      </div>

      {/* Textbook Citation Picker Modal */}
      <TextbookCitationPickerModal
        open={showCitePicker}
        books={books}
        onClose={() => setShowCitePicker(false)}
        onAddCitation={handleAddCitation}
      />

      {/* Pull Highlight Picker Modal */}
      <HighlightPickerModal
        open={showHighlightPicker}
        annotations={annotations}
        books={books}
        onClose={() => setShowHighlightPicker(false)}
        onInsertHighlight={handleInsertPickedHighlight}
      />

      {/* Obsidian Vault Import Modal */}
      {onImportVault && (
        <ObsidianImportModal
          open={showObsidianImport}
          existingNotebooks={notebooks}
          existingFolders={folders}
          existingNotes={notes}
          onClose={() => setShowObsidianImport(false)}
          onConfirmImport={async (plan) => {
            await onImportVault(plan);
            const count = plan.notesToCreate.length + plan.notesToUpdate.length;
            onNotify?.({
              tone: 'success',
              message: `Imported ${count} note${count === 1 ? '' : 's'} from Obsidian vault.`,
            });
            if (plan.notesToCreate[0]) {
              setActiveNoteId(plan.notesToCreate[0].id);
              setMobilePane('editor');
            }
          }}
        />
      )}

      {/* Distraction-Free Focus Reading Overlay */}
      {focusReadOpen && activeNote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Focus reading: ${activeNote.title || 'Study Note'}`}
          data-testid="study-note-focus-read-modal"
          className="fixed inset-0 z-50 flex flex-col bg-[#FAF9F6] dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white overscroll-none"
        >
          {/* Focus Read Top Bar */}
          <header className="px-4 sm:px-6 py-3 border-b border-slate-200/85 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-white/90 dark:bg-[#11161C]/95 eink:bg-white eink-dark:bg-black pt-safe">
            <div className="flex items-center gap-2 min-w-0">
              {focusHistoryIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const prevId = focusHistoryIds[focusHistoryIds.length - 1];
                    setFocusHistoryIds((h) => h.slice(0, -1));
                    if (prevId) setActiveNoteId(prevId);
                  }}
                  className="inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back</span>
                </button>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-base sm:text-lg font-semibold truncate">
                  {activeNote.title || 'Untitled Note'}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Font size steppers */}
              <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleAdjustNoteFontSize(-1)}
                  aria-label="Decrease note font size"
                  disabled={noteFontSize <= 14}
                  className="min-h-[38px] px-2.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40"
                >
                  A-
                </button>
                <span className="px-2 font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                  {noteFontSize}px
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustNoteFontSize(1)}
                  aria-label="Increase note font size"
                  disabled={noteFontSize >= 22}
                  className="min-h-[38px] px-2.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40"
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleBionicNotes}
                aria-pressed={bionicConfig.enabled}
                className={`inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-xl border text-xs font-medium transition-colors ${
                  bionicConfig.enabled
                    ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Bionic</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleUpdateRulerConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
                }
                aria-pressed={rulerConfig.enabled}
                className={`inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-xl border text-xs font-medium transition-colors ${
                  rulerConfig.enabled
                    ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white'
                }`}
              >
                <Ruler className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Ruler</span>
              </button>

              <button
                type="button"
                onClick={handleToggleReadNoteAloud}
                className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#1A2129]"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {globalSpeech?.active && speakingNoteIdRef.current === activeNote.id
                    ? globalSpeech.status === 'playing'
                      ? 'Pause'
                      : 'Resume'
                    : 'Listen'}
                </span>
              </button>

              {onCreateFlashcardFromNote && (
                <button
                  type="button"
                  onClick={handleCreateFlashcardFromActiveNote}
                  className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium text-[#1E4D45] dark:text-[#7CD0BF]"
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>+ Card</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setFocusReadOpen(false)}
                aria-label="Exit focus reading"
                data-testid="close-focus-read-btn"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white hover:bg-slate-100 dark:hover:bg-[#1A2129]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Focus Read Editorial Viewport + Optional Reading Ruler */}
          <div className="relative flex-1 overflow-y-auto overscroll-contain">
            <article
              style={{ fontSize: `${noteFontSize}px`, lineHeight: 1.7 }}
              className="mx-auto max-w-[68ch] px-5 sm:px-8 py-8 pb-24 space-y-5"
            >
              <header className="space-y-1.5 pb-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                  {activeNote.title || 'Untitled Note'}
                </h1>
                {activeNote.tags.length > 0 && (
                  <p className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    {activeNote.tags.map((t) => `#${t}`).join(' · ')}
                  </p>
                )}
              </header>

              {activeNote.content.trim() ? (
                <MarkdownRichText
                  text={activeNote.content}
                  variant="default"
                  bionicConfig={bionicConfig}
                  wikilinkExists={(target) =>
                    linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target))
                  }
                  onWikilinkClick={(target) => handleFocusOpenWikilink(target)}
                  onTagClick={(tag) => {
                    setActiveTag(tag);
                    setFocusReadOpen(false);
                    setMobilePane('browse');
                  }}
                  onBookCitationClick={(bookId, pageNumber, topicId) => {
                    setFocusReadOpen(false);
                    onOpenLocation(bookId, pageNumber, topicId);
                  }}
                />
              ) : (
                <p className="text-sm italic text-slate-500 dark:text-slate-400">
                  Nothing written in this note yet.
                </p>
              )}

              {activeNote.bookCitations.length > 0 && (
                <footer className="pt-6 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Linked Textbook Pages
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeNote.bookCitations.map((cite) => (
                      <button
                        key={cite.id}
                        type="button"
                        onClick={() => {
                          setFocusReadOpen(false);
                          onOpenLocation(cite.bookId, cite.pageNumber, cite.topicId);
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#14191F] text-xs font-medium hover:border-[#1E4D45]"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#1E4D45] dark:text-[#7CD0BF]" />
                        <span>{cite.bookTitle}</span>
                        <span className="font-mono-num text-slate-500">p. {cite.pageNumber}</span>
                      </button>
                    ))}
                  </div>
                </footer>
              )}
            </article>

            {rulerConfig.enabled && (
              <ReaderFocusRuler
                config={rulerConfig}
                paperMode={toPaperMode(displayTheme)}
                readerHandedness={readerHandedness}
                reflowMode={true}
                zoom={1}
                reflowMetrics={{ fontSize: noteFontSize, lineHeight: 1.7 }}
                topInset={16}
                bottomInset={16}
                onChangeConfig={handleUpdateRulerConfig}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
