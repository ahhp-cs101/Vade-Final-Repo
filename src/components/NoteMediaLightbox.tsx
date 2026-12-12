import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { DisplayTheme, StudyNoteMediaMeta } from '../types/vade';
import { getNoteMediaBlob } from '../lib/vadeStorage';
import { formatCompactByteSize } from '../lib/noteMedia';
import { openPdfDocumentFromBlob, type OpenedPdfHandle } from '../lib/pdfReaderEngine';
import { saveBinaryFileWithAndroidSafFallback } from '../lib/nativeSafBridge';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';

export interface ActiveNoteMediaLightbox {
  kind: 'image' | 'pdf';
  srcUrl?: string;
  mediaId?: string;
  mediaMeta?: StudyNoteMediaMeta;
  title: string;
  fileName: string;
  mimeType?: string;
  sizeBytes?: number;
  initialPage?: number;
}

interface NoteMediaLightboxProps {
  media: ActiveNoteMediaLightbox;
  displayTheme?: DisplayTheme;
  onImportToLibrary?: (media: StudyNoteMediaMeta) => Promise<void> | void;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEPS = [1, 1.5, 2, 2.5, 3];

export const NoteMediaLightbox: React.FC<NoteMediaLightboxProps> = ({
  media,
  displayTheme,
  onImportToLibrary,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pdfHandleRef = useRef<OpenedPdfHandle | null>(null);
  const lastTapAtRef = useRef<number>(0);
  const panDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showOriginalColors, setShowOriginalColors] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);

  // Embedded PDF navigation state
  const [pdfPage, setPdfPage] = useState<number>(() => Math.max(1, media.initialPage ?? 1));
  const [pdfTotalPages, setPdfTotalPages] = useState<number>(0);
  const [pdfLoading, setPdfLoading] = useState<boolean>(media.kind === 'pdf');
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [importingToLibrary, setImportingToLibrary] = useState<boolean>(false);

  const isEink = displayTheme === 'eink' || displayTheme === 'eink-dark';
  const isDark = displayTheme === 'dark' || displayTheme === 'eink-dark';

  useScrollLock(true);
  useDialogFocus(true, { containerRef: dialogRef });
  useBackHandler(
    () => {
      onClose();
      return true;
    },
    true,
    { dismissOnEscape: true }
  );

  const clampPan = useCallback(
    (nextX: number, nextY: number, currentZoom: number) => {
      if (currentZoom <= 1.02) return { x: 0, y: 0 };
      const vw = typeof window !== 'undefined' ? window.innerWidth || 800 : 800;
      const vh = typeof window !== 'undefined' ? window.innerHeight || 600 : 600;
      const maxX = Math.max(80, Math.round((vw * (currentZoom - 1)) * 0.6));
      const maxY = Math.max(80, Math.round((vh * (currentZoom - 1)) * 0.6));
      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    []
  );

  useEffect(() => {
    setPan((prev) => clampPan(prev.x, prev.y, zoom));
  }, [zoom, clampPan]);

  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [media.mediaId, media.srcUrl, pdfPage]);

  const stepZoom = useCallback((direction: -1 | 1) => {
    setZoom((prev) => {
      if (direction > 0) {
        return ZOOM_STEPS.find((s) => s > prev + 0.05) ?? MAX_ZOOM;
      }
      const lower = ZOOM_STEPS.filter((s) => s < prev - 0.05);
      return lower.length > 0 ? lower[lower.length - 1] : MIN_ZOOM;
    });
  }, []);

  // Open local PDF blob cleanly via PDF.js streaming/range transport
  useEffect(() => {
    if (media.kind !== 'pdf' || !media.mediaId) return;
    let cancelled = false;
    setPdfLoading(true);
    setPdfError(null);

    void (async () => {
      try {
        const blob = await getNoteMediaBlob(media.mediaId!);
        if (!blob) {
          throw new Error('Attachment file was not found in local offline storage.');
        }
        const handle = await openPdfDocumentFromBlob(blob);
        if (cancelled) {
          void handle.destroy();
          return;
        }
        pdfHandleRef.current = handle;
        setPdfTotalPages(handle.pdfDoc.numPages);
        setPdfPage((prev) => Math.max(1, Math.min(handle.pdfDoc.numPages, prev)));
      } catch (err) {
        if (!cancelled) {
          setPdfError(err instanceof Error ? err.message : 'Unable to open embedded PDF.');
        }
      } finally {
        if (!cancelled) {
          setPdfLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      const active = pdfHandleRef.current;
      pdfHandleRef.current = null;
      if (active) {
        void active.destroy();
      }
    };
  }, [media.kind, media.mediaId]);

  // Render active PDF page onto canvas whenever page or zoom changes
  useEffect(() => {
    if (media.kind !== 'pdf') return;
    const handle = pdfHandleRef.current;
    const canvas = canvasRef.current;
    if (!handle || !canvas || pdfTotalPages <= 0) return;

    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<unknown> } | null = null;
    setPdfLoading(true);

    void (async () => {
      try {
        const page = await handle.pdfDoc.getPage(pdfPage);
        if (cancelled) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidthCss = Math.min(880, Math.max(300, (window.innerWidth || 800) - 48));
        const fitScale = targetWidthCss / Math.max(1, baseViewport.width);
        const dpr = Math.min(2.2, window.devicePixelRatio || 1);
        const viewport = page.getViewport({ scale: fitScale * zoom * dpr });

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        canvas.style.width = `${Math.round(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.round(viewport.height / dpr)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({ canvasContext: ctx, viewport, canvas });
        await renderTask.promise;
        if (!cancelled) {
          setPdfError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          if (!msg.toLowerCase().includes('cancel')) {
            setPdfError('Unable to render this PDF page.');
          }
        }
      } finally {
        if (!cancelled) {
          setPdfLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        renderTask?.cancel();
      } catch {
        // Ignore cancelled task error
      }
    };
  }, [media.kind, pdfPage, pdfTotalPages, zoom]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        stepZoom(1);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        stepZoom(-1);
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
      } else if (media.kind === 'pdf' && e.key === 'ArrowLeft') {
        e.preventDefault();
        setPdfPage((p) => Math.max(1, p - 1));
      } else if (media.kind === 'pdf' && e.key === 'ArrowRight') {
        e.preventDefault();
        setPdfPage((p) => (pdfTotalPages > 0 ? Math.min(pdfTotalPages, p + 1) : p));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [media.kind, pdfTotalPages, stepZoom]);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      if (media.mediaId) {
        const blob = await getNoteMediaBlob(media.mediaId);
        if (blob) {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          await saveBinaryFileWithAndroidSafFallback(
            media.fileName,
            bytes,
            media.mimeType || blob.type || 'application/octet-stream'
          );
          return;
        }
      }
      if (media.srcUrl && typeof document !== 'undefined') {
        const a = document.createElement('a');
        a.href = media.srcUrl;
        a.download = media.fileName;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleImportToLibraryClick = async () => {
    if (!media.mediaMeta || !onImportToLibrary || importingToLibrary) return;
    setImportingToLibrary(true);
    try {
      await onImportToLibrary(media.mediaMeta);
    } finally {
      setImportingToLibrary(false);
    }
  };

  const handleImageDoubleTap = () => {
    const now = Date.now();
    if (now - lastTapAtRef.current < 280) {
      setZoom((prev) => {
        const next = prev > 1.1 ? 1 : 2;
        if (next <= 1.05) setPan({ x: 0, y: 0 });
        return next;
      });
      lastTapAtRef.current = 0;
    } else {
      lastTapAtRef.current = now;
    }
  };

  const handlePanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1.02) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    panDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePanPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = panDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 4) {
      drag.moved = true;
    }
    setPan(clampPan(drag.origX + dx, drag.origY + dy, zoom));
  };

  const handlePanPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = panDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    panDragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore if capture released
    }
  };

  const content = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={media.title}
      data-testid="note-media-lightbox"
      className="fixed inset-0 z-[70] flex flex-col bg-neutral-950/95 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white"
    >
      {/* Top Action Bar */}
      <header className="shrink-0 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 border-b border-white/15 eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white bg-neutral-950/90 eink:bg-white eink-dark:bg-black pt-safe">
        <div className="min-w-0 flex items-center gap-2.5">
          {media.kind === 'pdf' && (
            <FileText className="w-4 h-4 shrink-0 text-[var(--vade-accent)] eink:text-black eink-dark:text-white" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold truncate">{media.title || media.fileName}</h2>
            <p className="text-[11px] font-mono-num opacity-75 truncate">
              {media.fileName}
              {media.sizeBytes ? ` · ${formatCompactByteSize(media.sizeBytes)}` : ''}
              {media.kind === 'pdf' && pdfTotalPages > 0 ? ` · Page ${pdfPage} of ${pdfTotalPages}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isEink && media.kind === 'image' && (
            <button
              type="button"
              onClick={() => setShowOriginalColors((v) => !v)}
              className="min-h-[38px] px-2.5 rounded-lg border border-current text-xs font-medium inline-flex items-center gap-1.5"
              title="Toggle E-Ink monochrome filter"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{showOriginalColors ? 'Monochrome' : 'Original'}</span>
            </button>
          )}

          {media.kind === 'pdf' && media.mediaMeta && onImportToLibrary && (
            <button
              type="button"
              onClick={() => void handleImportToLibraryClick()}
              disabled={importingToLibrary}
              aria-label="Import PDF to Library"
              data-testid="note-media-lightbox-import-library"
              className="min-h-[40px] px-2.5 rounded-lg border border-white/25 eink:border-black eink-dark:border-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white/10 transition-colors"
            >
              {importingToLibrary ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <BookPlus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Add to Library</span>
            </button>
          )}

          {(media.mediaId || media.srcUrl) && (
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={downloading}
              aria-label="Download attachment"
              data-testid="note-media-lightbox-download"
              className="min-h-[40px] px-2.5 rounded-lg border border-white/25 eink:border-black eink-dark:border-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white/10 transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Save Copy</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close attachment viewer"
            data-testid="note-media-lightbox-close"
            className="min-w-[44px] min-h-[44px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable / Zoomable / Pannable Viewport */}
      <div
        className="flex-1 min-h-0 overflow-auto overscroll-contain flex items-center justify-center p-3 sm:p-6"
        onClick={(e) => {
          if (e.target === e.currentTarget && zoom <= 1.05) {
            onClose();
          }
        }}
      >
        {media.kind === 'image' ? (
          imgError || !media.srcUrl ? (
            <p className="text-sm opacity-80">Unable to display this image attachment.</p>
          ) : (
            <div
              onClick={handleImageDoubleTap}
              onPointerDown={handlePanPointerDown}
              onPointerMove={handlePanPointerMove}
              onPointerUp={handlePanPointerUp}
              onPointerCancel={handlePanPointerUp}
              style={{ touchAction: zoom > 1.02 ? 'none' : 'auto' }}
              className={`inline-flex items-center justify-center select-none ${
                zoom > 1.02 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={media.srcUrl}
                alt={media.title || media.fileName}
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                onError={() => setImgError(true)}
                className={`max-h-[80vh] max-w-[92vw] object-contain rounded-lg transition-transform duration-150 ${
                  !showOriginalColors ? 'eink-monochrome-media' : ''
                } ${media.mimeType === 'image/svg+xml' ? 'bg-white p-3' : isDark ? 'bg-black/20' : ''}`}
              />
            </div>
          )
        ) : (
          <div
            onPointerDown={handlePanPointerDown}
            onPointerMove={handlePanPointerMove}
            onPointerUp={handlePanPointerUp}
            onPointerCancel={handlePanPointerUp}
            style={{
              touchAction: zoom > 1.02 ? 'none' : 'auto',
              transform: zoom > 1.02 ? `translate3d(${pan.x}px, ${pan.y}px, 0)` : undefined,
            }}
            className={`flex flex-col items-center justify-center gap-3 max-w-full ${
              zoom > 1.02 ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          >
            {pdfLoading && (
              <div className="flex items-center gap-2 text-xs font-mono-num opacity-85 py-4">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Rendering page {pdfPage}…</span>
              </div>
            )}
            {pdfError && (
              <p className="text-sm text-rose-300 eink:text-black eink-dark:text-white px-4 py-3 rounded-xl border border-rose-400/50">
                {pdfError}
              </p>
            )}
            <canvas
              ref={canvasRef}
              data-testid="note-media-lightbox-pdf-canvas"
              className={`max-w-full rounded-lg shadow-lg bg-white ${
                pdfTotalPages === 0 ? 'hidden' : 'block'
              } ${!showOriginalColors ? 'eink-monochrome-media' : ''}`}
            />
          </div>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <footer className="shrink-0 px-3 sm:px-5 py-2.5 border-t border-white/15 eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white bg-neutral-950/90 eink:bg-white eink-dark:bg-black pb-safe flex flex-wrap items-center justify-center gap-2">
        {media.kind === 'pdf' && pdfTotalPages > 1 && (
          <div className="flex items-center gap-1.5 mr-2">
            <button
              type="button"
              onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
              disabled={pdfPage <= 1}
              aria-label="Previous PDF page"
              className="min-w-[38px] min-h-[38px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono-num text-xs px-2">
              {pdfPage} / {pdfTotalPages}
            </span>
            <button
              type="button"
              onClick={() => setPdfPage((p) => Math.min(pdfTotalPages, p + 1))}
              disabled={pdfPage >= pdfTotalPages}
              aria-label="Next PDF page"
              className="min-w-[38px] min-h-[38px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => stepZoom(-1)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="min-w-[44px] min-h-[44px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-mono-num text-xs px-2">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => stepZoom(1)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="min-w-[44px] min-h-[44px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35"
          >
            <Plus className="w-4 h-4" />
          </button>
          {zoom !== 1 && (
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              aria-label="Reset zoom"
              className="min-h-[44px] px-2.5 rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center gap-1 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
