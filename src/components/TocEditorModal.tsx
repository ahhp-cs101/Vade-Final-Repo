import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Eye,
  EyeOff,
  ListTree,
  Plus,
  ScanText,
  ShieldCheck,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type { TextbookMeta } from '../types/vade';
import {
  buildTopicsFromParsedToc,
  buildTopicTreeFromDraftRows,
  MAX_TOC_NESTING_DEPTH,
  parsePlainTextToc,
  type ParsedTocEntry,
  type TocDraftRow,
} from '../lib/printedTocParser';
import { isActiveStudyTopic, mergeRefreshedOutlineTopics } from '../lib/topicEngine';
import {
  deepScanOpenPdfStructure,
  deepScanPdfStructure,
  detectOpenPdfPageOffsetQuick,
  detectPdfPageOffsetQuick,
  type DeepScanStructureResult,
} from '../lib/pdfReaderEngine';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../lib/keyboardViewport';

export type TocEditorTab = 'scan' | 'paste' | 'manual';

export interface TocEditorModalProps {
  open: boolean;
  book: TextbookMeta | null;
  initialTab?: TocEditorTab;
  pdfDoc?: PDFDocumentProxy | null;
  onGetPdfSource?: (
    book: TextbookMeta
  ) => Promise<Blob | { safUri: string; fileSizeBytes: number } | null>;
  onApplyBook: (updatedBook: TextbookMeta) => void;
  onNotify?: (opts: {
    message: string;
    tone?: 'info' | 'success' | 'warning' | 'error';
  }) => void;
  onClose: () => void;
}

function seedDraftRowsFromBook(book: TextbookMeta): TocDraftRow[] {
  return book.topics.map((t) => ({
    id: t.id,
    title: t.title,
    startPage: t.startPage,
    endPage: t.endPage,
    depth: Math.max(0, Math.min(MAX_TOC_NESTING_DEPTH, t.depth || 0)),
    excluded: Boolean(t.excluded),
  }));
}

function toPositiveInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : null;
}

export const TocEditorModal: React.FC<TocEditorModalProps> = ({
  open,
  book,
  initialTab = 'scan',
  pdfDoc = null,
  onGetPdfSource,
  onApplyBook,
  onNotify,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<TocEditorTab>(initialTab);

  // Tab 1: Unified Detect TOC state
  const [tocStartInput, setTocStartInput] = useState('');
  const [tocEndInput, setTocEndInput] = useState('');
  const [scanPrintedPage1Input, setScanPrintedPage1Input] = useState('');
  const [forceBodyHeadingsOnly, setForceBodyHeadingsOnly] = useState(false);
  const [ignoreEmbeddedOutline, setIgnoreEmbeddedOutline] = useState(false);
  const [scanBusy, setScanBusy] = useState(false);
  const [scanStatusText, setScanStatusText] = useState('');
  const [scanResult, setScanResult] = useState<DeepScanStructureResult | null>(null);
  const [scanEmptyHint, setScanEmptyHint] = useState(false);

  // Tab 2: Paste Text state
  const [pastedText, setPastedText] = useState('');
  const [pastePageMode, setPastePageMode] = useState<'printed' | 'pdf'>('printed');
  const [pastePrintedPage1Input, setPastePrintedPage1Input] = useState('');
  const [pasteOffsetLabel, setPasteOffsetLabel] = useState<string | null>(null);
  const [detectPasteOffsetBusy, setDetectPasteOffsetBusy] = useState(false);

  // Tab 3: Manual Rows state
  const [draftRows, setDraftRows] = useState<TocDraftRow[]>([]);

  useScrollLock(open && Boolean(book));
  useDialogFocus(open && Boolean(book), { containerRef: modalRef });
  const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();

  useBackHandler(
    () => {
      if (open && book) {
        onClose();
        return true;
      }
      return false;
    },
    open && Boolean(book),
    { dismissOnEscape: true }
  );

  useEffect(() => {
    if (!open || !book) return;
    setActiveTab(initialTab);
    setTocStartInput('');
    setTocEndInput('');
    setScanPrintedPage1Input(
      book.enrichmentMeta?.printedPage1PdfPage
        ? String(book.enrichmentMeta.printedPage1PdfPage)
        : ''
    );
    setForceBodyHeadingsOnly(false);
    setIgnoreEmbeddedOutline(false);
    setScanBusy(false);
    setScanStatusText('');
    setScanResult(null);
    setScanEmptyHint(false);

    setPastedText('');
    setPastePageMode('printed');
    setPastePrintedPage1Input(
      book.enrichmentMeta?.printedPage1PdfPage
        ? String(book.enrichmentMeta.printedPage1PdfPage)
        : book.coreStartPage > 1
          ? String(book.coreStartPage)
          : ''
    );
    setPasteOffsetLabel(null);
    setDetectPasteOffsetBusy(false);

    setDraftRows(seedDraftRowsFromBook(book));
  }, [open, book?.id, initialTab]);

  // Parsed plain-text entries + live offset mapping for Tab 2
  const parsedPasteEntries = useMemo<ParsedTocEntry[]>(() => {
    if (!pastedText.trim()) return [];
    return parsePlainTextToc(pastedText);
  }, [pastedText]);

  const pasteOffset = useMemo(() => {
    if (!book || pastePageMode === 'pdf') return 0;
    const anchor = toPositiveInt(pastePrintedPage1Input);
    if (!anchor) return 0;
    return Math.min(book.totalPages - 1, Math.max(0, anchor - 1));
  }, [book, pastePageMode, pastePrintedPage1Input]);

  const pastePreviewBuilt = useMemo(() => {
    if (!book || parsedPasteEntries.length === 0) return null;
    return buildTopicsFromParsedToc(book.id, parsedPasteEntries, book.totalPages, pasteOffset);
  }, [book, parsedPasteEntries, pasteOffset]);

  const pasteFirstSample = useMemo(() => {
    if (!book || parsedPasteEntries.length === 0) return null;
    const first = parsedPasteEntries[0];
    const mappedPage = Math.max(1, Math.min(book.totalPages, first.printedPage + pasteOffset));
    return {
      title: first.title,
      rawPage: first.printedPage,
      mappedPage,
    };
  }, [book, parsedPasteEntries, pasteOffset]);

  const manualBuiltPreview = useMemo(() => {
    if (!book) return { activeCount: 0, hiddenCount: 0 };
    const built = buildTopicTreeFromDraftRows(book.id, draftRows, book.totalPages);
    const activeCount = built.topics.filter(isActiveStudyTopic).length;
    const hiddenCount = built.topics.filter((t) => !t.isContainerNode && t.excluded).length;
    return { activeCount, hiddenCount };
  }, [book, draftRows]);

  if (!open || !book) return null;

  const handleRunSmartScan = async () => {
    if (scanBusy) return;
    setScanBusy(true);
    setScanEmptyHint(false);
    setScanStatusText('Inspecting PDF Contents & typography headings…');
    try {
      const rawStart = toPositiveInt(tocStartInput);
      const rawEnd = toPositiveInt(tocEndInput);
      const tocStartPage = rawStart
        ? Math.max(1, Math.min(book.totalPages, rawStart))
        : undefined;
      const tocEndPage =
        rawEnd && tocStartPage
          ? Math.max(tocStartPage, Math.min(book.totalPages, rawEnd))
          : rawEnd
            ? Math.max(1, Math.min(book.totalPages, rawEnd))
            : undefined;
      const overrideAnchor = toPositiveInt(scanPrintedPage1Input);
      const scanOpts = {
        tocStartPage: forceBodyHeadingsOnly ? undefined : tocStartPage,
        tocEndPage: forceBodyHeadingsOnly ? undefined : (tocEndPage ?? tocStartPage),
        printedPage1PdfPageOverride: overrideAnchor,
        forceBodyHeadingsOnly,
        ignoreEmbeddedOutline,
      };

      let result: DeepScanStructureResult | null = null;
      if (onGetPdfSource) {
        const source = await onGetPdfSource(book);
        if (source) {
          result = await deepScanPdfStructure(
            book.id,
            source,
            book.totalPages,
            (msg) => setScanStatusText(msg),
            scanOpts
          );
        } else if (pdfDoc) {
          result = await deepScanOpenPdfStructure(
            pdfDoc,
            book.id,
            book.totalPages,
            (msg) => setScanStatusText(msg),
            scanOpts
          );
        } else {
          onNotify?.({
            message: 'Local PDF file is missing or unlinked. Relink PDF first or use Paste Text.',
            tone: 'warning',
          });
          setScanResult(null);
          setScanEmptyHint(true);
          return;
        }
      } else if (pdfDoc) {
        result = await deepScanOpenPdfStructure(
          pdfDoc,
          book.id,
          book.totalPages,
          (msg) => setScanStatusText(msg),
          scanOpts
        );
      } else {
        onNotify?.({
          message: 'No PDF handle available to scan — try Paste Text or Manual Chapters.',
          tone: 'warning',
        });
        setScanEmptyHint(true);
        return;
      }

      const activeFound = result.topics.filter(isActiveStudyTopic).length;
      if (activeFound === 0) {
        setScanResult(null);
        setScanEmptyHint(true);
      } else {
        setScanResult(result);
        setScanEmptyHint(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'PDF scan could not complete.';
      onNotify?.({ message: msg, tone: 'error' });
      setScanEmptyHint(true);
    } finally {
      setScanBusy(false);
      setScanStatusText('');
    }
  };

  const handleApplyScanResult = () => {
    if (!scanResult || scanResult.topics.length === 0) return;
    const detectionMethod = scanResult.usedEmbeddedOutline
      ? 'outline'
      : scanResult.usedPrintedToc
        ? 'deep_scan'
        : 'typography';
    const merged = mergeRefreshedOutlineTopics(
      book,
      scanResult.topics,
      detectionMethod,
      scanResult.coreStartPage,
      scanResult.coreEndPage
    );
    const updated: TextbookMeta = scanResult.offsetDetection
      ? {
          ...merged,
          enrichmentMeta: {
            ...(merged.enrichmentMeta ?? {
              schemaVersion: 1,
              importedAt: Date.now(),
              sourceLabel: 'Offline TOC Scan',
              pageNumberType: 'printed',
              mergeMode: 'replace',
            }),
            printedPage1PdfPage: scanResult.offsetDetection.printedPage1PdfPage,
          },
        }
      : merged;
    onApplyBook(updated);
    const activeCount = updated.topics.filter(isActiveStudyTopic).length;
    onNotify?.({
      message: `Updated Table of Contents for "${book.title}" · ${activeCount} sections.`,
      tone: 'success',
    });
    onClose();
  };

  const handleDetectPasteOffset = async () => {
    if (detectPasteOffsetBusy) return;
    setDetectPasteOffsetBusy(true);
    try {
      let detected = null;
      if (pdfDoc) {
        detected = await detectOpenPdfPageOffsetQuick(pdfDoc, parsedPasteEntries.slice(0, 8));
      } else if (onGetPdfSource) {
        const source = await onGetPdfSource(book);
        if (source) {
          detected = await detectPdfPageOffsetQuick(source, parsedPasteEntries.slice(0, 8));
        }
      }

      if (detected && detected.printedPage1PdfPage >= 1) {
        setPastePrintedPage1Input(String(detected.printedPage1PdfPage));
        setPasteOffsetLabel(detected.sourceLabel);
        onNotify?.({ message: detected.sourceLabel, tone: 'success' });
      } else {
        onNotify?.({
          message: 'Could not auto-detect Printed Page 1 from PDF — type the PDF page number directly.',
          tone: 'warning',
        });
      }
    } catch {
      onNotify?.({
        message: 'Could not inspect PDF page offset.',
        tone: 'warning',
      });
    } finally {
      setDetectPasteOffsetBusy(false);
    }
  };

  const handleLoadParsedIntoManual = () => {
    if (!pastePreviewBuilt || pastePreviewBuilt.topics.length === 0) return;
    setDraftRows(
      pastePreviewBuilt.topics.map((t) => ({
        id: t.id,
        title: t.title,
        startPage: t.startPage,
        endPage: t.endPage,
        depth: Math.max(0, Math.min(MAX_TOC_NESTING_DEPTH, t.depth || 0)),
        excluded: Boolean(t.excluded),
      }))
    );
    setActiveTab('manual');
  };

  const handleApplyPastedToc = () => {
    if (!pastePreviewBuilt || pastePreviewBuilt.topics.length === 0) return;
    const merged = mergeRefreshedOutlineTopics(
      book,
      pastePreviewBuilt.topics,
      'deep_scan',
      pastePreviewBuilt.coreStartPage,
      pastePreviewBuilt.coreEndPage
    );
    const printedAnchor =
      pastePageMode === 'printed' ? toPositiveInt(pastePrintedPage1Input) : null;
    const updated: TextbookMeta = printedAnchor
      ? {
          ...merged,
          enrichmentMeta: {
            ...(merged.enrichmentMeta ?? {
              schemaVersion: 1,
              importedAt: Date.now(),
              sourceLabel: 'Pasted Printed TOC',
              pageNumberType: 'printed',
              mergeMode: 'replace',
            }),
            printedPage1PdfPage: printedAnchor,
          },
        }
      : merged;
    onApplyBook(updated);
    const activeCount = updated.topics.filter(isActiveStudyTopic).length;
    onNotify?.({
      message: `Applied pasted Table of Contents · ${activeCount} sections.`,
      tone: 'success',
    });
    onClose();
  };

  const handleMoveDraftRow = (index: number, delta: -1 | 1) => {
    setDraftRows((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleUpdateDraftRow = (index: number, patch: Partial<TocDraftRow>) => {
    setDraftRows((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        const merged = { ...row, ...patch };
        if (merged.endPage < merged.startPage) {
          merged.endPage = merged.startPage;
        }
        return merged;
      })
    );
  };

  const handleAddDraftRow = (depth: number) => {
    setDraftRows((prev) => {
      const last = prev[prev.length - 1];
      const nextStart = last
        ? Math.min(book.totalPages, Math.max(1, last.endPage + 1))
        : book.coreStartPage || 1;
      const clampedDepth =
        prev.length === 0
          ? 0
          : Math.min(depth, prev[prev.length - 1].depth + 1, MAX_TOC_NESTING_DEPTH);
      return [
        ...prev,
        {
          id: `manual_${Date.now()}_${prev.length}`,
          title: clampedDepth === 0 ? `Chapter ${prev.length + 1}` : `Subtopic ${prev.length + 1}`,
          startPage: nextStart,
          endPage: Math.min(book.totalPages, nextStart + 10),
          depth: clampedDepth,
          excluded: false,
        },
      ];
    });
  };

  const handleAutoFillEndPages = () => {
    setDraftRows((prev) =>
      prev.map((row, idx) => {
        const nextRow = prev[idx + 1];
        if (!nextRow) {
          return { ...row, endPage: Math.max(row.startPage, book.totalPages) };
        }
        if (nextRow.startPage > row.startPage) {
          return { ...row, endPage: Math.max(row.startPage, nextRow.startPage - 1) };
        }
        return { ...row, endPage: Math.max(row.startPage, row.endPage) };
      })
    );
  };

  const handleApplyManualRows = () => {
    const built = buildTopicTreeFromDraftRows(book.id, draftRows, book.totalPages);
    if (built.topics.length === 0) {
      onNotify?.({
        message: 'Add at least one chapter row with a title before saving.',
        tone: 'warning',
      });
      return;
    }
    const updated = mergeRefreshedOutlineTopics(
      book,
      built.topics,
      'deep_scan',
      built.coreStartPage,
      built.coreEndPage
    );
    onApplyBook(updated);
    const activeCount = updated.topics.filter(isActiveStudyTopic).length;
    onNotify?.({
      message: `Saved Table of Contents · ${activeCount} sections.`,
      tone: 'success',
    });
    onClose();
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="toc-editor-title"
      data-testid="toc-editor-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={
        isKeyboardOpen && bottomInset > 0
          ? { paddingBottom: `${bottomInset}px` }
          : undefined
      }
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in"
    >
      <div
        ref={modalRef}
        className="w-full sm:max-w-3xl max-h-[92dvh] vade-vv-sheet-max-h sm:max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        {!isCompactLandscape && (
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
          </div>
        )}

        {/* Header */}
        <div
          className={`${
            isCompactLandscape ? 'px-4 py-2.5' : 'px-5 py-3.5'
          } border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ListTree
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="toc-editor-title"
                className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate"
              >
                Detect &amp; Edit Table of Contents
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                {book.title} · <span className="font-mono-num">{book.totalPages}</span> PDF pp.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Table of Contents editor"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Tab Bar */}
        <div className="px-4 sm:px-5 pt-3 pb-2 border-b border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white shrink-0">
          <div
            role="tablist"
            aria-label="Table of contents workflow"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white"
          >
            {(
              [
                { id: 'scan', label: 'Detect TOC', icon: ScanText },
                { id: 'paste', label: 'Paste Text', icon: ClipboardPaste },
                { id: 'manual', label: `Edit Tree (${draftRows.length})`, icon: ListTree },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`toc-editor-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[42px] px-3 py-2 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white dark:bg-[#1C232C] text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          data-vade-scroll-container="true"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4"
        >
          {/* Preserve progress guarantee */}
          <div className="rounded-xl bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/25 dark:border-[#4DA897]/30 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white px-3.5 py-2.5 flex items-center gap-2.5">
            <ShieldCheck
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <p className="text-[11px] text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
              Your reading completion, highlights, bookmarks, and flashcards are preserved across TOC updates.
            </p>
          </div>

          {activeTab === 'scan' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      Automatic TOC Detection
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed">
                      {scanBusy
                        ? scanStatusText || 'Detecting Table of Contents…'
                        : 'Verifies embedded PDF bookmarks, parses printed Contents, or extracts bold chapter headings automatically.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={scanBusy}
                    data-testid="run-smart-toc-scan-btn"
                    onClick={() => void handleRunSmartScan()}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50 shrink-0"
                  >
                    <ScanText className={`w-4 h-4 shrink-0 ${scanBusy ? 'animate-pulse' : ''}`} aria-hidden="true" />
                    <span>{scanBusy ? 'Detecting…' : 'Detect TOC'}</span>
                  </button>
                </div>

                <details className="pt-2 border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
                  <summary className="text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white cursor-pointer select-none min-h-[36px] flex items-center">
                    Optional scan hints &amp; overrides
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="toc-scan-from"
                          className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                        >
                          Contents start PDF p.
                        </label>
                        <input
                          id="toc-scan-from"
                          data-testid="toc-scan-start-input"
                          type="number"
                          min={1}
                          max={book.totalPages}
                          disabled={forceBodyHeadingsOnly}
                          value={tocStartInput}
                          onChange={(e) => setTocStartInput(e.target.value)}
                          placeholder={forceBodyHeadingsOnly ? 'Skipped' : 'Auto'}
                          className="mt-1 w-full min-h-[42px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white disabled:opacity-45"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="toc-scan-to"
                          className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                        >
                          Contents end PDF p.
                        </label>
                        <input
                          id="toc-scan-to"
                          data-testid="toc-scan-end-input"
                          type="number"
                          min={1}
                          max={book.totalPages}
                          disabled={forceBodyHeadingsOnly}
                          value={tocEndInput}
                          onChange={(e) => setTocEndInput(e.target.value)}
                          placeholder={forceBodyHeadingsOnly ? 'Skipped' : 'Auto'}
                          className="mt-1 w-full min-h-[42px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white disabled:opacity-45"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="toc-scan-offset"
                          className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                        >
                          Printed p.1 = PDF p.
                        </label>
                        <input
                          id="toc-scan-offset"
                          data-testid="toc-scan-offset-input"
                          type="number"
                          min={1}
                          max={book.totalPages}
                          value={scanPrintedPage1Input}
                          onChange={(e) => setScanPrintedPage1Input(e.target.value)}
                          placeholder="Auto-detect"
                          className="mt-1 w-full min-h-[42px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        data-testid="toc-scan-ignore-outline-toggle"
                        checked={ignoreEmbeddedOutline}
                        onChange={(e) => setIgnoreEmbeddedOutline(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-[#1E4D45] dark:accent-[#4DA897]"
                      />
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                        Ignore embedded PDF bookmarks (force page scan)
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        data-testid="toc-scan-body-only-toggle"
                        checked={forceBodyHeadingsOnly}
                        onChange={(e) => setForceBodyHeadingsOnly(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-[#1E4D45] dark:accent-[#4DA897]"
                      />
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                        Scan body chapter headings only (skip front-matter Contents pages)
                      </span>
                    </label>
                  </div>
                </details>
              </div>

              {scanEmptyHint && (
                <div className="rounded-xl border border-amber-300/70 dark:border-amber-700/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/70 dark:bg-amber-950/25 eink:bg-white eink-dark:bg-black p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white">
                    No readable Contents text or distinct headings found
                  </p>
                  <p className="text-[11px] text-amber-900 dark:text-amber-200 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed">
                    This textbook may be image-scanned without an OCR text layer, or its Contents page may lie outside the specified range. You can paste its TOC text directly or add chapters in Edit Tree.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('paste')}
                      className="min-h-[40px] px-4 py-2 rounded-lg border border-amber-400/70 dark:border-amber-600 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white whitespace-nowrap"
                    >
                      Paste Text
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('manual')}
                      className="min-h-[40px] px-4 py-2 rounded-lg border border-amber-400/70 dark:border-amber-600 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white whitespace-nowrap"
                    >
                      Edit Tree
                    </button>
                  </div>
                </div>
              )}

              {scanResult && scanResult.topics.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                        Preview · <span className="font-mono-num">{scanResult.topics.filter(isActiveStudyTopic).length}</span> active sections
                        {scanResult.usedEmbeddedOutline
                          ? ' (Verified PDF Bookmarks)'
                          : scanResult.tocPageRange
                            ? ` (${scanResult.tocColumnCount && scanResult.tocColumnCount > 1 ? `${scanResult.tocColumnCount}-column ` : ''}Printed Contents PDF pp. ${scanResult.tocPageRange[0]}–${scanResult.tocPageRange[1]})`
                            : ' (Full-book typography headings)'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                        {scanResult.usedEmbeddedOutline
                          ? 'Preserves full nested bookmark hierarchy'
                          : scanResult.engineUsed === 'mupdf_wasm'
                            ? 'Anchor-Guided MuPDF'
                            : 'Streamed Layout Engine'}
                        {scanResult.offsetDetection ? ` · ${scanResult.offsetDetection.sourceLabel}` : ''}
                        {scanResult.replacedEmbeddedOutline ? ' · Replaces flawed embedded bookmarks' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftRows(
                          scanResult.topics.map((t) => ({
                            id: t.id,
                            title: t.title,
                            startPage: t.startPage,
                            endPage: t.endPage,
                            depth: Math.max(0, Math.min(MAX_TOC_NESTING_DEPTH, t.depth || 0)),
                            excluded: Boolean(t.excluded),
                          }))
                        );
                        setActiveTab('manual');
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white whitespace-nowrap"
                    >
                      Edit in Tree
                    </button>
                  </div>

                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl">
                    {scanResult.topics.slice(0, 120).map((t) => (
                      <div
                        key={t.id}
                        style={{ paddingLeft: `${12 + Math.min(5, t.depth) * 12}px` }}
                        className="pr-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <span
                          className={`truncate ${
                            t.excluded
                              ? 'line-through text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400'
                              : t.isContainerNode
                                ? 'font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white'
                                : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
                          }`}
                        >
                          {t.title}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                          pp. {t.startPage}–{t.endPage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'paste' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      Page numbers in pasted text
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      {pastePageMode === 'printed'
                        ? 'Shifts printed book pages using your Printed p. 1 = PDF p. anchor.'
                        : 'Uses pasted page numbers directly as 1-based PDF pages.'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shrink-0">
                    <button
                      type="button"
                      aria-pressed={pastePageMode === 'printed'}
                      data-testid="paste-mode-printed"
                      onClick={() => setPastePageMode('printed')}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                        pastePageMode === 'printed'
                          ? 'bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black'
                          : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      Printed Book
                    </button>
                    <button
                      type="button"
                      aria-pressed={pastePageMode === 'pdf'}
                      data-testid="paste-mode-pdf"
                      onClick={() => setPastePageMode('pdf')}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                        pastePageMode === 'pdf'
                          ? 'bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black'
                          : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      PDF Pages
                    </button>
                  </div>
                </div>

                {pastePageMode === 'printed' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="paste-printed-page1"
                        className="text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                      >
                        Printed p.1 = PDF p.
                      </label>
                      <input
                        id="paste-printed-page1"
                        data-testid="paste-printed-page1-input"
                        type="number"
                        min={1}
                        max={book.totalPages}
                        value={pastePrintedPage1Input}
                        onChange={(e) => {
                          setPastePrintedPage1Input(e.target.value);
                          setPasteOffsetLabel(null);
                        }}
                        placeholder="1"
                        className="w-20 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                      />
                      {(pdfDoc || onGetPdfSource) && (
                        <button
                          type="button"
                          disabled={detectPasteOffsetBusy}
                          data-testid="paste-auto-detect-offset-btn"
                          onClick={() => void handleDetectPasteOffset()}
                          className="inline-flex items-center gap-1 min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white whitespace-nowrap disabled:opacity-50"
                        >
                          <Wand2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{detectPasteOffsetBusy ? 'Detecting…' : 'Auto-Detect'}</span>
                        </button>
                      )}
                    </div>
                    {pasteFirstSample && (
                      <span className="text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 font-mono-num">
                        p. {pasteFirstSample.rawPage} → PDF p. {pasteFirstSample.mappedPage}
                      </span>
                    )}
                  </div>
                )}

                {pasteOffsetLabel && (
                  <p className="text-[11px] text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white">
                    {pasteOffsetLabel}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="paste-toc-textarea"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                >
                  Paste Table of Contents text
                </label>
                <textarea
                  id="paste-toc-textarea"
                  data-testid="paste-toc-textarea"
                  {...PROSE_IME_PROPS}
                  enterKeyHint="enter"
                  rows={7}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={[
                    'Part I: Foundations',
                    'Chapter 1: Preoperative Evaluation ........ 1',
                    '  1.1 Cardiac Risk ........................ 4',
                    '  1.2 Airway Exam ......................... 11',
                    'Chapter 2: Inhaled Anesthetics ............ 21',
                  ].join('\n')}
                  className="w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black p-3 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40"
                />
              </div>

              {pastePreviewBuilt && pastePreviewBuilt.topics.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      Parsed <span className="font-mono-num">{pastePreviewBuilt.topics.filter(isActiveStudyTopic).length}</span> active sections
                    </p>
                    <button
                      type="button"
                      onClick={handleLoadParsedIntoManual}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white whitespace-nowrap"
                    >
                      Edit in Manual Rows
                    </button>
                  </div>
                  <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl">
                    {pastePreviewBuilt.topics.slice(0, 100).map((t) => (
                      <div
                        key={t.id}
                        style={{ paddingLeft: `${12 + Math.min(5, t.depth) * 12}px` }}
                        className="pr-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <span
                          className={`truncate ${
                            t.excluded
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : t.isContainerNode
                                ? 'font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white'
                                : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
                          }`}
                        >
                          {t.title}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                          pp. {t.startPage}–{t.endPage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'manual' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="toc-add-chapter-btn"
                    onClick={() => handleAddDraftRow(0)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#192028] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Add Chapter</span>
                  </button>
                  <button
                    type="button"
                    data-testid="toc-add-subtopic-btn"
                    onClick={() => handleAddDraftRow(1)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#192028] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Add Subtopic</span>
                  </button>
                </div>

                {draftRows.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoFillEndPages}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white whitespace-nowrap"
                    >
                      Auto-fill End Pages
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftRows([])}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white whitespace-nowrap"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {draftRows.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-6 text-center text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  No chapters yet. Tap <strong>Add Chapter</strong> above or switch to{' '}
                  <strong>Auto-Scan</strong> or <strong>Paste Text</strong>.
                </div>
              ) : (
                <div className="space-y-2">
                  {draftRows.map((row, idx) => (
                    <div
                      key={row.id}
                      style={{ marginLeft: `${Math.min(5, row.depth) * 12}px` }}
                      className={`rounded-xl border p-2.5 space-y-2 ${
                        row.excluded
                          ? 'border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-slate-50/50 dark:bg-[#0E1217]/50 eink:bg-white eink-dark:bg-black opacity-75'
                          : 'border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="flex items-center shrink-0">
                          <button
                            type="button"
                            aria-label="Outdent level"
                            disabled={row.depth === 0}
                            onClick={() => handleUpdateDraftRow(idx, { depth: Math.max(0, row.depth - 1) })}
                            className="min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Indent as subtopic"
                            disabled={
                              idx === 0 ||
                              row.depth >= MAX_TOC_NESTING_DEPTH ||
                              row.depth > draftRows[idx - 1].depth
                            }
                            onClick={() =>
                              handleUpdateDraftRow(idx, {
                                depth: Math.min(MAX_TOC_NESTING_DEPTH, row.depth + 1),
                              })
                            }
                            className="min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        <input
                          type="text"
                          {...PROSE_IME_PROPS}
                          aria-label={`Title for row ${idx + 1}`}
                          value={row.title}
                          onChange={(e) => handleUpdateDraftRow(idx, { title: e.target.value })}
                          className="min-w-0 flex-1 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                        />

                        <div className="flex items-center shrink-0">
                          <button
                            type="button"
                            aria-label="Move chapter up"
                            disabled={idx === 0}
                            onClick={() => handleMoveDraftRow(idx, -1)}
                            className="min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move chapter down"
                            disabled={idx === draftRows.length - 1}
                            onClick={() => handleMoveDraftRow(idx, 1)}
                            className="min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={row.excluded ? 'Include in study outline' : 'Hide from study outline'}
                            onClick={() => handleUpdateDraftRow(idx, { excluded: !row.excluded })}
                            className="min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white"
                          >
                            {row.excluded ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label="Delete chapter row"
                            onClick={() => setDraftRows((prev) => prev.filter((_, i) => i !== idx))}
                            className="min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pl-2 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                        <span>
                          {row.depth === 0 ? 'Part / Chapter' : `Level ${row.depth + 1} subtopic`}
                          {row.excluded ? ' · Hidden' : ''}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1">
                            <span>Start</span>
                            <input
                              type="number"
                              min={1}
                              max={book.totalPages}
                              value={row.startPage}
                              onChange={(e) => {
                                const val = Number.parseInt(e.target.value, 10);
                                if (Number.isFinite(val)) {
                                  handleUpdateDraftRow(idx, {
                                    startPage: Math.max(1, Math.min(book.totalPages, val)),
                                  });
                                }
                              }}
                              className="w-16 min-h-[36px] px-2 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                            />
                          </label>
                          <label className="inline-flex items-center gap-1">
                            <span>End</span>
                            <input
                              type="number"
                              min={row.startPage}
                              max={book.totalPages}
                              value={row.endPage}
                              onChange={(e) => {
                                const val = Number.parseInt(e.target.value, 10);
                                if (Number.isFinite(val)) {
                                  handleUpdateDraftRow(idx, {
                                    endPage: Math.max(row.startPage, Math.min(book.totalPages, val)),
                                  });
                                }
                              }}
                              className="w-16 min-h-[36px] px-2 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 font-mono-num">
            {activeTab === 'scan' &&
              (scanResult
                ? `${scanResult.topics.filter(isActiveStudyTopic).length} sections ready`
                : 'Ready to scan PDF')}
            {activeTab === 'paste' &&
              `${pastePreviewBuilt?.topics.filter(isActiveStudyTopic).length ?? 0} sections parsed`}
            {activeTab === 'manual' &&
              `${manualBuiltPreview.activeCount} active · ${manualBuiltPreview.hiddenCount} hidden`}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
            >
              Cancel
            </button>

            {activeTab === 'scan' && (
              <button
                type="button"
                disabled={!scanResult || scanResult.topics.length === 0}
                data-testid="apply-scanned-toc-btn"
                onClick={handleApplyScanResult}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Apply Scanned TOC</span>
              </button>
            )}

            {activeTab === 'paste' && (
              <button
                type="button"
                disabled={!pastePreviewBuilt || pastePreviewBuilt.topics.length === 0}
                data-testid="apply-pasted-toc-btn"
                onClick={handleApplyPastedToc}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Apply Parsed TOC</span>
              </button>
            )}

            {activeTab === 'manual' && (
              <button
                type="button"
                disabled={draftRows.length === 0}
                data-testid="apply-manual-toc-btn"
                onClick={handleApplyManualRows}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Save TOC</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};
