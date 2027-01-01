import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { HighlightColor } from '../../types/vade';
import {
  HIGHLIGHT_SEMANTIC_META,
  type NotebookEntry,
  type NotebookGroup,
  type TextbookHighlightSummary,
} from '../../lib/clinicalNotebook';

interface BookHighlightsShelfProps {
  shelfSummaries: TextbookHighlightSummary[];
  colorOrder: HighlightColor[];
  isSearchActive: boolean;
  showShelfMatchingPassages: boolean;
  onToggleShowMatchingPassages: () => void;
  totalEntriesCount: number;
  visibleEntryLimit: number;
  onShowMore: () => void;
  visibleGroups: NotebookGroup[];
  onOpenTextbook: (bookId: string) => void;
  renderHighlightCard: (entry: NotebookEntry) => React.ReactNode;
}

export const BookHighlightsShelf: React.FC<BookHighlightsShelfProps> = ({
  shelfSummaries,
  colorOrder,
  isSearchActive,
  showShelfMatchingPassages,
  onToggleShowMatchingPassages,
  totalEntriesCount,
  visibleEntryLimit,
  onShowMore,
  visibleGroups,
  onOpenTextbook,
  renderHighlightCard,
}) => {
  return (
    <div className="mt-5 space-y-5" data-testid="highlights-textbook-shelf">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
          {isSearchActive
            ? `Matching textbooks (${shelfSummaries.length})`
            : `Select a textbook to browse by topic (${shelfSummaries.length})`}
        </p>
        {isSearchActive && (
          <button
            type="button"
            data-testid="toggle-shelf-matching-passages-btn"
            onClick={onToggleShowMatchingPassages}
            className="vade-btn-secondary min-h-[36px] px-3 text-xs"
          >
            {showShelfMatchingPassages
              ? 'Hide matching passages'
              : `Show ${totalEntriesCount} matching ${totalEntriesCount === 1 ? 'passage' : 'passages'}`}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {shelfSummaries.map((summary) => {
          const metaParts: string[] = [];
          if (summary.highlightCount > 0) {
            metaParts.push(
              `${summary.highlightCount} ${summary.highlightCount === 1 ? 'highlight' : 'highlights'}`
            );
          }
          if (summary.underlineCount > 0) {
            metaParts.push(
              `${summary.underlineCount} ${summary.underlineCount === 1 ? 'underline' : 'underlines'}`
            );
          }
          if (summary.withNoteCount > 0 || summary.stickyNoteCount > 0) {
            const noteTotal = Math.max(summary.withNoteCount, summary.stickyNoteCount);
            metaParts.push(`${noteTotal} ${noteTotal === 1 ? 'note' : 'notes'}`);
          }
          metaParts.push(
            `${summary.topicCount} ${summary.topicCount === 1 ? 'topic' : 'topics'}`
          );

          return (
            <button
              key={summary.bookId}
              type="button"
              data-testid={`highlight-shelf-card-${summary.bookId}`}
              onClick={() => onOpenTextbook(summary.bookId)}
              className="group text-start rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-h-[120px] hover:bg-[var(--vade-surface-hover)] hover:border-[var(--vade-accent-border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]"
            >
              <div className="flex items-start justify-between gap-3 min-w-0">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base sm:text-lg font-medium leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-2">
                    {summary.bookTitle}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed">
                    {metaParts.join(' · ')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-mono-num text-xs font-semibold text-[var(--vade-accent-text)] shrink-0">
                  <span>{summary.totalCount}</span>
                  <ChevronRight
                    className="w-4 h-4 text-slate-400 group-hover:text-[var(--vade-accent-text)] transition-colors"
                    aria-hidden="true"
                  />
                </span>
              </div>

              <div className="space-y-1.5">
                <div
                  className="h-1.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-[#1E252D] eink:bg-neutral-200 eink-dark:bg-neutral-800"
                  aria-hidden="true"
                >
                  {colorOrder.map((colorKey) => {
                    const count = summary.colorCounts[colorKey] ?? 0;
                    if (count === 0) return null;
                    const pct = (count / Math.max(1, summary.totalCount)) * 100;
                    return (
                      <span
                        key={colorKey}
                        style={{
                          width: `${pct}%`,
                          backgroundColor: HIGHLIGHT_SEMANTIC_META[colorKey].swatchHex,
                        }}
                      />
                    );
                  })}
                </div>
                <p className="font-mono-num text-[11px] text-slate-400 dark:text-slate-500 truncate">
                  Starts p. {summary.firstPageNumber}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {isSearchActive && showShelfMatchingPassages && (
        <div className="pt-2 space-y-4">
          {visibleGroups.map((group) => (
            <section key={group.id} className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
                    {group.title}
                  </h3>
                  {group.subtitle && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                      {group.subtitle}
                    </p>
                  )}
                </div>
                <span className="font-mono-num text-xs text-slate-500 shrink-0">
                  {group.entries.length}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {group.entries.map((entry) => renderHighlightCard(entry))}
              </div>
            </section>
          ))}
          {totalEntriesCount > visibleEntryLimit && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => onShowMore()}
                className="vade-btn-secondary text-xs"
              >
                Show more ({totalEntriesCount - visibleEntryLimit} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
