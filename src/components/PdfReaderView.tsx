import { ReaderPassageMarker } from './reader/ReaderPassageMarker';
import { ReaderCaptureOverlay } from './reader/ReaderCaptureOverlay';
import { ReaderGestureFeedback } from './reader/ReaderGestureFeedback';
import { useReaderLayoutControls } from '../hooks/useReaderLayoutControls';
import { useReaderPdfExport } from '../hooks/useReaderPdfExport';
import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { PDFPageProxy } from 'pdfjs-dist';
import { FilePlus2, Minimize2 } from 'lucide-react';
import type {
  ConfidenceLevel,
  DisplayTheme,
  HighlightColor,
  JobAlertItem,
  PdfAnnotation,
  PdfInkPoint,
  PdfRect,
  ReaderScrollMode,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  TextbookMeta,
  TopicSection,
} from '../types/vade';
import { isStrictEinkActiveInDom } from '../lib/displayTheme';
import { useLinkLanding, useReaderNavigation } from '../hooks/useReaderNavigation';
import { ReaderReturnControls } from './reader/ReaderReturnControls';
import {
  isNativeAndroid,
  type ReaderOrientationMode,
  setNativePdfReaderActive,
  setNativeSystemBarsVisible,
  setReaderOrientation,
} from '../lib/nativeSafBridge';
import { copyTextWithFallback } from '../lib/clipboard';
import { computeBookProgress, findTopicForPage } from '../lib/topicEngine';
import { buildTopicBreakIndex } from '../lib/topicBreaks';
import { useBackHandler } from '../lib/backNavigation';
import {
  clampPdfZoom,
  computeFocalScrollPosition,
  formatZoomPercent,
  MAX_PDF_ZOOM,
  stepPdfZoom,
} from '../lib/pdfZoom';
import {
  computeSmartDoubleTapZoom,
  DOUBLE_TAP_MAX_SLOP_PX,
  DOUBLE_TAP_WINDOW_MS,
  evaluateReaderTapZone,
  type ReaderGestureMode,
} from '../lib/pdfSwipe';
import { extractCanonicalPositionedTextItems } from '../lib/pdfCoordinateTransform';
import { extractTextForPdfRects, type PositionedPdfTextItem } from '../lib/pdfTextExtract';
import {
  buildPageWordSpatialIndex,
  hitTestWordAtPdfPoint,
  type IndexedPdfWord,
  type PageWordSpatialIndex,
} from '../lib/pdfWordSelection';
import {
  computeInkStrokeBounds,
  normalizeHighlightRects,
  simplifyInkStroke,
} from '../lib/annotationGeometry';
import { pushAnnotationAction } from '../lib/annotationHistory';
import {
  type ColumnSnapState,
  computeColumnSnapTarget,
  findHitInkStrokeAnnotation,
} from '../lib/pdfSmartViewport';
import type { IndexedPageTextEntry } from '../lib/searchIndexEngine';
import { canUseTwoPageSpread, stepSpreadPage } from '../lib/readerSpread';
import {
  addOrUpdateBookmark,
  applyBookmarksToBook,
  findBookmarkForPage,
  removeBookmark,
} from '../lib/readerBookmarks';
import { usePdfDocumentLifecycle } from '../hooks/usePdfDocumentLifecycle';
import { nowPerfMs } from '../lib/pageFlipPerf';
import { terminateReflowWorker } from '../lib/reflowWorkerClient';
import type { OpenReaderTab } from '../lib/pdfDocumentPool';
import { HIGHLIGHT_STYLES, type ReaderTool } from './reader/highlightPalette';
import { ReaderTopBar } from './reader/ReaderTopBar';
import { ReaderAnnotationLayer } from './reader/ReaderAnnotationLayer';
import {
  ReaderSelectionOverlay,
  type ReaderSelectionOverlayHandle,
} from './reader/ReaderSelectionOverlay';
import { ReaderSelectionActionBar } from './reader/ReaderSelectionActionBar';
import { useReaderAnnotationHistory } from '../hooks/useReaderAnnotationHistory';
import { ReaderSpreadSecondaryPage } from './reader/ReaderSpreadSecondaryPage';
import { ReaderBottomDock } from './reader/ReaderBottomDock';
import { useWorkspaceOptions } from '../lib/workspaceOptions';
import { readerSettings, useSettings } from '../lib/settings';
import { MarkupSheet } from './reader/MarkupSheet';
import { useReaderPaper } from '../hooks/useReaderPaper';
import { ReaderTopicDivider } from './reader/ReaderTopicDivider';
import { ReaderFocusRuler } from './reader/ReaderFocusRuler';
import { ReaderPdfBionicOverlay } from './reader/ReaderPdfBionicOverlay';
import { ReaderPdfWordGlowOverlay } from './reader/ReaderPdfWordGlowOverlay';
import { ReaderWordPacerDock } from './reader/ReaderWordPacerDock';
import type { StudyNoteMediaMeta } from '../types/vade';
import { distillChapterToStudyNote } from '../lib/chapterDistiller';
import { ReaderTocPanel } from './reader/ReaderOverlays';
import { ReaderModalHost } from './reader/ReaderModalHost';
import { useReaderCapture, type CaptureActions } from '../hooks/useReaderCapture';
import { ReaderScannedPageOcrBanner } from './reader/ReaderScannedPageOcrBanner';
import { useReaderTouchAndWheelGestures } from '../hooks/useReaderTouchAndWheelGestures';
import { useReaderKeyboardShortcuts } from '../hooks/useReaderKeyboardShortcuts';
import { useReaderAnnotationPointerTools } from '../hooks/useReaderAnnotationPointerTools';

import type { SaveBookmarkInput } from './reader/ReaderBookmarksDrawer';
import { DEFAULT_READING_RULER_CONFIG } from '../lib/readingRuler';
import {
  clampPacerWpm,
  findFirstReadableWordIndex,
  type BionicStrength,
  type PacerChunkSize,
  type PacerWordTokenLike,
} from '../lib/bionicReading';
import { useReaderReadingAids } from '../hooks/useReaderReadingAids';
import { useReaderPacerPlayback } from '../hooks/useReaderPacerPlayback';
import { useReaderPacerPosition } from '../hooks/useReaderPacerPosition';
import type { ReaderHandedness } from '../lib/ergonomicsPreferences';
import {
  clampSpeechRate,
  type SpeechPreferences,
  type WordHighlightStyle,
} from '../lib/speechPreferences';
import { useReaderSpeechController } from '../hooks/useReaderSpeechController';
import { extractPdfPageReflowContent } from '../lib/pdfReaderEngine';
import {
  annotatePdfWordsWithTableRegions,
  extractReflowPageWordTokens,
} from '../lib/pdfReflowEngine';

const ReaderAnnotationInspector = lazy(() =>
  import('./reader/ReaderAnnotationInspector').then((m) => ({
    default: m.ReaderAnnotationInspector,
  }))
);
const ReaderReflowView = lazy(() =>
  import('./reader/ReaderReflowView').then((m) => ({ default: m.ReaderReflowView }))
);
const ReaderVerticalScrollView = lazy(() =>
  import('./reader/ReaderVerticalScrollView').then((m) => ({
    default: m.ReaderVerticalScrollView,
  }))
);
const ReaderToolsSheet = lazy(() =>
  import('./reader/ReaderToolsSheet').then((m) => ({ default: m.ReaderToolsSheet }))
);

export interface CrossBookReturnEntry {
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  topicId?: string;
  reflowMode?: boolean;
}

interface ReaderTabSnapshot {
  bookId: string;
  pageNumber: number;
  scrollTop?: number;
  zoom?: number;
  topicId?: string;
  reflowMode?: boolean;
}

interface PdfReaderViewProps extends CaptureActions {
  onOpenSettings?:()=>void;
  book: TextbookMeta;
  initialPage: number;
  initialReflowMode?: boolean;
  initialScrollTop?: number;
  initialZoom?: number;
  activeTopicId?: string;
  targetYFraction?: number;
  targetPassageLabel?: string;
  annotations: PdfAnnotation[];
  topicCards: StudyCard[];
  allBooks?: TextbookMeta[];
  allAnnotations?: PdfAnnotation[];
  allCards?: StudyCard[];
  indexedPagesByBook?: Record<string, IndexedPageTextEntry[]>;
  openTabs?: OpenReaderTab[];
  crossBookReturnEntry?: CrossBookReturnEntry | null;
  returnToNotebookLabel?: string | null;
  onReturnToNotebook?: () => void;
  displayTheme: DisplayTheme;
  readerHandedness?: ReaderHandedness;
  onChangeDisplayTheme: (theme: DisplayTheme) => void;
  onBack: () => void;
  onSwitchTab?: (targetBookId: string, outgoingSnapshot?: ReaderTabSnapshot) => void;
  onAddTab?: (targetBookId: string, outgoingSnapshot?: ReaderTabSnapshot) => void;
  onCloseTab?: (bookIdToClose: string) => void;
  onPageChange: (page: number, visitedPagesBatch?: number[]) => void;
  onAddAnnotation: (ann: PdfAnnotation) => void;
  onUpdateAnnotation: (ann: PdfAnnotation) => void;
  onDeleteAnnotation: (id: string) => void;
  onMarkAnnotationsSynced: (source: TextbookMeta, output: Blob | number, embedded: PdfAnnotation[]) => Promise<void>;
  onUpdateBook: (updated: TextbookMeta) => void;
  onRelinkPdf?: (bookId: string) => void;
  onCompleteTopic: (bookId: string, topicId: string, confidence: ConfidenceLevel, cardsCount: number) => void;
  onToggleTopicComplete?: (bookId: string, topicId: string) => 'completed' | 'unread' | null;
  onMarkTopicUnread?: (bookId: string, topicId: string) => void;
  onExcludeTopic: (bookId: string, topicId: string) => void;
  onOpenGlobalSearch: () => void;
  speechPreferences?: SpeechPreferences;
  onChangeSpeechPreferences?: (
    next: SpeechPreferences | ((prev: SpeechPreferences) => SpeechPreferences)
  ) => void;
  onCrossBookJump?: (
    target: { bookId: string; pageNumber: number; topicId?: string },
    origin: CrossBookReturnEntry
  ) => void;
  onReturnToOriginBook?: () => void;
  onRequestLoadIndexedPages?: () => void;
  onOpenIndexSettings?: () => void;
  onOpenBookAbbreviations?: (bookId: string) => void;
  onGetPdfSource?: (
    book: TextbookMeta
  ) => Promise<Blob | { safUri: string; fileSizeBytes: number } | null>;
  onPassivePageIndexed?: (bookId: string, pageNumber: number) => void;
  onJobError?: (alert: JobAlertItem) => void;
  studyNotes?: StudyNote[];
  studyNotebooks?: StudyNotebook[];
  studyNoteFolders?: StudyNoteFolder[];
  noteMediaMeta?: StudyNoteMediaMeta[];
  onScheduleStudyNoteAutosave?: (note: StudyNote) => void;
}

export const PdfReaderView: React.FC<PdfReaderViewProps> = ({
  book,
  initialPage,
  initialReflowMode = false,
  onOpenSettings,
  initialScrollTop,
  initialZoom,
  activeTopicId,
  targetYFraction,
  targetPassageLabel,
  annotations,
  topicCards,
  allBooks,
  allAnnotations,
  allCards,
  indexedPagesByBook,
  openTabs,
  crossBookReturnEntry,
  returnToNotebookLabel,
  onReturnToNotebook,
  displayTheme,
  readerHandedness = 'right',
  onChangeDisplayTheme,
  onBack,
  onSwitchTab,
  onAddTab,
  onCloseTab,
  onPageChange,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onMarkAnnotationsSynced,
  onUpdateBook,
  onRelinkPdf,
  onAddCard,
  onAddCards,
  onCompleteTopic,
  onToggleTopicComplete,
  onMarkTopicUnread,
  onExcludeTopic,
  onOpenGlobalSearch,
  speechPreferences: speechPrefsProp,
  onChangeSpeechPreferences,
  onCrossBookJump,
  onReturnToOriginBook,
  onRequestLoadIndexedPages,
  onOpenIndexSettings,
  onOpenBookAbbreviations,
  onGetPdfSource,
  onPassivePageIndexed,
  onJobError,
  onSendToStudyNote,
  onSaveNoteMediaAsset,
  studyNotes = [],
  studyNotebooks = [],
  studyNoteFolders = [],
  noteMediaMeta = [],
  onSaveStudyNoteImmediate,
  onScheduleStudyNoteAutosave,
  onOpenOrCreateDailyStudyNote,
  onOpenStudyNote,
}) => {
  const settings=useSettings();
  const prefs=readerSettings(book.id,settings);
  const [pageNumber, setPageNumber] = useState<number>(initialPage);
  const [zoom, setZoom] = useState<number>(() =>
    typeof initialZoom === 'number' && Number.isFinite(initialZoom)
      ? clampPdfZoom(initialZoom)
      : clampPdfZoom(prefs.zoom/100)
  );
  const {paperMode,einkRefreshing,handleSelectPaperMode,triggerEinkFullRefresh}=
    useReaderPaper(displayTheme,prefs.paper,onChangeDisplayTheme);
  const [reflowMode, setReflowMode] = useState<boolean>(initialReflowMode||prefs.mode==='reflow');
  const reflowModeRef = useRef<boolean>(reflowMode);
  reflowModeRef.current = reflowMode;
  const [showCrossLookupDrawer, setShowCrossLookupDrawer] = useState<boolean>(false);
  const [crossLookupInitialQuery, setCrossLookupInitialQuery] = useState<string>('');
  const [scrollMode, setScrollMode] = useState<ReaderScrollMode>(() => {
    if(prefs.mode==='spread')return 'horizontal';
    if(prefs.mode==='vertical'||prefs.mode==='horizontal')return prefs.mode;
    try {
      return localStorage.getItem('vade_reader_scroll_mode') === 'horizontal'
        ? 'horizontal'
        : 'vertical';
    } catch {
      return 'vertical';
    }
  });
  const [pageFlipAnim, setPageFlipAnim] = useState<{
    dir: 'next' | 'prev';
    nonce: number;
  } | null>(null);
  const [einkTapZones, setEinkTapZones] = useState<boolean>(prefs.tapZones);
  const [tool, setTool] = useState<ReaderTool>('read');
  const [highlightColor, setHighlightColor] = useState<HighlightColor>(prefs.color);
  const [straightLineHighlight, setStraightLineHighlight] = useState<boolean>(prefs.straight);
  const [penSubTool, setPenSubTool] = useState<'draw' | 'erase'>('draw');
  const [penStrokeWidth, setPenStrokeWidth] = useState<number>(prefs.width);
  const [palmRejection, setPalmRejection] = useState<boolean>(prefs.palm);
  const [stylusDetected, setStylusDetected] = useState<boolean>(false);

  // Automatic Margin Crop & 2-Column Smart Snap Zoom
  const [autoCropMargins, setAutoCropMargins] = useState<boolean>(prefs.crop);
  const [columnSnap, setColumnSnap] = useState<ColumnSnapState>('full');

  const readingAids = useReaderReadingAids(initialPage, speechPrefsProp, onChangeSpeechPreferences);
  const {
    readingRuler, updateReadingRuler, reflowTypography, setReflowTypography,
    bionicReading, updateBionicReading, wordPacer, updateWordPacer,
    pacerIsPlaying, setPacerIsPlaying, pacerActivePage, pacerActivePageRef,
    pacerCursorStore, pacerPageWordsRef, pacerPendingTargetRef, pacerWordsVersion,
    setPacerWordsVersion, lastHorizontalFocusNonceRef, syncPacerCursor, effectiveSpeechPrefs,
    speechPrefsRef, updateSpeechPrefs, speechStatus, setSpeechStatus, speechStatusRef,
    effectiveWordPacerChunkSize, effectiveSurfaceWordPacer,
  } = readingAids;
  const bookAbbreviationsRef = useRef(book.abbreviations);
  bookAbbreviationsRef.current = book.abbreviations;

  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const erasedIdsInDragRef = useRef<Set<string>>(new Set());

  const isEinkLight = paperMode === 'eink';
  const isEinkDark = paperMode === 'eink-dark';
  const isEinkReader = isEinkLight || isEinkDark;
  const nightPaper = paperMode === 'night';

  useEffect(() => {
    try {
      localStorage.setItem('vade_reader_scroll_mode', scrollMode);
    } catch {
      // Ignore storage quota errors
    }
  }, [scrollMode]);

  const openCrossLookup = useCallback(
    (seedQuery = '') => {
      setShowOverflowMenu(false);
      setCrossLookupInitialQuery(seedQuery.trim().slice(0, 120));
      setShowCrossLookupDrawer(true);
      onRequestLoadIndexedPages?.();
    },
    [onRequestLoadIndexedPages]
  );

  const landing = useLinkLanding();
  const { activeLinkLanding, setActiveLinkLanding, activeLinkLandingRef } = landing;
  const [markerDismissed, setMarkerDismissed] = useState(false);

  // Direct-DOM 60fps pinch-to-zoom feedback ref (commits to crisp render on lift without per-frame React re-renders)
  const pinchBadgeRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<number>(zoom);
  zoomRef.current = zoom;
  const pendingScrollRestoreRef = useRef<{ scrollLeft: number; scrollTop: number } | null>(null);
  const lastAutoScrolledKeyRef = useRef<string | null>(null);

  // Drag state for Highlight Box, Underline Box, or Diagram Snip
  const [dragBox, setDragBox] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const dragOverlayRef = useRef<HTMLDivElement>(null);
  const [isActiveAnnotationStroke, setIsActiveAnnotationStroke] = useState(false);

  // Freehand Pen / Stylus active ink stroke state
  const [liveInkStroke, setLiveInkStroke] = useState<PdfInkPoint[] | null>(null);
  const liveInkStrokeRef = useRef<PdfInkPoint[] | null>(null);
  const liveInkPathRef = useRef<SVGPathElement | null>(null);
  const autoInkPointerIdRef = useRef<number | null>(null);
  const lastStylusSeenAtRef = useRef<number>(0);

  // Read Mode 320ms stationary long-press word-snap trigger (alongside instant double-tap)
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
  } | null>(null);

  // Native Android bypasses fragile Chromium DOM selection / system ActionMode in favor of custom word-snap handles
  const nativeAndroid = useMemo(() => isNativeAndroid(), []);

  // Text selection popover state
  const [selectionDraft, setSelectionDraft] = useState<{
    text: string;
    rects: PdfRect[];
    pageNumber?: number;
    anchorRect?: DOMRect;
  } | null>(null);
  const selectionDraftRef = useRef(selectionDraft);
  selectionDraftRef.current = selectionDraft;
  const [selectionClearNonce, setSelectionClearNonce] = useState(0);

  // 60fps imperative direct-DOM custom selection + 1-swipe word-snap highlight overlay
  const selectionOverlayRef = useRef<ReaderSelectionOverlayHandle | null>(null);
  const [isSelectionDragging, setIsSelectionDragging] = useState(false);
  const spatialIndexCacheRef = useRef<{
    itemsRef: PositionedPdfTextItem[];
    pdfWidth: number;
    pdfHeight: number;
    bookTitle?: string;
    topicTitle?: string;
    index: PageWordSpatialIndex;
  } | null>(null);
  const activeSwipeHighlightPointerRef = useRef<number | null>(null);
  const suppressNextTapUntilRef = useRef<number>(0);
  const pendingTapTimerRef = useRef<number | null>(null);
  const smartZoomBadgeTimerRef = useRef<number | null>(null);

  const cancelPendingSingleTap = useCallback(() => {
    if (pendingTapTimerRef.current !== null) {
      window.clearTimeout(pendingTapTimerRef.current);
      pendingTapTimerRef.current = null;
    }
  }, []);

  const cancelPendingLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  }, []);

  const clearTextSelection = useCallback(() => {
    cancelPendingLongPress();
    activeSwipeHighlightPointerRef.current = null;
    selectionOverlayRef.current?.clear();
    setSelectionClearNonce((n) => n + 1);
    setIsSelectionDragging(false);
    setSelectionDraft(null);
    window.getSelection()?.removeAllRanges();
  }, [cancelPendingLongPress]);

  useEffect(() => {
    return () => {
      cancelPendingLongPress();
      cancelPendingSingleTap();
      if (smartZoomBadgeTimerRef.current !== null) {
        window.clearTimeout(smartZoomBadgeTimerRef.current);
      }
      terminateReflowWorker();
    };
  }, [cancelPendingLongPress, cancelPendingSingleTap]);

  const handleSelectionDraggingChange = useCallback((dragging: boolean) => {
    setIsSelectionDragging(dragging);
    if (!dragging) {
      suppressNextTapUntilRef.current = Date.now() + 450;
    }
  }, []);

  const bookTitleRef = useRef<string>(book.title);
  bookTitleRef.current = book.title;
  const bookTopicsRef = useRef<TopicSection[]>(book.topics);
  bookTopicsRef.current = book.topics;

  const getPageSpatialIndex = useCallback((): PageWordSpatialIndex => {
    const vp = pageViewportRef.current;
    const pdfWidth = vp?.pdfWidth ?? 612;
    const pdfHeight = vp?.pdfHeight ?? 792;
    const bookTitle = bookTitleRef.current;
    const topicTitle = findTopicForPage(
      bookTopicsRef.current,
      pageNumberRef.current,
      activeTopicId
    )?.title;
    const items = pageTextItemsRef.current;
    const cached = spatialIndexCacheRef.current;
    if (
      cached &&
      cached.itemsRef === items &&
      cached.pdfWidth === pdfWidth &&
      cached.pdfHeight === pdfHeight &&
      cached.bookTitle === bookTitle &&
      cached.topicTitle === topicTitle
    ) {
      return cached.index;
    }
    const index = buildPageWordSpatialIndex(items, pdfWidth, {
      pdfHeight,
      bookTitle,
      topicTitle,
    });
    spatialIndexCacheRef.current = {
      itemsRef: items,
      pdfWidth,
      pdfHeight,
      bookTitle,
      topicTitle,
      index,
    };
    return index;
  }, [activeTopicId]);

  // Drawers & Modals
  const [showToc, setShowToc] = useState(false);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState(false);
  const [showStudyNoteDrawer, setShowStudyNoteDrawer] = useState(false);
  const [activeDrawerNoteId, setActiveDrawerNoteId] = useState<string | null>(null);
  const [drawerEditRequestNonce, setDrawerEditRequestNonce] = useState(0);
  const [twoPageSpread, setTwoPageSpread] = useState(prefs.mode==='spread'&&!initialReflowMode&&window.innerWidth>window.innerHeight);
  const [showCompleteSheet, setShowCompleteSheet] = useState(false);
  const [selectedConfidence, setSelectedConfidence] = useState<ConfidenceLevel>('solid');
  const [quickPearlFront, setQuickPearlFront] = useState('');
  const [quickPearlBack, setQuickPearlBack] = useState('');
  const [completeError, setCompleteError] = useState('');

  const [showSaveSheet, setShowSaveSheet] = useState(false);
  const [showOverflowMenu, setShowOverflowMenu] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    id: number;
    text: string;
    canUndo?: boolean;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const [activeAnnotNoteId, setActiveAnnotNoteId] = useState<string | null>(null);
  const activeAnnotNoteIdRef = useRef<string | null>(activeAnnotNoteId);
  activeAnnotNoteIdRef.current = activeAnnotNoteId;
  const [autoEditAnnotNote, setAutoEditAnnotNote] = useState(false);
  const [reflowSelectedAnnot, setReflowSelectedAnnot] = useState<PdfAnnotation | null>(null);
  const [reflowSelectionActive, setReflowSelectionActive] = useState(false);
  const reflowSelectionActiveRef = useRef<boolean>(reflowSelectionActive);
  reflowSelectionActiveRef.current = reflowSelectionActive;
  const [secondaryEmbeddedAnnots, setSecondaryEmbeddedAnnots] = useState<PdfAnnotation[]>([]);

  // Immersive mode & auto-hide chrome, orientation toggle, and topic boundary hint
  const [chromeVisible, setChromeVisible] = useState(true);
  const [measuredTopBarHeight, setMeasuredTopBarHeight] = useState<number | null>(null);
  const options = useWorkspaceOptions();
  const [immersiveMode, setImmersiveMode] = useState(options.focus);
  const [markup, setMarkup] = useState<'ink'|'ocr'|null>(null);
  const immersiveModeRef = useRef<boolean>(immersiveMode);
  immersiveModeRef.current = immersiveMode;
  const [chromeActivityNonce, setChromeActivityNonce] = useState(0);
  const [orientationMode, setOrientationMode] = useState<ReaderOrientationMode>(prefs.orientation);
  useEffect(()=>{
    if(prefs.orientation!=='auto')void setReaderOrientation(prefs.orientation);
  },[book.id]);
  const [isLandscapeViewport, setIsLandscapeViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : false
  );
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 900
  );
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 680
  );
  const [swipeHint, setSwipeHint] = useState<{
    direction: 'next' | 'prev';
    targetPage: number;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const readerStageRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const verticalScrollTopRef = useRef<number>(initialScrollTop ?? 0);
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const pageTextItemsRef = useRef<PositionedPdfTextItem[]>([]);
  const overflowMenuRef = useRef<HTMLDivElement>(null);
  const overflowTriggerRef = useRef<HTMLButtonElement>(null);
  const prevPageRef = useRef<number>(initialPage);
  const pageNumberRef = useRef<number>(pageNumber);
  pageNumberRef.current = pageNumber;
  const pageFlipRequestedAtRef = useRef<number>(nowPerfMs());
  const pendingVisitedPagesRef = useRef<Set<number>>(new Set());
  const lastFlushedPageRef = useRef<number>(initialPage);
  const lastSyncedBookIdRef = useRef<string>(book.id);
  const persistTimerRef = useRef<number | null>(null);
  const onPageChangeRef = useRef(onPageChange);
  onPageChangeRef.current = onPageChange;
  const toolRef = useRef<ReaderTool>(tool);
  toolRef.current = tool;
  const scrollModeRef = useRef<ReaderScrollMode>(scrollMode);
  scrollModeRef.current = scrollMode;
  const palmRejectionRef = useRef<boolean>(palmRejection);
  palmRejectionRef.current = palmRejection;
  const lastScrollTopRef = useRef<number>(0);
  const ignoreScrollHideUntilRef = useRef<number>(0);
  const lastPinchEndAtRef = useRef<number>(0);
  const lastSwipeFlipAtRef = useRef<number>(0);

  const flushPendingPagePersistence = useCallback(() => {
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
    const currentPg = pageNumberRef.current;
    const pendingSet = pendingVisitedPagesRef.current;
    if (pendingSet.size === 0 && currentPg === lastFlushedPageRef.current) {
      return;
    }
    const batch = Array.from(pendingSet);
    pendingSet.clear();
    lastFlushedPageRef.current = currentPg;
    onPageChangeRef.current(currentPg, batch);
  }, []);

  const handleExitReader = useCallback(() => {
    flushPendingPagePersistence();
    onBack();
  }, [flushPendingPagePersistence, onBack]);

  const currentTopic: TopicSection | undefined = useMemo(
    () => findTopicForPage(book.topics, pageNumber, activeTopicId),
    [book.topics, pageNumber, activeTopicId]
  );

  const unsavedVadeAnnots = useMemo(
    () => annotations.filter((a) => a.source === 'vade' && !a.syncedToPdf),
    [annotations]
  );

  const canSpread = canUseTwoPageSpread(containerWidth, viewportHeight);
  const effectiveTwoPageSpread =
    twoPageSpread &&
    canSpread &&
    tool === 'read' &&
    columnSnap === 'full' &&
    !reflowMode &&
    scrollMode === 'horizontal';
  const effectiveTwoPageSpreadRef = useRef<boolean>(effectiveTwoPageSpread);
  effectiveTwoPageSpreadRef.current = effectiveTwoPageSpread;

  const {
    pdfDoc,
    totalPages,
    spreadPair,
    primaryDisplayPage,
    loadError,
    pageViewport,
    embeddedPageAnnots,
    pageLinks,
    headingMarkerFrac,
    setHeadingMarkerFrac,
    marginCrop,
    setMarginCrop,
    lastRenderCacheHit,
    cachedPagesList,
    showDocSearch,
    setShowDocSearch,
    docSearchQuery,
    setDocSearchQuery,
    docSearchMatches,
    docSearchIdx,
    docSearchScanning,
    docSearchInputRef,
    activeDocSearchMatch,
    pageDocSearchMatches,
    secondaryDocSearchMatches,
    searchMatchesByPage,
    handleStepDocSearchMatch,
    handleSelectDocSearchMatch,
    textItemsVersion,
    textHydratedPage,
    bitmapVersion,
  } = usePdfDocumentLifecycle({
    book,
    initialPage,
    pageNumber,
    setPageNumber,
    pageNumberRef,
    pageFlipRequestedAtRef,
    effectiveTwoPageSpread,
    zoom,
    containerWidth,
    currentTopic,
    autoCropMargins,
    columnSnap,
    targetYFraction,
    isEinkReader,
    reflowMode,
    scrollMode,
    canvasRef,
    textLayerRef,
    scrollContainerRef,
    pageTextItemsRef,
    pendingScrollRestoreRef,
    lastScrollTopRef,
    ignoreScrollHideUntilRef,
    lastAutoScrolledKeyRef,
    activeLinkLandingRef,
    setActiveLinkLanding,
    eagerTextHydration: wordPacer.enabled || bionicReading.enabled,
    onPassivePageIndexed,
  });

  const displayPageViewport = useMemo(() => {
    if (!pageViewport) return null;
    const targetWidth =
      spreadPair.isSpreadActive && spreadPair.rightPage !== null
        ? Math.max(260, Math.min(Math.floor((containerWidth - 40) / 2), 680))
        : Math.max(260, Math.min(containerWidth - 24, 1020));
    const fitScale = Math.max(0.5, targetWidth / Math.max(1, pageViewport.pdfWidth));
    const effectiveScale = fitScale * zoom;
    return {
      width: pageViewport.pdfWidth * effectiveScale,
      height: pageViewport.pdfHeight * effectiveScale,
      pdfWidth: pageViewport.pdfWidth,
      pdfHeight: pageViewport.pdfHeight,
      scale: effectiveScale,
    };
  }, [pageViewport, spreadPair.isSpreadActive, spreadPair.rightPage, containerWidth, zoom]);

  const totalPagesRef = useRef<number>(totalPages);
  totalPagesRef.current = totalPages;
  const spreadPairRef = useRef(spreadPair);
  spreadPairRef.current = spreadPair;
  const pageViewportRef = useRef(displayPageViewport ?? pageViewport);
  pageViewportRef.current = displayPageViewport ?? pageViewport;

  const topicBreaks = useMemo(
    () => buildTopicBreakIndex(book.topics, totalPages),
    [book.topics, totalPages]
  );

  // Clear active custom selection whenever tool, reflow mode, or scroll mode changes
  useEffect(() => {
    clearTextSelection();
  }, [tool, reflowMode, scrollMode, clearTextSelection]);

  const pageVadeAnnots = useMemo(
    () => annotations.filter((a) => a.pageNumber === primaryDisplayPage),
    [annotations, primaryDisplayPage]
  );

  const visiblePageAnnots = useMemo(
    () => [...embeddedPageAnnots, ...pageVadeAnnots],
    [embeddedPageAnnots, pageVadeAnnots]
  );

  // Only compute full 2,600+ topic progress breakdown when the TOC drawer is open
  const bookProgress = useMemo(
    () =>
      showToc
        ? computeBookProgress(book)
        : { completedCount: 0, totalTopics: 0, overallPercent: 0 },
    [book, showToc]
  );

  const bookBookmarks = book.bookmarks ?? [];
  const isCurrentPageBookmarked = useMemo(
    () => Boolean(findBookmarkForPage(bookBookmarks, pageNumber)),
    [bookBookmarks, pageNumber]
  );

  const keepChromeAwake = useCallback(() => {
    if (immersiveModeRef.current) return;
    setChromeVisible(true);
    setChromeActivityNonce((n) => n + 1);
  }, []);

  const flashNotice = useCallback(
    (
      msg: string,
      opts?: { canUndo?: boolean; actionLabel?: string; onAction?: () => void }
    ) => {
      const id = Date.now() + Math.random();
      setStatusNotice({
        id,
        text: msg,
        canUndo: opts?.canUndo,
        actionLabel: opts?.actionLabel,
        onAction: opts?.onAction,
      });
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(
        () => {
          setStatusNotice((prev) => (prev?.id === id ? null : prev));
        },
        opts?.actionLabel ? 6500 : opts?.canUndo ? 4200 : 3400
      );
    },
    []
  );

  const onEditCapturedNote = useCallback((id: string) => {
    setActiveDrawerNoteId(id);
    setDrawerEditRequestNonce(n => n + 1);
    setShowStudyNoteDrawer(true);
  }, []);
  const onFinishSnip = useCallback(() => {
    setTool('read');
    keepChromeAwake();
  }, [keepChromeAwake]);
  const {
    destination, composer, openNewCard, openCardModalFromHighlight, handleSnipCommitted,
    handleSendReflowCropToStudyNote, handleCreateOcclusionFromReflowCrop,
  } = useReaderCapture({
    book, pdfDoc, activeTopicId, currentTopic, pageNumber, activeDrawerNoteId, studyNotes,
    onAddCard, onAddCards, onSendToStudyNote, onSaveNoteMediaAsset, onSaveStudyNoteImmediate,
    onOpenOrCreateDailyStudyNote, onOpenStudyNote, onEditNote: onEditCapturedNote,
    onFinishSnip, flashNotice,
  });
  const showCardModal = composer.open;

  const hasPinnedOverlay =
    Boolean(markup) ||
    tool !== 'read' ||
    showDocSearch ||
    showBookmarksDrawer ||
    showOverflowMenu ||
    showToc ||
    showCardModal ||
    showCompleteSheet ||
    showSaveSheet ||
    Boolean(loadError);

  const effectiveChromeVisible = immersiveMode
    ? showDocSearch || Boolean(loadError)
    : chromeVisible || hasPinnedOverlay;
  const isVisualLandscape =
    orientationMode === 'landscape' || (orientationMode === 'auto' && isLandscapeViewport);

  const {
    annotHistory,
    setAnnotHistory,
    handleUndoAnnotation,
    handleRedoAnnotation,
    undoAnnotRef,
    redoAnnotRef,
  } = useReaderAnnotationHistory({
    bookKey: `${book.id}:${book.addedAt}`, annotations,
    onAddAnnotation,
    onUpdateAnnotation,
    onDeleteAnnotation,
    setActiveAnnotNoteId,
    setReflowSelectedAnnot,
    flashNotice,
  });

  const handleToggleChrome = useCallback(() => {
    if (immersiveModeRef.current) return;
    if (Date.now() < suppressNextTapUntilRef.current) return;
    if (activeAnnotNoteIdRef.current) {
      setActiveAnnotNoteId(null);
      setAutoEditAnnotNote(false);
      setReflowSelectedAnnot(null);
      return;
    }
    if (selectionDraftRef.current || reflowSelectionActiveRef.current) {
      clearTextSelection();
      return;
    }
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
      return;
    }
    setChromeVisible((visible) => {
      const next = !visible;
      if (next) {
        setChromeActivityNonce((n) => n + 1);
      }
      return next;
    });
  }, [clearTextSelection]);

  const handleToggleOrientation = useCallback(() => {
    const nextMode: ReaderOrientationMode = isVisualLandscape ? 'portrait' : 'landscape';
    setOrientationMode(nextMode);
    setShowOverflowMenu(false);
    keepChromeAwake();
    void setReaderOrientation(nextMode);
    flashNotice(
      nextMode === 'landscape' ? 'Landscape reading mode' : 'Portrait reading mode'
    );
  }, [isVisualLandscape, keepChromeAwake, flashNotice]);

  const { jumpHistory, handleJumpBack, handleActivatePdfLink, jumpToCitation } = useReaderNavigation({
    bookId: book.id, topicTitle: currentTopic?.title, pageNumberRef, totalPagesRef,
    scrollContainerRef, pendingScrollRestoreRef, ignoreScrollHideUntilRef, landing,
    pageViewport, isEinkReader, setHeadingMarkerFrac, setMarkerDismissed, setPageNumber,
    keepChromeAwake, flashNotice,
  });

  const pageFlipContainerRef = useRef<HTMLDivElement>(null);

  // Replay CSS page-flip transition on the existing wrapper without remounting the <canvas> subtree
  useEffect(() => {
    const el = pageFlipContainerRef.current;
    if (!el) return;
    el.classList.remove('vade-page-flip-next', 'vade-page-flip-prev');
    if ((isEinkReader && isStrictEinkActiveInDom()) || !pageFlipAnim) return;
    // Force a single style flush so consecutive flips in the same direction replay smoothly
    void el.offsetWidth;
    el.classList.add(pageFlipAnim.dir === 'next' ? 'vade-page-flip-next' : 'vade-page-flip-prev');
  }, [pageFlipAnim, isEinkReader]);

  // Android back gesture priority: base exits reader, top layer dismisses menus/modals/tools/reflow/link-history first
  useBackHandler(() => {
    handleExitReader();
    return true;
  }, true);

  useBackHandler(
    () => {
      if (showTocEditor) {
        setShowTocEditor(false);
        return true;
      }
      if (showOverflowMenu) {
        setShowOverflowMenu(false);
        return true;
      }
      if (showDocSearch) {
        setShowDocSearch(false);
        return true;
      }
      if (showSaveSheet) {
        setShowSaveSheet(false);
        return true;
      }
      if (showCompleteSheet) {
        setShowCompleteSheet(false);
        return true;
      }
      if (showCardModal) {
        composer.onClose();
        return true;
      }
      if (showBookmarksDrawer) {
        setShowBookmarksDrawer(false);
        return true;
      }
      if (showToc) {
        setShowToc(false);
        return true;
      }
      if (activeAnnotNoteId) {
        setActiveAnnotNoteId(null);
        return true;
      }
      if (selectionDraft || selectionOverlayRef.current?.isActive()) {
        clearTextSelection();
        return true;
      }
      if (tool !== 'read') {
        setTool('read');
        return true;
      }
      if (reflowMode) {
        setReflowMode(false);
        return true;
      }
      if (immersiveModeRef.current) {
        setImmersiveMode(false);
        setChromeVisible(true);
        setChromeActivityNonce((n) => n + 1);
        return true;
      }
      return handleJumpBack();
    },
    true,
    { dismissOnEscape: true }
  );

  // Sync native Android system bars & native text-selection ActionMode context menu
  useEffect(() => {
    void setNativeSystemBarsVisible(effectiveChromeVisible);
  }, [effectiveChromeVisible]);

  useEffect(() => {
    // Native Android Page View and Reflow Mode use Vade's custom word-snap handles directly,
    // so keep native WebView ActionMode injection disabled to avoid polluting <input>/<textarea> menus.
    void setNativePdfReaderActive(false);
    return () => {
      void setNativePdfReaderActive(false);
      void setNativeSystemBarsVisible(true);
      void setReaderOrientation('auto');
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Flush buffered page persistence on unmount, tab backgrounding, or pagehide
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingPagePersistence();
      }
    };
    const handlePageHide = () => {
      flushPendingPagePersistence();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      flushPendingPagePersistence();
    };
  }, [flushPendingPagePersistence]);

  const handlePacerPageWordsChange = useReaderPacerPosition(readingAids, {
    bookId: book.id, initialPage, pageNumber, pageNumberRef, primaryDisplayPage,
    effectiveTwoPageSpread, spreadPair, reflowMode, scrollMode,
    pausedByOverlay: tool !== 'read' || showDocSearch || showToc || showBookmarksDrawer ||
      showCrossLookupDrawer || showCardModal || showCompleteSheet || showSaveSheet || Boolean(loadError),
  });

  // Horizontal Page Flip primary page indexed words for Bionic Reading & Word Glow Pacer
  const primaryPageWords = useMemo(() => {
    void textItemsVersion;
    void book.title;
    void currentTopic?.title;
    if (
      (!wordPacer.enabled && !bionicReading.enabled) ||
      reflowMode ||
      scrollMode === 'vertical' ||
      !displayPageViewport ||
      textHydratedPage !== primaryDisplayPage
    ) {
      return [];
    }
    const items = pageTextItemsRef.current;
    if (items.length === 0) return [];
    return getPageSpatialIndex().words;
  }, [
    textItemsVersion,
    textHydratedPage,
    wordPacer.enabled,
    bionicReading.enabled,
    reflowMode,
    scrollMode,
    displayPageViewport,
    primaryDisplayPage,
    book.title,
    currentTopic?.title,
    getPageSpatialIndex,
  ]);

  useEffect(() => {
    if (
      (!wordPacer.enabled && !bionicReading.enabled) ||
      reflowMode ||
      scrollMode === 'vertical' ||
      !displayPageViewport ||
      textHydratedPage !== primaryDisplayPage
    ) {
      return;
    }
    handlePacerPageWordsChange(primaryDisplayPage, primaryPageWords);
  }, [
    wordPacer.enabled,
    bionicReading.enabled,
    reflowMode,
    scrollMode,
    displayPageViewport,
    textHydratedPage,
    primaryDisplayPage,
    primaryPageWords,
    handlePacerPageWordsChange,
  ]);

  // Keep zoomed Horizontal Page Flip (or 2-Page Spread) viewport centered comfortably on active Pacer word
  useEffect(() => {
    if (!wordPacer.enabled || reflowMode || scrollMode === 'vertical' || !displayPageViewport) {
      return;
    }

    const syncHorizontalWordVisible = () => {
      const snap = pacerCursorStore.getSnapshot();
      if (snap.wordIndex === null) return;

      const isPrimary = snap.activePage === primaryDisplayPage;
      const isSecondary =
        effectiveTwoPageSpread &&
        spreadPair.rightPage !== null &&
        snap.activePage === spreadPair.rightPage;
      if (!isPrimary && !isSecondary) return;

      const words = isPrimary
        ? primaryPageWords
        : pacerPageWordsRef.current.get(snap.activePage) ?? [];
      if (words.length === 0) return;

      const w = words[snap.wordIndex] as
        | { text: string; x1?: number; y1?: number; x2?: number; y2?: number }
        | undefined;
      const container = scrollContainerRef.current;
      const pageEl = isPrimary
        ? pageContainerRef.current
        : container?.querySelector<HTMLElement>('[data-testid="pdf-spread-secondary-page"]') ?? null;

      if (
        !w ||
        typeof w.x1 !== 'number' ||
        typeof w.y1 !== 'number' ||
        typeof w.x2 !== 'number' ||
        typeof w.y2 !== 'number' ||
        !container ||
        !pageEl
      ) {
        return;
      }

      const forceCenter = snap.focusNonce !== lastHorizontalFocusNonceRef.current;
      lastHorizontalFocusNonceRef.current = snap.focusNonce;

      const containerRect = container.getBoundingClientRect();
      const pageRect = pageEl.getBoundingClientRect();
      if (containerRect.height <= 0 || pageRect.width <= 0) return;

      const scale = isPrimary
        ? displayPageViewport.scale
        : pageRect.width / Math.max(1, displayPageViewport.pdfWidth);
      const pdfHeight = pageRect.height / Math.max(0.01, scale);

      const clientTop = pageRect.top + (pdfHeight - w.y2) * scale;
      const clientBottom = pageRect.top + (pdfHeight - w.y1) * scale;
      const safeTop = containerRect.top + containerRect.height * (forceCenter ? 0.20 : 0.16);
      const safeBottom = containerRect.bottom - containerRect.height * (forceCenter ? 0.28 : 0.24);

      let deltaTop = 0;
      if (clientTop < safeTop) {
        deltaTop = clientTop - (containerRect.top + containerRect.height * 0.34);
      } else if (clientBottom > safeBottom) {
        deltaTop =
          forceCenter
            ? clientTop - (containerRect.top + containerRect.height * 0.34)
            : clientBottom - (containerRect.bottom - containerRect.height * 0.34);
      }

      const clientLeft = pageRect.left + w.x1 * scale;
      const clientRight = pageRect.left + w.x2 * scale;
      let deltaLeft = 0;
      if (clientLeft < containerRect.left + 16) {
        deltaLeft = clientLeft - (containerRect.left + 32);
      } else if (clientRight > containerRect.right - 16) {
        deltaLeft = clientRight - (containerRect.right - 32);
      }

      if (Math.abs(deltaTop) >= 6 || Math.abs(deltaLeft) >= 6) {
        ignoreScrollHideUntilRef.current = Date.now() + 550;
        container.scrollTo({
          top: Math.max(0, container.scrollTop + deltaTop),
          left: Math.max(0, container.scrollLeft + deltaLeft),
          behavior: isEinkReader && isStrictEinkActiveInDom() ? 'auto' : 'smooth',
        });
      }
    };

    syncHorizontalWordVisible();
    return pacerCursorStore.subscribe(syncHorizontalWordVisible);
  }, [
    wordPacer.enabled,
    reflowMode,
    scrollMode,
    displayPageViewport,
    effectiveTwoPageSpread,
    spreadPair.rightPage,
    primaryDisplayPage,
    pacerWordsVersion,
    primaryPageWords,
    isEinkReader,
    pacerCursorStore,
  ]);

  const tableTaggedWordsRef = useRef<WeakSet<ReadonlyArray<PacerWordTokenLike>>>(new WeakSet());

  const extractReadableWordsForPage = useCallback(
    async (targetPg: number): Promise<ReadonlyArray<PacerWordTokenLike>> => {
      const cached = pacerPageWordsRef.current.get(targetPg);
      if (cached && (reflowModeRef.current || tableTaggedWordsRef.current.has(cached))) {
        return cached;
      }
      if (!pdfDoc) return cached ?? [];
      const pageTopicTitle = findTopicForPage(bookTopicsRef.current, targetPg, activeTopicId)?.title;
      if (reflowModeRef.current) {
        try {
          const reflow = await extractPdfPageReflowContent(pdfDoc, targetPg, book.id, {
            bookTitle: bookTitleRef.current,
            topicTitle: pageTopicTitle,
            renderVisualCrops: false,
          });
          const latestCached = pacerPageWordsRef.current.get(targetPg);
          if (latestCached) return latestCached;
          const words = extractReflowPageWordTokens(reflow.blocks);
          pacerPageWordsRef.current.set(targetPg, words);
          setPacerWordsVersion((v) => v + 1);
          return words;
        } catch {
          return [];
        }
      }
      let pdfPage: PDFPageProxy | null = null;
      try {
        pdfPage = await pdfDoc.getPage(targetPg);
        const baseVp = pdfPage.getViewport({ scale: 1 });
        if (cached && cached.length > 0 && 'x1' in cached[0]) {
          const tagged = annotatePdfWordsWithTableRegions(
            cached as ReadonlyArray<IndexedPdfWord>,
            targetPg,
            baseVp.width,
            baseVp.height
          );
          tableTaggedWordsRef.current.add(tagged);
          pacerPageWordsRef.current.set(targetPg, tagged);
          return tagged;
        }
        const tc = await pdfPage.getTextContent();
        const positioned = extractCanonicalPositionedTextItems(baseVp, tc.items);
        const spatial = buildPageWordSpatialIndex(positioned, baseVp.width, {
          pdfHeight: baseVp.height,
          bookTitle: bookTitleRef.current,
          topicTitle: pageTopicTitle,
        });
        const tagged = annotatePdfWordsWithTableRegions(
          spatial.words,
          targetPg,
          baseVp.width,
          baseVp.height
        );
        tableTaggedWordsRef.current.add(tagged);
        const latestCached = pacerPageWordsRef.current.get(targetPg);
        if (latestCached && tableTaggedWordsRef.current.has(latestCached)) return latestCached;
        pacerPageWordsRef.current.set(targetPg, tagged);
        setPacerWordsVersion((v) => v + 1);
        return tagged;
      } catch {
        return cached ?? [];
      } finally {
        pdfPage?.cleanup();
      }
    },
    [pdfDoc, book.id, activeTopicId]
  );

  const {
    speechActiveSource,
    isSpeakingSelection,
    showSpeechRuleModal,
    setShowSpeechRuleModal,
    speechRuleInitialTerm,
    stopDockSpeech,
    stopSelectionSpeech,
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
  } = useReaderSpeechController({
    bookId: book.id,
    bookTitle: book.title,
    bookAbbreviations: book.abbreviations,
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
  });

  const {
    stepPacer, stepPacerSentence, stepPacerRef, handleTogglePacerPlay,
    togglePacerPlayRef, handleCloseWordPacer,
  } = useReaderPacerPlayback(readingAids, {
    pageNumberRef, totalPagesRef, effectiveTwoPageSpreadRef, spreadPairRef,
    setPageNumber, stopDockSpeech, flashNotice,
  });

  const handleToggleWordPacer = useCallback(() => {
    setShowOverflowMenu(false);
    if (wordPacer.enabled) {
      handleCloseWordPacer();
    } else {
      setTool('read');
      setPacerIsPlaying(false);
      // useReaderPacerPosition anchors the cursor when the pacer becomes enabled.
      updateWordPacer(prev => ({ ...prev, enabled: true }));
    }
    keepChromeAwake();
  }, [wordPacer.enabled, handleCloseWordPacer, setPacerIsPlaying, updateWordPacer, keepChromeAwake]);

  const skipScanTokenRef = useRef<number>(0);
  const handleSkipToNextReadablePage = useCallback(async () => {
    if (!wordPacer.enabled && !bionicReading.enabled) return;
    const maxPages = Math.max(1, totalPagesRef.current);
    const anchorPage = wordPacer.enabled ? pacerActivePageRef.current : pageNumberRef.current;
    const startFrom = Math.max(1, Math.min(maxPages, anchorPage + 1));
    if (startFrom > maxPages) {
      flashNotice('Reached end of book');
      return;
    }
    const token = ++skipScanTokenRef.current;
    let foundPage: number | null = null;

    if (pdfDoc) {
      for (let p = startFrom; p <= maxPages; p++) {
        if (skipScanTokenRef.current !== token) return;
        const cachedWords = pacerPageWordsRef.current.get(p);
        if (cachedWords) {
          if (findFirstReadableWordIndex(cachedWords) !== null) {
            foundPage = p;
            break;
          }
          continue;
        }
        let pdfPage: PDFPageProxy | null = null;
        try {
          pdfPage = await pdfDoc.getPage(p);
          if (skipScanTokenRef.current !== token) return;
          const baseVp = pdfPage.getViewport({ scale: 1 });
          const tc = await pdfPage.getTextContent();
          if (skipScanTokenRef.current !== token) return;
          const positioned = extractCanonicalPositionedTextItems(baseVp, tc.items);
          const pageTopicTitle = findTopicForPage(bookTopicsRef.current, p, activeTopicId)?.title;
          const spatial = buildPageWordSpatialIndex(positioned, baseVp.width, {
            pdfHeight: baseVp.height,
            bookTitle: bookTitleRef.current,
            topicTitle: pageTopicTitle,
          });
          const hasReadable = findFirstReadableWordIndex(spatial.words) !== null;
          if (hasReadable) {
            foundPage = p;
            break;
          }
        } catch {
          // Ignore unreadable page and keep scanning
        } finally {
          pdfPage?.cleanup();
        }
      }
    } else {
      foundPage = startFrom;
    }

    if (skipScanTokenRef.current !== token) return;
    if (foundPage === null) {
      flashNotice('No further pages with selectable text');
      return;
    }

    if (wordPacer.enabled) {
      const existing = pacerPageWordsRef.current.get(foundPage);
      if (existing) {
        pacerPendingTargetRef.current = null;
        syncPacerCursor(foundPage, findFirstReadableWordIndex(existing), true);
      } else {
        pacerPendingTargetRef.current = { page: foundPage, edge: 'first' };
        syncPacerCursor(foundPage, null, true);
      }
    }
    if (foundPage !== pageNumberRef.current) {
      setPageNumber(foundPage);
    }
    flashNotice(`Skipped to p. ${foundPage} with selectable text`);
  }, [wordPacer.enabled, bionicReading.enabled, pdfDoc, flashNotice, syncPacerCursor]);

  const toggleSpeechPlayRef = useRef(handleToggleSpeechPlay);
  toggleSpeechPlayRef.current = handleToggleSpeechPlay;
  const stepSpeechSentenceRef = useRef(handleSpeechStepSentence);
  stepSpeechSentenceRef.current = handleSpeechStepSentence;

  const pacerActivePageWords = useMemo(() => {
    void pacerWordsVersion;
    return pacerPageWordsRef.current.get(pacerActivePage);
  }, [pacerActivePage, pacerWordsVersion]);

  const pacerHasScannedNoWords =
    wordPacer.enabled &&
    Array.isArray(pacerActivePageWords) &&
    findFirstReadableWordIndex(pacerActivePageWords) === null;

  const bionicHasScannedNoWords = useMemo(() => {
    void pacerWordsVersion;
    if (!bionicReading.enabled || wordPacer.enabled) return false;
    if (!reflowMode && scrollMode !== 'vertical' && effectiveTwoPageSpread && spreadPair.rightPage !== null) {
      const leftWords = pacerPageWordsRef.current.get(spreadPair.leftPage);
      const rightWords = pacerPageWordsRef.current.get(spreadPair.rightPage);
      return (
        Array.isArray(leftWords) &&
        findFirstReadableWordIndex(leftWords) === null &&
        Array.isArray(rightWords) &&
        findFirstReadableWordIndex(rightWords) === null
      );
    }
    const targetPg = !reflowMode && scrollMode !== 'vertical' ? primaryDisplayPage : pageNumber;
    const words = pacerPageWordsRef.current.get(targetPg);
    return Array.isArray(words) && findFirstReadableWordIndex(words) === null;
  }, [
    bionicReading.enabled,
    wordPacer.enabled,
    reflowMode,
    scrollMode,
    effectiveTwoPageSpread,
    spreadPair.leftPage,
    spreadPair.rightPage,
    primaryDisplayPage,
    pageNumber,
    pacerWordsVersion,
  ]);

  // Sync pageNumber when parent jumps to a specific location (e.g. from Global Search),
  // ignoring echoes caused by our own debounced persistence flush
  useEffect(() => {
    const bookChanged = lastSyncedBookIdRef.current !== book.id;
    lastSyncedBookIdRef.current = book.id;
    if (!bookChanged && initialPage === lastFlushedPageRef.current) {
      return;
    }
    lastFlushedPageRef.current = initialPage;
    pendingVisitedPagesRef.current.clear();
    pageFlipRequestedAtRef.current = nowPerfMs();
    setPageNumber(initialPage);
  }, [initialPage, book.id]);

  // Auto-hide reader bars after calm inactivity while reading
  useEffect(() => {
    if (!prefs.hide || !chromeVisible || hasPinnedOverlay) return;
    const timer = window.setTimeout(() => {
      setChromeVisible(false);
    }, prefs.delay*1000);
    return () => window.clearTimeout(timer);
  }, [chromeVisible, hasPinnedOverlay, chromeActivityNonce,prefs.hide,prefs.delay]);

  // Close overflow menu when tapping outside it
  useEffect(() => {
    if (!showOverflowMenu) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (
        overflowMenuRef.current?.contains(target) ||
        overflowTriggerRef.current?.contains(target)
      ) {
        return;
      }
      setShowOverflowMenu(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [showOverflowMenu]);

  // Track viewport orientation & scroll container width so PDF page auto-refits on rotate
  useEffect(() => {
    const updateOrientation = () => {
      setIsLandscapeViewport(window.innerWidth > window.innerHeight);
      setViewportHeight(window.innerHeight);
    };
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);

    const el = readerStageRef.current ?? scrollContainerRef.current;
    let resizeTimer: number | null = null;
    let ro: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver((entries) => {
        const w = Math.round(entries[0]?.contentRect.width ?? el.clientWidth);
        if (w <= 0) return;
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          setContainerWidth((prev) => (Math.abs(prev - w) >= 8 ? w : prev));
        }, 100);
      });
      ro.observe(el);
    }

    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      ro?.disconnect();
    };
  }, [reflowMode, scrollMode, loadError]);

  // Document open/destroy, active page rendering, pre-render cache, and in-doc search are managed by usePdfDocumentLifecycle.

  const handleToggleAutoCrop = useCallback(() => {
    setAutoCropMargins((prev) => {
      const next = !prev;
      if (next) {
        // Apply a crisp initial 1.18x margin-trim boost (auto-refined per page)
        if (zoomRef.current < 1.15) {
          zoomRef.current = 1.18;
          setZoom(1.18);
        }
        flashNotice('Auto-Crop Margins ON — wide margins trimmed');
      } else {
        setMarginCrop(null);
        if (columnSnap === 'full' && Math.abs(zoomRef.current - 1.18) < 0.05) {
          zoomRef.current = 1.0;
          setZoom(1.0);
        }
        flashNotice('Auto-Crop Margins OFF');
      }
      return next;
    });
  }, [columnSnap, flashNotice]);

  const handleColumnSnap = useCallback(
    (tapXRatio: number) => {
      const result = computeColumnSnapTarget({
        tapXRatio,
        currentlySnapped: columnSnap,
        autoCropWidthRatio: marginCrop?.effectiveWidthRatio ?? 1,
        maxZoom: MAX_PDF_ZOOM,
      });
      setColumnSnap(result.column);
      const nextZoom = clampPdfZoom(result.targetZoom);
      zoomRef.current = nextZoom;
      setZoom(nextZoom);

      const container = scrollContainerRef.current;
      if (container) {
        const estMaxLeft = Math.max(0, container.clientWidth * (nextZoom - 1));
        const targetLeft =
          result.column === 'full'
            ? 0
            : Math.round(estMaxLeft * result.scrollLeftFraction);
        pendingScrollRestoreRef.current = {
          scrollLeft: targetLeft,
          scrollTop: container.scrollTop,
        };
      }
      flashNotice(
        result.column === 'full'
          ? 'Full page width (100%)'
          : result.column === 'left'
          ? `Left column snap (${formatZoomPercent(nextZoom)})`
          : `Right column snap (${formatZoomPercent(nextZoom)})`
      );
    },
    [columnSnap, marginCrop?.effectiveWidthRatio, flashNotice]
  );

  // Buffer visited pages locally and flush to workspace/IndexedDB only after 1,350 ms settle
  useEffect(() => {
    const prevPage = prevPageRef.current;
    prevPageRef.current = pageNumber;

    // Only clear text selection if a selection/handle is actually active (avoids extra re-render per flip)
    if (selectionDraftRef.current || selectionOverlayRef.current?.isActive()) {
      clearTextSelection();
    }
    setActiveAnnotNoteId((prev) => (prev !== null ? null : prev));
    setMarkerDismissed((prev) => (prev ? false : prev));

    if (prevPage !== pageNumber) {
      pendingVisitedPagesRef.current.add(pageNumber);
      if (persistTimerRef.current !== null) {
        window.clearTimeout(persistTimerRef.current);
      }
      persistTimerRef.current = window.setTimeout(() => {
        flushPendingPagePersistence();
      }, 1350);

      if (!reflowMode && scrollMode === 'horizontal' && !(isEinkReader && isStrictEinkActiveInDom())) {
        setPageFlipAnim({
          dir: pageNumber > prevPage ? 'next' : 'prev',
          nonce: Date.now(),
        });
      }
      if (scrollContainerRef.current && scrollMode === 'horizontal' && !reflowMode) {
        ignoreScrollHideUntilRef.current = Date.now() + 450;
        scrollContainerRef.current.scrollTop = 0;
        scrollContainerRef.current.scrollLeft = 0;
        lastScrollTopRef.current = 0;
      }
    }
  }, [
    pageNumber,
    reflowMode,
    scrollMode,
    isEinkReader,
    clearTextSelection,
    flushPendingPagePersistence,
  ]);

  const applyZoomKeepingFocalPoint = useCallback(
    (nextZoomRaw: number, focalX?: number, focalY?: number) => {
      const prevZoom = zoomRef.current;
      const nextZoom = clampPdfZoom(nextZoomRaw);
      if (nextZoom === prevZoom) return;
      const container = scrollContainerRef.current;
      if (container) {
        const fx = focalX ?? container.clientWidth / 2;
        const fy = focalY ?? container.clientHeight / 2;
        pendingScrollRestoreRef.current = computeFocalScrollPosition({
          scrollLeft: container.scrollLeft,
          scrollTop: container.scrollTop,
          focalX: fx,
          focalY: fy,
          previousZoom: prevZoom,
          nextZoom,
        });
      }
      zoomRef.current = nextZoom;
      setZoom(nextZoom);
    },
    []
  );

  // Pre-paint scroll & transform reset in Horizontal Page Flip mode so zooming never
  // snaps back to the previous scale or flickers before the crisp render finishes.
  useLayoutEffect(() => {
    if (reflowMode || scrollMode === 'vertical') return;
    const pageEl = pageContainerRef.current;
    if (pageEl) {
      pageEl.style.transform = '';
      pageEl.style.transformOrigin = '';
      pageEl.style.willChange = '';
    }
    if (pinchBadgeRef.current) {
      pinchBadgeRef.current.style.opacity = '0';
    }
    const pending = pendingScrollRestoreRef.current;
    const container = scrollContainerRef.current;
    if (pending && container) {
      pendingScrollRestoreRef.current = null;
      ignoreScrollHideUntilRef.current = Date.now() + 600;
      container.scrollLeft = pending.scrollLeft;
      container.scrollTop = pending.scrollTop;
      lastScrollTopRef.current = pending.scrollTop;
    }
  }, [zoom, containerWidth, spreadPair.isSpreadActive, reflowMode, scrollMode]);

  const handleSaveBookmark = useCallback(
    (input: SaveBookmarkInput) => {
      const nextBookmarks = addOrUpdateBookmark(book.bookmarks, input);
      onUpdateBook(applyBookmarksToBook(book, nextBookmarks));
      if (input.isFolder) {
        flashNotice(`Created folder "${input.label}"`);
      } else {
        flashNotice(`Pinned "${input.label}" (p. ${input.pageNumber})`);
      }
    },
    [book, onUpdateBook, flashNotice]
  );

  const handleDeleteBookmark = useCallback(
    (bookmarkId: string) => {
      const nextBookmarks = removeBookmark(book.bookmarks, bookmarkId);
      onUpdateBook(applyBookmarksToBook(book, nextBookmarks));
      flashNotice('Removed bookmark');
    },
    [book, onUpdateBook, flashNotice]
  );

  const [showTocEditor, setShowTocEditor] = useState(false);

  const {
    handleOpenPageInLayout, handleSelectReadingMode, handleToggleTwoPageSpread,
  } = useReaderLayoutControls({
    setTwoPageSpread, setTool, setColumnSnap, setZoom, zoomRef, flashNotice, setShowOverflowMenu,
    keepChromeAwake, setReflowMode, setScrollMode, reflowMode, setPageNumber,
  });

  const handleVerticalScrollTopChange = useCallback((top: number) => {
    verticalScrollTopRef.current = top;
  }, []);

  const handleVerticalScrollChromeIntent = useCallback(
    (intent: 'hide' | 'show') => {
      if (intent === 'hide' && !hasPinnedOverlay) {
        setChromeVisible(false);
      }
    },
    [hasPinnedOverlay]
  );

  const buildCurrentTabSnapshot = useCallback((): ReaderTabSnapshot => {
    return {
      bookId: book.id,
      pageNumber: pageNumberRef.current,
      scrollTop:
        scrollMode === 'vertical'
          ? verticalScrollTopRef.current
          : scrollContainerRef.current?.scrollTop ?? 0,
      zoom: zoomRef.current,
      topicId: currentTopic?.id ?? activeTopicId,
      reflowMode,
    };
  }, [book.id, scrollMode, currentTopic?.id, activeTopicId, reflowMode]);

  const handleSwitchVolumeTab = useCallback(
    (targetBookId: string) => {
      if (!onSwitchTab || targetBookId === book.id) return;
      flushPendingPagePersistence();
      onSwitchTab(targetBookId, buildCurrentTabSnapshot());
    },
    [book.id, onSwitchTab, flushPendingPagePersistence, buildCurrentTabSnapshot]
  );

  const handleAddVolumeTab = useCallback(
    (targetBookId: string) => {
      if (!onAddTab) return;
      flushPendingPagePersistence();
      onAddTab(targetBookId, buildCurrentTabSnapshot());
    },
    [onAddTab, flushPendingPagePersistence, buildCurrentTabSnapshot]
  );

  const handleStepPage = useCallback((delta: -1 | 1) => {
    pageFlipRequestedAtRef.current = nowPerfMs();
    setPageNumber((p) =>
      stepSpreadPage(p, delta, totalPagesRef.current, effectiveTwoPageSpreadRef.current)
    );
  }, []);

  // Two-finger pinch-to-zoom + Single-finger horizontal swipe-to-flip pages + Ctrl/Cmd+Wheel
  useReaderTouchAndWheelGestures({
    swipeSensitivity:prefs.swipe,pinchSensitivity:prefs.pinch,reverse:false,
    scrollContainerRef,
    pageContainerRef,
    pinchBadgeRef,
    selectionOverlayRef,
    activePointerIdRef,
    autoInkPointerIdRef,
    reflowModeRef,
    scrollModeRef,
    toolRef,
    zoomRef,
    pageNumberRef,
    totalPagesRef,
    effectiveTwoPageSpreadRef,
    lastPinchEndAtRef,
    lastSwipeFlipAtRef,
    applyZoomKeepingFocalPoint,
    cancelPendingLongPress,
    cancelPendingSingleTap,
    setSwipeHint,
    setPageNumber,
    reflowMode,
    scrollMode,
    loadError,
  });

  // Non-passive touch protection on the active annotation drag overlay so finger/stylus strokes
  // never get hijacked or cancelled by Android WebView touch-pan scroll recognition.
  useEffect(() => {
    const overlay = dragOverlayRef.current;
    if (!overlay || tool === 'read') return;

    const isStylusTouch = (list: TouchList): boolean => {
      for (let i = 0; i < list.length; i++) {
        const t = list[i] as Touch & { touchType?: string };
        if (t.touchType === 'stylus') return true;
      }
      return false;
    };

    const onOverlayTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (!palmRejectionRef.current || isStylusTouch(e.touches)) {
        e.preventDefault();
      }
    };

    const onOverlayTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (
        !palmRejectionRef.current ||
        activePointerIdRef.current !== null ||
        selectionOverlayRef.current?.isDragging() ||
        isStylusTouch(e.touches)
      ) {
        e.preventDefault();
      }
    };

    overlay.addEventListener('touchstart', onOverlayTouchStart, { passive: false });
    overlay.addEventListener('touchmove', onOverlayTouchMove, { passive: false });
    return () => {
      overlay.removeEventListener('touchstart', onOverlayTouchStart);
      overlay.removeEventListener('touchmove', onOverlayTouchMove);
    };
  }, [tool, reflowMode, scrollMode, loadError]);

  // Non-passive stylus touchstart guard on the page surface for Read Mode Stylus Auto-Ink
  useEffect(() => {
    const pageEl = pageContainerRef.current;
    if (!pageEl || tool !== 'read') return;
    const onSurfaceTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0] as Touch & { touchType?: string };
      if (t.touchType === 'stylus') {
        e.preventDefault();
      }
    };
    pageEl.addEventListener('touchstart', onSurfaceTouchStart, { passive: false });
    return () => {
      pageEl.removeEventListener('touchstart', onSurfaceTouchStart);
    };
  }, [tool, reflowMode, scrollMode, loadError]);

  // Keyboard shortcuts (Ctrl/Cmd+F search, + / - / 0 for zoom, ArrowLeft / ArrowRight for page turns)
  useReaderKeyboardShortcuts({
    setShowDocSearch,
    keepChromeAwake,
    docSearchInputRef,
    showCardModal,
    showCompleteSheet,
    showSaveSheet,
    showDocSearch,
    wordPacerEnabled: wordPacer.enabled,
    undoAnnotRef,
    redoAnnotRef,
    handleJumpBack,
    zoomRef,
    applyZoomKeepingFocalPoint,
    setColumnSnap,
    speechPrefsRef,
    toggleSpeechPlayRef,
    togglePacerPlayRef,
    stepSpeechSentenceRef,
    stepPacerRef,
    totalPagesRef,
    effectiveTwoPageSpreadRef,
    setPageNumber,
  });

  const resolveAnnotationText = useCallback((ann: PdfAnnotation): string => {
    const direct = ann.selectedText?.trim() || ann.noteText?.trim();
    if (direct) return direct;
    return extractTextForPdfRects(pageTextItemsRef.current, ann.rects);
  }, []);

  // Extract live selection bounds inside the PDF text layer (supports Android selection handles)
  const readCurrentSelectionDraft = useCallback((): {
    text: string;
    rects: PdfRect[];
    anchorRect?: DOMRect;
  } | null => {
    if (toolRef.current !== 'read' || !pageViewport || !pageContainerRef.current) return null;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;

    const range = sel.getRangeAt(0);
    if (
      textLayerRef.current &&
      !textLayerRef.current.contains(range.commonAncestorContainer) &&
      !pageContainerRef.current.contains(range.commonAncestorContainer)
    ) {
      return null;
    }

    const text = sel.toString().replace(/\s+/g, ' ').trim();
    if (text.length < 2) return null;

    const containerRect = pageContainerRef.current.getBoundingClientRect();
    const clientRects = Array.from(range.getClientRects()).filter(
      (r) => r.width > 2 && r.height > 2
    );

    const rawPdfRects: PdfRect[] = clientRects.map((r) => {
      const lx1 = r.left - containerRect.left;
      const lx2 = r.right - containerRect.left;
      const ly1 = r.top - containerRect.top;
      const ly2 = r.bottom - containerRect.top;
      return {
        x1: Math.max(0, lx1 / pageViewport.scale),
        x2: Math.min(pageViewport.pdfWidth, lx2 / pageViewport.scale),
        y1: Math.max(0, pageViewport.pdfHeight - ly2 / pageViewport.scale),
        y2: Math.min(pageViewport.pdfHeight, pageViewport.pdfHeight - ly1 / pageViewport.scale),
      };
    });

    const normalized = normalizeHighlightRects(rawPdfRects);
    if (normalized.length === 0) return null;
    return { text, rects: normalized, anchorRect: range.getBoundingClientRect() };
  }, [pageViewport]);

  const handleTextSelectionCheck = useCallback(() => {
    if (nativeAndroid || selectionOverlayRef.current?.isActive()) return;
    setSelectionDraft(readCurrentSelectionDraft());
  }, [nativeAndroid, readCurrentSelectionDraft]);

  // Continuous selectionchange listener on non-Android desktop browsers (Android uses custom word-snap handles)
  useEffect(() => {
    if (nativeAndroid || tool !== 'read' || !pageViewport || reflowMode || scrollMode === 'vertical') {
      return;
    }
    let timer: number | null = null;
    const onSelectionChange = () => {
      if (selectionOverlayRef.current?.isActive()) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (selectionOverlayRef.current?.isActive()) return;
        setSelectionDraft(readCurrentSelectionDraft());
      }, 110);
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', onSelectionChange);
      if (timer) window.clearTimeout(timer);
    };
  }, [nativeAndroid, tool, pageViewport, reflowMode, scrollMode, readCurrentSelectionDraft]);

  const commitTextSelectionAnnotation = useCallback(
    (
      kind: 'highlight' | 'underline',
      alsoOpenCard: boolean,
      overrideColor?: HighlightColor,
      noteText?: string
    ) => {
      const draft = selectionDraft ?? (nativeAndroid ? null : readCurrentSelectionDraft());
      if (!draft) return;
      const targetPage =
        'pageNumber' in draft && typeof draft.pageNumber === 'number'
          ? draft.pageNumber
          : primaryDisplayPage;
      const chosenColor = overrideColor ?? highlightColor;
      const cleanedNote = noteText?.trim() || undefined;
      const newAnn: PdfAnnotation = {
        id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        bookId: book.id,
        pageNumber: targetPage,
        kind,
        color: chosenColor,
        rects: normalizeHighlightRects(draft.rects),
        selectedText: draft.text,
        noteText: cleanedNote,
        createdAt: Date.now(),
        syncedToPdf: false,
        source: 'vade',
      };
      onAddAnnotation(newAnn);
      setAnnotHistory((prev) => pushAnnotationAction(prev, { type: 'add', ann: newAnn }));
      clearTextSelection();
      flashNotice(
        cleanedNote
          ? `Saved highlight + note on p. ${targetPage}`
          : kind === 'underline'
          ? `Underline saved offline on p. ${targetPage} — tap Save PDF to embed`
          : `Highlight saved offline on p. ${targetPage} — tap Save PDF to embed`,
        { canUndo: true }
      );

      if (alsoOpenCard) {
        openCardModalFromHighlight(draft.text, targetPage);
      }
    },
    [
      selectionDraft,
      nativeAndroid,
      readCurrentSelectionDraft,
      highlightColor,
      book.id,
      primaryDisplayPage,
      onAddAnnotation,
      clearTextSelection,
      flashNotice,
      openCardModalFromHighlight,
    ]
  );

  const handleSwipeAnnotationCommit = useCallback(
    (
      kind: 'highlight' | 'underline',
      draft: { text: string; rects: PdfRect[]; pageNumber?: number }
    ) => {
      const normalizedRects = normalizeHighlightRects(draft.rects);
      if (normalizedRects.length === 0) return;
      const targetPage = draft.pageNumber ?? primaryDisplayPage;
      const newAnn: PdfAnnotation = {
        id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        bookId: book.id,
        pageNumber: targetPage,
        kind,
        color: highlightColor,
        rects: normalizedRects,
        selectedText: draft.text || undefined,
        createdAt: Date.now(),
        syncedToPdf: false,
        source: 'vade',
      };
      onAddAnnotation(newAnn);
      setAnnotHistory((prev) => pushAnnotationAction(prev, { type: 'add', ann: newAnn }));
      flashNotice(
        kind === 'underline'
          ? `Underline saved on p. ${targetPage} with captured text`
          : `Highlight saved on p. ${targetPage} with captured text`,
        { canUndo: true }
      );
    },
    [book.id, primaryDisplayPage, highlightColor, onAddAnnotation, flashNotice]
  );

  const handleExternalPageSelectionCommit = useCallback(
    (
      draft: {
        text: string;
        rects: PdfRect[];
        pageNumber: number;
        anchorRect?: DOMRect;
      } | null
    ) => {
      if (draft) {
        selectionOverlayRef.current?.clear();
        setSelectionDraft(draft);
      } else {
        setSelectionDraft(null);
      }
    },
    []
  );

  // Bind Android native floating ActionMode context menu callbacks ("Highlight" / "Make Card")
  useEffect(() => {
    const win = window as unknown as {
      __vadeContextAction?: (action: 'highlight' | 'highlight_card') => void;
    };
    win.__vadeContextAction = (action) => {
      commitTextSelectionAnnotation('highlight', action === 'highlight_card');
    };
    return () => {
      delete win.__vadeContextAction;
    };
  }, [commitTextSelectionAnnotation]);

  // Pointer coordinate helpers (CSS px & PDF user-space points)
  const getRelativePoint = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = pageContainerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
    };
  };

  const toPdfInkPoint = useCallback(
    (pt: { x: number; y: number }, pressure?: number): PdfInkPoint | null => {
      if (!pageViewport) return null;
      return {
        x: Math.max(0, Math.min(pageViewport.pdfWidth, pt.x / pageViewport.scale)),
        y: Math.max(
          0,
          Math.min(pageViewport.pdfHeight, pageViewport.pdfHeight - pt.y / pageViewport.scale)
        ),
        p: options.pressure && typeof pressure === 'number' && pressure > 0 ? Number((pressure**(prefs.pressureCurve/100)).toFixed(3)) : undefined,
      };
    },
    [pageViewport, options.pressure,prefs.pressureCurve]
  );

  const commitInkStroke = useCallback(
    (rawStroke: PdfInkPoint[]) => {
      if (rawStroke.length < 2) return;
      const simplified = simplifyInkStroke(rawStroke, prefs.smoothing);
      const bounds = computeInkStrokeBounds([simplified], Math.max(2, penStrokeWidth));
      if (!bounds) return;

      // Average stylus pressure gently modulates saved stroke width
      const pressures = simplified
        .map((pt) => pt.p)
        .filter((p): p is number => typeof p === 'number' && p > 0);
      const avgP =
        pressures.length > 0
          ? pressures.reduce((acc, v) => acc + v, 0) / pressures.length
          : undefined;
      const effectiveWidthPdf = avgP
        ? Number((penStrokeWidth * (0.7 + avgP * 0.65)).toFixed(2))
        : penStrokeWidth;

      const newInkAnnot: PdfAnnotation = {
        id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        bookId: book.id,
        pageNumber: primaryDisplayPage,
        kind: 'ink',
        color: highlightColor,
        rects: [bounds],
        strokes: [simplified],
        strokeWidth: effectiveWidthPdf,
        createdAt: Date.now(),
        syncedToPdf: false,
        source: 'vade',
      };
      onAddAnnotation(newInkAnnot);
      setAnnotHistory((prev) => pushAnnotationAction(prev, { type: 'add', ann: newInkAnnot }));
    },
    [book.id, primaryDisplayPage, highlightColor, penStrokeWidth, onAddAnnotation,prefs.smoothing]
  );

  const tryEraseInkStrokeAt = useCallback(
    (pdfPt: PdfInkPoint) => {
      const hitId = findHitInkStrokeAnnotation(annotations, primaryDisplayPage, pdfPt, prefs.eraser);
      if (!hitId || erasedIdsInDragRef.current.has(hitId)) return;
      const targetAnn = annotations.find((a) => a.id === hitId);
      if (!targetAnn) return;
      erasedIdsInDragRef.current.add(hitId);
      onDeleteAnnotation(hitId);
      setAnnotHistory((prev) => pushAnnotationAction(prev, { type: 'delete', ann: targetAnn }));
    },
    [annotations, primaryDisplayPage, onDeleteAnnotation,prefs.eraser]
  );

  const noteStylusActivity = useCallback(() => {
    lastStylusSeenAtRef.current = Date.now();
    if (!stylusDetected) {
      setStylusDetected(true);
      if (!palmRejectionRef.current) {
        setPalmRejection(true);
        flashNotice('Stylus detected — Palm Rejection enabled');
      }
    }
  }, [stylusDetected, flashNotice]);

  const {
    handlePageSurfacePointerDown,
    handlePageSurfacePointerMove,
    handlePageSurfacePointerUp,
    handleOverlayPointerDown,
    handleOverlayPointerMove,
    handleOverlayPointerUp,
  } = useReaderAnnotationPointerTools({
    bookId: book.id,
    primaryDisplayPage,
    tool,
    toolRef,
    penSubTool,
    highlightColor,
    straightLineHighlight,
    palmRejection,
    reflowMode,
    scrollMode,
    pageViewport,
    pageContainerRef,
    canvasRef,
    selectionOverlayRef,
    pageTextItemsRef,
    activePointerIdRef,
    autoInkPointerIdRef,
    activeSwipeHighlightPointerRef,
    lastStylusSeenAtRef,
    longPressOriginRef,
    longPressTimerRef,
    suppressNextTapUntilRef,
    dragOriginRef,
    dragBox,
    setDragBox,
    liveInkStrokeRef,
    liveInkPathRef,
    setLiveInkStroke,
    erasedIdsInDragRef,
    setIsActiveAnnotationStroke,
    getRelativePoint,
    toPdfInkPoint,
    cancelPendingLongPress,
    noteStylusActivity,
    commitInkStroke,
    tryEraseInkStrokeAt,
    onAddAnnotation,
    setAnnotHistory,
    flashNotice,
    handleSnipCommitted,
  });

  // Annotation undo/redo is managed uniformly via annotHistory + handleUndoAnnotation / handleRedoAnnotation

  const { saveBusy, handleEmbedAndExportPdf, handleExportXfdf } = useReaderPdfExport({
    book, annotations, onMarkAnnotationsSynced, setShowSaveSheet, flashNotice, onJobError,
  });

  // Explicit topic completion (with optional quick active-recall pearl)
  const handleConfirmComplete = () => {
    if (!currentTopic) return;
    let totalCardsForTopic = topicCards.length;
    const front = quickPearlFront.trim();
    const back = quickPearlBack.trim();

    if ((front.length > 0 || back.length > 0) && (front.length < 4 || back.length < 4)) {
      setCompleteError(
        'Fill in both prompt and takeaway (or leave both blank to mark complete directly).'
      );
      return;
    }

    if (front.length >= 4 && back.length >= 4) {
      onAddCard({
        bookId: book.id,
        bookTitle: book.title,
        topicId: currentTopic.id,
        topicTitle: currentTopic.title,
        pageNumber,
        front,
        back,
      });
      totalCardsForTopic += 1;
    }

    onCompleteTopic(book.id, currentTopic.id, selectedConfidence, totalCardsForTopic);
    setQuickPearlFront('');
    setQuickPearlBack('');
    setCompleteError('');
    setShowCompleteSheet(false);
    flashNotice(`Marked "${currentTopic.title}" complete (${selectedConfidence})`);
  };

  const handleQuickToggleTopicComplete = useCallback(
    (topicToToggle: TopicSection) => {
      if (onToggleTopicComplete) {
        const nextStatus = onToggleTopicComplete(book.id, topicToToggle.id);
        if (nextStatus === 'completed') {
          flashNotice(`Marked "${topicToToggle.title}" complete`);
        } else if (nextStatus === 'unread') {
          flashNotice(`Marked "${topicToToggle.title}" unread`);
        }
        return;
      }
      if (topicToToggle.status !== 'completed') {
        onCompleteTopic(book.id, topicToToggle.id, 'solid', 0);
        flashNotice(`Marked "${topicToToggle.title}" complete`);
      }
    },
    [book.id, onToggleTopicComplete, onCompleteTopic, flashNotice]
  );

  const handleScrollViewport = (e: React.UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    const prevTop = lastScrollTopRef.current;
    lastScrollTopRef.current = top;

    if (Date.now() < ignoreScrollHideUntilRef.current || hasPinnedOverlay) {
      return;
    }
    if (prefs.hide && top - prevTop > 36 && top > 44 && chromeVisible) {
      setChromeVisible(false);
    }
  };

  const handleViewportTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tool !== 'read' || loadError) return;
    if (Date.now() < suppressNextTapUntilRef.current) return;
    if (Date.now() - lastPinchEndAtRef.current < 320) return;
    if (Date.now() - lastSwipeFlipAtRef.current < 320) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, textarea, [role="dialog"], [role="menu"], [data-selection-handle]'
      )
    ) {
      cancelPendingSingleTap();
      return;
    }

    const blockingModalOpen =
      showDocSearch ||
      showBookmarksDrawer ||
      showToc ||
      showCardModal ||
      showCompleteSheet ||
      showSaveSheet ||
      Boolean(activeAnnotNoteId) ||
      reflowSelectionActive;

    const isOnSecondarySpread = Boolean(
      target?.closest('[data-testid="pdf-spread-secondary-page"]')
    );
    const now = Date.now();
    const prevTap = lastTapRef.current;
    const isDoubleTap = prefs.doubleTap &&
      !isOnSecondarySpread &&
      !blockingModalOpen &&
      !showOverflowMenu &&
      prevTap !== null &&
      now - prevTap.time <= DOUBLE_TAP_WINDOW_MS &&
      Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= DOUBLE_TAP_MAX_SLOP_PX;

    // Double-tap toggles smoothly between Fit Width (100%) and smart reading zoom (175%)
    // anchored on the tapped point, cancelling any pending single-tap chrome toggle.
    if (isDoubleTap) {
      cancelPendingSingleTap();
      cancelPendingLongPress();
      lastTapRef.current = null;
      if (selectionOverlayRef.current?.isActive()) {
        clearTextSelection();
      }
      if (!reflowMode && scrollMode === 'horizontal' && pdfDoc) {
        const container = scrollContainerRef.current;
        const containerRect = container?.getBoundingClientRect();
        const focalX = containerRect ? e.clientX - containerRect.left : undefined;
        const focalY = containerRect ? e.clientY - containerRect.top : undefined;
        const nextZoom = computeSmartDoubleTapZoom(zoomRef.current);
        applyZoomKeepingFocalPoint(nextZoom, focalX, focalY);
        const badge = pinchBadgeRef.current;
        if (badge) {
          badge.textContent = formatZoomPercent(nextZoom);
          badge.style.opacity = '1';
          if (smartZoomBadgeTimerRef.current !== null) {
            window.clearTimeout(smartZoomBadgeTimerRef.current);
          }
          smartZoomBadgeTimerRef.current = window.setTimeout(() => {
            smartZoomBadgeTimerRef.current = null;
            if (pinchBadgeRef.current) {
              pinchBadgeRef.current.style.opacity = '0';
            }
          }, 680);
        }
      }
      return;
    }

    // Dismiss active annotation inspector cleanly without popping reader bars
    if (activeAnnotNoteIdRef.current) {
      cancelPendingSingleTap();
      lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
      setActiveAnnotNoteId(null);
      setAutoEditAnnotNote(false);
      setReflowSelectedAnnot(null);
      return;
    }

    // Single tap while text selection is active: dismiss cleanly without popping reader bars
    if (selectionOverlayRef.current?.isActive() || selectionDraftRef.current) {
      cancelPendingSingleTap();
      lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
      clearTextSelection();
      return;
    }
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
      cancelPendingSingleTap();
      lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
      return;
    }
    if (showOverflowMenu) {
      cancelPendingSingleTap();
      setShowOverflowMenu(false);
      return;
    }
    if (hasPinnedOverlay) return;

    // Single tap on a word while Word Glow Pacer is active jumps highlight straight to that word
    if (
      wordPacer.enabled &&
      !reflowMode &&
      scrollMode !== 'vertical' &&
      !isOnSecondarySpread
    ) {
      const pageRect = pageContainerRef.current?.getBoundingClientRect();
      const vp = pageViewportRef.current;
      if (
        pageRect &&
        vp &&
        e.clientX >= pageRect.left &&
        e.clientX <= pageRect.right &&
        e.clientY >= pageRect.top &&
        e.clientY <= pageRect.bottom
      ) {
        const pdfX = (e.clientX - pageRect.left) / vp.scale;
        const pdfY = vp.pdfHeight - (e.clientY - pageRect.top) / vp.scale;
        const hit = hitTestWordAtPdfPoint(getPageSpatialIndex().words, pdfX, pdfY, {
          maxDistancePt: 22,
        });
        if (hit) {
          cancelPendingSingleTap();
          lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
          handlePacerSelectWord(primaryDisplayPage, hit.index);
          return;
        }
      }
    }

    lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };

    const rect = e.currentTarget.getBoundingClientRect();
    const xFraction = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
    const yFraction = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.5;
    const currentMode: ReaderGestureMode = reflowMode
      ? 'reflow'
      : scrollMode === 'vertical'
        ? 'vertical'
        : 'horizontal';
    const tapAction = evaluateReaderTapZone({
      xFraction,
      yFraction,
      isEinkTapZonesEnabled: isEinkReader?einkTapZones:prefs.edgeTap,
      mode: currentMode,
    });

    // E-Ink hardware ergonomics: left/right margin taps flip pages without swipe ghosting (even in Immersive Mode)
    if (tapAction === 'next') {
      cancelPendingSingleTap();
      if (pageNumber < totalPages) handleStepPage(1);
      return;
    }
    if (tapAction === 'prev') {
      cancelPendingSingleTap();
      if (pageNumber > 1) handleStepPage(-1);
      return;
    }

    if (tapAction !== 'center' || e.detail > 1 || immersiveModeRef.current) return;

    // Wait briefly to disambiguate double-tap smart zoom so toolbars never flicker
    cancelPendingSingleTap();
    pendingTapTimerRef.current = window.setTimeout(() => {
      pendingTapTimerRef.current = null;
      setChromeVisible((visible) => {
        const next = !visible;
        if (next) {
          setChromeActivityNonce((n) => n + 1);
        }
        return next;
      });
    }, DOUBLE_TAP_WINDOW_MS);
  };

  const resolvedOpenTabs = useMemo<OpenReaderTab[]>(
    () =>
      openTabs && openTabs.length > 0
        ? openTabs
        : [{ bookId: book.id, title: book.title, pageNumber }],
    [openTabs, book.id, book.title, pageNumber]
  );
  const resolvedAllBooks = useMemo(
    () => (allBooks && allBooks.length > 0 ? allBooks : [book]),
    [allBooks, book]
  );
  const hasVolumeTabStrip =
    Boolean(onSwitchTab) &&
    (resolvedOpenTabs.length > 1 || resolvedAllBooks.length > 1);
  const fallbackTopBarHeight =
    54 +
    (hasVolumeTabStrip ? 40 : 0) +
    (showDocSearch ? 54 : 0) +
    (tool !== 'read' ? 46 : 0);
  const resolvedTopBarHeight = measuredTopBarHeight ?? fallbackTopBarHeight;
  const handleTopBarHeightChange = useCallback((heightPx: number) => {
    setMeasuredTopBarHeight((prev) => (prev === heightPx ? prev : heightPx));
  }, []);

  const handleVisiblePageChange = useCallback((pg: number) => {
    setPageNumber(pg);
  }, []);


  const handleCreateAnnotationFromReflow = useCallback(
    ({
      pageNumber: pg,
      kind,
      color,
      selectedText,
      rects,
      noteText,
      openNoteEditor,
      segments,
    }: {
      pageNumber: number;
      kind: 'highlight' | 'underline';
      color: HighlightColor;
      selectedText: string;
      rects: PdfAnnotation['rects'];
      noteText?: string;
      openNoteEditor?: boolean;
      segments?: Array<{ pageNumber: number; selectedText: string; rects: PdfAnnotation['rects'] }>;
    }) => {
      const cleanedNote = noteText?.trim() || undefined;
      const now = Date.now();
      if (segments && segments.length > 1) {
        const pairedAnns: PdfAnnotation[] = segments.map((seg, idx) => ({
          id: `ann_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          bookId: book.id,
          pageNumber: seg.pageNumber,
          kind,
          color,
          rects: seg.rects,
          selectedText: seg.selectedText,
          noteText: idx === 0 ? cleanedNote : undefined,
          createdAt: now + idx,
          source: 'vade',
          syncedToPdf: false,
        }));
        for (const ann of pairedAnns) {
          onAddAnnotation(ann);
        }
        setAnnotHistory((prev) => pushAnnotationAction(prev, { type: 'add-batch', anns: pairedAnns }));
        const firstPage = pairedAnns[0].pageNumber;
        const lastPage = pairedAnns[pairedAnns.length - 1].pageNumber;
        if (openNoteEditor) {
          setReflowSelectedAnnot(pairedAnns[0]);
          setAutoEditAnnotNote(true);
          setActiveAnnotNoteId(pairedAnns[0].id);
        } else {
          flashNotice(
            cleanedNote
              ? `Saved note across pp. ${firstPage}–${lastPage}`
              : kind === 'underline'
              ? `Underlined passage across pp. ${firstPage}–${lastPage}`
              : `Highlighted passage across pp. ${firstPage}–${lastPage}`,
            { canUndo: true }
          );
        }
        return;
      }

      const newAnn: PdfAnnotation = {
        id: `ann_${now}_${Math.random().toString(36).slice(2, 6)}`,
        bookId: book.id,
        pageNumber: pg,
        kind,
        color,
        rects,
        selectedText,
        noteText: cleanedNote,
        createdAt: now,
        source: 'vade',
        syncedToPdf: false,
      };
      onAddAnnotation(newAnn);
      setAnnotHistory((prev) => pushAnnotationAction(prev, { type: 'add', ann: newAnn }));
      if (openNoteEditor) {
        setReflowSelectedAnnot(newAnn);
        setAutoEditAnnotNote(true);
        setActiveAnnotNoteId(newAnn.id);
      } else {
        flashNotice(
          cleanedNote
            ? `Saved clinical note on p. ${pg}`
            : kind === 'underline'
            ? `Underlined passage on p. ${pg}`
            : `Highlighted passage on p. ${pg}`,
          { canUndo: true }
        );
      }
    },
    [book.id, onAddAnnotation, flashNotice]
  );

  const handleSelectReflowAnnotation = useCallback(
    (ann: PdfAnnotation, opts?: { autoEditNote?: boolean }) => {
      setReflowSelectedAnnot(ann);
      setAutoEditAnnotNote(Boolean(opts?.autoEditNote));
      setActiveAnnotNoteId(ann.id);
    },
    []
  );

  const handleCreateCardFromText = useCallback(
    (pg: number, text: string) => {
      openCardModalFromHighlight(text, pg);
    },
    [openCardModalFromHighlight]
  );

  const handleSendToStudyNoteFromReflow = useCallback(
    (
      targetPage: number,
      selectedText: string,
      rects: PdfAnnotation['rects'],
      draftNote?: string
    ) => {
      if (!onSendToStudyNote) return;
      const targetTopic =
        findTopicForPage(book.topics, targetPage, activeTopicId) ??
        currentTopic ??
        undefined;
      const capturedRects = normalizeHighlightRects(rects);
      stopSelectionSpeech();
      onSendToStudyNote({
        bookId: book.id,
        bookTitle: book.title,
        pageNumber: targetPage,
        topicId: targetTopic?.id,
        topicTitle: targetTopic?.title,
        excerpt: selectedText || undefined,
        initialPersonalComment: draftNote?.trim() || undefined,
        initialHighlightColor: highlightColor,
        canSavePdfHighlight: capturedRects.length > 0,
        onAlsoSavePdfHighlight:
          capturedRects.length > 0
            ? (chosenColor, noteText) => {
                const cleanedNote = noteText?.trim() || undefined;
                const newAnn: PdfAnnotation = {
                  id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  bookId: book.id,
                  pageNumber: targetPage,
                  kind: 'highlight',
                  color: chosenColor,
                  rects: capturedRects,
                  selectedText,
                  noteText: cleanedNote,
                  createdAt: Date.now(),
                  syncedToPdf: false,
                  source: 'vade',
                };
                onAddAnnotation(newAnn);
                setAnnotHistory((prev) =>
                  pushAnnotationAction(prev, { type: 'add', ann: newAnn })
                );
              }
            : undefined,
      });
    },
    [
      onSendToStudyNote,
      book.id,
      book.title,
      book.topics,
      activeTopicId,
      currentTopic,
      highlightColor,
      stopSelectionSpeech,
      onAddAnnotation,
    ]
  );

  const handleCopyPassageNotice = useCallback(() => {
    flashNotice('Copied selected passage');
  }, [flashNotice]);

  const handlePinchZoomCommit = useCallback((nextZoom: number) => {
    const clamped = clampPdfZoom(nextZoom);
    zoomRef.current = clamped;
    setZoom(clamped);
  }, []);

  const handleToggleSelectAnnotationById = useCallback((id: string) => {
    setActiveAnnotNoteId((prev) => (prev === id ? null : id));
  }, []);

  const handleFocusSpreadPage = useCallback(
    (pg: number) => {
      setTwoPageSpread(false);
      setPageNumber(pg);
      flashNotice(`Focused single-page view on p. ${pg}`);
    },
    [flashNotice]
  );

  return (
    <div
      data-chrome-visible={effectiveChromeVisible ? 'true' : 'false'}
      data-immersive-mode={immersiveMode ? 'true' : 'false'}
      data-eink-mode={isEinkReader ? 'true' : 'false'}
      data-eink-dark={isEinkDark ? 'true' : 'false'}
      data-reflow-mode={reflowMode ? 'true' : 'false'}
      data-scroll-mode={scrollMode}
      data-eink-tap-zones={isEinkReader && einkTapZones ? 'true' : 'false'}
      data-auto-crop={autoCropMargins ? 'true' : 'false'}
      data-column-snap={columnSnap}
      data-spread-mode={spreadPair.isSpreadActive && spreadPair.rightPage !== null ? 'two-page' : 'single'}
      className="fixed inset-0 z-40 overflow-hidden touch-manipulation bg-[#F2F4F7] dark:bg-[#090C0F] eink:bg-white eink-dark:bg-black lg:flex"
    >
      {/* Optional brief full-black/white flash to clear residual E-Ink display ghosting */}
      {einkRefreshing && (
        <div
          aria-hidden="true"
          data-testid="eink-refresh-flash"
          className={`fixed inset-0 z-[100] pointer-events-none ${isEinkDark ? 'bg-white' : 'bg-black'}`}
        />
      )}

      {/* Table of Contents: Modal slide-over on phones, Docked Left Split-Pane on Tablets (>=1024px) */}
      <ReaderTocPanel
        open={showToc}
        book={book}
        currentTopic={currentTopic}
        bookProgress={bookProgress}
        onClose={() => setShowToc(false)}
        onSelectTopic={(t) => setPageNumber(t.startPage)}
        onToggleTopicComplete={handleQuickToggleTopicComplete}
        onMarkTopicUnread={
          onMarkTopicUnread
            ? (t) => {
                onMarkTopicUnread(book.id, t.id);
                flashNotice(`Marked "${t.title}" unread`);
              }
            : undefined
        }
        onExcludeTopic={onExcludeTopic}
        onEditToc={() => setShowTocEditor(true)}
        onNotice={flashNotice}
      />

      {/* Center Live PDF Viewport Pane (shrinks gracefully alongside docked Tablet panes) */}
      <div className="relative flex-1 min-w-0 h-full overflow-hidden">
      {/* Slim Auto-Hiding Top Header + Integrated Multi-Volume Tab Strip */}
      <ReaderTopBar
        visible={effectiveChromeVisible}
        activeBookId={book.id}
        bookTitle={book.title}
        currentTopic={currentTopic ?? null}
        spreadPair={spreadPair}
        totalPages={totalPages}
        autoCropMargins={autoCropMargins}
        columnSnap={columnSnap}
        reflowMode={reflowMode}
        showDocSearch={showDocSearch}
        showToc={showToc}
        unsavedAnnotCount={unsavedVadeAnnots.length}
        openTabs={resolvedOpenTabs}
        allBooks={resolvedAllBooks}
        onSwitchTab={onSwitchTab ? handleSwitchVolumeTab : undefined}
        onAddTab={onAddTab ? handleAddVolumeTab : undefined}
        onCloseTab={onCloseTab}
        docSearchInputRef={docSearchInputRef}
        docSearchQuery={docSearchQuery}
        docSearchScanning={docSearchScanning}
        docSearchMatchCount={docSearchMatches.length}
        docSearchIdx={docSearchIdx}
        docSearchMatches={docSearchMatches}
        docSearchTopics={book.topics}
        onChangeDocSearchQuery={setDocSearchQuery}
        onStepDocSearchMatch={handleStepDocSearchMatch}
        onSelectDocSearchMatch={handleSelectDocSearchMatch}
        onCloseDocSearch={() => setShowDocSearch(false)}
        tool={tool}
        highlightColor={highlightColor}
        straightLineHighlight={straightLineHighlight}
        penSubTool={penSubTool}
        penStrokeWidth={penStrokeWidth}
        palmRejection={palmRejection}
        canUndoAnnot={annotHistory.undo.length > 0}
        canRedoAnnot={annotHistory.redo.length > 0}
        onBack={handleExitReader}
        onToggleDocSearch={() => {
          setShowOverflowMenu(false);
          setShowDocSearch((open) => {
            const next = !open;
            if (next) {
              window.setTimeout(() => docSearchInputRef.current?.focus(), 40);
            }
            return next;
          });
        }}
        onToggleToc={() => {
          setShowOverflowMenu(false);
          setShowToc((open) => !open);
        }}
        onOpenSaveSheet={() => {
          setShowOverflowMenu(false);
          setShowSaveSheet(true);
        }}
        onSelectColor={(col) => {
          setHighlightColor(col);
          if (tool === 'pen' && penSubTool === 'erase') setPenSubTool('draw');
        }}
        onToggleStraightLineHighlight={() => {
          setStraightLineHighlight((v) => {
            const next = !v;
            flashNotice(
              next
                ? 'Straight-Line Highlighter ON — drags lock horizontal'
                : 'Straight-Line Highlighter OFF — free box mode'
            );
            return next;
          });
        }}
        onSelectPenSubTool={setPenSubTool}
        onSelectPenStrokeWidth={setPenStrokeWidth}
        onUndoAnnot={handleUndoAnnotation}
        onRedoAnnot={handleRedoAnnotation}
        onTogglePalmRejection={() => {
          setPalmRejection((v) => {
            const next = !v;
            flashNotice(
              next
                ? 'Palm Rejection ON — Stylus draws, finger scrolls'
                : 'Palm Rejection OFF — Touch & stylus can draw'
            );
            return next;
          });
        }}
        onFinishTool={() => setTool('read')}
        onMeasuredHeightChange={handleTopBarHeightChange}
      />

      {/* Discreet Corner Exit Affordance for True Immersive Mode */}
      {immersiveMode &&
        !effectiveChromeVisible &&
        !showDocSearch &&
        !showToc &&
        !showBookmarksDrawer &&
        !showCardModal &&
        !showCompleteSheet &&
        !showSaveSheet && (
          <button
            type="button"
            data-testid="exit-immersive-btn"
            aria-label="Exit immersive mode and show reader bars"
            onClick={(e) => {
              e.stopPropagation();
              setImmersiveMode(false);
              setChromeVisible(true);
              setChromeActivityNonce((n) => n + 1);
            }}
            className={`fixed top-[calc(10px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] ${
              readerHandedness === 'left' ? 'left-3' : 'right-3'
            } z-30 before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/85 dark:bg-[#14191F]/85 eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border border-[var(--vade-border)]/85 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-sm backdrop-blur-md opacity-80 hover:opacity-100 text-[11px] font-medium transition-opacity duration-150 vade-popover-in`}
          >
            <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Bars</span>
          </button>
        )}

      {!showDocSearch && (
        <ReaderReturnControls
          crossBookReturnEntry={crossBookReturnEntry}
          onReturnToOriginBook={onReturnToOriginBook}
          returnToNotebookLabel={returnToNotebookLabel}
          onReturnToNotebook={onReturnToNotebook}
          jumpHistory={jumpHistory}
          handleJumpBack={handleJumpBack}
          effectiveChromeVisible={effectiveChromeVisible}
          measuredTopBarHeight={measuredTopBarHeight}
          fallbackTopBarHeight={fallbackTopBarHeight}
        />
      )}

      {/* Subtle transient feedback banner */}
      {statusNotice &&
        !showOverflowMenu &&
        !selectionDraft &&
        !activeAnnotNoteId &&
        !reflowSelectionActive && (
        <div
          key={statusNotice.id}
          role="status"
          className={`fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] transition-[transform,opacity] duration-200 ease-out ${
            wordPacer.enabled
              ? pacerHasScannedNoWords
                ? effectiveChromeVisible
                  ? 'bottom-[calc(184px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
                  : 'bottom-[calc(130px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
                : effectiveChromeVisible
                ? 'bottom-[calc(136px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
                : 'bottom-[calc(82px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
              : bionicHasScannedNoWords
              ? effectiveChromeVisible
                ? 'bottom-[calc(118px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
                : 'bottom-[calc(64px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
              : effectiveChromeVisible
              ? 'bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
              : 'bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
          }`}
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl text-center text-xs font-medium bg-[var(--vade-accent)]/95 eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black eink:border eink:border-black eink-dark:border eink-dark:border-white shadow-lg backdrop-blur-md vade-popover-in">
            <span>{statusNotice.text}</span>
            {statusNotice.canUndo && annotHistory.undo.length > 0 && (
              <button
                type="button"
                data-testid="notice-undo-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUndoAnnotation();
                }}
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg bg-white/18 hover:bg-white/28 eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white font-semibold text-[11px] shrink-0 transition-colors"
              >
                Undo
              </button>
            )}
            {statusNotice.actionLabel && statusNotice.onAction && (
              <button
                type="button"
                data-testid="notice-action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  statusNotice.onAction?.();
                }}
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg bg-white/18 hover:bg-white/28 eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white font-semibold text-[11px] shrink-0 transition-colors whitespace-nowrap"
              >
                {statusNotice.actionLabel}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Full-Viewport Scrollable PDF Surface (Reflow Mode, Continuous Vertical Scroll, or Horizontal Flip) */}
      <div ref={readerStageRef} className="relative h-full w-full flex flex-col min-h-0">
        {!loadError && reflowMode && pdfDoc ? (
          <div
            style={
              effectiveChromeVisible && measuredTopBarHeight !== null
                ? { paddingTop: `${measuredTopBarHeight}px` }
                : undefined
            }
            className={`flex-1 flex flex-col min-h-0 ${
              effectiveChromeVisible
                ? 'pb-[calc(58px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
                : 'pb-[max(2px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]'
            } ${
              !effectiveChromeVisible
                ? 'pt-[max(2px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]'
                : measuredTopBarHeight !== null
                ? ''
                : showDocSearch && tool !== 'read'
                ? hasVolumeTabStrip
                  ? 'pt-[calc(188px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                  : 'pt-[calc(148px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : showDocSearch
                ? hasVolumeTabStrip
                  ? 'pt-[calc(144px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                  : 'pt-[calc(104px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : tool !== 'read'
                ? hasVolumeTabStrip
                  ? 'pt-[calc(138px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                  : 'pt-[calc(98px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : hasVolumeTabStrip
                ? 'pt-[calc(92px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : 'pt-[calc(52px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
            }`}
          >
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-500 dark:text-slate-400">
                  Loading reflow view…
                </div>
              }
            >
              <ReaderReflowView
                pdfDoc={pdfDoc}
                bookId={book.id}
                bookTitle={book.title}
                totalPages={totalPages}
                currentPage={pageNumber}
                paperMode={paperMode}
                topics={book.topics}
                annotations={annotations}
                tool={tool}
                highlightColor={highlightColor}
                bionicReading={bionicReading}
                wordPacer={effectiveSurfaceWordPacer}
                wordHighlightStyle={effectiveSpeechPrefs.wordHighlightStyle}
                sentenceTrack={effectiveSpeechPrefs.sentenceTrack}
                spotlightActive={Boolean(
                  effectiveSurfaceWordPacer.enabled &&
                    effectiveSpeechPrefs.spotlightMode &&
                    (effectiveSpeechPrefs.dockMode === 'pacer'
                      ? pacerIsPlaying
                      : speechStatus === 'playing' ||
                        speechStatus === 'paused' ||
                        speechStatus === 'loading')
                )}
                pacerActivePage={pacerActivePage}
                pacerCursorStore={pacerCursorStore}
                chromeVisible={effectiveChromeVisible}
                searchQuery={showDocSearch ? docSearchQuery : undefined}
                activeSearchMatch={showDocSearch ? activeDocSearchMatch : null}
                onSelectHighlightColor={setHighlightColor}
                onVisiblePageChange={handleVisiblePageChange}
                onToggleChrome={handleToggleChrome}
                onSelectionActiveChange={setReflowSelectionActive}
                onTypographyChange={setReflowTypography}
                onPacerPageWordsChange={handlePacerPageWordsChange}
                onPacerSelectWord={handlePacerSelectWord}
                onOpenPageInLayout={handleOpenPageInLayout}
                onCreateAnnotationFromReflow={handleCreateAnnotationFromReflow}
                onSelectAnnotation={handleSelectReflowAnnotation}
                onCreateCardFromText={handleCreateCardFromText}
                onSendToStudyNote={onSendToStudyNote ? handleSendToStudyNoteFromReflow : undefined}
                onCompareAcrossBooks={openCrossLookup}
                onListenSelection={handleListenSelection}
                isSpeakingSelection={isSpeakingSelection}
                onCopyPassage={handleCopyPassageNotice}
                onSendCropToStudyNote={
                  onSaveNoteMediaAsset ? handleSendReflowCropToStudyNote : undefined
                }
                onCreateOcclusionFromCrop={handleCreateOcclusionFromReflowCrop}
              />
            </Suspense>
          </div>
        ) : !loadError && scrollMode === 'vertical' && pdfDoc ? (
          <div
            style={
              effectiveChromeVisible && measuredTopBarHeight !== null
                ? { paddingTop: `${measuredTopBarHeight}px` }
                : undefined
            }
            className={`flex-1 flex flex-col min-h-0 ${
              effectiveChromeVisible
                ? 'pb-[calc(56px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
                : 'pb-[max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]'
            } ${
              !effectiveChromeVisible
                ? 'pt-[max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]'
                : measuredTopBarHeight !== null
                ? ''
                : showDocSearch && tool !== 'read'
                ? hasVolumeTabStrip
                  ? 'pt-[calc(188px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                  : 'pt-[calc(148px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : showDocSearch
                ? hasVolumeTabStrip
                  ? 'pt-[calc(142px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                  : 'pt-[calc(108px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : hasVolumeTabStrip
                ? tool !== 'read'
                  ? 'pt-[calc(132px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                  : 'pt-[calc(92px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : tool !== 'read'
                ? 'pt-[calc(96px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : 'pt-[calc(54px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
            }`}
          >
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-500 dark:text-slate-400">
                  Loading continuous view…
                </div>
              }
            >
              <ReaderVerticalScrollView
                pdfDoc={pdfDoc}
                bookId={book.id}
                bookTitle={book.title}
                nativeSafUri={book.nativeSafUri}
                totalPages={totalPages}
                currentPage={pageNumber}
                initialScrollTop={initialScrollTop}
                targetWidth={Math.max(260, Math.min(containerWidth - 12, 1020))}
                zoom={zoom}
                paperMode={paperMode}
                topics={book.topics}
                annotations={annotations}
                searchMatchesByPage={searchMatchesByPage}
                activeSearchMatchId={activeDocSearchMatch?.id ?? null}
                highlightColor={highlightColor}
                penStrokeWidth={penStrokeWidth}
                tool={tool}
                activeSelectionPage={selectionDraft?.pageNumber ?? null}
                selectionClearNonce={selectionClearNonce}
                bionicReading={bionicReading}
                pacerEnabled={wordPacer.enabled}
                pacerChunkSize={effectiveWordPacerChunkSize}
                wordHighlightStyle={effectiveSpeechPrefs.wordHighlightStyle}
                sentenceTrack={effectiveSpeechPrefs.sentenceTrack}
                pacerActivePage={pacerActivePage}
                pacerCursorStore={pacerCursorStore}
                topChromeOffsetPx={effectiveChromeVisible ? measuredTopBarHeight : 0}
                onVisiblePageChange={handleVisiblePageChange}
                onScrollTopChange={handleVerticalScrollTopChange}
                onScrollChromeIntent={handleVerticalScrollChromeIntent}
                onPinchZoomCommit={handlePinchZoomCommit}
                onSelectAnnotation={handleToggleSelectAnnotationById}
                onActivatePdfLink={handleActivatePdfLink}
                onToggleChrome={handleToggleChrome}
                onPacerPageWordsChange={handlePacerPageWordsChange}
                onPacerSelectWord={handlePacerSelectWord}
                onSelectionCommit={handleExternalPageSelectionCommit}
                onSwipeAnnotationCommit={handleSwipeAnnotationCommit}
                onSnipCommit={handleSnipCommitted}
                onSelectionDraggingChange={handleSelectionDraggingChange}
              />
            </Suspense>
          </div>
        ) : (
        <div
          ref={scrollContainerRef}
          dir="ltr"
          onScroll={handleScrollViewport}
          onClick={handleViewportTap}
          style={{
            overflowAnchor: 'none',
            ...(effectiveChromeVisible && measuredTopBarHeight !== null
              ? { paddingTop: `${measuredTopBarHeight + 4}px` }
              : {}),
          }}
          className={`h-full w-full overflow-auto px-1.5 sm:px-3 ${
            effectiveChromeVisible
              ? 'pb-[calc(64px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
              : 'pb-[max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]'
          } ${
            !effectiveChromeVisible
              ? 'pt-[max(2px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]'
              : measuredTopBarHeight !== null
              ? ''
              : showDocSearch && tool !== 'read'
              ? hasVolumeTabStrip
                ? 'pt-[calc(192px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : 'pt-[calc(152px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
              : showDocSearch
              ? hasVolumeTabStrip
                ? 'pt-[calc(146px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : 'pt-[calc(112px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
              : hasVolumeTabStrip
              ? tool !== 'read'
                ? 'pt-[calc(136px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
                : 'pt-[calc(94px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
              : tool !== 'read'
              ? 'pt-[calc(100px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
              : 'pt-[calc(60px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
          }`}
        >
          {loadError ? (
            <div
              data-testid="reader-missing-pdf-card"
              className="mx-auto my-12 max-w-md rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white p-6 text-center space-y-3"
            >
              <p className="text-sm font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white break-words">
                {loadError}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-white/80">
                If this textbook was moved or restored from a backup onto a new device, relink the local PDF file to restore reading with all your highlights intact.
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                {onRelinkPdf && (
                  <button
                    type="button"
                    data-testid="reader-relink-pdf-btn"
                    onClick={() => onRelinkPdf(book.id)}
                    className="vade-btn-primary text-xs"
                  >
                    <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                    <span>Relink Local PDF</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExitReader}
                  className="vade-btn-secondary text-xs font-semibold"
                >
                  Return to Library
                </button>
              </div>
            </div>
          ) : (
            <>
              {(() => {
                const spreadOpeningPage =
                  spreadPair.isSpreadActive &&
                  spreadPair.rightPage !== null &&
                  topicBreaks.topicByStartPage.has(spreadPair.rightPage)
                    ? spreadPair.rightPage
                    : topicBreaks.topicByStartPage.has(primaryDisplayPage)
                    ? primaryDisplayPage
                    : null;
                const spreadOpeningTopic =
                  spreadOpeningPage !== null
                    ? topicBreaks.topicByStartPage.get(spreadOpeningPage)
                    : undefined;
                if (!spreadOpeningTopic || spreadOpeningPage === null) return null;
                return (
                  <ReaderTopicDivider
                    topic={spreadOpeningTopic}
                    paperMode={paperMode}
                    variant="margin"
                    pageNumber={spreadOpeningPage}
                  />
                );
              })()}
              <div
                ref={pageFlipContainerRef}
                className={
                  spreadPair.isSpreadActive && spreadPair.rightPage !== null
                    ? 'mx-auto flex items-start justify-center gap-3 w-fit'
                    : 'w-fit mx-auto'
                }
              >
            <div
              ref={pageContainerRef}
              data-testid="pdf-page-surface"
              data-auto-crop={autoCropMargins ? 'on' : 'off'}
              data-column-snap={columnSnap}
              data-prerender-cache-hit={lastRenderCacheHit ? 'true' : 'false'}
              data-prerender-cached-pages={cachedPagesList.join(',')}
              data-native-custom-selection={nativeAndroid ? 'true' : 'false'}
              onMouseUp={nativeAndroid ? undefined : handleTextSelectionCheck}
              onTouchEnd={nativeAndroid ? undefined : handleTextSelectionCheck}
              onContextMenu={(e) => {
                if (nativeAndroid || selectionOverlayRef.current?.isActive()) {
                  e.preventDefault();
                }
              }}
              onPointerDown={handlePageSurfacePointerDown}
              onPointerMove={handlePageSurfacePointerMove}
              onPointerUp={handlePageSurfacePointerUp}
              onPointerCancel={handlePageSurfacePointerUp}
              className={`relative isolate ${
                spreadPair.isSpreadActive && spreadPair.rightPage !== null ? 'shrink-0' : 'mx-auto'
              } rounded-sm ${nativeAndroid ? 'select-none' : 'select-text'} ${
                isSelectionDragging || isActiveAnnotationStroke ? 'touch-none' : ''
              } ${
                isEinkDark
                  ? 'box-content bg-black border border-white'
                  : isEinkLight
                  ? 'box-content bg-white border border-black'
                  : nightPaper
                  ? 'bg-[#1C1F22] shadow-md'
                  : 'bg-white shadow-md'
              }`}
              style={
                displayPageViewport
                  ? {
                      width: `${displayPageViewport.width}px`,
                      height: `${displayPageViewport.height}px`,
                    }
                  : { minHeight: '72dvh', width: 'min(92vw, 680px)' }
              }
            >
            <canvas
              ref={canvasRef}
              className={`block w-full h-full ${
                isEinkDark
                  ? 'vade-pdf-eink-dark-paper'
                  : isEinkLight
                  ? 'vade-pdf-eink-paper'
                  : nightPaper
                  ? 'vade-pdf-night-paper'
                  : ''
              }`}
            />

            {/* Selectable transparent PDF text layer (disabled DOM user-select on native Android in favor of custom word-snap handles) */}
            <div
              ref={textLayerRef}
              className={`vade-pdf-text-layer ${
                nativeAndroid ? 'vade-pdf-text-layer--native-custom' : ''
              } ${tool !== 'read' ? 'pointer-events-none' : ''}`}
            />

            {/* Bionic Reading Overlay (Darkened Stems + Softened Endings) on Horizontal Flip Primary Page */}
            {displayPageViewport &&
              bionicReading.enabled &&
              primaryPageWords.length > 0 && (
                <ReaderPdfBionicOverlay
                  pageViewport={displayPageViewport}
                  pdfCanvasRef={canvasRef}
                  words={primaryPageWords}
                  bionicConfig={bionicReading}
                  paperMode={paperMode}
                  bitmapRevision={bitmapVersion}
                  pacerEnabled={wordPacer.enabled}
                  pacerCursorStore={pacerCursorStore}
                  pageNumber={primaryDisplayPage}
                  pacerChunkSize={effectiveWordPacerChunkSize}
                />
              )}

            <ReaderPassageMarker
              headingMarkerFrac={headingMarkerFrac}
              markerDismissed={markerDismissed}
              displayPageViewport={displayPageViewport}
              activeLinkLanding={activeLinkLanding}
              pageNumber={pageNumber}
              initialPage={initialPage}
              targetYFraction={targetYFraction}
              targetPassageLabel={targetPassageLabel}
              setMarkerDismissed={setMarkerDismissed}
            />

            {/* Isolated Memoized SVG Highlights, Search Matches, Underlines, Pen Ink, Note Dots & PDF Links */}
            {displayPageViewport && (
              <ReaderAnnotationLayer
                pageViewport={displayPageViewport}
                annotations={visiblePageAnnots}
                searchMatches={pageDocSearchMatches}
                activeSearchMatchId={activeDocSearchMatch?.id ?? null}
                pageLinks={pageLinks}
                liveInkStroke={liveInkStroke}
                liveInkPathRef={liveInkPathRef}
                highlightColor={highlightColor}
                penStrokeWidth={penStrokeWidth}
                tool={tool}
                isEinkReader={isEinkReader}
                isDarkEink={isEinkDark}
                nightPaper={nightPaper}
                onSelectAnnotation={handleToggleSelectAnnotationById}
                onActivatePdfLink={handleActivatePdfLink}
              />
            )}

            {/* Word-by-Word Glow Pacer Overlay on Horizontal Page Flip Primary Page */}
            {displayPageViewport &&
              wordPacer.enabled &&
              primaryPageWords.length > 0 && (
                <ReaderPdfWordGlowOverlay
                  pageViewport={displayPageViewport}
                  words={primaryPageWords}
                  pacerCursorStore={pacerCursorStore}
                  pageNumber={primaryDisplayPage}
                  enabled={wordPacer.enabled}
                  chunkSize={effectiveWordPacerChunkSize}
                  highlightStyle={effectiveSpeechPrefs.wordHighlightStyle}
                  sentenceTrack={effectiveSpeechPrefs.sentenceTrack}
                  paperMode={paperMode}
                />
              )}

            {/* 60fps Imperative Direct-DOM Selection Handles + 1-Swipe Highlight/Underline + 1.65x Canvas Loupe */}
            {displayPageViewport && (
              <ReaderSelectionOverlay
                ref={selectionOverlayRef}
                pageViewport={displayPageViewport}
                pageContainerRef={pageContainerRef}
                pdfCanvasRef={canvasRef}
                getSpatialIndex={getPageSpatialIndex}
                highlightColor={highlightColor}
                isEinkReader={isEinkReader}
                isDarkEink={isEinkDark}
                nightPaper={nightPaper}
                onSelectionCommit={(draft) =>
                  setSelectionDraft(draft ? { ...draft, pageNumber: primaryDisplayPage } : null)
                }
                onSwipeAnnotationCommit={handleSwipeAnnotationCommit}
                onDraggingChange={handleSelectionDraggingChange}
              />
            )}

            <ReaderCaptureOverlay
              tool={tool}
              dragOverlayRef={dragOverlayRef}
              handleOverlayPointerDown={handleOverlayPointerDown}
              handleOverlayPointerMove={handleOverlayPointerMove}
              handleOverlayPointerUp={handleOverlayPointerUp}
              palmRejection={palmRejection}
              isActiveAnnotationStroke={isActiveAnnotationStroke}
              dragBox={dragBox}
              isEinkDark={isEinkDark}
              isEinkLight={isEinkLight}
            />
          </div>

          {/* Optional Companion Right-Hand Page in 2-Page Landscape Spread Mode */}
          {pdfDoc && spreadPair.isSpreadActive && spreadPair.rightPage !== null && (
            <ReaderSpreadSecondaryPage
              pdfDoc={pdfDoc}
              bookId={book.id}
              bookTitle={book.title}
              topicTitle={
                findTopicForPage(book.topics, spreadPair.rightPage, activeTopicId)?.title
              }
              pageNumber={spreadPair.rightPage}
              targetWidth={Math.max(260, Math.min(Math.floor((containerWidth - 40) / 2), 680))}
              zoom={zoom}
              annotations={annotations}
              searchMatches={secondaryDocSearchMatches}
              activeSearchMatchId={activeDocSearchMatch?.id ?? null}
              highlightColor={highlightColor}
              penStrokeWidth={penStrokeWidth}
              tool={tool}
              activeSelectionPage={selectionDraft?.pageNumber ?? null}
              selectionClearNonce={selectionClearNonce}
              isEinkReader={isEinkReader}
              isDarkEink={isEinkDark}
              nightPaper={nightPaper}
              bionicReading={bionicReading}
              pacerEnabled={wordPacer.enabled}
              pacerChunkSize={effectiveWordPacerChunkSize}
              wordHighlightStyle={effectiveSpeechPrefs.wordHighlightStyle}
              sentenceTrack={effectiveSpeechPrefs.sentenceTrack}
              pacerCursorStore={pacerCursorStore}
              onSelectAnnotation={handleToggleSelectAnnotationById}
              onActivatePdfLink={handleActivatePdfLink}
              onFocusPage={handleFocusSpreadPage}
              onEmbeddedAnnotsChange={setSecondaryEmbeddedAnnots}
              onPacerPageWordsChange={handlePacerPageWordsChange}
              onPacerSelectWord={handlePacerSelectWord}
              onSelectionCommit={handleExternalPageSelectionCommit}
              onSwipeAnnotationCommit={handleSwipeAnnotationCommit}
              onSelectionDraggingChange={handleSelectionDraggingChange}
            />
          )}
            </div>
            </>
          )}
        </div>
        )}

        <ReaderGestureFeedback
          pinchBadgeRef={pinchBadgeRef}
          effectiveChromeVisible={effectiveChromeVisible}
          measuredTopBarHeight={measuredTopBarHeight}
          nightPaper={nightPaper}
          swipeHint={swipeHint}
        />

        {/* Viewport-Anchored Reading Ruler / Focus Mask (PDF Scroll, Page Flip & Text Reflow) */}
        {!loadError && pdfDoc && (
          <ReaderFocusRuler
            config={readingRuler}
            paperMode={paperMode}
            readerHandedness={readerHandedness}
            reflowMode={reflowMode}
            zoom={zoom}
            reflowMetrics={reflowTypography}
            topInset={effectiveChromeVisible ? resolvedTopBarHeight + 4 : 12}
            bottomInset={
              wordPacer.enabled
                ? effectiveChromeVisible
                  ? 132
                  : 80
                : effectiveChromeVisible
                ? 64
                : 12
            }
            onChangeConfig={updateReadingRuler}
          />
        )}
      </div>

      {/* Context-Anchored Floating Text Selection Bar with Inline Clinical Note Composer */}
      {selectionDraft && (
        <ReaderSelectionActionBar
          selectedText={selectionDraft.text}
          anchorRect={selectionDraft.anchorRect}
          highlightColor={highlightColor}
          isSelectionDragging={isSelectionDragging}
          chromeVisible={effectiveChromeVisible}
          wordPacerEnabled={wordPacer.enabled}
          onSelectColor={setHighlightColor}
          onHighlight={(noteText) =>
            commitTextSelectionAnnotation('highlight', false, undefined, noteText)
          }
          onUnderline={(noteText) =>
            commitTextSelectionAnnotation('underline', false, undefined, noteText)
          }
          onCreateCard={() => commitTextSelectionAnnotation('highlight', true)}
          onSendToStudyNote={
            onSendToStudyNote
              ? (draftNote?: string) => {
                  const capturedDraft =
                    selectionDraft ?? (nativeAndroid ? null : readCurrentSelectionDraft());
                  if (!capturedDraft) return;
                  const targetPage =
                    'pageNumber' in capturedDraft && typeof capturedDraft.pageNumber === 'number'
                      ? capturedDraft.pageNumber
                      : primaryDisplayPage;
                  const targetTopic =
                    findTopicForPage(book.topics, targetPage, activeTopicId) ??
                    currentTopic ??
                    undefined;
                  const capturedRects = normalizeHighlightRects(capturedDraft.rects);
                  const capturedText = capturedDraft.text;
                  stopSelectionSpeech();
                  clearTextSelection();
                  onSendToStudyNote({
                    bookId: book.id,
                    bookTitle: book.title,
                    pageNumber: targetPage,
                    topicId: targetTopic?.id,
                    topicTitle: targetTopic?.title,
                    excerpt: capturedText || undefined,
                    initialPersonalComment: draftNote?.trim() || undefined,
                    initialHighlightColor: highlightColor,
                    canSavePdfHighlight: capturedRects.length > 0,
                    onAlsoSavePdfHighlight:
                      capturedRects.length > 0
                        ? (chosenColor, noteText) => {
                            const cleanedNote = noteText?.trim() || undefined;
                            const newAnn: PdfAnnotation = {
                              id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                              bookId: book.id,
                              pageNumber: targetPage,
                              kind: 'highlight',
                              color: chosenColor,
                              rects: capturedRects,
                              selectedText: capturedText,
                              noteText: cleanedNote,
                              createdAt: Date.now(),
                              syncedToPdf: false,
                              source: 'vade',
                            };
                            onAddAnnotation(newAnn);
                            setAnnotHistory((prev) =>
                              pushAnnotationAction(prev, { type: 'add', ann: newAnn })
                            );
                          }
                        : undefined,
                  });
                }
              : undefined
          }
          onCompare={() => {
            const text = selectionDraft.text;
            clearTextSelection();
            openCrossLookup(text);
          }}
          isSpeaking={isSpeakingSelection}
          onListen={() => {
            if (selectionDraft.text) {
              handleListenSelection(selectionDraft.text, selectionDraft.pageNumber ?? pageNumber);
            }
          }}
          onAddSpeechRule={() => {
            const term = selectionDraft.text;
            stopSelectionSpeech();
            clearTextSelection();
            handleOpenSpeechRuleComposer(term);
          }}
          onCopy={() => {
            const textToCopy = selectionDraft.text;
            clearTextSelection();
            if (textToCopy) {
              void copyTextWithFallback(textToCopy).then((copied) => {
                flashNotice(
                  copied ? 'Copied selected passage' : 'Could not copy to clipboard'
                );
              });
            }
          }}
          onDismiss={() => {
            stopSelectionSpeech();
            clearTextSelection();
          }}
        />
      )}

      {/* Tap-to-Edit / Recolor Annotation Inspector (Highlight, Underline, Ink, Clinical Note) */}
      {(() => {
        if (!activeAnnotNoteId) return null;
        const selectedAnn =
          visiblePageAnnots.find((a) => a.id === activeAnnotNoteId) ??
          secondaryEmbeddedAnnots.find((a) => a.id === activeAnnotNoteId) ??
          annotations.find((a) => a.id === activeAnnotNoteId) ??
          (reflowSelectedAnnot?.id === activeAnnotNoteId ? reflowSelectedAnnot : null);
        if (!selectedAnn) return null;
        return (
          <Suspense fallback={null}>
            <ReaderAnnotationInspector
              annotation={selectedAnn}
            resolvedText={selectedAnn.kind === 'ink' ? '' : resolveAnnotationText(selectedAnn)}
            autoEditNote={autoEditAnnotNote}
            chromeVisible={effectiveChromeVisible}
            wordPacerEnabled={wordPacer.enabled}
            onClose={() => {
              setActiveAnnotNoteId(null);
              setAutoEditAnnotNote(false);
              setReflowSelectedAnnot(null);
            }}
            onUpdateAnnotation={(updated) => {
              onUpdateAnnotation(updated);
              setAnnotHistory((prev) =>
                pushAnnotationAction(prev, {
                  type: 'update',
                  before: selectedAnn,
                  after: updated,
                })
              );
              setAutoEditAnnotNote(false);
              if (reflowSelectedAnnot?.id === updated.id) {
                setReflowSelectedAnnot(updated);
              }
              flashNotice(
                updated.color !== selectedAnn.color
                  ? `Recolored ${updated.kind === 'underline' ? 'underline' : 'highlight'} to ${HIGHLIGHT_STYLES[updated.color].label}`
                  : 'Saved clinical note on annotation',
                { canUndo: true }
              );
            }}
            onDeleteAnnotation={(id) => {
              onDeleteAnnotation(id);
              setAnnotHistory((prev) =>
                pushAnnotationAction(prev, { type: 'delete', ann: selectedAnn })
              );
              if (reflowSelectedAnnot?.id === id) {
                setReflowSelectedAnnot(null);
              }
              flashNotice('Removed annotation', { canUndo: true });
            }}
            onCreateFlashcard={openCardModalFromHighlight}
            onSendToStudyNote={
              onSendToStudyNote
                ? (ann, resolvedText, draftNote) => {
                    const targetTopic =
                      findTopicForPage(book.topics, ann.pageNumber, activeTopicId) ??
                      currentTopic ??
                      undefined;
                    const hasEditedDraft =
                      draftNote !== undefined &&
                      draftNote.trim() !== (ann.noteText?.trim() ?? '');
                    setActiveAnnotNoteId(null);
                    setAutoEditAnnotNote(false);
                    setReflowSelectedAnnot(null);
                    onSendToStudyNote({
                      bookId: book.id,
                      bookTitle: book.title,
                      pageNumber: ann.pageNumber,
                      topicId: targetTopic?.id,
                      topicTitle: targetTopic?.title,
                      excerpt: resolvedText || undefined,
                      existingNoteText: ann.noteText,
                      initialPersonalComment: hasEditedDraft ? draftNote.trim() : undefined,
                      initialHighlightColor: ann.color,
                    });
                  }
                : undefined
            }
          />
          </Suspense>
        );
      })()}

      {/* Bookmarks, Cross-Lookup, Study Notes, Snip/Card/Completion/Save/Speech/TOC overlays live in ReaderModalHost below */}

      {/* Grouped 3-Section Reader Tools Sheet (Reading & Layout, Paper & Display, Study & Capture) */}
      {showOverflowMenu && (
        <Suspense fallback={null}>
          <ReaderToolsSheet
            onSettings={onOpenSettings?()=>{setShowOverflowMenu(false);onOpenSettings();}:undefined}
            open={showOverflowMenu}
        sheetRef={overflowMenuRef}
        readerHandedness={readerHandedness}
        scrollMode={scrollMode}
        reflowMode={reflowMode}
        zoom={zoom}
        autoCropMargins={autoCropMargins}
        columnSnap={columnSnap}
        canSpread={canSpread}
        twoPageSpread={twoPageSpread}
        isVisualLandscape={isVisualLandscape}
        orientationMode={orientationMode}
        immersiveMode={immersiveMode}
        readingRuler={readingRuler}
        bionicReading={bionicReading}
        wordPacer={wordPacer}
        paperMode={paperMode}
        isEinkReader={isEinkReader}
        einkTapZones={einkTapZones}
        tool={tool}
        highlightColor={highlightColor}
        palmRejection={palmRejection}
        onClose={() => setShowOverflowMenu(false)}
        onSelectReadingMode={handleSelectReadingMode}
        onZoomOut={() => {
          keepChromeAwake();
          applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, 'out'));
        }}
        onZoomReset={() => {
          keepChromeAwake();
          applyZoomKeepingFocalPoint(1.0);
        }}
        onZoomIn={() => {
          keepChromeAwake();
          applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, 'in'));
        }}
        onToggleAutoCrop={() => {
          handleToggleAutoCrop();
          setShowOverflowMenu(false);
          keepChromeAwake();
        }}
        onCycleColumnSnap={() => {
          const nextTap =
            columnSnap === 'full' ? 0.25 : columnSnap === 'left' ? 0.75 : 0.75;
          handleColumnSnap(nextTap);
          setShowOverflowMenu(false);
          keepChromeAwake();
        }}
        onToggleTwoPageSpread={handleToggleTwoPageSpread}
        onToggleOrientation={handleToggleOrientation}
        onToggleImmersive={() => {
          setShowOverflowMenu(false);
          setImmersiveMode((prev) => {
            const next = !prev;
            if (next) {
              setTool('read');
              setChromeVisible(false);
              flashNotice('Immersive view active — tap corner button to show bars');
            } else {
              setChromeVisible(true);
              setChromeActivityNonce((n) => n + 1);
              flashNotice('Reader bars restored');
            }
            return next;
          });
        }}
        onToggleReadingRuler={() => {
          updateReadingRuler((prev) => ({ ...prev, enabled: !prev.enabled }));
          keepChromeAwake();
        }}
        onChangeRulerLines={(lines) => {
          updateReadingRuler((prev) => ({ ...prev, lines }));
          keepChromeAwake();
        }}
        onChangeRulerDimLevel={(dimLevel) => {
          updateReadingRuler((prev) => ({ ...prev, dimLevel }));
          keepChromeAwake();
        }}
        onToggleRulerLock={() => {
          updateReadingRuler((prev) => ({ ...prev, locked: !prev.locked }));
          keepChromeAwake();
        }}
        onRecenterRuler={() => {
          updateReadingRuler((prev) => ({
            ...prev,
            centerYRatio: DEFAULT_READING_RULER_CONFIG.centerYRatio,
          }));
          keepChromeAwake();
        }}
        onToggleBionicReading={() => {
          updateBionicReading((prev) => {
            const nextEnabled = !prev.enabled;
            flashNotice(nextEnabled ? 'Bionic Reading ON' : 'Bionic Reading OFF');
            return { ...prev, enabled: nextEnabled };
          });
          keepChromeAwake();
        }}
        onChangeBionicStrength={(strength: BionicStrength) => {
          updateBionicReading((prev) => ({ ...prev, strength }));
          keepChromeAwake();
        }}
        onToggleBionicDimSuffix={() => {
          updateBionicReading((prev) => ({ ...prev, dimSuffix: !prev.dimSuffix }));
          keepChromeAwake();
        }}
        onToggleWordPacer={handleToggleWordPacer}
        onChangePacerWpm={(wpm: number) => {
          updateWordPacer((prev) => ({ ...prev, wpm: clampPacerWpm(wpm) }));
          keepChromeAwake();
        }}
        onChangePacerChunkSize={(chunkSize: PacerChunkSize) => {
          updateWordPacer((prev) => ({ ...prev, chunkSize }));
          keepChromeAwake();
        }}
        onTogglePacerPunctuationPauses={() => {
          updateWordPacer((prev) => ({
            ...prev,
            punctuationPauses: !prev.punctuationPauses,
          }));
          keepChromeAwake();
        }}
        wordHighlightStyle={effectiveSpeechPrefs.wordHighlightStyle}
        sentenceTrack={effectiveSpeechPrefs.sentenceTrack}
        onChangeWordHighlightStyle={(style: WordHighlightStyle) => {
          updateSpeechPrefs((prev) => ({ ...prev, wordHighlightStyle: style }));
          keepChromeAwake();
        }}
        onToggleSentenceTrack={() => {
          updateSpeechPrefs((prev) => ({ ...prev, sentenceTrack: !prev.sentenceTrack }));
          keepChromeAwake();
        }}
        onSelectPaperMode={(mode) => {
          handleSelectPaperMode(mode);
          setShowOverflowMenu(false);
          keepChromeAwake();
        }}
        onToggleEinkTapZones={() => {
          setEinkTapZones((v) => !v);
          setShowOverflowMenu(false);
          keepChromeAwake();
        }}
        onTriggerEinkRefresh={() => {
          setShowOverflowMenu(false);
          triggerEinkFullRefresh();
        }}
        onSelectTool={(nextTool) => {
          setShowOverflowMenu(false);
          if (nextTool !== 'read') {
            if (twoPageSpread) setTwoPageSpread(false);
            if (reflowMode && nextTool !== 'highlight' && nextTool !== 'underline') {
              setReflowMode(false);
            }
            if (scrollMode === 'vertical' && nextTool === 'pen') {
              setScrollMode('horizontal');
            }
          }
          setTool(nextTool);
        }}
        onSelectColor={(col) => {
          setHighlightColor(col);
          if (tool === 'pen' && penSubTool === 'erase') setPenSubTool('draw');
        }}
        onTogglePalmRejection={() => {
          setPalmRejection((v) => {
            const next = !v;
            flashNotice(
              next
                ? 'Palm Rejection ON — Stylus writes, finger scrolls'
                : 'Palm Rejection OFF — Touch & stylus can draw'
            );
            return next;
          });
          setShowOverflowMenu(false);
          keepChromeAwake();
        }}
        onOpenNewCardModal={() => {
          setShowOverflowMenu(false);
          openNewCard();
        }}
        onSendPageToStudyNote={
          onSendToStudyNote
            ? () => {
                setShowOverflowMenu(false);
                const targetTopic =
                  currentTopic ?? findTopicForPage(book.topics, pageNumber, activeTopicId);
                onSendToStudyNote({
                  bookId: book.id,
                  bookTitle: book.title,
                  pageNumber,
                  topicId: targetTopic?.id,
                  topicTitle: targetTopic?.title,
                });
              }
            : undefined
        }
        onOpenStudyNotesDrawer={
          onSaveStudyNoteImmediate &&
          onScheduleStudyNoteAutosave &&
          onOpenOrCreateDailyStudyNote
            ? () => {
                setShowOverflowMenu(false);
                setShowStudyNoteDrawer(true);
                keepChromeAwake();
              }
            : undefined
        }
        onDistillChapterToNote={
          onSaveStudyNoteImmediate
            ? () => {
                setShowOverflowMenu(false);
                const targetTopic =
                  currentTopic ?? findTopicForPage(book.topics, pageNumber, activeTopicId);
                const { note, stats } = distillChapterToStudyNote({
                  book,
                  topic: targetTopic,
                  annotations,
                  notebookId: studyNotebooks[0]?.id,
                });
                onSaveStudyNoteImmediate(note);
                setActiveDrawerNoteId(note.id);
                setShowStudyNoteDrawer(true);
                flashNotice(
                  stats.totalItems > 0
                    ? `Distilled ${stats.totalItems} item${stats.totalItems === 1 ? '' : 's'} (${stats.pageRangeLabel}) to Study Note`
                    : `Created distilled note template for ${stats.pageRangeLabel}`
                );
                keepChromeAwake();
              }
            : undefined
        }
        onOpenCompleteSheet={() => {
          setShowOverflowMenu(false);
          setCompleteError('');
          setShowCompleteSheet(true);
        }}
        onOpenGlobalSearch={() => {
          setShowOverflowMenu(false);
          onOpenGlobalSearch();
        }}
      />
        </Suspense>
      )}

      {/* Slim Auto-Hiding Bottom Action Bar */}
      {markup && pageViewport && <MarkupSheet key={primaryDisplayPage} book={book} page={primaryDisplayPage}
        width={pageViewport.pdfWidth} height={pageViewport.pdfHeight} canvas={canvasRef.current}
        pdfDoc={pdfDoc} annotations={pageVadeAnnots} startOcr={markup === 'ocr'}
        initial={{name:'',tool:tool==='highlight' || tool==='underline' ? tool : 'pen',color:highlightColor,width:penStrokeWidth}}
        onClose={() => setMarkup(null)}
        onEdit={(before,after) => {
          onUpdateAnnotation(after);
          setAnnotHistory((prev) => pushAnnotationAction(prev,{type:'update',before,after}));
        }}
        onPreset={(preset) => {
          setTwoPageSpread(false); setReflowMode(false); setScrollMode('horizontal');
          setTool(preset.tool); setPenSubTool('draw'); setPenStrokeWidth(preset.width);
          setHighlightColor(preset.color); setMarkup(null); keepChromeAwake();
        }}
        onOcr={(text) => {
          setMarkup(null);
          onSendToStudyNote?.({bookId:book.id,bookTitle:book.title,pageNumber:primaryDisplayPage,
            topicId:currentTopic?.id,topicTitle:currentTopic?.title,excerpt:`[OCR · check original PDF] ${text}`});
        }}/>}
      <ReaderBottomDock
        onMarkup={() => {
          if (reflowMode || scrollMode === 'vertical' || twoPageSpread) {
            setReflowMode(false); setScrollMode('horizontal'); setTwoPageSpread(false);
          }
          setMarkup('ink');
        }}
        onFocus={() => { setTool('read'); setShowOverflowMenu(false); setImmersiveMode(true); }}
        visible={effectiveChromeVisible}
        tool={tool}
        readerHandedness={readerHandedness}
        bookmarkCount={bookBookmarks.filter((b) => !b.isFolder).length || bookBookmarks.length}
        isCurrentPageBookmarked={isCurrentPageBookmarked}
        readingRulerEnabled={readingRuler.enabled}
        hasCurrentTopic={Boolean(currentTopic && !currentTopic.excluded)}
        isCurrentTopicCompleted={currentTopic?.status === 'completed'}
        showToolsSheet={showOverflowMenu}
        toolsTriggerRef={overflowTriggerRef}
        isEinkReader={isEinkReader}
        isDarkEink={isEinkDark}
        totalPages={totalPages}
        spreadPair={spreadPair}
        onQuickToggleAnnotate={() => {
          setShowOverflowMenu(false);
          if (tool === 'highlight' || tool === 'underline' || tool === 'snip') {
            setTool('read');
          } else {
            if (twoPageSpread) setTwoPageSpread(false);
            setTool('highlight');
          }
          keepChromeAwake();
        }}
        onQuickTogglePen={() => {
          setShowOverflowMenu(false);
          if (tool === 'pen') {
            setTool('read');
          } else {
            if (twoPageSpread) setTwoPageSpread(false);
            if (reflowMode) setReflowMode(false);
            if (scrollMode === 'vertical') setScrollMode('horizontal');
            setTool('pen');
          }
          keepChromeAwake();
        }}
        onToggleReadingRuler={() => {
          setShowOverflowMenu(false);
          updateReadingRuler((prev) => ({ ...prev, enabled: !prev.enabled }));
          keepChromeAwake();
        }}
        onToggleCompleteCurrentTopic={() => {
          setShowOverflowMenu(false);
          if (!currentTopic || currentTopic.excluded) {
            flashNotice('No study topic mapped to this page');
            return;
          }
          handleQuickToggleTopicComplete(currentTopic);
          keepChromeAwake();
        }}
        onOpenCrossLookup={() => openCrossLookup('')}
        studyNotesDrawerOpen={showStudyNoteDrawer}
        onToggleStudyNotesDrawer={
          onSaveStudyNoteImmediate &&
          onScheduleStudyNoteAutosave &&
          onOpenOrCreateDailyStudyNote
            ? () => {
                setShowOverflowMenu(false);
                setShowStudyNoteDrawer((open) => !open);
                keepChromeAwake();
              }
            : undefined
        }
        onToggleBookmarks={() => {
          setShowOverflowMenu(false);
          setShowBookmarksDrawer((open) => !open);
        }}
        onToggleToolsSheet={() => {
          keepChromeAwake();
          setShowOverflowMenu((open) => !open);
        }}
      />

      {/* Scanned PDF Page Notice with One-Tap Skip when Bionic Reading is Active (without Word Glow Dock) */}
      {!loadError &&
        pdfDoc &&
        bionicHasScannedNoWords &&
        !showOverflowMenu &&
        !selectionDraft &&
        !activeAnnotNoteId &&
        !reflowSelectionActive && (
          <ReaderScannedPageOcrBanner
            onReviewOcr={() => setMarkup('ocr')}
            pageNumber={pageNumber}
            totalPages={totalPages}
            nativeSafUri={book.nativeSafUri}
            effectiveChromeVisible={effectiveChromeVisible}
            isEinkDark={isEinkDark}
            isEinkLight={isEinkLight}
            nightPaper={nightPaper}
            flashNotice={flashNotice}
            onSkipToNextReadablePage={() => {
              void handleSkipToNextReadablePage();
            }}
          />
        )}

      {/* Thumb-Zone Floating Word Glow Pacer & Smart Medical Voice Dock */}
      {!loadError && pdfDoc && (
        <ReaderWordPacerDock
          config={wordPacer}
          paperMode={paperMode}
          isPlaying={pacerIsPlaying}
          chromeVisible={effectiveChromeVisible}
          activePage={pacerActivePage}
          totalPages={totalPages}
          activePageWordCount={pacerActivePageWords?.length ?? 0}
          hasScannedNoWords={pacerHasScannedNoWords}
          dockMode={effectiveSpeechPrefs.dockMode}
          speechPrefs={effectiveSpeechPrefs}
          speechStatus={speechStatus}
          speechActiveSource={speechActiveSource}
          onChangeDockMode={handleChangeDockMode}
          onToggleSpeechPlay={handleToggleSpeechPlay}
          onSpeechRewind={() => handleSpeechRewindSeconds(10)}
          onSpeechStepPrevWord={() => handleSpeechStepWord(-1)}
          onSpeechStepNextWord={() => handleSpeechStepWord(1)}
          onSpeechStepPrevSentence={() => handleSpeechStepSentence(-1)}
          onSpeechStepNextSentence={() => handleSpeechStepSentence(1)}
          onSetSpeechRate={(nextRate) =>
            updateSpeechPrefs((prev) => ({ ...prev, rate: clampSpeechRate(nextRate) }))
          }
          onOpenRuleComposer={() => handleOpenSpeechRuleComposer(selectionDraft?.text)}
          onTogglePlay={handleTogglePacerPlay}
          onStepPrev={() => stepPacer(-1)}
          onStepNext={() => stepPacer(1)}
          onStepPrevSentence={() => stepPacerSentence(-1)}
          onStepNextSentence={() => stepPacerSentence(1)}
          onAdjustWpm={(delta) =>
            updateWordPacer((prev) => ({ ...prev, wpm: clampPacerWpm(prev.wpm + delta) }))
          }
          onCycleChunkSize={() =>
            updateWordPacer((prev) => ({
              ...prev,
              chunkSize: prev.chunkSize === 1 ? 2 : prev.chunkSize === 2 ? 3 : 1,
            }))
          }
          onSkipToNextReadablePage={() => {
            void handleSkipToNextReadablePage();
          }}
          onClose={handleCloseWordPacer}
        />
      )}
      </div>

      <ReaderModalHost
        book={book}
        pageNumber={pageNumber}
        activeTopicId={activeTopicId}
        currentTopic={currentTopic}
        pdfDoc={pdfDoc}
        reflowMode={reflowMode}
        displayTheme={displayTheme}
        allBooks={allBooks}
        annotations={annotations}
        allAnnotations={allAnnotations}
        topicCards={topicCards}
        allCards={allCards}
        indexedPagesByBook={indexedPagesByBook}
        bookBookmarks={bookBookmarks}
        unsavedVadeAnnotsCount={unsavedVadeAnnots.length}
        studyNotes={studyNotes}
        studyNotebooks={studyNotebooks}
        studyNoteFolders={studyNoteFolders}
        noteMediaMeta={noteMediaMeta}
        effectiveSpeechPrefs={effectiveSpeechPrefs}
        showBookmarksDrawer={showBookmarksDrawer}
        setShowBookmarksDrawer={setShowBookmarksDrawer}
        showCrossLookupDrawer={showCrossLookupDrawer}
        setShowCrossLookupDrawer={setShowCrossLookupDrawer}
        crossLookupInitialQuery={crossLookupInitialQuery}
        showStudyNoteDrawer={showStudyNoteDrawer}
        setShowStudyNoteDrawer={setShowStudyNoteDrawer}
        activeDrawerNoteId={activeDrawerNoteId}
        setActiveDrawerNoteId={setActiveDrawerNoteId}
        drawerEditRequestNonce={drawerEditRequestNonce}
        selectionDraftText={selectionDraft?.text}
        reflowSelectionActive={reflowSelectionActive}
        destination={destination}
        composer={composer}
        showCompleteSheet={showCompleteSheet}
        setShowCompleteSheet={setShowCompleteSheet}
        quickPearlFront={quickPearlFront}
        setQuickPearlFront={setQuickPearlFront}
        quickPearlBack={quickPearlBack}
        setQuickPearlBack={setQuickPearlBack}
        selectedConfidence={selectedConfidence}
        setSelectedConfidence={setSelectedConfidence}
        completeError={completeError}
        setCompleteError={setCompleteError}
        showSaveSheet={showSaveSheet}
        setShowSaveSheet={setShowSaveSheet}
        saveBusy={saveBusy}
        showSpeechRuleModal={showSpeechRuleModal}
        setShowSpeechRuleModal={setShowSpeechRuleModal}
        speechRuleInitialTerm={speechRuleInitialTerm}
        showTocEditor={showTocEditor}
        setShowTocEditor={setShowTocEditor}
        jumpToCitation={jumpToCitation}
        setPageNumber={setPageNumber}
        keepChromeAwake={keepChromeAwake}
        flashNotice={flashNotice}
        handleSaveBookmark={handleSaveBookmark}
        handleDeleteBookmark={handleDeleteBookmark}
        onOpenIndexSettings={onOpenIndexSettings}
        onCrossBookJump={onCrossBookJump}
        onSaveStudyNoteImmediate={onSaveStudyNoteImmediate}
        onScheduleStudyNoteAutosave={onScheduleStudyNoteAutosave}
        onOpenOrCreateDailyStudyNote={onOpenOrCreateDailyStudyNote}
        onOpenStudyNote={onOpenStudyNote}
        handleConfirmComplete={handleConfirmComplete}
        handleEmbedAndExportPdf={handleEmbedAndExportPdf}
        handleExportXfdf={handleExportXfdf}
        onOpenBookAbbreviations={onOpenBookAbbreviations}
        handleSaveSpeechRule={handleSaveSpeechRule}
        handleDeleteSpeechRule={handleDeleteSpeechRule}
        onGetPdfSource={onGetPdfSource}
        onUpdateBook={onUpdateBook}
      />
    </div>
  );
};
