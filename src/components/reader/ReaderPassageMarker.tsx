import type { ActiveLinkLanding, PdfPageViewport } from '../../hooks/usePdfDocumentLifecycle';
import { X } from 'lucide-react';

interface ReaderPassageMarkerProps {
  headingMarkerFrac: number | null;
  markerDismissed: boolean;
  displayPageViewport: PdfPageViewport | null;
  activeLinkLanding: ActiveLinkLanding | null;
  pageNumber: number;
  initialPage: number;
  targetYFraction: number | undefined;
  targetPassageLabel: string | undefined;
  setMarkerDismissed: React.Dispatch<React.SetStateAction<boolean>>;
}

export function ReaderPassageMarker({
  headingMarkerFrac,
  markerDismissed,
  displayPageViewport,
  activeLinkLanding,
  pageNumber,
  initialPage,
  targetYFraction,
  targetPassageLabel,
  setMarkerDismissed,
}: ReaderPassageMarkerProps) {
  if (headingMarkerFrac === null || markerDismissed || !displayPageViewport) return null;
  const isLinkLanding = activeLinkLanding !== null && activeLinkLanding.pageNumber === pageNumber;
  const isTargetedPassage =
    isLinkLanding || (pageNumber === initialPage && typeof targetYFraction === 'number');
  const cueLabel = isLinkLanding
    ? activeLinkLanding.label
    : isTargetedPassage && targetPassageLabel
      ? targetPassageLabel
      : 'Section start';
  return (
    <div
      data-testid="pdf-passage-marker"
      className="pointer-events-none absolute left-0 right-0 z-10 border-t border-dashed border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white"
      style={{ top: `${headingMarkerFrac * displayPageViewport.height}px` }}
    >
      {isTargetedPassage && (
        <div
          aria-hidden="true"
          className="w-full h-20 bg-[var(--vade-accent-soft)] eink:bg-transparent eink-dark:bg-transparent"
        />
      )}
      <span
        aria-hidden="true"
        className="absolute left-0 top-0.5 w-[3px] h-6 rounded-r-full bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white"
      />
      <button
        type="button"
        onClick={() => setMarkerDismissed(true)}
        aria-label={`Dismiss ${cueLabel} indicator`}
        className="pointer-events-auto absolute right-1.5 bottom-full mb-1 inline-flex items-center gap-1 px-3 py-1 rounded bg-white/95 dark:bg-[#0E1318]/95 eink:bg-white eink-dark:bg-black border border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white text-[10px] font-medium tracking-wide text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shadow-xs whitespace-nowrap"
      >
        <span>{cueLabel}</span>
        <X className="w-2.5 h-2.5 opacity-75" aria-hidden="true" />
      </button>
    </div>
  );
}
