import React, { useEffect, useRef, useState } from 'react';
import {
  BookPlus,
  Download,
  ExternalLink,
  FileText,
  Film,
  ImageOff,
  Loader2,
  Paperclip,
  Upload,
  Volume2,
} from 'lucide-react';
import type { NoteMediaKind, StudyNoteMediaMeta } from '../types/vade';
import {
  classifyNoteMediaFile,
  extractTargetPathAndPage,
  formatCompactByteSize,
  formatMediaKindLabel,
  NOTE_MEDIA_FILE_ACCEPT,
  resolveAttachmentTarget,
} from '../lib/noteMedia';
import { getCachedNoteMediaUrl, loadOrGetNoteMediaUrl } from '../lib/noteMediaCache';
import { getNoteMediaBlob } from '../lib/vadeStorage';
import { openPdfDocumentFromBlob } from '../lib/pdfReaderEngine';
import { saveBinaryFileWithAndroidSafFallback } from '../lib/nativeSafBridge';
import type { ActiveNoteMediaLightbox } from './NoteMediaLightbox';

interface NoteMediaRendererProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  pageNumber?: number;
  noteMediaList?: ReadonlyArray<StudyNoteMediaMeta>;
  noteFolderSegments?: ReadonlyArray<string>;
  standalone?: boolean;
  compact?: boolean;
  onOpenLightbox?: (media: ActiveNoteMediaLightbox) => void;
  onRelinkMissingMedia?: (missingTarget: string, file: File) => Promise<void> | void;
  onImportToLibrary?: (media: StudyNoteMediaMeta) => Promise<void> | void;
}

export const NoteMediaRenderer: React.FC<NoteMediaRendererProps> = ({
  src,
  alt,
  width,
  height,
  pageNumber,
  noteMediaList = [],
  noteFolderSegments,
  standalone = false,
  compact = false,
  onOpenLightbox,
  onRelinkMissingMedia,
  onImportToLibrary,
}) => {
  const resolved = resolveAttachmentTarget(src, noteMediaList, noteFolderSegments);
  const resolvedMeta = resolved?.meta ?? null;
  const effectivePage = pageNumber ?? resolved?.pageNumber ?? 1;
  const isExternalHttp = !resolvedMeta && /^https?:\/\//i.test(src.trim());
  const { cleanTarget } = extractTargetPathAndPage(src);
  const fallbackName =
    cleanTarget.split(/[\\/]/).filter(Boolean).pop() ||
    resolvedMeta?.fileName ||
    alt ||
    'Attachment';

  const inferredClass = resolvedMeta
    ? { kind: resolvedMeta.kind, mimeType: resolvedMeta.mimeType }
    : classifyNoteMediaFile(fallbackName);
  const kind: NoteMediaKind = inferredClass?.kind ?? 'image';

  const [objectUrl, setObjectUrl] = useState<string | undefined>(() =>
    resolvedMeta ? getCachedNoteMediaUrl(resolvedMeta.id) : isExternalHttp ? src.trim() : undefined
  );
  const [loadingUrl, setLoadingUrl] = useState<boolean>(
    Boolean(resolvedMeta && !getCachedNoteMediaUrl(resolvedMeta.id))
  );
  const [renderFailed, setRenderFailed] = useState<boolean>(false);

  // Embedded PDF thumbnail canvas state
  const pdfThumbCanvasRef = useRef<HTMLCanvasElement>(null);
  const [pdfPageCount, setPdfPageCount] = useState<number>(0);
  const [pdfThumbReady, setPdfThumbReady] = useState<boolean>(false);
  const [pdfThumbFailed, setPdfThumbFailed] = useState<boolean>(false);

  const relinkInputRef = useRef<HTMLInputElement>(null);
  const [relinking, setRelinking] = useState<boolean>(false);
  const [importingPdf, setImportingPdf] = useState<boolean>(false);

  // Load ObjectURL for stored images, audio, and video attachments
  useEffect(() => {
    if (!resolvedMeta) {
      setObjectUrl(isExternalHttp ? src.trim() : undefined);
      setLoadingUrl(false);
      return;
    }
    if (resolvedMeta.kind === 'pdf') {
      setLoadingUrl(false);
      return;
    }
    const cached = getCachedNoteMediaUrl(resolvedMeta.id);
    if (cached) {
      setObjectUrl(cached);
      setLoadingUrl(false);
      setRenderFailed(false);
      return;
    }

    let cancelled = false;
    setLoadingUrl(true);
    setRenderFailed(false);

    void loadOrGetNoteMediaUrl(resolvedMeta.id).then((url) => {
      if (cancelled) return;
      setObjectUrl(url);
      setLoadingUrl(false);
      if (!url) setRenderFailed(true);
    });

    return () => {
      cancelled = true;
    };
  }, [resolvedMeta, isExternalHttp, src]);

  // Render first/requested PDF page preview canvas on mount for PDF embeds
  useEffect(() => {
    if (!resolvedMeta || resolvedMeta.kind !== 'pdf') return;
    let cancelled = false;
    let handleRef: Awaited<ReturnType<typeof openPdfDocumentFromBlob>> | null = null;
    setPdfThumbReady(false);
    setPdfThumbFailed(false);

    void (async () => {
      try {
        const blob = await getNoteMediaBlob(resolvedMeta.id);
        if (!blob || cancelled) {
          if (!cancelled) setPdfThumbFailed(true);
          return;
        }
        const handle = await openPdfDocumentFromBlob(blob);
        handleRef = handle;
        if (cancelled) {
          void handle.destroy();
          return;
        }
        const total = handle.pdfDoc.numPages;
        setPdfPageCount(total);
        const clampedPage = Math.max(1, Math.min(total, effectivePage));
        const page = await handle.pdfDoc.getPage(clampedPage);
        if (cancelled) return;

        const canvas = pdfThumbCanvasRef.current;
        if (!canvas) return;
        const base = page.getViewport({ scale: 1 });
        const targetW = compact ? 96 : 124;
        const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
        const scale = (targetW / Math.max(1, base.width)) * dpr;
        const viewport = page.getViewport({ scale });

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        canvas.style.width = `${Math.round(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.round(viewport.height / dpr)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        if (!cancelled) {
          setPdfThumbReady(true);
        }
      } catch {
        if (!cancelled) setPdfThumbFailed(true);
      } finally {
        if (handleRef) {
          void handleRef.destroy();
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [resolvedMeta, effectivePage, compact]);

  const handleSaveCopy = async () => {
    if (!resolvedMeta) return;
    const blob = await getNoteMediaBlob(resolvedMeta.id);
    if (!blob) return;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    await saveBinaryFileWithAndroidSafFallback(
      resolvedMeta.fileName,
      bytes,
      resolvedMeta.mimeType || blob.type || 'application/octet-stream'
    );
  };

  const handleImportPdf = async () => {
    if (!resolvedMeta || !onImportToLibrary || importingPdf) return;
    setImportingPdf(true);
    try {
      await onImportToLibrary(resolvedMeta);
    } finally {
      setImportingPdf(false);
    }
  };

  const handleRelinkFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onRelinkMissingMedia) return;
    setRelinking(true);
    try {
      await onRelinkMissingMedia(src, file);
    } finally {
      setRelinking(false);
    }
  };

  // Unresolved local or missing attachment fallback (never render a broken browser icon)
  if (!resolvedMeta && !isExternalHttp) {
    const FallbackTag = standalone ? 'div' : 'span';
    return (
      <FallbackTag
        data-testid="note-media-missing"
        className={`${
          standalone ? 'my-2 flex' : 'inline-flex my-1'
        } items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1319]/80 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-xs`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg border border-[var(--vade-border-subtle)] eink:border-black/40 eink-dark:border-white/40 flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white">
            {kind === 'image' ? (
              <ImageOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Paperclip className="w-4 h-4" aria-hidden="true" />
            )}
          </span>
          <span className="min-w-0 block">
            <span className="block font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
              {alt || fallbackName}
            </span>
            <span className="block text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
              {formatMediaKindLabel(kind)} · Not stored offline yet
            </span>
          </span>
        </span>

        {onRelinkMissingMedia && (
          <>
            <input
              ref={relinkInputRef}
              type="file"
              accept={NOTE_MEDIA_FILE_ACCEPT}
              className="hidden"
              onChange={(e) => void handleRelinkFilePicked(e)}
            />
            <button
              type="button"
              disabled={relinking}
              onClick={() => relinkInputRef.current?.click()}
              className="vade-btn-secondary min-h-[40px] px-3 text-xs shrink-0"
            >
              {relinking ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Attach</span>
            </button>
          </>
        )}
      </FallbackTag>
    );
  }

  // 1. IMAGE EMBED (uses <img src={blobUrl} /> — safe for PNG/JPG/WebP/GIF/SVG)
  if (kind === 'image') {
    if (renderFailed) {
      return (
        <span
          data-testid="note-media-error"
          className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[var(--vade-border)] px-3 py-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <ImageOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{alt || fallbackName}</span>
        </span>
      );
    }

    const displayCaption = alt.trim();
    const imgStyle: React.CSSProperties = {
      ...(width ? { width: `${width}px`, maxWidth: '100%' } : { maxWidth: '100%' }),
      ...(height ? { maxHeight: `${height}px` } : { maxHeight: compact ? '240px' : '480px' }),
    };

    const imageControl = (
      <button
        type="button"
        data-testid="note-media-image-btn"
        onClick={() => {
          if (!objectUrl) return;
          onOpenLightbox?.({
            kind: 'image',
            srcUrl: objectUrl,
            mediaId: resolvedMeta?.id,
            mediaMeta: resolvedMeta ?? undefined,
            title: displayCaption || fallbackName,
            fileName: resolvedMeta?.fileName ?? fallbackName,
            mimeType: resolvedMeta?.mimeType,
            sizeBytes: resolvedMeta?.sizeBytes,
          });
        }}
        aria-label={`Inspect image: ${displayCaption || fallbackName}`}
        className="group inline-block max-w-full rounded-xl overflow-hidden border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent)]"
      >
        {loadingUrl || !objectUrl ? (
          <span className="flex items-center justify-center gap-2 px-6 py-8 text-xs font-mono-num text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Loading image…</span>
          </span>
        ) : (
          <img
            src={objectUrl}
            alt={displayCaption || fallbackName}
            loading="lazy"
            style={imgStyle}
            onError={() => setRenderFailed(true)}
            className="block h-auto object-contain eink-monochrome-media transition-opacity group-hover:opacity-95"
          />
        )}
      </button>
    );

    if (!standalone) {
      return <span className="inline-block align-middle my-1 max-w-full">{imageControl}</span>;
    }

    return (
      <figure data-testid="note-media-figure" className="my-2 space-y-1.5 max-w-full">
        {imageControl}
        {(displayCaption || resolvedMeta) && (
          <figcaption className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
            {displayCaption || resolvedMeta?.fileName}
            {resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ''}
          </figcaption>
        )}
      </figure>
    );
  }

  // 2. AUDIO CLIP EMBED
  if (kind === 'audio') {
    const WrapperTag = standalone ? 'div' : 'span';
    return (
      <WrapperTag
        data-testid="note-media-audio-card"
        className={`${
          standalone ? 'my-2 block' : 'inline-block my-1 align-middle'
        } w-full max-w-lg rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-2`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 min-w-0">
            <Volume2
              className="w-4 h-4 shrink-0 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
              aria-hidden="true"
            />
            <span className="min-w-0 block">
              <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                {alt.trim() || fallbackName}
              </span>
              <span className="block text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                Audio
                {resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ''}
              </span>
            </span>
          </span>
          {resolvedMeta && (
            <button
              type="button"
              onClick={() => void handleSaveCopy()}
              aria-label={`Save copy of ${resolvedMeta.fileName}`}
              className="vade-icon-btn min-w-[44px] min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </span>

        {objectUrl ? (
          <audio
            controls
            preload="metadata"
            src={objectUrl}
            className="w-full h-10"
          />
        ) : (
          <span className="block text-[11px] font-mono-num text-slate-500 py-1">
            {loadingUrl ? 'Loading audio clip…' : 'Audio unavailable'}
          </span>
        )}
      </WrapperTag>
    );
  }

  // 3. VIDEO CLIP EMBED
  if (kind === 'video') {
    const WrapperTag = standalone ? 'figure' : 'span';
    return (
      <WrapperTag
        data-testid="note-media-video-card"
        className={`${
          standalone ? 'my-2 block' : 'inline-block my-1 align-middle'
        } w-full max-w-xl rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black overflow-hidden`}
      >
        {objectUrl ? (
          <video
            controls
            playsInline
            preload="metadata"
            src={objectUrl}
            style={{ maxHeight: compact ? '240px' : '420px' }}
            className="w-full bg-black eink-monochrome-media block"
          />
        ) : (
          <span className="flex items-center justify-center gap-2 py-8 text-xs font-mono-num text-slate-500">
            <Film className="w-4 h-4" aria-hidden="true" />
            <span>{loadingUrl ? 'Loading video…' : 'Video unavailable'}</span>
          </span>
        )}

        <span className="flex items-center justify-between gap-2 px-3.5 py-2 border-t border-[var(--vade-border-subtle)] eink:border-black/40 eink-dark:border-white/40">
          <span className="min-w-0 block">
            <span className="block text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
              {alt.trim() || fallbackName}
            </span>
            <span className="block text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
              Video
              {resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ''}
            </span>
          </span>
          {resolvedMeta && (
            <button
              type="button"
              onClick={() => void handleSaveCopy()}
              aria-label={`Save copy of ${resolvedMeta.fileName}`}
              className="vade-icon-btn min-w-[44px] min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </span>
      </WrapperTag>
    );
  }

  // 4. PDF EMBED CARD (rendered via PDF.js canvas — works cleanly on Android WebView + browsers)
  const PdfWrapper = standalone ? 'div' : 'span';
  return (
    <PdfWrapper
      data-testid="note-media-pdf-card"
      className={`${
        standalone ? 'my-2 flex' : 'inline-flex my-1 align-middle'
      } w-full max-w-xl items-start gap-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black p-3`}
    >
      <button
        type="button"
        onClick={() => {
          if (!resolvedMeta) return;
          onOpenLightbox?.({
            kind: 'pdf',
            mediaId: resolvedMeta.id,
            mediaMeta: resolvedMeta,
            title: alt.trim() || resolvedMeta.fileName,
            fileName: resolvedMeta.fileName,
            mimeType: resolvedMeta.mimeType,
            sizeBytes: resolvedMeta.sizeBytes,
            initialPage: effectivePage,
          });
        }}
        disabled={!resolvedMeta}
        aria-label={`Inspect PDF: ${alt.trim() || fallbackName}`}
        className="shrink-0 rounded-lg border border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-neutral-50 eink-dark:bg-black overflow-hidden flex items-center justify-center min-w-[78px] min-h-[104px]"
      >
        <canvas
          ref={pdfThumbCanvasRef}
          className={`${pdfThumbReady ? 'block' : 'hidden'} eink-monochrome-media`}
        />
        {!pdfThumbReady && (
          <span className="flex flex-col items-center justify-center gap-1 px-3 py-5 text-[11px] font-mono-num text-slate-500">
            {pdfThumbFailed ? (
              <FileText className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            )}
            <span>PDF</span>
          </span>
        )}
      </button>

      <span className="min-w-0 flex-1 flex flex-col justify-between gap-2.5">
        <span className="block space-y-0.5">
          <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-words">
            {alt.trim() || fallbackName}
          </span>
          <span className="block text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
            PDF
            {pdfPageCount > 0
              ? ` · p. ${Math.min(pdfPageCount, effectivePage)} of ${pdfPageCount}`
              : effectivePage > 1
                ? ` · p. ${effectivePage}`
                : ''}
            {resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ''}
          </span>
        </span>

        <span className="flex flex-wrap items-center gap-2">
          {resolvedMeta ? (
            <>
              <button
                type="button"
                data-testid="note-media-pdf-inspect-btn"
                onClick={() =>
                  onOpenLightbox?.({
                    kind: 'pdf',
                    mediaId: resolvedMeta.id,
                    mediaMeta: resolvedMeta,
                    title: alt.trim() || resolvedMeta.fileName,
                    fileName: resolvedMeta.fileName,
                    mimeType: resolvedMeta.mimeType,
                    sizeBytes: resolvedMeta.sizeBytes,
                    initialPage: effectivePage,
                  })
                }
                className="vade-btn-secondary min-h-[40px] px-3 text-xs"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Inspect Pages</span>
              </button>
              {onImportToLibrary && (
                <button
                  type="button"
                  data-testid="note-media-pdf-import-library-btn"
                  disabled={importingPdf}
                  onClick={() => void handleImportPdf()}
                  className="vade-btn-secondary min-h-[40px] px-3 text-xs"
                >
                  {importingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
                  ) : (
                    <BookPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>Import to Library</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleSaveCopy()}
                className="vade-btn-secondary min-h-[40px] px-3 text-xs"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Save Copy</span>
              </button>
            </>
          ) : (
            isExternalHttp && (
              <a
                href={src.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="vade-btn-secondary min-h-[40px] px-3 text-xs"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Open PDF</span>
              </a>
            )
          )}
        </span>
      </span>
    </PdfWrapper>
  );
};
