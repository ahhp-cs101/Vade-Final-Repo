import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import type { ActiveLinkLanding, PdfPageViewport } from './usePdfDocumentLifecycle';
import { isStrictEinkActiveInDom } from '../lib/displayTheme';
import {
  pdfTopYToFraction,
  popJumpHistory,
  pushJumpHistory,
  resolveNamedAction,
  type PdfInternalLink,
  type PdfJumpHistoryEntry,
} from '../lib/pdfInternalLinks';

// The lifecycle consumes landing coordinates while rendering a destination page.
export function useLinkLanding() {
  const [activeLinkLanding, setActiveLinkLanding] = useState<ActiveLinkLanding | null>(null);
  const activeLinkLandingRef = useRef(activeLinkLanding);
  activeLinkLandingRef.current = activeLinkLanding;
  return { activeLinkLanding, activeLinkLandingRef, setActiveLinkLanding };
}

interface NavigationOptions {
  bookId: string;
  topicTitle?: string;
  pageNumberRef: MutableRefObject<number>;
  totalPagesRef: MutableRefObject<number>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  pendingScrollRestoreRef: MutableRefObject<{ scrollLeft: number; scrollTop: number } | null>;
  ignoreScrollHideUntilRef: MutableRefObject<number>;
  landing: ReturnType<typeof useLinkLanding>;
  pageViewport: PdfPageViewport | null;
  isEinkReader: boolean;
  setHeadingMarkerFrac: (fraction: number) => void;
  setMarkerDismissed: (dismissed: boolean) => void;
  setPageNumber: (page: number) => void;
  keepChromeAwake: () => void;
  flashNotice: (message: string) => void;
}

export function useReaderNavigation({
  bookId, topicTitle, pageNumberRef, totalPagesRef, scrollContainerRef,
  pendingScrollRestoreRef, ignoreScrollHideUntilRef, pageViewport, isEinkReader,
  landing: { activeLinkLandingRef, setActiveLinkLanding },
  setHeadingMarkerFrac, setMarkerDismissed, setPageNumber, keepChromeAwake, flashNotice,
}: NavigationOptions) {
  const [jumpHistory, setJumpHistory] = useState<PdfJumpHistoryEntry[]>([]);
  const jumpHistoryRef = useRef<PdfJumpHistoryEntry[]>([]);
  jumpHistoryRef.current = jumpHistory;

  const land = useCallback((target: ActiveLinkLanding | null) => {
    activeLinkLandingRef.current = target;
    setActiveLinkLanding(target);
  }, [activeLinkLandingRef, setActiveLinkLanding]);

  useEffect(() => {
    setJumpHistory([]);
    land(null);
  }, [bookId, land]);

  const jumpToCitation = useCallback((targetPage: number) => {
    const pageNumber = pageNumberRef.current;
    setJumpHistory(prev => pushJumpHistory(prev, {
      pageNumber, scrollTop: 0, scrollLeft: 0, fromLabel: `p. ${pageNumber}`,
    }));
    setPageNumber(targetPage);
    keepChromeAwake();
  }, [pageNumberRef, setPageNumber, keepChromeAwake]);

  const handleJumpBack = useCallback(() => {
    const { entry, nextStack } = popJumpHistory(jumpHistoryRef.current);
    if (!entry) return false;
    setJumpHistory(nextStack);
    land(null);
    pendingScrollRestoreRef.current = {
      scrollLeft: entry.scrollLeft,
      scrollTop: entry.scrollTop,
    };
    keepChromeAwake();
    if (entry.pageNumber === pageNumberRef.current && scrollContainerRef.current) {
      const targetScroll = pendingScrollRestoreRef.current;
      pendingScrollRestoreRef.current = null;
      ignoreScrollHideUntilRef.current = Date.now() + 600;
      scrollContainerRef.current.scrollTo({
        top: targetScroll.scrollTop,
        left: targetScroll.scrollLeft,
        behavior: isEinkReader && isStrictEinkActiveInDom() ? 'auto' : 'smooth',
      });
    } else {
      setPageNumber(entry.pageNumber);
    }
    flashNotice(`Returned to p. ${entry.pageNumber}`);
    return true;
  }, [flashNotice, isEinkReader, keepChromeAwake, land, pageNumberRef, scrollContainerRef,
      pendingScrollRestoreRef, ignoreScrollHideUntilRef, setPageNumber]);

  const handleActivatePdfLink = useCallback(
    (link: PdfInternalLink) => {
      const currentPg = pageNumberRef.current;
      const maxPages = totalPagesRef.current;
      const container = scrollContainerRef.current;
      const originEntry: PdfJumpHistoryEntry = {
        pageNumber: currentPg,
        scrollTop: container?.scrollTop ?? 0,
        scrollLeft: container?.scrollLeft ?? 0,
        fromLabel: topicTitle,
      };

      if (link.kind === 'named_action' && link.namedAction) {
        const resolved = resolveNamedAction(link.namedAction, currentPg, maxPages);
        if (!resolved) return;
        if (resolved.type === 'back') {
          handleJumpBack();
          return;
        }
        if (resolved.pageNumber !== currentPg) {
          if (link.namedAction === 'FirstPage' || link.namedAction === 'LastPage') {
            setJumpHistory((prev) => pushJumpHistory(prev, originEntry));
          }
          land(null);
          setPageNumber(resolved.pageNumber);
          keepChromeAwake();
        }
        return;
      }

      if (link.kind === 'internal' && typeof link.targetPage === 'number') {
        const target = Math.max(1, Math.min(maxPages, link.targetPage));
        setJumpHistory((prev) => pushJumpHistory(prev, originEntry));
        setMarkerDismissed(false);
        keepChromeAwake();

        const hasExplicitY =
          typeof link.destTopPdfY === 'number' || typeof link.targetYFraction === 'number';
        const landing = hasExplicitY
          ? {
              pageNumber: target,
              destTopPdfY: link.destTopPdfY,
              yFraction: link.targetYFraction,
              label: `Linked destination · p. ${target}`,
              nonce: Date.now(),
            }
          : null;

        land(landing);

        if (target === currentPg) {
          if (landing && pageViewport && container) {
            const frac =
              pdfTopYToFraction(landing.destTopPdfY, pageViewport.pdfHeight) ??
              landing.yFraction ??
              0;
            setHeadingMarkerFrac(frac);
            ignoreScrollHideUntilRef.current = Date.now() + 750;
            container.scrollTo({
              top: Math.max(0, frac * pageViewport.height - 36),
              behavior: isEinkReader && isStrictEinkActiveInDom() ? 'auto' : 'smooth',
            });
          }
          flashNotice(`Jumped within p. ${target}`);
        } else {
          if (!landing) {
            pendingScrollRestoreRef.current = { scrollLeft: 0, scrollTop: 0 };
          }
          setPageNumber(target);
          flashNotice(`Jumped to p. ${target} (from p. ${currentPg})`);
        }
      }
    },
    [
      topicTitle,
      flashNotice,
      handleJumpBack,
      isEinkReader,
      keepChromeAwake,
      pageViewport,
      setHeadingMarkerFrac, setMarkerDismissed, setPageNumber, land, pageNumberRef,
      totalPagesRef, scrollContainerRef, pendingScrollRestoreRef, ignoreScrollHideUntilRef,
    ]
  );

  return { jumpHistory, handleJumpBack, handleActivatePdfLink, jumpToCitation };
}
