import React from 'react';
import { SkipForward } from 'lucide-react';

interface ReaderScannedPageOcrBannerProps {
  onReviewOcr: () => void;
  pageNumber: number;
  totalPages: number;
  nativeSafUri?: string;
  effectiveChromeVisible: boolean;
  isEinkDark: boolean;
  isEinkLight: boolean;
  nightPaper: boolean;
  flashNotice: (msg: string) => void;
  onSkipToNextReadablePage: () => void;
}

export const ReaderScannedPageOcrBanner: React.FC<ReaderScannedPageOcrBannerProps> = ({
  pageNumber,
  totalPages,
  onReviewOcr,
  effectiveChromeVisible,
  isEinkDark,
  isEinkLight,
  nightPaper,
  onSkipToNextReadablePage,
}) => (
  <div
    role="status"
    data-testid="bionic-no-text-banner"
    onClick={(e) => e.stopPropagation()}
    className={`fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] ${
      effectiveChromeVisible
        ? 'bottom-[calc(64px+max(0.45rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
        : 'bottom-[max(0.65rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]'
    }`}
  >
    <div
      className={`inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${
        isEinkDark
          ? 'bg-black text-white border-[1.5px] border-white'
          : isEinkLight
            ? 'bg-white text-black border-[1.5px] border-black'
            : nightPaper
              ? 'bg-[#14191F]/95 text-slate-100 border border-[#2B3540] shadow-xl backdrop-blur-md'
              : 'bg-[var(--vade-surface-card)]/96 text-[var(--vade-ink)] border border-[var(--vade-border)] shadow-xl backdrop-blur-md'
      }`}
    >
      <span className="min-w-0 truncate">No selectable text on page {pageNumber}</span>
      <button
        type="button"
        data-testid="scanned-page-ocr-btn"
        onClick={onReviewOcr}
        className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1 text-[11px] font-medium border whitespace-nowrap ${
          isEinkDark
            ? 'border-white text-white'
            : isEinkLight
              ? 'border-black text-black'
              : nightPaper
                ? 'border-[#394656] text-slate-200 hover:bg-[#1E2630]'
                : 'border-[var(--vade-border)] text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)]'
        }`}
      >
        <span>Run OCR</span>
      </button>
      {pageNumber < totalPages && (
        <button
          type="button"
          onClick={onSkipToNextReadablePage}
          className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
            isEinkDark
              ? 'bg-white text-black border border-white'
              : isEinkLight
                ? 'bg-black text-white border border-black'
                : nightPaper
                  ? 'bg-[var(--vade-pacer-night-accent,#4DA897)] text-[#0B0E11] hover:opacity-90'
                  : 'bg-[var(--vade-accent)] text-[var(--vade-on-accent)] hover:bg-[var(--vade-accent-hover)]'
          }`}
        >
          <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Skip to Text</span>
        </button>
      )}
    </div>
  </div>
);
