import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Highlighter, Plus, Search, X } from 'lucide-react';
import type {
  HighlightColor,
  NoteTextbookCitation,
  PdfAnnotation,
  TextbookMeta,
} from '../types/vade';
import { HIGHLIGHT_COLOR_LIST, HIGHLIGHT_SEMANTIC_META } from '../lib/clinicalNotebook';
import { formatHighlightSnippetForNote } from '../lib/studyNotesVault';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';

interface HighlightPickerModalProps {
  open: boolean;
  annotations: PdfAnnotation[];
  books: TextbookMeta[];
  onClose: () => void;
  onInsertHighlight: (params: {
    markdown: string;
    citation: Omit<NoteTextbookCitation, 'id'>;
  }) => void;
}

export const HighlightPickerModal: React.FC<HighlightPickerModalProps> = ({
  open,
  annotations,
  books,
  onClose,
  onInsertHighlight,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [selectedColor, setSelectedColor] = useState<HighlightColor | 'all'>('all');

  useScrollLock(open);
  useDialogFocus(open, { containerRef: dialogRef });
  const { isKeyboardOpen, bottomInset } = useKeyboardViewport();

  useBackHandler(
    () => {
      if (open) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: true }
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedBookId('all');
      setSelectedColor('all');
    }
  }, [open]);

  const booksById = useMemo(() => new Map(books.map((b) => [b.id, b])), [books]);

  const textualAnnotations = useMemo(() => {
    return annotations
      .filter((ann) => Boolean(ann.selectedText?.trim() || ann.noteText?.trim()))
      .slice()
      .sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));
  }, [annotations]);

  const filteredAnnotations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return textualAnnotations.filter((ann) => {
      if (selectedBookId !== 'all' && ann.bookId !== selectedBookId) return false;
      if (selectedColor !== 'all' && ann.color !== selectedColor) return false;
      if (q) {
        const bookTitle = booksById.get(ann.bookId)?.title ?? '';
        const hay = `${bookTitle}\n${ann.selectedText ?? ''}\n${ann.noteText ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [textualAnnotations, selectedBookId, selectedColor, query, booksById]);

  if (!open) return null;

  const handleSelectAnnotation = (ann: PdfAnnotation) => {
    const book = booksById.get(ann.bookId);
    const bookTitle = book?.title ?? 'Textbook';
    const matchingTopic = book?.topics.find(
      (t) =>
        !t.excluded &&
        !t.isContainerNode &&
        ann.pageNumber >= t.startPage &&
        ann.pageNumber <= t.endPage
    );

    const markdown = formatHighlightSnippetForNote({
      bookId: ann.bookId,
      bookTitle,
      pageNumber: ann.pageNumber,
      topicId: matchingTopic?.id,
      topicTitle: matchingTopic?.title,
      excerpt: ann.selectedText,
      noteText: ann.noteText,
    });

    onInsertHighlight({
      markdown,
      citation: {
        bookId: ann.bookId,
        bookTitle,
        pageNumber: ann.pageNumber,
        ...(matchingTopic ? { topicId: matchingTopic.id, topicTitle: matchingTopic.title } : {}),
      },
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="highlight-picker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Highlighter
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h2
              id="highlight-picker-title"
              className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate"
            >
              Insert Book Highlight
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close highlight picker"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3 border-b border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search highlight quotes or notes…"
                className="w-full min-h-[40px] pl-8 pr-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
              />
            </div>

            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              aria-label="Filter highlights by textbook"
              className="w-full min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
            >
              <option value="all">All Textbooks ({textualAnnotations.length})</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedColor('all')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                selectedColor === 'all'
                  ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                  : 'border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white'
              }`}
            >
              All Colors
            </button>
            {HIGHLIGHT_COLOR_LIST.map((color) => {
              const meta = HIGHLIGHT_SEMANTIC_META[color];
              const active = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                      : 'border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.swatchHex }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-2.5">
          {filteredAnnotations.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                No matching textbook highlights
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Highlight passages or add notes in the PDF Reader to pull them straight into your Study Notes.
              </p>
            </div>
          ) : (
            filteredAnnotations.slice(0, 80).map((ann) => {
              const book = booksById.get(ann.bookId);
              const meta = HIGHLIGHT_SEMANTIC_META[ann.color];
              return (
                <div
                  key={ann.id}
                  data-testid={`picker-highlight-${ann.id}`}
                  className="rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.swatchHex }}
                      />
                      <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white truncate">
                        {book?.title ?? 'Textbook'}
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        p. {ann.pageNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectAnnotation(ann)}
                      data-testid={`insert-highlight-btn-${ann.id}`}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-[11px] font-semibold shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Insert</span>
                    </button>
                  </div>

                  {ann.selectedText && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed">
                      “{ann.selectedText}”
                    </p>
                  )}
                  {ann.noteText && (
                    <p className="text-xs text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white line-clamp-2">
                      Note: {ann.noteText}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
