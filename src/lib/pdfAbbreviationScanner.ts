import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { BookAbbreviationEntry, TextbookMeta } from '../types/vade';
import {
  isAbbreviationPageLikely,
  parseAbbreviationLines,
  resolveCandidateAbbreviationPages,
} from './bookAbbreviationExtractor';
import { withTimeout } from './jobResilience';
import { normalizePdfTextLigatures } from './pdfReflowEngine';
import {
  openPdfSourceWithTimeout,
  safeDestroyPdfHandle,
  type OpenedPdfHandle,
} from './pdfRangeTransports';
import { recognizeScannedPdfPage } from './scannedPageOcr';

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

export async function extractColumnAwarePageLines(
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

export interface AbbreviationScanOptions {
  signal?: AbortSignal;
  openTimeoutMs?: number;
  pageTimeoutMs?: number;
  /** Opt-in OCR fallback for image-only candidate pages. Defaults to false. */
  enableOcr?: boolean;
  /** Optional OCR hook for testing or custom OCR engines. */
  ocrPageFn?: (pdfDoc: PDFDocumentProxy, pageNumber: number) => Promise<string>;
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
  options?: AbbreviationScanOptions
): Promise<{
  entries: BookAbbreviationEntry[];
  scannedPages: number[];
  matchedPages: number[];
  textPageCount: number;
  ocrPages: number[];
  skippedPages: number[];
  aborted: boolean;
}> {
  const signal = options?.signal;
  const openTimeoutMs = Math.max(1_000, options?.openTimeoutMs ?? 25_000);
  const pageTimeoutMs = Math.max(1_000, options?.pageTimeoutMs ?? 15_000);
  const enableOcr = Boolean(options?.enableOcr);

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
      ocrPages: [],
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
      { rangeChunkSize: 512 * 1024, signal }
    );
    if (signal?.aborted) {
      return {
        entries: [],
        scannedPages: [],
        matchedPages: [],
        textPageCount: 0,
        ocrPages: [],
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
    const ocrPages: number[] = [];
    const skippedPages: number[] = [];
    let textPageCount = 0;
    let prevLikelyPageNum = -1;
    let consecutiveFailures = 0;

    const runOcrFallback = async (pageNum: number): Promise<string[]> => {
      if (!enableOcr || signal?.aborted) return [];
      onProgress?.(`OCR scanning image page ${pageNum}...`);
      const ocrText = options?.ocrPageFn
        ? await withTimeout(
            options.ocrPageFn(pdfDoc, pageNum),
            pageTimeoutMs,
            `Page ${pageNum} OCR timed out during abbreviation scan`
          )
        : (
            await withTimeout(
              recognizeScannedPdfPage({
                pdfDoc,
                bookId: book.id,
                pageNumber: pageNum,
                bookTitle: book.title,
                saveToIndex: true,
              }),
              pageTimeoutMs,
              `Page ${pageNum} OCR timed out during abbreviation scan`
            )
          ).text;
      const lines = ocrText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length > 0) {
        ocrPages.push(pageNum);
      }
      return lines;
    };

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
      if (lines.length === 0 && enableOcr && !signal?.aborted) {
        try {
          lines = await runOcrFallback(pageNum);
        } catch {
          // Treat OCR failure on an individual page as non-fatal so remaining pages continue
        }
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
      ocrPages,
      skippedPages,
      aborted: Boolean(signal?.aborted),
    };
  } finally {
    await safeDestroyPdfHandle(handle);
  }
}
