import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, RefObject, SetStateAction } from 'react';
import {
  clampPdfZoom,
  computePinchZoom,
  formatZoomPercent,
} from '../lib/pdfZoom';
import {
  evaluatePageSwipe,
  type ReaderGestureMode,
} from '../lib/pdfSwipe';
import { stepSpreadPage } from '../lib/readerSpread';
import type { ReaderSelectionOverlayHandle } from '../components/reader/ReaderSelectionOverlay';

export type ReaderSwipeHint = {
  direction: 'next' | 'prev';
  targetPage: number;
} | null;

export interface UseReaderTouchAndWheelGesturesParams {
  swipeSensitivity?:number;
  pinchSensitivity?:number;
  reverse?:boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  pageContainerRef: RefObject<HTMLDivElement | null>;
  pinchBadgeRef: RefObject<HTMLDivElement | null>;
  selectionOverlayRef: RefObject<ReaderSelectionOverlayHandle | null>;
  activePointerIdRef: MutableRefObject<number | null>;
  autoInkPointerIdRef: MutableRefObject<number | null>;
  reflowModeRef: MutableRefObject<boolean>;
  scrollModeRef: MutableRefObject<'horizontal' | 'vertical'>;
  toolRef: MutableRefObject<string>;
  zoomRef: MutableRefObject<number>;
  pageNumberRef: MutableRefObject<number>;
  totalPagesRef: MutableRefObject<number>;
  effectiveTwoPageSpreadRef: MutableRefObject<boolean>;
  lastPinchEndAtRef: MutableRefObject<number>;
  lastSwipeFlipAtRef: MutableRefObject<number>;
  applyZoomKeepingFocalPoint: (nextZoom: number, focalX?: number, focalY?: number) => void;
  cancelPendingLongPress: () => void;
  cancelPendingSingleTap: () => void;
  setSwipeHint: Dispatch<SetStateAction<ReaderSwipeHint>>;
  setPageNumber: Dispatch<SetStateAction<number>>;
  reflowMode: boolean;
  scrollMode: 'horizontal' | 'vertical';
  loadError: string | null;
}

/**
 * Handles two-finger pinch-to-zoom, single-finger horizontal swipe-to-flip pages,
 * Ctrl/Cmd+Wheel zooming with focal-point preservation, and scroll cancellation of pending taps.
 */
export function useReaderTouchAndWheelGestures({
  swipeSensitivity=100,pinchSensitivity=100,reverse=false,
  scrollContainerRef,
  pageContainerRef,
  pinchBadgeRef,
  selectionOverlayRef,
  activePointerIdRef,
  autoInkPointerIdRef,
  reflowModeRef,
  scrollModeRef,
  toolRef,
  zoomRef,
  pageNumberRef,
  totalPagesRef,
  effectiveTwoPageSpreadRef,
  lastPinchEndAtRef,
  lastSwipeFlipAtRef,
  applyZoomKeepingFocalPoint,
  cancelPendingLongPress,
  cancelPendingSingleTap,
  setSwipeHint,
  setPageNumber,
  reflowMode,
  scrollMode,
  loadError,
}: UseReaderTouchAndWheelGesturesParams): void {
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let pinchRafId: number | null = null;
    let wheelCommitTimer: number | null = null;
    let wheelAccumZoom: number | null = null;
    let wheelFocalX = 0;
    let wheelFocalY = 0;

    let activePinch: {
      initialZoom: number;
      initialDistance: number;
      focalX: number;
      focalY: number;
      originX: number;
      originY: number;
      latestZoom: number;
      latestScale: number;
    } | null = null;

    let activeSwipe: {
      startX: number;
      startY: number;
      startTime: number;
      startScrollLeft: number;
    } | null = null;

    const getTouchDistance = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const applyPagePinchTransform = (
      scale: number,
      originX: number,
      originY: number,
      liveZoom: number
    ) => {
      const pageEl = pageContainerRef.current;
      if (pageEl) {
        pageEl.style.transformOrigin = `${originX}px ${originY}px`;
        pageEl.style.willChange = 'transform';
        pageEl.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
      }
      const badge = pinchBadgeRef.current;
      if (badge) {
        badge.textContent = formatZoomPercent(liveZoom);
        badge.style.opacity = '1';
      }
    };

    const clearPagePinchTransform = () => {
      if (pinchRafId !== null) {
        window.cancelAnimationFrame(pinchRafId);
        pinchRafId = null;
      }
      const pageEl = pageContainerRef.current;
      if (pageEl) {
        pageEl.style.transform = '';
        pageEl.style.transformOrigin = '';
        pageEl.style.willChange = '';
      }
      if (pinchBadgeRef.current) {
        pinchBadgeRef.current.style.opacity = '0';
      }
    };

    const getCurrentGestureMode = (): ReaderGestureMode => {
      if (reflowModeRef.current) return 'reflow';
      return scrollModeRef.current === 'vertical' ? 'vertical' : 'horizontal';
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (
        selectionOverlayRef.current?.isDragging() ||
        activePointerIdRef.current !== null ||
        autoInkPointerIdRef.current !== null
      ) {
        cancelPendingLongPress();
        cancelPendingSingleTap();
        activeSwipe = null;
        return;
      }

      if (e.touches.length >= 2) {
        cancelPendingLongPress();
        cancelPendingSingleTap();
      }

      if (e.touches.length === 2) {
        activeSwipe = null;
        setSwipeHint(null);
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = getTouchDistance(t1, t2);
        if (dist < 10) return;

        const containerRect = container.getBoundingClientRect();
        const midClientX = (t1.clientX + t2.clientX) / 2;
        const midClientY = (t1.clientY + t2.clientY) / 2;
        const focalX = midClientX - containerRect.left;
        const focalY = midClientY - containerRect.top;

        const pageEl = pageContainerRef.current;
        const pageRect = pageEl?.getBoundingClientRect();
        const originX = pageRect ? midClientX - pageRect.left : focalX;
        const originY = pageRect ? midClientY - pageRect.top : focalY;

        activePinch = {
          initialZoom: zoomRef.current,
          initialDistance: dist,
          focalX,
          focalY,
          originX,
          originY,
          latestZoom: zoomRef.current,
          latestScale: 1,
        };
        return;
      }

      if (
        e.touches.length === 1 &&
        toolRef.current === 'read' &&
        getCurrentGestureMode() === 'horizontal'
      ) {
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            'button, a, input, textarea, [role="dialog"], [role="menu"], [data-selection-handle]'
          )
        ) {
          activeSwipe = null;
          return;
        }
        if (selectionOverlayRef.current?.isActive()) {
          activeSwipe = null;
          return;
        }
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
          activeSwipe = null;
          return;
        }
        const t = e.touches[0];
        activeSwipe = {
          startX: t.clientX,
          startY: t.clientY,
          startTime: Date.now(),
          startScrollLeft: container.scrollLeft,
        };
      } else {
        activeSwipe = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      // CRITICAL Android WebView fix: block native scroll/fling gesture hijack (pointercancel)
      // during custom handle drags, 1-swipe marking, active annotation strokes, or Stylus Auto-Ink
      if (
        selectionOverlayRef.current?.isDragging() ||
        activePointerIdRef.current !== null ||
        autoInkPointerIdRef.current !== null
      ) {
        e.preventDefault();
        activeSwipe = null;
        setSwipeHint(null);
        return;
      }

      if (activePinch && e.touches.length === 2) {
        e.preventDefault();
        const dist = getTouchDistance(e.touches[0], e.touches[1]);
        const { targetZoom, previewScale } = computePinchZoom(
          activePinch.initialZoom,
          activePinch.initialDistance,
          Math.max(1,activePinch.initialDistance+(dist-activePinch.initialDistance)*pinchSensitivity/100)
        );
        activePinch.latestZoom = targetZoom;
        activePinch.latestScale = previewScale;

        if (pinchRafId === null) {
          pinchRafId = window.requestAnimationFrame(() => {
            pinchRafId = null;
            if (!activePinch) return;
            applyPagePinchTransform(
              activePinch.latestScale,
              activePinch.originX,
              activePinch.originY,
              activePinch.latestZoom
            );
          });
        }
        return;
      }

      if (
        activeSwipe &&
        getCurrentGestureMode() === 'horizontal' &&
        e.touches.length === 1 &&
        toolRef.current === 'read'
      ) {
        if (selectionOverlayRef.current?.isActive()) {
          activeSwipe = null;
          setSwipeHint(null);
          return;
        }
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
          activeSwipe = null;
          setSwipeHint(null);
          return;
        }
        const t = e.touches[0];
        const dx = t.clientX - activeSwipe.startX;
        const dy = t.clientY - activeSwipe.startY;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        if (absX * swipeSensitivity/100 > 26 && absX > absY * 1.4) {
          const dir = (dx < 0)!==reverse ? 'next' : 'prev';
          const curPage = pageNumberRef.current;
          const maxPage = totalPagesRef.current;
          const canGo = dir === 'next' ? curPage < maxPage : curPage > 1;
          const maxScrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
          const atEdge =
            zoomRef.current <= 1.02 ||
            maxScrollLeft <= 6 ||
            (dx < 0 && activeSwipe.startScrollLeft >= maxScrollLeft - 6) ||
            (dx > 0 && activeSwipe.startScrollLeft <= 6);

          if (canGo && atEdge) {
            setSwipeHint({
              direction: dir,
              targetPage: dir === 'next' ? curPage + 1 : curPage - 1,
            });
          } else {
            setSwipeHint(null);
          }
        } else {
          setSwipeHint(null);
        }
      } else if (activeSwipe) {
        activeSwipe = null;
        setSwipeHint(null);
      }
    };

    const finishPinch = () => {
      if (!activePinch) return;
      const finished = activePinch;
      activePinch = null;
      lastPinchEndAtRef.current = Date.now();
      cancelPendingSingleTap();
      const clampedNext = clampPdfZoom(finished.latestZoom);
      if (Math.abs(clampedNext - zoomRef.current) >= 0.02) {
        applyZoomKeepingFocalPoint(clampedNext, finished.focalX, finished.focalY);
      } else {
        clearPagePinchTransform();
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (activePinch && e.touches.length < 2) {
        finishPinch();
        activeSwipe = null;
        setSwipeHint(null);
        return;
      }

      if (activeSwipe && e.touches.length === 0 && e.changedTouches.length > 0) {
        const swipe = activeSwipe;
        activeSwipe = null;
        setSwipeHint(null);

        const mode = getCurrentGestureMode();
        if (mode !== 'horizontal') {
          return;
        }

        if (
          selectionOverlayRef.current?.isDragging() ||
          selectionOverlayRef.current?.isActive()
        ) {
          return;
        }
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
          return;
        }

        const t = e.changedTouches[0];
        const physical = evaluatePageSwipe({
          deltaX: (t.clientX - swipe.startX)*swipeSensitivity/100,
          deltaY: t.clientY - swipe.startY,
          durationMs: Date.now() - swipe.startTime,
          zoom: zoomRef.current,
          scrollLeft: swipe.startScrollLeft,
          scrollWidth: container.scrollWidth,
          clientWidth: container.clientWidth,
          mode,
        });

        const decision=!reverse?physical:physical==='next'?'prev':physical==='prev'?'next':physical;
        if (decision === 'next' && pageNumberRef.current < totalPagesRef.current) {
          cancelPendingSingleTap();
          lastSwipeFlipAtRef.current = Date.now();
          setPageNumber((p) =>
            stepSpreadPage(p, 1, totalPagesRef.current, effectiveTwoPageSpreadRef.current)
          );
        } else if (decision === 'prev' && pageNumberRef.current > 1) {
          cancelPendingSingleTap();
          lastSwipeFlipAtRef.current = Date.now();
          setPageNumber((p) =>
            stepSpreadPage(p, -1, totalPagesRef.current, effectiveTwoPageSpreadRef.current)
          );
        }
      }
    };

    const handleTouchCancel = () => {
      finishPinch();
      activeSwipe = null;
      setSwipeHint(null);
    };

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const containerRect = container.getBoundingClientRect();
      const pageRect = pageContainerRef.current?.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.004);
      const baseZoom = wheelAccumZoom ?? zoomRef.current;
      const nextZoom = clampPdfZoom(baseZoom * factor);
      wheelAccumZoom = nextZoom;

      wheelFocalX = e.clientX - containerRect.left;
      wheelFocalY = e.clientY - containerRect.top;
      const originX = pageRect ? e.clientX - pageRect.left : wheelFocalX;
      const originY = pageRect ? e.clientY - pageRect.top : wheelFocalY;
      const previewScale = nextZoom / Math.max(0.1, zoomRef.current);

      applyPagePinchTransform(previewScale, originX, originY, nextZoom);

      if (wheelCommitTimer !== null) {
        window.clearTimeout(wheelCommitTimer);
      }
      wheelCommitTimer = window.setTimeout(() => {
        wheelCommitTimer = null;
        const committed = wheelAccumZoom;
        wheelAccumZoom = null;
        if (committed !== null && Math.abs(committed - zoomRef.current) >= 0.02) {
          applyZoomKeepingFocalPoint(committed, wheelFocalX, wheelFocalY);
        } else {
          clearPagePinchTransform();
        }
      }, 110);
    };

    const handleContainerScroll = () => {
      cancelPendingLongPress();
      cancelPendingSingleTap();
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    container.addEventListener('touchcancel', handleTouchCancel, { passive: true });
    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('scroll', handleContainerScroll, { passive: true });

    return () => {
      if (wheelCommitTimer !== null) window.clearTimeout(wheelCommitTimer);
      clearPagePinchTransform();
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchCancel);
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('scroll', handleContainerScroll);
    };
  }, [
    swipeSensitivity,pinchSensitivity,reverse,
    activePointerIdRef,
    applyZoomKeepingFocalPoint,
    autoInkPointerIdRef,
    cancelPendingLongPress,
    cancelPendingSingleTap,
    effectiveTwoPageSpreadRef,
    lastPinchEndAtRef,
    lastSwipeFlipAtRef,
    loadError,
    pageContainerRef,
    pageNumberRef,
    pinchBadgeRef,
    reflowMode,
    reflowModeRef,
    scrollContainerRef,
    scrollMode,
    scrollModeRef,
    selectionOverlayRef,
    setPageNumber,
    setSwipeHint,
    toolRef,
    totalPagesRef,
    zoomRef,
  ]);
}
