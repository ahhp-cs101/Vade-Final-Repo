import { isNativeAndroid, readFullPdfBytesFromNativeSaf } from './nativeSafBridge';
import {
  anchorGuidePrintedTocEntries,
  buildTopicsFromParsedToc,
  detectPrintedPageOffset,
  extractAnchorGuidedBodyHeadings,
  extractColumnOrderedLines,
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
  buildScannedFallbackTopics,
  buildTopicsFromOutline,
  isActiveStudyTopic,
} from './topicEngine';
import type { PageTextSample, TopicSection } from '../types/vade';

/**
 * Maximum PDF size (120 MB) loaded directly into MuPDF WASM linear memory.
 * Larger 150–500 MB Android SAF textbooks seamlessly fall back to byte-range
 * streamed layout extraction so mobile WebView RAM stays bounded.
 */
export const MUPDF_MAX_IN_MEMORY_BYTES = 120 * 1024 * 1024;

type MuPdfModule = typeof import('mupdf');

let mupdfModulePromise: Promise<MuPdfModule> | null = null;

/**
 * Identifies non-fatal MuPDF C font/spec diagnostic warnings (e.g., medical PDFs
 * with subset font descriptors whose ascent/descent metadata triggers repeated
 * stderr warnings) so they do not spam browser `console.error`.
 */
export function isBenignMuPdfWarning(message: unknown): boolean {
  if (typeof message !== 'string') return false;
  const trimmed = message.trim();
  if (!trimmed) return false;
  return (
    /^warning:\s*/i.test(trimmed) ||
    /\bbogus font\b/i.test(trimmed) ||
    /^\.{3}\s*repeated\s+\d+\s+times/i.test(trimmed)
  );
}

/**
 * Lazily loads MuPDF WASM once on demand and configures the browser/Android WebView
 * WASM path (`/mupdf-wasm.wasm`) without modifying Node unit-test resolution.
 */
export async function loadMuPdfModule(): Promise<MuPdfModule> {
  if (!mupdfModulePromise) {
    mupdfModulePromise = (async () => {
      const g = globalThis as typeof globalThis & {
        $libmupdf_wasm_Module?: {
          locateFile?: (file: string) => string;
          printErr?: (message: string) => void;
        };
      };
      const isBrowserLike =
        typeof window !== 'undefined' ||
        (typeof self !== 'undefined' && typeof process === 'undefined');

      const existing = g.$libmupdf_wasm_Module;
      const prevPrintErr = existing?.printErr;
      g.$libmupdf_wasm_Module = {
        ...existing,
        ...(isBrowserLike && !existing?.locateFile
          ? {
              locateFile: (file: string) =>
                file.endsWith('.wasm') ? '/mupdf-wasm.wasm' : file,
            }
          : {}),
        printErr: (message: string) => {
          if (isBenignMuPdfWarning(message)) return;
          if (prevPrintErr) {
            prevPrintErr(message);
          } else {
            console.error(message);
          }
        },
      };

      const mod = await import('mupdf');
      try {
        mod.setLog?.({
          warning: () => {},
          error: (message: string) => {
            if (isBenignMuPdfWarning(message)) return;
            console.error('[MuPDF]', message);
          },
        });
      } catch {
        // Ignore if a mocked/custom MuPDF build does not expose setLog
      }
      return mod;
    })().catch((err) => {
      mupdfModulePromise = null;
      throw err;
    });
  }
  return mupdfModulePromise;
}

/**
 * Clears the cached MuPDF module promise reference so unused WASM wrappers can
 * be reclaimed after low-memory warnings or idle cleanup.
 */
export function releaseMuPdfModuleCache(): void {
  mupdfModulePromise = null;
}

interface MuPdfJsonLine {
  bbox?: { x?: number; y?: number; w?: number; h?: number };
  font?: {
    name?: string;
    family?: string;
    weight?: string;
    style?: string;
    size?: number;
  };
  x?: number;
  y?: number;
  text?: string;
}

interface MuPdfJsonBlock {
  type?: string;
  bbox?: { x?: number; y?: number; w?: number; h?: number };
  lines?: MuPdfJsonLine[];
}

interface MuPdfJsonPage {
  blocks?: MuPdfJsonBlock[];
}

export interface OpenedMuPdfDocument {
  numPages: number;
  getPageLabel: (pdfPageNumber: number) => string | null;
  loadStructuredPage: (pdfPageNumber: number) => StructuredPageLayout | null;
  destroy: () => void;
}

/**
 * Opens raw PDF bytes inside MuPDF WASM and exposes column/font/link-aware page layouts
 * with strict C-pointer cleanup on every page access and close.
 */
export async function openMuPdfFromBytes(bytes: Uint8Array): Promise<OpenedMuPdfDocument> {
  const mupdf = await loadMuPdfModule();
  const doc = mupdf.Document.openDocument(bytes, 'application/pdf');
  const numPages = Math.max(1, doc.countPages());

  return {
    numPages,
    getPageLabel(pdfPageNumber: number): string | null {
      const idx = pdfPageNumber - 1;
      if (idx < 0 || idx >= numPages) return null;
      const page = doc.loadPage(idx);
      try {
        const label = page.getLabel();
        return label ? label.trim() : null;
      } catch {
        return null;
      } finally {
        page.destroy();
      }
    },
    loadStructuredPage(pdfPageNumber: number): StructuredPageLayout | null {
      const idx = pdfPageNumber - 1;
      if (idx < 0 || idx >= numPages) return null;
      const page = doc.loadPage(idx);
      try {
        const bounds = page.getBounds();
        const pageWidth = Math.max(1, (bounds[2] ?? 612) - (bounds[0] ?? 0));
        const pageHeight = Math.max(1, (bounds[3] ?? 792) - (bounds[1] ?? 0));
        const originX = bounds[0] ?? 0;
        const originY = bounds[1] ?? 0;

        const stext = page.toStructuredText('preserve-whitespace');
        let parsed: MuPdfJsonPage = {};
        try {
          parsed = JSON.parse(stext.asJSON(1)) as MuPdfJsonPage;
        } finally {
          stext.destroy();
        }

        const spans: StructuredLayoutSpan[] = [];
        for (const block of parsed.blocks ?? []) {
          if (block.type !== 'text' || !block.lines) continue;
          for (const line of block.lines) {
            const text = (line.text ?? '').replace(/\r/g, '');
            if (!text.trim()) continue;
            const bx = (line.bbox?.x ?? line.x ?? 0) - originX;
            const by = (line.bbox?.y ?? 0) - originY;
            const bw = Math.max(1, line.bbox?.w ?? text.length * 4);
            const bh = Math.max(1, line.bbox?.h ?? line.font?.size ?? 10);
            const fontSize = Math.max(4, line.font?.size ?? bh * 0.85);
            const fontName = line.font?.name ?? '';
            const isBold =
              line.font?.weight === 'bold' ||
              /bold|black|heavy|demi|semibold/i.test(fontName);
            const isItalic =
              line.font?.style === 'italic' || /italic|oblique/i.test(fontName);

            spans.push({
              text,
              x0: bx,
              y0: by,
              x1: bx + bw,
              y1: by + bh,
              fontSize,
              isBold,
              isItalic,
            });
          }
        }

        const links: StructuredPageLink[] = [];
        const rawLinks = page.getLinks();
        for (const lnk of rawLinks) {
          try {
            if (!lnk.isExternal()) {
              const targetIdx = doc.resolveLink(lnk);
              if (targetIdx >= 0 && targetIdx < numPages) {
                const rect = lnk.getBounds();
                links.push({
                  x0: rect[0] - originX,
                  y0: rect[1] - originY,
                  x1: rect[2] - originX,
                  y1: rect[3] - originY,
                  targetPdfPage: targetIdx + 1,
                });
              }
            }
          } catch {
            // Skip malformed link annotations safely
          } finally {
            lnk.destroy();
          }
        }

        return {
          pageNumber: pdfPageNumber,
          pageWidth,
          pageHeight,
          spans,
          links,
        };
      } finally {
        page.destroy();
      }
    },
    destroy() {
      try {
        doc.destroy();
      } catch {
        // Ignore already-freed doc
      }
    },
  };
}

/**
 * Loads raw PDF bytes safely for MuPDF WASM if source size is within mobile RAM bounds.
 * Returns `null` cleanly for huge (> 120 MB) textbooks or when SAF file read is declined.
 */
export async function tryReadSourceBytesForMuPdf(
  source: Blob | { safUri: string; fileSizeBytes: number },
  onProgress?: (statusText: string) => void
): Promise<Uint8Array | null> {
  if (source instanceof Blob) {
    if (source.size <= 0 || source.size > MUPDF_MAX_IN_MEMORY_BYTES) {
      return null;
    }
    onProgress?.('Preparing PDF for Anchor-Guided MuPDF scan…');
    return new Uint8Array(await source.arrayBuffer());
  }

  if (
    !source.safUri ||
    source.fileSizeBytes <= 0 ||
    source.fileSizeBytes > MUPDF_MAX_IN_MEMORY_BYTES
  ) {
    return null;
  }

  if (!isNativeAndroid()) {
    return null;
  }

  onProgress?.('Streaming PDF into offline MuPDF engine…');
  return readFullPdfBytesFromNativeSaf(source.safUri, source.fileSizeBytes, (pct) => {
    if (pct % 20 === 0 || pct >= 99) {
      onProgress?.(`Loading PDF for MuPDF scan (${pct}%)…`);
    }
  });
}

export interface AnchorGuidedStructureOutput {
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
  offsetDetection?: OffsetDetectionResult;
  tocPageRange?: [number, number];
  engineUsed: 'mupdf_wasm' | 'streamed_fallback';
  strategy: 'printed_toc' | 'body_headings' | 'scanned_fallback';
  tocColumnCount?: number;
  verifiedAnchorCount?: number;
  replacedEmbeddedOutline?: boolean;
}

function extractIsbnFromPageText(text: string): string | undefined {
  const m = text.match(/\b(?:ISBN(?:-1[03])?:?\s*)((?:97[89][-\s]?)?\d[-\d\s]{8,16}[\dXx])\b/i);
  if (!m) return undefined;
  const digits = m[1].replace(/[-\s]/g, '').toUpperCase();
  return digits.length === 10 || digits.length === 13 ? digits : undefined;
}

/**
 * Executes the full Anchor-Guided TOC pipeline over any `StructuredPageLayout` provider
 * (backed either by offline MuPDF WASM or byte-range streamed fallback):
 *   Pass 1: Column-aware multi-column / single-column printed Contents extraction
 *   Pass 2: Consensus body-anchor offset locking & ±2 page snap verification
 *   Pass 3: Full-book typography + bold-weight + running-header-filtered body heading scan
 */
export async function runAnchorGuidedStructureExtraction(params: {
  bookId: string;
  totalPages: number;
  engineUsed: 'mupdf_wasm' | 'streamed_fallback';
  loadPageLayout: (pdfPageNumber: number) => Promise<StructuredPageLayout | null>;
  getPageLabels?: () => Promise<ReadonlyArray<string | null> | null>;
  onProgress?: (statusText: string) => void;
  options?: {
    tocStartPage?: number;
    tocEndPage?: number;
    printedPage1PdfPageOverride?: number | null;
    forceBodyHeadingsOnly?: boolean;
  };
}): Promise<AnchorGuidedStructureOutput> {
  const {
    bookId,
    totalPages,
    engineUsed,
    loadPageLayout,
    getPageLabels,
    onProgress,
    options,
  } = params;

  const numPages = Math.max(1, totalPages);
  const pageSamplesMap = new Map<number, PageTextSample>();
  const layoutCache = new Map<number, StructuredPageLayout | null>();

  const loadLayoutCached = async (p: number): Promise<StructuredPageLayout | null> => {
    if (p < 1 || p > numPages) return null;
    if (layoutCache.has(p)) return layoutCache.get(p) ?? null;
    const layout = await loadPageLayout(p);
    layoutCache.set(p, layout);
    if (layout && !pageSamplesMap.has(p)) {
      const ordered = extractColumnOrderedLines(layout);
      pageSamplesMap.set(p, {
        pageNumber: p,
        text: ordered.fullText,
        wordCount: ordered.fullText.split(/\s+/).filter(Boolean).length,
      });
    }
    return layout;
  };

  let isbn: string | undefined;
  const frontProbeLimit = Math.min(numPages, 10);
  for (let p = 1; p <= frontProbeLimit; p++) {
    await loadLayoutCached(p);
    const s = pageSamplesMap.get(p);
    if (s && !isbn) {
      isbn = extractIsbnFromPageText(s.text);
    }
  }

  // Pass 1: Printed Contents Extraction (unless user requested Body Headings Only)
  if (!options?.forceBodyHeadingsOnly) {
    const defaultFrontLimit = Math.min(numPages, Math.max(44, Math.ceil(numPages * 0.14)));
    const scanStart = Math.max(1, Math.min(numPages, options?.tocStartPage ?? 1));
    const scanEnd = Math.max(
      scanStart,
      Math.min(numPages, options?.tocEndPage ?? defaultFrontLimit)
    );
    const explicitUserRange =
      options?.tocStartPage !== undefined || options?.tocEndPage !== undefined;

    onProgress?.(
      `${engineUsed === 'mupdf_wasm' ? 'MuPDF' : 'Stream'} scanning pages ${scanStart}–${scanEnd} for Contents…`
    );

    const clusters: Array<{
      startPage: number;
      endPage: number;
      maxColumns: number;
      lines: PositionedTocLineInput[];
    }> = [];
    let currentCluster: {
      startPage: number;
      endPage: number;
      maxColumns: number;
      lines: PositionedTocLineInput[];
      nonTocGap: number;
    } | null = null;

    for (let p = scanStart; p <= scanEnd; p++) {
      const layout = await loadLayoutCached(p);
      if (!layout) continue;
      const ordered = extractColumnOrderedLines(layout);
      const sample = pageSamplesMap.get(p) ?? {
        pageNumber: p,
        text: ordered.fullText,
        wordCount: ordered.fullText.split(/\s+/).filter(Boolean).length,
      };
      const internalLinkCount = layout.links?.length ?? 0;

      const isCandidate = explicitUserRange
        ? ordered.lines.length >= 2
        : isPrintedTocPageCandidate(sample, numPages, {
            previousWasToc: Boolean(currentCluster),
            internalLinkCount,
          });

      if (isCandidate) {
        if (!currentCluster) {
          currentCluster = {
            startPage: p,
            endPage: p,
            maxColumns: ordered.columnCount,
            lines: [...ordered.lines],
            nonTocGap: 0,
          };
        } else {
          currentCluster.endPage = p;
          currentCluster.maxColumns = Math.max(currentCluster.maxColumns, ordered.columnCount);
          currentCluster.lines.push(...ordered.lines);
          currentCluster.nonTocGap = 0;
        }
      } else if (currentCluster) {
        currentCluster.nonTocGap += 1;
        // Close cluster after 2 consecutive non-TOC pages, but keep scanning front matter
        // so a Brief Contents page doesn't hide a Detailed Contents block later on!
        if (currentCluster.nonTocGap >= 2) {
          clusters.push({
            startPage: currentCluster.startPage,
            endPage: currentCluster.endPage,
            maxColumns: currentCluster.maxColumns,
            lines: currentCluster.lines,
          });
          currentCluster = null;
        }
      }
    }

    if (currentCluster) {
      clusters.push({
        startPage: currentCluster.startPage,
        endPage: currentCluster.endPage,
        maxColumns: currentCluster.maxColumns,
        lines: currentCluster.lines,
      });
    }

    if (clusters.length > 0) {
      // Pick the richest printed TOC cluster (e.g., Detailed Contents over Brief Contents)
      let bestCluster = clusters[0];
      let bestParsed: ParsedTocEntry[] = parsePrintedTocFromPositionedLines(bestCluster.lines);

      for (let i = 1; i < clusters.length; i++) {
        const candidateParsed = parsePrintedTocFromPositionedLines(clusters[i].lines);
        if (candidateParsed.length > bestParsed.length) {
          bestCluster = clusters[i];
          bestParsed = candidateParsed;
        }
      }

      const minRequired = explicitUserRange ? 2 : 3;
      if (bestParsed.length >= minRequired) {
        const pageLabels = getPageLabels ? await getPageLabels() : null;
        const lockUserOffset =
          typeof options?.printedPage1PdfPageOverride === 'number' &&
          options.printedPage1PdfPageOverride >= 1 &&
          options.printedPage1PdfPageOverride <= numPages;

        let initialOffset: OffsetDetectionResult;
        if (lockUserOffset) {
          const p1 = Math.round(options!.printedPage1PdfPageOverride!);
          initialOffset = {
            printedPage1PdfPage: p1,
            pageOffset: p1 - 1,
            confidence: 'high',
            sourceLabel: `User alignment (Printed p. 1 = PDF p. ${p1})`,
          };
        } else {
          initialOffset = detectPrintedPageOffset({
            entries: bestParsed,
            totalPages: numPages,
            pageLabels,
            pageSamples: pageSamplesMap,
          });
        }

        // Pass 2: Anchor-guided consensus verification & ±2 page snapping against actual PDF body
        const anchored = await anchorGuidePrintedTocEntries({
          entries: bestParsed,
          totalPages: numPages,
          tocLastPdfPage: bestCluster.endPage,
          initialOffsetDetection: initialOffset,
          loadPageLayout: loadLayoutCached,
          onProgress,
          lockUserOffset,
        });

        const built = buildTopicsFromParsedToc(
          bookId,
          anchored.entries,
          numPages,
          anchored.offsetDetection.pageOffset,
          pageSamplesMap
        );

        if (built.topics.filter(isActiveStudyTopic).length >= 2) {
          return {
            topics: built.topics,
            coreStartPage: built.coreStartPage,
            coreEndPage: built.coreEndPage,
            sections: built.topics.map((t) => ({
              title: t.title,
              chapterTitle: t.chapterTitle,
              startPage: t.startPage,
              endPage: t.endPage,
              excluded: t.excluded,
            })),
            isbn,
            usedPrintedToc: true,
            offsetDetection: anchored.offsetDetection,
            tocPageRange: [bestCluster.startPage, bestCluster.endPage],
            engineUsed,
            strategy: 'printed_toc',
            tocColumnCount: bestCluster.maxColumns,
            verifiedAnchorCount: anchored.verifiedAnchorCount,
            replacedEmbeddedOutline: true,
          };
        }
      }
    }
  }

  // Pass 3: Full-book typography, bold-weight & running-header-filtered heading discovery
  onProgress?.(
    `${engineUsed === 'mupdf_wasm' ? 'MuPDF' : 'Stream'} scanning textbook pages for bold & display chapter headings…`
  );
  const bodyHeadings = await extractAnchorGuidedBodyHeadings({
    pageCount: numPages,
    loadPageLayout: loadLayoutCached,
    onProgress,
  });

  if (bodyHeadings.outlineNodes.length >= 2) {
    const built = buildTopicsFromOutline(bookId, bodyHeadings.outlineNodes, numPages, pageSamplesMap);
    if (built.topics.filter(isActiveStudyTopic).length >= 2) {
      return {
        topics: built.topics,
        coreStartPage: built.coreStartPage,
        coreEndPage: built.coreEndPage,
        sections: built.topics.map((t) => ({
          title: t.title,
          chapterTitle: t.chapterTitle,
          startPage: t.startPage,
          endPage: t.endPage,
          excluded: t.excluded,
        })),
        isbn,
        usedPrintedToc: false,
        engineUsed,
        strategy: 'body_headings',
        replacedEmbeddedOutline: true,
      };
    }
  }

  const fallback = buildScannedFallbackTopics(bookId, numPages, pageSamplesMap);
  return {
    topics: fallback.topics,
    coreStartPage: fallback.coreStartPage,
    coreEndPage: fallback.coreEndPage,
    sections: fallback.topics.map((t) => ({
      title: t.title,
      startPage: t.startPage,
      endPage: t.endPage,
      excluded: t.excluded,
    })),
    isbn,
    usedPrintedToc: false,
    engineUsed,
    strategy: 'scanned_fallback',
  };
}
