import React, { useEffect, useMemo, useRef, useState } from 'react';
import { VadeSelect } from './VadeSelect';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Link2,
  Network,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  NoteTextbookCitation,
  PdfAnnotation,
  StudyCard,
  StudyNote,
  TextbookMeta,
} from '../types/vade';
import type { BacklinkEntry } from '../lib/studyNotesVault';
import { citationSourceChanged, hasCitedPage, materialOnCitedPages } from '../lib/clinicalSourceLinks';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';
import { copyTextWithFallback } from '../lib/clipboard';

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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center vade-dialog-backdrop p-0 sm:p-4 vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        className="vade-dialog-surface w-full sm:max-w-md vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="vade-sheet-handle" />
        </div>
        <div className="vade-dialog-header py-4">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen
              className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h2
              id="cite-book-modal-title"
              className="font-display text-base font-medium text-[var(--vade-ink)] truncate"
            >
              Cite Textbook Page
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close textbook citation picker"
            className="vade-icon-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form data-vade-scroll-container="true" onSubmit={handleConfirm} className="vade-dialog-body p-5 space-y-4">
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
                <VadeSelect
                  id="cite-book-select"
                  aria-label="Textbook"
                  value={selectedBookId}
                  className="!min-h-[40px] !py-1.5 text-xs sm:text-sm"
                  options={books.map((book) => ({ value: book.id, label: book.title }))}
                  onChange={handleBookChange}
                />
              </div>

              {activeTopics.length > 0 && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="cite-topic-select"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                  >
                    Chapter / Topic (optional)
                  </label>
                  <VadeSelect
                    id="cite-topic-select"
                    aria-label="Chapter / Topic (optional)"
                    value={selectedTopicId}
                    className="!min-h-[40px] !py-1.5 text-xs sm:text-sm"
                    options={[
                      { value: '', label: 'Custom page number' },
                      ...activeTopics.slice(0, 200).map((topic) => ({
                        value: topic.id,
                        label: `${topic.title} (pp. ${topic.startPage}–${topic.endPage})`,
                      })),
                    ]}
                    onChange={handleTopicChange}
                  />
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
                  className="w-full min-h-[38px] px-3 rounded-lg font-mono-num bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2.5 min-h-[44px] text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={insertQuoteBlock}
                  onChange={(e) => setInsertQuoteBlock(e.target.checked)}
 className="rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
                />
                <span>Also insert source reference line into note text</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="vade-btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="confirm-cite-book-btn"
                  className="vade-btn-primary"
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
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  outgoingLinks: Array<{ target: string; label?: string; resolvedNote: StudyNote | null }>;
  backlinks: BacklinkEntry[];
  booksById: Map<string, TextbookMeta>;
  onOpenBookCitation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onRemoveCitation: (citationId: string) => void;
  onOpenCitePicker: () => void;
  onSelectOrCreateNoteByTitle: (title: string) => void;
  onOpenNoteById: (noteId: string) => void;
  onExploreMap?: () => void;
}

export const StudyNoteConnectionsPanel: React.FC<StudyNoteConnectionsPanelProps> = ({
  note,
  annotations,
  cards,
  outgoingLinks,
  backlinks,
  booksById,
  onOpenBookCitation,
  onRemoveCitation,
  onOpenCitePicker,
  onSelectOrCreateNoteByTitle,
  onOpenNoteById,
  onExploreMap,
}) => {
  const [backlinksExpanded, setBacklinksExpanded] = useState(true);
  const [copiedCiteId, setCopiedCiteId] = useState<string | null>(null);
  const copiedCiteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedCiteTimerRef.current !== null) window.clearTimeout(copiedCiteTimerRef.current);
    };
  }, []);

  const handleCopyCitation = async (cite: NoteTextbookCitation, resolvedTitle: string) => {
    const topicPart = cite.topicTitle ? ` (${cite.topicTitle})` : '';
    const text = `> "${resolvedTitle}"${topicPart}, p. ${cite.pageNumber}`;
    const ok = await copyTextWithFallback(text);
    if (!ok) return;
    setCopiedCiteId(cite.id);
    if (copiedCiteTimerRef.current !== null) window.clearTimeout(copiedCiteTimerRef.current);
    copiedCiteTimerRef.current = window.setTimeout(() => setCopiedCiteId(null), 1800);
  };

  const uncreatedOutgoingCount = useMemo(
    () => outgoingLinks.filter((l) => !l.resolvedNote).length,
    [outgoingLinks]
  );

  const sources = useMemo(
    () => materialOnCitedPages(note.bookCitations, booksById, annotations, cards),
    [note.bookCitations, booksById, annotations, cards]
  );

  return (
    <div className="space-y-4 pt-4 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white">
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
            className="vade-btn-secondary min-h-[34px] px-3.5 text-xs text-[var(--vade-accent-text)]"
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
          <div className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white rounded-xl overflow-hidden bg-slate-50/50 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black">
            {note.bookCitations.map((cite) => {
              const current=booksById.get(cite.bookId);
              const available = hasCitedPage(current, cite.pageNumber);
              const source=cite.source;
              const changed = citationSourceChanged(source, current);
              return (
                <div
                  key={cite.id}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 min-w-0"
                >
                  <button
                    type="button"
                    disabled={!available}
                    onClick={() =>
                      onOpenBookCitation(cite.bookId, cite.pageNumber, cite.topicId)
                    }
                    className="flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:text-[var(--vade-accent-text)] disabled:opacity-55"
                  >
                    <BookOpen
                      className="w-3.5 h-3.5 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 font-medium"><bdi>{current?.title ?? cite.bookTitle}</bdi>
                      {!available && <strong className="block">{current ? 'Page unavailable' : 'Book unavailable'}</strong>}
                      {source && <small className="block break-words">
                        {[source.ocr && 'OCR',source.fileName,source.edition,new Date(source.capturedAt).toLocaleDateString()].filter(Boolean).join(' · ')}
                        {changed && <strong className="block">File or edition changed. Recheck this citation.</strong>}
                      </small>}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      p. {cite.pageNumber}
                    </span>
                    {cite.topicTitle && (
                      <span className="hidden sm:inline truncate text-[11px] text-slate-500 dark:text-slate-400">
                        · {cite.topicTitle}
                      </span>
                    )}
                    {available && (
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={`Copy citation ${current?.title ?? cite.bookTitle} page ${cite.pageNumber}`}
                    data-testid={`copy-citation-btn-${cite.id}`}
                    onClick={() => void handleCopyCitation(cite, current?.title ?? cite.bookTitle)}
                    className="vade-icon-btn !w-9 !h-9 text-slate-500 hover:text-[var(--vade-accent-text)] shrink-0"
                  >
                    {copiedCiteId === cite.id ? (
                      <Check className="w-3.5 h-3.5 text-[var(--vade-accent-text)]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove citation ${cite.bookTitle} page ${cite.pageNumber}`}
                    onClick={() => onRemoveCitation(cite.id)}
                    className="vade-icon-btn !w-9 !h-9 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {sources.length > 0 && (
        <section key={note.id} className="space-y-2 text-xs text-[var(--vade-ink)]">
          <h3 className="font-semibold">Highlights and cards on cited pages</h3>
          {sources.map(({ citation, sourceChanged, highlights, cards: pageCards }) => {
            const { bookId, pageNumber, topicId } = citation;
            const book = booksById.get(bookId)!;
            return (
              <details key={`${bookId}:${pageNumber}`} data-testid={`cited-page-${bookId}-${pageNumber}`}
                className="rounded-xl border border-[var(--vade-border)] px-3">
                <summary className="cursor-pointer py-3 break-words">
                  <bdi className="font-medium">{book.title}</bdi> · p. {pageNumber}
                  <span className="block mt-1 break-all">{book.fileName}</span>
                  <span className="block mt-1">
                    {highlights.length} {highlights.length === 1 ? 'annotation' : 'annotations'} · {pageCards.length} {pageCards.length === 1 ? 'card' : 'cards'}
                  </span>
                  {sourceChanged && <strong className="block">File or edition changed. Recheck this citation.</strong>}
                </summary>
                <div className="space-y-3 pb-3 break-words">
                  {highlights.map(ann => (
                    <div key={ann.id} className="border-s-2 border-[var(--vade-accent)] ps-2">
                      {ann.selectedText && <blockquote dir="auto">{ann.selectedText}</blockquote>}
                      {ann.noteText && <p dir="auto" className="mt-1 italic">{ann.noteText}</p>}
                    </div>
                  ))}
                  {pageCards.map(card => (
                    <details key={card.id}>
                      <summary className="cursor-pointer py-2 font-medium">
                        Card · <bdi>{card.front || 'Image card'}</bdi>
                      </summary>
                      <p dir="auto" className="whitespace-pre-wrap">{card.back || 'Open Review for the full card.'}</p>
                    </details>
                  ))}
                  <button type="button" className="vade-btn-secondary text-xs"
                    onClick={() => onOpenBookCitation(bookId, pageNumber, topicId)}>
                    Preview source · p. {pageNumber}
                  </button>
                </div>
              </details>
            );
          })}
        </section>
      )}

      {/* Outgoing Links + Incoming Backlinks */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setBacklinksExpanded((v) => !v)}
            aria-expanded={backlinksExpanded}
            className="flex-1 min-w-0 min-h-[40px] flex items-center gap-1.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
          >
            {backlinksExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Backlinks{' '}
              <span className="font-mono-num text-slate-400 dark:text-slate-500">
                ({backlinks.length})
              </span>
              {outgoingLinks.length > 0 && (
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  {' '}
                  · {outgoingLinks.length} outgoing
                  {uncreatedOutgoingCount > 0 ? ` · ${uncreatedOutgoingCount} uncreated` : ''}
                </span>
              )}
            </span>
          </button>
          {onExploreMap && (
            <button
              type="button"
              data-testid="note-explore-map-btn"
              onClick={onExploreMap}
              className="vade-btn-secondary min-h-[36px] px-3 text-xs shrink-0 whitespace-nowrap"
            >
              <Network className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Explore Map</span>
            </button>
          )}
        </div>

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
                    className="w-full text-left rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 hover:border-[var(--vade-accent-border)] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="auto"
                        className="text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white truncate text-start"
                      >
                        {entry.sourceNote.title}
                      </span>
                      <span className="text-[11px] font-mono-num text-slate-400 dark:text-slate-500 shrink-0">
                        {new Date(entry.sourceNote.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    {entry.snippets.length > 0 && (
                      <p
                        dir="auto"
                        className="mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 line-clamp-2 break-words text-start"
                      >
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
 ? 'text-[var(--vade-accent-text)] decoration-[var(--vade-accent-border)] eink:text-black eink-dark:text-white'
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
