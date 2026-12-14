import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Archive,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Columns2,
  Eye,
  Folder,
  FolderOpen,
  FolderPlus,
  Hash,
  Layers,
  LayoutTemplate,
  ListTree,
  Maximize2,
  MoreHorizontal,
  NotebookPen,
  Palette,
  Pause,
  Pencil,
  Pin,
  Play,
  Plus,
  Ruler,
  Search,
  SlidersHorizontal,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
  Download,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import type {
  DisplayTheme,
  HighlightColor,
  NoteAppearanceSettings,
  NoteTextbookCitation,
  PdfAnnotation,
  ReaderPaperMode,
  StudyNote,
  StudyNoteFolder,
  StudyNoteMediaMeta,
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
import {
  saveBinaryFileWithAndroidSafFallback,
  saveTextFileWithAndroidSafFallback,
} from '../lib/nativeSafBridge';
import { copyTextWithFallback } from '../lib/clipboard';
import type { EnqueueToastOptions } from '../lib/toastQueue';
import {
  computePacerChunkDwellMs,
  findFirstReadableWordIndex,
  findLastReadableChunkStartIndex,
  findNextReadableWordIndex,
  findNextSentenceStartWordIndex,
  loadBionicConfig,
  loadWordPacerConfig,
  resolveReadableWordRange,
  saveBionicConfig,
  saveWordPacerConfig,
  type BionicReadingConfig,
  type PacerWordTokenLike,
  type WordPacerConfig,
} from '../lib/bionicReading';
import { createPacerCursorStore } from '../lib/pacerCursorStore';
import {
  loadReadingRulerConfig,
  saveReadingRulerConfig,
  type ReadingRulerConfig,
} from '../lib/readingRuler';
import {
  buildPageSpeechChunks,
  type SpeechSentenceChunk,
} from '../lib/clinicalSpeechNormalizer';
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
  clampSpeechRate,
  DEFAULT_SPEECH_PREFERENCES,
  saveSpeechPreferences,
  type SpeechPreferences,
  type WordGlowDockMode,
} from '../lib/speechPreferences';
import type { ReaderHandedness } from '../lib/ergonomicsPreferences';
import {
  buildObsidianVaultZipBytes,
  type ObsidianImportPlan,
} from '../lib/obsidianImporter';
import {
  classifyNoteMediaFile,
  collectReferencedNoteMediaIds,
  extractTargetPathAndPage,
  formatNoteMediaMarkdown,
  MAX_NOTE_MEDIA_FILE_BYTES,
  NOTE_MEDIA_FILE_ACCEPT,
  parseVadeMediaUrl,
} from '../lib/noteMedia';
import { getNoteMediaBlobsByIds } from '../lib/vadeStorage';
import { useBackHandler } from '../lib/backNavigation';
import { useScrollLock } from '../lib/scrollLock';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../lib/keyboardViewport';
import {
  countStudyNoteWords,
  stripObsidianMarkdownForPreview,
  toggleMarkdownChecklistLine,
} from '../lib/markdownEngine';
import {
  applyMarkdownEditAction,
  canRedoEditHistory,
  canUndoEditHistory,
  createEditHistory,
  detectActiveMarkdownFormats,
  pushEditHistory,
  redoEditHistory,
  undoEditHistory,
  type EditHistoryStack,
  type MarkdownEditKind,
} from '../lib/markdownEditActions';
import {
  applyTableDraftToText,
  detectMarkdownTableAtCursor,
  type DetectedMarkdownTable,
  type TableDraft,
} from '../lib/markdownTableBuilder';
import {
  loadWorkspaceNoteAppearance,
  resolveEffectiveNoteAppearance,
  saveWorkspaceNoteAppearance,
} from '../lib/noteAppearance';
import {
  detectEditorAutocompleteTrigger,
  extractMarkdownOutline,
  findNoteTextMatches,
  popNoteNavigationHistory,
  pushNoteNavigationHistory,
  type EditorAutocompleteTrigger,
  type NoteOutlineHeading,
} from '../lib/studyNoteWorkflow';
import {
  CLINICAL_NOTE_TEMPLATES,
  applySlashCommandInsertion,
  applyTemplateToNoteContent,
  detectSlashCommandTrigger,
  filterSlashCommands,
  type CalloutPreset,
  type ClinicalNoteTemplate,
  type SlashCommandItem,
  type SlashCommandTrigger,
} from '../lib/studyNoteTemplates';
import { MarkdownRichText } from './MarkdownRichText';
import { StudyNoteDockedToolbar } from './StudyNoteDockedToolbar';
import { StudyNoteOverflowSheet } from './StudyNoteOverflowSheet';
import { StudyVaultDrawerSheet } from './StudyVaultDrawerSheet';
import { ReaderFocusRuler } from './reader/ReaderFocusRuler';
import { ReaderWordPacerDock } from './reader/ReaderWordPacerDock';
import { ObsidianImportModal } from './ObsidianImportModal';
import { HighlightPickerModal } from './HighlightPickerModal';
import type { SmartCardSeed } from './SmartClozeComposerModal';
import {
  StudyNoteConnectionsPanel,
  TextbookCitationPickerModal,
} from './StudyNoteCitationsAndBacklinks';
import { TableBuilderPopover } from './noteEditor/TableBuilderPopover';
import { CalloutPickerPopover } from './noteEditor/CalloutPickerPopover';
import { NoteAppearancePopover } from './noteEditor/NoteAppearancePopover';
import { NoteStyledCanvas } from './noteEditor/NoteStyledCanvas';

const NOTE_FOCUS_FONT_SIZE_KEY = 'vade_note_focus_font_size_v1';

function loadNoteFontSize(): number {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(NOTE_FOCUS_FONT_SIZE_KEY)
        : null;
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

function useIsDesktopSplit(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isDesktop;
}

interface StudyNotesWorkspaceProps {
  books: TextbookMeta[];
  annotations?: PdfAnnotation[];
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  notes: StudyNote[];
  noteMediaMeta?: StudyNoteMediaMeta[];
  displayTheme?: DisplayTheme;
  readerHandedness?: ReaderHandedness;
  speechPreferences?: SpeechPreferences;
  onUpdateSpeechPreferences?: (prefs: SpeechPreferences) => void;
  onNoteSpeechDockActiveChange?: (active: boolean) => void;
  externalActiveNoteId?: string | null;
  onClearExternalActiveNoteId?: () => void;
  onMobileFullScreenChange?: (active: boolean) => void;
  onSaveNotebook: (notebook: StudyNotebook) => void;
  onDeleteNotebook: (notebookId: string) => void;
  onSaveFolder: (folder: StudyNoteFolder) => void;
  onDeleteFolder: (folderId: string) => void;
  onSaveNoteImmediate: (note: StudyNote) => void;
  onScheduleNoteAutosave: (note: StudyNote) => void;
  onDeleteNote: (noteId: string) => void;
  onSaveNoteMediaAsset?: (
    blob: Blob,
    options?: {
      id?: string;
      fileName?: string;
      vaultPath?: string;
      mimeType?: string;
    }
  ) => Promise<StudyNoteMediaMeta>;
  onImportMediaPdfToLibrary?: (media: StudyNoteMediaMeta) => Promise<void> | void;
  onOpenOrCreateDailyNote: () => StudyNote;
  onImportVault?: (plan: ObsidianImportPlan) => Promise<void> | void;
  onCreateFlashcardFromNote?: (seed: SmartCardSeed) => void;
  onOpenLocation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onNotify?: (toast: EnqueueToastOptions) => void;
}

const VISIBLE_NOTES_PAGE_SIZE = 60;

function findTextRangeInContainer(
  container: HTMLElement,
  query: string,
  occurrenceIndex: number
): { range: Range; element: HTMLElement | null } | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let remaining = Math.max(0, occurrenceIndex);
  let node: Node | null = walker.nextNode();
  while (node) {
    const raw = node.textContent ?? '';
    const lower = raw.toLowerCase();
    let from = 0;
    while (from <= lower.length - needle.length) {
      const idx = lower.indexOf(needle, from);
      if (idx === -1) break;
      if (remaining === 0) {
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + needle.length);
        return { range, element: node.parentElement };
      }
      remaining -= 1;
      from = idx + Math.max(1, needle.length);
    }
    node = walker.nextNode();
  }
  return null;
}

export const StudyNotesWorkspace: React.FC<StudyNotesWorkspaceProps> = ({
  books,
  annotations = [],
  notebooks,
  folders,
  notes,
  noteMediaMeta = [],
  displayTheme = 'light',
  readerHandedness = 'right',
  speechPreferences = DEFAULT_SPEECH_PREFERENCES,
  onUpdateSpeechPreferences,
  onNoteSpeechDockActiveChange,
  externalActiveNoteId,
  onClearExternalActiveNoteId,
  onMobileFullScreenChange,
  onSaveNotebook,
  onDeleteNotebook,
  onSaveFolder,
  onDeleteFolder,
  onSaveNoteImmediate,
  onScheduleNoteAutosave,
  onDeleteNote,
  onSaveNoteMediaAsset,
  onImportMediaPdfToLibrary,
  onOpenOrCreateDailyNote,
  onImportVault,
  onCreateFlashcardFromNote,
  onOpenLocation,
  onNotify,
}) => {
  const initialSession = getNotebookViewSession();
  const isDesktopSplit = useIsDesktopSplit();
  const { isKeyboardOpen, bottomInset } = useKeyboardViewport();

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
  const [noteMode, setNoteMode] = useState<'read' | 'edit' | 'split'>(() =>
    externalActiveNoteId ? 'read' : initialSession.noteMode ?? 'read'
  );
  const [noteHistoryIds, setNoteHistoryIds] = useState<string[]>([]);
  const [showOutlineMenu, setShowOutlineMenu] = useState(false);
  const [showFocusOutlineMenu, setShowFocusOutlineMenu] = useState(false);
  const [findBarOpen, setFindBarOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [findMatchIdx, setFindMatchIdx] = useState(0);
  const [expandedFolderIds, setExpandedFolderIds] = useState<Set<string>>(() => new Set());
  const [includeSubfolderNotes, setIncludeSubfolderNotes] = useState<boolean>(false);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [showCitePicker, setShowCitePicker] = useState(false);
  const [showObsidianImport, setShowObsidianImport] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [showOverflowSheet, setShowOverflowSheet] = useState(false);
  const [showVaultDrawer, setShowVaultDrawer] = useState(false);
  const [focusReadOpen, setFocusReadOpen] = useState(false);
  const [focusHistoryIds, setFocusHistoryIds] = useState<string[]>([]);
  const [visibleNotesLimit, setVisibleNotesLimit] = useState(VISIBLE_NOTES_PAGE_SIZE);

  // Reader-grade Preview & Focus Read enhancements + Follow & Listen Dock state
  const [bionicConfig, setBionicConfig] = useState<BionicReadingConfig>(() => loadBionicConfig());
  const [rulerConfig, setRulerConfig] = useState<ReadingRulerConfig>(() =>
    loadReadingRulerConfig()
  );
  const [noteFontSize, setNoteFontSize] = useState<number>(() => loadNoteFontSize());

  const [noteDockOpen, setNoteDockOpen] = useState<boolean>(() => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem('vade_notes_follow_dock_v1') === '1';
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

  // Inline creation states (clean forms, no window.prompt)
  const [showNewNotebookForm, setShowNewNotebookForm] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');
  const [newNotebookColor, setNewNotebookColor] = useState<HighlightColor>('amber');

  const [newFolderParentId, setNewFolderParentId] = useState<string | null>(null);
  const [showNewFolderForm, setShowNewFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Editor refs, media picker & Smart [[Wikilink]] / #Tag autocomplete
  const titleInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const findInputRef = useRef<HTMLInputElement>(null);
  const readPreviewRef = useRef<HTMLDivElement>(null);
  const focusPreviewRef = useRef<HTMLElement>(null);
  const outlineMenuRef = useRef<HTMLDivElement>(null);
  const focusOutlineMenuRef = useRef<HTMLDivElement>(null);
  const focusOutlineDropdownRef = useRef<HTMLDivElement>(null);
  const [isDraggingMedia, setIsDraggingMedia] = useState(false);
  const [autocompleteTrigger, setAutocompleteTrigger] =
    useState<EditorAutocompleteTrigger | null>(null);
  const [autocompleteIdx, setAutocompleteIdx] = useState(0);
  const [slashTrigger, setSlashTrigger] = useState<SlashCommandTrigger | null>(null);
  const [slashIdx, setSlashIdx] = useState(0);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);
  const templateMenuRef = useRef<HTMLDivElement>(null);

  // Rich Editor Builders, Styling Studio & Split Sync State
  const [workspaceDefaultAppearance, setWorkspaceDefaultAppearance] =
    useState<NoteAppearanceSettings>(() => loadWorkspaceNoteAppearance());
  const [cursorRange, setCursorRange] = useState<{ start: number; end: number }>({
    start: 0,
    end: 0,
  });
  const [tableBuilderOpen, setTableBuilderOpen] = useState(false);
  const [detectedTable, setDetectedTable] = useState<DetectedMarkdownTable | null>(null);
  const [calloutPickerOpen, setCalloutPickerOpen] = useState(false);
  const [calloutInitialBody, setCalloutInitialBody] = useState('');
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const syncingSplitScrollRef = useRef(false);

  // Autosave indicator status
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const saveIndicatorTimerRef = useRef<number | null>(null);

  // Per-note Edit Undo/Redo history stack
  const [historyStack, setHistoryStack] = useState<EditHistoryStack>(() =>
    createEditHistory(null, '')
  );

  useEffect(() => {
    setLocalSpeechPrefs(speechPreferences);
    speechPrefsRef.current = speechPreferences;
  }, [speechPreferences]);

  useEffect(() => {
    return () => {
      if (saveIndicatorTimerRef.current !== null) {
        window.clearTimeout(saveIndicatorTimerRef.current);
      }
      if (pacerTimerRef.current !== null) {
        window.clearTimeout(pacerTimerRef.current);
      }
      noteSpeechSessionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (externalActiveNoteId) {
      setActiveNoteId(externalActiveNoteId);
      setNoteMode('read');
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
      noteMode,
    });
  }, [
    activeNotebookId,
    activeFolderId,
    activeTag,
    activeNoteId,
    searchQuery,
    mobilePane,
    noteMode,
  ]);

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

  const hasScopeFolders =
    activeNotebookId !== 'daily' &&
    activeNotebookId !== 'unfiled' &&
    folderTree.length > 0;
  const isFolderNavActive =
    hasScopeFolders && !deferredSearch.trim() && !activeTag;

  const { currentFolderNode, activeFolderTrail } = useMemo(() => {
    if (activeFolderId === 'all') {
      return {
        currentFolderNode: null as FolderTreeNode | null,
        activeFolderTrail: [] as StudyNoteFolder[],
      };
    }
    const findInTree = (
      nodes: FolderTreeNode[],
      ancestors: StudyNoteFolder[]
    ): { node: FolderTreeNode; trail: StudyNoteFolder[] } | null => {
      for (const node of nodes) {
        const nextTrail = [...ancestors, node.folder];
        if (node.folder.id === activeFolderId) {
          return { node, trail: nextTrail };
        }
        const childHit = findInTree(node.children, nextTrail);
        if (childHit) return childHit;
      }
      return null;
    };
    const hit = findInTree(folderTree, []);
    return {
      currentFolderNode: hit?.node ?? null,
      activeFolderTrail: hit?.trail ?? [],
    };
  }, [folderTree, activeFolderId]);

  const childFolderNodes = useMemo(() => {
    if (!isFolderNavActive) return [] as FolderTreeNode[];
    if (activeFolderId === 'all') return folderTree;
    return currentFolderNode?.children ?? [];
  }, [isFolderNavActive, activeFolderId, folderTree, currentFolderNode]);

  const shouldRestrictToDirectNotes = isFolderNavActive && !includeSubfolderNotes;

  const filteredNotes = useMemo(
    () =>
      filterStudyNotes({
        notes,
        folders,
        notebooks,
        notebookScope: activeNotebookId,
        folderId: activeFolderId,
        includeSubfolders: !shouldRestrictToDirectNotes,
        tag: activeTag,
        query: deferredSearch,
      }),
    [
      notes,
      folders,
      notebooks,
      activeNotebookId,
      activeFolderId,
      shouldRestrictToDirectNotes,
      activeTag,
      deferredSearch,
    ]
  );

  useEffect(() => {
    setVisibleNotesLimit(VISIBLE_NOTES_PAGE_SIZE);
  }, [activeNotebookId, activeFolderId, activeTag, deferredSearch, includeSubfolderNotes]);

  const visibleNotes = useMemo(
    () => filteredNotes.slice(0, visibleNotesLimit),
    [filteredNotes, visibleNotesLimit]
  );

  const activeNote = useMemo(() => {
    if (activeNoteId) {
      const exact = notes.find((n) => n.id === activeNoteId);
      if (exact) return exact;
    }
    return filteredNotes[0] ?? notes[0] ?? null;
  }, [notes, activeNoteId, filteredNotes]);

  const isMobileNoteOpen = !isDesktopSplit && mobilePane === 'editor' && Boolean(activeNote);
  const effectiveNoteMode: 'read' | 'edit' | 'split' = noteMode;
  const isEditingNote = effectiveNoteMode === 'edit' || effectiveNoteMode === 'split';

  const effectiveNoteAppearance = useMemo(
    () => resolveEffectiveNoteAppearance(activeNote?.appearance, workspaceDefaultAppearance),
    [activeNote?.appearance, workspaceDefaultAppearance]
  );

  const activeFormats = useMemo(
    () =>
      activeNote
        ? detectActiveMarkdownFormats(activeNote.content, cursorRange.start, cursorRange.end)
        : undefined,
    [activeNote, cursorRange.start, cursorRange.end]
  );

  useEffect(() => {
    onMobileFullScreenChange?.(isMobileNoteOpen);
    return () => onMobileFullScreenChange?.(false);
  }, [isMobileNoteOpen, onMobileFullScreenChange]);

  // Synchronize Undo/Redo history stack cleanly when switching notes
  useEffect(() => {
    if (!activeNote) {
      setHistoryStack(createEditHistory(null, ''));
      return;
    }
    setHistoryStack((prev) =>
      prev.noteId === activeNote.id
        ? prev
        : createEditHistory(activeNote.id, activeNote.content)
    );
  }, [activeNote?.id]);

  // Focus Reading modal back handler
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

  // Mobile full-screen note back handler (steps back to list; sheets/modals registered later take LIFO priority)
  useBackHandler(
    () => {
      if (isMobileNoteOpen) {
        setMobilePane('browse');
        return true;
      }
      return false;
    },
    isMobileNoteOpen
  );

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

  const unfiledNoteCount = useMemo(() => notes.filter((n) => !n.notebookId).length, [notes]);
  const dailyNoteCount = useMemo(
    () => notes.filter((n) => Boolean(n.isDailyNote || n.dailyDateIso)).length,
    [notes]
  );

  const noteOutline = useMemo(
    () => (activeNote ? extractMarkdownOutline(activeNote.content) : []),
    [activeNote]
  );

  const findMatches = useMemo(
    () => (activeNote && findBarOpen ? findNoteTextMatches(activeNote.content, findQuery) : []),
    [activeNote, findBarOpen, findQuery]
  );

  useEffect(() => {
    setFindMatchIdx(0);
  }, [findQuery, activeNote?.id]);

  useEffect(() => {
    setShowOutlineMenu(false);
    setShowFocusOutlineMenu(false);
    setSlashTrigger(null);
  }, [activeNote?.id, effectiveNoteMode]);

  useEffect(() => {
    if (!showTemplateMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (templateMenuRef.current && target && !templateMenuRef.current.contains(target)) {
        setShowTemplateMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowTemplateMenu(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [showTemplateMenu]);

  useEffect(() => {
    if (!showOutlineMenu && !showFocusOutlineMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        showOutlineMenu &&
        outlineMenuRef.current &&
        target &&
        !outlineMenuRef.current.contains(target)
      ) {
        setShowOutlineMenu(false);
      }
      if (
        showFocusOutlineMenu &&
        focusOutlineMenuRef.current &&
        target &&
        !focusOutlineMenuRef.current.contains(target) &&
        !focusOutlineDropdownRef.current?.contains(target)
      ) {
        setShowFocusOutlineMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowOutlineMenu(false);
        setShowFocusOutlineMenu(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [showOutlineMenu, showFocusOutlineMenu]);

  useEffect(() => {
    if (!activeNote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        e.key.toLowerCase() === 'f' &&
        (isDesktopSplit || isMobileNoteOpen) &&
        !focusReadOpen &&
        !showCitePicker &&
        !showHighlightPicker &&
        !showObsidianImport &&
        !showOverflowSheet
      ) {
        e.preventDefault();
        setFindBarOpen(true);
        window.setTimeout(() => {
          findInputRef.current?.focus();
          findInputRef.current?.select();
        }, 20);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeNote,
    isDesktopSplit,
    isMobileNoteOpen,
    focusReadOpen,
    showCitePicker,
    showHighlightPicker,
    showObsidianImport,
    showOverflowSheet,
  ]);

  interface AutocompleteOption {
    key: string;
    kind: 'wikilink' | 'tag';
    label: string;
    sublabel: string;
    value: string;
    isCreate?: boolean;
  }

  const autocompleteOptions = useMemo<AutocompleteOption[]>(() => {
    if (!autocompleteTrigger) return [];
    const q = autocompleteTrigger.query.trim();
    const qLower = q.toLowerCase();

    if (autocompleteTrigger.kind === 'wikilink') {
      const matches = notes
        .filter((n) => !activeNote || n.id !== activeNote.id)
        .filter((n) => !qLower || n.title.toLowerCase().includes(qLower))
        .slice(0, 6)
        .map<AutocompleteOption>((n) => ({
          key: `note-${n.id}`,
          kind: 'wikilink',
          label: n.title || 'Untitled Note',
          sublabel: 'Link note',
          value: n.title || 'Untitled Note',
        }));

      if (q.length > 0 && !linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(q))) {
        matches.push({
          key: `create-note-${qLower}`,
          kind: 'wikilink',
          label: `Link & create [[${q}]]`,
          sublabel: 'New note',
          value: q,
          isCreate: true,
        });
      }
      return matches;
    }

    const tagMatches = tagStats
      .filter((t) => !qLower || t.tag.toLowerCase().includes(qLower))
      .slice(0, 6)
      .map<AutocompleteOption>((t) => ({
        key: `tag-${t.tag}`,
        kind: 'tag',
        label: `#${t.tag}`,
        sublabel: `${t.count} ${t.count === 1 ? 'note' : 'notes'}`,
        value: t.tag,
      }));

    if (q.length > 0 && !tagStats.some((t) => t.tag.toLowerCase() === qLower)) {
      tagMatches.push({
        key: `create-tag-${qLower}`,
        kind: 'tag',
        label: `Add tag #${q}`,
        sublabel: 'New tag',
        value: q,
        isCreate: true,
      });
    }
    return tagMatches;
  }, [autocompleteTrigger, notes, activeNote, linkGraph.byNormalizedTitle, tagStats]);

  useEffect(() => {
    setAutocompleteIdx(0);
  }, [autocompleteTrigger?.kind, autocompleteTrigger?.query]);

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

  const activeNotebookMeta = useMemo(
    () => (activeNote?.notebookId ? notebooksById.get(activeNote.notebookId) ?? null : null),
    [activeNote?.notebookId, notebooksById]
  );

  const activeFolderLabel = useMemo(() => {
    if (!activeNote?.folderId) return null;
    const path = getFolderBreadcrumbPath(activeNote.folderId, folders);
    return path.length > 0 ? path.join(' / ') : null;
  }, [activeNote?.folderId, folders]);

  const activeFolderSegments = useMemo(() => {
    const segs: string[] = [];
    if (activeNotebookMeta) segs.push(activeNotebookMeta.name);
    if (activeNote?.folderId) {
      segs.push(...getFolderBreadcrumbPath(activeNote.folderId, folders));
    }
    return segs;
  }, [activeNotebookMeta, activeNote?.folderId, folders]);

  const activeFilterFolderName = useMemo(() => {
    if (activeFolderId === 'all') return null;
    return folders.find((f) => f.id === activeFolderId)?.name ?? null;
  }, [activeFolderId, folders]);

  const activeFilterCount =
    (activeNotebookId !== 'all' ? 1 : 0) +
    (activeFolderId !== 'all' ? 1 : 0) +
    (activeTag ? 1 : 0);

  const markSavedFeedback = useCallback((immediate: boolean) => {
    if (saveIndicatorTimerRef.current !== null) {
      window.clearTimeout(saveIndicatorTimerRef.current);
    }
    if (immediate) {
      setSaveState('saved');
      saveIndicatorTimerRef.current = window.setTimeout(() => setSaveState('idle'), 1600);
    } else {
      setSaveState('saving');
      saveIndicatorTimerRef.current = window.setTimeout(() => {
        setSaveState('saved');
        saveIndicatorTimerRef.current = window.setTimeout(() => setSaveState('idle'), 1400);
      }, 450);
    }
  }, []);

  const openExistingNoteInReadMode = useCallback(
    (noteId: string, options?: { pushHistory?: boolean }) => {
      if (options?.pushHistory && activeNote && activeNote.id !== noteId) {
        setNoteHistoryIds((prev) => pushNoteNavigationHistory(prev, activeNote.id, noteId));
      } else if (!options?.pushHistory) {
        setNoteHistoryIds([]);
      }
      setActiveNoteId(noteId);
      setNoteMode('read');
      setMobilePane('editor');
      setAutocompleteTrigger(null);
      setShowOutlineMenu(false);
    },
    [activeNote]
  );

  const handleNavigateBackNote = useCallback(() => {
    const existingIds = new Set(notes.map((n) => n.id));
    let remaining = noteHistoryIds;
    while (remaining.length > 0) {
      const { previousNoteId, nextHistory } = popNoteNavigationHistory(remaining);
      remaining = nextHistory;
      if (previousNoteId && existingIds.has(previousNoteId)) {
        setNoteHistoryIds(nextHistory);
        setActiveNoteId(previousNoteId);
        setNoteMode('read');
        setAutocompleteTrigger(null);
        setShowOutlineMenu(false);
        return;
      }
    }
    setNoteHistoryIds([]);
  }, [noteHistoryIds, notes]);

  const slashOptions = useMemo(
    () => (slashTrigger ? filterSlashCommands(slashTrigger.query, 10) : []),
    [slashTrigger]
  );

  useEffect(() => {
    setSlashIdx(0);
  }, [slashTrigger?.query]);

  const handleCreateNote = useCallback(
    (overrides?: {
      title?: string;
      content?: string;
      tags?: string[];
      pushHistoryFromId?: string;
    }) => {
      const now = Date.now();
      const targetNotebookId =
        activeNotebookId !== 'all' &&
        activeNotebookId !== 'daily' &&
        activeNotebookId !== 'unfiled'
          ? activeNotebookId
          : undefined;
      const targetFolderId = activeFolderId !== 'all' ? activeFolderId : undefined;
      const initialContent = overrides?.content ?? '';
      const seedTags = [...(activeTag ? [activeTag] : []), ...(overrides?.tags ?? [])];
      const initialTags = mergeTagsWithInlineContent(seedTags, initialContent);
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
      if (overrides?.pushHistoryFromId) {
        setNoteHistoryIds((prev) =>
          pushNoteNavigationHistory(prev, overrides.pushHistoryFromId!, created.id)
        );
      } else {
        setNoteHistoryIds([]);
      }
      onSaveNoteImmediate(created);
      setActiveNoteId(created.id);
      setHistoryStack(createEditHistory(created.id, initialContent));
      setNoteMode('edit');
      setMobilePane('editor');
      setAutocompleteTrigger(null);
      setSlashTrigger(null);
      setShowOutlineMenu(false);

      // New notes open directly in Edit mode with immediate focus
      window.setTimeout(() => {
        if (!overrides?.title && titleInputRef.current) {
          titleInputRef.current.focus();
          titleInputRef.current.select();
        } else {
          textareaRef.current?.focus();
        }
      }, 45);
      return created;
    },
    [activeNotebookId, activeFolderId, activeTag, onSaveNoteImmediate]
  );

  const handleOpenDaily = () => {
    const note = onOpenOrCreateDailyNote();
    setNoteHistoryIds([]);
    setActiveNoteId(note.id);
    setHistoryStack(createEditHistory(note.id, note.content));
    const isFreshDaily = !note.content.trim();
    setNoteMode(isFreshDaily ? 'edit' : 'read');
    setMobilePane('editor');
    setAutocompleteTrigger(null);
    if (isFreshDaily) {
      window.setTimeout(() => textareaRef.current?.focus(), 45);
    }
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
        openExistingNoteInReadMode(existing.id, { pushHistory: true });
        return;
      }
      const created = handleCreateNote({
        title: targetTitle.trim(),
        content: '',
        pushHistoryFromId: activeNote?.id,
      });
      onNotify?.({
        tone: 'success',
        message: `Created linked note "${created.title}".`,
      });
    },
    [
      linkGraph.byNormalizedTitle,
      openExistingNoteInReadMode,
      handleCreateNote,
      activeNote?.id,
      onNotify,
    ]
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
    const scopedNotebookId = newFolderParentId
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

  const handleUpdateActiveNote = useCallback(
    (patch: Partial<StudyNote>, immediate = false) => {
      if (!activeNote) return;
      const nextContent = patch.content !== undefined ? patch.content : activeNote.content;
      const prevContentTags = new Set(mergeTagsWithInlineContent([], activeNote.content));
      const baseTags =
        patch.tags !== undefined
          ? patch.tags
          : activeNote.tags.filter((t) => !prevContentTags.has(t));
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
      markSavedFeedback(immediate);
    },
    [activeNote, onSaveNoteImmediate, onScheduleNoteAutosave, markSavedFeedback]
  );

  const handleEnterEditMode = useCallback((mode: 'edit' | 'split' = 'edit') => {
    if (!activeNote) return;
    setNoteMode(mode);
    setHistoryStack((prev) =>
      prev.noteId === activeNote.id
        ? prev
        : createEditHistory(activeNote.id, activeNote.content)
    );
    window.setTimeout(() => {
      const target = textareaRef.current;
      if (target) {
        target.focus();
      }
    }, 35);
  }, [activeNote]);

  const handleDoneEditing = useCallback(() => {
    if (activeNote) {
      onSaveNoteImmediate(activeNote);
      markSavedFeedback(true);
    }
    setAutocompleteTrigger(null);
    setSlashTrigger(null);
    setNoteMode('read');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [activeNote, onSaveNoteImmediate, markSavedFeedback]);

  const handleTextareaChange = (
    nextVal: string,
    selStart: number | null,
    selEnd: number | null
  ) => {
    const start = selStart ?? nextVal.length;
    const end = selEnd ?? start;
    setCursorRange({ start, end });
    setHistoryStack((prev) =>
      pushEditHistory(prev, {
        text: nextVal,
        selStart: start,
        selEnd: end,
        source: 'typing',
      })
    );
    handleUpdateActiveNote({ content: nextVal }, false);
    if (selStart !== null) {
      const nextAuto = detectEditorAutocompleteTrigger(nextVal, selStart);
      setAutocompleteTrigger(nextAuto);
      setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(nextVal, selStart));
    } else {
      setAutocompleteTrigger(null);
      setSlashTrigger(null);
    }
  };

  const restoreCursorSelection = (start: number, end: number) => {
    setCursorRange({ start, end });
    window.setTimeout(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(start, end);
    }, 15);
  };

  const handleSelectOutlineItem = useCallback(
    (item: NoteOutlineHeading, inFocusModal = false) => {
      setShowOutlineMenu(false);
      setShowFocusOutlineMenu(false);

      if (inFocusModal || effectiveNoteMode !== 'edit') {
        const container = inFocusModal ? focusPreviewRef.current : readPreviewRef.current;
        const target =
          (container?.querySelector(`[id="${CSS.escape(item.domId)}"]`) as HTMLElement | null) ??
          document.getElementById(item.domId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }

      const el = textareaRef.current;
      if (el && activeNote) {
        const end = Math.min(activeNote.content.length, item.charOffset + item.text.length);
        el.focus();
        el.setSelectionRange(item.charOffset, end);
        const totalLines = Math.max(1, activeNote.content.split('\n').length);
        const ratio = Math.max(0, Math.min(1, (item.lineIndex - 1) / totalLines));
        el.scrollTop = Math.max(0, ratio * el.scrollHeight - 40);
      }
    },
    [effectiveNoteMode, activeNote]
  );

  const handleJumpFindMatch = useCallback(
    (targetIdx: number) => {
      if (!activeNote || findMatches.length === 0) return;
      const wrapped =
        ((targetIdx % findMatches.length) + findMatches.length) % findMatches.length;
      setFindMatchIdx(wrapped);
      const match = findMatches[wrapped];
      if (!match) return;

      if (effectiveNoteMode === 'edit' || effectiveNoteMode === 'split') {
        const el = textareaRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(match.start, match.end);
          const linesBefore = activeNote.content.slice(0, match.start).split('\n').length;
          const totalLines = Math.max(1, activeNote.content.split('\n').length);
          const ratio = Math.max(0, Math.min(1, (linesBefore - 2) / totalLines));
          el.scrollTop = Math.max(0, ratio * el.scrollHeight - 48);
        }
      }

      if (effectiveNoteMode === 'read' || effectiveNoteMode === 'split') {
        const container = readPreviewRef.current;
        if (container) {
          const markEl = container.querySelector<HTMLElement>(
            `[data-testid="note-search-match"][data-match-index="${wrapped}"]`
          );
          if (markEl) {
            markEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            const hit = findTextRangeInContainer(container, findQuery, wrapped);
            if (hit) {
              hit.element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              const sel = window.getSelection();
              if (sel) {
                sel.removeAllRanges();
                sel.addRange(hit.range);
              }
            }
          }
        }
      }
    },
    [activeNote, findMatches, effectiveNoteMode, findQuery]
  );

  const handleApplyMarkdownEdit = useCallback(
    (kind: MarkdownEditKind) => {
      if (!activeNote) return;
      const el = textareaRef.current;
      const selStart = el ? (el.selectionStart ?? activeNote.content.length) : activeNote.content.length;
      const selEnd = el ? (el.selectionEnd ?? selStart) : selStart;
      const res = applyMarkdownEditAction(activeNote.content, kind, selStart, selEnd);

      setHistoryStack((prev) => {
        const seeded = pushEditHistory(prev, {
          text: activeNote.content,
          selStart,
          selEnd,
          source: 'toolbar',
        });
        return pushEditHistory(seeded, {
          text: res.nextValue,
          selStart: res.nextCursorStart,
          selEnd: res.nextCursorEnd,
          source: 'toolbar',
        });
      });

      handleUpdateActiveNote({ content: res.nextValue }, false);
      if (noteMode === 'read') setNoteMode('edit');
      restoreCursorSelection(res.nextCursorStart, res.nextCursorEnd);
    },
    [activeNote, handleUpdateActiveNote, noteMode]
  );

  const handleInsertCalloutPreset = useCallback(
    (preset: CalloutPreset) => {
      if (!activeNote) return;
      const el = textareaRef.current;
      const content = activeNote.content;
      const start = el ? (el.selectionStart ?? content.length) : content.length;
      const end = el ? (el.selectionEnd ?? start) : start;
      const needsLeadingNewline = start > 0 && content[start - 1] !== '\n';
      const insertion = `${needsLeadingNewline ? '\n\n' : ''}${preset.syntax}`;
      const nextContent = content.slice(0, start) + insertion + content.slice(end);
      const nextCursor = start + insertion.length;
      setHistoryStack((prev) => {
        const seeded = pushEditHistory(prev, {
          text: content,
          selStart: start,
          selEnd: end,
          source: 'toolbar',
        });
        return pushEditHistory(seeded, {
          text: nextContent,
          selStart: nextCursor,
          selEnd: nextCursor,
          source: 'toolbar',
        });
      });
      handleUpdateActiveNote({ content: nextContent }, false);
      if (noteMode === 'read') setNoteMode('edit');
      restoreCursorSelection(nextCursor, nextCursor);
    },
    [activeNote, handleUpdateActiveNote, noteMode]
  );

  const handleCreateNoteFromTemplate = useCallback(
    (tpl: ClinicalNoteTemplate) => {
      setShowTemplateMenu(false);
      handleCreateNote({
        title: tpl.defaultTitle,
        content: tpl.body,
        tags: tpl.defaultTags,
      });
      onNotify?.({ tone: 'success', message: `Created note from ${tpl.label} template.` });
    },
    [handleCreateNote, onNotify]
  );

  const handleApplyTemplateToActiveNote = useCallback(
    (tpl: ClinicalNoteTemplate) => {
      if (!activeNote) return;
      const applied = applyTemplateToNoteContent(
        activeNote.title,
        activeNote.content,
        activeNote.tags,
        tpl
      );
      setHistoryStack((prev) =>
        pushEditHistory(prev, {
          text: applied.nextContent,
          selStart: applied.nextContent.length,
          selEnd: applied.nextContent.length,
          source: 'toolbar',
        })
      );
      handleUpdateActiveNote(
        {
          title: applied.nextTitle,
          content: applied.nextContent,
          tags: applied.nextTags,
        },
        true
      );
      setNoteMode('edit');
      setSlashTrigger(null);
      window.setTimeout(() => textareaRef.current?.focus(), 35);
      onNotify?.({ tone: 'info', message: `Applied ${tpl.label} template.` });
    },
    [activeNote, handleUpdateActiveNote, onNotify]
  );

  const handleOpenTableBuilder = useCallback(() => {
    if (!activeNote) return;
    const el = textareaRef.current;
    const start = el ? (el.selectionStart ?? activeNote.content.length) : activeNote.content.length;
    const end = el ? (el.selectionEnd ?? start) : start;
    setCursorRange({ start, end });
    setDetectedTable(detectMarkdownTableAtCursor(activeNote.content, start));
    setTableBuilderOpen(true);
  }, [activeNote]);

  const handleConfirmTableBuilder = useCallback(
    (draft: TableDraft) => {
      if (!activeNote) return;
      const res = applyTableDraftToText(activeNote.content, draft, {
        start: cursorRange.start,
        end: cursorRange.end,
        existingRange: detectedTable
          ? { startOffset: detectedTable.startOffset, endOffset: detectedTable.endOffset }
          : null,
      });
      setTableBuilderOpen(false);
      setDetectedTable(null);
      setHistoryStack((prev) => {
        const seeded = pushEditHistory(prev, {
          text: activeNote.content,
          selStart: cursorRange.start,
          selEnd: cursorRange.end,
          source: 'toolbar',
        });
        return pushEditHistory(seeded, {
          text: res.nextValue,
          selStart: res.nextCursorStart,
          selEnd: res.nextCursorEnd,
          source: 'toolbar',
        });
      });
      handleUpdateActiveNote({ content: res.nextValue }, false);
      if (noteMode === 'read') setNoteMode('edit');
      restoreCursorSelection(res.nextCursorStart, res.nextCursorEnd);
    },
    [activeNote, cursorRange.start, cursorRange.end, detectedTable, handleUpdateActiveNote, noteMode]
  );

  const handleOpenCalloutPicker = useCallback(() => {
    if (!activeNote) return;
    const el = textareaRef.current;
    const start = el ? (el.selectionStart ?? activeNote.content.length) : activeNote.content.length;
    const end = el ? (el.selectionEnd ?? start) : start;
    setCursorRange({ start, end });
    setCalloutInitialBody(activeNote.content.slice(start, end));
    setCalloutPickerOpen(true);
  }, [activeNote]);

  const handleInsertCustomCallout = useCallback(
    (calloutMd: string) => {
      if (!activeNote) return;
      const content = activeNote.content;
      const { start, end } = cursorRange;
      const before = content.slice(0, start);
      const after = content.slice(end);
      const leading =
        before.length === 0
          ? ''
          : before.endsWith('\n\n')
            ? ''
            : before.endsWith('\n')
              ? '\n'
              : '\n\n';
      const trailing = after.length === 0 || after.startsWith('\n') ? '' : '\n';
      const insertion = `${leading}${calloutMd}${trailing}`;
      const nextContent = before + insertion + after;
      const nextCursor = before.length + leading.length + calloutMd.length;
      setCalloutPickerOpen(false);
      setHistoryStack((prev) => {
        const seeded = pushEditHistory(prev, {
          text: content,
          selStart: start,
          selEnd: end,
          source: 'toolbar',
        });
        return pushEditHistory(seeded, {
          text: nextContent,
          selStart: nextCursor,
          selEnd: nextCursor,
          source: 'toolbar',
        });
      });
      handleUpdateActiveNote({ content: nextContent }, false);
      if (noteMode === 'read') setNoteMode('edit');
      restoreCursorSelection(nextCursor, nextCursor);
    },
    [activeNote, cursorRange, handleUpdateActiveNote, noteMode]
  );

  const handleSplitEditorScroll = useCallback(() => {
    if (effectiveNoteMode !== 'split' || syncingSplitScrollRef.current) return;
    const ta = textareaRef.current;
    const pv = readPreviewRef.current;
    if (!ta || !pv) return;
    const maxTa = ta.scrollHeight - ta.clientHeight;
    const maxPv = pv.scrollHeight - pv.clientHeight;
    if (maxTa <= 0 || maxPv <= 0) return;
    syncingSplitScrollRef.current = true;
    pv.scrollTop = (ta.scrollTop / maxTa) * maxPv;
    window.requestAnimationFrame(() => {
      syncingSplitScrollRef.current = false;
    });
  }, [effectiveNoteMode]);

  const handleCommitSlashCommand = useCallback(
    (cmd: SlashCommandItem) => {
      if (!activeNote || !slashTrigger) return;
      const content = activeNote.content;

      if (cmd.id === 'table') {
        const cleaned = content.slice(0, slashTrigger.startIdx) + content.slice(slashTrigger.endIdx);
        setSlashTrigger(null);
        handleUpdateActiveNote({ content: cleaned }, false);
        setCursorRange({ start: slashTrigger.startIdx, end: slashTrigger.startIdx });
        setDetectedTable(null);
        setTableBuilderOpen(true);
        return;
      }

      if (cmd.kind === 'wikilink') {
        const res = applySlashCommandInsertion(content, slashTrigger, cmd);
        setHistoryStack((prev) =>
          pushEditHistory(prev, {
            text: res.nextValue,
            selStart: res.nextCursor,
            selEnd: res.nextCursor,
            source: 'toolbar',
          })
        );
        handleUpdateActiveNote({ content: res.nextValue }, false);
        setSlashTrigger(null);
        setAutocompleteTrigger({
          kind: 'wikilink',
          startIdx: slashTrigger.startIdx,
          endIdx: res.nextCursor,
          query: '',
        });
        restoreCursorSelection(res.nextCursor, res.nextCursor);
        return;
      }

      if (cmd.kind === 'template' && cmd.templateId) {
        const tpl = CLINICAL_NOTE_TEMPLATES.find((t) => t.id === cmd.templateId);
        if (tpl) {
          const stripped = content.slice(0, slashTrigger.startIdx) + content.slice(slashTrigger.endIdx);
          if (!stripped.trim()) {
            const applied = applyTemplateToNoteContent(
              activeNote.title,
              '',
              activeNote.tags,
              tpl
            );
            setHistoryStack((prev) =>
              pushEditHistory(prev, {
                text: applied.nextContent,
                selStart: 0,
                selEnd: 0,
                source: 'toolbar',
              })
            );
            handleUpdateActiveNote(
              {
                title: applied.nextTitle,
                content: applied.nextContent,
                tags: applied.nextTags,
              },
              true
            );
            setSlashTrigger(null);
            window.setTimeout(() => textareaRef.current?.focus(), 20);
            return;
          }
        }
      }

      const res = applySlashCommandInsertion(content, slashTrigger, cmd);
      setHistoryStack((prev) =>
        pushEditHistory(prev, {
          text: res.nextValue,
          selStart: res.nextCursor,
          selEnd: res.nextCursor,
          source: 'toolbar',
        })
      );
      handleUpdateActiveNote({ content: res.nextValue }, false);
      setSlashTrigger(null);
      restoreCursorSelection(res.nextCursor, res.nextCursor);
    },
    [activeNote, slashTrigger, handleUpdateActiveNote]
  );

  const handleUndoEdit = useCallback(() => {
    if (!activeNote) return;
    const { nextStack, snapshot } = undoEditHistory(historyStack);
    if (!snapshot) return;
    setHistoryStack(nextStack);
    handleUpdateActiveNote({ content: snapshot.text }, false);
    setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
    restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
  }, [activeNote, historyStack, handleUpdateActiveNote]);

  const handleRedoEdit = useCallback(() => {
    if (!activeNote) return;
    const { nextStack, snapshot } = redoEditHistory(historyStack);
    if (!snapshot) return;
    setHistoryStack(nextStack);
    handleUpdateActiveNote({ content: snapshot.text }, false);
    setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
    restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
  }, [activeNote, historyStack, handleUpdateActiveNote]);

  const handleToggleChecklistAtLine = useCallback(
    (lineIndex: number) => {
      if (!activeNote) return;
      const nextContent = toggleMarkdownChecklistLine(activeNote.content, lineIndex);
      if (nextContent === activeNote.content) return;
      setHistoryStack((prev) =>
        pushEditHistory(prev, {
          text: nextContent,
          selStart: 0,
          selEnd: 0,
          source: 'toolbar',
        })
      );
      handleUpdateActiveNote({ content: nextContent }, true);
    },
    [activeNote, handleUpdateActiveNote]
  );

  const handleCommitAutocompleteSelection = (option: AutocompleteOption) => {
    if (!activeNote) return;
    const trigger = autocompleteTrigger;
    const content = activeNote.content;
    const replacement =
      option.kind === 'wikilink' ? `[[${option.value}]]` : `#${option.value} `;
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

    setHistoryStack((prev) =>
      pushEditHistory(prev, {
        text: nextContent,
        selStart: nextCursor,
        selEnd: nextCursor,
        source: 'toolbar',
      })
    );
    handleUpdateActiveNote({ content: nextContent }, true);
    setAutocompleteTrigger(null);
    restoreCursorSelection(nextCursor, nextCursor);
  };

  const handleInsertWikilinkFromToolbar = () => {
    if (!activeNote) return;
    if (noteMode === 'read') setNoteMode('edit');
    const el = textareaRef.current;
    const start = el ? (el.selectionStart ?? activeNote.content.length) : activeNote.content.length;
    const end = el ? (el.selectionEnd ?? activeNote.content.length) : activeNote.content.length;
    const selected = activeNote.content.slice(start, end).trim();
    const insertion = selected ? `[[${selected}]]` : '[[';
    const nextContent =
      activeNote.content.slice(0, start) + insertion + activeNote.content.slice(end);
    const cursorPos = start + insertion.length;
    setHistoryStack((prev) =>
      pushEditHistory(prev, {
        text: nextContent,
        selStart: cursorPos,
        selEnd: cursorPos,
        source: 'toolbar',
      })
    );
    handleUpdateActiveNote({ content: nextContent }, false);
    if (!selected) {
      setAutocompleteTrigger({
        kind: 'wikilink',
        startIdx: start,
        endIdx: cursorPos,
        query: '',
      });
    }
    restoreCursorSelection(cursorPos, cursorPos);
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
      setHistoryStack((prev) =>
        pushEditHistory(prev, {
          text: nextContent,
          selStart: nextContent.length,
          selEnd: nextContent.length,
          source: 'toolbar',
        })
      );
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

      setHistoryStack((prev) =>
        pushEditHistory(prev, {
          text: nextContent,
          selStart: nextContent.length,
          selEnd: nextContent.length,
          source: 'toolbar',
        })
      );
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
    [activeNote, handleUpdateActiveNote, onNotify]
  );

  const handleAttachMediaFiles = useCallback(
    async (rawFiles: FileList | File[]) => {
      if (!activeNote || !onSaveNoteMediaAsset) return;
      const list = Array.from(rawFiles);
      if (list.length === 0) return;

      const snippets: string[] = [];
      let skippedCount = 0;
      let oversizedCount = 0;

      for (const file of list) {
        const classified = classifyNoteMediaFile(file.name, file.type);
        if (!classified) {
          skippedCount += 1;
          continue;
        }
        if (file.size > MAX_NOTE_MEDIA_FILE_BYTES) {
          oversizedCount += 1;
          continue;
        }
        try {
          const saved = await onSaveNoteMediaAsset(file, {
            fileName: file.name,
            mimeType: classified.mimeType,
          });
          const captionBase = saved.fileName.replace(/\.[^.]+$/, '').trim();
          snippets.push(
            formatNoteMediaMarkdown({
              mediaId: saved.id,
              fileName: saved.fileName,
              caption: captionBase || saved.fileName,
              kind: saved.kind,
            })
          );
        } catch {
          skippedCount += 1;
        }
      }

      if (snippets.length > 0) {
        const el = textareaRef.current;
        const content = activeNote.content;
        const start =
          isEditingNote && el ? (el.selectionStart ?? content.length) : content.length;
        const end = isEditingNote && el ? (el.selectionEnd ?? start) : start;
        const blockText = snippets.join('\n\n');
        const before = content.slice(0, start);
        const after = content.slice(end);
        const prefix = before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
        const suffix = after.length === 0 ? '' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
        const nextContent = `${before}${prefix}${blockText}${suffix}${after}`;
        const nextCursor = before.length + prefix.length + blockText.length;

        setHistoryStack((prev) =>
          pushEditHistory(prev, {
            text: nextContent,
            selStart: nextCursor,
            selEnd: nextCursor,
            source: 'toolbar',
          })
        );
        handleUpdateActiveNote({ content: nextContent }, true);
        if (isEditingNote) {
          restoreCursorSelection(nextCursor, nextCursor);
        }
        onNotify?.({
          tone: 'success',
          message: `Embedded ${snippets.length} attachment${snippets.length === 1 ? '' : 's'} into note.`,
        });
      }

      if (oversizedCount > 0) {
        onNotify?.({
          tone: 'warning',
          message: `${oversizedCount} file${oversizedCount === 1 ? '' : 's'} exceeded the 25 MB offline attachment limit.`,
        });
      } else if (skippedCount > 0 && snippets.length === 0) {
        onNotify?.({
          tone: 'warning',
          message: 'Unsupported file type. Attach PNG, JPG, WebP, GIF, SVG, audio, video, or PDF files.',
        });
      }
    },
    [activeNote, onSaveNoteMediaAsset, noteMode, handleUpdateActiveNote, onNotify]
  );

  const handleRelinkMissingMedia = useCallback(
    async (missingTarget: string, file: File) => {
      if (!onSaveNoteMediaAsset) return;
      const classified = classifyNoteMediaFile(file.name, file.type);
      if (!classified) {
        onNotify?.({
          tone: 'warning',
          message: 'Unsupported attachment format. Choose an image, audio, video, or PDF.',
        });
        return;
      }
      if (file.size > MAX_NOTE_MEDIA_FILE_BYTES) {
        onNotify?.({
          tone: 'warning',
          message: `"${file.name}" exceeds the 25 MB offline attachment limit.`,
        });
        return;
      }
      const parsedId = parseVadeMediaUrl(missingTarget);
      const { cleanTarget } = extractTargetPathAndPage(missingTarget);
      const saved = await onSaveNoteMediaAsset(file, {
        ...(parsedId ? { id: parsedId.mediaId } : {}),
        fileName:
          !parsedId && cleanTarget
            ? cleanTarget.split(/[\\/]/).filter(Boolean).pop() || file.name
            : file.name,
        ...(!parsedId && cleanTarget ? { vaultPath: cleanTarget } : {}),
        mimeType: classified.mimeType,
      });
      onNotify?.({
        tone: 'success',
        message: `Attached "${saved.fileName}" locally.`,
      });
    },
    [onSaveNoteMediaAsset, onNotify]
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

  const isNoteDockActive =
    Boolean(activeNote) &&
    effectiveNoteMode === 'read' &&
    noteDockOpen &&
    (isMobileNoteOpen || isDesktopSplit);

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
    [onUpdateSpeechPreferences]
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

  const startNoteSpeechFromWord = useCallback(
    (targetWordIndex = 0, preferLastChunk = false) => {
      if (!activeNote) return;
      const runNonce = ++noteSpeechRunNonceRef.current;
      setPacerIsPlaying(false);
      stopAllActiveVadeSpeech();
      if (noteSpeechSessionRef.current) {
        noteSpeechSessionRef.current.stop();
        noteSpeechSessionRef.current = null;
      }

      const words = noteWordsRef.current;
      const prefs = speechPrefsRef.current;
      const chunks = buildPageSpeechChunks(1, words, {
        expandClinicalNotation: prefs.expandClinicalNotation,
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
        startChunkIdx = matchedIdx >= 0 ? matchedIdx : 0;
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
              ...(info.platform === 'android'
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
    [activeNote, activeNotebookMeta?.name, onNotify, pacerCursorStore]
  );

  // Sync live rate/pitch/voice updates to active note speech session
  useEffect(() => {
    noteSpeechSessionRef.current?.updatePreferences(localSpeechPrefs);
  }, [localSpeechPrefs]);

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
      const chunkTexts = activeIndices
        .map((i) => words[i]?.text ?? '')
        .filter(Boolean);
      const dwellMs = computePacerChunkDwellMs(
        chunkTexts,
        pacerConfig.wpm,
        pacerConfig.punctuationPauses
      );

      pacerTimerRef.current = window.setTimeout(() => {
        if (cancelled || !pacerIsPlayingRef.current) return;
        const latestWords = noteWordsRef.current;
        const nextIdx = findNextReadableWordIndex(
          latestWords,
          curIdx,
          1,
          pacerConfig.chunkSize
        );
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
    [pacerCursorStore, startNoteSpeechFromWord]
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
    [pacerConfig.chunkSize, pacerCursorStore]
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
    [pacerCursorStore]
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
      noteSpeechSessionRef.current.resume();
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
    [pacerCursorStore, startNoteSpeechFromWord]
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
    [pacerCursorStore, startNoteSpeechFromWord]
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
    [handleStopNoteSpeech, updateNoteSpeechPrefs]
  );

  const handleNoteSelectWord = useCallback(
    (wordIndex: number) => {
      const words = noteWordsRef.current;
      const range =
        words.length > 0 ? resolveReadableWordRange(words, wordIndex, 1) : [wordIndex];
      const resolvedIdx = range[0] ?? wordIndex;
      pacerCursorStore.setCursor(1, resolvedIdx, true);
      if (
        speechPrefsRef.current.dockMode === 'speech' &&
        (noteSpeechSessionRef.current !== null || noteSpeechStatusRef.current !== 'idle')
      ) {
        startNoteSpeechFromWord(resolvedIdx, false);
      }
    },
    [pacerCursorStore, startNoteSpeechFromWord]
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
      noteSpeechSessionRef.current.resume();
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
    noteMode,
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
  }, [noteDockOpen, noteMode, handleDoneEditing, handleStopNoteSpeech, persistNoteDockOpen]);

  const handleCloseNoteDock = useCallback(() => {
    setPacerIsPlaying(false);
    handleStopNoteSpeech();
    persistNoteDockOpen(false);
  }, [handleStopNoteSpeech, persistNoteDockOpen]);

  const resolveEmbedNoteForReader = useCallback(
    (target: string) => {
      const clean = target.trim();
      if (!clean) return null;
      const match = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(clean));
      if (!match || (activeNote && match.id === activeNote.id)) return null;
      return {
        title: match.title,
        content: match.content,
      };
    },
    [linkGraph.byNormalizedTitle, activeNote]
  );

  const handleCreateFlashcardFromActiveNote = useCallback(() => {
    if (!activeNote || !onCreateFlashcardFromNote) return;
    const el = textareaRef.current;
    const selStart = el?.selectionStart ?? 0;
    const selEnd = el?.selectionEnd ?? 0;
    const selectedRange =
      isEditingNote && selEnd > selStart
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
  }, [activeNote, isEditingNote, onCreateFlashcardFromNote, onNotify]);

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

  const handleExportVaultZip = async () => {
    const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
    if (targetNotes.length === 0) return;
    try {
      const referencedIds = collectReferencedNoteMediaIds(targetNotes, noteMediaMeta);
      const mediaBlobsById =
        referencedIds.size > 0
          ? await getNoteMediaBlobsByIds(Array.from(referencedIds))
          : {};
      const { zipBytes, fileCount, folderCount, attachmentCount, fileName } =
        await buildObsidianVaultZipBytes({
          notes: targetNotes,
          notebooks,
          folders,
          noteMediaMeta,
          mediaBlobsById,
        });
      const res = await saveBinaryFileWithAndroidSafFallback(fileName, zipBytes, 'application/zip');
      if (res.cancelled) return;
      onNotify?.({
        tone: 'success',
        message:
          attachmentCount > 0
            ? `Exported ${fileCount} note${fileCount === 1 ? '' : 's'} and ${attachmentCount} attachment${attachmentCount === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'} to .zip.`
            : `Exported ${fileCount} note${fileCount === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'} to .zip.`,
      });
    } catch (err) {
      onNotify?.({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to export .zip vault archive.',
      });
    }
  };

  const renderFolderTreeNodes = (
    nodes: FolderTreeNode[],
    closeDrawerOnSelect = false
  ): React.ReactNode =>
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
                ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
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
              className={`min-h-[40px] min-w-[30px] flex items-center justify-center rounded-lg shrink-0 ${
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
                if (closeDrawerOnSelect) setShowVaultDrawer(false);
              }}
              className="flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs sm:text-sm font-medium"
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
              className="vade-icon-btn min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:!w-8 lg:!h-8 opacity-75 lg:opacity-0 lg:group-hover:opacity-100 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              title={`Delete folder ${node.folder.name}`}
              aria-label={`Delete folder ${node.folder.name}`}
              onClick={() => {
                onDeleteFolder(node.folder.id);
                if (activeFolderId === node.folder.id) setActiveFolderId('all');
              }}
              className="vade-icon-btn min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:!w-8 lg:!h-8 opacity-75 lg:opacity-0 lg:group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {hasChildren && expanded && renderFolderTreeNodes(node.children, closeDrawerOnSelect)}
        </div>
      );
    });

  const canUndo = canUndoEditHistory(historyStack);
  const canRedo = canRedoEditHistory(historyStack);
  const isSpeechActive = noteSpeechStatus === 'playing' || noteSpeechStatus === 'loading';
  const isSpeakingThisNote = noteSpeechStatus !== 'idle';
  const isFollowingOrSpeaking = isSpeechActive || pacerIsPlaying;
  const wordCount = activeNote ? countStudyNoteWords(activeNote.content) : 0;

  return (
    <div data-testid="study-notes-workspace" className={isMobileNoteOpen ? '' : 'mt-2.5 lg:mt-5'}>
      {/* BROWSE ACTIONS + SEARCH BAR (Mobile Browse Mode + Desktop Top Workspace Strip) */}
      {!isMobileNoteOpen && (
        <div className="space-y-3">
          {/* Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 w-full lg:w-auto min-w-0">
              <button
                type="button"
                data-testid="daily-study-log-btn"
                onClick={handleOpenDaily}
                className="vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-4 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px] border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] font-semibold"
              >
                <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {dailyNoteExistsToday
                    ? `Today's Log (${todayIso})`
                    : `Daily Note (${todayIso})`}
                </span>
                <span className="sm:hidden truncate">Daily Note</span>
              </button>

              <button
                type="button"
                data-testid="new-study-note-btn"
                onClick={() => handleCreateNote()}
                className="vade-btn-primary w-full sm:w-auto !px-2.5 sm:!px-4 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px]"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>New Note</span>
              </button>

              <div ref={templateMenuRef} className="relative w-full sm:w-auto min-w-0">
                <button
                  type="button"
                  data-testid="study-note-template-menu-btn"
                  aria-haspopup="menu"
                  aria-expanded={showTemplateMenu}
                  onClick={() => setShowTemplateMenu((v) => !v)}
                  className="vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-3.5 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px] whitespace-nowrap"
                >
                  <span>Templates</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
                {showTemplateMenu && (
                  <div
                    role="menu"
                    aria-label="Clinical note templates"
                    data-testid="study-note-template-menu"
                    className="absolute left-0 top-full mt-1.5 z-40 w-[min(300px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] sm:w-[272px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden"
                  >
                    {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        role="menuitem"
                        data-testid={`create-template-${tpl.id}`}
                        onClick={() => handleCreateNoteFromTemplate(tpl)}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors"
                      >
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                          {tpl.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-snug break-words">
                          {tpl.shortDesc}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Vault Organizer Sheet Trigger */}
              <button
                type="button"
                data-testid="study-vault-drawer-trigger"
                onClick={() => setShowVaultDrawer(true)}
                className={`lg:hidden vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-4 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px] ${
                  activeFilterCount > 0
                    ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                    : ''
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Vault{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
            </div>

            {/* Desktop Vault Import / Export */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              {onImportVault && (
                <button
                  type="button"
                  onClick={() => setShowObsidianImport(true)}
                  data-testid="open-obsidian-import-btn"
                  className="vade-btn-secondary"
                >
                  <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Import Vault</span>
                </button>
              )}
              <button
                type="button"
                disabled={notes.length === 0}
                onClick={() => void handleExportVaultZip()}
                data-testid="export-study-vault-zip-btn"
                className="vade-btn-secondary whitespace-nowrap"
              >
                <Archive className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Export .zip</span>
              </button>
              <button
                type="button"
                disabled={notes.length === 0}
                onClick={() => void handleExportVaultCollection()}
                data-testid="export-study-vault-md-btn"
                className="vade-btn-secondary whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Export .md</span>
              </button>
            </div>
          </div>

          {/* Mobile Search + Single-Row Notebook Scope Ribbon */}
          <div className="lg:hidden space-y-2.5">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes, #tags, citations..."
                aria-label="Filter study notes"
                data-testid="study-notes-mobile-search-input"
                className="w-full min-h-[44px] pl-10 pr-11 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear note filter"
                  onClick={() => setSearchQuery('')}
                  className="vade-icon-btn min-w-[44px] min-h-[44px] !absolute right-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Filter notes by notebook"
              className="flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain vade-no-scrollbar py-1"
            >
              {(
                [
                  { id: 'all', label: 'All', count: notes.length },
                  { id: 'daily', label: 'Daily Logs', count: dailyNoteCount },
                  { id: 'unfiled', label: 'Unfiled', count: unfiledNoteCount },
                ] as const
              ).map((scope) => {
                const active = activeNotebookId === scope.id;
                return (
                  <button
                    key={scope.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveNotebookId(scope.id);
                      setActiveFolderId('all');
                    }}
                    className={`relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
                      active
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
                        : 'border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
                    }`}
                  >
                    <span>{scope.label}</span>
                    <span className="font-mono-num text-[11px] opacity-80">{scope.count}</span>
                  </button>
                );
              })}

              {notebooks.map((nb) => {
                const active = activeNotebookId === nb.id;
                const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
                const count = noteCountsByNotebook.get(nb.id) ?? 0;
                return (
                  <button
                    key={nb.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveNotebookId(nb.id);
                      setActiveFolderId('all');
                    }}
                    className={`relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
                      active
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
                        : 'border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: meta.swatchHex }}
                      aria-hidden="true"
                    />
                    <span>{nb.name}</span>
                    <span className="font-mono-num text-[11px] opacity-80">{count}</span>
                  </button>
                );
              })}
            </div>

            {(activeFilterFolderName || activeTag) && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 px-0.5">
                {activeFilterFolderName && (
                  <button
                    type="button"
                    onClick={() => setActiveFolderId('all')}
                    className="vade-btn-secondary min-h-[32px] px-3 text-xs"
                  >
                    <Folder className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeFilterFolderName}</span>
                    <X className="w-3 h-3 opacity-70" aria-hidden="true" />
                  </button>
                )}
                {activeTag && (
                  <button
                    type="button"
                    onClick={() => setActiveTag(null)}
                    className="vade-btn-secondary min-h-[32px] px-3 text-xs font-mono-num"
                  >
                    <span>#{activeTag}</span>
                    <X className="w-3 h-3 opacity-70" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MAIN MASTER-DETAIL WORKSPACE */}
      <div
        className={
          isMobileNoteOpen
            ? ''
            : 'mt-2.5 lg:mt-5 grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 lg:gap-5 items-start'
        }
      >
        {/* LEFT RAIL: Vault Sidebar (Desktop) & Natural-Scroll Note List (Mobile Browse) */}
        <aside
          data-testid="study-notes-rail"
          className={`${
            mobilePane === 'editor' ? 'hidden lg:block' : 'block'
          } rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden`}
        >
          {/* Desktop Search Input */}
          <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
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
                className="w-full min-h-[36px] pl-9 pr-8 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear note filter"
                  onClick={() => setSearchQuery('')}
                  className="vade-icon-btn !w-7 !h-7 !absolute right-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Desktop Notebooks Section */}
          <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Notebooks
              </span>
              <button
                type="button"
                data-testid="add-notebook-toggle-btn"
                onClick={() => setShowNewNotebookForm((v) => !v)}
                aria-label="Create color-coded study notebook"
                className="vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            {showNewNotebookForm && (
              <form
                onSubmit={handleCreateNotebookSubmit}
                className="pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]"
              >
                <input
                  type="text"
                  value={newNotebookName}
                  onChange={(e) => setNewNotebookName(e.target.value)}
                  placeholder="Notebook name (e.g. ICU Pearls)"
                  aria-label="New notebook name"
                  data-testid="new-notebook-name-input"
                  className="w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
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
                        className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1 min-h-[30px] px-3 py-1 rounded-lg text-[11px] border ${
                          selected
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
                            : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300'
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
                    className="vade-btn-ghost min-h-[34px] px-3.5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="create-notebook-submit-btn"
                    className="vade-btn-primary min-h-[34px] px-4 text-xs"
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
                    className={`w-full min-h-[38px] px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${
                      active
                        ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold'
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
                        ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                        : 'text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNotebookId(nb.id);
                        setActiveFolderId('all');
                      }}
                      className="flex-1 min-w-0 min-h-[38px] px-3.5 py-2 flex items-center gap-2 text-left text-xs font-medium"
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
                      className="vade-icon-btn !w-7 !h-7 opacity-0 group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop Nested Folders Section */}
          <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Folders
              </span>
              <div className="flex items-center gap-1">
                {activeFolderId !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setActiveFolderId('all')}
                    className="vade-btn-ghost min-h-[32px] px-3 text-xs"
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
                  className="vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]"
                >
                  <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Folder</span>
                </button>
              </div>
            </div>

            {showNewFolderForm && (
              <form
                onSubmit={handleCreateFolderSubmit}
                className="pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]"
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
                  className="w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewFolderForm(false);
                      setNewFolderParentId(null);
                    }}
                    className="vade-btn-ghost min-h-[34px] px-3.5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="create-folder-submit-btn"
                    className="vade-btn-primary min-h-[34px] px-4 text-xs"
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

          {/* Desktop Inline Tags Section */}
          {tagStats.length > 0 && (
            <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  Tags
                </span>
                {activeTag && (
                  <button
                    type="button"
                    onClick={() => setActiveTag(null)}
                    className="text-[11px] text-[var(--vade-accent-text)] hover:underline"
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
                          ? 'font-semibold underline underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                          : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-[var(--vade-accent-text)]'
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

          {/* Inline Hierarchical Folder Navigator (Breadcrumb + Direct Subfolders on Mobile) */}
          {isFolderNavActive && (activeFolderId !== 'all' || childFolderNodes.length > 0) && (
            <div
              data-testid="study-notes-folder-browser"
              className="border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white"
            >
              <div className="px-3 py-2 flex items-center justify-between gap-2 bg-slate-50/75 dark:bg-[#111720]/75 eink:bg-neutral-50 eink-dark:bg-neutral-950 border-b border-[var(--vade-border-subtle)]/70">
                <div className="flex items-center gap-1 min-w-0 overflow-x-auto vade-no-scrollbar">
                  {activeFolderId !== 'all' ? (
                    <>
                      <button
                        type="button"
                        aria-label="Go up one folder"
                        onClick={() =>
                          setActiveFolderId(
                            activeFolderTrail.length >= 2
                              ? activeFolderTrail[activeFolderTrail.length - 2].id
                              : 'all'
                          )
                        }
                        className="vade-icon-btn !w-8 !h-8 shrink-0 text-slate-600 dark:text-slate-300"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveFolderId('all')}
                        className="px-1.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)] whitespace-nowrap shrink-0"
                      >
                        Root
                      </button>
                      {activeFolderTrail.map((crumb, idx) => {
                        const isLast = idx === activeFolderTrail.length - 1;
                        return (
                          <React.Fragment key={crumb.id}>
                            <ChevronRight
                              className="w-3.5 h-3.5 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                            <button
                              type="button"
                              onClick={() => setActiveFolderId(crumb.id)}
                              className={`px-1.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 ${
                                isLast
                                  ? 'font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                                  : 'font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)]'
                              }`}
                            >
                              {crumb.name}
                            </button>
                          </React.Fragment>
                        );
                      })}
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Folders ({childFolderNodes.length})</span>
                    </span>
                  )}
                </div>

                {childFolderNodes.length > 0 && (
                  <button
                    type="button"
                    data-testid="toggle-subfolder-notes-btn"
                    onClick={() => setIncludeSubfolderNotes((v) => !v)}
                    className={`shrink-0 min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${
                      includeSubfolderNotes
                        ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                        : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {includeSubfolderNotes ? 'By Folder' : 'All Notes'}
                  </button>
                )}
              </div>

              {childFolderNodes.length > 0 && !includeSubfolderNotes && (
                <div className="lg:hidden divide-y divide-[var(--vade-border-subtle)]/70 eink:divide-black/25 eink-dark:divide-white/25">
                  {childFolderNodes.map((node) => (
                    <button
                      key={node.folder.id}
                      type="button"
                      data-testid={`folder-row-${node.folder.id}`}
                      onClick={() => {
                        setActiveFolderId(node.folder.id);
                        setExpandedFolderIds((prev) => new Set(prev).add(node.folder.id));
                      }}
                      className="w-full min-h-[48px] px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[var(--vade-surface-hover)] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0 flex-1">
                        <Folder
                          className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                          {node.folder.name}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                        {node.children.length > 0 && (
                          <span>{node.children.length} dir ·</span>
                        )}
                        <span>{node.recursiveNoteCount}</span>
                        <ChevronRight className="w-4 h-4 opacity-70" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Notes List — Natural scroll on Mobile, bounded rail scroll on Desktop */}
          <div className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 lg:max-h-[480px] lg:overflow-y-auto lg:overscroll-contain">
            {filteredNotes.length === 0 ? (
              isFolderNavActive && childFolderNodes.length > 0 && !includeSubfolderNotes ? (
                <div className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => setIncludeSubfolderNotes(true)}
                    className="text-xs font-medium text-[var(--vade-accent-text)] hover:underline"
                  >
                    Show all notes across {childFolderNodes.length}{' '}
                    {childFolderNodes.length === 1 ? 'subfolder' : 'subfolders'}
                  </button>
                </div>
              ) : (
                <div className="p-6 text-center space-y-2.5">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                    {notes.length === 0 ? 'Start your personal study vault' : 'No matching notes'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                    {notes.length === 0
                      ? 'Capture clinical findings, link thoughts with [[Wikilinks]], or open today’s Daily Study Log.'
                      : 'Try clearing a folder, notebook, or #tag filter.'}
                  </p>
                </div>
              )
            ) : (
              <>
                {visibleNotes.map((note) => {
                  const isSelected = activeNote?.id === note.id;
                  const nb = note.notebookId ? notebooksById.get(note.notebookId) : undefined;
                  const meta = nb ? STUDY_NOTEBOOK_COLOR_META[nb.color] : null;
                  const folderPathLabel = note.folderId
                    ? getFolderBreadcrumbPath(note.folderId, folders).join(' / ')
                    : '';
                  const cleanPreview = stripObsidianMarkdownForPreview(note.content, 115);
                  return (
                    <button
                      key={note.id}
                      type="button"
                      data-testid={`study-note-list-item-${note.id}`}
                      onClick={() => openExistingNoteInReadMode(note.id)}
                      className={`w-full min-h-[68px] px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                        isSelected
                          ? 'lg:bg-[var(--vade-accent-soft)] lg:eink:bg-neutral-100 lg:eink-dark:bg-neutral-900 hover:bg-[var(--vade-surface-hover)]'
                          : 'hover:bg-[var(--vade-surface-hover)]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <span className="inline-flex items-center gap-2 min-w-0">
                            {meta && (
                              <span
                                className="w-2 h-2 rounded-full shrink-0 border border-black/20"
                                style={{ backgroundColor: meta.swatchHex }}
                                aria-hidden="true"
                              />
                            )}
                            <span className="text-sm lg:text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                              {note.title || 'Untitled Note'}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                            {note.pinned && <Pin className="w-3 h-3" aria-label="Pinned" />}
                            {new Date(note.updatedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        {cleanPreview && (
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1">
                            {cleanPreview}
                          </p>
                        )}
                        {(nb || folderPathLabel || note.tags.length > 0 || note.bookCitations.length > 0) && (
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono-num text-slate-400 dark:text-slate-500 truncate">
                            {nb && <span className="shrink-0">{nb.name}</span>}
                            {folderPathLabel && (
                              <span className="inline-flex items-center gap-1 truncate">
                                {nb ? '· ' : ''}
                                {folderPathLabel}
                              </span>
                            )}
                            {note.tags.length > 0 && (
                              <span className="truncate">
                                {nb || folderPathLabel ? '· ' : ''}
                                {note.tags
                                  .slice(0, 3)
                                  .map((t) => `#${t}`)
                                  .join(' ')}
                              </span>
                            )}
                            {note.bookCitations.length > 0 && (
                              <span className="shrink-0">
                                {nb || folderPathLabel || note.tags.length > 0 ? '· ' : ''}
                                {note.bookCitations.length}{' '}
                                {note.bookCitations.length === 1 ? 'citation' : 'citations'}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white shrink-0 lg:hidden"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                {filteredNotes.length > visibleNotesLimit && (
                  <div className="p-3 text-center">
                    <button
                      type="button"
                      data-testid="study-notes-show-more-btn"
                      onClick={() => setVisibleNotesLimit((prev) => prev + VISIBLE_NOTES_PAGE_SIZE)}
                      className="vade-btn-secondary w-full justify-center min-h-[44px] text-xs"
                    >
                      Show more notes ({filteredNotes.length - visibleNotesLimit} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </aside>

        {/* RIGHT CANVAS (Desktop Split) / FULL-SCREEN NOTE SURFACE (Mobile) */}
        <section
          aria-label="Study note workspace"
          className={
            mobilePane === 'browse'
              ? 'hidden lg:block rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-6 min-w-0'
              : isMobileNoteOpen
                ? 'fixed inset-0 z-30 flex flex-col bg-[var(--vade-surface-canvas)] eink:bg-white eink-dark:bg-black lg:static lg:z-auto lg:rounded-2xl lg:bg-[var(--vade-surface-card)] lg:border lg:border-[var(--vade-border)] lg:eink:border-[1.5px] lg:eink:border-black lg:eink-dark:border-[1.5px] lg:eink-dark:border-white lg:p-6 min-w-0'
                : 'block rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 sm:p-6 min-w-0'
          }
        >
          {!activeNote ? (
            <div className="py-12 text-center space-y-3 max-w-md mx-auto">
              <NotebookPen
                className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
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
                  className="vade-btn-secondary border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]"
                >
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                  <span>Open Today&apos;s Log</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateNote()}
                  className="vade-btn-primary"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Create First Note</span>
                </button>
              </div>
            </div>
          ) : (
            <div className={isMobileNoteOpen ? 'flex flex-col flex-1 min-h-0' : 'space-y-4'}>
              {/* TOP NOTE BAR */}
              <div
                className={
                  isMobileNoteOpen
                    ? 'shrink-0 pt-safe px-3 py-2 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-2'
                    : 'flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white'
                }
              >
                {/* Left: Mobile Back + Quiet Scope / Desktop Placement */}
                <div
                  className={`flex items-center gap-1.5 min-w-0 ${
                    isMobileNoteOpen ? 'order-1 shrink-0 mr-auto' : ''
                  }`}
                >
                  <button
                    type="button"
                    data-testid="study-note-back-to-list-btn"
                    onClick={() => {
                      if (isEditingNote) {
                        onSaveNoteImmediate(activeNote);
                      }
                      setAutocompleteTrigger(null);
                      setMobilePane('browse');
                    }}
                    aria-label="Back to study notes list"
                    className="lg:hidden vade-btn-ghost shrink-0 -ml-2 !px-2.5 sm:!px-3 text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Notes</span>
                  </button>

                  {noteHistoryIds.length > 0 && (
                    <button
                      type="button"
                      data-testid="study-note-nav-back-btn"
                      onClick={handleNavigateBackNote}
                      title="Back to previous linked note"
                      aria-label="Back to previous linked note"
                      className="vade-btn-secondary !min-h-[34px] !px-2.5 sm:!px-3 text-xs shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                  )}

                  {isMobileNoteOpen && saveState !== 'idle' && (
                    <span className="hidden sm:inline lg:hidden font-mono-num text-[11px] text-slate-400 dark:text-slate-500 truncate">
                      {saveState === 'saving' ? 'Saving…' : 'Saved'}
                    </span>
                  )}

                  {/* Desktop Inline Notebook / Folder placement */}
                  <div className="hidden lg:flex items-center gap-2 min-w-0">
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
                      className="min-h-[36px] max-w-[125px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate"
                    >
                      <option value="">Unfiled</option>
                      {notebooks.map((nb) => (
                        <option key={nb.id} value={nb.id}>
                          {nb.name}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Assign folder"
                      value={activeNote.folderId ?? ''}
                      onChange={(e) =>
                        handleUpdateActiveNote({ folderId: e.target.value || undefined }, true)
                      }
                      className="min-h-[36px] max-w-[125px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate"
                    >
                      <option value="">No Folder</option>
                      {availableFoldersForActiveNote.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.pathLabel}
                        </option>
                      ))}
                    </select>

                    {saveState !== 'idle' && (
                      <span className="font-mono-num text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                        {saveState === 'saving' ? 'Saving…' : 'Saved'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right utilities + Mode switcher + Overflow (two-row clean layout on <640px phones, inline on sm+) */}
                <div
                  className={
                    isMobileNoteOpen
                      ? 'contents sm:flex sm:items-center sm:gap-2 sm:shrink-0'
                      : 'flex flex-wrap items-center gap-1.5 shrink-0'
                  }
                >
                <div
                  className={`flex items-center gap-2 sm:gap-1.5 shrink-0 ${
                    isMobileNoteOpen ? 'order-2' : ''
                  }`}
                >
                  {noteOutline.length > 0 && (
                    <div ref={outlineMenuRef} className="relative">
                      <button
                        type="button"
                        data-testid="study-note-outline-btn"
                        onClick={() => setShowOutlineMenu((v) => !v)}
                        aria-expanded={showOutlineMenu}
                        aria-haspopup="menu"
                        aria-label="Note headings outline"
                        title="Note outline"
                        className={`vade-icon-btn xl:w-auto xl:px-3 xl:gap-1.5 text-xs font-medium ${
                          showOutlineMenu
                            ? 'bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                            : ''
                        }`}
                      >
                        <ListTree className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="hidden xl:inline">Outline</span>
                      </button>

                      {showOutlineMenu && (
                        <div
                          role="menu"
                          data-testid="study-note-outline-menu"
                          aria-label="Headings in this note"
                          className="absolute right-0 top-full mt-1.5 z-50 w-[min(16rem,calc(100vw-2rem))] max-h-72 overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1.5 divide-y divide-[var(--vade-border-subtle)]/60"
                        >
                          {noteOutline.map((item) => (
                            <button
                              key={`${item.lineIndex}-${item.domId}`}
                              type="button"
                              role="menuitem"
                              onClick={() => handleSelectOutlineItem(item, false)}
                              style={{ paddingLeft: `${Math.min(item.depth - 1, 3) * 12 + 12}px` }}
                              className="w-full min-h-[38px] pr-3 py-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2"
                            >
                              <span
                                className={`truncate ${
                                  item.depth === 1
                                    ? 'font-semibold'
                                    : item.depth === 2
                                      ? 'font-medium'
                                      : 'opacity-85'
                                }`}
                              >
                                {item.text}
                              </span>
                              <span className="font-mono-num text-[10px] text-slate-400 shrink-0">
                                H{item.depth}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    data-testid="study-note-find-toggle-btn"
                    onClick={() => {
                      setFindBarOpen((prev) => {
                        const next = !prev;
                        if (next) {
                          window.setTimeout(() => {
                            findInputRef.current?.focus();
                            findInputRef.current?.select();
                          }, 20);
                        }
                        return next;
                      });
                    }}
                    aria-pressed={findBarOpen}
                    aria-label="Find in note"
                    title="Find in note (Ctrl+F)"
                    className={`hidden sm:inline-flex vade-icon-btn ${
                      findBarOpen
                        ? 'bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                        : ''
                    }`}
                  >
                    <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  {onCreateFlashcardFromNote && (
                    <button
                      type="button"
                      data-testid="study-note-quick-card-btn"
                      onClick={handleCreateFlashcardFromActiveNote}
                      title="Create flashcard or Smart Cloze from this note"
                      className="hidden lg:inline-flex vade-btn-secondary !min-h-[36px] !px-3 text-xs text-[var(--vade-accent-text)]"
                    >
                      <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>+ Card</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleTopListenButtonClick}
                    data-testid="study-note-tts-btn"
                    aria-label={
                      isFollowingOrSpeaking
                        ? 'Pause Follow & Listen'
                        : 'Open Follow & Listen bar and read aloud'
                    }
                    title="Follow & Listen"
                    className={`vade-icon-btn sm:w-auto sm:px-3 sm:gap-1.5 text-xs font-medium ${
                      noteDockOpen || isSpeakingThisNote
                        ? 'bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                        : ''
                    }`}
                  >
                    {isFollowingOrSpeaking ? (
                      <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : isSpeakingThisNote ? (
                      <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {isSpeechActive
                        ? 'Pause'
                        : pacerIsPlaying
                          ? 'Following'
                          : isSpeakingThisNote
                            ? 'Resume'
                            : 'Listen'}
                    </span>
                  </button>

                  {isSpeakingThisNote && (
                    <button
                      type="button"
                      onClick={handleStopNoteSpeech}
                      aria-label="Stop note read aloud"
                      className="vade-icon-btn"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                  )}

                  {/* Typography & Note Card Style button */}
                  <button
                    type="button"
                    data-testid="study-note-read-style-btn"
                    onClick={() => setAppearanceOpen(true)}
                    aria-label="Note typography, spacing, and card style"
                    title="Note typography & card style"
                    className="vade-icon-btn sm:w-auto sm:px-2.5 sm:gap-1.5 text-xs font-medium"
                  >
                    <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden xl:inline">Style</span>
                  </button>
                </div>

                  {/* Universal Segmented Mode Switcher: Read | Split | Edit */}
                  <div
                    role="tablist"
                    aria-label="Note view mode"
                    className={`${
                      isMobileNoteOpen
                        ? 'order-4 sm:order-3 w-full sm:w-auto grid sm:inline-grid'
                        : 'inline-grid'
                    } grid-cols-3 vade-segmented-track gap-0.5 shrink-0`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={effectiveNoteMode === 'read'}
                      data-testid="study-note-mode-read-btn"
                      onClick={handleDoneEditing}
                      className={`w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${
                        effectiveNoteMode === 'read'
                          ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Read</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={effectiveNoteMode === 'split'}
                      data-testid="study-note-mode-split-btn"
                      onClick={() => handleEnterEditMode('split')}
                      className={`w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${
                        effectiveNoteMode === 'split'
                          ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Split</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={effectiveNoteMode === 'edit'}
                      data-testid="study-note-mode-edit-btn"
                      onClick={() => handleEnterEditMode('edit')}
                      className={`w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${
                        effectiveNoteMode === 'edit'
                          ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="study-note-overflow-btn"
                    onClick={() => setShowOverflowSheet(true)}
                    aria-label="More note actions and options"
                    title="More note actions"
                    className={`vade-icon-btn ${isMobileNoteOpen ? 'order-3 sm:order-4' : ''}`}
                  >
                    <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* INLINE FIND-IN-NOTE BAR */}
              {findBarOpen && (
                <div
                  data-testid="study-note-find-bar"
                  className={`${
                    isMobileNoteOpen ? 'px-3 py-2 border-b' : 'px-3 py-2 rounded-xl border'
                  } border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black flex items-center gap-2`}
                >
                  <Search
                    className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    ref={findInputRef}
                    type="text"
                    value={findQuery}
                    onChange={(e) => setFindQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleJumpFindMatch(findMatchIdx + (e.shiftKey ? -1 : 1));
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setFindBarOpen(false);
                      }
                    }}
                    placeholder="Find in this note..."
                    aria-label="Find text in current note"
                    data-testid="study-note-find-input"
                    className="vade-borderless-input flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap">
                    {findQuery.trim()
                      ? findMatches.length > 0
                        ? `${Math.min(findMatchIdx + 1, findMatches.length)}/${findMatches.length}`
                        : '0 matches'
                      : ''}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      data-testid="study-note-find-prev"
                      disabled={findMatches.length === 0}
                      onClick={() => handleJumpFindMatch(findMatchIdx - 1)}
                      aria-label="Previous match"
                      className="vade-icon-btn !w-8 !h-8"
                    >
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      data-testid="study-note-find-next"
                      disabled={findMatches.length === 0}
                      onClick={() => handleJumpFindMatch(findMatchIdx + 1)}
                      aria-label="Next match"
                      className="vade-icon-btn !w-8 !h-8"
                    >
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFindBarOpen(false)}
                      aria-label="Close find bar"
                      className="vade-icon-btn !w-8 !h-8"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCROLLABLE NOTE CONTENT BODY + VIEWPORT-ANCHORED READING RULER (MOBILE) */}
              <div
                className={
                  isMobileNoteOpen
                    ? 'relative flex-1 min-h-0 flex flex-col overflow-hidden'
                    : 'min-w-0'
                }
              >
                <div
                  style={
                    isMobileNoteOpen && bottomInset > 0
                      ? {
                          paddingBottom: `${
                            bottomInset + (isEditingNote ? 88 : isNoteDockActive ? 104 : 28)
                          }px`,
                        }
                      : undefined
                  }
                  className={
                    isMobileNoteOpen
                      ? `flex-1 overflow-y-auto overscroll-contain ${
                          isEditingNote
                            ? 'pb-24'
                            : isNoteDockActive
                              ? 'pb-28'
                              : 'pb-12'
                        }`
                      : `space-y-4 ${isNoteDockActive ? 'pb-24' : ''}`
                  }
                >
                <div
                  className={
                    isMobileNoteOpen ? 'mx-auto max-w-[70ch] px-4 sm:px-6 pt-5 space-y-5' : 'space-y-4'
                  }
                >
                  {/* Title + Quiet Zero-Pill Typographic Metadata Row */}
                  <div>
                    {isEditingNote ? (
                      <input
                        ref={titleInputRef}
                        type="text"
                        value={activeNote.title}
                        onChange={(e) =>
                          handleUpdateActiveNote({ title: e.target.value }, false)
                        }
                        placeholder="Note title..."
                        aria-label="Study note title"
                        data-testid="study-note-title-input"
                        className="vade-borderless-input w-full bg-transparent font-display text-2xl sm:text-[1.65rem] font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-slate-400 border-b border-transparent focus:border-[var(--vade-accent-border)] pb-1 transition-colors focus:outline-hidden focus-visible:outline-none"
                      />
                    ) : (
                      <h1
                        data-testid="study-note-read-title"
                        className="font-display text-2xl sm:text-[1.65rem] font-semibold leading-tight text-[var(--vade-ink)] eink:text-black eink-dark:text-white"
                      >
                        {activeNote.title || 'Untitled Note'}
                      </h1>
                    )}

                    <div className="mt-1.5 text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {activeNotebookMeta && (
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                            style={{
                              backgroundColor:
                                STUDY_NOTEBOOK_COLOR_META[activeNotebookMeta.color].swatchHex,
                            }}
                            aria-hidden="true"
                          />
                          <span>{activeNotebookMeta.name}</span>
                        </span>
                      )}
                      {activeFolderLabel && (
                        <span>
                          {activeNotebookMeta ? '· ' : ''}
                          {activeFolderLabel}
                        </span>
                      )}
                      <span>
                        {activeNotebookMeta || activeFolderLabel ? '· ' : ''}
                        Updated{' '}
                        {new Date(activeNote.updatedAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span>· {wordCount} words</span>
                      {activeNote.tags.length > 0 && (
                        <span>· {activeNote.tags.map((t) => `#${t}`).join(' ')}</span>
                      )}
                    </div>
                  </div>

                  {/* READ MODE OR EDIT/SPLIT MODE SURFACE */}
                  {effectiveNoteMode === 'read' ? (
                    <div
                      ref={readPreviewRef}
                      data-testid="study-note-preview"
                      data-paper-mode={toPaperMode(displayTheme)}
                      data-bionic-dim={bionicConfig.dimSuffix ? 'true' : 'false'}
                      className="relative min-h-[220px]"
                    >
                      <NoteStyledCanvas
                        appearance={effectiveNoteAppearance}
                        headerLabel={activeNotebookMeta?.name}
                        headerMeta={activeFolderLabel || `${wordCount} words`}
                      >
                        {activeNote.content.trim() ? (
                          <MarkdownRichText
                            key={activeNote.id}
                            text={activeNote.content}
                            variant="default"
                            displayTheme={displayTheme}
                            noteMediaList={noteMediaMeta}
                            noteFolderSegments={activeFolderSegments}
                            onRelinkMissingMedia={
                              onSaveNoteMediaAsset ? handleRelinkMissingMedia : undefined
                            }
                            onImportMediaPdfToLibrary={onImportMediaPdfToLibrary}
                            bionicConfig={bionicConfig}
                            resolveEmbedNote={resolveEmbedNoteForReader}
                            wordPacerEnabled={isNoteDockActive && !focusReadOpen}
                            pacerPageNumber={1}
                            pacerCursorStore={pacerCursorStore}
                            pacerChunkSize={pacerConfig.chunkSize}
                            isEinkMode={displayTheme === 'eink' || displayTheme === 'eink-dark'}
                            onPacerWordsChange={
                              focusReadOpen ? undefined : handleNotePacerWordsChange
                            }
                            onPacerSelectWord={handleNoteSelectWord}
                            wikilinkExists={(target) =>
                              linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target))
                            }
                            onToggleTaskLine={handleToggleChecklistAtLine}
                            onWikilinkClick={(target) => handleOpenOrCreateWikilinkTarget(target)}
                            onTagClick={(tag) => {
                              setActiveTag(tag);
                              setMobilePane('browse');
                            }}
                            onBookCitationClick={(bookId, pageNumber, topicId) =>
                              onOpenLocation(bookId, pageNumber, topicId)
                            }
                            highlightQuery={findBarOpen ? findQuery : ''}
                            activeHighlightIndex={findMatchIdx}
                          />
                        ) : (
                          <div className="py-8 border-t border-b border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 text-center space-y-4">
                            <p className="text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                              This note is blank. Start writing in Markdown, use <code className="font-mono-num">/</code> for commands, or pick a clinical template.
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEnterEditMode('edit')}
                                className="vade-btn-primary"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Start Writing</span>
                              </button>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                              {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                                <button
                                  key={tpl.id}
                                  type="button"
                                  data-testid={`blank-note-template-${tpl.id}`}
                                  onClick={() => handleApplyTemplateToActiveNote(tpl)}
                                  className="vade-btn-secondary !min-h-[34px] !px-3 !py-1.5 text-xs"
                                >
                                  {tpl.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </NoteStyledCanvas>

                      {rulerConfig.enabled && !isMobileNoteOpen && (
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
                  ) : (
                    <div className="space-y-3">
                      {/* Desktop Inline Docked Toolbar (Mobile renders fixed at bottom above keyboard) */}
                      {isDesktopSplit && (
                        <StudyNoteDockedToolbar
                          canUndo={canUndo}
                          canRedo={canRedo}
                          onUndo={handleUndoEdit}
                          onRedo={handleRedoEdit}
                          onFormat={handleApplyMarkdownEdit}
                          activeFormats={activeFormats}
                          onInsertCalloutPreset={handleInsertCalloutPreset}
                          onOpenCalloutPicker={handleOpenCalloutPicker}
                          onOpenTableBuilder={handleOpenTableBuilder}
                          onOpenTemplates={() => setTemplatesModalOpen(true)}
                          onOpenAppearance={() => setAppearanceOpen(true)}
                          onInsertWikilink={handleInsertWikilinkFromToolbar}
                          onInsertBookCitation={() => setShowCitePicker(true)}
                          onInsertHighlight={() => setShowHighlightPicker(true)}
                          onInsertMedia={
                            onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : undefined
                          }
                          dockedOnMobile={false}
                        />
                      )}

                      <div
                        className={
                          effectiveNoteMode === 'split'
                            ? 'grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 items-start'
                            : ''
                        }
                      >
                        <div
                          className={`relative rounded-xl transition-colors ${
                            isDraggingMedia
                              ? 'ring-2 ring-[var(--vade-accent)] bg-[var(--vade-accent-soft)]/35'
                              : ''
                          }`}
                          onDragOver={(e) => {
                            if (!onSaveNoteMediaAsset) return;
                            if (e.dataTransfer?.types?.includes('Files')) {
                              e.preventDefault();
                              setIsDraggingMedia(true);
                            }
                          }}
                          onDragLeave={(e) => {
                            if (
                              e.currentTarget === e.target ||
                              !e.currentTarget.contains(e.relatedTarget as Node)
                            ) {
                              setIsDraggingMedia(false);
                            }
                          }}
                          onDrop={(e) => {
                            setIsDraggingMedia(false);
                            if (!onSaveNoteMediaAsset) return;
                            const files = e.dataTransfer?.files;
                            if (files && files.length > 0) {
                              e.preventDefault();
                              void handleAttachMediaFiles(files);
                            }
                          }}
                        >
                          <textarea
                            ref={textareaRef}
                            {...PROSE_IME_PROPS}
                            value={activeNote.content}
                            onChange={(e) =>
                              handleTextareaChange(
                                e.target.value,
                                e.target.selectionStart,
                                e.target.selectionEnd
                              )
                            }
                            onPaste={(e) => {
                              if (!onSaveNoteMediaAsset) return;
                              const dt = e.clipboardData;
                              if (!dt) return;
                              const pastedFiles: File[] = [];
                              if (dt.files && dt.files.length > 0) {
                                for (let i = 0; i < dt.files.length; i++) {
                                  const f = dt.files[i];
                                  if (f && classifyNoteMediaFile(f.name, f.type)) {
                                    pastedFiles.push(f);
                                  }
                                }
                              } else if (dt.items && dt.items.length > 0) {
                                for (let i = 0; i < dt.items.length; i++) {
                                  const item = dt.items[i];
                                  if (item.kind === 'file') {
                                    const f = item.getAsFile();
                                    if (f && classifyNoteMediaFile(f.name, f.type)) {
                                      pastedFiles.push(f);
                                    }
                                  }
                                }
                              }
                              if (pastedFiles.length > 0) {
                                e.preventDefault();
                                void handleAttachMediaFiles(pastedFiles);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (autocompleteTrigger && autocompleteOptions.length > 0) {
                                if (e.key === 'ArrowDown') {
                                  e.preventDefault();
                                  setAutocompleteIdx((i) => (i + 1) % autocompleteOptions.length);
                                  return;
                                }
                                if (e.key === 'ArrowUp') {
                                  e.preventDefault();
                                  setAutocompleteIdx(
                                    (i) =>
                                      (i - 1 + autocompleteOptions.length) %
                                      autocompleteOptions.length
                                  );
                                  return;
                                }
                                if (e.key === 'Enter' || e.key === 'Tab') {
                                  e.preventDefault();
                                  const chosen =
                                    autocompleteOptions[autocompleteIdx] ?? autocompleteOptions[0];
                                  if (chosen) handleCommitAutocompleteSelection(chosen);
                                  return;
                                }
                                if (e.key === 'Escape') {
                                  e.preventDefault();
                                  setAutocompleteTrigger(null);
                                  return;
                                }
                              }

                              if (slashTrigger && slashOptions.length > 0) {
                                if (e.key === 'ArrowDown') {
                                  e.preventDefault();
                                  setSlashIdx((i) => (i + 1) % slashOptions.length);
                                  return;
                                }
                                if (e.key === 'ArrowUp') {
                                  e.preventDefault();
                                  setSlashIdx(
                                    (i) => (i - 1 + slashOptions.length) % slashOptions.length
                                  );
                                  return;
                                }
                                if (e.key === 'Enter' || e.key === 'Tab') {
                                  e.preventDefault();
                                  const chosen = slashOptions[slashIdx] ?? slashOptions[0];
                                  if (chosen) handleCommitSlashCommand(chosen);
                                  return;
                                }
                                if (e.key === 'Escape') {
                                  e.preventDefault();
                                  setSlashTrigger(null);
                                  return;
                                }
                              }

                              if ((e.metaKey || e.ctrlKey) && !e.altKey) {
                                const k = e.key.toLowerCase();
                                if (k === 'z') {
                                  e.preventDefault();
                                  if (e.shiftKey) handleRedoEdit();
                                  else handleUndoEdit();
                                } else if (k === 'y') {
                                  e.preventDefault();
                                  handleRedoEdit();
                                } else if (k === 'b') {
                                  e.preventDefault();
                                  handleApplyMarkdownEdit('bold');
                                } else if (k === 'i') {
                                  e.preventDefault();
                                  handleApplyMarkdownEdit('italic');
                                }
                              }
                            }}
                            onKeyUp={(e) => {
                              setCursorRange({
                                start: e.currentTarget.selectionStart ?? e.currentTarget.value.length,
                                end: e.currentTarget.selectionEnd ?? e.currentTarget.value.length,
                              });
                              if (
                                (autocompleteTrigger || slashTrigger) &&
                                (e.key === 'ArrowDown' ||
                                  e.key === 'ArrowUp' ||
                                  e.key === 'Enter' ||
                                  e.key === 'Tab' ||
                                  e.key === 'Escape')
                              ) {
                                return;
                              }
                              const pos =
                                e.currentTarget.selectionStart ?? e.currentTarget.value.length;
                              const nextAuto = detectEditorAutocompleteTrigger(
                                e.currentTarget.value,
                                pos
                              );
                              setAutocompleteTrigger(nextAuto);
                              setSlashTrigger(
                                nextAuto ? null : detectSlashCommandTrigger(e.currentTarget.value, pos)
                              );
                            }}
                            onSelect={(e) => {
                              setCursorRange({
                                start: e.currentTarget.selectionStart ?? 0,
                                end: e.currentTarget.selectionEnd ?? 0,
                              });
                            }}
                            onScroll={handleSplitEditorScroll}
                            onBlur={() => {
                              onSaveNoteImmediate(activeNote);
                              markSavedFeedback(true);
                              window.setTimeout(() => {
                                setAutocompleteTrigger(null);
                                setSlashTrigger(null);
                              }, 160);
                            }}
                            placeholder="Write study pearls, checklists (- [ ]), or tables in Markdown. Type / for commands & templates, [[ to link, or # for tags..."
                            aria-label="Study note Markdown content"
                            data-testid="study-note-body-textarea"
                            rows={
                              isMobileNoteOpen
                                ? effectiveNoteMode === 'split'
                                  ? 8
                                  : 14
                                : effectiveNoteMode === 'split'
                                  ? 16
                                  : 13
                            }
                            className={`w-full text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-none focus-visible:outline-none ${
                              effectiveNoteAppearance.fontPreset === 'mono'
                                ? '[font-family:var(--font-mono)]'
                                : ''
                            } ${
                              isMobileNoteOpen
                                ? effectiveNoteMode === 'split'
                                  ? 'min-h-[26dvh] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 resize-y'
                                  : 'vade-borderless-input min-h-[42dvh] bg-transparent border-0 p-0 resize-none'
                                : effectiveNoteMode === 'split'
                                  ? 'min-h-[380px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y'
                                  : 'min-h-[280px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y'
                            }`}
                          />

                          {/* Live [[Wikilink]] & #Tag Autocomplete Popover */}
                          {autocompleteTrigger && (
                            <div
                              data-testid="wikilink-autocomplete-menu"
                              role="listbox"
                              aria-label={
                                autocompleteTrigger.kind === 'wikilink'
                                  ? 'Note link suggestions'
                                  : 'Tag suggestions'
                              }
                              style={
                                isMobileNoteOpen
                                  ? { bottom: `${(bottomInset || 0) + 54}px` }
                                  : undefined
                              }
                              className={
                                isMobileNoteOpen
                                  ? 'fixed left-2 right-2 z-40 max-h-[205px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]'
                                  : 'sticky bottom-2 z-30 mt-2 max-h-[220px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]'
                              }
                            >
                              {autocompleteOptions.length > 0 ? (
                                autocompleteOptions.map((opt, idx) => {
                                  const selected = idx === autocompleteIdx;
                                  return (
                                    <button
                                      key={opt.key}
                                      type="button"
                                      role="option"
                                      aria-selected={selected}
                                      onMouseEnter={() => setAutocompleteIdx(idx)}
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleCommitAutocompleteSelection(opt);
                                      }}
                                      className={`w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs transition-colors ${
                                        selected
                                          ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                                          : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                                      } ${opt.isCreate ? 'font-semibold' : ''}`}
                                    >
                                      <span className="inline-flex items-center gap-2 min-w-0">
                                        {opt.isCreate ? (
                                          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                        ) : opt.kind === 'tag' ? (
                                          <Hash className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                                        ) : null}
                                        <span className="truncate">{opt.label}</span>
                                      </span>
                                      <span className="text-[11px] font-mono-num opacity-70 shrink-0">
                                        {opt.sublabel}
                                      </span>
                                    </button>
                                  );
                                })
                              ) : (
                                <p className="px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                                  {autocompleteTrigger.kind === 'wikilink'
                                    ? 'Type a note title to link or create a new note...'
                                    : 'Type a tag name (e.g. #airway)...'}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Live / Slash Commands & Callout Presets Menu */}
                          {!autocompleteTrigger && slashTrigger && (
                            <div
                              data-testid="slash-command-menu"
                              role="listbox"
                              aria-label="Slash commands and clinical templates"
                              style={
                                isMobileNoteOpen
                                  ? { bottom: `${(bottomInset || 0) + 54}px` }
                                  : undefined
                              }
                              className={
                                isMobileNoteOpen
                                  ? 'fixed left-2 right-2 z-40 max-h-[225px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]'
                                  : 'sticky bottom-2 z-30 mt-2 max-h-[240px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]'
                              }
                            >
                              {slashOptions.length > 0 ? (
                                slashOptions.map((cmd, idx) => {
                                  const selected = idx === slashIdx;
                                  return (
                                    <button
                                      key={cmd.id}
                                      type="button"
                                      role="option"
                                      aria-selected={selected}
                                      data-testid={`slash-cmd-${cmd.id}`}
                                      onMouseEnter={() => setSlashIdx(idx)}
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleCommitSlashCommand(cmd);
                                      }}
                                      className={`w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs transition-colors ${
                                        selected
                                          ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                                          : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                                      }`}
                                    >
                                      <span className="truncate font-medium">{cmd.label}</span>
                                      <span className="text-[11px] font-mono-num opacity-70 shrink-0">
                                        {cmd.sublabel}
                                      </span>
                                    </button>
                                  );
                                })
                              ) : (
                                <p className="px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                                  No matching slash commands for &ldquo;/{slashTrigger.query}&rdquo;
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {effectiveNoteMode === 'split' && (
                          <div
                            ref={readPreviewRef}
                            data-testid="study-note-split-preview"
                            data-paper-mode={toPaperMode(displayTheme)}
                            data-bionic-dim={bionicConfig.dimSuffix ? 'true' : 'false'}
                            className="min-h-[220px] lg:min-h-[380px] max-h-[44dvh] lg:max-h-[68vh] overflow-y-auto overscroll-contain rounded-xl border border-[var(--vade-border-subtle)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-canvas)]/55 dark:bg-[#0D1116]/75 eink:bg-white eink-dark:bg-black p-3.5 sm:p-4"
                          >
                            <NoteStyledCanvas
                              appearance={effectiveNoteAppearance}
                              compact={!isDesktopSplit}
                              headerLabel={activeNotebookMeta?.name}
                              headerMeta={activeFolderLabel ?? undefined}
                            >
                              {activeNote.content.trim() ? (
                                <MarkdownRichText
                                  key={activeNote.id}
                                  text={activeNote.content}
                                  variant="default"
                                  displayTheme={displayTheme}
                                  noteMediaList={noteMediaMeta}
                                  noteFolderSegments={activeFolderSegments}
                                  onRelinkMissingMedia={
                                    onSaveNoteMediaAsset ? handleRelinkMissingMedia : undefined
                                  }
                                  onImportMediaPdfToLibrary={onImportMediaPdfToLibrary}
                                  bionicConfig={bionicConfig}
                                  resolveEmbedNote={resolveEmbedNoteForReader}
                                  isEinkMode={
                                    displayTheme === 'eink' || displayTheme === 'eink-dark'
                                  }
                                  wikilinkExists={(target) =>
                                    linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target))
                                  }
                                  onToggleTaskLine={handleToggleChecklistAtLine}
                                  onWikilinkClick={(target) =>
                                    handleOpenOrCreateWikilinkTarget(target)
                                  }
                                  onTagClick={(tag) => setActiveTag(tag)}
                                  onBookCitationClick={(bookId, pageNumber, topicId) =>
                                    onOpenLocation(bookId, pageNumber, topicId)
                                  }
                                  highlightQuery={findBarOpen ? findQuery : ''}
                                  activeHighlightIndex={findMatchIdx}
                                />
                              ) : (
                                <p className="text-xs italic text-slate-400 dark:text-slate-500">
                                  Live Markdown, MathJax, tables, and callouts render here as you write.
                                </p>
                              )}
                            </NoteStyledCanvas>
                          </div>
                        )}
                      </div>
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
                    onOpenNoteById={(noteId) =>
                      openExistingNoteInReadMode(noteId, { pushHistory: true })
                    }
                  />
                </div>
              </div>
              {rulerConfig.enabled && isMobileNoteOpen && effectiveNoteMode === 'read' && (
                <ReaderFocusRuler
                  config={rulerConfig}
                  paperMode={toPaperMode(displayTheme)}
                  readerHandedness={readerHandedness}
                  reflowMode={true}
                  zoom={1}
                  reflowMetrics={{ fontSize: 15, lineHeight: 1.65 }}
                  topInset={8}
                  bottomInset={isNoteDockActive ? 92 : 16}
                  onChangeConfig={handleUpdateRulerConfig}
                />
              )}
              </div>

              {/* MOBILE DOCKED SINGLE-ROW FORMATTING TOOLBAR (Edit / Split Mode) */}
              {!isDesktopSplit && isEditingNote && (
                <StudyNoteDockedToolbar
                  canUndo={canUndo}
                  canRedo={canRedo}
                  onUndo={handleUndoEdit}
                  onRedo={handleRedoEdit}
                  onFormat={handleApplyMarkdownEdit}
                  activeFormats={activeFormats}
                  onInsertCalloutPreset={handleInsertCalloutPreset}
                  onOpenCalloutPicker={handleOpenCalloutPicker}
                  onOpenTableBuilder={handleOpenTableBuilder}
                  onOpenTemplates={() => setTemplatesModalOpen(true)}
                  onOpenAppearance={() => setAppearanceOpen(true)}
                  onInsertWikilink={handleInsertWikilinkFromToolbar}
                  onInsertBookCitation={() => setShowCitePicker(true)}
                  onInsertHighlight={() => setShowHighlightPicker(true)}
                  onInsertMedia={
                    onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : undefined
                  }
                  isKeyboardOpen={isKeyboardOpen}
                  bottomInset={bottomInset}
                  dockedOnMobile={true}
                />
              )}

              {/* Hidden Media Attachment Picker Input */}
              {onSaveNoteMediaAsset && (
                <input
                  ref={mediaInputRef}
                  type="file"
                  multiple
                  accept={NOTE_MEDIA_FILE_ACCEPT}
                  data-testid="study-note-media-input"
                  className="hidden"
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files && files.length > 0) {
                      void handleAttachMediaFiles(files);
                    }
                    e.target.value = '';
                  }}
                />
              )}
            </div>
          )}
        </section>
      </div>

      {/* Floating Follow & Listen Dock in Notes Read Mode */}
      {isNoteDockActive && !focusReadOpen && (
        <ReaderWordPacerDock
          config={{ ...pacerConfig, enabled: true }}
          paperMode={toPaperMode(displayTheme)}
          isPlaying={pacerIsPlaying}
          chromeVisible={false}
          activePage={1}
          totalPages={1}
          activePageWordCount={noteWordsCount}
          hasScannedNoWords={noteWordsCount === 0}
          dockMode={localSpeechPrefs.dockMode}
          speechPrefs={localSpeechPrefs}
          speechStatus={noteSpeechStatus}
          speechActiveSource={noteSpeechSource}
          onChangeDockMode={handleChangeNoteDockMode}
          onToggleSpeechPlay={handleToggleNoteSpeechPlay}
          onSpeechStepPrevWord={() => handleNoteSpeechStepWord(-1)}
          onSpeechStepNextWord={() => handleNoteSpeechStepWord(1)}
          onSpeechStepPrevSentence={() => handleNoteSpeechStepSentence(-1)}
          onSpeechStepNextSentence={() => handleNoteSpeechStepSentence(1)}
          onSetSpeechRate={(nextRate) =>
            updateNoteSpeechPrefs((prev) => ({ ...prev, rate: clampSpeechRate(nextRate) }))
          }
          onTogglePlay={handleToggleNotePacerPlay}
          onStepPrev={() => handleStepNotePacer(-1)}
          onStepNext={() => handleStepNotePacer(1)}
          onStepPrevSentence={() => handleStepNotePacerSentence(-1)}
          onStepNextSentence={() => handleStepNotePacerSentence(1)}
          onAdjustWpm={handleAdjustNotePacerWpm}
          onCycleChunkSize={handleCycleNotePacerChunkSize}
          onSkipToNextReadablePage={() => {}}
          onClose={handleCloseNoteDock}
          contextLabel="note"
        />
      )}

      {/* Note Actions Overflow Sheet */}
      {activeNote && (
        <StudyNoteOverflowSheet
          open={showOverflowSheet}
          onClose={() => setShowOverflowSheet(false)}
          note={activeNote}
          notebooks={notebooks}
          availableFolders={availableFoldersForActiveNote}
          bionicEnabled={bionicConfig.enabled}
          rulerEnabled={rulerConfig.enabled}
          followListenOpen={noteDockOpen}
          canCreateFlashcard={Boolean(onCreateFlashcardFromNote)}
          copiedJustNow={copiedNoteId === activeNote.id}
          onChangeNotebook={(nextNbId) => {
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
          onChangeFolder={(nextFolderId) =>
            handleUpdateActiveNote({ folderId: nextFolderId }, true)
          }
          onToggleBionic={handleToggleBionicNotes}
          onToggleRuler={() =>
            handleUpdateRulerConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
          }
          onToggleFollowListen={handleToggleFollowListenDock}
          onOpenFocusRead={() => {
            setFocusHistoryIds([]);
            setFocusReadOpen(true);
          }}
          onOpenFind={() => {
            setFindBarOpen(true);
            window.setTimeout(() => {
              findInputRef.current?.focus();
              findInputRef.current?.select();
            }, 35);
          }}
          onCreateFlashcard={handleCreateFlashcardFromActiveNote}
          onTogglePin={() => handleUpdateActiveNote({ pinned: !activeNote.pinned }, true)}
          onCopyMarkdown={() => void handleCopyActiveNoteMarkdown()}
          onExportMarkdown={() => void handleExportActiveNoteMarkdown()}
          onAttachMedia={
            onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : undefined
          }
          onDeleteNote={() => {
            const toDelete = activeNote.id;
            onDeleteNote(toDelete);
            setActiveNoteId(null);
            setMobilePane('browse');
            onNotify?.({ tone: 'info', message: 'Deleted study note.' });
          }}
        />
      )}

      {/* Mobile Vault Organizer Bottom Sheet */}
      <StudyVaultDrawerSheet
        open={showVaultDrawer}
        onClose={() => setShowVaultDrawer(false)}
        notebooks={notebooks}
        folders={folders}
        folderTree={folderTree}
        tagStats={tagStats}
        totalNotesCount={notes.length}
        dailyNoteCount={dailyNoteCount}
        unfiledNoteCount={unfiledNoteCount}
        noteCountsByNotebook={noteCountsByNotebook}
        activeNotebookId={activeNotebookId}
        activeFolderId={activeFolderId}
        activeTag={activeTag}
        onSelectNotebook={(nbId) => {
          setActiveNotebookId(nbId);
          setActiveFolderId('all');
        }}
        onSelectFolder={(fldId) => setActiveFolderId(fldId)}
        onSelectTag={(tag) => setActiveTag(tag)}
        onDeleteNotebook={(nbId) => {
          onDeleteNotebook(nbId);
          if (activeNotebookId === nbId) setActiveNotebookId('all');
        }}
        showNewNotebookForm={showNewNotebookForm}
        onToggleNewNotebookForm={() => setShowNewNotebookForm((v) => !v)}
        newNotebookName={newNotebookName}
        onChangeNewNotebookName={setNewNotebookName}
        newNotebookColor={newNotebookColor}
        onChangeNewNotebookColor={setNewNotebookColor}
        onSubmitNewNotebook={handleCreateNotebookSubmit}
        showNewFolderForm={showNewFolderForm}
        newFolderParentId={newFolderParentId}
        onStartNewFolder={(parentId) => {
          setNewFolderParentId(parentId);
          setShowNewFolderForm(true);
        }}
        onCancelNewFolder={() => {
          setShowNewFolderForm(false);
          setNewFolderParentId(null);
        }}
        newFolderName={newFolderName}
        onChangeNewFolderName={setNewFolderName}
        onSubmitNewFolder={handleCreateFolderSubmit}
        renderFolderTree={renderFolderTreeNodes(folderTree, true)}
        onOpenObsidianImport={onImportVault ? () => setShowObsidianImport(true) : undefined}
        onExportVaultCollection={() => void handleExportVaultCollection()}
        onExportVaultZip={() => void handleExportVaultZip()}
        canExportNotes={notes.length > 0}
      />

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
          existingMedia={noteMediaMeta}
          onClose={() => setShowObsidianImport(false)}
          onConfirmImport={async (plan) => {
            await onImportVault(plan);
            const importedNotes = [...plan.notesToCreate, ...plan.notesToUpdate];
            const count = importedNotes.length;
            const mediaCount = plan.mediaToSave?.length ?? 0;
            const folderCount = plan.foldersToCreate.length;
            onNotify?.({
              tone: 'success',
              message:
                mediaCount > 0
                  ? `Imported ${count} note${count === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'} and ${mediaCount} attachment${mediaCount === 1 ? '' : 's'}.`
                  : folderCount > 0
                    ? `Imported ${count} note${count === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'}.`
                    : `Imported ${count} note${count === 1 ? '' : 's'} from Obsidian vault.`,
            });

            if (plan.foldersToCreate.length > 0) {
              setExpandedFolderIds((prev) => {
                const next = new Set(prev);
                for (const f of plan.foldersToCreate) next.add(f.id);
                return next;
              });
            }

            const targetNotebookIds = new Set(
              importedNotes.map((n) => n.notebookId).filter((id): id is string => Boolean(id))
            );
            if (targetNotebookIds.size === 1) {
              setActiveNotebookId(Array.from(targetNotebookIds)[0]);
            } else if (targetNotebookIds.size > 1) {
              setActiveNotebookId('all');
            }
            setActiveFolderId('all');
            setIncludeSubfolderNotes(false);

            const openedNote = plan.notesToCreate[0] ?? plan.notesToUpdate[0];
            if (openedNote && count === 1 && folderCount === 0) {
              openExistingNoteInReadMode(openedNote.id);
            } else {
              if (openedNote) {
                setActiveNoteId(openedNote.id);
                setNoteMode('read');
              }
              setMobilePane('browse');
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
          data-paper-mode={toPaperMode(displayTheme)}
          data-bionic-dim={bionicConfig.dimSuffix ? 'true' : 'false'}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--vade-surface-canvas)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white overscroll-none"
        >
          {/* Focus Read Top Bar */}
          <header className="relative px-4 sm:px-6 py-2.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md pt-safe">
            <div className="flex items-center gap-2 min-w-0">
              {focusHistoryIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const prevId = focusHistoryIds[focusHistoryIds.length - 1];
                    setFocusHistoryIds((h) => h.slice(0, -1));
                    if (prevId) setActiveNoteId(prevId);
                  }}
                  className="vade-btn-secondary min-h-[34px] px-3.5 text-xs"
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

            <div className="flex items-center gap-1.5 min-w-0 max-w-full">
              <div className="flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar min-w-0 py-1">
                {noteOutline.length > 0 && (
                  <div ref={focusOutlineMenuRef} className="relative shrink-0">
                    <button
                      type="button"
                      data-testid="study-note-focus-outline-btn"
                      onClick={() => setShowFocusOutlineMenu((v) => !v)}
                      aria-expanded={showFocusOutlineMenu}
                      aria-haspopup="menu"
                      className={
                        showFocusOutlineMenu
                          ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                          : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                      }
                    >
                      <ListTree className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Outline</span>
                    </button>
                  </div>
                )}

                {/* Font size steppers */}
                <div className="inline-flex items-center rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAdjustNoteFontSize(-1)}
                    aria-label="Decrease note font size"
                    disabled={noteFontSize <= 14}
                    className="min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40"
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
                    className="min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40"
                  >
                    A+
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleToggleBionicNotes}
                  aria-pressed={bionicConfig.enabled}
                  className={
                    bionicConfig.enabled
                      ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                      : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                  }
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
                  className={
                    rulerConfig.enabled
                      ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                      : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                  }
                >
                  <Ruler className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Ruler</span>
                </button>

                <button
                  type="button"
                  onClick={handleTopListenButtonClick}
                  aria-pressed={noteDockOpen}
                  className={
                    noteDockOpen || isSpeakingThisNote
                      ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                      : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                  }
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isSpeechActive
                      ? 'Pause'
                      : pacerIsPlaying
                        ? 'Following'
                        : isSpeakingThisNote
                          ? 'Resume'
                          : 'Listen'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAppearanceOpen(true)}
                  aria-label="Typography and card style"
                  className="vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs"
                >
                  <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Style</span>
                </button>

                {onCreateFlashcardFromNote && (
                  <button
                    type="button"
                    onClick={handleCreateFlashcardFromActiveNote}
                    className="vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs text-[var(--vade-accent-text)]"
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>+ Card</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setFocusReadOpen(false)}
                aria-label="Exit focus reading"
                data-testid="close-focus-read-btn"
                className="vade-icon-btn shrink-0 min-w-[44px] min-h-[44px]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {showFocusOutlineMenu && noteOutline.length > 0 && (
              <div
                ref={focusOutlineDropdownRef}
                role="menu"
                aria-label="Headings in this note"
                className="absolute right-4 sm:right-6 top-full mt-1.5 z-[70] w-[min(17rem,calc(100vw-2rem))] max-h-72 overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-2xl py-1.5 divide-y divide-[var(--vade-border-subtle)]/60"
              >
                {noteOutline.map((item) => (
                  <button
                    key={`focus-${item.lineIndex}-${item.domId}`}
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectOutlineItem(item, true)}
                    style={{ paddingLeft: `${Math.min(item.depth - 1, 3) * 12 + 12}px` }}
                    className="w-full min-h-[38px] pr-3 py-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2"
                  >
                    <span className="truncate">{item.text}</span>
                    <span className="font-mono-num text-[10px] text-slate-400 shrink-0">
                      H{item.depth}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </header>

          {/* Focus Read Editorial Viewport + Optional Reading Ruler */}
          <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto overscroll-contain">
            <article
              ref={focusPreviewRef}
              style={{ fontSize: `${noteFontSize}px`, lineHeight: 1.7 }}
              className={`mx-auto max-w-[74ch] px-4 sm:px-8 py-8 space-y-5 ${
                isNoteDockActive ? 'pb-32' : 'pb-24'
              }`}
            >
              <NoteStyledCanvas
                appearance={effectiveNoteAppearance}
                headerLabel={activeNotebookMeta?.name}
                headerMeta={activeFolderLabel || `${wordCount} words`}
              >
                <header className="space-y-1.5 pb-4 mb-4 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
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
                    key={activeNote.id}
                    text={activeNote.content}
                    variant="default"
                    displayTheme={displayTheme}
                    noteMediaList={noteMediaMeta}
                    noteFolderSegments={activeFolderSegments}
                    onRelinkMissingMedia={
                      onSaveNoteMediaAsset ? handleRelinkMissingMedia : undefined
                    }
                    onImportMediaPdfToLibrary={onImportMediaPdfToLibrary}
                    bionicConfig={bionicConfig}
                    resolveEmbedNote={resolveEmbedNoteForReader}
                    wordPacerEnabled={isNoteDockActive && focusReadOpen}
                    pacerPageNumber={1}
                    pacerCursorStore={pacerCursorStore}
                    pacerChunkSize={pacerConfig.chunkSize}
                    isEinkMode={displayTheme === 'eink' || displayTheme === 'eink-dark'}
                    onPacerWordsChange={focusReadOpen ? handleNotePacerWordsChange : undefined}
                    onPacerSelectWord={handleNoteSelectWord}
                    wikilinkExists={(target) =>
                      linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target))
                    }
                    onToggleTaskLine={handleToggleChecklistAtLine}
                    onWikilinkClick={(target) => handleFocusOpenWikilink(target)}
                    onTagClick={(tag) => {
                      setActiveTag(tag);
                      setFocusReadOpen(false);
                      setMobilePane('browse');
                    }}
                    highlightQuery={findBarOpen ? findQuery : ''}
                    activeHighlightIndex={findMatchIdx}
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
                  <footer className="mt-6 pt-6 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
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
                          className="vade-btn-secondary"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[var(--vade-accent-text)]" />
                          <span>{cite.bookTitle}</span>
                          <span className="font-mono-num text-slate-500">p. {cite.pageNumber}</span>
                        </button>
                      ))}
                    </div>
                  </footer>
                )}
              </NoteStyledCanvas>
            </article>
            </div>

            {rulerConfig.enabled && (
              <ReaderFocusRuler
                config={rulerConfig}
                paperMode={toPaperMode(displayTheme)}
                readerHandedness={readerHandedness}
                reflowMode={true}
                zoom={1}
                reflowMetrics={{ fontSize: noteFontSize, lineHeight: 1.7 }}
                topInset={16}
                bottomInset={isNoteDockActive ? 92 : 16}
                onChangeConfig={handleUpdateRulerConfig}
              />
            )}
          </div>

          {isNoteDockActive && (
            <ReaderWordPacerDock
              config={{ ...pacerConfig, enabled: true }}
              paperMode={toPaperMode(displayTheme)}
              isPlaying={pacerIsPlaying}
              chromeVisible={false}
              activePage={1}
              totalPages={1}
              activePageWordCount={noteWordsCount}
              hasScannedNoWords={noteWordsCount === 0}
              dockMode={localSpeechPrefs.dockMode}
              speechPrefs={localSpeechPrefs}
              speechStatus={noteSpeechStatus}
              speechActiveSource={noteSpeechSource}
              onChangeDockMode={handleChangeNoteDockMode}
              onToggleSpeechPlay={handleToggleNoteSpeechPlay}
              onSpeechStepPrevWord={() => handleNoteSpeechStepWord(-1)}
              onSpeechStepNextWord={() => handleNoteSpeechStepWord(1)}
              onSpeechStepPrevSentence={() => handleNoteSpeechStepSentence(-1)}
              onSpeechStepNextSentence={() => handleNoteSpeechStepSentence(1)}
              onSetSpeechRate={(nextRate) =>
                updateNoteSpeechPrefs((prev) => ({ ...prev, rate: clampSpeechRate(nextRate) }))
              }
              onTogglePlay={handleToggleNotePacerPlay}
              onStepPrev={() => handleStepNotePacer(-1)}
              onStepNext={() => handleStepNotePacer(1)}
              onStepPrevSentence={() => handleStepNotePacerSentence(-1)}
              onStepNextSentence={() => handleStepNotePacerSentence(1)}
              onAdjustWpm={handleAdjustNotePacerWpm}
              onCycleChunkSize={handleCycleNotePacerChunkSize}
              onSkipToNextReadablePage={() => {}}
              onClose={handleCloseNoteDock}
              contextLabel="note"
              zClassName="z-[60]"
            />
          )}
        </div>
      )}

      {/* Interactive Table Builder, Color-Coded Callout Picker, Appearance Studio & Templates */}
      <TableBuilderPopover
        open={tableBuilderOpen}
        initialDraft={detectedTable?.draft ?? null}
        isEditingExisting={Boolean(detectedTable)}
        onClose={() => {
          setTableBuilderOpen(false);
          setDetectedTable(null);
        }}
        onConfirm={handleConfirmTableBuilder}
      />

      <CalloutPickerPopover
        open={calloutPickerOpen}
        initialBody={calloutInitialBody}
        onClose={() => setCalloutPickerOpen(false)}
        onInsert={handleInsertCustomCallout}
      />

      {activeNote && (
        <NoteAppearancePopover
          open={appearanceOpen}
          appearance={effectiveNoteAppearance}
          hasPerNoteOverride={Boolean(activeNote.appearance)}
          onChange={(next) => handleUpdateActiveNote({ appearance: next }, true)}
          onSaveAsWorkspaceDefault={(next) => {
            const saved = saveWorkspaceNoteAppearance(next);
            setWorkspaceDefaultAppearance(saved);
            onNotify?.({ tone: 'success', message: 'Saved default note styling.' });
          }}
          onResetToDefault={() => handleUpdateActiveNote({ appearance: undefined }, true)}
          onClose={() => setAppearanceOpen(false)}
        />
      )}

      {templatesModalOpen &&
        activeNote &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Insert Clinical Template"
            data-testid="study-note-templates-modal"
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) setTemplatesModalOpen(false);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe"
            >
              <div className="px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LayoutTemplate className="w-4 h-4 text-[var(--vade-accent-text)] shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                    Clinical Templates
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTemplatesModalOpen(false)}
                  aria-label="Close templates"
                  className="vade-icon-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 overflow-y-auto overscroll-contain">
                {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setTemplatesModalOpen(false);
                      handleApplyTemplateToActiveNote(tpl);
                    }}
                    className="w-full px-3 py-3 text-left hover:bg-[var(--vade-surface-hover)] rounded-xl transition-colors"
                  >
                    <p className="text-xs font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                      {tpl.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300">
                      {tpl.shortDesc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
