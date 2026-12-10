import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Circle, RotateCcw, Search, X } from 'lucide-react';
import type { TopicSection } from '../types/vade';
import { computeTopicProgress, hasTopicReadingActivity } from '../lib/topicEngine';
import {
  buildTocTreeIndex,
  computeInitialExpandedParentIds,
  computeVisibleTocRows,
  getTocAncestorIds,
} from '../lib/tocTree';
import { computeVirtualWindow } from '../lib/virtualList';

interface VirtualizedTocListProps {
  topics: TopicSection[];
  visitedPages?: number[];
  activeTopicId?: string;
  onSelectTopic: (topic: TopicSection) => void;
  onToggleTopicComplete?: (topic: TopicSection) => void;
  onMarkTopicUnread?: (topic: TopicSection) => void;
}

const ITEM_HEIGHT = 72;
const OVERSCAN = 4;

export const VirtualizedTocList: React.FC<VirtualizedTocListProps> = ({
  topics,
  visitedPages,
  activeTopicId,
  onSelectTopic,
  onToggleTopicComplete,
  onMarkTopicUnread,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(520);

  const tocIndex = useMemo(() => buildTocTreeIndex(topics), [topics]);

  const [expandedParentIds, setExpandedParentIds] = useState<Set<string>>(() =>
    computeInitialExpandedParentIds(tocIndex, activeTopicId)
  );

  const treeSignatureRef = useRef<string>('');
  const currentTreeSignature = `${topics[0]?.bookId ?? ''}:${topics.length}:${tocIndex.anyHasChildren}`;

  // Seed initial expansion once per book / structural TOC change (e.g. Refresh TOC)
  useEffect(() => {
    if (treeSignatureRef.current !== currentTreeSignature) {
      treeSignatureRef.current = currentTreeSignature;
      setExpandedParentIds(computeInitialExpandedParentIds(tocIndex, activeTopicId));
    }
  }, [currentTreeSignature, tocIndex, activeTopicId]);

  // Auto-expand ancestor chain whenever activeTopicId moves to another nested topic
  useEffect(() => {
    if (!activeTopicId || !tocIndex.anyHasChildren) return;
    const ancestors = getTocAncestorIds(activeTopicId, tocIndex.byId);
    if (ancestors.length === 0) return;
    setExpandedParentIds((prev) => {
      if (ancestors.every((id) => prev.has(id))) return prev;
      const next = new Set(prev);
      for (const id of ancestors) next.add(id);
      return next;
    });
  }, [activeTopicId, tocIndex]);

  const visibleRows = useMemo(
    () => computeVisibleTocRows(tocIndex, expandedParentIds, filterQuery),
    [tocIndex, expandedParentIds, filterQuery]
  );

  const toggleBranchExpanded = (parentId: string) => {
    setExpandedParentIds((prev) => {
      const next = new Set(prev);
      if (next.has(parentId)) next.delete(parentId);
      else next.add(parentId);
      return next;
    });
  };

  // Measure actual scrollable viewport height
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientHeight > 0) {
        setContainerHeight(el.clientHeight);
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, []);

  // Auto-scroll to currently active topic on initial open when unfiltered
  const lastScrolledTopicRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!activeTopicId || filterQuery.trim()) return;
    if (lastScrolledTopicRef.current === activeTopicId) return;
    const el = scrollRef.current;
    if (!el) return;
    const idx = visibleRows.findIndex((r) => r.topic.id === activeTopicId);
    if (idx < 0) return;
    lastScrolledTopicRef.current = activeTopicId;
    const targetTop = Math.max(0, idx * ITEM_HEIGHT - Math.floor(el.clientHeight / 3));
    el.scrollTop = targetTop;
    setScrollTop(targetTop);
  }, [activeTopicId, filterQuery, visibleRows]);

  const virtualWindow = useMemo(
    () =>
      computeVirtualWindow({
        totalCount: visibleRows.length,
        itemHeight: ITEM_HEIGHT,
        containerHeight,
        scrollTop,
        overscan: OVERSCAN,
      }),
    [visibleRows.length, containerHeight, scrollTop]
  );

  const renderedRows = useMemo(
    () => visibleRows.slice(virtualWindow.startIndex, virtualWindow.endIndex),
    [visibleRows, virtualWindow.startIndex, virtualWindow.endIndex]
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Compact filter input for large 500+ topic reference textbooks */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black">
        <div className="relative flex items-center">
          <Search
            className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            enterKeyHint="search"
            value={filterQuery}
            onChange={(e) => {
              setFilterQuery(e.target.value);
              if (scrollRef.current) {
                scrollRef.current.scrollTop = 0;
              }
              setScrollTop(0);
            }}
            placeholder={`Filter ${topics.length} sections...`}
            aria-label="Filter table of contents"
            className="w-full min-h-[44px] pl-8 pr-10 rounded-xl border border-slate-200/90 dark:border-[#252E38] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35"
          />
          {filterQuery && (
            <button
              type="button"
              aria-label="Clear table of contents filter"
              onClick={() => {
                setFilterQuery('');
                if (scrollRef.current) scrollRef.current.scrollTop = 0;
                setScrollTop(0);
              }}
              className="absolute right-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Virtualized collapsible tree container */}
      <div
        ref={scrollRef}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        data-testid="virtualized-toc-list"
        data-virtual-rendered-count={renderedRows.length}
        data-virtual-total-count={visibleRows.length}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
      >
        {visibleRows.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-neutral-300">
            No sections match &ldquo;{filterQuery}&rdquo;.
          </div>
        ) : (
          <div
            style={{
              height: `${virtualWindow.totalHeight}px`,
              position: 'relative',
              width: '100%',
            }}
          >
            <div
              style={{
                transform: `translateY(${virtualWindow.offsetTop}px)`,
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
              }}
            >
              {renderedRows.map((row) => {
                const t = row.topic;
                const completionTarget =
                  row.singleLeaf ?? (!t.isContainerNode ? t : null);
                const progressTarget = completionTarget ?? t;
                const progress = computeTopicProgress(progressTarget, visitedPages);
                const isCompleted =
                  completionTarget !== null
                    ? progress.state === 'completed'
                    : row.leafCount > 0 && row.completedLeafCount === row.leafCount;
                const hasActivity =
                  completionTarget !== null
                    ? hasTopicReadingActivity(completionTarget, visitedPages)
                    : row.completedLeafCount > 0;
                const isInProgress = !isCompleted && hasActivity;
                const isActive =
                  activeTopicId === t.id ||
                  (row.singleLeaf !== null && activeTopicId === row.singleLeaf.id);
                const pageRangeLabel =
                  t.endPage > t.startPage ? `pp. ${t.startPage}–${t.endPage}` : `p. ${t.startPage}`;

                const baseStatusLabel = t.excluded
                  ? 'Quarantined boilerplate'
                  : t.isContainerNode && !row.singleLeaf && row.leafCount > 0
                  ? `${row.leafCount} ${row.leafCount === 1 ? 'topic' : 'topics'}${
                      row.completedLeafCount > 0 ? ` · ${row.completedLeafCount} completed` : ''
                    }`
                  : isCompleted
                  ? `Completed${progressTarget.confidence ? ` · ${progressTarget.confidence}` : ''}`
                  : isInProgress
                  ? `In progress · ${progress.totalPages} ${progress.totalPages === 1 ? 'page' : 'pages'}`
                  : `${progress.totalPages} ${progress.totalPages === 1 ? 'page' : 'pages'}`;

                const displaySubject = t.subject ?? row.singleLeaf?.subject;
                const displaySubSections =
                  t.subSections && t.subSections.length > 0
                    ? t.subSections
                    : row.singleLeaf?.subSections;
                const statusSuffix = [
                  displaySubject,
                  displaySubSections && displaySubSections.length > 0
                    ? `${displaySubSections.length} subtopics`
                    : undefined,
                ]
                  .filter(Boolean)
                  .join(' · ');
                const statusLabel = statusSuffix
                  ? `${baseStatusLabel} · ${statusSuffix}`
                  : baseStatusLabel;

                const indentPx = tocIndex.anyHasChildren ? Math.min(row.depth, 5) * 12 : 0;

                return (
                  <div
                    key={t.id}
                    data-testid={`toc-row-${t.id}`}
                    data-depth={row.depth}
                    style={{
                      height: `${ITEM_HEIGHT}px`,
                      paddingLeft: `${12 + indentPx}px`,
                    }}
                    className={`w-full pr-3 sm:pr-4 flex items-center gap-1.5 border-b border-slate-100 dark:border-[#1E252D] eink:border-black/40 eink-dark:border-white/30 transition-colors hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 ${
                      t.excluded ? 'opacity-50' : ''
                    } ${
                      isActive
                        ? 'bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/[0.09] eink:bg-neutral-100 eink-dark:bg-neutral-900 font-semibold'
                        : ''
                    }`}
                  >
                    {tocIndex.anyHasChildren && (
                      row.hasChildren ? (
                        <button
                          type="button"
                          data-testid={`toc-branch-toggle-${t.id}`}
                          aria-label={row.isExpanded ? `Collapse ${t.title}` : `Expand ${t.title}`}
                          aria-expanded={row.isExpanded}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBranchExpanded(t.id);
                          }}
                          className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors"
                        >
                          {row.isExpanded ? (
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      ) : row.depth > 0 ? (
                        <span
                          aria-hidden="true"
                          className="w-4 shrink-0 self-stretch border-l border-slate-200/80 dark:border-[#26303B] eink:border-black/35 eink-dark:border-white/35 ml-2"
                        />
                      ) : (
                        <span aria-hidden="true" className="w-2 shrink-0" />
                      )
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectTopic(row.singleLeaf ?? t)}
                      className="min-w-0 flex-1 h-full py-2.5 pl-1 text-left flex flex-col justify-center"
                    >
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate leading-snug">
                          {isActive ? '▸ ' : ''}{t.title}
                        </p>
                        <span className="shrink-0 font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white">
                          {pageRangeLabel}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 text-xs truncate ${
                          t.excluded
                            ? 'text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400'
                            : isCompleted
                            ? 'text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white font-medium'
                            : isInProgress
                            ? 'text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white font-medium'
                            : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300'
                        }`}
                      >
                        {statusLabel}
                      </p>
                    </button>

                    {!t.excluded &&
                      completionTarget &&
                      (isInProgress || isCompleted) &&
                      onMarkTopicUnread && (
                        <button
                          type="button"
                          data-testid={`toc-unread-btn-${t.id}`}
                          aria-label={`Mark ${completionTarget.title} unread`}
                          title="Mark unread"
                          onClick={(e) => {
                            e.stopPropagation();
                            onMarkTopicUnread(completionTarget);
                          }}
                          className="min-h-[40px] px-3 py-1.5 shrink-0 flex items-center gap-1 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630]"
                        >
                          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Unread</span>
                        </button>
                      )}

                    {!t.excluded && completionTarget && onToggleTopicComplete && (
                      <button
                        type="button"
                        data-testid={`toc-complete-toggle-${t.id}`}
                        aria-label={
                          isCompleted
                            ? `Mark ${completionTarget.title} unread`
                            : `Mark ${completionTarget.title} complete`
                        }
                        aria-pressed={isCompleted}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTopicComplete(completionTarget);
                        }}
                        className={`min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl transition-colors ${
                          isCompleted
                            ? 'text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-neutral-100 eink-dark:bg-neutral-900'
                            : 'text-slate-300 dark:text-slate-600 eink:text-neutral-500 eink-dark:text-neutral-500 hover:text-[#1E4D45] dark:hover:text-[#66BFAF] eink:hover:text-black eink-dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Circle className="w-5 h-5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
