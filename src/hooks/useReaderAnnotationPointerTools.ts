import { useEffect, useRef } from 'react';
import type {
  HighlightColor,
  PdfAnnotation,
  PdfInkPoint,
  PdfRect,
  ReaderScrollMode,
} from '../types/vade';
import {
  inkStrokeToSvgPath,
  normalizeHighlightRects,
  shouldAcceptAnnotationPointer,
} from '../lib/annotationGeometry';
import {
  extractTextForPdfRects,
  type PositionedPdfTextItem,
} from '../lib/pdfTextExtract';
import { buildStraightLineHighlightBox } from '../lib/pdfSmartViewport';
import { pushAnnotationAction, type AnnotationHistoryState } from '../lib/annotationHistory';
import { canvasToWebpBlob } from '../lib/cardImageCodec';
import type { ReaderSelectionOverlayHandle } from '../components/reader/ReaderSelectionOverlay';
import type { ReaderTool } from '../components/reader/highlightPalette';

export interface SnipDraftLike {
  blob: Blob;
  previewUrl: string;
  mimeType: string;
  sizeBytes: number;
}

export interface PageViewportLike {
  width: number;
  height: number;
  pdfWidth: number;
  pdfHeight: number;
  scale: number;
}

export interface DragBoxLike {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface UseReaderAnnotationPointerToolsOptions {
  bookId: string;
  primaryDisplayPage: number;
  tool: ReaderTool;
  toolRef: React.MutableRefObject<ReaderTool>;
  penSubTool: 'draw' | 'erase';
  highlightColor: HighlightColor;
  straightLineHighlight: boolean;
  palmRejection: boolean;
  reflowMode: boolean;
  scrollMode: ReaderScrollMode;
  pageViewport: PageViewportLike | null;
  pageContainerRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  selectionOverlayRef: React.RefObject<ReaderSelectionOverlayHandle | null>;
  pageTextItemsRef: React.MutableRefObject<PositionedPdfTextItem[]>;
  activePointerIdRef: React.MutableRefObject<number | null>;
  autoInkPointerIdRef: React.MutableRefObject<number | null>;
  activeSwipeHighlightPointerRef: React.MutableRefObject<number | null>;
  lastStylusSeenAtRef: React.MutableRefObject<number>;
  longPressOriginRef: React.MutableRefObject<{
    pointerId: number;
    clientX: number;
    clientY: number;
  } | null>;
  longPressTimerRef: React.MutableRefObject<number | null>;
  suppressNextTapUntilRef: React.MutableRefObject<number>;
  dragOriginRef: React.MutableRefObject<{ x: number; y: number } | null>;
  dragBox: DragBoxLike | null;
  setDragBox: React.Dispatch<React.SetStateAction<DragBoxLike | null>>;
  liveInkStrokeRef: React.MutableRefObject<PdfInkPoint[] | null>;
  liveInkPathRef?: React.RefObject<SVGPathElement | null>;
  setLiveInkStroke: React.Dispatch<React.SetStateAction<PdfInkPoint[] | null>>;
  erasedIdsInDragRef: React.MutableRefObject<Set<string>>;
  setIsActiveAnnotationStroke: React.Dispatch<React.SetStateAction<boolean>>;
  getRelativePoint: (e: React.PointerEvent<HTMLDivElement>) => { x: number; y: number };
  toPdfInkPoint: (pt: { x: number; y: number }, pressure: number) => PdfInkPoint | null;
  cancelPendingLongPress: () => void;
  noteStylusActivity: () => void;
  commitInkStroke: (points: PdfInkPoint[]) => void;
  tryEraseInkStrokeAt: (pdfPt: PdfInkPoint) => void;
  onAddAnnotation: (ann: PdfAnnotation) => void;
  setAnnotHistory: React.Dispatch<React.SetStateAction<AnnotationHistoryState>>;
  flashNotice: (msg: string, opts?: { canUndo?: boolean }) => void;
  handleSnipCommitted: (draft: SnipDraftLike, targetPage: number) => void;
}

/**
 * Encapsulates pointer down/move/up handlers for both Read Mode (stylus auto-ink +
 * stationary long-press word-snap selection) and active annotation overlay tools
 * (1-swipe word-snap highlight/underline, straight-line drag, freehand pen, eraser, diagram snip).
 */
export function useReaderAnnotationPointerTools(opts: UseReaderAnnotationPointerToolsOptions) {
  const {
    bookId,
    primaryDisplayPage,
    tool,
    toolRef,
    penSubTool,
    highlightColor,
    straightLineHighlight,
    palmRejection,
    reflowMode,
    scrollMode,
    pageViewport,
    pageContainerRef,
    canvasRef,
    selectionOverlayRef,
    pageTextItemsRef,
    activePointerIdRef,
    autoInkPointerIdRef,
    activeSwipeHighlightPointerRef,
    lastStylusSeenAtRef,
    longPressOriginRef,
    longPressTimerRef,
    suppressNextTapUntilRef,
    dragOriginRef,
    dragBox,
    setDragBox,
    liveInkStrokeRef,
    liveInkPathRef,
    setLiveInkStroke,
    erasedIdsInDragRef,
    setIsActiveAnnotationStroke,
    getRelativePoint,
    toPdfInkPoint,
    cancelPendingLongPress,
    noteStylusActivity,
    commitInkStroke,
    tryEraseInkStrokeAt,
    onAddAnnotation,
    setAnnotHistory,
    flashNotice,
    handleSnipCommitted,
  } = opts;

  const liveInkRafRef = useRef<number | null>(null);
  const cancelLiveInkRaf = () => {
    if (liveInkRafRef.current !== null) {
      window.cancelAnimationFrame(liveInkRafRef.current);
      liveInkRafRef.current = null;
    }
  };
  useEffect(() => cancelLiveInkRaf, []);

  const scheduleLiveInkFlush = () => {
    if (!liveInkPathRef) {
      if (liveInkStrokeRef.current) setLiveInkStroke([...liveInkStrokeRef.current]);
      return;
    }
    if (liveInkRafRef.current !== null) return;
    liveInkRafRef.current = window.requestAnimationFrame(() => {
      liveInkRafRef.current = null;
      const stroke = liveInkStrokeRef.current;
      const el = liveInkPathRef.current;
      if (!el || !stroke || !pageViewport) return;
      el.setAttribute(
        'd',
        stroke.length >= 2
          ? inkStrokeToSvgPath(stroke, pageViewport.pdfHeight, pageViewport.scale)
          : ''
      );
    });
  };

  const handlePageSurfacePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool !== 'read' || !pageViewport) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, [data-selection-handle]')) return;

    const gate = shouldAcceptAnnotationPointer({
      pointerType: e.pointerType,
      tool: 'read',
      palmRejectionEnabled: palmRejection,
      lastStylusSeenAt: lastStylusSeenAtRef.current,
      nowMs: Date.now(),
      contactWidth: e.width,
      contactHeight: e.height,
    });
    if (gate.accept && gate.autoInk) {
      cancelPendingLongPress();
      noteStylusActivity();

      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or already-ended pointer id
      }
      autoInkPointerIdRef.current = e.pointerId;
      setIsActiveAnnotationStroke(true);
      const pt = getRelativePoint(e);
      const pdfPt = toPdfInkPoint(pt, e.pressure);
      if (pdfPt) {
        const stroke = [pdfPt];
        liveInkStrokeRef.current = stroke;
        setLiveInkStroke(stroke);
      }
      return;
    }

    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (reflowMode || scrollMode === 'vertical') return;
    cancelPendingLongPress();
    const pointerId = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;
    longPressOriginRef.current = { pointerId, clientX: startX, clientY: startY };
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTimerRef.current = null;
      const origin = longPressOriginRef.current;
      longPressOriginRef.current = null;
      if (!origin || origin.pointerId !== pointerId) return;
      if (toolRef.current !== 'read') return;
      const pageRect = pageContainerRef.current?.getBoundingClientRect();
      if (!pageRect || pageRect.width <= 0) return;
      if (
        selectionOverlayRef.current?.startLongPressWordSelection(
          origin.pointerId,
          origin.clientX,
          origin.clientY,
          pageRect
        )
      ) {
        window.getSelection()?.removeAllRanges();
        suppressNextTapUntilRef.current = Date.now() + 650;
      }
    }, 200);
  };

  const handlePageSurfacePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const lp = longPressOriginRef.current;
    if (lp && lp.pointerId === e.pointerId) {
      if (Math.hypot(e.clientX - lp.clientX, e.clientY - lp.clientY) > 10) {
        cancelPendingLongPress();
      }
    }

    if (autoInkPointerIdRef.current === e.pointerId && liveInkStrokeRef.current) {
      e.preventDefault();
      const pt = getRelativePoint(e);
      const pdfPt = toPdfInkPoint(pt, e.pressure);
      if (!pdfPt) return;
      const prev = liveInkStrokeRef.current;
      const last = prev[prev.length - 1];
      if (Math.hypot(pdfPt.x - last.x, pdfPt.y - last.y) >= 0.8) {
        prev.push(pdfPt);
        scheduleLiveInkFlush();
      }
    }
  };

  const handlePageSurfacePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (longPressOriginRef.current?.pointerId === e.pointerId) {
      cancelPendingLongPress();
    }
    if (autoInkPointerIdRef.current === e.pointerId) {
      autoInkPointerIdRef.current = null;
      setIsActiveAnnotationStroke(false);
      cancelLiveInkRaf();
      const stroke = liveInkStrokeRef.current;
      liveInkStrokeRef.current = null;
      setLiveInkStroke(null);
      if (stroke && stroke.length >= 2) {
        commitInkStroke(stroke);
      }
    }
  };

  const handleOverlayPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool === 'read' || !pageViewport) return;

    const gate = shouldAcceptAnnotationPointer({
      pointerType: e.pointerType,
      tool,
      palmRejectionEnabled: palmRejection,
      lastStylusSeenAt: lastStylusSeenAtRef.current,
      nowMs: Date.now(),
      contactWidth: e.width,
      contactHeight: e.height,
    });

    if (gate.isStylus) {
      noteStylusActivity();
    }
    if (!gate.accept) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic or already-ended pointer id
    }
    activePointerIdRef.current = e.pointerId;
    setIsActiveAnnotationStroke(true);

    if ((tool === 'highlight' && !straightLineHighlight) || tool === 'underline') {
      const pageRect = pageContainerRef.current?.getBoundingClientRect();
      if (
        pageRect &&
        selectionOverlayRef.current?.startSwipeSelection(
          tool,
          e.pointerId,
          e.clientX,
          e.clientY,
          pageRect
        )
      ) {
        activeSwipeHighlightPointerRef.current = e.pointerId;
        return;
      }
    }

    const pt = getRelativePoint(e);

    if (tool === 'pen') {
      const pdfPt = toPdfInkPoint(pt, e.pressure);
      if (penSubTool === 'erase') {
        erasedIdsInDragRef.current = new Set();
        if (pdfPt) tryEraseInkStrokeAt(pdfPt);
        return;
      }
      if (pdfPt) {
        const stroke = [pdfPt];
        liveInkStrokeRef.current = stroke;
        setLiveInkStroke(stroke);
      }
      return;
    }

    dragOriginRef.current = pt;
    if (tool === 'highlight' && straightLineHighlight) {
      const box = buildStraightLineHighlightBox({
        startX: pt.x,
        startY: pt.y,
        currentX: pt.x,
        lineHeightPx: 18,
      });
      setDragBox({ x1: box.x, y1: box.y, x2: box.x + box.width, y2: box.y + box.height });
    } else {
      setDragBox({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
    }
  };

  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;

    if (activeSwipeHighlightPointerRef.current === e.pointerId) {
      selectionOverlayRef.current?.updateSwipeSelection(e.pointerId, e.clientX, e.clientY);
      return;
    }

    const pt = getRelativePoint(e);

    if (tool === 'pen') {
      const pdfPt = toPdfInkPoint(pt, e.pressure);
      if (penSubTool === 'erase') {
        if (pdfPt) tryEraseInkStrokeAt(pdfPt);
        return;
      }
      if (!liveInkStrokeRef.current || !pdfPt) return;
      const prev = liveInkStrokeRef.current;
      const last = prev[prev.length - 1];
      if (Math.hypot(pdfPt.x - last.x, pdfPt.y - last.y) >= 0.8) {
        prev.push(pdfPt);
        scheduleLiveInkFlush();
      }
      return;
    }

    if (!dragOriginRef.current) return;
    if (tool === 'highlight' && straightLineHighlight) {
      const box = buildStraightLineHighlightBox({
        startX: dragOriginRef.current.x,
        startY: dragOriginRef.current.y,
        currentX: pt.x,
        lineHeightPx: 18,
      });
      setDragBox({
        x1: box.x,
        y1: box.y,
        x2: box.x + box.width,
        y2: box.y + box.height,
      });
      return;
    }
    setDragBox({
      x1: dragOriginRef.current.x,
      y1: dragOriginRef.current.y,
      x2: pt.x,
      y2: pt.y,
    });
  };

  const handleOverlayPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    setIsActiveAnnotationStroke(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (activeSwipeHighlightPointerRef.current === e.pointerId) {
      activeSwipeHighlightPointerRef.current = null;
      selectionOverlayRef.current?.finishSwipeSelection(e.pointerId);
      return;
    }

    if (tool === 'pen') {
      if (penSubTool === 'erase') {
        if (erasedIdsInDragRef.current.size > 0) {
          flashNotice(
            `Erased ${erasedIdsInDragRef.current.size} pen stroke${erasedIdsInDragRef.current.size === 1 ? '' : 's'}`
          );
        }
        erasedIdsInDragRef.current = new Set();
        return;
      }
      cancelLiveInkRaf();
      const stroke = liveInkStrokeRef.current;
      liveInkStrokeRef.current = null;
      setLiveInkStroke(null);
      if (stroke && stroke.length >= 2) {
        commitInkStroke(stroke);
      }
      return;
    }

    if (!dragBox || !pageViewport) {
      dragOriginRef.current = null;
      setDragBox(null);
      return;
    }

    const left = Math.min(dragBox.x1, dragBox.x2);
    const right = Math.max(dragBox.x1, dragBox.x2);
    const top = Math.min(dragBox.y1, dragBox.y2);
    const bottom = Math.max(dragBox.y1, dragBox.y2);
    const w = right - left;
    const h = bottom - top;

    dragOriginRef.current = null;
    setDragBox(null);

    if (w < 14) return;
    if (tool === 'snip' && h < 8) return;

    if (tool === 'highlight' || tool === 'underline') {
      const effectiveTop = h < 14 ? Math.max(0, (top + bottom) / 2 - 9) : top;
      const effectiveBottom = h < 14 ? Math.min(pageViewport.height, (top + bottom) / 2 + 9) : bottom;
      const pdfRect: PdfRect = {
        x1: left / pageViewport.scale,
        x2: right / pageViewport.scale,
        y1: pageViewport.pdfHeight - effectiveBottom / pageViewport.scale,
        y2: pageViewport.pdfHeight - effectiveTop / pageViewport.scale,
      };
      const extractedText = extractTextForPdfRects(pageTextItemsRef.current, [pdfRect]);
      const newAnn: PdfAnnotation = {
        id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        bookId,
        pageNumber: primaryDisplayPage,
        kind: tool,
        color: highlightColor,
        rects: normalizeHighlightRects([pdfRect]),
        selectedText: extractedText || undefined,
        createdAt: Date.now(),
        syncedToPdf: false,
        source: 'vade',
      };
      onAddAnnotation(newAnn);
      setAnnotHistory((prev) => pushAnnotationAction(prev, { type: 'add', ann: newAnn }));
      flashNotice(
        tool === 'underline'
          ? extractedText
            ? 'Underline saved with captured text'
            : 'Underline added to page (ready to embed into PDF)'
          : extractedText
            ? 'Highlight saved with captured text'
            : 'Highlight added to page (ready to embed into PDF)',
        { canUndo: true }
      );
    } else if (tool === 'snip' && canvasRef.current) {
      const srcCanvas = canvasRef.current;
      const dprX = srcCanvas.width / pageViewport.width;
      const dprY = srcCanvas.height / pageViewport.height;
      const cropCanvas = document.createElement('canvas');
      cropCanvas.width = Math.max(1, Math.round(w * dprX));
      cropCanvas.height = Math.max(1, Math.round(h * dprY));
      const cctx = cropCanvas.getContext('2d');
      if (cctx) {
        cctx.drawImage(
          srcCanvas,
          left * dprX,
          top * dprY,
          w * dprX,
          h * dprY,
          0,
          0,
          cropCanvas.width,
          cropCanvas.height
        );
        void canvasToWebpBlob(cropCanvas, 0.85).then(({ blob, mimeType }) => {
          const previewUrl = URL.createObjectURL(blob);
          handleSnipCommitted(
            {
              blob,
              previewUrl,
              mimeType,
              sizeBytes: blob.size,
            },
            primaryDisplayPage
          );
        });
      }
    }
  };

  return {
    handlePageSurfacePointerDown,
    handlePageSurfacePointerMove,
    handlePageSurfacePointerUp,
    handleOverlayPointerDown,
    handleOverlayPointerMove,
    handleOverlayPointerUp,
  };
}
