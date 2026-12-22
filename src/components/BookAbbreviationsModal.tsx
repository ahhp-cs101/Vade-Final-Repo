import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AudioLines,
  Check,
  Plus,
  ScanText,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { BookAbbreviationEntry, TextbookMeta } from '../types/vade';
import {
  createBookAbbreviationId,
  inferAbbreviationMatchCase,
  mergeBookAbbreviationEntries,
  parseAbbreviationPageRangeInput,
} from '../lib/bookAbbreviationExtractor';
import { extractBookAbbreviationsOffline } from '../lib/pdfReaderEngine';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../lib/keyboardViewport';
import {
  isAnyOcrRuntimeAvailable,
  loadOcrIndexingEnabled,
  saveOcrIndexingEnabled,
} from '../lib/ocrPreferences';

interface BookAbbreviationsModalProps {
  open: boolean;
  book: TextbookMeta | null;
  isMissingPdf?: boolean;
  getBookPdfSource: (
    book: TextbookMeta
  ) => Promise<Blob | { safUri: string; fileSizeBytes: number } | null>;
  onUpdateBook: (updated: TextbookMeta) => void;
  onNotify?: (opts: {
    message: string;
    tone?: 'info' | 'success' | 'warning' | 'error';
  }) => void;
  onPauseBackgroundIndexing?: () => void;
  onClose: () => void;
}

function formatSourceLabel(source: BookAbbreviationEntry['source']): string {
  switch (source) {
    case 'pdf_extracted':
      return 'PDF section';
    case 'llm_import':
      return 'LLM template';
    case 'manual':
      return 'Manual';
  }
}

export const BookAbbreviationsModal: React.FC<BookAbbreviationsModalProps> = ({
  open,
  book,
  isMissingPdf = false,
  getBookPdfSource,
  onUpdateBook,
  onNotify,
  onPauseBackgroundIndexing,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const scanAbortRef = useRef<AbortController | null>(null);
  const scanRunIdRef = useRef(0);
  const mountedRef = useRef(true);
  const [abbrInput, setAbbrInput] = useState('');
  const [expansionInput, setExpansionInput] = useState('');
  const [matchCaseInput, setMatchCaseInput] = useState(true);
  const [matchCaseTouched, setMatchCaseTouched] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [pageRangeInput, setPageRangeInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState<string | null>(null);
  const [ocrEnabled, setOcrEnabled] = useState<boolean>(() => loadOcrIndexingEnabled());
  const [formError, setFormError] = useState('');
  const ocrSupported = useMemo(() => isAnyOcrRuntimeAvailable(), []);

  useScrollLock(open && Boolean(book));
  useDialogFocus(open && Boolean(book), { containerRef: modalRef });
  const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();

  const abortActiveScan = () => {
    scanRunIdRef.current += 1;
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
      scanAbortRef.current = null;
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortActiveScan();
    };
  }, []);

  useBackHandler(
    () => {
      if (open && book) {
        abortActiveScan();
        onClose();
        return true;
      }
      return false;
    },
    open && Boolean(book),
    { dismissOnEscape: true }
  );

  useEffect(() => {
    abortActiveScan();
    if (!open) {
      setAbbrInput('');
      setExpansionInput('');
      setMatchCaseInput(true);
      setMatchCaseTouched(false);
      setFilterQuery('');
      setPageRangeInput('');
      setScanStatus(null);
      setFormError('');
      setScanning(false);
    } else {
      setScanStatus(null);
      setScanning(false);
    }
  }, [open, book?.id]);

  const entries = book?.abbreviations ?? [];
  const enabledCount = useMemo(
    () => entries.filter((e) => e.enabled).length,
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.abbr.toLowerCase().includes(q) ||
        e.expansion.toLowerCase().includes(q) ||
        (e.context?.toLowerCase().includes(q) ?? false)
    );
  }, [entries, filterQuery]);

  if (!open || !book) return null;

  const handleCancelScan = () => {
    abortActiveScan();
    setScanning(false);
    setScanStatus('Abbreviation scan cancelled.');
  };

  const handleScanPdf = async () => {
    if (scanning) return;
    const rawRange = pageRangeInput.trim();
    const customPages = rawRange
      ? parseAbbreviationPageRangeInput(rawRange, book.totalPages)
      : undefined;
    if (rawRange && (!customPages || customPages.length === 0)) {
      setScanStatus(`Enter valid PDF page numbers between 1 and ${book.totalPages} (e.g. 9-12).`);
      return;
    }

    abortActiveScan();
    const controller = new AbortController();
    scanAbortRef.current = controller;
    const runId = scanRunIdRef.current;
    const isStale = () =>
      !mountedRef.current || controller.signal.aborted || scanRunIdRef.current !== runId;

    onPauseBackgroundIndexing?.();
    setScanning(true);
    setScanStatus(
      customPages && customPages.length > 0
        ? `Opening PDF to scan selected page${customPages.length === 1 ? '' : 's'}…`
        : 'Scanning PDF for dedicated Abbreviations section…'
    );
    try {
      const source = await getBookPdfSource(book);
      if (isStale()) return;
      if (!source) {
        setScanStatus('Local PDF file is missing — relink the PDF to scan.');
        onNotify?.({
          message: 'Relink the local PDF file before scanning its abbreviations section.',
          tone: 'warning',
        });
        return;
      }
      const result = await extractBookAbbreviationsOffline(
        book,
        source,
        (status) => {
          if (!isStale()) {
            setScanStatus(status);
          }
        },
        customPages,
        {
          signal: controller.signal,
          openTimeoutMs: 25_000,
          pageTimeoutMs: ocrEnabled ? 30_000 : 15_000,
          enableOcr: ocrEnabled,
        }
      );
      if (isStale() || result.aborted) {
        if (mountedRef.current && scanRunIdRef.current === runId) {
          setScanStatus('Abbreviation scan cancelled.');
        }
        return;
      }
      const { merged, addedCount, removedCount } = mergeBookAbbreviationEntries(
        book.abbreviations,
        result.entries,
        { replaceSource: 'pdf_extracted' }
      );
      if (result.entries.length === 0) {
        if (removedCount > 0) {
          onUpdateBook({
            ...book,
            abbreviations: merged.length > 0 ? merged : undefined,
          });
        }
        const skippedNote =
          result.skippedPages.length > 0
            ? ` (${result.skippedPages.length} unreadable or timed-out page${result.skippedPages.length === 1 ? '' : 's'} skipped)`
            : '';
        const msg =
          removedCount > 0
            ? `No dedicated Abbreviations section found — removed ${removedCount} non-abbreviation PDF entries.${skippedNote}`
            : result.scannedPages.length > 0 && result.textPageCount === 0
              ? ocrEnabled
                ? `Scanned ${result.scannedPages.length} image pages with OCR, but no readable abbreviations were detected — try Import LLM Template.${skippedNote}`
                : `Scanned ${result.scannedPages.length} candidate pages, but this PDF has no selectable text layer (image scan) — enable OCR above or use Import LLM Template.${skippedNote}`
              : result.scannedPages.length > 0
                ? `No dedicated Abbreviations section found in this textbook. Enter page numbers (e.g. 9-12) or import an LLM template.${skippedNote}`
                : 'No candidate abbreviation pages found.';
        setScanStatus(msg);
        onNotify?.({ message: msg, tone: 'info' });
        return;
      }
      onUpdateBook({ ...book, abbreviations: merged });
      const pagesNote =
        result.matchedPages.length > 0
          ? ` from p. ${result.matchedPages.slice(0, 4).join(', ')}${result.matchedPages.length > 4 ? '…' : ''}`
          : '';
      const ocrNote =
        result.ocrPages && result.ocrPages.length > 0
          ? ` · OCR on ${result.ocrPages.length} page${result.ocrPages.length === 1 ? '' : 's'}`
          : '';
      const skippedNote =
        result.skippedPages.length > 0
          ? ` (${result.skippedPages.length} page${result.skippedPages.length === 1 ? '' : 's'} skipped)`
          : '';
      const summaryMsg = `Saved ${addedCount} abbreviation${addedCount === 1 ? '' : 's'}${pagesNote}${ocrNote}${skippedNote}.`;
      setScanStatus(summaryMsg);
      onNotify?.({ message: summaryMsg, tone: addedCount > 0 ? 'success' : 'info' });
    } catch (err) {
      if (isStale()) return;
      const msg = err instanceof Error ? err.message : 'PDF scan failed.';
      setScanStatus(msg);
      onNotify?.({ message: msg, tone: 'error' });
    } finally {
      if (scanAbortRef.current === controller) {
        scanAbortRef.current = null;
      }
      if (mountedRef.current && scanRunIdRef.current === runId) {
        setScanning(false);
      }
    }
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAbbr = abbrInput.trim().slice(0, 32);
    const cleanExp = expansionInput.trim().slice(0, 180);
    if (!cleanAbbr || !cleanExp) {
      setFormError('Enter both the abbreviation and its full spoken expansion.');
      return;
    }
    const newEntry: BookAbbreviationEntry = {
      id: createBookAbbreviationId(cleanAbbr),
      abbr: cleanAbbr,
      expansion: cleanExp,
      matchCase: matchCaseInput,
      wholeWord: true,
      enabled: true,
      source: 'manual',
    };
    const { merged, addedCount } = mergeBookAbbreviationEntries(
      book.abbreviations,
      [newEntry],
      { overwriteSameSource: true }
    );
    if (addedCount === 0) {
      // Update existing entry directly as manual override
      const key = `${cleanAbbr}::1`;
      const updatedList = (book.abbreviations ?? []).map((item) =>
        `${item.matchCase ? item.abbr.trim() : item.abbr.trim().toLowerCase()}::${item.wholeWord ? '1' : '0'}` ===
        (matchCaseInput ? key : `${cleanAbbr.toLowerCase()}::1`)
          ? {
              ...item,
              expansion: cleanExp,
              matchCase: matchCaseInput,
              enabled: true,
              source: 'manual' as const,
            }
          : item
      );
      onUpdateBook({ ...book, abbreviations: updatedList });
    } else {
      onUpdateBook({ ...book, abbreviations: merged });
    }
    setAbbrInput('');
    setExpansionInput('');
    setMatchCaseInput(true);
    setMatchCaseTouched(false);
    setFormError('');
  };

  const handleToggleEnabled = (entryId: string) => {
    const next = entries.map((e) =>
      e.id === entryId ? { ...e, enabled: !e.enabled } : e
    );
    onUpdateBook({ ...book, abbreviations: next });
  };

  const handleToggleMatchCase = (entryId: string) => {
    const next = entries.map((e) =>
      e.id === entryId ? { ...e, matchCase: !e.matchCase } : e
    );
    onUpdateBook({ ...book, abbreviations: next });
  };

  const handleDeleteEntry = (entryId: string) => {
    const next = entries.filter((e) => e.id !== entryId);
    onUpdateBook({
      ...book,
      abbreviations: next.length > 0 ? next : undefined,
    });
  };

  const pdfExtractedCount = entries.filter((e) => e.source === 'pdf_extracted').length;

  const handleClearPdfExtracted = () => {
    const next = entries.filter((e) => e.source !== 'pdf_extracted');
    onUpdateBook({
      ...book,
      abbreviations: next.length > 0 ? next : undefined,
    });
    setScanStatus(null);
  };

  const handleClearAll = () => {
    onUpdateBook({ ...book, abbreviations: undefined });
    setScanStatus(null);
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-abbreviations-title"
      data-testid="book-abbreviations-modal"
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
        className="w-full sm:max-w-xl max-h-[90dvh] vade-vv-sheet-max-h sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t sm:border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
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
          } border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AudioLines
              className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="book-abbreviations-title"
                className="font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate"
              >
                Book TTS Abbreviations
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                {book.title} · <span className="font-mono-num">{enabledCount}</span> active of{' '}
                <span className="font-mono-num">{entries.length}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close book abbreviations"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div
          data-vade-scroll-container="true"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4"
        >
          {/* Offline PDF Abbreviation Table Scanner */}
          <div className="rounded-xl bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 space-y-2.5">
            <div>
              <p className="text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                Extract from Textbook PDF
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300">
                {scanStatus ??
                  'Automatically finds dedicated Abbreviations / Acronyms pages, or enter specific PDF page numbers below.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                inputMode="text"
                aria-label="Optional PDF pages for abbreviation scan"
                data-testid="book-abbr-pages-input"
                value={pageRangeInput}
                onChange={(e) => setPageRangeInput(e.target.value)}
                placeholder={`Pages optional (e.g. 9-12 of ${book.totalPages})`}
                disabled={scanning || isMissingPdf}
                className="flex-1 min-w-[160px] min-h-[36px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden disabled:opacity-50"
              />
              {scanning ? (
                <button
                  type="button"
                  data-testid="cancel-book-abbreviations-scan-btn"
                  onClick={handleCancelScan}
                  className="vade-btn-secondary text-xs shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isMissingPdf}
                  data-testid="scan-book-abbreviations-btn"
                  onClick={handleScanPdf}
                  className="vade-btn-primary text-xs shrink-0"
                >
                  <ScanText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pageRangeInput.trim() ? 'Scan Pages' : 'Auto Scan PDF'}</span>
                </button>
              )}
            </div>
            <label className="inline-flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                data-testid="book-abbr-ocr-toggle"
                checked={ocrEnabled}
                onChange={(e) => {
                  const next = e.target.checked;
                  setOcrEnabled(next);
                  saveOcrIndexingEnabled(next);
                }}
                disabled={scanning}
                className="rounded border-slate-300 accent-[var(--vade-accent)]"
              />
              <span>
                Use OCR on image-only pages during scans &amp; indexing
                {!ocrSupported ? ' (requires native OCR or TextDetector browser)' : ''}
              </span>
            </label>
          </div>

          {/* Quick Manual Add Form */}
          <form
            onSubmit={handleAddEntry}
            className="rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-4">
                <label
                  htmlFor="book-abbr-token"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white mb-1"
                >
                  Abbreviation
                </label>
                <input
                  id="book-abbr-token"
                  data-testid="book-abbr-token-input"
                  type="text"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={abbrInput}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setAbbrInput(nextVal);
                    if (!matchCaseTouched) {
                      setMatchCaseInput(inferAbbreviationMatchCase(nextVal));
                    }
                    setFormError('');
                  }}
                  placeholder="e.g. BP, MAP"
                  className="w-full min-h-[36px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-8">
                <label
                  htmlFor="book-abbr-expansion"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white mb-1"
                >
                  Spoken full expansion
                </label>
                <input
                  id="book-abbr-expansion"
                  data-testid="book-abbr-expansion-input"
                  type="text"
                  {...PROSE_IME_PROPS}
                  value={expansionInput}
                  onChange={(e) => {
                    setExpansionInput(e.target.value);
                    setFormError('');
                  }}
                  placeholder="e.g. blood pressure, mean arterial pressure"
                  className="w-full min-h-[36px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                aria-pressed={matchCaseInput}
                onClick={() => {
                  setMatchCaseTouched(true);
                  setMatchCaseInput((v) => !v);
                }}
                className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                  matchCaseInput
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold'
                    : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
                }`}
              >
                Match case: {matchCaseInput ? 'On' : 'Off'}
              </button>

              <button
                type="submit"
                data-testid="book-abbr-add-btn"
                className="vade-btn-primary text-xs"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Add Entry</span>
              </button>
            </div>

            {formError && (
              <p
                role="alert"
                className="text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white"
              >
                {formError}
              </p>
            )}
          </form>

          {/* Search & List */}
          <div className="space-y-2.5">
            {entries.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  Saved entries ({entries.length})
                </span>
                <div className="flex items-center gap-1.5">
                  {pdfExtractedCount > 0 && pdfExtractedCount < entries.length && (
                    <button
                      type="button"
                      data-testid="clear-pdf-abbreviations-btn"
                      onClick={handleClearPdfExtracted}
                      className="vade-btn-secondary !min-h-[30px] !px-2.5 !py-1 text-[11px]"
                    >
                      Clear PDF scan ({pdfExtractedCount})
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="clear-all-abbreviations-btn"
                    onClick={handleClearAll}
                    className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[30px] px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-900/60 eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    Clear {pdfExtractedCount === entries.length ? `PDF scan (${entries.length})` : 'All'}
                  </button>
                </div>
              </div>
            )}

            {entries.length > 5 && (
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter saved abbreviations…"
                  className="w-full min-h-[36px] pl-9 pr-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
                />
              </div>
            )}

            {filteredEntries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--vade-border)] eink:border-black eink-dark:border-white p-5 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  {entries.length === 0
                    ? 'No book-specific abbreviations yet. Scan the PDF or import an LLM template to add them automatically.'
                    : 'No abbreviations match your filter.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden">
                {filteredEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`px-3 py-2 flex items-center justify-between gap-2 bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black ${
                      entry.enabled ? '' : 'opacity-55'
                    }`}
                  >
                    <button
                      type="button"
                      role="switch"
                      aria-checked={entry.enabled}
                      aria-label={`Toggle ${entry.abbr} expansion`}
                      onClick={() => handleToggleEnabled(entry.id)}
                      className="vade-icon-btn !w-8 !h-8 shrink-0"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                          entry.enabled
 ? 'bg-[var(--vade-accent)] border-[var(--vade-accent)] eink:bg-black eink:border-black eink-dark:bg-white eink-dark:border-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black'
                            : 'border-slate-300 dark:border-slate-600 eink:border-black eink-dark:border-white'
                        }`}
                      >
                        {entry.enabled && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      </span>
                    </button>

                    <div className="min-w-0 flex-1 py-0.5">
                      <p className="text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-words">
                        <span className="font-semibold">{entry.abbr}</span>
                        <span className="mx-1.5 text-slate-400" aria-hidden="true">
                          →
                        </span>
                        <span className="text-slate-700 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200">
                          {entry.expansion}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                        {formatSourceLabel(entry.source)} ·{' '}
                        {entry.matchCase ? 'Case-sensitive' : 'Any case'}
                        {entry.context ? ` · ${entry.context}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Toggle case sensitivity for ${entry.abbr}`}
                        title={entry.matchCase ? 'Case-sensitive (tap to match any case)' : 'Any case (tap to match case)'}
                        onClick={() => handleToggleMatchCase(entry.id)}
                        className={`vade-icon-btn !w-8 !h-8 text-[11px] font-mono-num font-semibold ${
                          entry.matchCase
                            ? '!text-[var(--vade-accent-text)]'
                            : '!text-slate-400 dark:!text-slate-500'
                        }`}
                      >
                        Aa
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${entry.abbr}`}
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              Scoped strictly to this textbook. Global <span className="font-semibold">+ Rule</span> overrides always take precedence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};
