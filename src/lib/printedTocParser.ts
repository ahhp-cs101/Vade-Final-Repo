import type {
  PageTextSample,
  QuarantineReason,
  RawOutlineNode,
  TopicSection,
} from '../types/vade';
import {
  buildTopicsFromOutline,
  classifyBoilerplateTitle,
  isActiveStudyTopic,
  isFrontMatterRomanStubTitle,
  isUnlabeledNumericOrRomanTitle,
  sanitizeOutlineTitle,
} from './topicEngine';

export interface ParsedTocEntry {
  title: string;
  printedPage: number;
  depth: number;
  resolvedPdfPage?: number;
  excluded?: boolean;
}

export interface TocDraftRow {
  id: string;
  title: string;
  startPage: number;
  endPage: number;
  depth: number;
  excluded: boolean;
}

export interface OffsetDetectionResult {
  printedPage1PdfPage: number;
  pageOffset: number;
  confidence: 'high' | 'medium' | 'low';
  sourceLabel: string;
  verifiedAnchorCount?: number;
}

export interface OutlineQualityReport {
  usable: boolean;
  reason?: string;
}

export interface PositionedTocLineInput {
  text: string;
  x?: number;
  y?: number;
  fontSize?: number;
  isBold?: boolean;
  columnIndex?: number;
  targetPdfPage?: number;
}

export interface StructuredLayoutSpan {
  text: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  fontSize: number;
  isBold: boolean;
  isItalic?: boolean;
}

export interface StructuredPageLink {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  targetPdfPage: number;
}

export interface StructuredPageLayout {
  pageNumber: number;
  pageWidth: number;
  pageHeight: number;
  spans: StructuredLayoutSpan[];
  links?: StructuredPageLink[];
}

export interface ColumnLayoutExtractionResult {
  columnCount: number;
  lines: PositionedTocLineInput[];
  fullText: string;
}

const MAX_TOC_ENTRY_COUNT = 1200;
export const MAX_TOC_NESTING_DEPTH = 6;

/**
 * Evaluates whether an extracted embedded PDF outline actually gives usable
 * section navigation, or is degenerate/partial (too few catch-all entries,
 * bare numeric shells, page-0/page-1 traps, or incomplete coverage leaving large
 * unsplit page gaps).
 */
export function evaluateOutlineQuality(
  topics: ReadonlyArray<TopicSection>,
  totalPages: number
): OutlineQualityReport {
  const active = topics.filter(isActiveStudyTopic);
  if (active.length === 0) {
    return { usable: false, reason: 'No active sections found in embedded outline.' };
  }

  if (totalPages >= 60 && active.length <= 2) {
    return {
      usable: false,
      reason: `Only ${active.length} active outline ${active.length === 1 ? 'entry' : 'entries'} across ${totalPages} pages.`,
    };
  }

  // Catch bare numeric / unlabeled shells ("1", "2", "Chapter 3") that lack descriptive titles
  const bareNumericCount = active.filter((t) =>
    /^(?:chapter|section|part|unit)?\s*[ivxlcdm\d]{1,4}\.?$/i.test(sanitizeOutlineTitle(t.title))
  ).length;
  if (active.length >= 3 && bareNumericCount / active.length >= 0.4) {
    return {
      usable: false,
      reason: 'Embedded bookmarks use bare numbers without descriptive chapter titles.',
    };
  }

  if (totalPages >= 120 && active.length <= 5) {
    const avgSpan =
      active.reduce((sum, t) => sum + Math.max(1, t.pageCount), 0) / active.length;
    if (avgSpan > 35) {
      return {
        usable: false,
        reason: `Outline averages ${Math.round(avgSpan)} pages per topic.`,
      };
    }
  }

  if (active.length >= 3) {
    const pageCounts = new Map<number, number>();
    let maxSamePage = 0;
    let stuckAtPageOne = 0;
    for (const t of active) {
      const next = (pageCounts.get(t.startPage) ?? 0) + 1;
      pageCounts.set(t.startPage, next);
      if (next > maxSamePage) maxSamePage = next;
      if (t.startPage <= 1) stuckAtPageOne += 1;
    }
    if (maxSamePage / active.length >= 0.65 || (totalPages >= 50 && stuckAtPageOne / active.length >= 0.35)) {
      return {
        usable: false,
        reason: 'Embedded bookmarks cluster on page 1 or point to duplicate targets.',
      };
    }
  }

  const maxSpan = active.reduce((m, t) => Math.max(m, t.pageCount), 0);
  if (totalPages >= 120 && active.length < 5 && maxSpan >= Math.max(100, totalPages * 0.6)) {
    return {
      usable: false,
      reason: 'Embedded bookmarks leave most of the textbook unsplit.',
    };
  }

  // Detect partial outlines that stop halfway through or skip an entire half of a textbook
  if (totalPages >= 120) {
    const maxStart = active.reduce((m, t) => Math.max(m, t.startPage), 1);
    if (maxStart < totalPages * 0.45 && totalPages - maxStart >= 75) {
      return {
        usable: false,
        reason: `Embedded bookmarks stop around page ${maxStart} of ${totalPages}.`,
      };
    }
    if (maxSpan >= Math.max(120, totalPages * 0.48)) {
      return {
        usable: false,
        reason: `Largest embedded section spans ${maxSpan} pages without subsections.`,
      };
    }
  }

  return { usable: true };
}

/**
 * Splits a page of positioned layout spans into reading-order lines, automatically
 * detecting 2-column or 3-column printed Contents grids via X-gutter analysis so
 * left and right columns never interleave horizontally onto the same line.
 */
export function extractColumnOrderedLines(
  layout: StructuredPageLayout
): ColumnLayoutExtractionResult {
  const spans = layout.spans.filter((s) => s.text.trim().length > 0);
  if (spans.length === 0) {
    return { columnCount: 1, lines: [], fullText: '' };
  }

  const pageWidth = Math.max(200, layout.pageWidth || 612);
  const pageHeight = Math.max(200, layout.pageHeight || 792);
  const fonts = spans.map((s) => s.fontSize).filter((f) => f > 0).sort((a, b) => a - b);
  const medianFont = fonts[Math.floor(fonts.length * 0.5)] || 10;
  const lineTol = Math.max(3, medianFont * 0.45);

  const buildRows = (subset: StructuredLayoutSpan[]) => {
    const sorted = [...subset].sort((a, b) => {
      const ya = (a.y0 + a.y1) * 0.5;
      const yb = (b.y0 + b.y1) * 0.5;
      if (Math.abs(ya - yb) > lineTol) return ya - yb;
      return a.x0 - b.x0;
    });
    const rows: Array<{
      yCenter: number;
      y0: number;
      y1: number;
      spans: StructuredLayoutSpan[];
    }> = [];
    for (const sp of sorted) {
      const yc = (sp.y0 + sp.y1) * 0.5;
      const last = rows[rows.length - 1];
      if (last && Math.abs(yc - last.yCenter) <= lineTol) {
        last.spans.push(sp);
        last.y0 = Math.min(last.y0, sp.y0);
        last.y1 = Math.max(last.y1, sp.y1);
        last.yCenter = (last.y0 + last.y1) * 0.5;
      } else {
        rows.push({ yCenter: yc, y0: sp.y0, y1: sp.y1, spans: [sp] });
      }
    }
    for (const r of rows) {
      r.spans.sort((a, b) => a.x0 - b.x0);
    }
    return rows;
  };

  // Evaluate candidate vertical gutter splits in body area (excluding very top/bottom page bands)
  const bodySpans = spans.filter(
    (s) => s.y0 >= pageHeight * 0.08 && s.y1 <= pageHeight * 0.94
  );
  const bodyRows = buildRows(bodySpans.length >= 6 ? bodySpans : spans);

  const findBestGutter = (xMin: number, xMax: number): { splitX: number; score: number } | null => {
    const startX = Math.max(xMin + (xMax - xMin) * 0.28, xMin + 40);
    const endX = Math.min(xMax - (xMax - xMin) * 0.28, xMax - 40);
    if (endX <= startX) return null;

    let tiedBestXs: number[] = [];
    let bestScore = 0;

    for (let cx = startX; cx <= endX; cx += 6) {
      let dualAlphaRows = 0;
      let crossingSpans = 0;
      let bridgeRows = 0;
      let orphanedNumberRows = 0;

      for (const r of bodyRows) {
        const scoped = r.spans.filter((s) => {
          const sc = (s.x0 + s.x1) * 0.5;
          return sc >= xMin && sc < xMax;
        });
        const left = scoped.filter((s) => (s.x0 + s.x1) * 0.5 < cx);
        const right = scoped.filter((s) => (s.x0 + s.x1) * 0.5 >= cx);
        if (left.length === 0 || right.length === 0) continue;

        for (const s of scoped) {
          if (s.x0 < cx - 4 && s.x1 > cx + 4 && /[A-Za-z]{3,}/.test(s.text)) {
            crossingSpans += 1;
          }
        }

        const leftMaxX = Math.max(...left.map((s) => s.x1));
        const rightMinX = Math.min(...right.map((s) => s.x0));
        const gap = rightMinX - leftMaxX;
        const leftText = left.map((s) => s.text).join(' ');
        const rightText = right.map((s) => s.text).join(' ');

        // Guard: do not slice between a left-column title and its own right-aligned page number
        const firstRight = right[0];
        if (
          right.length >= 2 &&
          /^\d{1,4}\.?$/.test(firstRight.text.trim()) &&
          right[1].x0 - firstRight.x1 >= 10
        ) {
          orphanedNumberRows += 1;
          continue;
        }

        if (gap < 10 && /[A-Za-z]/.test(leftText) && /[A-Za-z]/.test(rightText)) {
          bridgeRows += 1;
        }
        // True two-column proof: BOTH sides have alphabetic words separated by a clear gutter
        if (gap >= 12 && /[A-Za-z]{2,}/.test(leftText) && /[A-Za-z]{2,}/.test(rightText)) {
          dualAlphaRows += 1;
        }
      }

      if (
        dualAlphaRows >= 4 &&
        crossingSpans <= 1 &&
        orphanedNumberRows === 0 &&
        bridgeRows <= Math.floor(dualAlphaRows * 0.25)
      ) {
        const score = dualAlphaRows * 4 - crossingSpans * 6 - bridgeRows * 4;
        if (score > bestScore) {
          bestScore = score;
          tiedBestXs = [cx];
        } else if (score === bestScore && score > 0) {
          tiedBestXs.push(cx);
        }
      }
    }

    if (tiedBestXs.length === 0 || bestScore < 12) return null;
    const centerSplitX = (tiedBestXs[0] + tiedBestXs[tiedBestXs.length - 1]) * 0.5;
    return { splitX: centerSplitX, score: bestScore };
  };

  // Detect 1, 2, or 3 columns via recursive vertical gutter discovery
  const splitBoundaries: number[] = [];
  const primaryGutter = findBestGutter(0, pageWidth);
  if (primaryGutter) {
    // Check if there are 3 columns (split near left third and right third)
    const leftSub = findBestGutter(0, primaryGutter.splitX);
    const rightSub = findBestGutter(primaryGutter.splitX, pageWidth);
    if (leftSub && leftSub.score >= 12 && !rightSub) {
      splitBoundaries.push(leftSub.splitX, primaryGutter.splitX);
    } else if (rightSub && rightSub.score >= 12 && !leftSub) {
      splitBoundaries.push(primaryGutter.splitX, rightSub.splitX);
    } else {
      splitBoundaries.push(primaryGutter.splitX);
    }
  }

  const columnCount = splitBoundaries.length + 1;
  const assignColumn = (xCenter: number): number => {
    for (let i = 0; i < splitBoundaries.length; i++) {
      if (xCenter < splitBoundaries[i]) return i;
    }
    return splitBoundaries.length;
  };

  // Partition full-width header rows above columns from column-local spans when multi-column
  const headerBannerSpans: StructuredLayoutSpan[] = [];
  const columnBuckets: StructuredLayoutSpan[][] = Array.from({ length: columnCount }, () => []);

  if (columnCount === 1) {
    columnBuckets[0].push(...spans);
  } else {
    const firstDualY =
      bodyRows.find((r) => {
        const left = r.spans.filter((s) => (s.x0 + s.x1) * 0.5 < splitBoundaries[0]);
        const right = r.spans.filter((s) => (s.x0 + s.x1) * 0.5 >= splitBoundaries[0]);
        return (
          left.length > 0 &&
          right.length > 0 &&
          /[A-Za-z]{2,}/.test(left.map((s) => s.text).join(' ')) &&
          /[A-Za-z]{2,}/.test(right.map((s) => s.text).join(' '))
        );
      })?.y0 ?? pageHeight * 0.14;

    for (const sp of spans) {
      if (sp.y1 <= firstDualY - 2) {
        headerBannerSpans.push(sp);
      } else {
        const colIdx = assignColumn((sp.x0 + sp.x1) * 0.5);
        columnBuckets[colIdx].push(sp);
      }
    }
  }

  const pageLinks = layout.links ?? [];

  const rowsToPositionedLines = (
    rows: ReturnType<typeof buildRows>,
    colIndex: number,
    colXMin: number,
    colXMax: number
  ): PositionedTocLineInput[] => {
    const out: PositionedTocLineInput[] = [];
    for (const row of rows) {
      let lineText = '';
      let prevX1: number | null = null;
      let maxFont = 0;
      let boldWeightSum = 0;
      let totalChars = 0;

      for (const sp of row.spans) {
        const clean = sp.text.replace(/\s+/g, ' ').trim();
        if (!clean) continue;
        if (prevX1 !== null) {
          const gap = sp.x0 - prevX1;
          // Preserve double-space gap between tabular title & trailing page number
          lineText += gap >= Math.max(5, sp.fontSize * 0.65) ? '  ' : ' ';
        }
        lineText += clean;
        prevX1 = Math.max(prevX1 ?? sp.x1, sp.x1);
        maxFont = Math.max(maxFont, sp.fontSize);
        if (sp.isBold) boldWeightSum += clean.length;
        totalChars += clean.length;
      }

      const trimmed = lineText.trim();
      if (!trimmed) continue;
      const lineX0 = row.spans[0]?.x0 ?? colXMin;
      const lineX1 = row.spans[row.spans.length - 1]?.x1 ?? lineX0;

      // Match links within BOTH the same vertical Y band and horizontal column bounds
      const matchingLink = pageLinks.find((lnk) => {
        const yOverlap = row.yCenter >= lnk.y0 - 6 && row.yCenter <= lnk.y1 + 6;
        if (!yOverlap) return false;
        const lnkCx = (lnk.x0 + lnk.x1) * 0.5;
        return lnkCx >= colXMin - 10 && lnkCx <= colXMax + 10 && lnk.x0 <= lineX1 + 24;
      });

      out.push({
        text: trimmed,
        x: Math.round(lineX0 * 10) / 10,
        y: Math.round(row.y0 * 10) / 10,
        fontSize: Math.round(maxFont * 10) / 10,
        isBold: totalChars > 0 && boldWeightSum / totalChars >= 0.45,
        columnIndex: colIndex,
        ...(matchingLink ? { targetPdfPage: matchingLink.targetPdfPage } : {}),
      });
    }
    return out;
  };

  const orderedLines: PositionedTocLineInput[] = [];
  if (headerBannerSpans.length > 0) {
    orderedLines.push(...rowsToPositionedLines(buildRows(headerBannerSpans), 0, 0, pageWidth));
  }

  for (let col = 0; col < columnCount; col++) {
    const xMin = col === 0 ? 0 : splitBoundaries[col - 1];
    const xMax = col < splitBoundaries.length ? splitBoundaries[col] : pageWidth;
    orderedLines.push(...rowsToPositionedLines(buildRows(columnBuckets[col]), col, xMin, xMax));
  }

  return {
    columnCount,
    lines: orderedLines,
    fullText: orderedLines.map((l) => l.text).join('\n'),
  };
}

/**
 * Heuristic check identifying front-matter pages that display a printed Table of Contents
 * (including multi-column layouts and continuation pages without repeated headers).
 */
export function isPrintedTocPageCandidate(
  sample: PageTextSample,
  totalPages: number,
  options?: { previousWasToc?: boolean; internalLinkCount?: number }
): boolean {
  const frontCeiling = Math.min(totalPages, Math.max(44, Math.ceil(totalPages * 0.14)));
  if (sample.pageNumber < 1 || sample.pageNumber > frontCeiling) {
    return false;
  }

  const lines = sample.text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 3) return false;

  const head = lines.slice(0, 8).join(' ');
  const looksLikeIndex =
    /\b(subject\s+|drug\s+|author\s+)?index\b/i.test(head) ||
    lines.filter((l) => /,\s*\d{1,4}\s*,\s*\d{1,4}/.test(l)).length >= 3;
  if (looksLikeIndex) return false;

  const looksLikeCitations =
    lines.filter((l) => /^\d{1,3}\.\s+[A-Z].*(?:19|20)\d{2}\s*[;:]/.test(l)).length >= 3;
  if (looksLikeCitations) return false;

  const hasTocHeader =
    /\b(table\s+of\s+contents|brief\s+contents|detailed\s+contents|alphabetical\s+contents|topics\s+contents|contents)\b/i.test(
      head
    );
  const tocLineMatches = lines.filter(
    (l) =>
      /\.{2,}\s*\d{1,4}\s*$/.test(l) ||
      /\s{2,}(?:pp?\.\s*)?\d{1,4}(?:\s*[–-]\s*\d{1,4})?\s*$/.test(l) ||
      /\t\s*\d{1,4}\s*$/.test(l)
  ).length;
  const trailingNumberLines = lines.filter((l) =>
    /[A-Za-z].{2,}\s+\d{1,4}\s*$/.test(l)
  ).length;

  const linkCount = options?.internalLinkCount ?? 0;

  if (hasTocHeader && (tocLineMatches >= 2 || trailingNumberLines >= 3 || linkCount >= 3)) {
    return true;
  }

  if (options?.previousWasToc && (tocLineMatches >= 3 || trailingNumberLines >= 4 || linkCount >= 4)) {
    return true;
  }

  return (
    (tocLineMatches >= 5 && tocLineMatches / lines.length >= 0.3) ||
    (trailingNumberLines >= 8 && trailingNumberLines / lines.length >= 0.45 && linkCount >= 4)
  );
}

function cleanParsedTocTitle(raw: string): string {
  return sanitizeOutlineTitle(raw)
    .replace(/\.{2,}\s*$/, '')
    .replace(/[\s·_…]+$/g, '')
    .replace(/^[-•*]\s+/, '')
    .trim();
}

function inferNumberedDepth(cleanTitle: string, baseDepth: number): number {
  if (/^(?:part|section|unit|volume|module)\s+[ivxlcdm\d]+\b/i.test(cleanTitle)) {
    return 0;
  }
  if (/^chapter\s+\d+\b/i.test(cleanTitle)) {
    return Math.min(1, baseDepth);
  }
  const dottedMatch = cleanTitle.match(/^(\d{1,3}(?:\.\d{1,3})+)\b/);
  if (dottedMatch) {
    const dotCount = dottedMatch[1].split('.').length - 1;
    return Math.min(MAX_TOC_NESTING_DEPTH, Math.max(baseDepth, dotCount));
  }
  return Math.min(MAX_TOC_NESTING_DEPTH, baseDepth);
}

function parseSingleTocLineParts(line: string): {
  titlePart: string;
  printedPage: number | null;
  isRomanPage: boolean;
} | null {
  const trimmed = line.replace(/\u00A0/g, ' ').trim();
  if (!trimmed || trimmed.length < 2) return null;

  // 1. Trailing dotted leaders or whitespace + Arabic page number (or page range like 36-42)
  const trailingArabic = trimmed.match(
    /^(.*?)(?:\.{2,}|[\s\t–—-]+)(?:pp?\.\s*)?(\d{1,4})(?:\s*[–-]\s*\d{1,4})?\s*$/i
  );
  if (trailingArabic) {
    const rawTitle = cleanParsedTocTitle(trailingArabic[1]);
    const pageNum = Number.parseInt(trailingArabic[2], 10);
    if (
      rawTitle.length >= 2 &&
      /[A-Za-z]/.test(rawTitle) &&
      Number.isFinite(pageNum) &&
      pageNum >= 1 &&
      pageNum <= 9999 &&
      !(
        pageNum >= 1900 &&
        pageNum <= 2099 &&
        !/\.{2,}|\t|\s{2,}/.test(trimmed.slice(trailingArabic[1].length))
      )
    ) {
      return { titlePart: rawTitle, printedPage: pageNum, isRomanPage: false };
    }
  }

  // 2. Leading page number format: "42  Airway Management" or "p. 42 | Airway Management"
  const leadingArabic = trimmed.match(
    /^(?:pp?\.\s*)?(\d{1,4})\s*(?:[|:\-–—\t]|\s{2,})\s*(.+)$/i
  );
  if (leadingArabic) {
    const pageNum = Number.parseInt(leadingArabic[1], 10);
    const rawTitle = cleanParsedTocTitle(leadingArabic[2]);
    if (
      rawTitle.length >= 3 &&
      /[A-Za-z]/.test(rawTitle) &&
      Number.isFinite(pageNum) &&
      pageNum >= 1 &&
      pageNum <= 9999 &&
      (/^(?:pp?\.)/i.test(trimmed) || trimmed.includes('|'))
    ) {
      return { titlePart: rawTitle, printedPage: pageNum, isRomanPage: false };
    }
  }

  // 3. Trailing Roman numeral front matter ("Preface ..... iv")
  const trailingRoman = trimmed.match(/^(.*?)(?:\.{2,}|\t|\s{2,})([ivxlcdm]{1,7})\s*$/i);
  if (trailingRoman) {
    const rawTitle = cleanParsedTocTitle(trailingRoman[1]);
    if (rawTitle.length >= 3 && /[A-Za-z]/.test(rawTitle)) {
      return { titlePart: rawTitle, printedPage: null, isRomanPage: true };
    }
  }

  return null;
}

/**
 * Parses positioned text lines from one or more PDF printed Contents pages into structured
 * TOC entries, supporting column-scoped X-indentation, bold/size container hierarchy,
 * stacked chapter-number badges, multi-line wrapped headings, and clickable link targets.
 */
export function parsePrintedTocFromPositionedLines(
  lines: ReadonlyArray<PositionedTocLineInput>
): ParsedTocEntry[] {
  const entries: ParsedTocEntry[] = [];

  // Measure base left margin per column index so right-column X coordinates never inflate depth
  const leftMarginByCol = new Map<number, number>();
  const xsByCol = new Map<number, number[]>();
  for (const l of lines) {
    if (typeof l.x !== 'number' || !Number.isFinite(l.x)) continue;
    const col = l.columnIndex ?? 0;
    const list = xsByCol.get(col);
    if (list) list.push(l.x);
    else xsByCol.set(col, [l.x]);
  }
  for (const [col, xs] of xsByCol.entries()) {
    xs.sort((a, b) => a - b);
    leftMarginByCol.set(col, xs[Math.floor(xs.length * 0.08)] ?? xs[0]);
  }

  const fontSizes = lines
    .map((l) => l.fontSize)
    .filter((f): f is number => typeof f === 'number' && f > 0)
    .sort((a, b) => a - b);
  const medianTocFont = fontSizes[Math.floor(fontSizes.length * 0.5)] || 10;

  let pendingHeading = '';
  let pendingTargetPage: number | undefined;
  let pendingWasNumberBadge = false;
  let pendingFontBoost = false;
  let currentContainerDepth = 0;

  for (const item of lines) {
    const raw = item.text.replace(/\r/g, '').trim();
    if (!raw) continue;
    if (
      /^(?:table\s+of\s+contents|brief\s+contents|detailed\s+contents|alphabetical\s+contents|contents)$/i.test(
        raw
      )
    ) {
      continue;
    }

    // Standalone Roman numeral page footer/header
    if (/^[ivxlcdm]{1,6}$/i.test(raw)) {
      continue;
    }

    // Standalone Arabic number: could be chapter badge ("14") right above title, or page number
    if (/^\d{1,3}\.?$/.test(raw)) {
      const val = Number.parseInt(raw, 10);
      // Treat standalone small numbers cleanly as a chapter badge if next line carries a title
      if (val >= 1 && val <= 400) {
        pendingHeading = raw.replace(/\.$/, '') + '.';
        pendingTargetPage = item.targetPdfPage;
        pendingWasNumberBadge = true;
      }
      continue;
    }

    const parsed = parseSingleTocLineParts(raw);
    const col = item.columnIndex ?? 0;
    const colBaseX = leftMarginByCol.get(col) ?? null;
    const xIndent =
      colBaseX !== null && typeof item.x === 'number' && Number.isFinite(item.x)
        ? Math.max(0, Math.round((item.x - colBaseX) / 12))
        : 0;
    const isTypographicGroup =
      Boolean(item.isBold) ||
      (typeof item.fontSize === 'number' && item.fontSize >= medianTocFont * 1.15);

    if (!parsed) {
      const cleanRaw = cleanParsedTocTitle(raw);
      if (cleanRaw.length >= 3 && cleanRaw.length <= 105 && !/[.!?]$/.test(cleanRaw)) {
        if (/^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+/i.test(cleanRaw)) {
          currentContainerDepth = 1;
          pendingHeading = cleanRaw;
          pendingTargetPage = item.targetPdfPage;
          pendingWasNumberBadge = false;
          pendingFontBoost = true;
        } else if (pendingWasNumberBadge && pendingHeading) {
          pendingHeading = `${pendingHeading} ${cleanRaw}`.trim();
          pendingTargetPage = pendingTargetPage ?? item.targetPdfPage;
          pendingWasNumberBadge = false;
        } else if (pendingHeading.length > 0 && pendingHeading.length < 85) {
          pendingHeading = `${pendingHeading} ${cleanRaw}`.trim();
          pendingTargetPage = pendingTargetPage ?? item.targetPdfPage;
          pendingFontBoost = pendingFontBoost || isTypographicGroup;
        } else {
          pendingHeading = cleanRaw;
          pendingTargetPage = item.targetPdfPage;
          pendingWasNumberBadge = false;
          pendingFontBoost = isTypographicGroup;
        }
      } else {
        pendingHeading = '';
        pendingTargetPage = undefined;
        pendingWasNumberBadge = false;
        pendingFontBoost = false;
      }
      continue;
    }

    if (parsed.isRomanPage || parsed.printedPage === null) {
      pendingHeading = '';
      pendingTargetPage = undefined;
      pendingWasNumberBadge = false;
      pendingFontBoost = false;
      continue;
    }

    let title = parsed.titlePart;
    const resolvedLink = item.targetPdfPage ?? pendingTargetPage;

    if (pendingHeading) {
      const isPrefixDivider =
        /^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+/i.test(pendingHeading) ||
        (pendingFontBoost && !pendingWasNumberBadge && pendingHeading.length >= 5 && !/^\d+\.$/.test(pendingHeading) && currentContainerDepth > 0);
      if (isPrefixDivider) {
        entries.push({
          title: pendingHeading,
          printedPage: parsed.printedPage,
          depth: 0,
          resolvedPdfPage: resolvedLink,
        });
        currentContainerDepth = 1;
      } else {
        title = `${pendingHeading} ${title}`.trim();
      }
      pendingHeading = '';
      pendingTargetPage = undefined;
      pendingWasNumberBadge = false;
      pendingFontBoost = false;
    }

    let baseDepth = Math.min(
      MAX_TOC_NESTING_DEPTH,
      xIndent > 0 ? Math.min(MAX_TOC_NESTING_DEPTH, xIndent) : currentContainerDepth
    );
    if (isTypographicGroup && xIndent === 0 && currentContainerDepth === 0) {
      baseDepth = 0;
    } else if (!isTypographicGroup && xIndent === 0 && currentContainerDepth === 0 && entries.some((e) => e.depth === 0)) {
      // If earlier entries used bold major headers without indentation, subordinate plain entries
      const hasBoldContainer = entries.slice(-4).some((e) => e.depth === 0);
      if (hasBoldContainer && /^\d{1,3}\.\d+/.test(title)) {
        baseDepth = 1;
      }
    }

    const depth = Math.min(MAX_TOC_NESTING_DEPTH, inferNumberedDepth(title, baseDepth));
    const clampedDepth =
      entries.length > 0 ? Math.min(depth, entries[entries.length - 1].depth + 1) : 0;

    entries.push({
      title,
      printedPage: parsed.printedPage,
      depth: clampedDepth,
      ...(resolvedLink ? { resolvedPdfPage: resolvedLink } : {}),
    });

    if (entries.length >= MAX_TOC_ENTRY_COUNT) break;
  }

  return entries;
}

/**
 * Parses plain text pasted by the user (supports leading spaces/tabs indentation,
 * markdown bullets, dotted leaders, tabbed columns, or trailing page numbers).
 */
export function parsePlainTextToc(rawText: string): ParsedTocEntry[] {
  const rawLines = rawText.split(/\r?\n/);
  const entries: ParsedTocEntry[] = [];
  let pendingHeading = '';
  let minIndent: number | null = null;

  const measureIndent = (line: string): number => {
    let spaces = 0;
    for (const ch of line) {
      if (ch === ' ') spaces += 1;
      else if (ch === '\t') spaces += 2;
      else break;
    }
    return spaces;
  };

  for (const rawLine of rawLines) {
    if (!rawLine.trim()) continue;
    const trimmed = rawLine.trim();
    if (/^(?:table\s+of\s+contents|brief\s+contents|contents)$/i.test(trimmed)) {
      continue;
    }

    const indentSpaces = measureIndent(rawLine);
    if (minIndent === null || indentSpaces < minIndent) {
      minIndent = indentSpaces;
    }
    const relIndent = Math.floor(Math.max(0, indentSpaces - (minIndent ?? 0)) / 2);

    const parsed = parseSingleTocLineParts(trimmed);
    if (!parsed) {
      const cleanRaw = cleanParsedTocTitle(trimmed);
      if (cleanRaw.length >= 3 && cleanRaw.length <= 100) {
        pendingHeading = pendingHeading ? `${pendingHeading} ${cleanRaw}` : cleanRaw;
      } else {
        pendingHeading = '';
      }
      continue;
    }

    if (parsed.isRomanPage || parsed.printedPage === null) {
      pendingHeading = '';
      continue;
    }

    let title = parsed.titlePart;
    if (pendingHeading) {
      if (/^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+/i.test(pendingHeading)) {
        entries.push({
          title: pendingHeading,
          printedPage: parsed.printedPage,
          depth: 0,
        });
      } else {
        title = `${pendingHeading} ${title}`.trim();
      }
      pendingHeading = '';
    }

    const inferred = inferNumberedDepth(title, Math.min(MAX_TOC_NESTING_DEPTH, relIndent));
    const clampedDepth =
      entries.length > 0 ? Math.min(inferred, entries[entries.length - 1].depth + 1) : 0;

    entries.push({
      title,
      printedPage: parsed.printedPage,
      depth: clampedDepth,
    });

    if (entries.length >= MAX_TOC_ENTRY_COUNT) break;
  }

  return entries;
}

function normalizeMatchWords(title: string): string[] {
  return sanitizeOutlineTitle(title)
    .toLowerCase()
    .replace(/^(?:chapter|section|part|unit|\d+(?:\.\d+)*)\s*[.:–-]?\s*/i, '')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);
}

/**
 * Auto-detects the mapping between printed book page 1 and 1-based PDF page index
 * using three ordered offline signals:
 *  1. Embedded PDF page labels (first Arabic "1" after front matter)
 *  2. Clickable /Link annotations resolved from printed TOC lines
 *  3. Title verification matching parsed chapter headings against sampled PDF pages
 */
export function detectPrintedPageOffset(params: {
  entries: ReadonlyArray<ParsedTocEntry>;
  totalPages: number;
  pageLabels?: ReadonlyArray<string | null> | null;
  pageSamples?: Map<number, PageTextSample>;
}): OffsetDetectionResult {
  const { entries, totalPages, pageLabels, pageSamples } = params;

  // Signal 1: PDF Page Labels (e.g. ['i', 'ii', ..., '1', '2', ...])
  if (pageLabels && pageLabels.length > 0) {
    const scanLimit = Math.min(pageLabels.length, Math.max(80, Math.ceil(totalPages * 0.25)));
    let sawNonArabicFront = false;
    for (let i = 0; i < scanLimit; i++) {
      const label = (pageLabels[i] ?? '').trim();
      if (!label) continue;
      if (/^[ivxlcdm]+$/i.test(label) || /^cover|title|front/i.test(label)) {
        sawNonArabicFront = true;
        continue;
      }
      if (label === '1' && (i >= 1 || sawNonArabicFront)) {
        const pdfPage = i + 1;
        return {
          printedPage1PdfPage: pdfPage,
          pageOffset: pdfPage - 1,
          confidence: 'high',
          sourceLabel: `Detected from PDF page labels (Printed p. 1 = PDF p. ${pdfPage})`,
        };
      }
    }
  }

  // Signal 2: Clickable /Link destinations captured on TOC lines
  const linkOffsets = new Map<number, number>();
  for (const entry of entries) {
    if (
      typeof entry.resolvedPdfPage === 'number' &&
      entry.resolvedPdfPage >= entry.printedPage &&
      entry.resolvedPdfPage <= totalPages
    ) {
      const offset = entry.resolvedPdfPage - entry.printedPage;
      if (offset >= 0 && offset <= Math.min(120, Math.floor(totalPages * 0.45))) {
        linkOffsets.set(offset, (linkOffsets.get(offset) ?? 0) + 1);
      }
    }
  }
  if (linkOffsets.size > 0) {
    let bestOffset = 0;
    let bestCount = 0;
    for (const [offset, count] of linkOffsets.entries()) {
      if (count > bestCount) {
        bestOffset = offset;
        bestCount = count;
      }
    }
    if (bestCount >= 2 || (entries.length <= 4 && bestCount >= 1)) {
      const pdfPage = bestOffset + 1;
      return {
        printedPage1PdfPage: pdfPage,
        pageOffset: bestOffset,
        confidence: 'high',
        sourceLabel: `Aligned from TOC hyperlinks (Printed p. 1 = PDF p. ${pdfPage})`,
      };
    }
  }

  // Signal 3: Verify parsed chapter titles against sampled body pages
  if (pageSamples && pageSamples.size > 0 && entries.length > 0) {
    const probeEntries = entries
      .filter((e) => !classifyBoilerplateTitle(e.title) && normalizeMatchWords(e.title).length >= 1)
      .slice(0, 6);

    if (probeEntries.length > 0) {
      const offsetScores = new Map<number, number>();
      for (const [pdfPage, sample] of pageSamples.entries()) {
        const headText = sample.text
          .split(/\r?\n/)
          .slice(0, 10)
          .join(' ')
          .toLowerCase();
        if (!headText) continue;

        for (const probe of probeEntries) {
          const words = normalizeMatchWords(probe.title).slice(0, 4);
          if (words.length === 0) continue;
          const hits = words.filter((w) => headText.includes(w)).length;
          if (hits >= Math.min(2, words.length)) {
            const candidateOffset = pdfPage - probe.printedPage;
            if (candidateOffset >= 0 && candidateOffset <= 80) {
              offsetScores.set(candidateOffset, (offsetScores.get(candidateOffset) ?? 0) + hits);
            }
          }
        }
      }

      let bestOffset = -1;
      let bestScore = 0;
      for (const [offset, score] of offsetScores.entries()) {
        if (score > bestScore) {
          bestOffset = offset;
          bestScore = score;
        }
      }
      if (bestOffset >= 0 && bestScore >= 2) {
        const pdfPage = bestOffset + 1;
        return {
          printedPage1PdfPage: pdfPage,
          pageOffset: bestOffset,
          confidence: 'medium',
          sourceLabel: `Matched chapter headings on PDF p. ${pdfPage} (Printed p. 1 = PDF p. ${pdfPage})`,
        };
      }
    }
  }

  return {
    printedPage1PdfPage: 1,
    pageOffset: 0,
    confidence: 'low',
    sourceLabel: 'Default 1:1 alignment (adjust Printed p. 1 if front matter shifts pages)',
  };
}

/**
 * Converts parsed TOC entries into a nested `RawOutlineNode[]` tree using the
 * resolved PDF page offset (or explicit link destination when available), ready
 * for `buildTopicsFromOutline`.
 */
export function buildOutlineTreeFromParsedToc(
  entries: ReadonlyArray<ParsedTocEntry>,
  totalPages: number,
  pageOffset: number
): RawOutlineNode[] {
  const roots: RawOutlineNode[] = [];
  const stack: Array<{ depth: number; node: RawOutlineNode }> = [];

  for (const entry of entries) {
    const rawPage =
      typeof entry.resolvedPdfPage === 'number'
        ? entry.resolvedPdfPage
        : entry.printedPage + pageOffset;
    if (!Number.isFinite(rawPage)) continue;
    const clampedPage = Math.max(1, Math.min(totalPages, Math.round(rawPage)));
    const cleanTitle = sanitizeOutlineTitle(entry.title);
    if (!cleanTitle) continue;

    const node: RawOutlineNode = {
      title: cleanTitle,
      pageNumber: clampedPage,
      children: [],
    };

    while (stack.length > 0 && stack[stack.length - 1].depth >= entry.depth) {
      stack.pop();
    }

    if (stack.length === 0) {
      roots.push(node);
    } else {
      stack[stack.length - 1].node.children.push(node);
    }
    stack.push({ depth: entry.depth, node });
  }

  return roots;
}

/**
 * Converts user-edited or pasted draft rows directly into hierarchical `TopicSection[]`
 * while preserving explicit start/end page bounds, depth nesting, and exclusion toggles.
 */
export function buildTopicTreeFromDraftRows(
  bookId: string,
  rows: ReadonlyArray<TocDraftRow>,
  totalPages: number
): {
  topics: TopicSection[];
  coreStartPage: number;
  coreEndPage: number;
} {
  const maxPage = Math.max(1, totalPages);
  const sanitized = rows
    .map((row, idx) => {
      const title = sanitizeOutlineTitle(row.title);
      const startPage = Math.max(1, Math.min(maxPage, Math.round(row.startPage || 1)));
      const endPage = Math.max(startPage, Math.min(maxPage, Math.round(row.endPage || startPage)));
      const depth = Math.max(0, Math.min(MAX_TOC_NESTING_DEPTH, Math.round(row.depth || 0)));
      return {
        originalId: row.id || `draft_${idx + 1}`,
        title,
        startPage,
        endPage,
        depth,
        excluded: Boolean(row.excluded),
      };
    })
    .filter((r) => r.title.length >= 1);

  if (sanitized.length === 0) {
    return { topics: [], coreStartPage: 1, coreEndPage: maxPage };
  }

  // Normalize depths so depth never jumps by > 1 level
  for (let i = 0; i < sanitized.length; i++) {
    if (i === 0) {
      sanitized[i].depth = 0;
    } else {
      sanitized[i].depth = Math.min(sanitized[i].depth, sanitized[i - 1].depth + 1);
    }
  }

  const topics: TopicSection[] = [];
  const stack: Array<{ depth: number; index: number }> = [];

  for (let i = 0; i < sanitized.length; i++) {
    const item = sanitized[i];
    while (stack.length > 0 && stack[stack.length - 1].depth >= item.depth) {
      stack.pop();
    }
    const parentEntry = stack.length > 0 ? topics[stack[stack.length - 1].index] : undefined;
    const breadcrumb = parentEntry
      ? [...(parentEntry.contextBreadcrumb ?? []), parentEntry.title]
      : undefined;

    const boilerplateReason =
      classifyBoilerplateTitle(item.title) ??
      (isFrontMatterRomanStubTitle(item.title, item.startPage, maxPage)
        ? ('front_matter_title' as QuarantineReason)
        : null);
    const excluded = item.excluded || Boolean(boilerplateReason);
    const quarantineReason: QuarantineReason | undefined = item.excluded
      ? 'user_excluded'
      : boilerplateReason ?? undefined;

    const id = `${bookId}_ed_${i + 1}`;
    const topic: TopicSection = {
      id,
      bookId,
      title: item.title,
      ...(parentEntry ? { parentId: parentEntry.id, chapterTitle: parentEntry.title } : {}),
      ...(breadcrumb && breadcrumb.length > 0 ? { contextBreadcrumb: breadcrumb } : {}),
      startPage: item.startPage,
      endPage: item.endPage,
      pageCount: Math.max(1, item.endPage - item.startPage + 1),
      depth: item.depth,
      excluded,
      ...(quarantineReason ? { quarantineReason } : {}),
      status: 'unread',
      readCount: 0,
    };

    topics.push(topic);
    stack.push({ depth: item.depth, index: topics.length - 1 });
  }

  // Mark parents that have children as containers (expanding parent endPage cleanly across children)
  const childrenByParent = new Map<string, TopicSection[]>();
  for (const t of topics) {
    if (t.parentId) {
      const list = childrenByParent.get(t.parentId);
      if (list) list.push(t);
      else childrenByParent.set(t.parentId, [t]);
    }
  }
  for (let i = topics.length - 1; i >= 0; i--) {
    const t = topics[i];
    const children = childrenByParent.get(t.id);
    if (children && children.length > 0) {
      const maxChildEnd = Math.max(t.endPage, ...children.map((c) => c.endPage));
      const allExcluded = children.every((c) => c.excluded);
      topics[i] = {
        ...t,
        endPage: maxChildEnd,
        pageCount: Math.max(1, maxChildEnd - t.startPage + 1),
        hasChildren: true,
        isContainerNode: true,
        excluded: allExcluded ? true : t.excluded,
        quarantineReason: allExcluded
          ? t.quarantineReason ?? children[0].quarantineReason ?? 'user_excluded'
          : undefined,
      };
    }
  }

  const active = topics.filter(isActiveStudyTopic);
  const nonExcluded = active.length > 0 ? active : topics.filter((t) => !t.excluded);
  const coreStartPage =
    nonExcluded.length > 0 ? Math.min(...nonExcluded.map((t) => t.startPage)) : 1;
  const coreEndPage =
    nonExcluded.length > 0 ? Math.max(...nonExcluded.map((t) => t.endPage)) : maxPage;

  return { topics, coreStartPage, coreEndPage };
}

/**
 * Helper converting an array of `ParsedTocEntry` directly into full `TopicSection[]`
 * with inferred `endPage` spans clamped to `totalPages`.
 */
export function buildTopicsFromParsedToc(
  bookId: string,
  entries: ReadonlyArray<ParsedTocEntry>,
  totalPages: number,
  pageOffset: number,
  pageSamples?: Map<number, PageTextSample>
): {
  topics: TopicSection[];
  coreStartPage: number;
  coreEndPage: number;
} {
  const outlineNodes = buildOutlineTreeFromParsedToc(entries, totalPages, pageOffset);
  if (outlineNodes.length === 0) {
    return { topics: [], coreStartPage: 1, coreEndPage: totalPages };
  }
  const built = buildTopicsFromOutline(bookId, outlineNodes, totalPages, pageSamples);
  return {
    topics: built.topics,
    coreStartPage: built.coreStartPage,
    coreEndPage: built.coreEndPage,
  };
}

/**
 * Computes how strongly a candidate PDF page's prominent/upper typography matches
 * a target chapter/section title (scoring bold or oversized heading spans higher
 * than casual body-text mentions or back-matter index hits).
 */
export function scoreHeadingMatchOnLayout(
  targetTitle: string,
  layout: StructuredPageLayout
): number {
  const words = normalizeMatchWords(targetTitle).slice(0, 5);
  if (words.length === 0) return 0;

  const fonts = layout.spans.map((s) => s.fontSize).filter((f) => f > 0).sort((a, b) => a - b);
  const medianFont = fonts[Math.floor(fonts.length * 0.5)] || 10;
  const pageHeight = Math.max(200, layout.pageHeight || 792);

  // Skip dense back-of-book indexes
  const ordered = extractColumnOrderedLines(layout);
  const topJoined = ordered.lines.slice(0, 4).map((l) => l.text).join(' ').toLowerCase();
  if (/\b(index|references|bibliography)\b/i.test(topJoined)) {
    return 0;
  }

  let bestLineScore = 0;
  for (const line of ordered.lines.slice(0, 18)) {
    const lineLower = line.text.toLowerCase();
    const hits = words.filter((w) => lineLower.includes(w)).length;
    if (hits === 0) continue;
    const minRequired = words.length === 1 ? 1 : Math.min(2, words.length);
    if (hits < minRequired) continue;

    let score = hits * 2;
    const fontRatio = (line.fontSize || medianFont) / medianFont;
    if (line.isBold) score += 2;
    if (fontRatio >= 1.15) score += 2.5;
    if (fontRatio >= 1.35) score += 1.5;
    if (typeof line.y === 'number' && line.y <= pageHeight * 0.48) score += 1.5;

    // Bonus when leading chapter number also matches ("Chapter 4" / "4.")
    const numMatch = sanitizeOutlineTitle(targetTitle).match(/^(?:chapter\s+)?(\d{1,3})\b/i);
    if (numMatch) {
      const chNum = numMatch[1];
      const topWindow = ordered.lines
        .slice(0, 6)
        .map((l) => l.text)
        .join(' ');
      if (new RegExp(`\\b(?:chapter\\s+)?${chNum}\\b`, 'i').test(topWindow)) {
        score += 2;
      }
    }

    if (score > bestLineScore) {
      bestLineScore = score;
    }
  }

  return bestLineScore;
}

/**
 * Anchor-Guided Pass 2:
 * Selects spread-out anchor entries from a parsed printed TOC, probes candidate pages in the
 * actual PDF body using typography/bold-weight matching, locks onto the consensus
 * `Printed p. 1 = PDF p. N` offset, and snaps minor ±2 page anchor drift.
 */
export async function anchorGuidePrintedTocEntries(params: {
  entries: ReadonlyArray<ParsedTocEntry>;
  totalPages: number;
  tocLastPdfPage: number;
  initialOffsetDetection: OffsetDetectionResult;
  loadPageLayout: (pdfPageNumber: number) => Promise<StructuredPageLayout | null>;
  onProgress?: (statusText: string) => void;
  lockUserOffset?: boolean;
}): Promise<{
  entries: ParsedTocEntry[];
  offsetDetection: OffsetDetectionResult;
  verifiedAnchorCount: number;
}> {
  const {
    entries,
    totalPages,
    tocLastPdfPage,
    initialOffsetDetection,
    loadPageLayout,
    onProgress,
    lockUserOffset = false,
  } = params;

  const anchorCandidates = entries
    .map((entry, idx) => ({ entry, idx }))
    .filter(
      ({ entry }) =>
        !classifyBoilerplateTitle(entry.title) &&
        entry.printedPage >= 1 &&
        normalizeMatchWords(entry.title).length >= 1
    );

  if (anchorCandidates.length === 0 || totalPages < 4) {
    return {
      entries: [...entries],
      offsetDetection: initialOffsetDetection,
      verifiedAnchorCount: 0,
    };
  }

  // Pick up to 8 evenly spaced anchors across early, middle, and late chapters
  const selectedAnchors: Array<{ entry: ParsedTocEntry; idx: number }> = [];
  const targetSampleCount = Math.min(8, anchorCandidates.length);
  for (let i = 0; i < targetSampleCount; i++) {
    const pickIdx = Math.floor((i * (anchorCandidates.length - 1)) / Math.max(1, targetSampleCount - 1));
    const chosen = anchorCandidates[pickIdx];
    if (!selectedAnchors.some((a) => a.idx === chosen.idx)) {
      selectedAnchors.push(chosen);
    }
  }

  const layoutCache = new Map<number, StructuredPageLayout | null>();
  const getLayoutCached = async (p: number): Promise<StructuredPageLayout | null> => {
    if (p < 1 || p > totalPages) return null;
    if (layoutCache.has(p)) return layoutCache.get(p) ?? null;
    const loaded = await loadPageLayout(p);
    layoutCache.set(p, loaded);
    return loaded;
  };

  let lockedOffset = initialOffsetDetection.pageOffset;
  let bestConfidence = initialOffsetDetection.confidence;
  let sourceLabel = initialOffsetDetection.sourceLabel;

  // Step 1: If user didn't hard-lock offset and initial confidence isn't already high from links/labels,
  // probe front-matter offset window around [tocLastPdfPage + 1 - firstPrintedPage .. +45]
  if (!lockUserOffset && initialOffsetDetection.confidence !== 'high') {
    onProgress?.('Anchor-verifying printed page numbers against chapter headings…');
    const probeAnchors = selectedAnchors.slice(0, 4);
    const minCandidateOffset = Math.max(0, tocLastPdfPage - probeAnchors[0].entry.printedPage);
    const maxCandidateOffset = Math.min(Math.max(48, tocLastPdfPage + 45), totalPages - 1);
    const offsetScoreMap = new Map<number, { score: number; hits: number }>();

    for (const anchor of probeAnchors) {
      for (let off = minCandidateOffset; off <= maxCandidateOffset; off++) {
        const candidatePdfPage = anchor.entry.printedPage + off;
        if (candidatePdfPage < 1 || candidatePdfPage > totalPages) continue;
        // Skip checking pages well inside front TOC except right at boundary
        if (candidatePdfPage <= tocLastPdfPage && tocLastPdfPage > 3 && off > 0) continue;

        const layout = await getLayoutCached(candidatePdfPage);
        if (!layout) continue;
        const matchScore = scoreHeadingMatchOnLayout(anchor.entry.title, layout);
        if (matchScore >= 4) {
          const prev = offsetScoreMap.get(off) ?? { score: 0, hits: 0 };
          offsetScoreMap.set(off, {
            score: prev.score + matchScore,
            hits: prev.hits + 1,
          });
        }
      }
    }

    // Check consensus offset (allow off == 0 too if front-matter had TOC after p. 1 or missing offset)
    if (offsetScoreMap.size === 0 && minCandidateOffset > 0) {
      for (const anchor of probeAnchors.slice(0, 3)) {
        const layout = await getLayoutCached(anchor.entry.printedPage);
        if (!layout) continue;
        const matchScore = scoreHeadingMatchOnLayout(anchor.entry.title, layout);
        if (matchScore >= 4) {
          const prev = offsetScoreMap.get(0) ?? { score: 0, hits: 0 };
          offsetScoreMap.set(0, { score: prev.score + matchScore, hits: prev.hits + 1 });
        }
      }
    }

    let bestOff = lockedOffset;
    let bestTotalScore = 0;
    let bestHits = 0;
    for (const [off, agg] of offsetScoreMap.entries()) {
      const weighted = agg.score + agg.hits * 3;
      if (weighted > bestTotalScore) {
        bestTotalScore = weighted;
        bestOff = off;
        bestHits = agg.hits;
      }
    }

    if (bestHits >= 2 || (probeAnchors.length <= 2 && bestTotalScore >= 6)) {
      lockedOffset = bestOff;
      bestConfidence = bestHits >= 2 ? 'high' : 'medium';
      const p1 = lockedOffset + 1;
      sourceLabel = `Anchor-verified against ${bestHits} body headings (Printed p. 1 = PDF p. ${p1})`;
    }
  }

  // Step 2: Verify selected anchor entries around `printedPage + lockedOffset` (±2 pages)
  let verifiedAnchorCount = 0;
  const snappedByIdx = new Map<number, number>();
  for (const anchor of selectedAnchors) {
    const basePage =
      typeof anchor.entry.resolvedPdfPage === 'number'
        ? anchor.entry.resolvedPdfPage
        : anchor.entry.printedPage + lockedOffset;
    let bestPage: number | null = null;
    let bestScore = 0;
    for (const delta of [0, -1, 1, -2, 2]) {
      const candidate = Math.round(basePage + delta);
      if (candidate < 1 || candidate > totalPages) continue;
      const layout = await getLayoutCached(candidate);
      if (!layout) continue;
      const sc = scoreHeadingMatchOnLayout(anchor.entry.title, layout);
      const prefScore = delta === 0 ? sc + 0.5 : sc;
      if (sc >= 4 && prefScore > bestScore) {
        bestScore = prefScore;
        bestPage = candidate;
      }
    }
    if (bestPage !== null) {
      verifiedAnchorCount += 1;
      if (bestPage !== Math.round(basePage)) {
        snappedByIdx.set(anchor.idx, bestPage);
      }
    }
  }

  const updatedEntries = entries.map((entry, idx) => {
    const snapped = snappedByIdx.get(idx);
    if (typeof snapped === 'number') {
      return { ...entry, resolvedPdfPage: snapped };
    }
    return entry;
  });

  const printedPage1PdfPage = Math.max(1, lockedOffset + 1);
  if (verifiedAnchorCount >= 2 && bestConfidence !== 'high') {
    bestConfidence = 'high';
    sourceLabel = lockUserOffset
      ? `User offset verified against ${verifiedAnchorCount} body headings (Printed p. 1 = PDF p. ${printedPage1PdfPage})`
      : `Anchor-verified against ${verifiedAnchorCount} body headings (Printed p. 1 = PDF p. ${printedPage1PdfPage})`;
  }

  return {
    entries: updatedEntries,
    offsetDetection: {
      printedPage1PdfPage,
      pageOffset: lockedOffset,
      confidence: bestConfidence,
      sourceLabel,
      verifiedAnchorCount,
    },
    verifiedAnchorCount,
  };
}

/**
 * Anchor-Guided Pass 3:
 * Full-book typography, bold-weight, and running-header-filtered heading discovery for
 * textbooks with NO printed Table of Contents or when forced by the user.
 */
export async function extractAnchorGuidedBodyHeadings(params: {
  pageCount: number;
  loadPageLayout: (pdfPageNumber: number) => Promise<StructuredPageLayout | null>;
  onProgress?: (statusText: string) => void;
}): Promise<{
  outlineNodes: RawOutlineNode[];
  headingCount: number;
}> {
  const { pageCount, loadPageLayout, onProgress } = params;
  const totalPages = Math.max(1, pageCount);

  interface PageHeadCandidate {
    pageNumber: number;
    lines: Array<{
      text: string;
      fontSize: number;
      isBold: boolean;
      yNorm: number;
      x: number;
    }>;
  }

  const pages: PageHeadCandidate[] = [];
  const bodyFontSamples: number[] = [];
  const topRepeatedCounts = new Map<string, number>();

  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p % 40 === 0 || p === totalPages) {
      const pct = Math.min(100, Math.round((p / totalPages) * 100));
      onProgress?.(`Scanning page ${p} of ${totalPages} for chapter headings (${pct}%)…`);
    }

    const layout = await loadPageLayout(p);
    if (!layout || layout.spans.length === 0) continue;

    const ordered = extractColumnOrderedLines(layout);
    const pageH = Math.max(200, layout.pageHeight || 792);

    const normalizedLines: PageHeadCandidate['lines'] = [];
    for (const l of ordered.lines) {
      const clean = sanitizeOutlineTitle(l.text);
      if (!clean) continue;
      const fs = l.fontSize ?? 10;
      const yNorm = typeof l.y === 'number' ? l.y / pageH : 0.5;
      if (clean.length >= 28 && yNorm >= 0.12 && yNorm <= 0.9) {
        bodyFontSamples.push(fs);
      }
      if (yNorm <= 0.55 && clean.length >= 2 && clean.length <= 130) {
        normalizedLines.push({
          text: clean,
          fontSize: fs,
          isBold: Boolean(l.isBold),
          yNorm,
          x: l.x ?? 0,
        });
      }
    }

    // Track very-top repeated running headers (same text stripped of digits appearing >= 3 times)
    for (const topLine of normalizedLines.filter((nl) => nl.yNorm <= 0.11).slice(0, 2)) {
      const headerKey = topLine.text.replace(/\d+/g, '#').toLowerCase().trim();
      if (headerKey.length >= 3) {
        topRepeatedCounts.set(headerKey, (topRepeatedCounts.get(headerKey) ?? 0) + 1);
      }
    }

    if (normalizedLines.length > 0) {
      pages.push({ pageNumber: p, lines: normalizedLines.slice(0, 12) });
    }
  }

  if (pages.length === 0) {
    return { outlineNodes: [], headingCount: 0 };
  }

  bodyFontSamples.sort((a, b) => a - b);
  const medianBodyFont =
    bodyFontSamples.length >= 10
      ? bodyFontSamples[Math.floor(bodyFontSamples.length * 0.5)]
      : 10;

  const isRunningHeader = (text: string, yNorm: number): boolean => {
    if (yNorm > 0.12) return false;
    const key = text.replace(/\d+/g, '#').toLowerCase().trim();
    return (topRepeatedCounts.get(key) ?? 0) >= Math.max(3, Math.floor(totalPages * 0.04));
  };

  interface DetectedBodyHeading {
    title: string;
    pageNumber: number;
    tierScore: number;
    isMajorPart: boolean;
  }

  const detected: DetectedBodyHeading[] = [];

  for (const pg of pages) {
    const eligible = pg.lines.filter(
      (l) =>
        !isRunningHeader(l.text, l.yNorm) &&
        (!isUnlabeledNumericOrRomanTitle(l.text) ||
          /^(?:chapter|ch\.?|section|part|unit|module|appendix|volume)\s+[ivxlcdm\d]+[.:]?$/i.test(
            l.text
          ))
    );
    if (eligible.length === 0) continue;

    // Look at top block lines on the page and check bold/enlarged/chapter patterns
    for (let i = 0; i < Math.min(eligible.length, 6); i++) {
      const cur = eligible[i];
      const ratio = cur.fontSize / Math.max(6, medianBodyFont);
      const isExplicitSection = /^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+\b/i.test(
        cur.text
      );
      const isExplicitChapter = /^(?:chapter|ch\.?)\s+\d+\b/i.test(cur.text);
      const isNumberedHeading = /^\d{1,3}(?:\.\d{1,2})?\s+[A-Z]/.test(cur.text);

      // Pair badge/label like "CHAPTER 4" or "SECTION I" directly with the following large title line
      if ((isExplicitChapter || isExplicitSection) && cur.text.length <= 24 && i + 1 < eligible.length) {
        const next = eligible[i + 1];
        const nextRatio = next.fontSize / Math.max(6, medianBodyFont);
        if ((nextRatio >= 1.15 || next.isBold) && next.text.length >= 3 && !/[.!?]$/.test(next.text)) {
          detected.push({
            title: `${cur.text}: ${next.text}`,
            pageNumber: pg.pageNumber,
            tierScore: isExplicitSection ? next.fontSize + 8 : next.fontSize + 2,
            isMajorPart: isExplicitSection,
          });
          break;
        }
      }

      const qualifies =
        isExplicitSection ||
        isExplicitChapter ||
        (ratio >= 1.24 && cur.text.length >= 4 && cur.text.length <= 120) ||
        (cur.isBold && ratio >= 1.08 && cur.yNorm <= 0.35 && cur.text.length >= 4 && cur.text.length <= 95 && !/[.,;]$/.test(cur.text)) ||
        (isNumberedHeading && (cur.isBold || ratio >= 1.12) && cur.yNorm <= 0.4);

      if (qualifies && !/[.!?]$/.test(cur.text)) {
        // Merge wrapped second display line at similar font size
        let fullTitle = cur.text;
        if (i + 1 < eligible.length) {
          const next = eligible[i + 1];
          if (
            Math.abs(next.fontSize - cur.fontSize) <= 1.2 &&
            next.isBold === cur.isBold &&
            next.yNorm - cur.yNorm <= 0.06 &&
            next.text.length >= 3 &&
            next.text.length <= 75 &&
            !/[.!?]$/.test(next.text) &&
            !/^\d{1,3}\s/.test(next.text)
          ) {
            fullTitle = `${fullTitle} ${next.text}`;
          }
        }

        // Ignore generic boilerplate or bare unlabeled badges ("Chapter 1" without subtitle)
        if (
          !isUnlabeledNumericOrRomanTitle(fullTitle) &&
          !/^(?:figure|table|box|key\s+points?|summary|case\s+study)\s+\d+/i.test(fullTitle)
        ) {
          detected.push({
            title: fullTitle,
            pageNumber: pg.pageNumber,
            tierScore: isExplicitSection ? cur.fontSize + 8 : cur.fontSize + (cur.isBold ? 1.5 : 0),
            isMajorPart: isExplicitSection,
          });
          break;
        }
      }
    }
  }

  if (detected.length === 0) {
    return { outlineNodes: [], headingCount: 0 };
  }

  // Deduplicate immediate consecutive identical titles (e.g., repeated splash/chapter continuation)
  const deduped: DetectedBodyHeading[] = [];
  for (const h of detected) {
    const prev = deduped[deduped.length - 1];
    if (prev && prev.title.toLowerCase() === h.title.toLowerCase() && h.pageNumber - prev.pageNumber <= 3) {
      continue;
    }
    deduped.push(h);
  }

  // Cluster tierScore into Depth 0 vs Depth 1 cleanly
  const hasExplicitParts = deduped.some((d) => d.isMajorPart);
  const scores = deduped.map((d) => d.tierScore).sort((a, b) => b - a);
  const topTierFloor = scores[Math.min(scores.length - 1, Math.floor(scores.length * 0.18))] ?? scores[0];
  const minTier = scores[scores.length - 1] ?? 10;
  const hasTierSpread = scores[0] - minTier >= 3.5;

  const parsedLike: ParsedTocEntry[] = deduped.map((h) => {
    let depth = 0;
    if (hasExplicitParts) {
      depth = h.isMajorPart ? 0 : 1;
    } else if (hasTierSpread && h.tierScore < topTierFloor - 1.2) {
      depth = 1;
    }
    return {
      title: h.title,
      printedPage: h.pageNumber,
      resolvedPdfPage: h.pageNumber,
      depth,
    };
  });

  return {
    outlineNodes: buildOutlineTreeFromParsedToc(parsedLike, totalPages, 0),
    headingCount: deduped.length,
  };
}

