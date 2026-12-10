import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Link2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  NoteTextbookCitation,
  StudyNote,
  TextbookMeta,
} from '../types/vade';
import type { BacklinkEntry } from '../lib/studyNotesVault';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';

interface TextbookCitationPickerModalProps {
  open: boolean;
  books: TextbookMeta[];
  onClose: () => void;
  onAddCitation: (citation: NoteTextbookCitation, alsoInsertIntoBody: boolean) => void;
}

export const TextbookCitationPickerModal: React.FC<TextbookCitationPickerModalProps> = ({
  open,
  books,
  onClose,
  onAddCitation,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [selectedBookId, setSelectedBookId] = useState<string>(() => books[0]?.id ?? '');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [pageNumberInput, setPageNumberInput] = useState<string>('1');
  const [insertQuoteBlock, setInsertQuoteBlock] = useState<boolean>(true);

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
    if (!open) return;
    const initialBook = books.find((b) => b.id === selectedBookId) ?? books[0];
    if (initialBook) {
      setSelectedBookId(initialBook.id);
      const fallbackPage = initialBook.lastViewedPage ?? initialBook.coreStartPage ?? 1;
      setPageNumberInput(String(Math.max(1, fallbackPage)));
      setSelectedTopicId('');
    }
  }, [open, books]);

  const activeBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? null,
    [books, selectedBookId]
  );

  const activeTopics = useMemo(() => {
    if (!activeBook) return [];
    return activeBook.topics.filter((t) => !t.excluded && !t.isContainerNode);
  }, [activeBook]);

  if (!open) return null;

  const handleBookChange = (nextBookId: string) => {
    setSelectedBookId(nextBookId);
    setSelectedTopicId('');
    const nextBook = books.find((b) => b.id === nextBookId);
    if (nextBook) {
      setPageNumberInput(String(Math.max(1, nextBook.lastViewedPage ?? nextBook.coreStartPage ?? 1)));
    }
  };

  const handleTopicChange = (nextTopicId: string) => {
    setSelectedTopicId(nextTopicId);
    const topic = activeTopics.find((t) => t.id === nextTopicId);
    if (topic) {
      setPageNumberInput(String(Math.max(1, topic.startPage)));
    }
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook) return;
    const rawPage = Number.parseInt(pageNumberInput, 10);
    const maxPage = Math.max(1, activeBook.totalPages || 9999);
    const clampedPage = Number.isFinite(rawPage)
      ? Math.max(1, Math.min(maxPage, rawPage))
      : 1;
    const topic = activeTopics.find((t) => t.id === selectedTopicId);
    onAddCitation(
      {
        id: `cite_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        bookId: activeBook.id,
        bookTitle: activeBook.title,
        pageNumber: clampedPage,
        ...(topic ? { topicId: topic.id, topicTitle: topic.title } : {}),
      },
      insertQuoteBlock
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cite-book-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-md vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h2
              id="cite-book-modal-title"
              className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate"
            >
              Cite Textbook Page
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close textbook citation picker"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          {books.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed">
              Import a textbook PDF in the Library tab first to link page citations directly from your study notes.
            </p>
          ) : (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="cite-book-select"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                >
                  Textbook
                </label>
                <select
                  id="cite-book-select"
                  value={selectedBookId}
                  onChange={(e) => handleBookChange(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                >
                  {books.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title}
                    </option>
                  ))}
                </select>
              </div>

              {activeTopics.length > 0 && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="cite-topic-select"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                  >
                    Chapter / Topic (optional)
                  </label>
                  <select
                    id="cite-topic-select"
                    value={selectedTopicId}
                    onChange={(e) => handleTopicChange(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                  >
                    <option value="">Custom page number</option>
                    {activeTopics.slice(0, 200).map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.title} (pp. {topic.startPage}–{topic.endPage})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="cite-page-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                >
                  Page number{' '}
                  {activeBook ? (
                    <span className="font-mono-num text-slate-500 dark:text-slate-400">
                      (1–{activeBook.totalPages})
                    </span>
                  ) : null}
                </label>
                <input
                  id="cite-page-input"
                  type="number"
                  min={1}
                  max={activeBook?.totalPages || 9999}
                  value={pageNumberInput}
                  onChange={(e) => setPageNumberInput(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl font-mono-num bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2.5 min-h-[44px] text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={insertQuoteBlock}
                  onChange={(e) => setInsertQuoteBlock(e.target.checked)}
                  className="rounded border-slate-300 text-[#1E4D45] focus:ring-[#1E4D45]"
                />
                <span>Also insert source reference line into note text</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="confirm-cite-book-btn"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold"
                >
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Attach Citation</span>
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

interface StudyNoteConnectionsPanelProps {
  note: StudyNote;
  outgoingLinks: Array<{ target: string; label?: string; resolvedNote: StudyNote | null }>;
  backlinks: BacklinkEntry[];
  booksById: Map<string, TextbookMeta>;
  onOpenBookCitation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onRemoveCitation: (citationId: string) => void;
  onOpenCitePicker: () => void;
  onSelectOrCreateNoteByTitle: (title: string) => void;
  onOpenNoteById: (noteId: string) => void;
}

export const StudyNoteConnectionsPanel: React.FC<StudyNoteConnectionsPanelProps> = ({
  note,
  outgoingLinks,
  backlinks,
  booksById,
  onOpenBookCitation,
  onRemoveCitation,
  onOpenCitePicker,
  onSelectOrCreateNoteByTitle,
  onOpenNoteById,
}) => {
  const [backlinksExpanded, setBacklinksExpanded] = useState(true);

  return (
    <div className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white">
      {/* Textbook Page Citations */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
            Textbook Citations{' '}
            <span className="font-mono-num text-slate-400 dark:text-slate-500">
              ({note.bookCitations.length})
            </span>
          </h3>
          <button
            type="button"
            onClick={onOpenCitePicker}
            data-testid="study-note-add-citation-btn"
            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Cite Page</span>
          </button>
        </div>

        {note.bookCitations.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
            No textbook pages cited yet. Link pages for one-tap jump into the PDF Reader.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 border border-slate-200/85 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white rounded-xl overflow-hidden bg-slate-50/50 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black">
            {note.bookCitations.map((cite) => {
              const bookExists = booksById.has(cite.bookId);
              return (
                <div
                  key={cite.id}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 min-w-0"
                >
                  <button
                    type="button"
                    disabled={!bookExists}
                    onClick={() =>
                      onOpenBookCitation(cite.bookId, cite.pageNumber, cite.topicId)
                    }
                    className="flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:text-[#1E4D45] dark:hover:text-[#7CD0BF] disabled:opacity-55"
                  >
                    <BookOpen
                      className="w-3.5 h-3.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{cite.bookTitle}</span>
                    <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      p. {cite.pageNumber}
                    </span>
                    {cite.topicTitle && (
                      <span className="hidden sm:inline truncate text-[11px] text-slate-500 dark:text-slate-400">
                        · {cite.topicTitle}
                      </span>
                    )}
                    {bookExists && (
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove citation ${cite.bookTitle} page ${cite.pageNumber}`}
                    onClick={() => onRemoveCitation(cite.id)}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Outgoing Links + Incoming Backlinks */}
      <section className="space-y-2">
        <button
          type="button"
          onClick={() => setBacklinksExpanded((v) => !v)}
          aria-expanded={backlinksExpanded}
          className="w-full min-h-[40px] flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
        >
          <span className="inline-flex items-center gap-1.5">
            {backlinksExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Backlinks{' '}
              <span className="font-mono-num text-slate-400 dark:text-slate-500">
                ({backlinks.length})
              </span>
              {outgoingLinks.length > 0 && (
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  {' '}
                  · {outgoingLinks.length} outgoing
                </span>
              )}
            </span>
          </span>
        </button>

        {backlinksExpanded && (
          <div className="space-y-3">
            {backlinks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                No other notes link to <span className="font-medium">{note.title || 'this note'}</span> yet. Mention{' '}
                <code className="font-mono-num">[[{note.title || 'Note Title'}]]</code> in any note to connect them.
              </p>
            ) : (
              <div className="space-y-2">
                {backlinks.map((entry) => (
                  <button
                    key={entry.sourceNote.id}
                    type="button"
                    onClick={() => onOpenNoteById(entry.sourceNote.id)}
                    data-testid={`backlink-item-${entry.sourceNote.id}`}
                    className="w-full text-left rounded-xl border border-slate-200/85 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 hover:border-[#1E4D45]/45 dark:hover:border-[#4DA897]/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white truncate">
                        {entry.sourceNote.title}
                      </span>
                      <span className="text-[11px] font-mono-num text-slate-400 dark:text-slate-500 shrink-0">
                        {new Date(entry.sourceNote.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    {entry.snippets.length > 0 && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 line-clamp-2 break-words">
                        {entry.snippets[0]}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}

            {outgoingLinks.length > 0 && (
              <div className="pt-1">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 mb-1.5">
                  Linked from this note:
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {outgoingLinks.map((link) => (
                    <button
                      key={link.target}
                      type="button"
                      onClick={() => onSelectOrCreateNoteByTitle(link.target)}
                      className={`inline-flex items-center gap-1 min-h-[32px] underline underline-offset-2 ${
                        link.resolvedNote
                          ? 'text-[#1E4D45] dark:text-[#7CD0BF] decoration-[#1E4D45]/45 eink:text-black eink-dark:text-white'
                          : 'text-slate-500 dark:text-slate-400 decoration-dashed decoration-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300'
                      }`}
                    >
                      <span>{link.label ?? link.target}</span>
                      {!link.resolvedNote && (
                        <span className="text-[10px] no-underline">(new)</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
