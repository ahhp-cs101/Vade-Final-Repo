import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { SyncConflictItem } from '../lib/syncProvider';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';

interface SyncConflictPickerModalProps {
  open: boolean;
  conflicts: SyncConflictItem[];
  onApply: (choices: Record<string, 'local' | 'remote'>) => void;
  onClose: () => void;
}

function formatConflictTs(ts: number): string {
  if (!ts || !Number.isFinite(ts)) return 'Unknown time';
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function conflictKey(item: SyncConflictItem): string {
  return `${item.entityType}:${item.id}`;
}

function buildInitialChoices(conflicts: SyncConflictItem[]): Record<string, 'local' | 'remote'> {
  const init: Record<string, 'local' | 'remote'> = {};
  for (const c of conflicts) {
    init[conflictKey(c)] = c.resolution;
  }
  return init;
}

/**
 * Side-by-side WebDAV conflict resolver allowing users to choose Keep This Device
 * vs. Keep Remote Device for each conflicting note, highlight, flashcard, or book record.
 */
export const SyncConflictPickerModal: React.FC<SyncConflictPickerModalProps> = ({
  open,
  conflicts,
  onApply,
  onClose,
}) => {
  const [choices, setChoices] = useState<Record<string, 'local' | 'remote'>>(() =>
    buildInitialChoices(conflicts)
  );
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setChoices(buildInitialChoices(conflicts));
    }
  }, [open, conflicts]);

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
  useDialogFocus(open, { containerRef });
  useScrollLock(open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] vade-dialog-backdrop vade-backdrop-in flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sync-conflict-picker-title"
        data-testid="sync-conflict-picker-modal"
        onClick={(e) => e.stopPropagation()}
        className="vade-dialog-surface vade-sheet-up sm:vade-modal-in w-full sm:max-w-2xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden pb-safe"
      >
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="vade-sheet-handle" />
        </div>
        <div className="vade-dialog-header">
          <div className="min-w-0">
            <h3
              id="sync-conflict-picker-title"
              className="font-display text-base font-semibold text-[var(--vade-ink)] truncate"
            >
              Resolve Sync Conflicts ({conflicts.length})
            </h3>
            <p className="text-xs text-[var(--vade-ink-muted)]">
              Choose which version to keep for each conflicting item.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close conflict resolver"
            onClick={onClose}
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div data-vade-scroll-container="true" className="vade-dialog-body p-4 space-y-3">
          {conflicts.map((c) => {
            const key = conflictKey(c);
            const selected = choices[key] ?? c.resolution;
            return (
              <div
                key={key}
                data-testid={`sync-conflict-row-${c.id}`}
                className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-subtle)]/50 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span dir="auto" className="text-xs font-semibold text-[var(--vade-ink)] truncate text-start">
                    {c.label}
                  </span>
                  <span className="text-[11px] font-mono-num uppercase text-[var(--vade-ink-muted)] shrink-0">
                    {c.entityType}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid={`sync-pick-local-${c.id}`}
                    aria-pressed={selected === 'local'}
                    onClick={() => setChoices((prev) => ({ ...prev, [key]: 'local' }))}
                    className={`rounded-lg border p-2.5 text-start transition-colors space-y-1 ${
                      selected === 'local'
                        ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white'
                        : 'border-[var(--vade-border)] bg-[var(--vade-surface-card)] hover:bg-[var(--vade-surface-hover)] eink:border-black eink-dark:border-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        {selected === 'local' && <Check className="w-3.5 h-3.5 text-[var(--vade-accent-text)]" />}
                        This Device
                      </span>
                      <span className="font-mono-num text-[var(--vade-ink-muted)]">
                        {formatConflictTs(c.localUpdatedAt)}
                      </span>
                    </div>
                    {c.localPreview && (
                      <p dir="auto" className="text-[11px] text-[var(--vade-ink-muted)] line-clamp-3 break-words text-start">
                        {c.localPreview}
                      </p>
                    )}
                  </button>

                  <button
                    type="button"
                    data-testid={`sync-pick-remote-${c.id}`}
                    aria-pressed={selected === 'remote'}
                    onClick={() => setChoices((prev) => ({ ...prev, [key]: 'remote' }))}
                    className={`rounded-lg border p-2.5 text-start transition-colors space-y-1 ${
                      selected === 'remote'
                        ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white'
                        : 'border-[var(--vade-border)] bg-[var(--vade-surface-card)] hover:bg-[var(--vade-surface-hover)] eink:border-black eink-dark:border-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        {selected === 'remote' && <Check className="w-3.5 h-3.5 text-[var(--vade-accent-text)]" />}
                        Remote Device
                      </span>
                      <span className="font-mono-num text-[var(--vade-ink-muted)]">
                        {formatConflictTs(c.remoteUpdatedAt)}
                      </span>
                    </div>
                    {c.remotePreview && (
                      <p dir="auto" className="text-[11px] text-[var(--vade-ink-muted)] line-clamp-3 break-words text-start">
                        {c.remotePreview}
                      </p>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="vade-dialog-footer">
          <button type="button" onClick={onClose} className="vade-btn-secondary text-xs">
            Cancel
          </button>
          <button
            type="button"
            data-testid="sync-conflict-apply-btn"
            onClick={() => onApply(choices)}
            className="vade-btn-primary text-xs"
          >
            Apply Choices
          </button>
        </div>
      </div>
    </div>
  );
};
