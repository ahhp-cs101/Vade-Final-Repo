import React, { useRef, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import type { BookDeleteImpact } from '../lib/storageHygiene';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';

interface DeleteBookModalProps {
  impact: BookDeleteImpact | null;
  onClose: () => void;
  onConfirm: (bookId: string, options: { deleteLinkedCards: boolean }) => Promise<void> | void;
}

export const DeleteBookModal: React.FC<DeleteBookModalProps> = ({
  impact,
  onClose,
  onConfirm,
}) => {
  const [deleteLinkedCards, setDeleteLinkedCards] = useState(false);
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const open = Boolean(impact);
  useScrollLock(open);
  useDialogFocus(open, { containerRef: dialogRef });

  useBackHandler(
    () => {
      if (open && !busy) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: true }
  );

  if (!impact) return null;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm(impact.bookId, { deleteLinkedCards });
      setDeleteLinkedCards(false);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-book-modal-title"
      aria-describedby="delete-book-name"
      data-testid="delete-book-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center vade-dialog-backdrop p-0 sm:p-4 vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        data-vade-scroll-container="true"
        className="vade-dialog-surface vade-removal w-full sm:max-w-md vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="vade-dialog-header items-start py-4">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="mt-0.5 w-8 h-8 rounded-xl bg-rose-500/12 text-rose-700 dark:text-rose-400 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="delete-book-modal-title"
                className="font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white"
              >
                Remove Textbook
              </h2>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Cancel textbook removal"
            onClick={onClose}
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="vade-dialog-body p-5 space-y-4"
        >
          <p id="delete-book-name" dir="auto" className="font-semibold text-start [overflow-wrap:anywhere]">
            {impact.bookTitle}
          </p>
          <div className="rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border-subtle)] eink:border eink:border-black eink-dark:border eink-dark:border-white p-3.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white space-y-1 break-words">
            <p className="font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
              Removing this book clears its local PDF cache, search index, highlights and bookmarks.
            </p>
            <p className="font-mono-num vade-meta">
              {impact.annotationCount} highlight{impact.annotationCount === 1 ? '' : 's'} ·{' '}
              {impact.bookmarkCount} pinned bookmark{impact.bookmarkCount === 1 ? '' : 's'} ·{' '}
              {impact.linkedCardCount} linked flashcard{impact.linkedCardCount === 1 ? '' : 's'}
              {impact.exclusiveImageBlobIds.length > 0
                ? ` · ${impact.exclusiveImageBlobIds.length} snipped diagram${impact.exclusiveImageBlobIds.length === 1 ? '' : 's'}`
                : ''}
            </p>
          </div>

          {/* Explicit Flashcard & Diagram Choice */}
          {impact.linkedCardCount > 0 ? (
            <fieldset className="min-w-0 space-y-2" disabled={busy}>
              <legend className="text-sm font-semibold">Linked flashcards</legend>
              <label className="vade-radio-row">
                <input type="radio" name="linked-cards" data-testid="delete-choice-keep-cards"
                  checked={!deleteLinkedCards} onChange={() => setDeleteLinkedCards(false)} />
                <span>
                  <strong>Keep cards</strong>
                  <span className="block vade-meta">Keep review progress and saved diagrams.</span>
                </span>
              </label>
              <label className="vade-radio-row">
                <input type="radio" name="linked-cards" data-testid="delete-choice-delete-cards"
                  checked={deleteLinkedCards} onChange={() => setDeleteLinkedCards(true)} />
                <span>
                  <strong>Delete cards too</strong>
                  <span className="block vade-meta">
                    Delete {impact.linkedCardCount} linked flashcard{impact.linkedCardCount === 1 ? '' : 's'}
                    {impact.exclusiveImageBlobIds.length > 0
                      ? ` and ${impact.exclusiveImageBlobIds.length} unshared diagram${impact.exclusiveImageBlobIds.length === 1 ? '' : 's'}.`
                      : '.'}
                  </span>
                </span>
              </label>
            </fieldset>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 break-words">
              No flashcards are linked to this textbook. Your original PDF on device storage is never deleted.
            </p>
          )}

        </div>

        {/* Pinned Actions Footer */}
        <div className="vade-dialog-footer">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="vade-btn-ghost text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            data-testid="confirm-delete-book-btn"
            onClick={() => void handleConfirm()}
            className="vade-btn-danger text-xs"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {busy
                ? 'Removing…'
                : deleteLinkedCards && impact.linkedCardCount > 0
                ? 'Delete Book & Cards'
                : 'Remove Textbook'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
