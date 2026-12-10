import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  FilePlus2,
  NotebookPen,
  Search,
  X,
} from 'lucide-react';
import type {
  HighlightColor,
  NoteTextbookCitation,
  StudyNote,
  StudyNotebook,
} from '../types/vade';
import { HIGHLIGHT_COLOR_LIST, HIGHLIGHT_SEMANTIC_META } from '../lib/clinicalNotebook';
import { formatHighlightSnippetForNote, formatLocalDateIso } from '../lib/studyNotesVault';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';

export interface SendToStudyNotePayload {
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  topicId?: string;
  topicTitle?: string;
  excerpt?: string;
  existingNoteText?: string;
  /** Optional handler supplied when invoked from raw PDF text selection so user can also save a PDF highlight. */
  canSavePdfHighlight?: boolean;
  onAlsoSavePdfHighlight?: (color: HighlightColor, noteText?: string) => Promise<void> | void;
}

export interface SendToStudyNoteCommitParams {
  destination:
    | { mode: 'daily' }
    | { mode: 'existing'; noteId: string }
    | { mode: 'new'; title: string; notebookId?: string };
  markdownSnippet: string;
  citation: Omit<NoteTextbookCitation, 'id'>;
  openNoteAfter: boolean;
}

interface SendToStudyNoteModalProps {
  open: boolean;
  payload: SendToStudyNotePayload | null;
  notes: StudyNote[];
  notebooks: StudyNotebook[];
  onClose: () => void;
  onCommit: (params: SendToStudyNoteCommitParams) => Promise<string | void> | string | void;
}

export const SendToStudyNoteModal: React.FC<SendToStudyNoteModalProps> = ({
  open,
  payload,
  notes,
  notebooks,
  onClose,
  onCommit,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [destinationMode, setDestinationMode] = useState<'daily' | 'existing' | 'new'>('daily');
  const [noteQuery, setNoteQuery] = useState('');
  const [selectedExistingNoteId, setSelectedExistingNoteId] = useState<string>('');
  const [newTitle, setNewTitle] = useState('');
  const [newNotebookId, setNewNotebookId] = useState<string>('');
  const [personalComment, setPersonalComment] = useState('');
  const [alsoSaveHighlight, setAlsoSaveHighlight] = useState(false);
  const [highlightColor, setHighlightColor] = useState<HighlightColor>('amber');
  const [submitting, setSubmitting] = useState(false);

  useScrollLock(open);
  useDialogFocus(open, { containerRef: dialogRef });
  const { isKeyboardOpen, bottomInset } = useKeyboardViewport();

  useBackHandler(
    () => {
      if (open && !submitting) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: !submitting }
  );

  const sortedNotes = useMemo(
    () =>
      [...notes].sort(
        (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt - a.updatedAt
      ),
    [notes]
  );

  const filteredNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    if (!q) return sortedNotes.slice(0, 30);
    return sortedNotes
      .filter((n) => `${n.title}\n${n.tags.join(' ')}`.toLowerCase().includes(q))
      .slice(0, 30);
  }, [sortedNotes, noteQuery]);

  useEffect(() => {
    if (!open || !payload) return;
    setDestinationMode('daily');
    setNoteQuery('');
    setSelectedExistingNoteId(sortedNotes[0]?.id ?? '');
    const defaultTitle = payload.topicTitle
      ? `${payload.topicTitle} — Notes`
      : `${payload.bookTitle} (p. ${payload.pageNumber})`;
    setNewTitle(defaultTitle);
    setNewNotebookId(notebooks[0]?.id ?? '');
    setPersonalComment('');
    setAlsoSaveHighlight(Boolean(payload.canSavePdfHighlight));
    setHighlightColor('amber');
    setSubmitting(false);
  }, [open, payload]);

  if (!open || !payload) return null;

  const todayIso = formatLocalDateIso();

  const handleConfirm = async (openNoteAfter: boolean) => {
    if (submitting) return;
    if (destinationMode === 'existing' && !selectedExistingNoteId) return;
    setSubmitting(true);
    try {
      const combinedNoteText = [payload.existingNoteText?.trim(), personalComment.trim()]
        .filter(Boolean)
        .join('\n\n');

      if (alsoSaveHighlight && payload.onAlsoSavePdfHighlight) {
        await payload.onAlsoSavePdfHighlight(highlightColor, personalComment.trim() || undefined);
      }

      const markdownSnippet = formatHighlightSnippetForNote({
        bookId: payload.bookId,
        bookTitle: payload.bookTitle,
        pageNumber: payload.pageNumber,
        topicId: payload.topicId,
        topicTitle: payload.topicTitle,
        excerpt: payload.excerpt,
        noteText: combinedNoteText || undefined,
      });

      const destination: SendToStudyNoteCommitParams['destination'] =
        destinationMode === 'daily'
          ? { mode: 'daily' }
          : destinationMode === 'existing'
          ? { mode: 'existing', noteId: selectedExistingNoteId }
          : {
              mode: 'new',
              title: newTitle.trim() || `${payload.bookTitle} (p. ${payload.pageNumber})`,
              ...(newNotebookId ? { notebookId: newNotebookId } : {}),
            };

      await onCommit({
        destination,
        markdownSnippet,
        citation: {
          bookId: payload.bookId,
          bookTitle: payload.bookTitle,
          pageNumber: payload.pageNumber,
          ...(payload.topicId ? { topicId: payload.topicId } : {}),
          ...(payload.topicTitle ? { topicTitle: payload.topicTitle } : {}),
        },
        openNoteAfter,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-to-note-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      style={isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <NotebookPen
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h2
              id="send-to-note-title"
              className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate"
            >
              Send to Study Note
            </h2>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close Send to Study Note sheet"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          {/* Source Summary */}
          <div className="rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white">
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{payload.bookTitle}</span>
              <span className="font-mono-num shrink-0">· p. {payload.pageNumber}</span>
            </div>
            {payload.excerpt && (
              <p className="text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed italic">
                “{payload.excerpt}”
              </p>
            )}
            {payload.existingNoteText && (
              <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2">
                {payload.existingNoteText}
              </p>
            )}
          </div>

          {/* Destination Mode Tabs */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
              Destination
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                data-testid="send-note-dest-daily"
                onClick={() => setDestinationMode('daily')}
                aria-pressed={destinationMode === 'daily'}
                className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  destinationMode === 'daily'
                    ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Today’s Log</span>
              </button>
              <button
                type="button"
                data-testid="send-note-dest-existing"
                onClick={() => setDestinationMode('existing')}
                aria-pressed={destinationMode === 'existing'}
                className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  destinationMode === 'existing'
                    ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white'
                }`}
              >
                <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Existing</span>
              </button>
              <button
                type="button"
                data-testid="send-note-dest-new"
                onClick={() => setDestinationMode('new')}
                aria-pressed={destinationMode === 'new'}
                className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  destinationMode === 'new'
                    ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white'
                }`}
              >
                <FilePlus2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>New Note</span>
              </button>
            </div>
          </div>

          {destinationMode === 'daily' && (
            <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200">
              Appends this clickable citation directly to{' '}
              <span className="font-mono-num font-semibold">{todayIso}</span> in your Daily Study
              Logs notebook.
            </p>
          )}

          {destinationMode === 'existing' && (
            <div className="space-y-2">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={noteQuery}
                  onChange={(e) => setNoteQuery(e.target.value)}
                  placeholder="Search existing study notes…"
                  className="w-full min-h-[40px] pl-8 pr-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
              </div>
              <div className="max-h-40 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white">
                {filteredNotes.length === 0 ? (
                  <p className="p-3 text-xs text-slate-500 dark:text-slate-400 text-center">
                    No matching study notes found.
                  </p>
                ) : (
                  filteredNotes.map((n) => {
                    const active = selectedExistingNoteId === n.id;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedExistingNoteId(n.id)}
                        className={`w-full min-h-[42px] px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                            : 'text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192028]'
                        }`}
                      >
                        <span className="truncate">{n.title || 'Untitled Note'}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {destinationMode === 'new' && (
            <div className="space-y-2.5">
              <div className="space-y-1">
                <label
                  htmlFor="send-new-note-title"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                >
                  New Note Title
                </label>
                <input
                  id="send-new-note-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
              </div>
              {notebooks.length > 0 && (
                <div className="space-y-1">
                  <label
                    htmlFor="send-new-note-notebook"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                  >
                    Notebook (optional)
                  </label>
                  <select
                    id="send-new-note-notebook"
                    value={newNotebookId}
                    onChange={(e) => setNewNotebookId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                  >
                    <option value="">Unfiled Study Notes</option>
                    {notebooks.map((nb) => (
                      <option key={nb.id} value={nb.id}>
                        {nb.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="space-y-1">
            <label
              htmlFor="send-personal-comment"
              className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
            >
              Add personal note / clinical pearl (optional)
            </label>
            <textarea
              id="send-personal-comment"
              rows={2}
              value={personalComment}
              onChange={(e) => setPersonalComment(e.target.value)}
              placeholder="Write why this matters or add [[wikilinks]] and #tags…"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white resize-y"
            />
          </div>

          {payload.canSavePdfHighlight && payload.onAlsoSavePdfHighlight && (
            <div className="space-y-2 rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white px-3 py-2">
              <label className="flex items-center gap-2.5 min-h-[36px] text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={alsoSaveHighlight}
                  onChange={(e) => setAlsoSaveHighlight(e.target.checked)}
                  className="rounded border-slate-300 text-[#1E4D45] focus:ring-[#1E4D45]"
                />
                <span>Also save highlight directly on this PDF page</span>
              </label>
              {alsoSaveHighlight && (
                <div className="flex items-center gap-2 pl-6">
                  {HIGHLIGHT_COLOR_LIST.map((color) => {
                    const meta = HIGHLIGHT_SEMANTIC_META[color];
                    const active = highlightColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setHighlightColor(color)}
                        title={meta.label}
                        aria-label={`Highlight color ${meta.label}`}
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform ${
                          active ? 'scale-110 border-[#14191F] dark:border-white' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: meta.swatchHex }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={submitting || (destinationMode === 'existing' && !selectedExistingNoteId)}
              onClick={() => handleConfirm(false)}
              data-testid="confirm-send-stay-btn"
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192028] disabled:opacity-45"
            >
              Save &amp; Keep Reading
            </button>
            <button
              type="button"
              disabled={submitting || (destinationMode === 'existing' && !selectedExistingNoteId)}
              onClick={() => handleConfirm(true)}
              data-testid="confirm-send-open-btn"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45"
            >
              <NotebookPen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Save &amp; Open Note</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
