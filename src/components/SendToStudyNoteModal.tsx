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
  NoteMediaKind,
  NoteTextbookCitation,
  StudyNote,
  StudyNotebook,
} from '../types/vade';
import { HIGHLIGHT_COLOR_LIST, HIGHLIGHT_SEMANTIC_META } from '../lib/clinicalNotebook';
import { formatNoteMediaMarkdown } from '../lib/noteMedia';
import { formatHighlightSnippetForNote, formatLocalDateIso } from '../lib/studyNotesVault';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';
import { UnifiedMarkdownEditor } from './noteEditor/UnifiedMarkdownEditor';

export interface SendToStudyNotePayload {
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  topicId?: string;
  topicTitle?: string;
  excerpt?: string;
  existingNoteText?: string;
  initialPersonalComment?: string;
  initialHighlightColor?: HighlightColor;
  /** Optional locally saved media asset (e.g. a WebP PDF snip) to embed into the Study Note. */
  mediaEmbed?: {
    mediaId: string;
    fileName: string;
    kind: NoteMediaKind;
    caption?: string;
    previewUrl?: string;
  };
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
    setPersonalComment(payload.initialPersonalComment?.trim() ?? '');
    setAlsoSaveHighlight(Boolean(payload.canSavePdfHighlight));
    setHighlightColor(payload.initialHighlightColor ?? 'amber');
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

      const citationSnippet = formatHighlightSnippetForNote({
        bookId: payload.bookId,
        bookTitle: payload.bookTitle,
        pageNumber: payload.pageNumber,
        topicId: payload.topicId,
        topicTitle: payload.topicTitle,
        excerpt: payload.excerpt,
        noteText: combinedNoteText || undefined,
      });

      const markdownSnippet = payload.mediaEmbed
        ? `${formatNoteMediaMarkdown({
            mediaId: payload.mediaEmbed.mediaId,
            fileName: payload.mediaEmbed.fileName,
            caption: payload.mediaEmbed.caption,
          })}\n\n${citationSnippet}`
        : citationSnippet;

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
        className="w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <NotebookPen
              className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h2
              id="send-to-note-title"
              className="font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate"
            >
              Send to Study Note
            </h2>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close Send to Study Note sheet"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          {/* Source Summary */}
          <div className="rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{payload.bookTitle}</span>
              <span className="font-mono-num shrink-0">· p. {payload.pageNumber}</span>
            </div>
            {payload.mediaEmbed && (
              <div className="flex items-center gap-2.5 pt-0.5">
                {payload.mediaEmbed.previewUrl && payload.mediaEmbed.kind === 'image' && (
                  <img
                    src={payload.mediaEmbed.previewUrl}
                    alt={payload.mediaEmbed.caption || payload.mediaEmbed.fileName}
                    className="w-16 h-12 rounded-lg object-cover border border-[var(--vade-border)] eink:border-black eink-dark:border-white eink-monochrome-media shrink-0 bg-white dark:bg-[#14191F]"
                  />
                )}
                <div className="min-w-0">
                  <p
                    dir="auto"
                    className="text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate text-start"
                  >
                    {payload.mediaEmbed.caption || payload.mediaEmbed.fileName}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                    PDF snip diagram · {payload.mediaEmbed.fileName}
                  </p>
                </div>
              </div>
            )}
            {payload.excerpt && (
              <p
                dir="auto"
                className="text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed italic text-start"
              >
                “{payload.excerpt}”
              </p>
            )}
            {payload.existingNoteText && (
              <p
                dir="auto"
                className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2 text-start"
              >
                {payload.existingNoteText}
              </p>
            )}
          </div>

          {/* Destination Mode Tabs */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
              Destination
            </span>
            <div className="vade-segmented-track grid grid-cols-3 gap-1">
              <button
                type="button"
                data-testid="send-note-dest-daily"
                onClick={() => setDestinationMode('daily')}
                aria-pressed={destinationMode === 'daily'}
                className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors ${
                  destinationMode === 'daily'
                    ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Today’s Log</span>
              </button>
              <button
                type="button"
                data-testid="send-note-dest-existing"
                onClick={() => setDestinationMode('existing')}
                aria-pressed={destinationMode === 'existing'}
                className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors ${
                  destinationMode === 'existing'
                    ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Existing</span>
              </button>
              <button
                type="button"
                data-testid="send-note-dest-new"
                onClick={() => setDestinationMode('new')}
                aria-pressed={destinationMode === 'new'}
                className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors ${
                  destinationMode === 'new'
                    ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <FilePlus2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">New Note</span>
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
                  className="w-full min-h-[36px] pl-8 pr-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
              </div>
              <div className="max-h-40 overflow-y-auto overscroll-contain divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white">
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
                            ? 'bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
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
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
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
                    className="w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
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

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="send-personal-comment"
              className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
            >
              Add personal note / clinical pearl (optional)
            </label>
            <UnifiedMarkdownEditor
              editorKey={`send-to-note:${payload.bookId}:${payload.pageNumber}:${payload.topicId || ''}`}
              density="compact"
              defaultMode="edit"
              textareaId="send-personal-comment"
              value={personalComment}
              onChange={setPersonalComment}
              rows={2}
              renderVariant="note"
              notesForWikilinks={notes}
              noteTitle="Personal Pearl"
              placeholder="Write why this matters, type / for callouts & tables, or [[ to link…"
              ariaLabel="Add personal note or clinical pearl"
              testIdPrefix="send-note-md"
              textareaTestId="send-personal-comment-input"
            />
          </div>

          {payload.canSavePdfHighlight && payload.onAlsoSavePdfHighlight && (
            <div className="space-y-2 rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white px-3 py-2">
              <label className="flex items-center gap-2.5 min-h-[36px] text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={alsoSaveHighlight}
                  onChange={(e) => setAlsoSaveHighlight(e.target.checked)}
 className="rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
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
              className="vade-btn-secondary text-xs"
            >
              Save &amp; Keep Reading
            </button>
            <button
              type="button"
              disabled={submitting || (destinationMode === 'existing' && !selectedExistingNoteId)}
              onClick={() => handleConfirm(true)}
              data-testid="confirm-send-open-btn"
              className="vade-btn-primary text-xs"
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
