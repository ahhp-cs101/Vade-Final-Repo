import { modalFocusRef } from '../lib/focusManagement';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, X } from 'lucide-react';
import type { PdfAnnotation, TextbookMeta } from '../types/vade';
import { getIndexedPageEntry } from '../lib/vadeStorage';
import { findTopicForPage } from '../lib/topicEngine';
import { HIGHLIGHT_SEMANTIC_META } from '../lib/clinicalNotebook';
import { useBackHandler } from '../lib/backNavigation';
import { SourcePreview } from './SourcePreview';

export interface CitationPeekTarget {
  bookId: string;
  pageNumber: number;
  topicId?: string;
}

interface CitationPeekPopoverProps {
  target: CitationPeekTarget | null;
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  onOpenInReader: (bookId: string, pageNumber: number, topicId?: string) => void;
  onClose: () => void;
}

export const CitationPeekPopover: React.FC<CitationPeekPopoverProps> = ({
  target,
  books,
  annotations,
  onOpenInReader,
  onClose,
}) => {
  const [pageSnippet, setPageSnippet] = useState<string | null>(null);
  const [loadingSnippet, setLoadingSnippet] = useState(false);
  const [region,setRegion]=useState<string>();

  useBackHandler(
    () => {
      if (target) {
        onClose();
        return true;
      }
      return false;
    },
    Boolean(target),
    { dismissOnEscape: true }
  );

  const book = useMemo(
    () => (target ? books.find((b) => b.id === target.bookId) ?? null : null),
    [books, target]
  );

  const topic = useMemo(
    () => (book && target ? findTopicForPage(book.topics, target.pageNumber) : null),
    [book, target]
  );

  const pageAnnotations = useMemo(() => {
    if (!target) return [];
    return annotations
      .filter(
        (ann) =>
          ann.bookId === target.bookId &&
          ann.pageNumber === target.pageNumber &&
          ann.kind !== 'ink' &&
          Boolean((ann.selectedText ?? '').trim() || (ann.noteText ?? '').trim())
      )
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [annotations, target]);

  useEffect(() => {
    if (!target) {
      setPageSnippet(null);
      setLoadingSnippet(false);
      return;
    }
    let cancelled = false;
    setLoadingSnippet(true);
    setPageSnippet(null);

    void getIndexedPageEntry(target.bookId, target.pageNumber)
      .then((entry) => {
        if (cancelled) return;
        const text = (entry?.text ?? '').replace(/\s+/g, ' ').trim();
        setPageSnippet(text ? text.slice(0, 680) + (text.length > 680 ? '…' : '') : '');
      })
      .catch(() => {
        if (!cancelled) setPageSnippet('');
      })
      .finally(() => {
        if (!cancelled) setLoadingSnippet(false);
      });

    return () => {
      cancelled = true;
    };
  }, [target]);

  if (!target) return null;

  return (
    <div
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label="Citation Peek"
      data-testid="citation-peek-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-xs vade-backdrop-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[82dvh] rounded-t-2xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-2xl flex flex-col overflow-hidden vade-sheet-up"
      >
        <div className="px-4 py-3.5 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-mono-num font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Citation Peek · p. {target.pageNumber}</span>
            </div>
            <h3 className="mt-0.5 font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
              {book?.title ?? 'Textbook Reference'}
            </h3>
            {topic && (
              <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                {topic.title}
              </p>
            )}
          </div>
          <button
            type="button"
            data-testid="citation-peek-close-btn"
            onClick={onClose}
            aria-label="Close citation peek"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5 space-y-4">
          {pageAnnotations.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Highlights &amp; Notes on p. {target.pageNumber} ({pageAnnotations.length})
              </p>
              <div className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white overflow-hidden">
                {pageAnnotations.map((ann) => {
                  const meta = HIGHLIGHT_SEMANTIC_META[ann.color] ?? HIGHLIGHT_SEMANTIC_META.amber;
                  return (
                    <div key={ann.id} className="p-3 space-y-1 bg-[var(--vade-surface-subtle)]/50 eink:bg-white eink-dark:bg-black">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-200">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: meta.swatchHex }}
                          aria-hidden="true"
                        />
                        <span>{meta.shortLabel}</span>
                      </div>
                      {ann.selectedText && (
                        <p
                          dir="auto"
                          className="text-xs sm:text-sm text-[var(--vade-ink)] eink:text-black eink-dark:text-white leading-relaxed text-start"
                        >
                          “{ann.selectedText.trim()}”
                        </p>
                      )}
                      {book && ann.rects.length>0 && <button className="vade-choice text-xs" onClick={()=>setRegion(region===ann.id ? undefined : ann.id)}>Preview PDF region</button>}
                      {book && region===ann.id && <SourcePreview book={book} page={target.pageNumber} rects={ann.rects}/>}
                      {ann.noteText && (
                        <p
                          dir="auto"
                          className="text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white font-medium text-start"
                        >
                          Note: {ann.noteText.trim()}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              Indexed Page Passage
            </p>
            {loadingSnippet ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Loading offline indexed text…
              </p>
            ) : pageSnippet ? (
              <p
                dir="auto"
                data-testid="citation-peek-snippet"
                className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white rounded-xl border border-[var(--vade-border-subtle)] eink:border-black/40 eink-dark:border-white/40 p-3 bg-[var(--vade-surface-subtle)]/40 eink:bg-white eink-dark:bg-black text-start"
              >
                {pageSnippet}
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                {book
                  ? 'Full page text is not yet in the offline index. Open the page in the reader to inspect or index it.'
                  : 'Textbook is not currently in your local library.'}
              </p>
            )}
          </div>
        </div>

        <div className="px-4 py-3 pb-safe border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 bg-[var(--vade-surface-subtle)]/40 eink:bg-white eink-dark:bg-black">
          <button type="button" onClick={onClose} className="vade-btn-ghost text-xs">
            Close
          </button>
          {book && (
            <button
              type="button"
              data-testid="citation-peek-open-reader-btn"
              onClick={() => {
                onOpenInReader(target.bookId, target.pageNumber, target.topicId ?? topic?.id);
                onClose();
              }}
              className="vade-btn-primary text-xs"
            >
              <span>Open p. {target.pageNumber} in Reader</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
