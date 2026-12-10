import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import type { TextbookMeta } from '../types/vade';
import {
  applyBookEnrichment,
  buildLlmEnrichmentPrompt,
  computeEnrichmentPreview,
  ENRICHMENT_SCHEMA_ID,
  parseAndValidateEnrichmentPayload,
  suggestDefaultMergeMode,
  suggestPrintedPage1FromBook,
  type EnrichmentMergeMode,
  type LlmPromptMode,
} from '../lib/bookEnrichment';
import { copyTextWithFallback } from '../lib/clipboard';
import { isNativeAndroid, openNativeChunkedWriteSession } from '../lib/nativeSafBridge';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';

interface BookEnrichmentModalProps {
  open: boolean;
  book: TextbookMeta | null;
  onUpdateBook: (updated: TextbookMeta) => void;
  onAutoDetectPrintedPage1?: (
    book: TextbookMeta,
    sampleTopics?: Array<{ title: string; printedPage: number }>
  ) => Promise<{ pdfPage: number; sourceLabel?: string } | null>;
  onNotify?: (opts: {
    message: string;
    tone?: 'info' | 'success' | 'warning' | 'error';
  }) => void;
  onClose: () => void;
}

type EnrichmentModalTab = 'export' | 'import';

function slugifyFilePart(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'textbook'
  );
}

export const BookEnrichmentModal: React.FC<BookEnrichmentModalProps> = ({
  open,
  book,
  onUpdateBook,
  onAutoDetectPrintedPage1,
  onNotify,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<EnrichmentModalTab>('export');
  const [promptMode, setPromptMode] = useState<LlmPromptMode>('full_pdf');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [rawJsonInput, setRawJsonInput] = useState('');
  const [sourceLabel, setSourceLabel] = useState<string>('External LLM Template');
  const [mergeMode, setMergeMode] = useState<EnrichmentMergeMode>('enrich');
  const [mergeModeTouched, setMergeModeTouched] = useState(false);
  const [printedPage1Input, setPrintedPage1Input] = useState<string>('');
  const [printedAnchorTouched, setPrintedAnchorTouched] = useState(false);
  const [downloadBusy, setDownloadBusy] = useState(false);
  const [detectOffsetBusy, setDetectOffsetBusy] = useState(false);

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
    setActiveTab('export');
    setPromptMode(
      book.detectionMethod === 'scanned_fallback' || book.fileSizeBytes > 80 * 1024 * 1024
        ? 'toc_and_online'
        : 'full_pdf'
    );
    setCopiedPrompt(false);
    setRawJsonInput('');
    setSourceLabel('External LLM Template');
    setMergeMode('enrich');
    setMergeModeTouched(false);
    setPrintedPage1Input(
      book.coreStartPage > 1 ? String(book.coreStartPage) : ''
    );
    setPrintedAnchorTouched(false);
  }, [open, book?.id]);

  const generatedPrompt = useMemo(() => {
    if (!book) return '';
    return buildLlmEnrichmentPrompt(book, promptMode);
  }, [book, promptMode]);

  const parsedResult = useMemo(() => {
    if (!rawJsonInput.trim()) return null;
    return parseAndValidateEnrichmentPayload(rawJsonInput);
  }, [rawJsonInput]);

  // Synchronize default mergeMode and printedPage1 anchor when a valid payload is pasted/loaded
  useEffect(() => {
    if (!book || !parsedResult || !parsedResult.ok) return;
    if (!mergeModeTouched) {
      setMergeMode(suggestDefaultMergeMode(book, parsedResult.payload));
    }
    if (!printedAnchorTouched) {
      const suggested = suggestPrintedPage1FromBook(book, parsedResult.payload);
      setPrintedPage1Input(suggested && suggested >= 1 ? String(suggested) : '');
    }
  }, [book, parsedResult, mergeModeTouched, printedAnchorTouched]);

  const effectivePrintedPage1PdfPage = useMemo<number | null>(() => {
    const trimmed = printedPage1Input.trim();
    if (!trimmed) return null;
    const n = Number.parseInt(trimmed, 10);
    return Number.isFinite(n) && n >= 1 ? n : null;
  }, [printedPage1Input]);

  const previewSummary = useMemo(() => {
    if (!book || !parsedResult || !parsedResult.ok) return null;
    return computeEnrichmentPreview(book, parsedResult.payload, {
      mergeMode,
      printedPage1PdfPage: effectivePrintedPage1PdfPage,
    });
  }, [book, parsedResult, mergeMode, effectivePrintedPage1PdfPage]);

  if (!open || !book) return null;

  const handleCopyPrompt = async () => {
    const ok = await copyTextWithFallback(generatedPrompt);
    if (ok) {
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2200);
      onNotify?.({
        message: 'Copied LLM enrichment prompt + book snapshot.',
        tone: 'success',
      });
    } else {
      onNotify?.({
        message: 'Clipboard copy failed — try Download Prompt (.txt) instead.',
        tone: 'warning',
      });
    }
  };

  const handleDownloadPrompt = async () => {
    if (downloadBusy) return;
    setDownloadBusy(true);
    const fileName = `vade-llm-prompt-${slugifyFilePart(book.title)}.txt`;
    try {
      if (isNativeAndroid()) {
        const encoder = new TextEncoder();
        const session = await openNativeChunkedWriteSession();
        try {
          await session.write(encoder.encode(generatedPrompt));
          const saved = await session.commitAsDocument(fileName, 'text/plain');
          onNotify?.({
            message: `Saved ${saved.fileName || fileName}.`,
            tone: 'success',
          });
        } catch (err) {
          await session.abort();
          throw err;
        }
      } else {
        const blob = new Blob([generatedPrompt], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
        onNotify?.({
          message: `Downloaded ${fileName}.`,
          tone: 'success',
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not export prompt file.';
      onNotify?.({ message: msg, tone: 'error' });
    } finally {
      setDownloadBusy(false);
    }
  };

  const handleUploadTemplateFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      setRawJsonInput(text);
      setSourceLabel(file.name.slice(0, 64));
      setMergeModeTouched(false);
      setPrintedAnchorTouched(false);
      setActiveTab('import');
    } catch {
      onNotify?.({
        message: 'Could not read the selected file.',
        tone: 'error',
      });
    }
  };

  const handleDetectOffsetClick = async () => {
    if (!onAutoDetectPrintedPage1 || detectOffsetBusy || !parsedResult || !parsedResult.ok) return;
    setDetectOffsetBusy(true);
    try {
      const sampleTopics = parsedResult.payload.topics
        .filter((t) => !t.excluded)
        .slice(0, 6)
        .map((t) => ({ title: t.title, printedPage: t.startPage }));
      const detected = await onAutoDetectPrintedPage1(book, sampleTopics);
      if (detected && detected.pdfPage >= 1) {
        setPrintedAnchorTouched(true);
        setPrintedPage1Input(String(detected.pdfPage));
        onNotify?.({
          message: detected.sourceLabel || `Detected Printed p. 1 = PDF p. ${detected.pdfPage}`,
          tone: 'success',
        });
      } else {
        onNotify?.({
          message: 'Could not auto-detect Printed Page 1 from PDF — adjust manually.',
          tone: 'warning',
        });
      }
    } catch {
      onNotify?.({
        message: 'Could not inspect local PDF for page offset detection.',
        tone: 'warning',
      });
    } finally {
      setDetectOffsetBusy(false);
    }
  };

  const handleApplyTemplate = () => {
    if (!parsedResult || !parsedResult.ok) return;
    const { updatedBook, summary } = applyBookEnrichment(book, parsedResult.payload, {
      mergeMode,
      printedPage1PdfPage: effectivePrintedPage1PdfPage,
      sourceLabel,
    });
    onUpdateBook(updatedBook);
    const topicTotal = summary.matchedTopicCount + summary.newTopicCount;
    onNotify?.({
      message: `Enriched ${book.title}: ${topicTotal} topics, ${summary.abbreviationAddedCount} new TTS abbreviations.`,
      tone: 'success',
    });
    onClose();
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-enrichment-title"
      data-testid="book-enrichment-modal"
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
        className="w-full sm:max-w-2xl max-h-[92dvh] vade-vv-sheet-max-h sm:max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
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
            <Sparkles
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="book-enrichment-title"
                className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate"
              >
                AI Prompt &amp; Template Enrichment
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                {book.title} · <span className="font-mono-num">{book.totalPages}</span> pp. ·{' '}
                <span className="font-mono-num">{book.topics.length}</span> outline entries
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI enrichment dialog"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Tab Switcher */}
        <div className="px-4 sm:px-5 pt-3 pb-2 border-b border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white shrink-0">
          <div
            role="tablist"
            aria-label="Enrichment workflow step"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'export'}
              data-testid="enrichment-tab-export"
              onClick={() => setActiveTab('export')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'export'
                  ? 'bg-white dark:bg-[#1C232C] text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
              }`}
            >
              1. Export Prompt
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'import'}
              data-testid="enrichment-tab-import"
              onClick={() => setActiveTab('import')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'import'
                  ? 'bg-white dark:bg-[#1C232C] text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
              }`}
            >
              2. Import JSON Template
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          data-vade-scroll-container="true"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4"
        >
          {activeTab === 'export' ? (
            <>
              {/* Mode Selector */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                  Choose how you will provide this textbook to Gemini or ChatGPT
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={promptMode === 'full_pdf'}
                    data-testid="prompt-mode-full-pdf"
                    onClick={() => setPromptMode('full_pdf')}
                    className={`min-h-[56px] px-4 py-3 rounded-xl border text-left transition-colors ${
                      promptMode === 'full_pdf'
                        ? 'border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white'
                        : 'border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white hover:bg-slate-50 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold ${
                        promptMode === 'full_pdf'
                          ? 'text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                          : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      Uploading Full PDF
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        promptMode === 'full_pdf'
                          ? 'text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800'
                          : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300'
                      }`}
                    >
                      Uses PDF 1-based page numbers directly alongside Vade’s current outline snapshot.
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={promptMode === 'toc_and_online'}
                    data-testid="prompt-mode-toc-online"
                    onClick={() => setPromptMode('toc_and_online')}
                    className={`min-h-[56px] px-4 py-3 rounded-xl border text-left transition-colors ${
                      promptMode === 'toc_and_online'
                        ? 'border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white'
                        : 'border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white hover:bg-slate-50 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold ${
                        promptMode === 'toc_and_online'
                          ? 'text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                          : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      TOC + Abbreviations / Online Lookup
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        promptMode === 'toc_and_online'
                          ? 'text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800'
                          : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300'
                      }`}
                    >
                      For massive or scanned PDFs: attach TOC/abbreviation pages and let the LLM look up the edition online.
                    </p>
                  </button>
                </div>
              </div>

              {/* Included Snapshot Summary */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#1E252D] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                  What this prompt includes
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed">
                  Exact book snapshot (<span className="font-mono-num">{book.totalPages}</span> PDF pp.,{' '}
                  <span className="font-mono-num">{Math.min(book.topics.length, 180)}</span> outline entries with IDs), strict{' '}
                  <span className="font-mono-num">{ENRICHMENT_SCHEMA_ID}</span> JSON specification, full-word TTS abbreviation rules, and page-mapping instructions.
                </p>
              </div>

              {/* Prompt Preview */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="enrichment-prompt-preview"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                  >
                    Ready-to-paste prompt
                  </label>
                  <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                    {generatedPrompt.length.toLocaleString()} chars
                  </span>
                </div>
                <textarea
                  id="enrichment-prompt-preview"
                  readOnly
                  value={generatedPrompt}
                  rows={8}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="w-full rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white focus:outline-hidden"
                />
              </div>

              {/* Export Actions */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={downloadBusy}
                  data-testid="download-enrichment-prompt-btn"
                  onClick={handleDownloadPrompt}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029] disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{downloadBusy ? 'Saving…' : 'Download .txt'}</span>
                </button>

                <button
                  type="button"
                  data-testid="copy-enrichment-prompt-btn"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold"
                >
                  {copiedPrompt ? (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{copiedPrompt ? 'Copied!' : 'Copy Prompt'}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Import JSON Input */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="enrichment-json-input"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                  >
                    Paste LLM JSON response or load `.json` / `.txt` file
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.txt,application/json,text/plain"
                      onChange={handleUploadTemplateFile}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      data-testid="upload-enrichment-file-btn"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029]"
                    >
                      <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Load File</span>
                    </button>
                  </div>
                </div>

                <textarea
                  id="enrichment-json-input"
                  data-testid="enrichment-json-textarea"
                  value={rawJsonInput}
                  onChange={(e) => setRawJsonInput(e.target.value)}
                  rows={6}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={`Paste the JSON returned by Gemini or ChatGPT (starts with { "schema": "${ENRICHMENT_SCHEMA_ID}" ... }). Code fences are stripped automatically.`}
                  className="w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black p-3 font-mono text-[11px] leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
                />
              </div>

              {/* Validation Error */}
              {parsedResult && !parsedResult.ok && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 dark:border-rose-800/70 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-rose-50 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black p-3 flex items-start gap-2.5"
                >
                  <AlertTriangle
                    className="w-4 h-4 text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-xs text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white">
                    {parsedResult.error}
                  </p>
                </div>
              )}

              {/* Alignment & Preview Card */}
              {parsedResult && parsedResult.ok && previewSummary && (
                <div className="space-y-3.5">
                  {/* Guarantee Banner */}
                  <div className="rounded-xl bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/25 dark:border-[#4DA897]/30 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3 flex items-start gap-2.5">
                    <ShieldCheck
                      className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white">
                        Reading progress, highlights, bookmarks &amp; flashcards stay intact
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300">
                        Matched topics (<span className="font-mono-num">{previewSummary.matchedTopicCount}</span>), new topics (<span className="font-mono-num">{previewSummary.newTopicCount}</span>), subtopics (<span className="font-mono-num">{previewSummary.subtopicCount}</span>), and <span className="font-mono-num">{previewSummary.abbreviationAddedCount}</span> new TTS abbreviations.
                      </p>
                    </div>
                  </div>

                  {/* Page Offset Alignment */}
                  <div className="rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                          Page Alignment ({previewSummary.pageNumberType === 'printed' ? 'Printed Book Numbers' : 'PDF Page Numbers'})
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                          {previewSummary.pageNumberType === 'printed'
                            ? 'Enter which PDF page corresponds to Printed Page 1 so chapters map cleanly.'
                            : 'Optional: adjust Printed Page 1 anchor only if this PDF has shifted front-matter.'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <label
                          htmlFor="printed-page1-anchor"
                          className="text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                        >
                          Printed p.1 = PDF p.
                        </label>
                        <input
                          id="printed-page1-anchor"
                          data-testid="printed-page1-anchor-input"
                          type="number"
                          min={1}
                          max={book.totalPages}
                          value={printedPage1Input}
                          onChange={(e) => {
                            setPrintedAnchorTouched(true);
                            setPrintedPage1Input(e.target.value);
                          }}
                          placeholder="1"
                          className="w-20 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                        />
                        {onAutoDetectPrintedPage1 && (
                          <button
                            type="button"
                            disabled={detectOffsetBusy}
                            data-testid="enrichment-auto-detect-offset-btn"
                            onClick={() => void handleDetectOffsetClick()}
                            className="inline-flex items-center gap-1 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029] disabled:opacity-50 whitespace-nowrap"
                          >
                            <Wand2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{detectOffsetBusy ? 'Detecting…' : 'Auto-Detect'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {previewSummary.firstActiveTopicSample && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300">
                        Preview shift:{' '}
                        <span className="font-medium">{previewSummary.firstActiveTopicSample.title}</span>{' '}
                        <span className="font-mono-num">
                          (template p. {previewSummary.firstActiveTopicSample.rawStartPage} → PDF pp.{' '}
                          {previewSummary.firstActiveTopicSample.mappedStartPage}–{previewSummary.firstActiveTopicSample.mappedEndPage})
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Merge Mode */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={mergeMode === 'enrich'}
                      data-testid="merge-mode-enrich"
                      onClick={() => {
                        setMergeModeTouched(true);
                        setMergeMode('enrich');
                      }}
                      className={`min-h-[52px] px-4 py-3 rounded-xl border text-left transition-colors ${
                        mergeMode === 'enrich'
                          ? 'border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white'
                          : 'border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white'
                      }`}
                    >
                      <p
                        className={`text-xs font-semibold ${
                          mergeMode === 'enrich'
                            ? 'text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                            : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white'
                        }`}
                      >
                        Enrich Existing Outline
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          mergeMode === 'enrich'
                            ? 'text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800'
                            : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300'
                        }`}
                      >
                        Keeps all current Vade topics; attaches subjects, summaries, subtopics &amp; abbreviations.
                      </p>
                    </button>

                    <button
                      type="button"
                      aria-pressed={mergeMode === 'replace'}
                      data-testid="merge-mode-replace"
                      onClick={() => {
                        setMergeModeTouched(true);
                        setMergeMode('replace');
                      }}
                      className={`min-h-[52px] px-4 py-3 rounded-xl border text-left transition-colors ${
                        mergeMode === 'replace'
                          ? 'border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white'
                          : 'border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white'
                      }`}
                    >
                      <p
                        className={`text-xs font-semibold ${
                          mergeMode === 'replace'
                            ? 'text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                            : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white'
                        }`}
                      >
                        Replace Outline from Template
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          mergeMode === 'replace'
                            ? 'text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800'
                            : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300'
                        }`}
                      >
                        Ideal for scanned or range-based books; uses the LLM chapter map while preserving matching completion state.
                      </p>
                    </button>
                  </div>

                  {/* Warnings */}
                  {[...parsedResult.warnings, ...previewSummary.warnings].length > 0 && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/70 dark:bg-amber-950/25 eink:bg-white eink-dark:bg-black p-3 space-y-1">
                      {[...parsedResult.warnings, ...previewSummary.warnings].map((w, i) => (
                        <p
                          key={i}
                          className="text-[11px] text-amber-800 dark:text-amber-200 eink:text-black eink-dark:text-white"
                        >
                          • {w}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Apply Button */}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="apply-enrichment-btn"
                      onClick={handleApplyTemplate}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold"
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Apply Enrichment</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};
