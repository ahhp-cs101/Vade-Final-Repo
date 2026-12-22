import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  BookOpen,
  Eye,
  Layers,
  Loader2,
  Minus,
  NotebookPen,
  PenTool,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import type { ReaderPaperMode } from '../../types/vade';
import type { ReflowMediaKind, ReflowPdfRect } from '../../lib/pdfReflowEngine';
import { renderPdfPageRegionDataUrl } from '../../lib/pdfReaderEngine';
import { useBackHandler } from '../../lib/backNavigation';
import { useDialogFocus } from '../../lib/focusManagement';
import { useScrollLock } from '../../lib/scrollLock';
import {
  clampUnit,
  compositeImageWithInk,
  INK_COLORS,
  normalizeInkPressure,
  renderInkStrokesToContext,
  type InkStroke,
} from '../../lib/lightboxInk';

export interface ActiveReflowLightboxMedia {
  mode: 'crop' | 'full-page';
  pageNumber: number;
  totalPages: number;
  kind: ReflowMediaKind | 'page';
  title: string;
  caption?: string;
  previewUrl?: string;
  pdfRect?: ReflowPdfRect;
}

interface ReaderMediaLightboxProps {
  media: ActiveReflowLightboxMedia;
  pdfDoc: PDFDocumentProxy;
  paperMode: ReaderPaperMode;
  cachedFullPageUrl?: string;
  onCacheFullPageUrl?: (pageNumber: number, dataUrl: string) => void;
  onClose: () => void;
  onOpenInPageView?: (pageNumber: number) => void;
  onSendCropToStudyNote?: (imageUrl: string) => void;
  onCreateOcclusionFromCrop?: (imageUrl: string) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEPS = [1, 1.5, 2, 2.5, 3, 4];

export const ReaderMediaLightbox: React.FC<ReaderMediaLightboxProps> = ({
  media,
  pdfDoc,
  paperMode,
  cachedFullPageUrl,
  onCacheFullPageUrl,
  onClose,
  onOpenInPageView,
  onSendCropToStudyNote,
  onCreateOcclusionFromCrop,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    scrollLeft: number;
    scrollTop: number;
    moved: boolean;
  } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const lastTapAtRef = useRef<number>(0);
  const zoomRef = useRef<number>(1);
  const baseWidthRef = useRef<number | null>(null);
  const pendingScrollRef = useRef<{
    fracX: number;
    fracY: number;
    viewX: number;
    viewY: number;
  } | null>(null);

  const [hiResUrl, setHiResUrl] = useState<string | null>(() =>
    media.mode === 'full-page' && cachedFullPageUrl ? cachedFullPageUrl : null
  );
  const [loadingHiRes, setLoadingHiRes] = useState<boolean>(
    !(media.mode === 'full-page' && cachedFullPageUrl)
  );
  const [renderError, setRenderError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [zoom, setZoom] = useState<number>(1);
  const [baseSize, setBaseSize] = useState<{ width: number; height: number } | null>(null);
  const [showOriginalColors, setShowOriginalColors] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [drawMode, setDrawMode] = useState<boolean>(false);
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [inkStrokes, setInkStrokes] = useState<InkStroke[]>([]);
  const inkCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeStrokeRef = useRef<InkStroke | null>(null);
  const inkStrokesRef = useRef<InkStroke[]>([]);
  inkStrokesRef.current = inkStrokes;

  const paintInkCanvas = useCallback((strokesToDraw: ReadonlyArray<InkStroke>) => {
    const canvas = inkCanvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const rect = img.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width));
    const cssH = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    renderInkStrokesToContext(ctx, strokesToDraw, cssW, cssH, 1);
  }, []);

  useEffect(() => {
    paintInkCanvas(inkStrokes);
  }, [inkStrokes, zoom, baseSize, paintInkCanvas]);

  useEffect(() => {
    setInkStrokes([]);
    activeStrokeRef.current = null;
    setDrawMode(false);
  }, [media.pageNumber, media.title, media.mode]);

  const handleInkPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawMode) return;
    e.stopPropagation();
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const stroke: InkStroke = {
      id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      color: inkColor,
      widthPx: e.pointerType === 'pen' ? 2.4 : 3,
      points: [
        {
          x: clampUnit((e.clientX - rect.left) / rect.width),
          y: clampUnit((e.clientY - rect.top) / rect.height),
          pressure: normalizeInkPressure(e.pressure, e.pointerType),
        },
      ],
    };
    activeStrokeRef.current = stroke;
    paintInkCanvas([...inkStrokesRef.current, stroke]);
  };

  const handleInkPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const active = activeStrokeRef.current;
    if (!drawMode || !active) return;
    e.stopPropagation();
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    active.points.push({
      x: clampUnit((e.clientX - rect.left) / rect.width),
      y: clampUnit((e.clientY - rect.top) / rect.height),
      pressure: normalizeInkPressure(e.pressure, e.pointerType),
    });
    paintInkCanvas([...inkStrokesRef.current, active]);
  };

  const finishInkStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const active = activeStrokeRef.current;
    if (!active) return;
    e.stopPropagation();
    activeStrokeRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
    setInkStrokes((prev) => [...prev, active]);
  };

  const exportImageWithInk = (fallbackUrl: string): string => {
    if (inkStrokes.length === 0 || !imgRef.current) return fallbackUrl;
    return compositeImageWithInk(imgRef.current, inkStrokes, fallbackUrl);
  };

  zoomRef.current = zoom;
  baseWidthRef.current = baseSize?.width ?? null;

  const isEinkLight = paperMode === 'eink';
  const isEinkDark = paperMode === 'eink-dark';
  const isEink = isEinkLight || isEinkDark;
  const isNight = paperMode === 'night';
  const hasPaperFilter = isNight || isEink;

  const clampZoom = useCallback((next: number) => {
    return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(next * 100) / 100));
  }, []);

  /**
   * Computes the exact fitted 100% display size of the image inside the viewport
   * so zooming scales linearly (100% -> 150% -> 200% -> 300% -> 400%) on both
   * narrow mobile screens and wide desktop monitors without flexbox shrink bugs.
   */
  const measureFittedBaseSize = useCallback(() => {
    const vp = viewportRef.current;
    const img = imgRef.current;
    if (!vp || !img || !img.naturalWidth || !img.naturalHeight) return null;

    const styles = window.getComputedStyle(vp);
    const padX =
      (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
    const padY =
      (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
    const availW = Math.max(120, Math.min(960, vp.clientWidth - padX - 2));
    const availH = Math.max(120, vp.clientHeight - padY - 2);

    const scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight, 1);
    const fittedW = Math.max(120, Math.round(img.naturalWidth * scale));
    const fittedH = Math.max(80, Math.round(img.naturalHeight * scale));
    return { width: fittedW, height: fittedH };
  }, []);

  const refreshBaseSize = useCallback(() => {
    const measured = measureFittedBaseSize();
    if (measured) {
      baseWidthRef.current = measured.width;
      setBaseSize(measured);
    }
  }, [measureFittedBaseSize]);

  const applyZoom = useCallback(
    (nextRaw: number, focalClientX?: number, focalClientY?: number) => {
      const prevZoom = zoomRef.current;
      const nextZoom = clampZoom(nextRaw);
      if (Math.abs(nextZoom - prevZoom) < 0.005) return;

      if (!baseWidthRef.current) {
        const measured = measureFittedBaseSize();
        if (measured) {
          baseWidthRef.current = measured.width;
          setBaseSize(measured);
        }
      }

      const vp = viewportRef.current;
      const img = imgRef.current;
      if (vp && img && nextZoom > 1.01) {
        const vpRect = vp.getBoundingClientRect();
        const imgRect = img.getBoundingClientRect();
        const viewX =
          typeof focalClientX === 'number' ? focalClientX - vpRect.left : vpRect.width / 2;
        const viewY =
          typeof focalClientY === 'number' ? focalClientY - vpRect.top : vpRect.height / 2;
        const focalClientPosX = vpRect.left + viewX;
        const focalClientPosY = vpRect.top + viewY;

        const fracX =
          imgRect.width > 0
            ? Math.max(0, Math.min(1, (focalClientPosX - imgRect.left) / imgRect.width))
            : 0.5;
        const fracY =
          imgRect.height > 0
            ? Math.max(0, Math.min(1, (focalClientPosY - imgRect.top) / imgRect.height))
            : 0.5;
        pendingScrollRef.current = { fracX, fracY, viewX, viewY };
      } else {
        pendingScrollRef.current = null;
      }

      zoomRef.current = nextZoom;
      setZoom(nextZoom);
    },
    [clampZoom, measureFittedBaseSize]
  );

  const stepZoom = useCallback(
    (direction: -1 | 1) => {
      const prev = zoomRef.current;
      if (direction > 0) {
        const nextStep = ZOOM_STEPS.find((s) => s > prev + 0.05);
        applyZoom(nextStep ?? MAX_ZOOM);
      } else {
        const prevSteps = ZOOM_STEPS.filter((s) => s < prev - 0.05);
        applyZoom(prevSteps.length > 0 ? prevSteps[prevSteps.length - 1] : MIN_ZOOM);
      }
    },
    [applyZoom]
  );

  // Apply focal-point scroll preservation immediately after zoom layout updates
  useEffect(() => {
    const vp = viewportRef.current;
    const img = imgRef.current;
    if (!vp) return;
    if (zoom <= 1.01) {
      pendingScrollRef.current = null;
      vp.scrollLeft = 0;
      vp.scrollTop = 0;
      return;
    }
    const target = pendingScrollRef.current;
    if (!target || !img) return;
    pendingScrollRef.current = null;

    const rafId = window.requestAnimationFrame(() => {
      const curVp = viewportRef.current;
      const curImg = imgRef.current;
      if (!curVp || !curImg) return;
      const vpRect = curVp.getBoundingClientRect();
      const imgRect = curImg.getBoundingClientRect();
      const desiredLeft =
        curVp.scrollLeft + (imgRect.left - vpRect.left) + target.fracX * imgRect.width - target.viewX;
      const desiredTop =
        curVp.scrollTop + (imgRect.top - vpRect.top) + target.fracY * imgRect.height - target.viewY;
      curVp.scrollLeft = Math.max(0, desiredLeft);
      curVp.scrollTop = Math.max(0, desiredTop);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [zoom, baseSize]);

  // Reset zoom and re-measure fitted base size when media changes
  useEffect(() => {
    setZoom(1);
    zoomRef.current = 1;
    setBaseSize(null);
    baseWidthRef.current = null;
  }, [media.mode, media.pageNumber, media.pdfRect]);

  // Track viewport resizes (e.g., phone rotation) so 100% fitted base size stays accurate
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      refreshBaseSize();
    });
    ro.observe(vp);
    return () => ro.disconnect();
  }, [refreshBaseSize]);

  // Load on-demand high-DPI crop or full original page render
  useEffect(() => {
    if (media.mode === 'full-page' && cachedFullPageUrl && retryNonce === 0) {
      setHiResUrl(cachedFullPageUrl);
      setLoadingHiRes(false);
      setRenderError(null);
      return;
    }

    let cancelled = false;
    setLoadingHiRes(true);
    setRenderError(null);

    void (async () => {
      try {
        const rendered = await renderPdfPageRegionDataUrl(pdfDoc, media.pageNumber, {
          pdfRect: media.mode === 'crop' ? media.pdfRect : undefined,
          desiredScale: media.mode === 'crop' ? 2.75 : 2.1,
        });
        if (cancelled) return;
        setHiResUrl(rendered.dataUrl);
        setImgFailed(false);
        if (media.mode === 'full-page' && onCacheFullPageUrl) {
          onCacheFullPageUrl(media.pageNumber, rendered.dataUrl);
        }
      } catch (err) {
        if (cancelled) return;
        setRenderError(
          err instanceof Error ? err.message : 'Unable to render high-resolution preview.'
        );
      } finally {
        if (!cancelled) {
          setLoadingHiRes(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    pdfDoc,
    media.mode,
    media.pageNumber,
    media.pdfRect,
    cachedFullPageUrl,
    onCacheFullPageUrl,
    retryNonce,
  ]);

  useScrollLock(true);
  useDialogFocus(true, { containerRef: dialogRef });

  // Android hardware back & Escape close the lightbox without exiting the PDF reader
  useBackHandler(
    () => {
      onClose();
      return true;
    },
    true,
    { dismissOnEscape: true }
  );

  // Keyboard shortcuts (+, -, 0)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        stepZoom(1);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        stepZoom(-1);
      } else if (e.key === '0') {
        e.preventDefault();
        applyZoom(1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [applyZoom, stepZoom]);

  // Non-passive native wheel & two-finger pinch listeners so browsers/WebViews
  // never swallow preventDefault() or fight lightbox pinch zoom
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        applyZoom(zoomRef.current + delta, e.clientX, e.clientY);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartRef.current = { dist: Math.max(1, dist), zoom: zoomRef.current };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartRef.current) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const scaleRatio = dist / pinchStartRef.current.dist;
        applyZoom(pinchStartRef.current.zoom * scaleRatio, midX, midY);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchStartRef.current = null;
      }
    };

    vp.addEventListener('wheel', onWheel, { passive: false });
    vp.addEventListener('touchstart', onTouchStart, { passive: true });
    vp.addEventListener('touchmove', onTouchMove, { passive: false });
    vp.addEventListener('touchend', onTouchEnd, { passive: true });
    vp.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      vp.removeEventListener('wheel', onWheel);
      vp.removeEventListener('touchstart', onTouchStart);
      vp.removeEventListener('touchmove', onTouchMove);
      vp.removeEventListener('touchend', onTouchEnd);
      vp.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [applyZoom]);

  const activeImageSrc = hiResUrl ?? media.previewUrl ?? null;

  const imageFilterClass = showOriginalColors
    ? ''
    : isEinkDark
    ? 'vade-pdf-eink-dark-paper'
    : isEinkLight
    ? 'vade-pdf-eink-paper'
    : isNight
    ? 'vade-pdf-night-paper'
    : '';

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (dragStartRef.current?.moved) return;
    const now = Date.now();
    if (now - lastTapAtRef.current <= 320) {
      lastTapAtRef.current = 0;
      if (zoomRef.current > 1.15) {
        applyZoom(1);
      } else {
        applyZoom(2, e.clientX, e.clientY);
      }
    } else {
      lastTapAtRef.current = now;
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomRef.current <= 1.01 || !viewportRef.current) return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: viewportRef.current.scrollLeft,
      scrollTop: viewportRef.current.scrollTop,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragStartRef.current || !viewportRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragStartRef.current.moved = true;
    }
    viewportRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
    viewportRef.current.scrollTop = dragStartRef.current.scrollTop - dy;
  };

  const handleMouseUp = () => {
    const start = dragStartRef.current;
    setIsDragging(false);
    if (start) {
      window.setTimeout(() => {
        if (dragStartRef.current === start) {
          dragStartRef.current = null;
        }
      }, 0);
    }
  };

  const isZoomed = zoom > 1.01;
  const fallbackBaseW =
    baseSize?.width ??
    (viewportRef.current ? Math.max(200, viewportRef.current.clientWidth - 32) : 320);
  const zoomedWidthPx = Math.round(fallbackBaseW * zoom);

  const chromeBarClass = isEinkDark
    ? 'bg-black text-white border-white'
    : isEinkLight
    ? 'bg-white text-black border-black'
    : isNight
    ? 'bg-[#11161C]/95 text-[#E4EAF0] border-[#26303B] backdrop-blur-md'
    : 'bg-white/95 text-slate-900 border-slate-200 backdrop-blur-md';

  const backdropClass = isEinkDark
    ? 'bg-black'
    : isEinkLight
    ? 'bg-white'
    : isNight
    ? 'bg-[#090C10]/94'
    : 'bg-slate-950/75 backdrop-blur-xs';

  const subtleBtnClass = isEinkDark
    ? 'border border-white text-white hover:bg-white hover:text-black'
    : isEinkLight
    ? 'border border-black text-black hover:bg-black hover:text-white'
    : isNight
    ? 'border border-[#2B3540] text-slate-200 hover:bg-[#1D252F]'
    : 'border border-slate-200 text-slate-700 hover:bg-slate-100';

  const primaryBtnClass = isEinkDark
    ? 'bg-white text-black border border-white'
    : isEinkLight
    ? 'bg-black text-white border border-black'
    : isNight
    ? 'bg-[var(--vade-pacer-night-accent,#4DA897)] text-[#0B0E11] hover:opacity-90'
    : 'bg-[var(--vade-pacer-paper-accent,#1E4D45)] text-white hover:opacity-90';

  const subtitleLabel =
    media.mode === 'full-page'
      ? `Original PDF layout · Page ${media.pageNumber} of ${media.totalPages}`
      : media.kind === 'table'
      ? `Clinical table · Page ${media.pageNumber} of ${media.totalPages}`
      : `Embedded figure · Page ${media.pageNumber} of ${media.totalPages}`;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={media.title}
      data-testid="reflow-media-lightbox"
      data-lightbox-mode={media.mode}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 z-50 flex flex-col overscroll-none ${backdropClass} transition-opacity duration-150`}
    >
      {/* Top Bar */}
      <div
        className={`shrink-0 flex items-center justify-between gap-3 px-4 pt-[calc(0.625rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] pb-2.5 rounded-b-2xl border-b ${chromeBarClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate leading-snug">{media.title}</p>
          <p className="text-xs opacity-70 truncate font-mono-num">
            {subtitleLabel}
            {loadingHiRes && activeImageSrc ? ' · Sharpening…' : ''}
          </p>
        </div>

        <button
          type="button"
          data-testid="lightbox-close-btn"
          onClick={onClose}
          aria-label="Close visual preview"
          className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] min-w-[36px] px-3 sm:px-3.5 py-1.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vade-accent-text)] ${subtleBtnClass}`}
        >
          <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Close</span>
        </button>
      </div>

      {/* Scrollable & Zoomable Inspection Canvas */}
      <div
        ref={viewportRef}
        data-testid="lightbox-viewport"
        data-vade-scroll-container="true"
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === e.currentTarget) onClose();
        }}
        onMouseDown={drawMode ? undefined : handleMouseDown}
        onMouseMove={drawMode ? undefined : handleMouseMove}
        onMouseUp={drawMode ? undefined : handleMouseUp}
        onMouseLeave={drawMode ? undefined : handleMouseUp}
        style={{ touchAction: drawMode ? 'none' : 'pan-x pan-y' }}
        className={`flex-1 min-h-0 overflow-auto overscroll-contain p-4 sm:p-6 flex ${
          drawMode
            ? 'cursor-crosshair'
            : isZoomed
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in'
        }`}
      >
        {activeImageSrc && !imgFailed ? (
          <div
            className="m-auto shrink-0 flex flex-col items-center"
            style={
              isZoomed
                ? { width: `${zoomedWidthPx}px`, maxWidth: 'none' }
                : { width: 'auto', maxWidth: '100%' }
            }
          >
            <div
              className={`relative rounded-xl overflow-hidden border ${isZoomed ? 'w-full' : ''} ${
                isEinkDark
                  ? 'border-white bg-black'
                  : isEinkLight
                  ? 'border-black bg-white'
                  : isNight
                  ? 'border-[#2B3540] bg-[#161B22] shadow-2xl'
                  : 'border-slate-200 bg-white shadow-2xl'
              }`}
            >
              <img
                ref={imgRef}
                src={activeImageSrc}
                alt={media.caption || media.title}
                referrerPolicy="no-referrer"
                draggable={false}
                onLoad={() => {
                  refreshBaseSize();
                  paintInkCanvas(inkStrokesRef.current);
                }}
                onClick={drawMode ? undefined : handleImageClick}
                onError={() => setImgFailed(true)}
                data-testid="lightbox-image"
                className={`block select-none transition-opacity duration-150 ${imageFilterClass}`}
                style={
                  isZoomed
                    ? {
                        width: '100%',
                        maxWidth: 'none',
                        maxHeight: 'none',
                        height: 'auto',
                      }
                    : {
                        width: 'auto',
                        maxWidth: 'min(100%, 960px)',
                        maxHeight: 'calc(100dvh - 190px)',
                        height: 'auto',
                      }
                }
              />
              <canvas
                ref={inkCanvasRef}
                data-testid="lightbox-ink-canvas"
                aria-label="Freehand diagram annotation canvas"
                onPointerDown={handleInkPointerDown}
                onPointerMove={handleInkPointerMove}
                onPointerUp={finishInkStroke}
                onPointerCancel={finishInkStroke}
                style={{ touchAction: drawMode ? 'none' : 'auto' }}
                className={`absolute inset-0 w-full h-full ${
                  drawMode ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
                }`}
              />
            </div>

            {media.caption && media.caption !== media.title && zoom <= 1.05 && (
              <p
                className={`mt-3 max-w-2xl text-center text-xs leading-relaxed ${
                  isEink ? 'opacity-85' : 'text-slate-200'
                }`}
              >
                {media.caption}
              </p>
            )}
          </div>
        ) : loadingHiRes ? (
          <div
            className={`flex flex-col items-center gap-3 rounded-2xl border px-6 py-8 ${chromeBarClass}`}
          >
            <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            <p className="text-sm font-medium">
              {media.mode === 'full-page'
                ? `Rendering original page ${media.pageNumber}…`
                : 'Rendering high-resolution visual…'}
            </p>
          </div>
        ) : (
          <div
            className={`max-w-sm w-full rounded-2xl border p-6 text-center space-y-3 ${chromeBarClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-semibold">Preview unavailable</p>
            <p className="text-xs opacity-75">
              {renderError || 'This visual could not be rendered in lightbox view.'}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setImgFailed(false);
                  setRetryNonce((n) => n + 1);
                }}
                className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${subtleBtnClass}`}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry
              </button>
              {onOpenInPageView && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInPageView(media.pageNumber);
                  }}
                  className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${primaryBtnClass}`}
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  Open in Page View
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Thumb-Zone Control Bar */}
      <div
        className={`shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 pt-2.5 pb-[calc(0.625rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] rounded-t-2xl border-t ${chromeBarClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="lightbox-zoom-out"
            disabled={zoom <= MIN_ZOOM + 0.01}
            onClick={() => stepZoom(-1)}
            aria-label="Zoom out"
            className={`relative before:content-[''] before:absolute before:-inset-1 min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${subtleBtnClass}`}
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="lightbox-zoom-reset"
            onClick={() => applyZoom(1)}
            aria-label="Reset zoom to fit"
            className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-mono-num font-semibold whitespace-nowrap shrink-0 transition-colors ${subtleBtnClass}`}
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            type="button"
            data-testid="lightbox-zoom-in"
            disabled={zoom >= MAX_ZOOM - 0.01}
            onClick={() => stepZoom(1)}
            aria-label="Zoom in"
            className={`relative before:content-[''] before:absolute before:-inset-1 min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${subtleBtnClass}`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>

          {hasPaperFilter && (
            <button
              type="button"
              data-testid="lightbox-original-colors-toggle"
              aria-pressed={showOriginalColors}
              onClick={() => setShowOriginalColors((v) => !v)}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                showOriginalColors ? primaryBtnClass : subtleBtnClass
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Original Colors</span>
            </button>
          )}

          {activeImageSrc && !imgFailed && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="lightbox-ink-toggle"
                aria-pressed={drawMode}
                onClick={() => setDrawMode((v) => !v)}
                aria-label={drawMode ? 'Exit stylus markup mode' : 'Annotate diagram with stylus ink'}
                className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  drawMode ? primaryBtnClass : subtleBtnClass
                }`}
              >
                <PenTool className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{drawMode ? 'Drawing' : 'Ink'}</span>
              </button>
              {drawMode && (
                <>
                  {INK_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      data-testid={`lightbox-ink-color-${c.id}`}
                      aria-label={c.label}
                      aria-pressed={inkColor === c.hex}
                      onClick={() => setInkColor(c.hex)}
                      style={{ backgroundColor: c.hex }}
                      className={`w-6 h-6 rounded-full border-2 shrink-0 transition-transform ${
                        inkColor === c.hex
                          ? 'scale-110 border-white ring-2 ring-slate-400'
                          : 'border-white/50 opacity-75 hover:opacity-100'
                      }`}
                    />
                  ))}
                  <button
                    type="button"
                    data-testid="lightbox-ink-undo"
                    disabled={inkStrokes.length === 0}
                    onClick={() => setInkStrokes((prev) => prev.slice(0, -1))}
                    aria-label="Undo last ink stroke"
                    className={`min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center disabled:opacity-35 ${subtleBtnClass}`}
                  >
                    <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    data-testid="lightbox-ink-clear"
                    disabled={inkStrokes.length === 0}
                    onClick={() => setInkStrokes([])}
                    aria-label="Clear ink strokes"
                    className={`min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center disabled:opacity-35 ${subtleBtnClass}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 ml-auto">
          <span className="hidden md:inline text-[11px] opacity-65 whitespace-nowrap mr-1">
            {drawMode ? 'Stylus or finger to draw' : 'Double-tap to zoom · Drag to pan'}
          </span>
          {media.mode === 'crop' && activeImageSrc && !imgFailed && onSendCropToStudyNote && (
            <button
              type="button"
              data-testid="lightbox-send-to-note"
              onClick={() => {
                const src = exportImageWithInk(activeImageSrc);
                onClose();
                onSendCropToStudyNote(src);
              }}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${subtleBtnClass}`}
            >
              <NotebookPen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>To Note</span>
            </button>
          )}
          {media.mode === 'crop' && activeImageSrc && !imgFailed && onCreateOcclusionFromCrop && (
            <button
              type="button"
              data-testid="lightbox-create-occlusion"
              onClick={() => {
                const src = exportImageWithInk(activeImageSrc);
                onClose();
                onCreateOcclusionFromCrop(src);
              }}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${subtleBtnClass}`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Occlusion</span>
            </button>
          )}
          {onOpenInPageView && (
            <button
              type="button"
              data-testid="lightbox-open-page-view"
              onClick={() => {
                onClose();
                onOpenInPageView(media.pageNumber);
              }}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${primaryBtnClass}`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Open in Page View</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
