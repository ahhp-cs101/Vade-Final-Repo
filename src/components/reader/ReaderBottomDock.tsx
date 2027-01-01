import React from 'react';
import { useWorkspaceOptions } from '../../lib/workspaceOptions';
import {
  Bookmark,
  CheckCircle2,
  Highlighter,
  Library,
  NotebookPen,
  PenTool,
  ScanLine,
  SlidersHorizontal,
} from 'lucide-react';
import type { ReaderHandedness } from '../../lib/ergonomicsPreferences';
import { formatSpreadPageLabel, type SpreadPagePair } from '../../lib/readerSpread';
import type { ReaderTool } from './highlightPalette';

interface ReaderBottomDockProps {
  onMarkup: () => void;
  onFocus: () => void;
  visible: boolean;
  tool: ReaderTool;
  readerHandedness?: ReaderHandedness;
  bookmarkCount?: number;
  isCurrentPageBookmarked?: boolean;
  readingRulerEnabled: boolean;
  hasCurrentTopic: boolean;
  isCurrentTopicCompleted: boolean;
  showToolsSheet: boolean;
  toolsTriggerRef: React.RefObject<HTMLButtonElement | null>;
  isEinkReader: boolean;
  isDarkEink: boolean;
  totalPages: number;
  spreadPair: SpreadPagePair;
  onQuickToggleAnnotate: () => void;
  onQuickTogglePen: () => void;
  onToggleReadingRuler: () => void;
  onToggleCompleteCurrentTopic: () => void;
  onOpenCrossLookup?: () => void;
  studyNotesDrawerOpen?: boolean;
  onToggleStudyNotesDrawer?: () => void;
  onToggleBookmarks: () => void;
  onToggleToolsSheet: () => void;
}

/**
 * Slim auto-hiding 56px Reader Bottom Action Bar:
 * Dedicates full width to high-frequency clinical study actions
 * (Highlight, Pen, Focus Ruler, Mark Topic Done, Compare, Bookmarks, Tools).
 */
export const ReaderBottomDock: React.FC<ReaderBottomDockProps> = React.memo(
  ({
    visible,
    tool,
    readerHandedness = 'right',
    bookmarkCount = 0,
    isCurrentPageBookmarked = false,
    readingRulerEnabled,
    hasCurrentTopic,
    isCurrentTopicCompleted,
    showToolsSheet,
    toolsTriggerRef,
    isEinkReader,
    isDarkEink,
    totalPages,
    spreadPair,
    onQuickToggleAnnotate,
    onQuickTogglePen,
    onToggleReadingRuler,
    onToggleCompleteCurrentTopic,
    onOpenCrossLookup,
    studyNotesDrawerOpen = false,
    onToggleStudyNotesDrawer,
    onToggleBookmarks,
    onToggleToolsSheet,
    onMarkup, onFocus,
  }) => {
    const { tools } = useWorkspaceOptions();
    const safeTotal = Math.max(1, totalPages);
    const isLeftHanded = readerHandedness === 'left';
    const isHighlighting = tool === 'highlight' || tool === 'underline' || tool === 'snip';
    const isPenActive = tool === 'pen';

    return (
      <>
        {/* Minimal E-Ink Corner Folio when bars are hidden */}
        {isEinkReader && !visible && (
          <div
            data-testid="eink-minimal-folio"
            className={`pointer-events-none fixed bottom-[calc(0.5rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] right-3 z-20 px-2.5 py-0.5 rounded-lg text-[11px] font-mono-num border ${
              isDarkEink
                ? 'bg-black border-white text-white'
                : 'bg-white border-black text-black'
            }`}
          >
            {formatSpreadPageLabel(spreadPair, safeTotal)}
          </div>
        )}

        {/* Auto-Hiding Bottom Action Bar */}
        <footer
          inert={!visible}
          aria-hidden={!visible}
          data-testid="pdf-bottom-toolbar"
          data-handedness={readerHandedness}
          className={`absolute bottom-0 inset-x-0 z-30 px-2.5 sm:px-4 pt-1.5 pb-safe bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md border-t border-[var(--vade-border-subtle)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white overflow-hidden transition-transform duration-200 ease-out ${
            visible ? 'translate-y-0' : 'translate-y-full pointer-events-none'
          }`}
        >
          <nav
            aria-label="Reader quick actions"
            className={`mx-auto max-w-4xl min-h-[44px] flex items-center gap-1.5 sm:gap-2 ${
              isLeftHanded ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div className="vade-reading-actions flex-1 min-w-0 overflow-x-auto touch-pan-x flex items-center gap-1 sm:gap-1.5">
              {tools.map((id) => {
                switch (id) {
                case 'highlight': return <button key={id}
                type="button"
                aria-label={isHighlighting ? 'Exit highlight mode' : 'Highlight tool'}
                aria-pressed={isHighlighting}
                data-testid="dock-annotate-btn"
                onClick={onQuickToggleAnnotate}
                className={`shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[58px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                  isHighlighting
                    ? 'bg-amber-500/20 text-amber-900 dark:text-amber-300 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                    : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15'
                }`}
              >
                <Highlighter className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="leading-none">Highlight</span>
              </button>;
              case 'pen': return <button key={id}
                type="button"
                aria-label={isPenActive ? 'Exit pen tool' : 'Freehand pen tool'}
                aria-pressed={isPenActive}
                data-testid="dock-pen-btn"
                onClick={onQuickTogglePen}
                className={`shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[56px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                  isPenActive
 ? 'bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                    : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15'
                }`}
              >
                <PenTool className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="leading-none">Pen</span>
              </button>;
              case 'ruler': return <button key={id}
                type="button"
                aria-label={readingRulerEnabled ? 'Turn off focus reading ruler' : 'Turn on focus reading ruler'}
                aria-pressed={readingRulerEnabled}
                data-testid="dock-ruler-btn"
                onClick={onToggleReadingRuler}
                className={`shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[56px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                  readingRulerEnabled
 ? 'bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                    : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15'
                }`}
              >
                <ScanLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="leading-none">Ruler</span>
              </button>;
              case 'complete': return <button key={id}
                type="button"
                disabled={!hasCurrentTopic}
                aria-label={
                  !hasCurrentTopic
                    ? 'No mapped study topic on this page'
                    : isCurrentTopicCompleted
                    ? 'Topic marked complete. Tap to mark unread'
                    : 'Mark current topic complete'
                }
                aria-pressed={hasCurrentTopic ? isCurrentTopicCompleted : undefined}
                data-testid="dock-complete-topic-btn"
                onClick={onToggleCompleteCurrentTopic}
                className={`shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[60px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors disabled:opacity-35 ${
                  hasCurrentTopic && isCurrentTopicCompleted
                    ? 'bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                    : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="leading-none">
                  {hasCurrentTopic && isCurrentTopicCompleted ? 'Done' : 'Complete'}
                </span>
              </button>;
              case 'bookmarks': return <button key={id}
                type="button"
                data-testid="reader-bookmarks-btn"
                onClick={onToggleBookmarks}
                aria-label={
                  bookmarkCount > 0
                    ? `Bookmarks and pinned protocols (${bookmarkCount})`
                    : 'Bookmark this page'
                }
                className={`shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[64px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                  isCurrentPageBookmarked
 ? 'bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                    : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15'
                }`}
              >
                <span className="inline-flex items-center gap-1 shrink-0">
                  <Bookmark
                    className={`w-4 h-4 shrink-0 ${isCurrentPageBookmarked ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  {bookmarkCount > 0 && (
                    <span className="font-mono-num text-[10px] sm:text-[11px] leading-none font-semibold">
                      {bookmarkCount}
                    </span>
                  )}
                </span>
                <span className="leading-none">Bookmarks</span>
              </button>;
              case 'notes': return onToggleStudyNotesDrawer && (
                <button key={id}
                  type="button"
                  data-testid="dock-study-notes-btn"
                  aria-pressed={studyNotesDrawerOpen}
                  aria-label={studyNotesDrawerOpen ? 'Close Quick Study Notes' : 'Open Quick Study Notes'}
                  onClick={onToggleStudyNotesDrawer}
                  className={`shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[56px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                    studyNotesDrawerOpen
                      ? 'bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                      : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15'
                  }`}
                >
                  <NotebookPen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="leading-none">Notes</span>
                </button>
              );
              case 'compare': return onOpenCrossLookup && (
                <button key={id}
                  type="button"
                  data-testid="dock-cross-lookup-btn"
                  onClick={onOpenCrossLookup}
                  aria-label="Compare across textbooks"
                  title="Cross-Textbook Lookup"
                  className="shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[60px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors"
                >
                  <Library className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="leading-none">Compare</span>
                </button>
              );
              case 'markup': return <button key={id} className="vade-choice text-xs shrink-0" onClick={onMarkup}>Annotations &amp; OCR</button>;
              case 'focus': return <button key={id} className="vade-choice text-xs shrink-0" onClick={onFocus}>Study mode</button>;
              }
              })}
            </div>

            <div
              className={`shrink-0 ${
                isLeftHanded
                  ? 'pr-1.5 border-r border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white'
                  : 'pl-1.5 border-l border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white'
              }`}
            >
              <button
                ref={toolsTriggerRef}
                type="button"
                data-testid="reader-tools-trigger"
                aria-label="Reader tools and display settings"
                aria-haspopup="dialog"
                aria-expanded={showToolsSheet}
                onClick={onToggleToolsSheet}
                className={`shrink-0 min-h-[40px] sm:min-h-[36px] min-w-[58px] sm:min-w-[80px] px-3 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  showToolsSheet
                    ? 'bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                    : 'bg-slate-100/90 dark:bg-[#1B222B] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-200/80 dark:hover:bg-[#232C37]'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="leading-none">Tools</span>
              </button>
            </div>
          </nav>
        </footer>
      </>
    );
  }
);

ReaderBottomDock.displayName = 'ReaderBottomDock';
