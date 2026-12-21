import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type {
  BookAbbreviationEntry,
  DetectionMethod,
  EmbeddedPdfMetadata,
  HeadingCandidate,
  HighlightColor,
  PageTextSample,
  PdfAnnotation,
  PdfRect,
  RawOutlineNode,
  TextbookMeta,
  TopicSection,
} from '../types/vade';
import {
  buildScannedFallbackTopics,
  buildTopicsFromHeadings,
  buildTopicsFromOutline,
  isActiveStudyTopic,
  isBareNumberedWrapperTitle,
  isUnlabeledNumericOrRomanTitle,
  sanitizeOutlineTitle,
} from './topicEngine';
import {
  buildTopicsFromParsedToc,
  detectPrintedPageOffset,
  evaluateOutlineQuality,
  isPrintedTocPageCandidate,
  parsePrintedTocFromPositionedLines,
  type OffsetDetectionResult,
  type ParsedTocEntry,
  type PositionedTocLineInput,
  type StructuredLayoutSpan,
  type StructuredPageLayout,
  type StructuredPageLink,
} from './printedTocParser';
import {
  openMuPdfFromBytes,
  runAnchorGuidedStructureExtraction,
  tryReadSourceBytesForMuPdf,
} from './anchorGuidedMupdf';
import {
  isAbbreviationPageLikely,
  parseAbbreviationLines,
  resolveCandidateAbbreviationPages,
} from './bookAbbreviationExtractor';
import type { PositionedPageInput, PositionedSpan } from './pdfReflowEngine';
import { readPdfRangeFromNativeSaf } from './nativeSafBridge';

function extractIsbnFromText(text: string): string | undefined {
  if (!text) return undefined;
  const m13 = text.match(/\b97[89][-\s]?(?:\d[-\s]?){9}\d\b/);
  if (m13) {
    const digits = m13[0].replace(/\D/g, '');
    if (digits.length === 13) return digits;
  }
  const m10 = text.match(/ISBN(?:-10)?[:\s]+((?:\d[-\s]?){9}[\dX])\b/i);
  if (m10) {
    const clean = m10[1].replace(/[-\s]/g, '').toUpperCase();
    if (clean.length === 10) return clean;
  }
  return undefined;
}
import {
  formatPdfLinkLabel,
  normalizeNamedAction,
  parsePdfDestArray,
  sanitizeExternalLinkUrl,
  type PdfInternalLink,
} from './pdfInternalLinks';
import {
  cleanTextbookFileName,
  extractCopyrightYearFromText,
  isSuspiciousEmbeddedTitle,
} from './bookMetadata';
import {
  rawPdfPointToCanonical,
  rawPdfQuadToCanonical,
  rawPdfRectToCanonical,
  rawPdfTextItemToCanonicalBox,
} from './pdfCoordinateTransform';
import {
  buildCleanIndexedPageTextFromSpans,
  buildPageTextEntryId,
  computeUnindexedPages,
  CURRENT_INDEX_VERSION,
  detectReferenceOrIndexPage,
  matchesPageTextQuery,
  normalizeSearchQuery,
  resolveTrailingFailedPages,
  searchPersistedBookPages,
  sharedPageTextLruCache,
  type IndexableSpan,
  type IndexedPageTextEntry,
} from './searchIndexEngine';
import {
  getIndexedPageEntry,
  getIndexedPagesForBook,
  getIndexedPageVersionsForBook,
  savePageTextEntries,
} from './vadeStorage';
import { withTimeout } from './jobResilience';
import {
  extractTextForPositionedRects,
  normalizePdfTextLigatures,
  type ReflowBlock,
  type ReflowFigureInput,
  type ReflowPdfRect,
  type ReflowVectorPrimitive,
} from './pdfReflowEngine';
import {
  analyzeVisualLayoutOffThread,
  buildReflowBlocksOffThread,
} from './reflowWorkerClient';
import { computeSafeCanvasDpr } from './pdfZoom';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

const STREAM_THRESHOLD_BYTES = 4 * 1024 * 1024; // Stream byte-ranges for PDFs > 4 MB (handles 400-500 MB safely)

/**
 * Custom PDF.js range transport backed directly by an IndexedDB/File Blob.
 * Allows opening 400-500 MB medical textbooks while loading only a few megabytes
 * into RAM (cross-reference table, outline tree, and active page).
 */
class BlobRangeTransport extends pdfjsLib.PDFDataRangeTransport {
  private blob: Blob;
  private closed = false;

  constructor(blob: Blob) {
    super(blob.size, null);
    this.blob = blob;
  }

  override abort(): void {
    this.closed = true;
    super.abort();
  }

  override requestDataRange(begin: number, end: number): void {
    const safeBegin = Math.max(0, begin);
    const safeEnd = Math.min(this.blob.size, end);
    this.blob
      .slice(safeBegin, safeEnd)
      .arrayBuffer()
      .then((buf) => {
        if (!this.closed) {
          this.onDataRange(safeBegin, new Uint8Array(buf));
        }
      })
      .catch(() => {
        if (!this.closed) {
          this.abort();
        }
      });
  }
}

export interface OpenedPdfHandle {
  pdfDoc: PDFDocumentProxy;
  destroy: () => Promise<void>;
}

/**
 * Destroys a PDF.js handle with a strict timeout so a stalled worker or aborted
 * range transport can never deadlock recycling, retry loops, or `finally` blocks.
 */
export async function safeDestroyPdfHandle(
  handle: Pick<OpenedPdfHandle, 'destroy'> | null | undefined,
  timeoutMs = 4_000
): Promise<void> {
  if (!handle) return;
  try {
    await withTimeout(
      Promise.resolve().then(() => handle.destroy()),
      timeoutMs,
      'PDF handle destroy timed out'
    );
  } catch {
    // Swallow timeout/destroy errors so cleanup always terminates
  }
}

async function safeCleanupPdfDoc(
  pdfDoc: PDFDocumentProxy | null | undefined,
  timeoutMs = 3_000
): Promise<void> {
  if (!pdfDoc || typeof pdfDoc.cleanup !== 'function') return;
  try {
    await withTimeout(
      Promise.resolve().then(() => pdfDoc.cleanup()),
      timeoutMs,
      'PDF document cleanup timed out'
    );
  } catch {
    // Non-fatal cache cleanup timeout
  }
}

async function safeSavePageTextEntries(
  entries: IndexedPageTextEntry[],
  timeoutMs = 10_000
): Promise<void> {
  if (entries.length === 0) return;
  try {
    await withTimeout(
      savePageTextEntries(entries),
      timeoutMs,
      'Timed out persisting page text batch'
    );
  } catch {
    // Non-fatal batch persistence failure/timeout
  }
}

export async function openPdfDocumentFromBlob(blob: Blob): Promise<OpenedPdfHandle> {
  if (blob.size > STREAM_THRESHOLD_BYTES) {
    const transport = new BlobRangeTransport(blob);
    const chunkSize = blob.size >= 50 * 1024 * 1024 ? 512 * 1024 : 256 * 1024;
    const task = pdfjsLib.getDocument({
      range: transport,
      rangeChunkSize: chunkSize,
      disableAutoFetch: true,
      disableStream: true,
      fontExtraProperties: true,
    });
    try {
      const pdfDoc = await task.promise;
      return { pdfDoc, destroy: () => task.destroy() };
    } catch (err) {
      await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2_000);
      throw err;
    }
  }

  const buffer = await blob.arrayBuffer();
  const task = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    fontExtraProperties: true,
  });
  try {
    const pdfDoc = await task.promise;
    return { pdfDoc, destroy: () => task.destroy() };
  } catch (err) {
    await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2_000);
    throw err;
  }
}

/**
 * Custom PDF.js range transport backed directly by an Android SAF content:// URI
 * via Capacitor's SafPdf native plugin. Opens 250–500 MB textbooks directly from
 * Android storage with bounded range-request chunking, in-flight deduplication,
 * and a small LRU chunk cache (4–8 MB max) so XRef/catalog chunks are never
 * redundantly Base64-decoded across the WebView bridge on page turns.
 */
const MAX_SAF_CACHED_CHUNKS = 16;

class SafRangeTransport extends pdfjsLib.PDFDataRangeTransport {
  private uri: string;
  private closed = false;
  private chunkCache = new Map<string, Uint8Array>();
  private inFlight = new Map<string, Promise<Uint8Array>>();

  constructor(uri: string, fileSizeBytes: number) {
    super(fileSizeBytes, null);
    this.uri = uri;
  }

  override abort(): void {
    this.closed = true;
    this.chunkCache.clear();
    this.inFlight.clear();
    super.abort();
  }

  override requestDataRange(begin: number, end: number): void {
    const safeBegin = Math.max(0, begin);
    const length = Math.max(0, end - safeBegin);
    if (length === 0) {
      if (!this.closed) {
        this.onDataRange(safeBegin, new Uint8Array(0));
      }
      return;
    }

    const cacheKey = `${safeBegin}:${length}`;
    const cached = this.chunkCache.get(cacheKey);
    if (cached) {
      // Promote to MRU
      this.chunkCache.delete(cacheKey);
      this.chunkCache.set(cacheKey, cached);
      if (!this.closed) {
        // Pass a copy because PDF.js transfers the ArrayBuffer to its worker thread
        this.onDataRange(safeBegin, cached.slice());
      }
      return;
    }

    const readWithRetry = async (): Promise<Uint8Array> => {
      let lastErr: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        if (this.closed) throw new Error('Transport closed');
        try {
          return await withTimeout(
            readPdfRangeFromNativeSaf(this.uri, safeBegin, length),
            20_000,
            'Android SAF byte-range read timed out'
          );
        } catch (err) {
          lastErr = err;
          if (this.closed || attempt === 1) break;
          await new Promise((r) => setTimeout(r, 150));
        }
      }
      throw lastErr;
    };

    let pending = this.inFlight.get(cacheKey);
    if (!pending) {
      pending = readWithRetry().finally(() => {
        this.inFlight.delete(cacheKey);
      });
      this.inFlight.set(cacheKey, pending);
    }

    pending
      .then((chunk) => {
        if (this.closed) return;
        if (!this.chunkCache.has(cacheKey) && chunk.byteLength > 0 && chunk.byteLength <= 1024 * 1024) {
          this.chunkCache.set(cacheKey, chunk);
          while (this.chunkCache.size > MAX_SAF_CACHED_CHUNKS) {
            const oldestKey = this.chunkCache.keys().next().value;
            if (oldestKey === undefined) break;
            this.chunkCache.delete(oldestKey);
          }
        }
        // Pass a copy so PDF.js worker transfer never detaches our cached buffer
        this.onDataRange(safeBegin, chunk.slice());
      })
      .catch(() => {
        if (!this.closed) {
          this.abort();
        }
      });
  }
}

export async function openPdfDocumentFromSafUri(
  uri: string,
  fileSizeBytes: number,
  options?: { rangeChunkSize?: number }
): Promise<OpenedPdfHandle> {
  const transport = new SafRangeTransport(uri, fileSizeBytes);
  const defaultChunkSize = fileSizeBytes >= 50 * 1024 * 1024 ? 512 * 1024 : 256 * 1024;
  const chunkSize = Math.max(
    128 * 1024,
    Math.min(1024 * 1024, options?.rangeChunkSize ?? defaultChunkSize)
  );
  const task = pdfjsLib.getDocument({
    range: transport,
    rangeChunkSize: chunkSize,
    disableAutoFetch: true,
    disableStream: true,
    fontExtraProperties: true,
  });
  try {
    const pdfDoc = await task.promise;
    return { pdfDoc, destroy: () => task.destroy() };
  } catch (err) {
    transport.abort();
    await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2_000);
    throw err;
  }
}

/**
 * Opens a Blob or SAF PDF source with a strict timeout and destroys any late-resolving
 * handle if the timeout wins so worker tasks and SAF transports never leak.
 */
async function openPdfSourceWithTimeout(
  source: Blob | { safUri: string; fileSizeBytes: number },
  timeoutMs: number,
  timeoutMessage: string,
  options?: { rangeChunkSize?: number }
): Promise<OpenedPdfHandle> {
  let timedOut = false;
  const openPromise = (
    source instanceof Blob
      ? openPdfDocumentFromBlob(source)
      : openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes, options)
  ).then((opened) => {
    if (timedOut) {
      void safeDestroyPdfHandle(opened, 2_000);
    }
    return opened;
  });

  try {
    return await withTimeout(openPromise, timeoutMs, timeoutMessage);
  } catch (err) {
    timedOut = true;
    throw err;
  }
}

interface PdfJsOutlineItem {
  title: string;
  dest: string | unknown[] | null;
  items?: PdfJsOutlineItem[];
}

async function resolveOutlinePageNumber(
  pdfDoc: PDFDocumentProxy,
  dest: string | unknown[] | null
): Promise<number | null> {
  if (!dest) return null;
  try {
    const resolved = typeof dest === 'string' ? await pdfDoc.getDestination(dest) : dest;
    if (!Array.isArray(resolved) || resolved.length === 0) return null;
    const ref = resolved[0];
    let pageNumber: number | null = null;
    if (typeof ref === 'number') {
      pageNumber = Math.trunc(ref) + 1;
    } else if (ref && typeof ref === 'object') {
      const idx = await pdfDoc.getPageIndex(ref as never);
      pageNumber = Math.trunc(idx) + 1;
    }
    if (
      pageNumber === null ||
      !Number.isFinite(pageNumber) ||
      pageNumber < 1 ||
      pageNumber > pdfDoc.numPages
    ) {
      return null;
    }
    return pageNumber;
  } catch {
    return null;
  }
}

export async function convertOutlineTree(
  pdfDoc: PDFDocumentProxy,
  items: PdfJsOutlineItem[]
): Promise<RawOutlineNode[]> {
  const out: RawOutlineNode[] = [];
  for (const item of items) {
    const pageNumber = await resolveOutlinePageNumber(pdfDoc, item.dest);
    const children =
      item.items && item.items.length > 0
        ? await convertOutlineTree(pdfDoc, item.items)
        : [];
    // Never propagate invalid (<=0) destinations; only adopt valid child page if this node has no explicit broken link or children are valid
    const explicitInvalidDest = Boolean(item.dest) && pageNumber === null && children.length === 0;
    if (explicitInvalidDest) continue;
    const effectivePage = pageNumber ?? children[0]?.pageNumber ?? null;
    if (
      effectivePage !== null &&
      Number.isFinite(effectivePage) &&
      effectivePage >= 1 &&
      effectivePage <= pdfDoc.numPages
    ) {
      out.push({
        title: item.title || '',
        pageNumber: effectivePage,
        children,
      });
    }
  }
  return out;
}

async function extractPageSample(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number
): Promise<{
  sample: PageTextSample;
  linesWithFontSize: { text: string; fontSize: number; x: number; y: number }[];
}> {
  const page = await pdfDoc.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const lineMap = new Map<
    number,
    { parts: Array<{ str: string; x: number }>; maxFont: number; canonicalTopY: number }
  >();

  for (const rawItem of content.items) {
    if (!('str' in rawItem)) continue;
    const str = rawItem.str.trim();
    if (!str) continue;
    const transform = rawItem.transform;
    const fontSize = Math.hypot(transform[0], transform[1]) || Math.abs(transform[3]) || 10;
    const canonicalBox = rawPdfTextItemToCanonicalBox(baseViewport, {
      str: rawItem.str,
      transform,
      width: 'width' in rawItem ? rawItem.width : undefined,
      height: 'height' in rawItem ? rawItem.height : undefined,
    });
    const yBucket = Math.round(canonicalBox.y2 / 4) * 4;
    const existing = lineMap.get(yBucket);
    if (existing) {
      existing.parts.push({ str, x: canonicalBox.x1 });
      existing.maxFont = Math.max(existing.maxFont, fontSize);
    } else {
      lineMap.set(yBucket, {
        parts: [{ str, x: canonicalBox.x1 }],
        maxFont: fontSize,
        canonicalTopY: canonicalBox.y2,
      });
    }
  }

  const orderedLines = Array.from(lineMap.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([, val]) => {
      const sortedParts = val.parts.slice().sort((a, b) => a.x - b.x);
      return {
        text: sortedParts
          .map((p) => p.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim(),
        fontSize: val.maxFont,
        x: sortedParts[0]?.x ?? 0,
        y: val.canonicalTopY,
      };
    })
    .filter((l) => l.text.length > 0);

  const fullText = orderedLines.map((l) => l.text).join('\n');
  const wordCount = fullText.split(/\s+/).filter(Boolean).length;
  page.cleanup();

  return {
    sample: { pageNumber, text: fullText, wordCount },
    linesWithFontSize: orderedLines,
  };
}

/**
 * Extracts MuPDF-compatible top-left `StructuredPageLayout` from an open PDF.js page
 * (used for huge > 120 MB streamed SAF textbooks and open-reader deep scans).
 */
async function extractStructuredPageLayoutFromPdfJs(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number,
  includeLinks = true
): Promise<StructuredPageLayout | null> {
  if (pageNumber < 1 || pageNumber > pdfDoc.numPages) return null;
  const page = await pdfDoc.getPage(pageNumber);
  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const styles = (content as { styles?: Record<string, { fontFamily?: string }> }).styles ?? {};
    const spans: StructuredLayoutSpan[] = [];

    for (const rawItem of content.items) {
      if (!('str' in rawItem)) continue;
      const clean = rawItem.str.replace(/\r/g, '');
      if (!clean.trim()) continue;
      const transform = rawItem.transform;
      const fontSize = Math.hypot(transform[0], transform[1]) || Math.abs(transform[3]) || 10;
      const box = rawPdfTextItemToCanonicalBox(baseViewport, {
        str: rawItem.str,
        transform,
        width: 'width' in rawItem ? rawItem.width : undefined,
        height: 'height' in rawItem ? rawItem.height : undefined,
      });

      const fontKey = 'fontName' in rawItem && typeof rawItem.fontName === 'string' ? rawItem.fontName : '';
      const styleFamily = styles[fontKey]?.fontFamily ?? '';
      let resolvedFontName = '';
      if (fontKey && page.commonObjs.has(fontKey)) {
        try {
          const obj = page.commonObjs.get(fontKey) as { name?: string } | undefined;
          resolvedFontName = obj?.name ?? '';
        } catch {
          resolvedFontName = '';
        }
      }
      const isBold = /bold|black|heavy|demi|semibold/i.test(
        `${fontKey} ${styleFamily} ${resolvedFontName}`
      );
      const isItalic = /italic|oblique/i.test(`${fontKey} ${styleFamily} ${resolvedFontName}`);

      spans.push({
        text: clean,
        x0: box.x1,
        y0: Math.max(0, baseViewport.height - box.y2),
        x1: box.x2,
        y1: Math.max(0, baseViewport.height - box.y1),
        fontSize,
        isBold,
        isItalic,
      });
    }

    let links: StructuredPageLink[] | undefined;
    if (includeLinks) {
      try {
        const internal = await readPageInternalLinks(pdfDoc, page, pageNumber);
        links = internal
          .filter(
            (l): l is PdfInternalLink & { kind: 'internal'; targetPage: number } =>
              l.kind === 'internal' && typeof l.targetPage === 'number'
          )
          .map((l) => ({
            x0: l.rect[0],
            y0: Math.max(0, baseViewport.height - l.rect[3]),
            x1: l.rect[2],
            y1: Math.max(0, baseViewport.height - l.rect[1]),
            targetPdfPage: l.targetPage,
          }));
      } catch {
        links = undefined;
      }
    }

    return {
      pageNumber,
      pageWidth: baseViewport.width,
      pageHeight: baseViewport.height,
      spans,
      links,
    };
  } finally {
    page.cleanup();
  }
}

async function extractPrintedTocFromPdfDoc(
  pdfDoc: PDFDocumentProxy,
  bookId: string,
  onProgress?: (statusText: string) => void,
  options?: {
    tocStartPage?: number;
    tocEndPage?: number;
    pageSamples?: Map<number, PageTextSample>;
    printedPage1PdfPageOverride?: number | null;
  }
): Promise<{
  topics: TopicSection[];
  coreStartPage: number;
  coreEndPage: number;
  offsetDetection: OffsetDetectionResult;
  tocPageRange: [number, number];
  parsedEntries: ParsedTocEntry[];
} | null> {
  const numPages = pdfDoc.numPages;
  const samples = options?.pageSamples ?? new Map<number, PageTextSample>();
  const defaultFrontLimit = Math.min(numPages, Math.max(32, Math.ceil(numPages * 0.1)));
  const scanStart = Math.max(1, Math.min(numPages, options?.tocStartPage ?? 1));
  const scanEnd = Math.max(scanStart, Math.min(numPages, options?.tocEndPage ?? defaultFrontLimit));
  const explicitUserRange =
    options?.tocStartPage !== undefined || options?.tocEndPage !== undefined;

  const tocPages: Array<{
    pageNumber: number;
    lines: PositionedTocLineInput[];
  }> = [];

  let previousWasToc = false;
  let consecutiveNonTocAfterStart = 0;

  onProgress?.(`Checking pages ${scanStart}–${scanEnd} for printed Contents…`);

  for (let p = scanStart; p <= scanEnd; p++) {
    const { sample, linesWithFontSize } = await extractPageSample(pdfDoc, p);
    samples.set(p, sample);

    const page = await pdfDoc.getPage(p);
    let internalLinks: PdfInternalLink[] = [];
    try {
      internalLinks = await readPageInternalLinks(pdfDoc, page, p);
    } catch {
      internalLinks = [];
    } finally {
      page.cleanup();
    }

    const isCandidate = explicitUserRange
      ? linesWithFontSize.length >= 2
      : isPrintedTocPageCandidate(sample, numPages, {
          previousWasToc,
          internalLinkCount: internalLinks.filter((l) => l.kind === 'internal').length,
        });

    if (isCandidate) {
      previousWasToc = true;
      consecutiveNonTocAfterStart = 0;

      const internalTargets = internalLinks.filter(
        (l): l is PdfInternalLink & { kind: 'internal'; targetPage: number } =>
          l.kind === 'internal' && typeof l.targetPage === 'number'
      );

      const positionedLines: PositionedTocLineInput[] = linesWithFontSize.map((line) => {
        const lineY = line.y;
        const matchingLink = internalTargets.find(
          (lnk) => lineY >= lnk.rect[1] - 8 && lineY <= lnk.rect[3] + 8
        );
        return {
          text: line.text,
          x: line.x,
          y: line.y,
          ...(matchingLink ? { targetPdfPage: matchingLink.targetPage } : {}),
        };
      });

      tocPages.push({ pageNumber: p, lines: positionedLines });
    } else if (previousWasToc) {
      consecutiveNonTocAfterStart += 1;
      if (consecutiveNonTocAfterStart >= 2) break;
    }
  }

  if (tocPages.length === 0) return null;

  const allTocLines = tocPages.flatMap((tp) => tp.lines);
  const parsedEntries = parsePrintedTocFromPositionedLines(allTocLines);
  const minRequired = explicitUserRange ? 2 : 3;
  if (parsedEntries.length < minRequired) return null;

  let pageLabels: (string | null)[] | null = null;
  try {
    pageLabels = await pdfDoc.getPageLabels();
  } catch {
    pageLabels = null;
  }

  let offsetDetection: OffsetDetectionResult;
  if (
    typeof options?.printedPage1PdfPageOverride === 'number' &&
    options.printedPage1PdfPageOverride >= 1 &&
    options.printedPage1PdfPageOverride <= numPages
  ) {
    const p1 = Math.round(options.printedPage1PdfPageOverride);
    offsetDetection = {
      printedPage1PdfPage: p1,
      pageOffset: p1 - 1,
      confidence: 'high',
      sourceLabel: `User alignment (Printed p. 1 = PDF p. ${p1})`,
    };
  } else {
    offsetDetection = detectPrintedPageOffset({
      entries: parsedEntries,
      totalPages: numPages,
      pageLabels,
      pageSamples: samples,
    });

    // If offset confidence is still low, probe a few candidate body pages near first chapter
    if (offsetDetection.confidence === 'low') {
      const firstBodyEntry = parsedEntries.find((e) => e.printedPage >= 1 && e.title.length >= 6);
      if (firstBodyEntry) {
        const lastTocPage = tocPages[tocPages.length - 1].pageNumber;
        const maxProbe = Math.min(numPages, lastTocPage + 36);
        const probePages: number[] = [];
        // Candidate printedPage1 anchors: right after last TOC page up to +35
        for (let p = Math.max(1, firstBodyEntry.printedPage); p <= Math.min(numPages, firstBodyEntry.printedPage + 35); p++) {
          if (p <= lastTocPage && lastTocPage > 4) continue;
          if (!samples.has(p) && p <= maxProbe + firstBodyEntry.printedPage) {
            probePages.push(p);
          }
          if (probePages.length >= 16) break;
        }
        for (const p of probePages) {
          try {
            const { sample } = await extractPageSample(pdfDoc, p);
            samples.set(p, sample);
          } catch {
            // Skip probe page
          }
        }
        offsetDetection = detectPrintedPageOffset({
          entries: parsedEntries,
          totalPages: numPages,
          pageLabels,
          pageSamples: samples,
        });
      }
    }
  }

  const built = buildTopicsFromParsedToc(
    bookId,
    parsedEntries,
    numPages,
    offsetDetection.pageOffset,
    samples
  );
  if (built.topics.filter(isActiveStudyTopic).length < 2) {
    return null;
  }

  return {
    topics: built.topics,
    coreStartPage: built.coreStartPage,
    coreEndPage: built.coreEndPage,
    offsetDetection,
    tocPageRange: [tocPages[0].pageNumber, tocPages[tocPages.length - 1].pageNumber],
    parsedEntries,
  };
}

/**
 * Quickly auto-detects `Printed p. 1 = PDF p. N` on an already-open PDFDocumentProxy
 * using page labels, printed TOC links, and chapter heading probes.
 */
export async function detectOpenPdfPageOffsetQuick(
  pdfDoc: PDFDocumentProxy,
  sampleEntries: ReadonlyArray<ParsedTocEntry> = []
): Promise<OffsetDetectionResult> {
  const numPages = pdfDoc.numPages;
  let pageLabels: (string | null)[] | null = null;
  try {
    pageLabels = await pdfDoc.getPageLabels();
  } catch {
    pageLabels = null;
  }

  const initial = detectPrintedPageOffset({
    entries: sampleEntries,
    totalPages: numPages,
    pageLabels,
  });
  if (initial.confidence === 'high') {
    return initial;
  }

  const printedResult = await extractPrintedTocFromPdfDoc(pdfDoc, 'probe');
  if (printedResult && printedResult.offsetDetection.confidence !== 'low') {
    return printedResult.offsetDetection;
  }

  return initial;
}

/**
 * Quickly auto-detects `Printed p. 1 = PDF p. N` from a stored PDF source.
 */
export async function detectPdfPageOffsetQuick(
  source: Blob | { safUri: string; fileSizeBytes: number },
  sampleEntries: ReadonlyArray<ParsedTocEntry> = []
): Promise<OffsetDetectionResult> {
  const { pdfDoc, destroy } =
    source instanceof Blob
      ? await openPdfDocumentFromBlob(source)
      : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
  try {
    return await detectOpenPdfPageOffsetQuick(pdfDoc, sampleEntries);
  } finally {
    await destroy();
  }
}

async function tryEnrichBareOutlineWithPdfDoc(
  pdfDoc: PDFDocumentProxy,
  bookId: string,
  outlineNodes: RawOutlineNode[],
  initialResult: {
    topics: TopicSection[];
    coreStartPage: number;
    coreEndPage: number;
    detectionMethod: DetectionMethod;
  },
  totalPages: number,
  pageSamples: Map<number, PageTextSample>,
  onProgress?: (statusText: string) => void
): Promise<{
  result: {
    topics: TopicSection[];
    coreStartPage: number;
    coreEndPage: number;
    detectionMethod: DetectionMethod;
  };
  usable: boolean;
} | null> {
  const active = initialResult.topics.filter(isActiveStudyTopic);
  const bareTopics = active.filter(
    (t) =>
      isUnlabeledNumericOrRomanTitle(t.title) ||
      (!t.isContainerNode && isBareNumberedWrapperTitle(t.title))
  );
  if (bareTopics.length === 0) return null;

  const pagesToSample = new Set<number>();
  for (const t of bareTopics) {
    if (!pageSamples.has(t.startPage)) {
      pagesToSample.add(t.startPage);
    }
    if (pagesToSample.size >= 400) break;
  }

  if (pagesToSample.size > 0) {
    onProgress?.(`Resolving titles for ${pagesToSample.size} numbered chapters…`);
    for (const p of pagesToSample) {
      try {
        const { sample } = await extractPageSample(pdfDoc, p);
        pageSamples.set(p, sample);
      } catch {
        // Skip unreadable page
      }
    }
  }

  const enriched = buildTopicsFromOutline(bookId, outlineNodes, totalPages, pageSamples);
  const enrichedQuality = evaluateOutlineQuality(enriched.topics, totalPages);
  return { result: enriched, usable: enrichedQuality.usable };
}

function computeCoreSamplePages(
  result: { coreStartPage: number; coreEndPage: number },
  totalPages: number
) {
  const coreSampleEnd = Math.min(totalPages, result.coreEndPage, result.coreStartPage + 3);
  const extraPages = new Set<number>();
  for (let p = result.coreStartPage; p <= coreSampleEnd; p++) extraPages.add(p);
  const coreSpan = Math.max(1, result.coreEndPage - result.coreStartPage);
  extraPages.add(Math.min(totalPages, Math.round(result.coreStartPage + coreSpan * 0.35)));
  extraPages.add(Math.min(totalPages, Math.round(result.coreStartPage + coreSpan * 0.65)));
  return extraPages;
}

export interface AnalyzedPdfStructureResult {
  totalPages: number;
  topics: TopicSection[];
  coreStartPage: number;
  coreEndPage: number;
  detectionMethod: DetectionMethod;
  metadataTitle?: string;
  embeddedMetadata: EmbeddedPdfMetadata;
  sampledIndexEntries: IndexedPageTextEntry[];
}

/**
 * Extracts outline / typography topic hierarchy from an already-open PDF.js document proxy.
 * Shared by initial import (`analyzePdfStructure`), in-reader TOC detection, and deep scan.
 */
export async function analyzeOpenPdfStructure(
  pdfDoc: PDFDocumentProxy,
  bookId: string,
  onProgress?: (statusText: string) => void,
  fileNameHint = ''
): Promise<AnalyzedPdfStructureResult> {
  const totalPages = pdfDoc.numPages;
  let metadataTitle: string | undefined;
  let metadataAuthor: string | undefined;
  let metadataSubject: string | undefined;
  let metadataKeywords: string[] | undefined;

  try {
    const meta = await pdfDoc.getMetadata();
    const info = meta.info as Record<string, unknown> | undefined;
    if (info && typeof info.Title === 'string' && info.Title.trim().length > 0) {
      metadataTitle = info.Title.trim();
    }
    if (info && typeof info.Author === 'string' && info.Author.trim().length > 0) {
      metadataAuthor = info.Author.trim();
    }
    if (info && typeof info.Subject === 'string' && info.Subject.trim().length > 0) {
      metadataSubject = info.Subject.trim();
    }
    if (info && typeof info.Keywords === 'string' && info.Keywords.trim().length > 0) {
      const kw = info.Keywords.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
      if (kw.length > 0) metadataKeywords = kw;
    }
  } catch {
    // Optional PDF metadata
  }

  const extractFrontHints = (samples: Map<number, PageTextSample>) => {
    let detectedIsbn: string | undefined;
    let detectedYear: number | undefined;
    for (let p = 1; p <= Math.min(totalPages, 8); p++) {
      const s = samples.get(p);
      if (!s?.text) continue;
      if (!detectedIsbn) detectedIsbn = extractIsbnFromText(s.text);
      if (!detectedYear) detectedYear = extractCopyrightYearFromText(s.text);
      if (detectedIsbn && detectedYear) break;
    }
    return { detectedIsbn, detectedYear };
  };

  const buildEmbeddedSummary = (samples: Map<number, PageTextSample>): EmbeddedPdfMetadata => {
    const { detectedIsbn, detectedYear } = extractFrontHints(samples);
    return {
      title: metadataTitle,
      author: metadataAuthor,
      subject: metadataSubject,
      keywords: metadataKeywords,
      detectedIsbn,
      detectedYear,
      titleLooksSuspicious: isSuspiciousEmbeddedTitle(metadataTitle, fileNameHint),
      cleanedFileName: cleanTextbookFileName(fileNameHint || metadataTitle || 'Untitled Textbook'),
    };
  };

  const buildSampledIndexEntries = (
    samples: Map<number, PageTextSample>
  ): IndexedPageTextEntry[] => {
    const now = Date.now();
    const entries: IndexedPageTextEntry[] = [];
    for (const s of samples.values()) {
      const cleanText = normalizePdfTextLigatures(s.text ?? '').trim();
      if (cleanText.length < 16) continue;
      sharedPageTextLruCache.set(bookId, s.pageNumber, cleanText);
      const isReferencePage = detectReferenceOrIndexPage(cleanText);
      entries.push({
        id: buildPageTextEntryId(bookId, s.pageNumber),
        bookId,
        pageNumber: s.pageNumber,
        text: cleanText,
        updatedAt: now,
        indexVersion: CURRENT_INDEX_VERSION,
        ...(isReferencePage ? { isReferencePage: true } : {}),
      });
    }
    entries.sort((a, b) => a.pageNumber - b.pageNumber);
    return entries;
  };

  onProgress?.('Inspecting embedded Table of Contents...');
  const rawOutline = (await pdfDoc.getOutline()) as PdfJsOutlineItem[] | null;
  const pageSamples = new Map<number, PageTextSample>();
  let rejectedOutlineNodes: RawOutlineNode[] | null = null;
  let rejectedOutlineResult:
    | {
        topics: TopicSection[];
        coreStartPage: number;
        coreEndPage: number;
        detectionMethod: DetectionMethod;
      }
    | null = null;

  if (rawOutline && rawOutline.length > 0) {
    const outlineNodes = await convertOutlineTree(pdfDoc, rawOutline);
    const hasAnyOutline =
      outlineNodes.length >= 1 &&
      (outlineNodes.length >= 2 || outlineNodes[0].children.length >= 1);
    if (hasAnyOutline) {
      const pagesToCheck = new Set<number>();
      const frontLimit = Math.min(totalPages, Math.max(6, Math.ceil(totalPages * 0.08)));
      const backStart = Math.max(1, totalPages - Math.max(3, Math.ceil(totalPages * 0.06)));

      for (let p = 1; p <= frontLimit && pagesToCheck.size < 10; p++) pagesToCheck.add(p);
      for (let p = backStart; p <= totalPages && pagesToCheck.size < 18; p++) pagesToCheck.add(p);

      onProgress?.('Verifying front & back matter boundaries...');
      for (const p of pagesToCheck) {
        const { sample } = await extractPageSample(pdfDoc, p);
        pageSamples.set(p, sample);
      }

      const initialResult = buildTopicsFromOutline(bookId, outlineNodes, totalPages, pageSamples);
      const quality = evaluateOutlineQuality(initialResult.topics, totalPages);
      if (quality.usable) {
        const extraPages = computeCoreSamplePages(initialResult, totalPages);
        for (const p of extraPages) {
          if (!pageSamples.has(p)) {
            try {
              const { sample } = await extractPageSample(pdfDoc, p);
              pageSamples.set(p, sample);
            } catch {
              // Skip non-critical opening sample cleanly
            }
          }
        }

        return {
          totalPages,
          ...initialResult,
          metadataTitle,
          embeddedMetadata: buildEmbeddedSummary(pageSamples),
          sampledIndexEntries: buildSampledIndexEntries(pageSamples),
        };
      }
      rejectedOutlineNodes = outlineNodes;
      rejectedOutlineResult = initialResult;
    }
  }

  // Fallback Tiers 1–3: Anchor-Guided Printed Contents + Body Heading Extractor
  onProgress?.('Scanning printed Contents & chapter headings…');
  const anchorResult = await runAnchorGuidedStructureExtraction({
    bookId,
    totalPages,
    engineUsed: 'streamed_fallback',
    loadPageLayout: (p) => extractStructuredPageLayoutFromPdfJs(pdfDoc, p, p <= Math.max(44, Math.ceil(totalPages * 0.14))),
    getPageLabels: async () => {
      try {
        return await pdfDoc.getPageLabels();
      } catch {
        return null;
      }
    },
    onProgress,
  });

  const anchorActive = anchorResult.topics.filter(isActiveStudyTopic);
  if (anchorActive.length >= 2 && evaluateOutlineQuality(anchorResult.topics, totalPages).usable) {
    return {
      totalPages,
      topics: anchorResult.topics,
      coreStartPage: anchorResult.coreStartPage,
      coreEndPage: anchorResult.coreEndPage,
      detectionMethod: anchorResult.usedPrintedToc ? 'deep_scan' : 'typography',
      metadataTitle,
      embeddedMetadata: buildEmbeddedSummary(pageSamples),
      sampledIndexEntries: buildSampledIndexEntries(pageSamples),
    };
  }

  // If Anchor-Guided printed TOC could not extract a usable outline (e.g. image-scanned Contents)
  // and embedded outline failed only because nodes had bare numeric labels ("1", "2", ...),
  // resolve those chapter titles directly from each target PDF page.
  if (rejectedOutlineNodes && rejectedOutlineResult) {
    const enriched = await tryEnrichBareOutlineWithPdfDoc(
      pdfDoc,
      bookId,
      rejectedOutlineNodes,
      rejectedOutlineResult,
      totalPages,
      pageSamples,
      onProgress
    );
    if (enriched && enriched.usable) {
      return {
        totalPages,
        ...enriched.result,
        metadataTitle,
        embeddedMetadata: buildEmbeddedSummary(pageSamples),
        sampledIndexEntries: buildSampledIndexEntries(pageSamples),
      };
    }
  }

  if (anchorActive.length >= 2) {
    return {
      totalPages,
      topics: anchorResult.topics,
      coreStartPage: anchorResult.coreStartPage,
      coreEndPage: anchorResult.coreEndPage,
      detectionMethod: anchorResult.usedPrintedToc ? 'deep_scan' : 'typography',
      metadataTitle,
      embeddedMetadata: buildEmbeddedSummary(pageSamples),
      sampledIndexEntries: buildSampledIndexEntries(pageSamples),
    };
  }

  const scanned = buildScannedFallbackTopics(bookId, totalPages, pageSamples);
  return {
    totalPages,
    ...scanned,
    metadataTitle,
    embeddedMetadata: buildEmbeddedSummary(pageSamples),
    sampledIndexEntries: buildSampledIndexEntries(pageSamples),
  };
}

/**
 * Analyzes an imported PDF textbook (from 10 MB to 500 MB) cleanly without
 * freezing the UI or loading the entire file into RAM.
 * Priority:
 *  1. Valid embedded PDF Outline / Bookmark tree verified via quality gate
 *  2. Offline Anchor-Guided MuPDF WASM extraction (<= 120 MB) or streamed layout fallback
 *  3. Honest scanned-PDF fallback
 */
export async function analyzePdfStructure(
  bookId: string,
  source: Blob | { safUri: string; fileSizeBytes: number },
  onProgress?: (statusText: string) => void,
  fileNameHint = ''
): Promise<AnalyzedPdfStructureResult> {
  onProgress?.('Opening PDF structure...');
  const { pdfDoc, destroy } =
    source instanceof Blob
      ? await openPdfDocumentFromBlob(source)
      : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);

  try {
    const analyzed = await analyzeOpenPdfStructure(pdfDoc, bookId, onProgress, fileNameHint);
    // If initial streamed inspection still landed on scanned/minimal fallback, try full MuPDF WASM pass (<= 120 MB)
    const activeCount = analyzed.topics.filter(isActiveStudyTopic).length;
    if (
      (analyzed.detectionMethod === 'scanned_fallback' || activeCount < 3) &&
      analyzed.totalPages >= 20
    ) {
      try {
        const bytes = await tryReadSourceBytesForMuPdf(source, onProgress);
        if (bytes) {
          const muDoc = await openMuPdfFromBytes(bytes);
          try {
            const muScan = await runAnchorGuidedStructureExtraction({
              bookId,
              totalPages: analyzed.totalPages,
              engineUsed: 'mupdf_wasm',
              loadPageLayout: async (p) => muDoc.loadStructuredPage(p),
              getPageLabels: async () =>
                Array.from({ length: Math.min(muDoc.numPages, 90) }, (_, idx) =>
                  muDoc.getPageLabel(idx + 1)
                ),
              onProgress,
            });
            if (muScan.topics.filter(isActiveStudyTopic).length > activeCount) {
              return {
                ...analyzed,
                topics: muScan.topics,
                coreStartPage: muScan.coreStartPage,
                coreEndPage: muScan.coreEndPage,
                detectionMethod: muScan.usedPrintedToc ? 'deep_scan' : 'typography',
              };
            }
          } finally {
            muDoc.destroy();
          }
        }
      } catch {
        // Keep initial analyzed result cleanly if MuPDF unavailable
      }
    }
    return analyzed;
  } finally {
    await destroy();
  }
}

/**
 * Locates the vertical fraction (0..1 from top) of a section title on its
 * starting PDF page so mid-page clinical topics auto-scroll straight to the heading.
 */
export async function findHeadingYFraction(
  page: PDFPageProxy,
  topicTitle: string
): Promise<number | null> {
  try {
    const cleanTarget = topicTitle
      .replace(/^\d+(\.\d+)*\.?\s*/, '')
      .replace(/\s*\(Part\s+\d+\)\s*$/i, '')
      .toLowerCase()
      .trim();
    if (cleanTarget.length < 3) return null;

    const words = cleanTarget.split(/\s+/).filter((w) => w.length >= 3).slice(0, 5);
    if (words.length === 0) return null;

    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();

    let bestScore = 0;
    let bestTopFrac: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const trimmed = item.str.trim();
      if (trimmed.length < 3) continue;
      const lower = trimmed.toLowerCase();

      let score = 0;
      if (lower === cleanTarget) {
        score = 100;
      } else if (lower.startsWith(cleanTarget) || cleanTarget.startsWith(lower)) {
        score = 80;
      } else {
        const matchedWords = words.filter((w) => lower.includes(w)).length;
        if (matchedWords === 0) continue;
        score = (matchedWords / words.length) * 60;
      }

      // Strongly prefer short heading-like lines over long body prose sentences
      if (trimmed.length <= cleanTarget.length + 24) {
        score += 15;
      } else if (trimmed.length > 90) {
        score -= 25;
      }

      const fontHeight = Math.hypot(item.transform[2], item.transform[3]) || Math.abs(item.transform[0]) || 12;
      // Bonus for slightly larger heading typography
      score += Math.min(18, fontHeight * 0.8);

      const canonicalBox = rawPdfTextItemToCanonicalBox(viewport, {
        str: item.str,
        transform: item.transform,
        width: 'width' in item ? item.width : undefined,
        height: 'height' in item ? item.height : undefined,
      });
      // Top edge of the heading glyph box + a subtle leading cushion above it
      const topOfHeadingY = canonicalBox.y2 + fontHeight * 0.25;
      const fracFromTop = 1 - topOfHeadingY / viewport.height;

      if (fracFromTop >= 0.02 && fracFromTop <= 0.92 && score > bestScore) {
        bestScore = score;
        bestTopFrac = Math.max(0.01, fracFromTop);
      }
    }

    return bestScore >= 40 ? bestTopFrac : null;
  } catch {
    return null;
  }
}

function mapRgbToHighlightColor(c?: number[] | Uint8ClampedArray): HighlightColor {
  if (!c || c.length < 3) return 'amber';
  const r = c[0] > 1 ? c[0] / 255 : c[0];
  const g = c[1] > 1 ? c[1] / 255 : c[1];
  const b = c[2] > 1 ? c[2] / 255 : c[2];

  const palette: { key: HighlightColor; rgb: [number, number, number] }[] = [
    { key: 'amber', rgb: [0.97, 0.85, 0.30] },
    { key: 'sage', rgb: [0.49, 0.88, 0.71] },
    { key: 'slate', rgb: [0.49, 0.77, 0.97] },
    { key: 'rose', rgb: [0.99, 0.64, 0.69] },
    { key: 'violet', rgb: [0.77, 0.71, 0.99] },
    { key: 'peach', rgb: [0.99, 0.73, 0.45] },
  ];

  let best: HighlightColor = 'amber';
  let bestDist = Infinity;
  for (const entry of palette) {
    const dr = r - entry.rgb[0];
    const dg = g - entry.rgb[1];
    const db = b - entry.rgb[2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = entry.key;
    }
  }
  return best;
}

/**
 * Extracts pre-existing standard PDF /Highlight, /Underline, /Ink, and /Text annotations already
 * embedded inside the user's PDF file (e.g., created in Xodo, Preview, or Adobe)
 * so they appear visibly inside Vade without duplicating them.
 */
export async function readEmbeddedPdfAnnotations(
  page: PDFPageProxy,
  bookId: string,
  pageNumber: number
): Promise<PdfAnnotation[]> {
  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const rawAnnots = await page.getAnnotations();
    const out: PdfAnnotation[] = [];

    for (let i = 0; i < rawAnnots.length; i++) {
      const a = rawAnnots[i] as {
        subtype?: string;
        rect?: number[];
        quadPoints?: Float32Array | number[];
        inkLists?: (Float32Array | number[])[];
        borderStyle?: { width?: number };
        color?: Uint8ClampedArray | number[];
        contentsObj?: { str?: string };
        contents?: string;
        id?: string;
      };

      if (
        a.subtype !== 'Highlight' &&
        a.subtype !== 'Underline' &&
        a.subtype !== 'Ink' &&
        a.subtype !== 'Text'
      ) {
        continue;
      }

      const rects: PdfRect[] = [];
      if (a.quadPoints && a.quadPoints.length >= 8) {
        for (let q = 0; q + 7 < a.quadPoints.length; q += 8) {
          rects.push(rawPdfQuadToCanonical(baseViewport, a.quadPoints, q));
        }
      } else if (a.rect && a.rect.length === 4) {
        rects.push(rawPdfRectToCanonical(baseViewport, a.rect));
      }

      let strokes: { x: number; y: number }[][] | undefined;
      if (a.subtype === 'Ink' && Array.isArray(a.inkLists) && a.inkLists.length > 0) {
        strokes = a.inkLists
          .map((list) => {
            const pts: { x: number; y: number }[] = [];
            for (let k = 0; k + 1 < list.length; k += 2) {
              pts.push(
                rawPdfPointToCanonical(baseViewport, Number(list[k]), Number(list[k + 1]))
              );
            }
            return pts;
          })
          .filter((s) => s.length >= 2);
        if (strokes.length === 0) continue;
      }

      if (rects.length === 0 && (!strokes || strokes.length === 0)) continue;

      const noteText = a.contentsObj?.str || a.contents || undefined;
      const kind: PdfAnnotation['kind'] =
        a.subtype === 'Text'
          ? 'note'
          : a.subtype === 'Underline'
          ? 'underline'
          : a.subtype === 'Ink'
          ? 'ink'
          : 'highlight';

      out.push({
        id: `pdf_${bookId}_p${pageNumber}_${a.id ?? i}`,
        bookId,
        pageNumber,
        kind,
        color: mapRgbToHighlightColor(a.color),
        rects,
        strokes,
        strokeWidth: a.borderStyle?.width ?? (kind === 'ink' ? 2.0 : undefined),
        noteText,
        createdAt: 0,
        syncedToPdf: true,
        source: 'imported_pdf',
      });
    }

    return out;
  } catch {
    return [];
  }
}

/**
 * Extracts clickable PDF /Link annotations (internal destinations, named actions, and
 * safe external URLs) from a page. Uses per-call memoization for destination strings
 * and page references so dense Table of Contents pages in 1,000+ page medical textbooks
 * resolve without redundant worker round-trips.
 */
export async function readPageInternalLinks(
  pdfDoc: PDFDocumentProxy,
  page: PDFPageProxy,
  pageNumber: number
): Promise<PdfInternalLink[]> {
  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const rawAnnots = await page.getAnnotations({ intent: 'display' });
    if (!Array.isArray(rawAnnots) || rawAnnots.length === 0) return [];

    const destStringCache = new Map<string, unknown>();
    const pageRefCache = new Map<string, number | null>();
    const totalPages = pdfDoc.numPages;

    const resolvePageIndex = async (ref: unknown): Promise<number | null> => {
      if (!ref || typeof ref !== 'object') return null;
      const r = ref as { num?: number; gen?: number };
      const cacheKey =
        typeof r.num === 'number' && typeof r.gen === 'number'
          ? `${r.num}_${r.gen}`
          : null;
      if (cacheKey && pageRefCache.has(cacheKey)) {
        return pageRefCache.get(cacheKey) ?? null;
      }
      try {
        const idx = await pdfDoc.getPageIndex(ref as Parameters<PDFDocumentProxy['getPageIndex']>[0]);
        if (cacheKey) pageRefCache.set(cacheKey, idx);
        return idx;
      } catch {
        if (cacheKey) pageRefCache.set(cacheKey, null);
        return null;
      }
    };

    const links: PdfInternalLink[] = [];

    for (let i = 0; i < rawAnnots.length; i++) {
      const a = rawAnnots[i] as {
        id?: string;
        subtype?: string;
        rect?: number[];
        dest?: string | unknown[];
        action?: string;
        url?: string;
        unsafeUrl?: string;
      };

      if (a.subtype !== 'Link') continue;
      if (!Array.isArray(a.rect) || a.rect.length !== 4) continue;
      const rawLinkRect: [number, number, number, number] = [
        Number(a.rect[0]),
        Number(a.rect[1]),
        Number(a.rect[2]),
        Number(a.rect[3]),
      ];
      if (!rawLinkRect.every((n) => Number.isFinite(n))) continue;
      const canonicalLinkRect = rawPdfRectToCanonical(baseViewport, rawLinkRect);
      const rect: [number, number, number, number] = [
        canonicalLinkRect.x1,
        canonicalLinkRect.y1,
        canonicalLinkRect.x2,
        canonicalLinkRect.y2,
      ];
      if (Math.abs(rect[2] - rect[0]) < 1 || Math.abs(rect[3] - rect[1]) < 1) continue;

      const linkId = `link_p${pageNumber}_${a.id ?? i}`;

      // 1. Internal PDF destination (named destination string OR explicit array)
      if (a.dest !== undefined && a.dest !== null) {
        let destArray: unknown = a.dest;
        if (typeof a.dest === 'string') {
          if (destStringCache.has(a.dest)) {
            destArray = destStringCache.get(a.dest);
          } else {
            try {
              destArray = await pdfDoc.getDestination(a.dest);
            } catch {
              destArray = null;
            }
            destStringCache.set(a.dest, destArray);
          }
        }

        const parsed = await parsePdfDestArray(destArray, resolvePageIndex, {
          totalPages,
        });
        if (parsed) {
          links.push({
            id: linkId,
            kind: 'internal',
            rect,
            targetPage: parsed.pageNumber,
            destTopPdfY: parsed.destTopPdfY,
            targetYFraction: parsed.targetYFraction,
            label: formatPdfLinkLabel({
              kind: 'internal',
              targetPage: parsed.pageNumber,
            }),
          });
          continue;
        }
      }

      // 2. Standard PDF Named Action (FirstPage, PrevPage, NextPage, LastPage, GoBack)
      const namedAction = normalizeNamedAction(a.action);
      if (namedAction) {
        links.push({
          id: linkId,
          kind: 'named_action',
          rect,
          namedAction,
          label: formatPdfLinkLabel({
            kind: 'named_action',
            namedAction,
          }),
        });
        continue;
      }

      // 3. Sanitized external URI (https:, http:, mailto: only)
      const safeUrl = sanitizeExternalLinkUrl(a.url ?? a.unsafeUrl);
      if (safeUrl) {
        links.push({
          id: linkId,
          kind: 'external',
          rect,
          url: safeUrl,
          label: formatPdfLinkLabel({
            kind: 'external',
            url: safeUrl,
          }),
        });
      }
    }

    return links;
  } catch {
    return [];
  }
}

/**
 * Extracts clean, ligature-normalized, de-hyphenated, column-ordered text for a single PDF page
 * alongside a reference/subject-index flag for Indexing v2.
 */
async function extractCleanPageTextForIndex(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number
): Promise<{ text: string; isReferencePage: boolean }> {
  const page = await pdfDoc.getPage(pageNumber);
  try {
    const viewport = page.getViewport({ scale: 1 });
    const originX =
      Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[0])
        ? viewport.viewBox[0]
        : 0;
    const originY =
      Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[1])
        ? viewport.viewBox[1]
        : 0;
    const content = await page.getTextContent();
    const spans: IndexableSpan[] = [];
    for (const rawItem of content.items) {
      if (!('str' in rawItem) || !rawItem.str) continue;
      const tr = rawItem.transform;
      const fontSize = Math.hypot(tr[0], tr[1]) || Math.abs(tr[3]) || 10;
      const width =
        typeof rawItem.width === 'number' && Number.isFinite(rawItem.width) ? rawItem.width : 0;
      spans.push({
        str: rawItem.str,
        x: tr[4] - originX,
        y: tr[5] - originY,
        width,
        height: fontSize,
      });
    }
    const text = buildCleanIndexedPageTextFromSpans(spans, viewport.width);
    const isReferencePage = detectReferenceOrIndexPage(text);
    return { text, isReferencePage };
  } finally {
    page.cleanup();
  }
}

/**
 * Passively persists a single already-viewed PDF page into IndexedDB as a clean v2 index entry
 * without blocking rendering or duplicating existing v2 entries.
 */
export async function persistPassivePageIndex(
  bookId: string,
  pdfDoc: PDFDocumentProxy,
  pageNumber: number
): Promise<boolean> {
  try {
    const hit = await getIndexedPageEntry(bookId, pageNumber);
    if (hit && (hit.indexVersion ?? 1) >= CURRENT_INDEX_VERSION) {
      return false;
    }
    const { text, isReferencePage } = await extractCleanPageTextForIndex(pdfDoc, pageNumber);
    sharedPageTextLruCache.set(bookId, pageNumber, text);
    await savePageTextEntries([
      {
        id: buildPageTextEntryId(bookId, pageNumber),
        bookId,
        pageNumber,
        text,
        updatedAt: Date.now(),
        indexVersion: CURRENT_INDEX_VERSION,
        ...(isReferencePage ? { isReferencePage: true } : {}),
      },
    ]);
    return true;
  } catch {
    return false;
  }
}

/**
 * Extracts clean v2 text for a targeted list of candidate chapter pages (using streaming
 * byte-range access), persists any unindexed pages into IndexedDB, and returns them for
 * immediate BM25 / Concept Dossier indexing.
 */
export async function extractTargetedBookPagesOffline(
  bookId: string,
  source: Blob | { safUri: string; fileSizeBytes: number },
  pageNumbers: number[],
  signal?: AbortSignal,
  onPageExtracted?: (pageNumber: number) => void
): Promise<IndexedPageTextEntry[]> {
  const uniquePages = Array.from(
    new Set(pageNumbers.filter((p) => Number.isFinite(p) && p >= 1).map((p) => Math.floor(p)))
  ).sort((a, b) => a - b);
  if (uniquePages.length === 0 || signal?.aborted) return [];

  const pagesToExtract: number[] = [];
  for (const p of uniquePages) {
    if (signal?.aborted) break;
    try {
      const existing = await getIndexedPageEntry(bookId, p);
      if (existing && (existing.indexVersion ?? 1) >= CURRENT_INDEX_VERSION) {
        onPageExtracted?.(p);
        continue;
      }
    } catch {
      // Proceed with extraction
    }
    pagesToExtract.push(p);
  }

  if (pagesToExtract.length === 0 || signal?.aborted) return [];

  let handle: OpenedPdfHandle | null = null;
  const extracted: IndexedPageTextEntry[] = [];
  try {
    handle = await openPdfSourceWithTimeout(
      source,
      18_000,
      'Timed out opening PDF for targeted chapter scan',
      { rangeChunkSize: 512 * 1024 }
    );
    const totalPages = handle.pdfDoc.numPages;

    for (const p of pagesToExtract) {
      if (signal?.aborted) break;
      if (p < 1 || p > totalPages) continue;
      try {
        const { text, isReferencePage } = await withTimeout(
          extractCleanPageTextForIndex(handle.pdfDoc, p),
          12_000,
          `Page ${p} targeted scan timed out`
        );
        sharedPageTextLruCache.set(bookId, p, text);
        extracted.push({
          id: buildPageTextEntryId(bookId, p),
          bookId,
          pageNumber: p,
          text,
          updatedAt: Date.now(),
          indexVersion: CURRENT_INDEX_VERSION,
          ...(isReferencePage ? { isReferencePage: true } : {}),
        });
      } catch {
        // Skip unreadable page without failing the live scan
      }
      onPageExtracted?.(p);
      await new Promise((r) => setTimeout(r, 0));
    }

    if (extracted.length > 0) {
      await safeSavePageTextEntries(extracted);
    }
    return extracted;
  } catch {
    return extracted;
  } finally {
    await safeDestroyPdfHandle(handle);
  }
}

export interface IndexingDetailedProgress {
  indexedCount: number;
  totalPages: number;
  skippedCount: number;
  pagesPerSec: number;
  etaSeconds: number | null;
}

/**
 * Incrementally extracts and persists clean v2 page text for EVERY page of a textbook into IndexedDB
 * (no 180-page cap) with bounded concurrency, ligature/de-hyphenation/2-column normalization,
 * pause/resume safety, and v1 -> v2 index upgrade support.
 */
export async function indexBookFullTextOffline(
  bookId: string,
  source: Blob | { safUri: string; fileSizeBytes: number },
  options?: {
    signal?: AbortSignal;
    batchSize?: number;
    concurrency?: number;
    pageTimeoutMs?: number;
    forceReindex?: boolean;
    upgradeLegacyOnly?: boolean;
    onProgress?: (indexedCount: number, totalPages: number) => void;
    onDetailedProgress?: (progress: IndexingDetailedProgress) => void;
  }
): Promise<{
  indexedCount: number;
  totalPages: number;
  skippedPages: number[];
  skippedPageReasons?: Record<number, string>;
  aborted: boolean;
  fatalError?: string;
}> {
  const signal = options?.signal;
  const isSafSource = !(source instanceof Blob);
  const batchSize = Math.max(6, options?.batchSize ?? 18);
  // Android SAF bridge executes plugin calls sequentially; concurrency=1 avoids bridge queue timeouts
  const defaultConcurrency = isSafSource ? 1 : 2;
  const concurrency = Math.max(1, Math.min(4, options?.concurrency ?? defaultConcurrency));
  const pageTimeoutMs = Math.max(5_000, options?.pageTimeoutMs ?? 20_000);
  const forceReindex = Boolean(options?.forceReindex);
  const upgradeLegacyOnly = Boolean(options?.upgradeLegacyOnly);
  // Recycle the PDF.js worker document every ~350 pages so XRef/stream/font caches stay flat on 4,000+ page textbooks
  const recycleHandleEveryPages = 350;

  // Pages already satisfying the requested quality threshold do not need re-extraction.
  // Use a lightweight cursor returning only pageNumber -> indexVersion so huge books never
  // deserialize tens of megabytes of text into RAM just to resume indexing.
  const satisfiedSet = new Set<number>();
  if (!forceReindex) {
    try {
      const versionMap = await withTimeout(
        getIndexedPageVersionsForBook(bookId),
        12_000,
        'Timed out reading existing index metadata'
      );
      for (const [pageNumber, indexVersion] of versionMap.entries()) {
        if (upgradeLegacyOnly) {
          if (indexVersion >= CURRENT_INDEX_VERSION) {
            satisfiedSet.add(pageNumber);
          }
        } else {
          satisfiedSet.add(pageNumber);
        }
      }
    } catch {
      // Proceed safely if metadata read times out or fails
    }
  }

  const skippedPages: number[] = [];
  const skippedPageReasons: Record<number, string> = {};
  const startedAtMs = Date.now();
  let newlyProcessed = 0;

  const openHandle = async (): Promise<OpenedPdfHandle> =>
    openPdfSourceWithTimeout(
      source,
      25_000,
      'Timed out opening PDF document (file may be missing or locked)',
      { rangeChunkSize: 512 * 1024 }
    );

  const reportProgress = (indexedCount: number, totalPages: number) => {
    options?.onProgress?.(indexedCount, totalPages);
    if (options?.onDetailedProgress) {
      const elapsedSec = Math.max(0.25, (Date.now() - startedAtMs) / 1000);
      const pagesPerSec = newlyProcessed > 0 ? Math.round((newlyProcessed / elapsedSec) * 10) / 10 : 0;
      const remaining = Math.max(0, totalPages - indexedCount);
      const etaSeconds = pagesPerSec > 0.2 ? Math.ceil(remaining / pagesPerSec) : null;
      options.onDetailedProgress({
        indexedCount,
        totalPages,
        skippedCount: skippedPages.length,
        pagesPerSec,
        etaSeconds,
      });
    }
  };

  let handle: OpenedPdfHandle | null = null;
  let totalPages = Math.max(satisfiedSet.size, 0);
  let indexedCount = satisfiedSet.size;

  try {
    handle = await openHandle();
    totalPages = handle.pdfDoc.numPages;
    const pagesToProcess = computeUnindexedPages(totalPages, satisfiedSet);
    indexedCount = totalPages - pagesToProcess.length;
    reportProgress(indexedCount, totalPages);

    if (pagesToProcess.length === 0) {
      return { indexedCount, totalPages, skippedPages, aborted: false };
    }

    let pendingBatch: IndexedPageTextEntry[] = [];
    let pagesSinceCleanup = 0;
    let pagesSinceRecycle = 0;
    let consecutiveFailures = 0;
    const retryQueue: { pageNumber: number; firstError: string }[] = [];

    for (let cursor = 0; cursor < pagesToProcess.length; cursor += concurrency) {
      if (signal?.aborted) {
        if (pendingBatch.length > 0) {
          await safeSavePageTextEntries(pendingBatch);
        }
        return { indexedCount, totalPages, skippedPages, aborted: true };
      }

      // Periodically recycle the PDF handle so worker memory & buffered byte-ranges never bloat near page 4,000+
      if (pagesSinceRecycle >= recycleHandleEveryPages && handle) {
        if (pendingBatch.length > 0) {
          await safeSavePageTextEntries(pendingBatch);
          pendingBatch = [];
          reportProgress(indexedCount, totalPages);
        }
        await safeDestroyPdfHandle(handle);
        handle = null;
        pagesSinceRecycle = 0;
        pagesSinceCleanup = 0;
        await new Promise((r) => setTimeout(r, 16));
        if (signal?.aborted) {
          return { indexedCount, totalPages, skippedPages, aborted: true };
        }
        handle = await openHandle();
      }

      const slice = pagesToProcess.slice(cursor, cursor + concurrency);
      const results = await Promise.all(
        slice.map(async (p) => {
          try {
            const { text, isReferencePage } = await withTimeout(
              extractCleanPageTextForIndex(handle!.pdfDoc, p),
              pageTimeoutMs,
              `Page ${p} timed out after ${Math.round(pageTimeoutMs / 1000)}s`
            );
            sharedPageTextLruCache.set(bookId, p, text);
            return { ok: true as const, pageNumber: p, text, isReferencePage };
          } catch (pageErr) {
            return { ok: false as const, pageNumber: p, error: pageErr };
          }
        })
      );

      for (const res of results) {
        if (res.ok) {
          pendingBatch.push({
            id: buildPageTextEntryId(bookId, res.pageNumber),
            bookId,
            pageNumber: res.pageNumber,
            text: res.text,
            updatedAt: Date.now(),
            indexVersion: CURRENT_INDEX_VERSION,
            ...(res.isReferencePage ? { isReferencePage: true } : {}),
          });
          indexedCount++;
          newlyProcessed++;
          consecutiveFailures = 0;
        } else {
          const errReason =
            res.error instanceof Error && res.error.message
              ? res.error.message
              : 'Page text extraction failed';
          consecutiveFailures++;
          newlyProcessed++;
          // Do NOT permanently write an empty entry — queue for fresh-handle sequential recovery
          // so transient timeouts recover cleanly and clicking Retry genuinely retries failed pages.
          retryQueue.push({ pageNumber: res.pageNumber, firstError: errReason });

          if (consecutiveFailures >= 5) {
            if (signal?.aborted) {
              if (pendingBatch.length > 0) {
                await safeSavePageTextEntries(pendingBatch);
              }
              return { indexedCount, totalPages, skippedPages, aborted: true };
            }
            // Try recycling the handle once before declaring a fatal halt (recovers from aborted SAF transport)
            if (pendingBatch.length > 0) {
              await safeSavePageTextEntries(pendingBatch);
              pendingBatch = [];
            }
            let recoveredHandle = false;
            try {
              if (handle) {
                await safeDestroyPdfHandle(handle);
                handle = null;
              }
              await new Promise((r) => setTimeout(r, 100));
              if (signal?.aborted) {
                return { indexedCount, totalPages, skippedPages, aborted: true };
              }
              handle = await openHandle();
              // Probe the next page once with the fresh handle
              const probePage = res.pageNumber;
              const probe = await withTimeout(
                extractCleanPageTextForIndex(handle.pdfDoc, probePage),
                20_000,
                `Page ${probePage} timed out on recovery`
              );
              // Transport recovered! Save probe page and remove it from retryQueue
              const idxInRetry = retryQueue.findIndex((q) => q.pageNumber === probePage);
              if (idxInRetry >= 0) retryQueue.splice(idxInRetry, 1);
              pendingBatch.push({
                id: buildPageTextEntryId(bookId, probePage),
                bookId,
                pageNumber: probePage,
                text: probe.text,
                updatedAt: Date.now(),
                indexVersion: CURRENT_INDEX_VERSION,
                ...(probe.isReferencePage ? { isReferencePage: true } : {}),
              });
              indexedCount++;
              consecutiveFailures = 0;
              pagesSinceRecycle = 0;
              recoveredHandle = true;
            } catch {
              recoveredHandle = false;
            }

            if (!recoveredHandle) {
              for (const q of retryQueue) {
                if (!skippedPages.includes(q.pageNumber)) {
                  skippedPages.push(q.pageNumber);
                  skippedPageReasons[q.pageNumber] = q.firstError;
                }
              }
              return {
                indexedCount,
                totalPages,
                skippedPages,
                skippedPageReasons,
                aborted: false,
                fatalError: `Halted after 5 consecutive unreadable/stalled pages (${errReason}).`,
              };
            }
          }
        }
      }

      pagesSinceCleanup += slice.length;
      pagesSinceRecycle += slice.length;
      if (pendingBatch.length >= batchSize) {
        await safeSavePageTextEntries(pendingBatch);
        pendingBatch = [];
        reportProgress(indexedCount, totalPages);
        if (pagesSinceCleanup >= 60 && handle) {
          pagesSinceCleanup = 0;
          await safeCleanupPdfDoc(handle.pdfDoc);
        }
        await new Promise((r) => setTimeout(r, 4));
      } else {
        // Yield cooperatively so cancel buttons and UI rendering never starve during heavy pages
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    if (pendingBatch.length > 0) {
      await safeSavePageTextEntries(pendingBatch);
      pendingBatch = [];
      reportProgress(indexedCount, totalPages);
    }

    // Automatic single-page recovery pass with a fresh PDF handle for any pages that stalled under load
    if (retryQueue.length > 0 && !signal?.aborted) {
      const toRetry = retryQueue.slice(0, 30);
      const overflowSkipped = retryQueue.slice(30);
      for (const q of overflowSkipped) {
        skippedPages.push(q.pageNumber);
        skippedPageReasons[q.pageNumber] = q.firstError;
      }

      try {
        if (handle) {
          await safeDestroyPdfHandle(handle);
          handle = null;
        }
        await new Promise((r) => setTimeout(r, 50));
        if (signal?.aborted) {
          return { indexedCount, totalPages, skippedPages, aborted: true };
        }
        handle = await openHandle();

        const recoveredBatch: IndexedPageTextEntry[] = [];
        const failedAfterRetry: Array<{ pageNumber: number; reason: string }> = [];

        for (const item of toRetry) {
          if (signal?.aborted) break;
          try {
            const { text, isReferencePage } = await withTimeout(
              extractCleanPageTextForIndex(handle.pdfDoc, item.pageNumber),
              25_000,
              `Page ${item.pageNumber} timed out on retry (25s)`
            );
            sharedPageTextLruCache.set(bookId, item.pageNumber, text);
            recoveredBatch.push({
              id: buildPageTextEntryId(bookId, item.pageNumber),
              bookId,
              pageNumber: item.pageNumber,
              text,
              updatedAt: Date.now(),
              indexVersion: CURRENT_INDEX_VERSION,
              ...(isReferencePage ? { isReferencePage: true } : {}),
            });
            indexedCount++;
          } catch (retryErr) {
            const reason =
              retryErr instanceof Error && retryErr.message
                ? retryErr.message
                : item.firstError;
            failedAfterRetry.push({ pageNumber: item.pageNumber, reason });
          }
        }

        if (failedAfterRetry.length > 0 && !signal?.aborted) {
          const { trailingPlaceholders, remainingSkippedPages, remainingSkippedReasons } =
            resolveTrailingFailedPages({
              bookId,
              totalPages,
              failedPages: failedAfterRetry,
            });
          for (const placeholder of trailingPlaceholders) {
            sharedPageTextLruCache.set(bookId, placeholder.pageNumber, '');
            recoveredBatch.push(placeholder);
            indexedCount++;
          }
          for (const pageNum of remainingSkippedPages) {
            skippedPages.push(pageNum);
            skippedPageReasons[pageNum] = remainingSkippedReasons[pageNum];
          }
        }

        if (recoveredBatch.length > 0) {
          await safeSavePageTextEntries(recoveredBatch);
          reportProgress(indexedCount, totalPages);
        }
      } catch {
        const { trailingPlaceholders, remainingSkippedPages, remainingSkippedReasons } =
          resolveTrailingFailedPages({
            bookId,
            totalPages,
            failedPages: toRetry.map((item) => ({
              pageNumber: item.pageNumber,
              reason: item.firstError,
            })),
          });
        if (trailingPlaceholders.length > 0) {
          for (const placeholder of trailingPlaceholders) {
            sharedPageTextLruCache.set(bookId, placeholder.pageNumber, '');
          }
          indexedCount += trailingPlaceholders.length;
          await safeSavePageTextEntries(trailingPlaceholders);
          reportProgress(indexedCount, totalPages);
        }
        for (const pageNum of remainingSkippedPages) {
          if (!skippedPages.includes(pageNum)) {
            skippedPages.push(pageNum);
            skippedPageReasons[pageNum] = remainingSkippedReasons[pageNum];
          }
        }
      }
    }

    return {
      indexedCount,
      totalPages,
      skippedPages,
      ...(Object.keys(skippedPageReasons).length > 0 ? { skippedPageReasons } : {}),
      aborted: Boolean(signal?.aborted),
    };
  } catch (err) {
    const fatalError =
      err instanceof Error ? err.message : 'Failed to open or index this PDF file.';
    return {
      indexedCount,
      totalPages,
      skippedPages,
      ...(Object.keys(skippedPageReasons).length > 0 ? { skippedPageReasons } : {}),
      aborted: false,
      fatalError,
    };
  } finally {
    await safeDestroyPdfHandle(handle);
  }
}

/**
 * Full-book offline text search with ZERO 180-page cap and bounded LRU memory usage:
 * 1. Immediately searches any pages already persisted in IndexedDB `page_text_index` (instant offline).
 * 2. Streams any remaining unindexed pages across the ENTIRE textbook (1..totalPages),
 *    caching them in the bounded LRU cache AND persisting them incrementally to IndexedDB
 *    so subsequent searches are 100% instant.
 */
export async function searchPdfBookTextPages(
  bookId: string,
  bookTitle: string,
  source: Blob | { safUri: string; fileSizeBytes: number } | null,
  query: string,
  options?: {
    startPage?: number;
    endPage?: number;
    maxHits?: number;
    signal?: AbortSignal;
    onHit?: (hit: { bookId: string; bookTitle: string; pageNumber: number; text: string }) => void;
    onProgress?: (scannedPages: number, totalPages: number) => void;
  }
): Promise<{ bookId: string; bookTitle: string; pageNumber: number; text: string }[]> {
  const { normalized, terms } = normalizeSearchQuery(query);
  if (normalized.length < 2) return [];
  const signal = options?.signal;
  const maxHits = options?.maxHits ?? 20;

  const hits: { bookId: string; bookTitle: string; pageNumber: number; text: string }[] = [];
  const hitPages = new Set<number>();

  // Phase 1: Instant search over IndexedDB persistent full-book page index
  let persistedEntries: IndexedPageTextEntry[] = [];
  try {
    persistedEntries = await getIndexedPagesForBook(bookId);
  } catch {
    persistedEntries = [];
  }
  const indexedPageSet = new Set(persistedEntries.map((e) => e.pageNumber));

  if (persistedEntries.length > 0) {
    const persistedHits = searchPersistedBookPages(
      bookId,
      bookTitle,
      persistedEntries,
      query,
      maxHits
    );
    for (const hit of persistedHits) {
      if (signal?.aborted || hits.length >= maxHits) break;
      hits.push(hit);
      hitPages.add(hit.pageNumber);
      options?.onHit?.(hit);
    }
  }

  if (signal?.aborted || hits.length >= maxHits || !source) {
    return hits;
  }

  // Phase 2: Stream any unindexed pages across the full textbook (no 180-page cap!)
  let handle: OpenedPdfHandle | null = null;
  try {
    handle = await openPdfSourceWithTimeout(
      source,
      20_000,
      'Timed out opening PDF for search'
    );
    if (signal?.aborted) return hits;

    const total = handle.pdfDoc.numPages;
    const start = Math.max(1, Math.min(total, options?.startPage ?? 1));
    const end = Math.max(start, Math.min(total, options?.endPage ?? total));

    let pendingPersist: IndexedPageTextEntry[] = [];
    let scannedCount = indexedPageSet.size;

    for (let p = start; p <= end; p++) {
      if (signal?.aborted || hits.length >= maxHits) break;
      if (indexedPageSet.has(p)) continue;

      let pageText = sharedPageTextLruCache.get(bookId, p);
      if (pageText === undefined) {
        try {
          const { sample } = await withTimeout(
            extractPageSample(handle.pdfDoc, p),
            12_000,
            `Page ${p} search read timed out`
          );
          pageText = sample.text;
          sharedPageTextLruCache.set(bookId, p, pageText);
        } catch {
          scannedCount++;
          await new Promise((r) => setTimeout(r, 0));
          continue;
        }
      }

      pendingPersist.push({
        id: buildPageTextEntryId(bookId, p),
        bookId,
        pageNumber: p,
        text: pageText,
        updatedAt: Date.now(),
      });
      scannedCount++;

      if (pageText && !hitPages.has(p) && matchesPageTextQuery(pageText, normalized, terms)) {
        const hit = { bookId, bookTitle, pageNumber: p, text: pageText };
        hits.push(hit);
        hitPages.add(p);
        options?.onHit?.(hit);
      }

      if (pendingPersist.length >= 12) {
        await safeSavePageTextEntries(pendingPersist);
        pendingPersist = [];
        options?.onProgress?.(Math.min(total, scannedCount), total);
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    if (pendingPersist.length > 0) {
      await safeSavePageTextEntries(pendingPersist);
      options?.onProgress?.(Math.min(total, scannedCount), total);
    }
  } catch {
    // Ignore read errors on unlinked/corrupt PDFs during global search
  } finally {
    await safeDestroyPdfHandle(handle);
  }

  return hits;
}

/**
 * Extracts a clean opening text excerpt (~1,200 chars) from the first 1–2 pages of a topic
 * using streaming byte-range access (never loads a full textbook into RAM).
 */
export async function extractTopicOpeningExcerpt(
  bookId: string,
  source: Blob | { safUri: string; fileSizeBytes: number },
  startPage: number,
  endPage: number
): Promise<string> {
  const cachedFirst = sharedPageTextLruCache.get(bookId, startPage);
  if (cachedFirst && cachedFirst.trim().length >= 80) {
    return cachedFirst.slice(0, 1400);
  }

  let handle: OpenedPdfHandle | null = null;
  try {
    handle = await openPdfSourceWithTimeout(
      source,
      18_000,
      'Timed out opening PDF for topic excerpt'
    );
    const total = handle.pdfDoc.numPages;
    const p1 = Math.max(1, Math.min(total, startPage));
    const p2 = Math.min(total, endPage, p1 + 1);

    const parts: string[] = [];
    for (let p = p1; p <= p2; p++) {
      let text = sharedPageTextLruCache.get(bookId, p);
      if (text === undefined) {
        try {
          const { sample } = await withTimeout(
            extractPageSample(handle.pdfDoc, p),
            12_000,
            `Page ${p} excerpt read timed out`
          );
          text = sample.text;
          sharedPageTextLruCache.set(bookId, p, text);
        } catch {
          continue;
        }
      }
      if (text.trim()) parts.push(text.trim());
      if (parts.join('\n').length >= 1200) break;
    }

    return parts.join('\n').slice(0, 1400);
  } catch {
    return '';
  } finally {
    await safeDestroyPdfHandle(handle);
  }
}

/**
 * Samples representative front, middle, and back page headers/opening lines
 * so Gemini can recognize clinical chapter boundaries on TOC-less textbooks.
 */
export async function samplePagesForAiTopicDetection(
  source: Blob | { safUri: string; fileSizeBytes: number },
  totalPages: number,
  maxSamples: number = 30
): Promise<{ pageNumber: number; snippet: string }[]> {
  let handle: OpenedPdfHandle | null = null;
  try {
    handle =
      source instanceof Blob
        ? await openPdfDocumentFromBlob(source)
        : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);

    const pages = Math.max(1, handle.pdfDoc.numPages || totalPages);
    const sampleSet = new Set<number>();

    // Always inspect front pages (where printed TOCs often live!)
    const frontCount = Math.min(pages, 10);
    for (let p = 1; p <= frontCount; p++) sampleSet.add(p);

    // Evenly sample through the body
    const remainingBudget = Math.max(6, maxSamples - sampleSet.size - 2);
    const step = Math.max(1, Math.floor(pages / remainingBudget));
    for (let p = frontCount + 1; p < pages; p += step) {
      sampleSet.add(p);
      if (sampleSet.size >= maxSamples - 2) break;
    }

    // Include back boundary pages
    if (pages > 12) {
      sampleSet.add(Math.max(1, Math.floor(pages * 0.92)));
      sampleSet.add(pages);
    }

    const ordered = Array.from(sampleSet).sort((a, b) => a - b);
    const results: { pageNumber: number; snippet: string }[] = [];

    for (const p of ordered) {
      const { sample } = await extractPageSample(handle.pdfDoc, p);
      const snippet = sample.text
        .split(/\r?\n/)
        .slice(0, 8)
        .join(' | ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 320);
      if (snippet.length > 0) {
        results.push({ pageNumber: p, snippet });
      }
    }

    return results;
  } catch {
    return [];
  } finally {
    if (handle) {
      await handle.destroy();
    }
  }
}

interface ResolvedPdfFontMeta {
  descriptor: string;
  isSans?: boolean;
}

function enrichPositionedSpansWithCommonObjs(
  page: Awaited<ReturnType<PDFDocumentProxy['getPage']>>,
  spans: PositionedSpan[]
): void {
  const fontCache = new Map<string, ResolvedPdfFontMeta>();
  for (const sp of spans) {
    const fk = sp.fontKey;
    if (!fk) continue;
    let meta = fontCache.get(fk);
    if (meta === undefined) {
      let descriptor = '';
      let isSans: boolean | undefined;
      if (page.commonObjs.has(fk)) {
        try {
          const obj = page.commonObjs.get(fk) as {
            name?: string;
            bold?: boolean;
            black?: boolean;
            italic?: boolean;
            isSerifFont?: boolean;
            isMonospace?: boolean;
            fallbackName?: string;
            cssFontInfo?: { fontFamily?: string; fontWeight?: string; italicAngle?: string };
          } | undefined;
          const parts: string[] = [];
          if (obj?.name) parts.push(obj.name);
          if (obj?.cssFontInfo?.fontFamily) parts.push(obj.cssFontInfo.fontFamily);
          if (
            obj?.bold ||
            obj?.black ||
            (obj?.cssFontInfo?.fontWeight && Number(obj.cssFontInfo.fontWeight) >= 600)
          ) {
            parts.push('Bold');
          }
          if (
            obj?.italic ||
            (obj?.cssFontInfo?.italicAngle && Number(obj.cssFontInfo.italicAngle) !== 0)
          ) {
            parts.push('Italic');
          }
          descriptor = parts.join(' ').trim();
          if (obj?.isSerifFont === false && !obj?.isMonospace) {
            isSans = true;
          } else if (obj?.fallbackName === 'sans-serif') {
            isSans = true;
          } else if (obj?.isSerifFont === true || obj?.fallbackName === 'serif') {
            isSans = false;
          }
        } catch {
          descriptor = '';
        }
      }
      meta = { descriptor, isSans };
      fontCache.set(fk, meta);
    }
    if (meta.descriptor && !(sp.fontName ?? '').includes(meta.descriptor)) {
      sp.fontName = `${sp.fontName ?? ''} ${meta.descriptor}`.trim();
    }
    if (meta.isSans !== undefined) {
      sp.isSans = meta.isSans;
    } else if (
      sp.isSans === undefined &&
      sp.fontName &&
      /sans-serif|helvetica|arial|myriad|calibri|frutiger|univers|futura|inter|roboto|segoe|tahoma|verdana|gothic|gill|optima|trebuchet|avenir|proxima|lato|open\s*sans|source\s*sans/i.test(
        sp.fontName
      )
    ) {
      sp.isSans = true;
    }
  }
}

async function extractPositionedPageInput(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number
): Promise<PositionedPageInput> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1 });
  const originX = Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[0]) ? viewport.viewBox[0] : 0;
  const originY = Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[1]) ? viewport.viewBox[1] : 0;
  const content = await page.getTextContent();
  const styles = (content.styles ?? {}) as Record<string, { fontFamily?: string }>;
  const spans: PositionedSpan[] = [];

  let pendingSpaceBefore = false;
  let prevRawY: number | null = null;

  for (const rawItem of content.items) {
    if (!('str' in rawItem)) continue;
    const rawStr = rawItem.str;
    if (typeof rawStr !== 'string' || rawStr.length === 0) continue;

    const normalized = normalizePdfTextLigatures(rawStr);
    const tr = rawItem.transform;
    const yNorm = tr[5] - originY;
    const fontSize = Math.hypot(tr[0], tr[1]) || Math.abs(tr[3]) || 10;
    const isRotatedVertical = Math.abs(tr[1]) > Math.abs(tr[0]) * 0.5;

    // Preserve explicit space-only items (common at italic/font transitions in publisher PDFs)
    if (!normalized.trim()) {
      if (prevRawY === null || Math.abs(prevRawY - yNorm) <= Math.max(4, fontSize * 0.6)) {
        pendingSpaceBefore = true;
      }
      continue;
    }

    const sameLineAsPrev =
      prevRawY !== null && Math.abs(prevRawY - yNorm) <= Math.max(4, fontSize * 0.6);
    const spaceBefore = (sameLineAsPrev && pendingSpaceBefore) || /^\s/.test(normalized);
    const hasTrailingSpace = /\s$/.test(normalized);
    const fontKey = 'fontName' in rawItem && typeof rawItem.fontName === 'string' ? rawItem.fontName : '';
    const fontFamily = styles[fontKey]?.fontFamily ?? '';

    spans.push({
      str: normalized,
      x: tr[4] - originX,
      y: yNorm,
      width:
        'width' in rawItem && typeof rawItem.width === 'number' && rawItem.width > 0
          ? rawItem.width
          : normalized.trim().length * fontSize * 0.48,
      height:
        'height' in rawItem && typeof rawItem.height === 'number' && rawItem.height > 0
          ? rawItem.height
          : fontSize,
      fontSize,
      fontName: `${fontKey} ${fontFamily}`.trim(),
      fontKey: fontKey || undefined,
      spaceBefore: spaceBefore || undefined,
      isSans: /sans-serif/i.test(fontFamily) ? true : undefined,
      isVerticalMargin: isRotatedVertical || undefined,
    });

    pendingSpaceBefore = hasTrailingSpace;
    prevRawY = yNorm;
  }

  enrichPositionedSpansWithCommonObjs(page, spans);
  page.cleanup();
  return {
    pageNumber,
    pageWidth: viewport.width,
    pageHeight: viewport.height,
    spans,
    viewBoxOffsetX: originX || undefined,
    viewBoxOffsetY: originY || undefined,
  };
}

export interface DeepScanStructureResult {
  topics: TopicSection[];
  coreStartPage: number;
  coreEndPage: number;
  sections: Array<{
    title: string;
    chapterTitle?: string;
    startPage: number;
    endPage: number;
    excluded?: boolean;
  }>;
  isbn?: string;
  usedPrintedToc: boolean;
  usedEmbeddedOutline?: boolean;
  offsetDetection?: OffsetDetectionResult;
  tocPageRange?: [number, number];
  engineUsed?: 'mupdf_wasm' | 'streamed_fallback';
  strategy?: 'embedded_outline' | 'printed_toc' | 'body_headings' | 'scanned_fallback';
  tocColumnCount?: number;
  verifiedAnchorCount?: number;
  replacedEmbeddedOutline?: boolean;
}

export interface DeepScanStructureOptions {
  tocStartPage?: number;
  tocEndPage?: number;
  printedPage1PdfPageOverride?: number | null;
  forceBodyHeadingsOnly?: boolean;
  ignoreEmbeddedOutline?: boolean;
}

function buildDeepScanFromTopics(params: {
  topics: TopicSection[];
  coreStartPage: number;
  coreEndPage: number;
  strategy: DeepScanStructureResult['strategy'];
  usedPrintedToc: boolean;
  usedEmbeddedOutline?: boolean;
  isbn?: string;
  engineUsed: 'mupdf_wasm' | 'streamed_fallback';
  replacedEmbeddedOutline?: boolean;
}): DeepScanStructureResult {
  return {
    topics: params.topics,
    coreStartPage: params.coreStartPage,
    coreEndPage: params.coreEndPage,
    sections: params.topics.map((t) => ({
      title: t.title,
      chapterTitle: t.chapterTitle,
      startPage: t.startPage,
      endPage: t.endPage,
      excluded: t.excluded,
    })),
    isbn: params.isbn,
    usedPrintedToc: params.usedPrintedToc,
    usedEmbeddedOutline: params.usedEmbeddedOutline,
    engineUsed: params.engineUsed,
    strategy: params.strategy,
    replacedEmbeddedOutline: params.replacedEmbeddedOutline,
  };
}

/**
 * Checks whether an open PDFDocumentProxy has a verified, quality-gated embedded PDF outline
 * (including bare-number resolution if needed). Returns both any valid outline result and
 * a flag indicating whether an existing broken embedded outline is being replaced.
 */
async function inspectOpenPdfOutlineForDeepScan(
  pdfDoc: PDFDocumentProxy,
  bookId: string,
  numPages: number,
  onProgress?: (statusText: string) => void
): Promise<{
  usableResult: DeepScanStructureResult | null;
  rejectedOutlineNodes: RawOutlineNode[] | null;
  rejectedOutlineResult: {
    topics: TopicSection[];
    coreStartPage: number;
    coreEndPage: number;
    detectionMethod: DetectionMethod;
  } | null;
  pageSamples: Map<number, PageTextSample>;
  hasEmbeddedOutline: boolean;
  isbn?: string;
}> {
  const pageSamples = new Map<number, PageTextSample>();
  let rawOutline: PdfJsOutlineItem[] | null = null;
  try {
    rawOutline = (await pdfDoc.getOutline()) as PdfJsOutlineItem[] | null;
  } catch {
    rawOutline = null;
  }

  if (!rawOutline || rawOutline.length === 0) {
    return {
      usableResult: null,
      rejectedOutlineNodes: null,
      rejectedOutlineResult: null,
      pageSamples,
      hasEmbeddedOutline: false,
    };
  }

  const outlineNodes = await convertOutlineTree(pdfDoc, rawOutline);
  const hasAnyOutline =
    outlineNodes.length >= 1 &&
    (outlineNodes.length >= 2 || outlineNodes[0].children.length >= 1);
  if (!hasAnyOutline) {
    return {
      usableResult: null,
      rejectedOutlineNodes: null,
      rejectedOutlineResult: null,
      pageSamples,
      hasEmbeddedOutline: false,
    };
  }

  onProgress?.('Checking embedded PDF bookmarks…');
  const pagesToCheck = new Set<number>();
  const frontLimit = Math.min(numPages, Math.max(6, Math.ceil(numPages * 0.08)));
  const backStart = Math.max(1, numPages - Math.max(3, Math.ceil(numPages * 0.06)));
  for (let p = 1; p <= frontLimit && pagesToCheck.size < 10; p++) pagesToCheck.add(p);
  for (let p = backStart; p <= numPages && pagesToCheck.size < 18; p++) pagesToCheck.add(p);

  let isbn: string | undefined;
  for (const p of pagesToCheck) {
    try {
      const { sample } = await extractPageSample(pdfDoc, p);
      pageSamples.set(p, sample);
      if (!isbn) isbn = extractIsbnFromText(sample.text);
    } catch {
      // Skip non-critical sample page
    }
  }

  const initial = buildTopicsFromOutline(bookId, outlineNodes, numPages, pageSamples);
  const quality = evaluateOutlineQuality(initial.topics, numPages);
  if (quality.usable) {
    return {
      usableResult: buildDeepScanFromTopics({
        topics: initial.topics,
        coreStartPage: initial.coreStartPage,
        coreEndPage: initial.coreEndPage,
        strategy: 'embedded_outline',
        usedPrintedToc: false,
        usedEmbeddedOutline: true,
        isbn,
        engineUsed: 'streamed_fallback',
      }),
      rejectedOutlineNodes: null,
      rejectedOutlineResult: null,
      pageSamples,
      hasEmbeddedOutline: true,
      isbn,
    };
  }

  return {
    usableResult: null,
    rejectedOutlineNodes: outlineNodes,
    rejectedOutlineResult: initial,
    pageSamples,
    hasEmbeddedOutline: true,
    isbn,
  };
}

/**
 * Unified proven TOC detector on an already-open PDFDocumentProxy:
 *  1. Verified nested PDF bookmarks (unless overridden or quality-rejected)
 *  2. Anchor-Guided Printed Contents + Body Heading discovery
 *  3. Bare-numbered outline enrichment from target PDF pages (when Contents is scanned)
 *  4. Honest scanned-PDF fallback
 */
export async function deepScanOpenPdfStructure(
  pdfDoc: PDFDocumentProxy,
  bookId: string,
  totalPages: number,
  onProgress?: (statusText: string) => void,
  options?: DeepScanStructureOptions
): Promise<DeepScanStructureResult> {
  const numPages = Math.max(1, pdfDoc.numPages || totalPages);
  const hasManualScanOverride = Boolean(
    options?.forceBodyHeadingsOnly ||
      options?.ignoreEmbeddedOutline ||
      options?.tocStartPage !== undefined ||
      options?.tocEndPage !== undefined ||
      (typeof options?.printedPage1PdfPageOverride === 'number' &&
        options.printedPage1PdfPageOverride >= 1)
  );

  let outlineCheck: Awaited<ReturnType<typeof inspectOpenPdfOutlineForDeepScan>> | null = null;
  if (!hasManualScanOverride) {
    outlineCheck = await inspectOpenPdfOutlineForDeepScan(pdfDoc, bookId, numPages, onProgress);
    if (outlineCheck.usableResult) {
      return outlineCheck.usableResult;
    }
  }

  const frontCeiling = Math.max(44, Math.ceil(numPages * 0.14));
  const anchorResult = await runAnchorGuidedStructureExtraction({
    bookId,
    totalPages: numPages,
    engineUsed: 'streamed_fallback',
    loadPageLayout: (p) =>
      extractStructuredPageLayoutFromPdfJs(
        pdfDoc,
        p,
        p <= frontCeiling ||
          (typeof options?.tocEndPage === 'number' && p <= options.tocEndPage)
      ),
    getPageLabels: async () => {
      try {
        return await pdfDoc.getPageLabels();
      } catch {
        return null;
      }
    },
    onProgress,
    options,
  });

  if (
    outlineCheck?.rejectedOutlineNodes &&
    outlineCheck.rejectedOutlineResult &&
    (anchorResult.topics.filter(isActiveStudyTopic).length < 2 ||
      !evaluateOutlineQuality(anchorResult.topics, numPages).usable)
  ) {
    const enriched = await tryEnrichBareOutlineWithPdfDoc(
      pdfDoc,
      bookId,
      outlineCheck.rejectedOutlineNodes,
      outlineCheck.rejectedOutlineResult,
      numPages,
      outlineCheck.pageSamples,
      onProgress
    );
    if (enriched && enriched.usable) {
      return buildDeepScanFromTopics({
        topics: enriched.result.topics,
        coreStartPage: enriched.result.coreStartPage,
        coreEndPage: enriched.result.coreEndPage,
        strategy: 'embedded_outline',
        usedPrintedToc: false,
        usedEmbeddedOutline: true,
        isbn: outlineCheck.isbn,
        engineUsed: 'streamed_fallback',
      });
    }
  }

  return {
    ...anchorResult,
    replacedEmbeddedOutline: Boolean(
      anchorResult.replacedEmbeddedOutline &&
        (outlineCheck?.hasEmbeddedOutline || options?.ignoreEmbeddedOutline)
    ),
  };
}

/**
 * Unified proven TOC detector from a stored Blob / Android SAF URI:
 *  1. Checks embedded PDF outline first (fast byte-range inspection, preserving full multi-level nesting)
 *     unless overridden or quality-rejected (bare numbers, page-1 traps, partial trees).
 *  2. Runs Anchor-Guided Printed Contents + Body Headings via MuPDF WASM (<= 120 MB)
 *     or byte-range streamed fallback (> 120 MB).
 *  3. Falls back to resolving bare-numbered outline titles from target PDF pages if Printed TOC is image-only.
 */
export async function deepScanPdfStructure(
  bookId: string,
  source: Blob | { safUri: string; fileSizeBytes: number },
  totalPages: number,
  onProgress?: (statusText: string) => void,
  options?: DeepScanStructureOptions
): Promise<DeepScanStructureResult> {
  const hasManualScanOverride = Boolean(
    options?.forceBodyHeadingsOnly ||
      options?.ignoreEmbeddedOutline ||
      options?.tocStartPage !== undefined ||
      options?.tocEndPage !== undefined ||
      (typeof options?.printedPage1PdfPageOverride === 'number' &&
        options.printedPage1PdfPageOverride >= 1)
  );

  let handle: OpenedPdfHandle | null = null;
  let outlineCheck: Awaited<ReturnType<typeof inspectOpenPdfOutlineForDeepScan>> | null = null;

  try {
    if (!hasManualScanOverride) {
      onProgress?.('Checking embedded PDF bookmarks…');
      handle =
        source instanceof Blob
          ? await openPdfDocumentFromBlob(source)
          : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
      outlineCheck = await inspectOpenPdfOutlineForDeepScan(
        handle.pdfDoc,
        bookId,
        Math.max(1, handle.pdfDoc.numPages || totalPages),
        onProgress
      );
      if (outlineCheck.usableResult) {
        return outlineCheck.usableResult;
      }
    }

    try {
      const bytes = await tryReadSourceBytesForMuPdf(source, onProgress);
      if (bytes) {
        onProgress?.('Running offline Anchor-Guided MuPDF scan…');
        const muDoc = await openMuPdfFromBytes(bytes);
        try {
          const numPages = Math.max(1, muDoc.numPages || totalPages);
          const muResult = await runAnchorGuidedStructureExtraction({
            bookId,
            totalPages: numPages,
            engineUsed: 'mupdf_wasm',
            loadPageLayout: async (p) => muDoc.loadStructuredPage(p),
            getPageLabels: async () =>
              Array.from({ length: Math.min(muDoc.numPages, 90) }, (_, idx) =>
                muDoc.getPageLabel(idx + 1)
              ),
            onProgress,
            options,
          });

          if (
            outlineCheck?.rejectedOutlineNodes &&
            outlineCheck.rejectedOutlineResult &&
            (muResult.topics.filter(isActiveStudyTopic).length < 2 ||
              !evaluateOutlineQuality(muResult.topics, numPages).usable)
          ) {
            if (!handle) {
              handle =
                source instanceof Blob
                  ? await openPdfDocumentFromBlob(source)
                  : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
            }
            const enriched = await tryEnrichBareOutlineWithPdfDoc(
              handle.pdfDoc,
              bookId,
              outlineCheck.rejectedOutlineNodes,
              outlineCheck.rejectedOutlineResult,
              numPages,
              outlineCheck.pageSamples,
              onProgress
            );
            if (enriched && enriched.usable) {
              return buildDeepScanFromTopics({
                topics: enriched.result.topics,
                coreStartPage: enriched.result.coreStartPage,
                coreEndPage: enriched.result.coreEndPage,
                strategy: 'embedded_outline',
                usedPrintedToc: false,
                usedEmbeddedOutline: true,
                isbn: outlineCheck.isbn,
                engineUsed: 'mupdf_wasm',
              });
            }
          }

          return {
            ...muResult,
            replacedEmbeddedOutline: Boolean(
              muResult.replacedEmbeddedOutline &&
                (outlineCheck?.hasEmbeddedOutline || options?.ignoreEmbeddedOutline)
            ),
          };
        } finally {
          muDoc.destroy();
        }
      }
    } catch (err) {
      console.warn('[Vade] MuPDF WASM scan fell back to streamed range extractor:', err);
    }

    onProgress?.('Streaming PDF structure (large-file mode)…');
    if (!handle) {
      handle =
        source instanceof Blob
          ? await openPdfDocumentFromBlob(source)
          : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
    }

    return await deepScanOpenPdfStructure(
      handle.pdfDoc,
      bookId,
      totalPages,
      onProgress,
      options
    );
  } finally {
    await safeDestroyPdfHandle(handle);
  }
}

/**
 * Quickly scans the first 1..6 front-matter pages for an ISBN to power Open Library lookups.
 */
export async function extractFrontMatterIsbn(
  source: Blob | { safUri: string; fileSizeBytes: number },
  totalPages: number
): Promise<string | undefined> {
  let handle: OpenedPdfHandle | null = null;
  try {
    handle = await openPdfSourceWithTimeout(
      source,
      15_000,
      'Timed out opening PDF for ISBN scan'
    );
    const limit = Math.min(handle.pdfDoc.numPages || totalPages, 6);
    for (let p = 1; p <= limit; p++) {
      try {
        const { sample } = await withTimeout(
          extractPageSample(handle.pdfDoc, p),
          10_000,
          `Page ${p} ISBN scan timed out`
        );
        const found = extractIsbnFromText(sample.text);
        if (found) return found;
      } catch {
        // Continue checking remaining front-matter pages
      }
    }
    return undefined;
  } catch {
    return undefined;
  } finally {
    await safeDestroyPdfHandle(handle);
  }
}

function multiplyPdfMatrices(m1: number[], m2: number[]): number[] {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function applyMatrixToPoint(m: number[], x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function transformRectWithMatrix(
  ctm: number[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  pageWidth: number,
  pageHeight: number
): ReflowPdfRect {
  const p0 = applyMatrixToPoint(ctm, x1, y1);
  const p1 = applyMatrixToPoint(ctm, x2, y1);
  const p2 = applyMatrixToPoint(ctm, x2, y2);
  const p3 = applyMatrixToPoint(ctm, x1, y2);
  return {
    x1: Math.max(0, Math.min(pageWidth, Math.min(p0[0], p1[0], p2[0], p3[0]))),
    x2: Math.max(0, Math.min(pageWidth, Math.max(p0[0], p1[0], p2[0], p3[0]))),
    y1: Math.max(0, Math.min(pageHeight, Math.min(p0[1], p1[1], p2[1], p3[1]))),
    y2: Math.max(0, Math.min(pageHeight, Math.max(p0[1], p1[1], p2[1], p3[1]))),
  };
}

function normalizeOperatorColorToHex(raw: unknown): string | undefined {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
    if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
      const r = trimmed[1];
      const g = trimmed[2];
      const b = trimmed[3];
      return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
    }
    const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgbMatch) {
      const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
      return `#${toHex(Number(rgbMatch[1]))}${toHex(Number(rgbMatch[2]))}${toHex(Number(rgbMatch[3]))}`.toUpperCase();
    }
    return undefined;
  }
  if (raw && typeof (raw as ArrayLike<number>).length === 'number') {
    const arr = raw as ArrayLike<number>;
    if (arr.length >= 3) {
      let r = Number(arr[0]);
      let g = Number(arr[1]);
      let b = Number(arr[2]);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        if (r <= 1 && g <= 1 && b <= 1) {
          r *= 255;
          g *= 255;
          b *= 255;
        }
        const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
      }
    }
  }
  return undefined;
}

function isNearWhiteHex(hex?: string): boolean {
  if (!hex || hex.length !== 7) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r >= 246 && g >= 246 && b >= 246;
}

function isBoxPureWhiteHex(hex?: string): boolean {
  if (!hex || hex.length !== 7) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r >= 253 && g >= 253 && b >= 253;
}

/**
 * Fast text-first Reflow pass (<15ms): extracts positioned text blocks & embedded highlights
 * immediately without waiting for offscreen 1.85x visual diagram/table canvas crops.
 */
export async function extractPdfPageReflowTextContent(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number,
  bookId?: string,
  options?: { bookTitle?: string; topicTitle?: string }
): Promise<{
  pageNumber: number;
  blocks: ReflowBlock[];
  positioned: PositionedPageInput;
  embeddedAnnotations: PdfAnnotation[];
  totalTextWords: number;
}> {
  const positioned = await extractPositionedPageInput(pdfDoc, pageNumber);
  let embeddedAnnotations: PdfAnnotation[] = [];

  if (bookId) {
    try {
      const page = await pdfDoc.getPage(pageNumber);
      const rawEmbedded = await readEmbeddedPdfAnnotations(page, bookId, pageNumber);
      const ox = positioned.viewBoxOffsetX ?? 0;
      const oy = positioned.viewBoxOffsetY ?? 0;
      embeddedAnnotations = rawEmbedded.map((ann) => {
        if (ann.selectedText?.trim() || ann.kind === 'ink' || ann.rects.length === 0) {
          return ann;
        }
        const normRects =
          ox !== 0 || oy !== 0
            ? ann.rects.map((r) => ({
                x1: r.x1 - ox,
                y1: r.y1 - oy,
                x2: r.x2 - ox,
                y2: r.y2 - oy,
              }))
            : ann.rects;
        const resolved = extractTextForPositionedRects(positioned, normRects);
        return resolved ? { ...ann, selectedText: resolved } : ann;
      });
      page.cleanup();
    } catch {
      embeddedAnnotations = [];
    }
  }

  const totalTextWords = positioned.spans
    .map((s) => s.str.trim())
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  const blocks =
    totalTextWords >= 12
      ? await buildReflowBlocksOffThread(positioned, [], options)
      : [];

  return {
    pageNumber,
    blocks,
    positioned,
    embeddedAnnotations,
    totalTextWords,
  };
}

/**
 * Extracts semantic text blocks AND cropped inline figures, vector clinical diagrams,
 * shaded heading/callout boxes, true PostScript font styles, text colors,
 * and high-clarity table snapshots from a PDF page for Reading Mode (Text Reflow).
 */
export async function extractPdfPageReflowContent(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number,
  bookId?: string,
  options?: {
    bookTitle?: string;
    topicTitle?: string;
    renderVisualCrops?: boolean;
    preExtracted?: {
      positioned: PositionedPageInput;
      embeddedAnnotations: PdfAnnotation[];
    };
  }
): Promise<{
  pageNumber: number;
  blocks: ReflowBlock[];
  hasScannedFallback: boolean;
  positioned: PositionedPageInput;
  embeddedAnnotations: PdfAnnotation[];
}> {
  const positioned = options?.preExtracted?.positioned
    ? {
        ...options.preExtracted.positioned,
        spans: options.preExtracted.positioned.spans.map((s) => ({ ...s })),
      }
    : await extractPositionedPageInput(pdfDoc, pageNumber);
  const page = await pdfDoc.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  const figures: ReflowFigureInput[] = [];
  let hasScannedFallback = false;
  let embeddedAnnotations: PdfAnnotation[] = options?.preExtracted?.embeddedAnnotations ?? [];

  if (bookId && !options?.preExtracted) {
    try {
      const rawEmbedded = await readEmbeddedPdfAnnotations(page, bookId, pageNumber);
      const ox = positioned.viewBoxOffsetX ?? 0;
      const oy = positioned.viewBoxOffsetY ?? 0;
      embeddedAnnotations = rawEmbedded.map((ann) => {
        if (ann.selectedText?.trim() || ann.kind === 'ink' || ann.rects.length === 0) {
          return ann;
        }
        const normRects =
          ox !== 0 || oy !== 0
            ? ann.rects.map((r) => ({
                x1: r.x1 - ox,
                y1: r.y1 - oy,
                x2: r.x2 - ox,
                y2: r.y2 - oy,
              }))
            : ann.rects;
        const resolved = extractTextForPositionedRects(positioned, normRects);
        return resolved ? { ...ann, selectedText: resolved } : ann;
      });
    } catch {
      embeddedAnnotations = [];
    }
  }

  let shadedBoxes: Awaited<ReturnType<typeof analyzeVisualLayoutOffThread>>['shadedBoxes'] = [];
  const bulletDots: Array<ReflowPdfRect & { fillHex?: string }> = [];

  try {
    const ops = await page.getOperatorList();
    const OPS = pdfjsLib.OPS;
    const stateStack: Array<{ ctm: number[]; fillHex?: string; strokeHex?: string }> = [];
    let ctm: number[] = [1, 0, 0, 1, 0, 0];
    let fillHex: string | undefined = '#000000';
    let strokeHex: string | undefined = '#000000';
    let textMatrix: number[] = [1, 0, 0, 1, 0, 0];
    let textLeading = 0;

    const rasterRects: ReflowPdfRect[] = [];
    const vectorPrimitives: ReflowVectorPrimitive[] = [];
    const textColorPoints: Array<{ x: number; y: number; colorHex: string }> = [];

    const ox = positioned.viewBoxOffsetX ?? 0;
    const oy = positioned.viewBoxOffsetY ?? 0;

    for (let i = 0; i < ops.fnArray.length; i++) {
      const fn = ops.fnArray[i];
      const args = ops.argsArray[i];
      if (fn === OPS.save) {
        stateStack.push({ ctm: [...ctm], fillHex, strokeHex });
      } else if (fn === OPS.restore) {
        const prev = stateStack.pop();
        if (prev) {
          ctm = prev.ctm;
          fillHex = prev.fillHex;
          strokeHex = prev.strokeHex;
        } else {
          ctm = [1, 0, 0, 1, 0, 0];
          fillHex = '#000000';
          strokeHex = '#000000';
        }
      } else if (fn === OPS.transform && Array.isArray(args) && args.length >= 6) {
        ctm = multiplyPdfMatrices(ctm, args as number[]);
      } else if (fn === OPS.paintFormXObjectBegin) {
        stateStack.push({ ctm: [...ctm], fillHex, strokeHex });
        if (Array.isArray(args?.[0]) && args[0].length >= 6) {
          ctm = multiplyPdfMatrices(ctm, args[0] as number[]);
        }
      } else if (fn === OPS.paintFormXObjectEnd) {
        const prev = stateStack.pop();
        if (prev) {
          ctm = prev.ctm;
          fillHex = prev.fillHex;
          strokeHex = prev.strokeHex;
        } else {
          ctm = [1, 0, 0, 1, 0, 0];
        }
      } else if (fn === OPS.setFillRGBColor && Array.isArray(args)) {
        fillHex = normalizeOperatorColorToHex(args.length === 1 ? args[0] : args) ?? fillHex;
      } else if (fn === OPS.setFillGray && Array.isArray(args) && typeof args[0] === 'number') {
        const g = Math.max(0, Math.min(255, Math.round(args[0] <= 1 ? args[0] * 255 : args[0])));
        const h = g.toString(16).padStart(2, '0').toUpperCase();
        fillHex = `#${h}${h}${h}`;
      } else if (fn === OPS.setFillCMYKColor && Array.isArray(args) && args.length >= 4) {
        const c = Number(args[0]);
        const m = Number(args[1]);
        const y = Number(args[2]);
        const k = Number(args[3]);
        if ([c, m, y, k].every(Number.isFinite)) {
          const r = Math.round(255 * (1 - c) * (1 - k));
          const g = Math.round(255 * (1 - m) * (1 - k));
          const b = Math.round(255 * (1 - y) * (1 - k));
          fillHex = normalizeOperatorColorToHex([r, g, b]) ?? fillHex;
        }
      } else if (fn === OPS.setFillTransparent) {
        fillHex = undefined;
      } else if (fn === OPS.setStrokeRGBColor && Array.isArray(args)) {
        strokeHex = normalizeOperatorColorToHex(args.length === 1 ? args[0] : args) ?? strokeHex;
      } else if (fn === OPS.setStrokeGray && Array.isArray(args) && typeof args[0] === 'number') {
        const g = Math.max(0, Math.min(255, Math.round(args[0] <= 1 ? args[0] * 255 : args[0])));
        const h = g.toString(16).padStart(2, '0').toUpperCase();
        strokeHex = `#${h}${h}${h}`;
      } else if (fn === OPS.setStrokeCMYKColor && Array.isArray(args) && args.length >= 4) {
        const c = Number(args[0]);
        const m = Number(args[1]);
        const y = Number(args[2]);
        const k = Number(args[3]);
        if ([c, m, y, k].every(Number.isFinite)) {
          const r = Math.round(255 * (1 - c) * (1 - k));
          const g = Math.round(255 * (1 - m) * (1 - k));
          const b = Math.round(255 * (1 - y) * (1 - k));
          strokeHex = normalizeOperatorColorToHex([r, g, b]) ?? strokeHex;
        }
      } else if (fn === OPS.setStrokeTransparent) {
        strokeHex = undefined;
      } else if (fn === OPS.beginText) {
        textMatrix = [1, 0, 0, 1, 0, 0];
      } else if (fn === OPS.setTextMatrix && Array.isArray(args) && args.length >= 6) {
        textMatrix = args.slice(0, 6) as number[];
      } else if (fn === OPS.moveText && Array.isArray(args) && args.length >= 2) {
        textMatrix = multiplyPdfMatrices(textMatrix, [1, 0, 0, 1, Number(args[0]) || 0, Number(args[1]) || 0]);
      } else if (fn === OPS.setLeading && Array.isArray(args) && typeof args[0] === 'number') {
        textLeading = args[0];
      } else if (fn === OPS.setLeadingMoveText && Array.isArray(args) && args.length >= 2) {
        textLeading = -(Number(args[1]) || 0);
        textMatrix = multiplyPdfMatrices(textMatrix, [1, 0, 0, 1, Number(args[0]) || 0, Number(args[1]) || 0]);
      } else if (
        fn === OPS.showText ||
        fn === OPS.showSpacedText ||
        fn === OPS.nextLineShowText ||
        fn === OPS.nextLineSetSpacingShowText
      ) {
        if (fn === OPS.nextLineShowText || fn === OPS.nextLineSetSpacingShowText) {
          textMatrix = multiplyPdfMatrices(textMatrix, [1, 0, 0, 1, 0, -textLeading]);
        }
        if (fillHex && !isNearWhiteHex(fillHex)) {
          const combined = multiplyPdfMatrices(ctm, textMatrix);
          textColorPoints.push({
            x: combined[4] - ox,
            y: combined[5] - oy,
            colorHex: fillHex,
          });
        }
      } else if (
        fn === OPS.paintImageXObject ||
        fn === OPS.paintInlineImageXObject ||
        fn === OPS.paintImageXObjectRepeat ||
        fn === OPS.paintImageMaskXObject ||
        fn === OPS.paintImageMaskXObjectGroup
      ) {
        const rect = transformRectWithMatrix(
          ctm,
          0,
          0,
          1,
          1,
          baseViewport.width,
          baseViewport.height
        );
        if (rect.x2 - rect.x1 >= 48 && rect.y2 - rect.y1 >= 40) {
          rasterRects.push(rect);
        }
      } else if (fn === OPS.constructPath && Array.isArray(args)) {
        const paintOp = typeof args[0] === 'number' ? args[0] : null;
        if (paintOp === OPS.endPath) continue;

        const isFilledOp =
          paintOp === OPS.fill ||
          paintOp === OPS.eoFill ||
          paintOp === OPS.fillStroke ||
          paintOp === OPS.eoFillStroke ||
          paintOp === OPS.closeFillStroke ||
          paintOp === OPS.closeEOFillStroke;
        const isStrokedOp =
          paintOp === OPS.stroke ||
          paintOp === OPS.closeStroke ||
          paintOp === OPS.fillStroke ||
          paintOp === OPS.eoFillStroke ||
          paintOp === OPS.closeFillStroke ||
          paintOp === OPS.closeEOFillStroke;

        const minMax = args[2];
        if (minMax && typeof minMax.length === 'number' && minMax.length >= 4) {
          const lx1 = Number(minMax[0]);
          const ly1 = Number(minMax[1]);
          const lx2 = Number(minMax[2]);
          const ly2 = Number(minMax[3]);
          if (
            Number.isFinite(lx1) &&
            Number.isFinite(ly1) &&
            Number.isFinite(lx2) &&
            Number.isFinite(ly2)
          ) {
            const rect = transformRectWithMatrix(
              ctm,
              lx1,
              ly1,
              lx2,
              ly2,
              baseViewport.width,
              baseViewport.height
            );
            const w = rect.x2 - rect.x1;
            const h = rect.y2 - rect.y1;
            const isRule = (w >= 14 && h <= 3.5) || (h >= 30 && w <= 3.5);
            const isBulletDot =
              isFilledOp &&
              w >= 2.0 &&
              w <= 10.5 &&
              h >= 2.0 &&
              h <= 10.5 &&
              Math.abs(w - h) <= 3.5 &&
              Boolean(fillHex) &&
              !isNearWhiteHex(fillHex);
            if (isBulletDot) {
              bulletDots.push({ ...rect, fillHex });
            }
            const validFill = isFilledOp && Boolean(fillHex) && !isBoxPureWhiteHex(fillHex);
            const validStroke =
              !isRule &&
              isStrokedOp &&
              w >= 40 &&
              h >= 12 &&
              Boolean(strokeHex) &&
              !isNearWhiteHex(strokeHex);
            if (isRule || (w >= 14 && h >= 10)) {
              vectorPrimitives.push({
                ...rect,
                isRule,
                isFilled: validFill || undefined,
                fillHex: validFill ? fillHex : undefined,
                isStroked: validStroke || undefined,
                strokeHex: validStroke ? strokeHex : undefined,
              });
            }
          }
        }
      }
    }

    // Now that getOperatorList() populated page.commonObjs, resolve real PostScript font names & colors
    enrichPositionedSpansWithCommonObjs(page, positioned.spans);
    if (textColorPoints.length > 0) {
      for (const sp of positioned.spans) {
        if (sp.colorHex) continue;
        let bestScore = Infinity;
        let bestColor: string | undefined;
        const maxPrecedingDx = Math.max(140, sp.width + 80);
        for (const pt of textColorPoints) {
          const dy = Math.abs(pt.y - sp.y);
          if (dy > 5.5) continue;
          const dxSigned = sp.x - pt.x;
          // Prefer a color point slightly before or right at sp.x on the same line
          if (dxSigned < -28 || dxSigned > maxPrecedingDx) continue;
          const penalty = dxSigned < 0 ? Math.abs(dxSigned) * 3 : dxSigned;
          const score = dy * 8 + penalty;
          if (score < bestScore) {
            bestScore = score;
            bestColor = pt.colorHex;
          }
        }
        if (bestColor) {
          sp.colorHex = bestColor;
        }
      }
    }

    const totalTextWords = positioned.spans
      .map((s) => s.str.trim())
      .filter(Boolean)
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;

    const shouldRenderFullPageFigure = totalTextWords < 12;

    const analyzed = await analyzeVisualLayoutOffThread({
      page: positioned,
      rasterRects,
      vectorPrimitives,
      skipVisualRegions: shouldRenderFullPageFigure,
    });
    shadedBoxes = analyzed.shadedBoxes;

    const visualRegions = shouldRenderFullPageFigure
      ? [
          {
            rect: { x1: 0, y1: 0, x2: baseViewport.width, y2: baseViewport.height },
            kind: 'figure' as const,
            caption: `Page ${pageNumber} (scanned figure / diagram)`,
            suppressText: false,
            hasRasterPhoto: false,
          },
        ]
      : analyzed.visualRegions;

    if (visualRegions.length > 0 && options?.renderVisualCrops === false) {
      visualRegions.forEach((region, idx) => {
        const yFraction = Math.max(
          0,
          Math.min(1, 1 - region.rect.y2 / Math.max(1, baseViewport.height))
        );
        figures.push({
          id: `p${pageNumber}-${region.kind}-${idx}`,
          pageNumber,
          kind: region.kind,
          yFraction,
          width: Math.max(1, Math.round(region.rect.x2 - region.rect.x1)),
          height: Math.max(1, Math.round(region.rect.y2 - region.rect.y1)),
          dataUrl: '',
          pdfRect: region.rect,
          suppressText: region.suppressText,
          hasRasterPhoto: region.hasRasterPhoto,
          isEquation: region.isEquation,
          caption:
            region.caption ||
            (region.isEquation
              ? `Equation · p. ${pageNumber}`
              : region.kind === 'table'
              ? `Table · p. ${pageNumber}`
              : `Figure · p. ${pageNumber}`),
        });
      });
    } else if (visualRegions.length > 0 && typeof document !== 'undefined') {
      const hasEquationRegion = visualRegions.some((r) => r.isEquation);
      const desiredScale = shouldRenderFullPageFigure
        ? 1.45
        : hasEquationRegion
        ? 2.35
        : 1.85;
      const safeScale = computeSafeCanvasDpr(baseViewport.width, baseViewport.height, desiredScale);
      const renderViewport = page.getViewport({ scale: safeScale });
      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, Math.floor(renderViewport.width));
      offscreen.height = Math.max(1, Math.floor(renderViewport.height));
      const ctx = offscreen.getContext('2d');

      if (ctx) {
        try {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, offscreen.width, offscreen.height);
          await page.render({ canvas: offscreen, canvasContext: ctx, viewport: renderViewport }).promise;

          const [ta, tb, tc, td, te, tf] = renderViewport.transform;
          const projectCorner = (x: number, y: number): [number, number] => [
            ta * x + tc * y + te,
            tb * x + td * y + tf,
          ];

          for (let idx = 0; idx < visualRegions.length; idx++) {
            const region = visualRegions[idx];
            const r = region.rect;
            const corners = [
              projectCorner(r.x1, r.y1),
              projectCorner(r.x2, r.y1),
              projectCorner(r.x2, r.y2),
              projectCorner(r.x1, r.y2),
            ];
            const minX = Math.min(...corners.map((p) => p[0]));
            const maxX = Math.max(...corners.map((p) => p[0]));
            const minY = Math.min(...corners.map((p) => p[1]));
            const maxY = Math.max(...corners.map((p) => p[1]));
            const sx = Math.max(0, Math.floor(minX));
            const sy = Math.max(0, Math.floor(minY));
            const sw = Math.min(offscreen.width - sx, Math.ceil(maxX - minX));
            const sh = Math.min(offscreen.height - sy, Math.ceil(maxY - minY));
            const minW = region.isEquation ? 24 : 36;
            const minH = region.isEquation ? 18 : 32;
            if (sw < minW || sh < minH) continue;

            const crop = document.createElement('canvas');
            crop.width = sw;
            crop.height = sh;
            const cropCtx = crop.getContext('2d');
            if (!cropCtx) {
              crop.width = 0;
              crop.height = 0;
              continue;
            }
            cropCtx.fillStyle = '#ffffff';
            cropCtx.fillRect(0, 0, sw, sh);
            cropCtx.drawImage(offscreen, sx, sy, sw, sh, 0, 0, sw, sh);

            const dataUrl = crop.toDataURL(
              'image/jpeg',
              region.isEquation ? 0.94 : region.kind === 'table' ? 0.91 : 0.88
            );
            crop.width = 0;
            crop.height = 0;

            const yFraction = Math.max(
              0,
              Math.min(1, 1 - r.y2 / Math.max(1, baseViewport.height))
            );

            figures.push({
              id: `p${pageNumber}-${region.kind}-${idx}`,
              pageNumber,
              kind: region.kind,
              yFraction,
              width: sw,
              height: sh,
              dataUrl,
              pdfRect: r,
              suppressText: region.suppressText,
              hasRasterPhoto: region.hasRasterPhoto,
              isEquation: region.isEquation,
              caption:
                region.caption ||
                (region.isEquation
                  ? `Equation · p. ${pageNumber}`
                  : region.kind === 'table'
                  ? `Table · p. ${pageNumber}`
                  : `Figure · p. ${pageNumber}`),
            });
          }

          if (shouldRenderFullPageFigure && figures.length > 0) {
            hasScannedFallback = true;
          }
        } finally {
          offscreen.width = 0;
          offscreen.height = 0;
        }
      }
    }
  } catch {
    // Graceful text-only reflow if visual extraction fails on an unusual page
  } finally {
    page.cleanup();
  }

  const blocks = await buildReflowBlocksOffThread(positioned, figures, {
    ...options,
    shadedBoxes,
    bulletDots,
  });
  return {
    pageNumber,
    blocks,
    hasScannedFallback,
    positioned,
    embeddedAnnotations,
  };
}

/**
 * Renders either a specific cropped PDF region (for high-DPI lightbox zoom of tables/figures)
 * or a full original PDF page (for per-page "Peek Page" preview inside Reading Mode).
 */
export async function renderPdfPageRegionDataUrl(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number,
  options?: {
    pdfRect?: ReflowPdfRect;
    desiredScale?: number;
  }
): Promise<{ dataUrl: string; width: number; height: number }> {
  if (typeof document === 'undefined') {
    throw new Error('Canvas rendering requires a browser environment');
  }
  const safePage = Math.max(1, Math.min(pdfDoc.numPages, pageNumber));
  const page = await pdfDoc.getPage(safePage);
  const offscreen = document.createElement('canvas');
  let crop: HTMLCanvasElement | null = null;

  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const targetScale = options?.desiredScale ?? (options?.pdfRect ? 2.75 : 2.05);
    const safeScale = computeSafeCanvasDpr(baseViewport.width, baseViewport.height, targetScale);
    const renderViewport = page.getViewport({ scale: safeScale });

    offscreen.width = Math.max(1, Math.floor(renderViewport.width));
    offscreen.height = Math.max(1, Math.floor(renderViewport.height));
    const ctx = offscreen.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas rendering context');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);
    await page.render({ canvas: offscreen, canvasContext: ctx, viewport: renderViewport }).promise;

    if (!options?.pdfRect) {
      const dataUrl = offscreen.toDataURL('image/jpeg', 0.9);
      return { dataUrl, width: offscreen.width, height: offscreen.height };
    }

    const r = options.pdfRect;
    const [ta, tb, tc, td, te, tf] = renderViewport.transform;
    const project = (x: number, y: number): [number, number] => [
      ta * x + tc * y + te,
      tb * x + td * y + tf,
    ];
    const corners = [
      project(r.x1, r.y1),
      project(r.x2, r.y1),
      project(r.x2, r.y2),
      project(r.x1, r.y2),
    ];
    const minX = Math.min(...corners.map((p) => p[0]));
    const maxX = Math.max(...corners.map((p) => p[0]));
    const minY = Math.min(...corners.map((p) => p[1]));
    const maxY = Math.max(...corners.map((p) => p[1]));

    const sx = Math.max(0, Math.floor(minX));
    const sy = Math.max(0, Math.floor(minY));
    const sw = Math.min(offscreen.width - sx, Math.ceil(maxX - minX));
    const sh = Math.min(offscreen.height - sy, Math.ceil(maxY - minY));

    if (sw < 16 || sh < 16) {
      const dataUrl = offscreen.toDataURL('image/jpeg', 0.9);
      return { dataUrl, width: offscreen.width, height: offscreen.height };
    }

    crop = document.createElement('canvas');
    crop.width = sw;
    crop.height = sh;
    const cropCtx = crop.getContext('2d');
    if (!cropCtx) {
      throw new Error('Could not initialize crop canvas context');
    }
    cropCtx.fillStyle = '#ffffff';
    cropCtx.fillRect(0, 0, sw, sh);
    cropCtx.drawImage(offscreen, sx, sy, sw, sh, 0, 0, sw, sh);

    const dataUrl = crop.toDataURL('image/jpeg', 0.92);
    return { dataUrl, width: sw, height: sh };
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
    if (crop) {
    crop.width = 0;
    crop.height = 0;
    }
    page.cleanup();
  }
}

const EXPLICIT_ABBR_TOPIC_RE =
  /\b(?:abbreviations?|acronyms?|symbols\s+(?:and|&)\s+abbreviations?|nomenclature)\b/i;

interface PositionedLineToken {
  x: number;
  endX: number;
  y: number;
  fontSize: number;
  str: string;
  leadingSpaces: number;
  trailingSpaces: number;
}

async function extractColumnAwarePageLines(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number
): Promise<string[]> {
  const page = await pdfDoc.getPage(pageNumber);
  try {
    const content = await page.getTextContent();
    const tokens: PositionedLineToken[] = [];
    let pendingSpaceOnSameY: number | null = null;
    let pendingY: number | null = null;

    for (const rawItem of content.items) {
      if (!('str' in rawItem)) continue;
      const rawNormalized = normalizePdfTextLigatures(rawItem.str).replace(/\u00A0/g, ' ');
      const transform = rawItem.transform;
      const x = Number(transform[4] ?? 0);
      const y = Number(transform[5] ?? 0);
      const fontSize =
        Math.hypot(Number(transform[0] ?? 0), Number(transform[1] ?? 0)) ||
        Math.abs(Number(transform[3] ?? 0)) ||
        10;

      const trimmed = rawNormalized.trim();
      if (!trimmed) {
        if (rawNormalized.length > 0) {
          pendingSpaceOnSameY = Math.max(pendingSpaceOnSameY ?? 0, rawNormalized.length);
          pendingY = y;
        }
        continue;
      }

      const leadingMatch = rawNormalized.match(/^\s+/);
      const trailingMatch = rawNormalized.match(/\s+$/);
      const samePendingRow =
        pendingY !== null && Math.abs(pendingY - y) <= Math.max(3, fontSize * 0.35);
      const leadingSpaces = Math.max(
        leadingMatch ? leadingMatch[0].length : 0,
        samePendingRow && pendingSpaceOnSameY ? pendingSpaceOnSameY : 0
      );
      const trailingSpaces = trailingMatch ? trailingMatch[0].length : 0;

      pendingSpaceOnSameY = null;
      pendingY = null;

      const width =
        typeof rawItem.width === 'number' && rawItem.width > 0
          ? rawItem.width
          : trimmed.length * Math.max(3, fontSize * 0.45);

      tokens.push({
        x,
        endX: x + width,
        y,
        fontSize,
        str: trimmed,
        leadingSpaces,
        trailingSpaces,
      });
    }

    if (tokens.length === 0) return [];

    // Sort top-to-bottom so adjacent baselines cluster cleanly without fixed grid rounding
    tokens.sort((a, b) => b.y - a.y || a.x - b.x);
    const rows: PositionedLineToken[][] = [];
    let currentRow: PositionedLineToken[] = [];
    let anchorY = tokens[0].y;
    let anchorFontSize = tokens[0].fontSize;

    for (const token of tokens) {
      const tolerance = Math.max(2.5, Math.min(5, anchorFontSize * 0.32));
      if (currentRow.length === 0 || Math.abs(token.y - anchorY) <= tolerance) {
        currentRow.push(token);
      } else {
        rows.push(currentRow);
        currentRow = [token];
        anchorY = token.y;
        anchorFontSize = token.fontSize;
      }
    }
    if (currentRow.length > 0) {
      rows.push(currentRow);
    }

    const lines: string[] = [];
    for (const items of rows) {
      items.sort((a, b) => a.x - b.x);
      let line = '';
      let prevEndX: number | null = null;
      let prevFontSize = 10;
      let prevTrailingSpaces = 0;

      for (const item of items) {
        if (prevEndX === null) {
          line = item.str;
        } else {
          const gap = item.x - prevEndX;
          const kerningJoinThreshold = Math.max(0.9, prevFontSize * 0.14);
          const tableGapThreshold = Math.max(6.2, prevFontSize * 0.62);
          const columnGapThreshold = Math.max(12, prevFontSize * 1.35);
          const explicitSpaceCount = Math.max(prevTrailingSpaces, item.leadingSpaces);

          if (gap > columnGapThreshold) {
            line += '      ' + item.str;
          } else if (gap > tableGapThreshold || explicitSpaceCount >= 2) {
            line += '   ' + item.str;
          } else if (explicitSpaceCount >= 1 || gap > kerningJoinThreshold) {
            line += ' ' + item.str;
          } else {
            line += item.str;
          }
        }
        prevEndX = Math.max(prevEndX ?? item.endX, item.endX);
        prevFontSize = item.fontSize;
        prevTrailingSpaces = item.trailingSpaces;
      }

      const cleaned = line.trim();
      if (cleaned) lines.push(cleaned);
    }

    return lines;
  } finally {
    try {
      page.cleanup();
    } catch {
      // Ignore cleanup errors on aborted/corrupt pages
    }
  }
}

/**
 * Scans candidate pages (explicit Abbreviation topics or front/back matter) of an imported PDF
 * offline and extracts normalized per-book abbreviation expansions for clinical TTS.
 */
export async function extractBookAbbreviationsOffline(
  book: TextbookMeta,
  source: Blob | { safUri: string; fileSizeBytes: number },
  onProgress?: (statusText: string) => void,
  customPages?: ReadonlyArray<number>,
  options?: {
    signal?: AbortSignal;
    openTimeoutMs?: number;
    pageTimeoutMs?: number;
  }
): Promise<{
  entries: BookAbbreviationEntry[];
  scannedPages: number[];
  matchedPages: number[];
  textPageCount: number;
  skippedPages: number[];
  aborted: boolean;
}> {
  const signal = options?.signal;
  const openTimeoutMs = Math.max(1_000, options?.openTimeoutMs ?? 25_000);
  const pageTimeoutMs = Math.max(1_000, options?.pageTimeoutMs ?? 15_000);

  const hasCustomPages = Boolean(customPages && customPages.length > 0);
  const candidatePages = hasCustomPages
    ? Array.from(new Set(customPages)).filter((p) => p >= 1 && p <= book.totalPages).sort((a, b) => a - b)
    : resolveCandidateAbbreviationPages(book);
  if (candidatePages.length === 0 || signal?.aborted) {
    return {
      entries: [],
      scannedPages: [],
      matchedPages: [],
      textPageCount: 0,
      skippedPages: [],
      aborted: Boolean(signal?.aborted),
    };
  }

  onProgress?.('Opening PDF for abbreviation scan...');
  let handle: OpenedPdfHandle | null = null;
  try {
    handle = await openPdfSourceWithTimeout(
      source,
      openTimeoutMs,
      'Timed out opening PDF for abbreviation scan (file may be missing or locked)',
      { rangeChunkSize: 512 * 1024 }
    );
    if (signal?.aborted) {
      return {
        entries: [],
        scannedPages: [],
        matchedPages: [],
        textPageCount: 0,
        skippedPages: [],
        aborted: true,
      };
    }

    const pdfDoc = handle.pdfDoc;
    const explicitAbbrPageSet = new Set<number>();
    for (const topic of book.topics) {
      if (EXPLICIT_ABBR_TOPIC_RE.test(topic.title)) {
        const start = Math.max(1, topic.startPage - 1);
        const end = Math.min(book.totalPages, Math.max(topic.startPage + 2, topic.endPage + 2), start + 24);
        for (let p = start; p <= end; p++) {
          explicitAbbrPageSet.add(p);
        }
      }
    }

    const candidateSet = new Set(candidatePages);
    const allLines: string[] = [];
    const scannedPages: number[] = [];
    const matchedPages: number[] = [];
    const skippedPages: number[] = [];
    let textPageCount = 0;
    let prevLikelyPageNum = -1;
    let consecutiveFailures = 0;

    const scanSinglePage = async (
      pageNum: number,
      isExplicitSection: boolean,
      previousPageMatched: boolean,
      isUserSelectedPage: boolean
    ): Promise<boolean> => {
      if (signal?.aborted || pageNum < 1 || pageNum > pdfDoc.numPages) return false;
      scannedPages.push(pageNum);
      let lines: string[] = [];
      try {
        lines = await withTimeout(
          extractColumnAwarePageLines(pdfDoc, pageNum),
          pageTimeoutMs,
          `Page ${pageNum} timed out during abbreviation scan`
        );
        consecutiveFailures = 0;
      } catch {
        skippedPages.push(pageNum);
        consecutiveFailures++;
        return false;
      }
      if (lines.length === 0) return false;
      textPageCount++;

      if (
        !isAbbreviationPageLikely(lines, {
          isExplicitSection,
          previousPageMatched,
          isUserSelectedPage,
        })
      ) {
        return false;
      }

      prevLikelyPageNum = pageNum;
      const pageEntries = parseAbbreviationLines(lines, 'pdf_extracted');
      if (pageEntries.length > 0) {
        matchedPages.push(pageNum);
        allLines.push(...lines);
      }
      return true;
    };

    for (let i = 0; i < candidatePages.length; i++) {
      if (signal?.aborted) break;
      const pageNum = candidatePages[i];
      if (i === 0 || i % 2 === 0 || i === candidatePages.length - 1) {
        onProgress?.(`Scanning page ${pageNum} (${i + 1}/${candidatePages.length})...`);
      }

      const isExplicitSection = explicitAbbrPageSet.has(pageNum);
      const previousPageMatched = prevLikelyPageNum === pageNum - 1;
      const matched = await scanSinglePage(
        pageNum,
        isExplicitSection,
        previousPageMatched,
        hasCustomPages
      );

      if (consecutiveFailures >= 5) {
        onProgress?.('Stopped early after 5 consecutive unreadable or stalled pages.');
        break;
      }

      // If an auto-detected abbreviation section sits at the end of a candidate range, follow continuation pages automatically
      if (!signal?.aborted && !hasCustomPages && matched && !candidateSet.has(pageNum + 1)) {
        for (let offset = 1; offset <= 12; offset++) {
          if (signal?.aborted || consecutiveFailures >= 5) break;
          const contPage = pageNum + offset;
          if (contPage > pdfDoc.numPages || candidateSet.has(contPage)) break;
          candidateSet.add(contPage);
          onProgress?.(`Scanning continuation page ${contPage}...`);
          const contMatched = await scanSinglePage(contPage, false, true, false);
          await new Promise((r) => setTimeout(r, 0));
          if (!contMatched) break;
        }
      }

      // Cooperative yield so UI painting and Cancel clicks remain instant across 100+ pages
      await new Promise((r) => setTimeout(r, 0));
    }

    const entries = parseAbbreviationLines(allLines, 'pdf_extracted');
    return {
      entries,
      scannedPages,
      matchedPages,
      textPageCount,
      skippedPages,
      aborted: Boolean(signal?.aborted),
    };
  } finally {
    await safeDestroyPdfHandle(handle);
  }
}






