import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ReaderGestureFeedbackProps {
  pinchBadgeRef: React.RefObject<HTMLDivElement | null>;
  effectiveChromeVisible: boolean;
  measuredTopBarHeight: number | null;
  nightPaper: boolean;
  swipeHint: { direction: 'next' | 'prev'; targetPage: number } | null;
}

export function ReaderGestureFeedback({
  pinchBadgeRef,
  effectiveChromeVisible,
  measuredTopBarHeight,
  nightPaper,
  swipeHint,
}: ReaderGestureFeedbackProps) {
  return (
    <>
      {/* Subtle live feedback pills during pinch zoom or horizontal page swipe */}
      <div
        ref={pinchBadgeRef}
        aria-live="polite"
        style={{
          opacity: 0,
          ...(effectiveChromeVisible && measuredTopBarHeight !== null
            ? { top: `${measuredTopBarHeight + 8}px` }
            : {}),
        }}
        className={`pointer-events-none fixed left-1/2 -translate-x-1/2 ${
          effectiveChromeVisible && measuredTopBarHeight !== null
            ? ''
            : 'top-[calc(16px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]'
        } z-40 px-3 py-1 rounded-full ${
          nightPaper
            ? 'bg-[#14191F]/92 text-white border border-[#2B3540]'
            : 'bg-[var(--vade-surface-card)]/96 text-[var(--vade-ink)] border border-[var(--vade-border)]'
        } eink:bg-white eink:text-black eink:border eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border eink-dark:border-white font-mono-num text-xs font-medium shadow-md backdrop-blur-md transition-opacity duration-100`}
      />

      {swipeHint && (
        <div
          aria-live="polite"
          data-testid="swipe-page-hint"
          className={`pointer-events-none fixed top-1/2 -translate-y-1/2 z-40 inline-flex items-center gap-1 px-3 py-2 rounded-2xl ${
            nightPaper
              ? 'bg-[#14191F]/92 text-white border border-[var(--vade-pacer-night-accent,#4DA897)]/45'
              : 'bg-[var(--vade-surface-card)]/96 text-[var(--vade-ink)] border border-[var(--vade-border)]'
          } eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white text-xs font-mono-num font-medium shadow-xl backdrop-blur-md ${
            swipeHint.direction === 'prev' ? 'left-3' : 'right-3'
          }`}
        >
          {swipeHint.direction === 'prev' && (
            <ChevronLeft
              className={`w-4 h-4 ${
                nightPaper
                  ? 'text-[var(--vade-pacer-night-accent,#7CD0BF)]'
                  : 'text-[var(--vade-accent-text)]'
              } eink:text-black eink-dark:text-white`}
            />
          )}
          <span>p. {swipeHint.targetPage}</span>
          {swipeHint.direction === 'next' && (
            <ChevronRight
              className={`w-4 h-4 ${
                nightPaper
                  ? 'text-[var(--vade-pacer-night-accent,#7CD0BF)]'
                  : 'text-[var(--vade-accent-text)]'
              } eink:text-black eink-dark:text-white`}
            />
          )}
        </div>
      )}
    </>
  );
}
