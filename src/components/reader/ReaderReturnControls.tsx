import { ArrowLeft, Undo2 } from 'lucide-react';
import type { PdfJumpHistoryEntry } from '../../lib/pdfInternalLinks';

interface ReturnControlsProps {
  crossBookReturnEntry?: { bookTitle: string; pageNumber: number } | null;
  onReturnToOriginBook?: () => void;
  returnToNotebookLabel?: string | null;
  onReturnToNotebook?: () => void;
  jumpHistory: readonly PdfJumpHistoryEntry[];
  handleJumpBack: () => void;
  effectiveChromeVisible: boolean;
  measuredTopBarHeight: number | null;
  fallbackTopBarHeight: number;
}

export function ReaderReturnControls({
  crossBookReturnEntry, onReturnToOriginBook, returnToNotebookLabel, onReturnToNotebook,
  jumpHistory, handleJumpBack, effectiveChromeVisible, measuredTopBarHeight, fallbackTopBarHeight,
}: ReturnControlsProps) {
  if (!crossBookReturnEntry && !(returnToNotebookLabel && onReturnToNotebook) && !jumpHistory.length) {
    return null;
  }
  return (
    <div
      style={
        effectiveChromeVisible
          ? {
              top:
                measuredTopBarHeight !== null
                  ? `${measuredTopBarHeight + 6}px`
                  : `calc(${fallbackTopBarHeight + 6}px + max(0px, env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px)))`,
            }
          : undefined
      }
      className={`fixed left-3 z-30 flex flex-wrap items-center gap-1.5 max-w-[calc(100vw-24px)] transition-[transform,opacity] duration-200 ease-out ${
        effectiveChromeVisible
          ? ''
          : 'top-[calc(12px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
      }`}
    >
      {returnToNotebookLabel && onReturnToNotebook && (
        <button
          type="button"
          data-testid="return-to-notebook-btn"
          onClick={(e) => {
            e.stopPropagation();
            onReturnToNotebook();
          }}
          aria-label={`Return to ${returnToNotebookLabel}`}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] max-w-[260px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-xs font-semibold text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black shadow-md hover:opacity-95 whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Return: {returnToNotebookLabel}</span>
        </button>
      )}

      {crossBookReturnEntry && onReturnToOriginBook && (
        <button
          type="button"
          data-testid="cross-book-return-btn"
          onClick={(e) => {
            e.stopPropagation();
            onReturnToOriginBook();
          }}
          aria-label={`Return to ${crossBookReturnEntry.bookTitle}, page ${crossBookReturnEntry.pageNumber}`}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] max-w-[280px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-xs font-semibold text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black shadow-md hover:opacity-95 whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            Return: {crossBookReturnEntry.bookTitle}
          </span>
          <span className="font-mono-num shrink-0 opacity-85">
            · p. {crossBookReturnEntry.pageNumber}
          </span>
        </button>
      )}

      {jumpHistory.length > 0 && (
        <button
          type="button"
          data-testid="pdf-jump-back-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleJumpBack();
          }}
          aria-label={`Return to page ${jumpHistory[jumpHistory.length - 1].pageNumber}`}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-md backdrop-blur-md hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 whitespace-nowrap"
        >
          <Undo2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-mono-num">
            Back to p. {jumpHistory[jumpHistory.length - 1].pageNumber}
            {jumpHistory.length > 1 ? ` (${jumpHistory.length})` : ''}
          </span>
        </button>
      )}
    </div>
  );
}
