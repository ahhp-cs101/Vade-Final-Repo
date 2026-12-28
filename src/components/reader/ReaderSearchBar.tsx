import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, List, Search, X } from 'lucide-react';
import type { TopicSection } from '../../types/vade';
import type { InDocPageMatch } from '../../lib/inDocSearch';
import { findTopicForPage } from '../../lib/topicEngine';

interface ReaderSearchBarProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  query: string;
  scanning: boolean;
  matchCount: number;
  activeMatchIdx: number;
  matches?: InDocPageMatch[];
  topics?: TopicSection[];
  onChangeQuery: (next: string) => void;
  onStepMatch: (delta: -1 | 1) => void;
  onSelectMatch?: (index: number) => void;
  onClose: () => void;
  isBottomRow?: boolean;
}

function renderHighlightedExcerpt(excerpt: string, query: string): React.ReactNode {
  const needle = query.trim();
  if (needle.length < 2) return excerpt;
  const lowerExcerpt = excerpt.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  while (cursor < excerpt.length) {
    const idx = lowerExcerpt.indexOf(lowerNeedle, cursor);
    if (idx < 0) {
      parts.push(excerpt.slice(cursor));
      break;
    }
    if (idx > cursor) {
      parts.push(excerpt.slice(cursor, idx));
    }
    parts.push(
      <mark
        key={key++}
        className="rounded-xs bg-amber-200/85 dark:bg-amber-400/35 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black text-slate-950 dark:text-amber-100 font-semibold px-0.5 [unicode-bidi:isolate]"
      >
        {excerpt.slice(idx, idx + needle.length)}
      </mark>
    );
    cursor = idx + needle.length;
  }
  return parts;
}

export const ReaderSearchBar: React.FC<ReaderSearchBarProps> = React.memo(
  ({
    inputRef,
    query,
    scanning,
    matchCount,
    activeMatchIdx,
    matches = [],
    topics = [],
    onChangeQuery,
    onStepMatch,
    onSelectMatch,
    onClose,
    isBottomRow = true,
  }) => {
    const [showResultsList, setShowResultsList] = useState(false);
    const activeRowRef = useRef<HTMLButtonElement | null>(null);
    const prevQueryRef = useRef('');

    const hasQueryableText = query.trim().length >= 2;

    // Auto-expand results list when a new query produces matches (Xodo-style workflow)
    useEffect(() => {
      const trimmed = query.trim();
      if (trimmed.length < 2) {
        setShowResultsList(false);
        prevQueryRef.current = trimmed;
        return;
      }
      if (trimmed !== prevQueryRef.current && matches.length > 0) {
        setShowResultsList(true);
        prevQueryRef.current = trimmed;
      }
    }, [query, matches.length]);

    // Keep active match row scrolled into view inside the list when stepping prev/next
    useEffect(() => {
      if (!showResultsList) return;
      activeRowRef.current?.scrollIntoView({ block: 'nearest' });
    }, [activeMatchIdx, showResultsList]);

    const uniquePageCount = useMemo(() => {
      if (matches.length === 0) return 0;
      const seen = new Set<number>();
      for (const m of matches) seen.add(m.pageNumber);
      return seen.size;
    }, [matches]);

    const topicByPage = useMemo(() => {
      const map = new Map<number, string>();
      if (topics.length === 0 || matches.length === 0) return map;
      for (const m of matches) {
        if (!map.has(m.pageNumber)) {
          const hit = findTopicForPage(topics, m.pageNumber);
          if (hit?.title) {
            map.set(m.pageNumber, hit.title);
          }
        }
      }
      return map;
    }, [matches, topics]);

    const handleRowClick = (index: number) => {
      onSelectMatch?.(index);
      // On narrow mobile screens, collapse the drawer after jumping so the highlighted match is visible
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setShowResultsList(false);
      }
    };

    return (
      <div
        data-testid="in-doc-search-bar"
        className={`bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-[var(--vade-border-subtle)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white ${
          isBottomRow ? '' : ''
        }`}
      >
        <div className="px-3 sm:px-4 py-2 flex items-center gap-1.5 sm:gap-2">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onStepMatch(e.shiftKey ? -1 : 1);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                if (showResultsList) {
                  setShowResultsList(false);
                } else {
                  onClose();
                }
              }
            }}
            placeholder="Find term inside this textbook..."
            aria-label="Find term inside this textbook"
            className="flex-1 min-w-[84px] min-h-[36px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] eink:focus:ring-black eink-dark:focus:ring-white"
          />
          <span
            data-testid="in-doc-search-count"
            className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white whitespace-nowrap max-w-[78px] truncate shrink-0"
          >
            {scanning
              ? 'Searching...'
              : matchCount > 0
              ? `${activeMatchIdx + 1}/${matchCount}`
              : hasQueryableText
              ? '0 matches'
              : ''}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={!hasQueryableText}
              aria-expanded={showResultsList}
              aria-label={showResultsList ? 'Hide all search results' : 'Show all search results'}
              title={showResultsList ? 'Hide all results' : 'Show all results'}
              data-testid="in-doc-search-list-toggle"
              onClick={() => setShowResultsList((open) => !open)}
              className={`vade-icon-btn border transition-colors ${
                showResultsList
                  ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white'
                  : 'border-[var(--vade-border)] bg-[var(--vade-surface-card)]'
              } disabled:opacity-40`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={matchCount === 0}
              onClick={() => onStepMatch(-1)}
              aria-label="Previous search match"
              className="vade-icon-btn border border-[var(--vade-border)] bg-[var(--vade-surface-card)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={matchCount === 0}
              onClick={() => onStepMatch(1)}
              aria-label="Next search match"
              className="vade-icon-btn border border-[var(--vade-border)] bg-[var(--vade-surface-card)]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close in-document search"
              className="vade-icon-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Xodo-style expandable list of all search matches */}
        {showResultsList && hasQueryableText && (
          <div
            data-testid="in-doc-search-results-list"
            role="region"
            aria-label="All search results"
            className="border-t border-[var(--vade-border-subtle)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black"
          >
            <div className="px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 border-b border-[var(--vade-border-subtle)] eink:border-black/20 eink-dark:border-white/25 text-[11px] text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white">
              <span className="font-mono-num truncate">
                {scanning
                  ? `Scanning pages… (${matchCount} found so far)`
                  : matchCount > 0
                  ? `${matchCount} ${matchCount === 1 ? 'result' : 'results'} · ${uniquePageCount} ${uniquePageCount === 1 ? 'page' : 'pages'}`
                  : `No matches found for "${query.trim()}"`}
              </span>
              <button
                type="button"
                onClick={() => setShowResultsList(false)}
                className="text-[11px] font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline whitespace-nowrap shrink-0"
              >
                Hide list
              </button>
            </div>

            {matches.length > 0 ? (
              <div className="max-h-[42dvh] sm:max-h-[320px] overflow-y-auto overscroll-contain divide-y divide-[var(--vade-border-subtle)] eink:divide-black/20 eink-dark:divide-white/25">
                {matches.map((match, idx) => {
                  const isActive = idx === activeMatchIdx;
                  const topicTitle = topicByPage.get(match.pageNumber);
                  return (
                    <button
                      key={match.id}
                      ref={isActive ? activeRowRef : null}
                      type="button"
                      data-testid={`in-doc-search-result-${idx}`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => handleRowClick(idx)}
                      className={`w-full text-start px-3 sm:px-4 py-2.5 flex flex-col gap-0.5 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--vade-accent-soft)] eink:bg-black/10 eink-dark:bg-white/15'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 eink:hover:bg-black/5 eink-dark:hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 text-[11px]">
                        <span
                          className={`font-mono-num font-semibold whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                              : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
                          }`}
                        >
                          p. {match.pageNumber}
                        </span>
                        {topicTitle && (
                          <>
                            <span
                              aria-hidden="true"
                              className="text-slate-300 dark:text-slate-600 eink:text-black/40 eink-dark:text-white/40"
                            >
                              ·
                            </span>
                            <span
                              dir="auto"
                              className="text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate text-start"
                            >
                              {topicTitle}
                            </span>
                          </>
                        )}
                      </div>
                      <p
                        dir="auto"
                        className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white line-clamp-2 break-words text-start"
                      >
                        …{renderHighlightedExcerpt(match.excerpt, query)}…
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : !scanning ? (
              <div className="px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Try a shorter term or check spelling.
              </div>
            ) : null}
          </div>
        )}
      </div>
    );
  }
);

ReaderSearchBar.displayName = 'ReaderSearchBar';
