import type { HighlightColor } from '../types/vade';
import { splitTextIntoWordTokens } from './bionicReading';
import { classifyPageMarginChromeLines } from './pdfMarginChrome';

export interface ReflowShadedBox extends ReflowPdfRect {
  kind: 'heading-banner' | 'callout-box';
  fillHex?: string;
}

export interface ReflowExtractionOptions {
  bookTitle?: string;
  topicTitle?: string;
  shadedBoxes?: ReflowShadedBox[];
  bulletDots?: Array<ReflowPdfRect & { fillHex?: string }>;
}

/** Positioned text span extracted from a PDF page (origin bottom-left in PDF points). */
export interface PositionedSpan {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontName?: string;
  fontKey?: string;
  spaceBefore?: boolean;
  colorHex?: string;
  isSans?: boolean;
  isVerticalMargin?: boolean;
}

export interface PositionedPageInput {
  pageNumber: number;
  pageWidth: number;
  pageHeight: number;
  spans: PositionedSpan[];
  viewBoxOffsetX?: number;
  viewBoxOffsetY?: number;
}

export type ReflowBlockKind = 'heading' | 'paragraph' | 'list-item' | 'callout' | 'figure' | 'table';
export type ReflowMediaKind = 'figure' | 'table' | 'equation';
export type ReflowHeadingStyle = 'banner' | 'underline' | 'kicker' | 'plain';

export interface ReflowPdfRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ReflowVectorPrimitive extends ReflowPdfRect {
  /** True for thin horizontal/vertical rules or divider strokes */
  isRule?: boolean;
  /** True when the path is painted with a non-white fill */
  isFilled?: boolean;
  /** Normalized #RRGGBB fill color if filled */
  fillHex?: string;
  /** True when the path is painted with a visible stroke border */
  isStroked?: boolean;
  /** Normalized #RRGGBB stroke color if stroked */
  strokeHex?: string;
  /** True for small filled circle/square bullet markers */
  isBulletDot?: boolean;
}

export interface ReflowInlineSpan {
  text: string;
  bold?: boolean;
  italic?: boolean;
  sup?: boolean;
  sub?: boolean;
  sans?: boolean;
  colorHex?: string;
}

export interface ReflowInlineAnnotation {
  id: string;
  kind: 'highlight' | 'underline' | 'note' | 'ink';
  color: HighlightColor;
  selectedText?: string;
  noteText?: string;
  rects?: ReflowPdfRect[];
}

export interface AnnotatedReflowSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  sup?: boolean;
  sub?: boolean;
  sans?: boolean;
  colorHex?: string;
  annotation?: ReflowInlineAnnotation;
  /** True on the final segment of an annotation that has a clinical note */
  showNoteIcon?: boolean;
}

export interface ReflowFigureInput {
  id: string;
  pageNumber: number;
  /** Semantic type of visual snapshot */
  kind?: ReflowMediaKind;
  /** Top edge in normalized 0..1 page coordinates (0 = top of page, 1 = bottom) */
  yFraction: number;
  width: number;
  height: number;
  dataUrl: string;
  caption?: string;
  /** Exact PDF page coordinates (bottom-left origin) for on-demand high-DPI lightbox re-render */
  pdfRect?: ReflowPdfRect;
  /** When true, text spans inside pdfRect are omitted from flattened prose to prevent duplication */
  suppressText?: boolean;
  /** True when crop contains an embedded photographic/raster image (skip Night inversion) */
  hasRasterPhoto?: boolean;
  /** True when crop captures a multi-line or stacked mathematical/physiological equation */
  isEquation?: boolean;
}

export interface ReflowTableCell {
  text: string;
  runs: ReflowInlineSpan[];
  isHeader?: boolean;
  align?: 'left' | 'right' | 'center';
  colSpan?: number;
  rowSpan?: number;
}

export interface ReflowTableData {
  caption?: string;
  headers: ReflowTableCell[];
  headerRows?: ReflowTableCell[][];
  rows: ReflowTableCell[][];
  hasHeaderRow: boolean;
  columnCount: number;
}

export interface ReflowBlock {
  id: string;
  pageNumber: number;
  kind: ReflowBlockKind;
  headingLevel?: 1 | 2 | 3;
  headingStyle?: ReflowHeadingStyle;
  accentColor?: string;
  isSansHeading?: boolean;
  calloutGroupId?: string;
  calloutColor?: string;
  listMarker?: string;
  listLevel?: 0 | 1 | 2;
  keyValueLabel?: string;
  /** Band/column placement metadata for column-aware figure interleaving */
  columnIndex?: number;
  endsMidSentence?: boolean;
  endsWithHyphen?: boolean;
  startsMidSentence?: boolean;
  text: string;
  runs?: ReflowInlineSpan[];
  tableData?: ReflowTableData;
  yFraction: number;
  figure?: ReflowFigureInput;
}

export interface ClassifiedVisualRegion {
  rect: ReflowPdfRect;
  kind: ReflowMediaKind;
  caption?: string;
  suppressText: boolean;
  hasRasterPhoto?: boolean;
  isEquation?: boolean;
}

interface ReflowLine {
  yPdf: number;
  yFraction: number;
  xLeft: number;
  xRight: number;
  fontSize: number;
  text: string;
  runs: ReflowInlineSpan[];
  isBold: boolean;
  isItalic: boolean;
  isSans: boolean;
  dominantColorHex?: string;
  dominantFontKey?: string;
  column: string;
  columnIndex: number;
  bandIndex: number;
  spans: PositionedSpan[];
}

interface SpanRow {
  yAvg: number;
  yMin: number;
  yMax: number;
  xMin: number;
  xMax: number;
  maxFont: number;
  text: string;
  spans: PositionedSpan[];
  cells: Array<{ x1: number; x2: number; text: string }>;
}

const TABLE_CAPTION_RE = /^\s*(?:table|tab\.?|box)\s+\d+(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
const FIGURE_CAPTION_RE =
  /^\s*(?:figure|fig\.?|algorithm|diagram|flowchart|chart|scheme|ecg|graph)\s+\d*(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
const DOTTED_LEADER_RE = /^[.\u00B7\u2022…_\-–—\s'`,:;]{6,}$/;
const BULLET_OR_LIST_MARKER_RE =
  /^([•●▪▸◦❖■◆\-–—]|\(\d{1,2}\)|\d{1,2}[.)]|\([a-zA-Z]\)|[a-z][.)]|[A-Z]\)|[A-Z]\.(?!\S))\s+(\S.*)$/;

/**
 * Expands Unicode typographic ligatures (ff, fi, fl, ffi, ffl, st), PDF PUA bullet glyphs,
 * Unicode hyphens (\u2010, \u2011), and non-breaking spaces commonly emitted by medical PDFs.
 */
export function normalizePdfTextLigatures(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl')
    .replace(/\uFB05/g, 'st')
    .replace(/\uFB06/g, 'st')
    .replace(/[\uF0B7\u25CF\u2219]/g, '•')
    .replace(/\uF0A7/g, '▪')
    .replace(/[\uF0D8\u2023]/g, '▸')
    .replace(/\u25E6/g, '◦')
    .replace(/[\u2010\u2011]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, '');
}

function getEffectiveSpanWidth(sp: PositionedSpan, textLen?: number): number {
  if (typeof sp.width === 'number' && Number.isFinite(sp.width) && sp.width > 0) {
    return sp.width;
  }
  const len = textLen ?? normalizePdfTextLigatures(sp.str).trim().length;
  return Math.max(sp.fontSize * 0.35, len * sp.fontSize * 0.45);
}

function isFontBold(fontName?: string): boolean {
  return Boolean(
    fontName &&
      /(?:bold|black|heavy|demi|semibold|extrabold|ultrabold|-bd\b|-medi\b|medium|\.b(?:i)?\b|cmbx)/i.test(
        fontName
      )
  );
}

function isFontItalic(fontName?: string): boolean {
  return Boolean(
    fontName &&
      /(?:italic|oblique|slant|-it\b|-obl\b|ital|\.i\b|\.bi\b|cmti)/i.test(fontName)
  );
}

function isFontSans(sp: PositionedSpan): boolean {
  if (typeof sp.isSans === 'boolean') return sp.isSans;
  if (!sp.fontName) return false;
  if (/sans-serif|helvetica|arial|myriad|calibri|frutiger|univers|futura|inter|roboto|segoe|tahoma|verdana|gothic|gill|optima|trebuchet|avenir|proxima|lato|open\s*sans|source\s*sans/i.test(sp.fontName)) {
    return true;
  }
  return false;
}

function isNeutralBodyColor(hex?: string): boolean {
  if (!hex) return true;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return true;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max - min;
  // Near-black, charcoal, or pure white (which usually sits on dark/colored banner backgrounds)
  if (sat < 22 && (max < 95 || min > 235)) return true;
  return false;
}

function resolveSpanFontKey(sp: PositionedSpan): string | undefined {
  if (sp.fontKey && sp.fontKey.trim()) return sp.fontKey.trim();
  if (!sp.fontName) return undefined;
  const firstToken = sp.fontName.trim().split(/\s+/)[0];
  return firstToken || undefined;
}

function normalizeInlineRuns(runs: ReflowInlineSpan[]): ReflowInlineSpan[] {
  const merged: ReflowInlineSpan[] = [];
  for (const run of runs) {
    if (!run.text) continue;
    const prev = merged[merged.length - 1];
    if (
      prev &&
      Boolean(prev.bold) === Boolean(run.bold) &&
      Boolean(prev.italic) === Boolean(run.italic) &&
      Boolean(prev.sup) === Boolean(run.sup) &&
      Boolean(prev.sub) === Boolean(run.sub) &&
      Boolean(prev.sans) === Boolean(run.sans) &&
      (prev.colorHex ?? '') === (run.colorHex ?? '')
    ) {
      prev.text += run.text;
    } else {
      merged.push({ ...run });
    }
  }
  return merged;
}

function clampRect(r: ReflowPdfRect, pageWidth: number, pageHeight: number): ReflowPdfRect {
  const x1 = Math.max(0, Math.min(pageWidth, Math.min(r.x1, r.x2)));
  const x2 = Math.max(0, Math.min(pageWidth, Math.max(r.x1, r.x2)));
  const y1 = Math.max(0, Math.min(pageHeight, Math.min(r.y1, r.y2)));
  const y2 = Math.max(0, Math.min(pageHeight, Math.max(r.y1, r.y2)));
  return { x1, y1, x2, y2 };
}

function rectsOverlapOrNear(a: ReflowPdfRect, b: ReflowPdfRect, pad: number): boolean {
  return (
    a.x1 <= b.x2 + pad &&
    a.x2 >= b.x1 - pad &&
    a.y1 <= b.y2 + pad &&
    a.y2 >= b.y1 - pad
  );
}

function unionRects(a: ReflowPdfRect, b: ReflowPdfRect): ReflowPdfRect {
  return {
    x1: Math.min(a.x1, b.x1),
    y1: Math.min(a.y1, b.y1),
    x2: Math.max(a.x2, b.x2),
    y2: Math.max(a.y2, b.y2),
  };
}

function spanCenterInRect(sp: PositionedSpan, rect: ReflowPdfRect, margin = 2): boolean {
  const w = Math.max(sp.width, sp.str.trim().length * sp.fontSize * 0.42);
  const cx = sp.x + w * 0.5;
  const cy = sp.y + sp.fontSize * 0.35;
  return (
    cx >= rect.x1 - margin &&
    cx <= rect.x2 + margin &&
    cy >= rect.y1 - margin &&
    cy <= rect.y2 + margin
  );
}

function rectCenterInRect(inner: ReflowPdfRect, outer: ReflowPdfRect, margin = 2): boolean {
  const cx = (inner.x1 + inner.x2) * 0.5;
  const cy = (inner.y1 + inner.y2) * 0.5;
  return (
    cx >= outer.x1 - margin &&
    cx <= outer.x2 + margin &&
    cy >= outer.y1 - margin &&
    cy <= outer.y2 + margin
  );
}

function filterOuterEdgeVerticalChrome(
  spans: PositionedSpan[],
  pageWidth: number
): PositionedSpan[] {
  if (pageWidth <= 0 || spans.length === 0) return spans;
  return spans.filter((sp) => {
    const clean = normalizePdfTextLigatures(sp.str).trim();
    if (!clean) return false;
    const cx = sp.x + getEffectiveSpanWidth(sp, clean.length) * 0.5;
    const inSideMargin = cx <= pageWidth * 0.055 || cx >= pageWidth * 0.945;
    if (sp.isVerticalMargin && (cx <= pageWidth * 0.085 || cx >= pageWidth * 0.915)) {
      return false;
    }
    if (inSideMargin && clean.length <= 20 && (/^\d{1,4}$/.test(clean) || /^[A-Z\s]{3,20}$/.test(clean))) {
      return false;
    }
    return true;
  });
}

function groupSpansIntoRows(spans: PositionedSpan[]): SpanRow[] {
  const valid = spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0);
  if (valid.length === 0) return [];
  const sorted = [...valid].sort((a, b) => b.y - a.y || a.x - b.x);
  const rawGroups: PositionedSpan[][] = [];

  for (const sp of sorted) {
    const last = rawGroups[rawGroups.length - 1];
    const tol = Math.max(3.2, sp.fontSize * 0.45);
    if (last && Math.abs(last[0].y - sp.y) <= tol) {
      last.push(sp);
    } else {
      rawGroups.push([sp]);
    }
  }

  const rows: SpanRow[] = [];
  for (const group of rawGroups) {
    group.sort((a, b) => a.x - b.x);
    const cells: Array<{ x1: number; x2: number; text: string }> = [];
    let fullText = '';
    let maxFont = 0;
    let prevRight: number | null = null;

    for (const sp of group) {
      const clean = normalizePdfTextLigatures(sp.str).replace(/\s+/g, ' ').trim();
      if (!clean) continue;
      const estW = getEffectiveSpanWidth(sp, clean.length);
      const spRight = sp.x + estW;
      maxFont = Math.max(maxFont, sp.fontSize);

      const gap = prevRight !== null ? sp.x - prevRight : 0;
      const isCellBreak = prevRight !== null && gap >= Math.max(15, sp.fontSize * 1.65);

      if (cells.length === 0 || isCellBreak) {
        cells.push({ x1: sp.x, x2: spRight, text: clean });
      } else {
        const cur = cells[cells.length - 1];
        const needSpace = Boolean(sp.spaceBefore) || gap > Math.max(1.0, sp.fontSize * 0.12);
        cur.text = needSpace ? `${cur.text} ${clean}` : `${cur.text}${clean}`;
        cur.x2 = Math.max(cur.x2, spRight);
      }

      if (fullText) {
        const needSpace = Boolean(sp.spaceBefore) || gap > Math.max(1.0, sp.fontSize * 0.12);
        fullText += needSpace ? ` ${clean}` : clean;
      } else {
        fullText = clean;
      }
      prevRight = spRight;
    }

    if (cells.length === 0) continue;
    const yAvg = group.reduce((sum, g) => sum + g.y, 0) / group.length;
    const yMin = Math.min(...group.map((g) => g.y - g.fontSize * 0.25));
    const yMax = Math.max(...group.map((g) => g.y + g.fontSize * 0.95));
    rows.push({
      yAvg,
      yMin,
      yMax,
      xMin: cells[0].x1,
      xMax: cells[cells.length - 1].x2,
      maxFont: maxFont || 10,
      text: fullText.replace(/\s+/g, ' ').trim(),
      spans: group,
      cells,
    });
  }
  return rows;
}

export interface MultiColumnLayoutAnalysis {
  columnCount: number;
  gutters: number[];
  isTwoColumn: boolean;
  gutterX: number;
}

/**
 * Multi-column textbook layout detector (supports 1, 2, 3, or 4 columns).
 * Inspects horizontal gaps across body rows to locate persistent vertical gutters anywhere
 * across 15%–85% of page width, immune to single-column ligature/kerning span splits.
 */
export function detectMultiColumnLayout(
  spans: PositionedSpan[],
  pageWidth: number,
  pageHeight: number
): MultiColumnLayoutAnalysis {
  const defaultMid = pageWidth * 0.5;
  if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 10) {
    return { columnCount: 1, gutters: [], isTwoColumn: false, gutterX: defaultMid };
  }

  const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth);
  const rows = groupSpansIntoRows(cleanSpans).filter((r) => {
    const yFrac = 1 - r.yAvg / pageHeight;
    return yFrac >= 0.055 && yFrac <= 0.945;
  });
  if (rows.length < 5) {
    return { columnCount: 1, gutters: [], isTwoColumn: false, gutterX: defaultMid };
  }

  const minGutterWidth = Math.max(10.5, pageWidth * 0.016);
  const minGutterX = pageWidth * 0.16;
  const maxGutterX = pageWidth * 0.84;

  // Collect every significant horizontal gap on rows that span meaningful width
  const gapSamples: Array<{ mid: number; rowIdx: number }> = [];
  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const row = rows[rIdx];
    if (row.xMax - row.xMin < pageWidth * 0.35) continue;
    const words = row.text.split(/\s+/).filter(Boolean);
    if (words.length < 3) continue;

    const sorted = [...row.spans].sort((a, b) => a.x - b.x);
    let runningRight = -Infinity;
    let leftChars = 0;
    const totalChars = sorted.reduce(
      (sum, s) => sum + normalizePdfTextLigatures(s.str).trim().length,
      0
    );

    for (let i = 0; i < sorted.length; i++) {
      const sp = sorted[i];
      const spLen = normalizePdfTextLigatures(sp.str).trim().length;
      const spRight = sp.x + getEffectiveSpanWidth(sp, spLen);

      if (i > 0 && runningRight > -Infinity) {
        const gap = sp.x - runningRight;
        const gapMid = (runningRight + sp.x) * 0.5;
        const rightChars = totalChars - leftChars;
        if (
          gap >= minGutterWidth &&
          gapMid >= minGutterX &&
          gapMid <= maxGutterX &&
          leftChars >= 4 &&
          rightChars >= 4
        ) {
          gapSamples.push({ mid: gapMid, rowIdx: rIdx });
        }
      }

      leftChars += spLen;
      runningRight = Math.max(runningRight, spRight);
    }
  }

  if (gapSamples.length < 4) {
    return { columnCount: 1, gutters: [], isTwoColumn: false, gutterX: defaultMid };
  }

  // Cluster gap midpoints into gutter buckets (tolerance ~22pt or 3.4% of pageWidth)
  const clusterTol = Math.max(18, pageWidth * 0.032);
  const sortedGaps = [...gapSamples].sort((a, b) => a.mid - b.mid);
  const clusters: Array<{ mids: number[]; rowIndices: Set<number>; center: number }> = [];

  for (const g of sortedGaps) {
    const last = clusters[clusters.length - 1];
    if (last && Math.abs(g.mid - last.center) <= clusterTol) {
      last.mids.push(g.mid);
      last.rowIndices.add(g.rowIdx);
      const sortedMids = [...last.mids].sort((a, b) => a - b);
      last.center = sortedMids[Math.floor(sortedMids.length * 0.5)];
    } else {
      clusters.push({ mids: [g.mid], rowIndices: new Set([g.rowIdx]), center: g.mid });
    }
  }

  // Merge clusters that drifted close together & evaluate each candidate gutter
  const minColumnSpacing = pageWidth * 0.16;
  const strongGutters: Array<{ x: number; support: number; crossing: number }> = [];

  const sortedBySupport = [...clusters].sort((a, b) => b.rowIndices.size - a.rowIndices.size);
  for (const cl of sortedBySupport) {
    if (cl.rowIndices.size < 4) continue;
    if (strongGutters.some((g) => Math.abs(g.x - cl.center) < minColumnSpacing)) continue;

    const gx = cl.center;
    let gutterHits = 0;
    let crossings = 0;

    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx];
      // Does row span across gx?
      if (row.xMin >= gx - 8 || row.xMax <= gx + 8) continue;

      const sorted = [...row.spans].sort((a, b) => a.x - b.x);
      let hasGapAtGx = false;
      let runRight = -Infinity;
      for (let i = 0; i < sorted.length; i++) {
        const sp = sorted[i];
        const spRight = sp.x + getEffectiveSpanWidth(sp);
        if (i > 0) {
          const gap = sp.x - runRight;
          if (gap >= minGutterWidth * 0.85 && runRight <= gx + 14 && sp.x >= gx - 14) {
            hasGapAtGx = true;
            break;
          }
        }
        runRight = Math.max(runRight, spRight);
      }
      if (hasGapAtGx) {
        gutterHits++;
      } else {
        crossings++;
      }
    }

    const totalCrossable = gutterHits + crossings;
    if (
      totalCrossable > 0 &&
      gutterHits >= 4 &&
      gutterHits / totalCrossable >= 0.48 &&
      crossings / totalCrossable < 0.34
    ) {
      strongGutters.push({ x: gx, support: gutterHits, crossing: crossings });
    }
  }

  if (strongGutters.length === 0) {
    return { columnCount: 1, gutters: [], isTwoColumn: false, gutterX: defaultMid };
  }

  // Sort left-to-right; cap at 3 gutters (4 columns)
  const gutters = strongGutters
    .slice(0, 3)
    .map((g) => g.x)
    .sort((a, b) => a - b);

  // Confirm overall wide-row gutter share isn't just a tiny embedded table inside 1-col prose
  const wideBodyRows = rows.filter((r) => r.xMax - r.xMin >= pageWidth * 0.45);
  if (wideBodyRows.length >= 6) {
    const anyGutterHits = wideBodyRows.filter((row) => {
      const sorted = [...row.spans].sort((a, b) => a.x - b.x);
      let runRight = -Infinity;
      for (let i = 0; i < sorted.length; i++) {
        const sp = sorted[i];
        const spRight = sp.x + getEffectiveSpanWidth(sp);
        if (i > 0) {
          const gap = sp.x - runRight;
          if (
            gap >= minGutterWidth * 0.85 &&
            gutters.some((gx) => runRight <= gx + 14 && sp.x >= gx - 14)
          ) {
            return true;
          }
        }
        runRight = Math.max(runRight, spRight);
      }
      return false;
    }).length;

    if (anyGutterHits / wideBodyRows.length < 0.42) {
      return { columnCount: 1, gutters: [], isTwoColumn: false, gutterX: defaultMid };
    }
  }

  return {
    columnCount: gutters.length + 1,
    gutters,
    isTwoColumn: gutters.length === 1,
    gutterX: gutters[0] ?? defaultMid,
  };
}

function rowLooksLikeMultiColumnProse(
  row: SpanRow,
  pageWidth: number,
  gutters: number[]
): boolean {
  if (row.cells.length < 2) return false;

  // Classic 2-column long sentence check
  if (row.cells.length === 2) {
    const [c0, c1] = row.cells;
    const c0Words = c0.text.split(/\s+/).filter(Boolean).length;
    const c1Words = c1.text.split(/\s+/).filter(Boolean).length;
    const mid = pageWidth * 0.5;
    const symmetricHalves =
      c0.x1 < mid * 0.48 && c0.x2 > mid * 0.78 && c1.x1 > mid * 0.92 && c1.x2 > pageWidth * 0.76;
    if (symmetricHalves && c0Words >= 5 && c1Words >= 5 && c0.text.length >= 28 && c1.text.length >= 28) {
      return true;
    }
  }

  // Multi-column (2, 3, or 4 col) textbook prose check:
  // Bullets inside cells, long wrapped sentence cells, or >= 5 words per cell across columns
  const bulletCells = row.cells.filter((c) => BULLET_OR_LIST_MARKER_RE.test(c.text)).length;
  if (bulletCells >= 1 && row.cells.some((c) => c.text.length >= 26)) {
    return true;
  }

  const wordCounts = row.cells.map((c) => c.text.split(/\s+/).filter(Boolean).length);
  const longProseCells = row.cells.filter(
    (c, idx) => wordCounts[idx] >= 5 && c.text.length >= 26
  ).length;

  if (longProseCells >= 2) {
    // If the gaps between cells land near detected column gutters, it's textbook columns, not a table
    if (gutters.length >= 1) return true;
    // Even without page-wide gutters, 3+ wide long prose cells with no compact values is prose
    const avgWords = wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length;
    if (avgWords >= 5.5) return true;
  }

  return false;
}

/**
 * Detects borderless or minimal-rule multi-column clinical tables purely from positioned text spans.
 * Carefully distinguishes structured tables (e.g. dosing regimens, lab reference grids) from
 * 2-column and 3-column textbook prose (e.g. Essence of Anesthesia Practice).
 */
export function detectTabularRegionsFromSpans(
  page: PositionedPageInput
): Array<{ rect: ReflowPdfRect; caption?: string }> {
  const { pageWidth, pageHeight, spans } = page;
  if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 4) return [];

  const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth);
  const layout = detectMultiColumnLayout(cleanSpans, pageWidth, pageHeight);

  const rows = groupSpansIntoRows(cleanSpans).filter((r) => {
    const yFrac = 1 - r.yAvg / pageHeight;
    return yFrac >= 0.055 && yFrac <= 0.945;
  });
  if (rows.length < 2) return [];

  const results: Array<{ rect: ReflowPdfRect; caption?: string }> = [];
  let i = 0;

  while (i < rows.length) {
    let captionRow: SpanRow | null = null;
    let startIdx = i;

    if (TABLE_CAPTION_RE.test(rows[i].text) && i + 1 < rows.length) {
      captionRow = rows[i];
      startIdx = i + 1;
    }

    const firstRow = rows[startIdx];
    if (
      !firstRow ||
      firstRow.cells.length < 2 ||
      (!captionRow && rowLooksLikeMultiColumnProse(firstRow, pageWidth, layout.gutters))
    ) {
      i++;
      continue;
    }

    // Collect contiguous tabular rows with consistent vertical spacing & aligned columns
    const run: SpanRow[] = [firstRow];
    let j = startIdx + 1;
    while (j < rows.length) {
      const prev = run[run.length - 1];
      const cur = rows[j];
      const vGap = prev.yAvg - cur.yAvg;
      if (vGap < 0 || vGap > Math.max(36, prev.maxFont * 3.4)) break;
      if (
        cur.cells.length < 2 ||
        (!captionRow && rowLooksLikeMultiColumnProse(cur, pageWidth, layout.gutters))
      ) {
        break;
      }

      const refCols = prev.cells.map((c) => c.x1);
      const alignedCount = cur.cells.filter((c) =>
        refCols.some((rx) => Math.abs(c.x1 - rx) <= 28)
      ).length;
      if (alignedCount < 2 && cur.cells.length < 3) break;

      run.push(cur);
      j++;
    }

    // Check if run has a nearby "Table X" title right above firstRow
    if (!captionRow && startIdx > 0) {
      const prevRow = rows[startIdx - 1];
      const gapToCaption = prevRow.yAvg - firstRow.yAvg;
      if (gapToCaption >= 0 && gapToCaption <= 34 && TABLE_CAPTION_RE.test(prevRow.text)) {
        captionRow = prevRow;
      }
    }

    // Guard against multi-column prose without a Table caption:
    // A real un-captioned borderless table has compact cells (low words-per-cell, high digit/unit ratio, no bullet lists).
    const allRunCells = run.flatMap((r) => r.cells);
    const totalCellWords = allRunCells.reduce(
      (sum, c) => sum + c.text.split(/\s+/).filter(Boolean).length,
      0
    );
    const avgWordsPerCell = allRunCells.length > 0 ? totalCellWords / allRunCells.length : 0;
    const bulletRowCount = run.filter((r) =>
      r.cells.some((c) => BULLET_OR_LIST_MARKER_RE.test(c.text))
    ).length;

    const hasThreePlusCols = run.filter((r) => r.cells.length >= 3).length >= 2;
    const compactValueRows = run.filter((r) =>
      r.cells.some(
        (c) =>
          c.text.length <= 28 &&
          /\d|mg|mcg|mL|mmHg|cmH2O|%|>=|<=|\bIV\b|\bPO\b/i.test(c.text)
      )
    ).length;

    const looksLikeProseBlock =
      !captionRow &&
      (bulletRowCount >= 1 ||
        avgWordsPerCell > 4.4 ||
        (layout.gutters.length >= 1 && compactValueRows < Math.ceil(run.length * 0.55)));

    const qualifies =
      !looksLikeProseBlock &&
      ((captionRow !== null && run.length >= 2) ||
        (run.length >= 3 && (hasThreePlusCols || compactValueRows >= 2)));

    if (qualifies) {
      const includedRows = captionRow ? [captionRow, ...run] : run;
      const rawRect: ReflowPdfRect = {
        x1: Math.min(...includedRows.map((r) => r.xMin)) - 8,
        x2: Math.max(...includedRows.map((r) => r.xMax)) + 8,
        y1: Math.min(...includedRows.map((r) => r.yMin)) - 6,
        y2: Math.max(...includedRows.map((r) => r.yMax)) + 6,
      };
      const clamped = clampRect(rawRect, pageWidth, pageHeight);
      if (clamped.x2 - clamped.x1 >= 120 && clamped.y2 - clamped.y1 >= 34) {
        results.push({
          rect: clamped,
          caption: captionRow?.text,
        });
      }
      i = j;
    } else {
      i++;
    }
  }

  return results;
}

function findCaptionNearRect(
  rows: SpanRow[],
  rect: ReflowPdfRect,
  preferredKind: ReflowMediaKind
): string | undefined {
  const insideRows = rows.filter(
    (r) =>
      r.xMax >= rect.x1 - 8 &&
      r.xMin <= rect.x2 + 8 &&
      r.yAvg >= rect.y1 - 4 &&
      r.yAvg <= rect.y2 + 6
  );
  const adjacentRows = rows.filter(
    (r) =>
      r.xMax >= rect.x1 - 12 &&
      r.xMin <= rect.x2 + 12 &&
      ((r.yAvg > rect.y2 && r.yAvg <= rect.y2 + 30) ||
        (r.yAvg < rect.y1 && r.yAvg >= rect.y1 - 30))
  );

  const candidates = [...insideRows, ...adjacentRows];
  const primaryRe = preferredKind === 'table' ? TABLE_CAPTION_RE : FIGURE_CAPTION_RE;
  const secondaryRe = preferredKind === 'table' ? FIGURE_CAPTION_RE : TABLE_CAPTION_RE;

  const primaryMatch = candidates.find((r) => primaryRe.test(r.text));
  if (primaryMatch) return primaryMatch.text;
  const secondaryMatch = candidates.find((r) => secondaryRe.test(r.text));
  if (secondaryMatch) return secondaryMatch.text;
  return undefined;
}

function buildStyledInlineRunsForChunk(
  chunkSpans: PositionedSpan[],
  lineBaseFont: number,
  lineBaseY: number
): { text: string; runs: ReflowInlineSpan[]; isBold: boolean; isSans: boolean; hasNumericUnit: boolean } {
  const sorted = [...chunkSpans].sort((a, b) => a.x - b.x);
  const runs: ReflowInlineSpan[] = [];
  let fullText = '';
  let prevRight: number | null = null;
  let boldChars = 0;
  let sansChars = 0;
  let totalChars = 0;

  for (const sp of sorted) {
    const normalized = normalizePdfTextLigatures(sp.str);
    const clean = normalized.replace(/\s+/g, ' ');
    if (!clean.trim()) continue;

    const needSpace = shouldInsertSpaceBetweenSpans(
      fullText,
      clean,
      sp,
      prevRight,
      lineBaseFont,
      lineBaseY
    );
    const piece = needSpace ? ` ${clean.trimStart()}` : clean;
    const bold = isFontBold(sp.fontName);
    const italic = isFontItalic(sp.fontName);
    const sans = isFontSans(sp);
    const colorHex = !isNeutralBodyColor(sp.colorHex) ? sp.colorHex : undefined;

    const trimmedClean = clean.trim();
    const isTinyScript = sp.fontSize <= lineBaseFont * 0.84 && trimmedClean.length <= 8;
    const sup = isTinyScript && sp.y - lineBaseY >= 1.35;
    const sub = isTinyScript && !sup && lineBaseY - sp.y >= 1.1;

    runs.push({
      text: piece,
      bold: bold || undefined,
      italic: italic || undefined,
      sup: sup || undefined,
      sub: sub || undefined,
      sans: sans || undefined,
      colorHex,
    });
    fullText += piece;
    totalChars += trimmedClean.length;
    if (bold) boldChars += trimmedClean.length;
    if (sans) sansChars += trimmedClean.length;
    prevRight = sp.x + getEffectiveSpanWidth(sp, trimmedClean.length);
  }

  const trimmed = fullText.replace(/\s+/g, ' ').trim();
  const normalizedRuns = normalizeInlineRuns(
    runs.map((r, idx) => (idx === 0 ? { ...r, text: r.text.trimStart() } : r))
  );
  if (normalizedRuns.length > 0) {
    normalizedRuns[normalizedRuns.length - 1].text =
      normalizedRuns[normalizedRuns.length - 1].text.trimEnd();
  }
  const hasNumericUnit =
    /\d/.test(trimmed) &&
    /(?:\d|mg|mcg|mL|L|mmHg|cmH2O|%|ms|min|hr|h\b|kg|IV|PO|IM|SC)/i.test(trimmed);

  return {
    text: trimmed,
    runs: normalizedRuns.filter((r) => r.text.length > 0),
    isBold: totalChars > 0 && boldChars / totalChars >= 0.6,
    isSans: totalChars > 0 && sansChars / totalChars >= 0.6,
    hasNumericUnit,
  };
}

/**
 * Extracts a clean structured ReflowTableData grid from positioned spans inside a table bounding rect.
 * Returns null for photographic/unstructured/overly complex tables so they safely fall back to image crops.
 */
export function extractStructuredTableDataFromSpans(
  spans: PositionedSpan[],
  rect: ReflowPdfRect,
  caption?: string
): ReflowTableData | null {
  const insideSpans = spans.filter(
    (sp) => normalizePdfTextLigatures(sp.str).trim().length > 0 && spanCenterInRect(sp, rect, 4)
  );
  if (insideSpans.length < 4) return null;

  const sorted = [...insideSpans].sort((a, b) => b.y - a.y || a.x - b.x);
  const rawRowGroups: PositionedSpan[][] = [];
  for (const sp of sorted) {
    const last = rawRowGroups[rawRowGroups.length - 1];
    const tol = Math.max(3.2, sp.fontSize * 0.45);
    if (last && Math.abs(last[0].y - sp.y) <= tol) {
      last.push(sp);
    } else {
      rawRowGroups.push([sp]);
    }
  }

  const normalizedCaption = caption ? normalizePdfTextLigatures(caption).replace(/\s+/g, ' ').trim().toLowerCase() : '';
  let resolvedCaption = caption;

  const filteredRowGroups: PositionedSpan[][] = [];
  for (const group of rawRowGroups) {
    group.sort((a, b) => a.x - b.x);
    const rowText = group
      .map((s) => normalizePdfTextLigatures(s.str).trim())
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!rowText || DOTTED_LEADER_RE.test(rowText)) continue;
    if (normalizedCaption && rowText.toLowerCase() === normalizedCaption) {
      continue;
    }
    if (filteredRowGroups.length === 0 && TABLE_CAPTION_RE.test(rowText)) {
      resolvedCaption = resolvedCaption || rowText;
      continue;
    }
    filteredRowGroups.push(group);
  }

  if (filteredRowGroups.length < 2) return null;

  interface RawTableChunk {
    x1: number;
    x2: number;
    spans: PositionedSpan[];
    text: string;
    runs: ReflowInlineSpan[];
    isBold: boolean;
    isSans: boolean;
    hasNumericUnit: boolean;
  }

  interface RawTableRow {
    yAvg: number;
    maxFont: number;
    chunks: RawTableChunk[];
  }

  const rawRows: RawTableRow[] = [];
  const allFontSamples = insideSpans.map((s) => s.fontSize).sort((a, b) => a - b);
  const medianFont = allFontSamples[Math.floor(allFontSamples.length * 0.5)] || 9.5;

  for (const group of filteredRowGroups) {
    const primary = group.filter((g) => g.fontSize >= medianFont * 0.8);
    const baseSource = primary.length > 0 ? primary : group;
    const lineBaseY = baseSource.reduce((s, g) => s + g.y, 0) / baseSource.length;
    const lineBaseFont = Math.max(...baseSource.map((g) => g.fontSize));
    const maxFont = Math.max(...group.map((g) => g.fontSize));

    const chunkSpansList: PositionedSpan[][] = [];
    let prevRight: number | null = null;
    for (const sp of group) {
      const clean = normalizePdfTextLigatures(sp.str).trim();
      if (!clean) continue;
      const w = getEffectiveSpanWidth(sp, clean.length);
      const gap = prevRight !== null ? sp.x - prevRight : 0;
      const isCellGap = prevRight !== null && gap >= Math.max(10.5, lineBaseFont * 1.15);
      if (chunkSpansList.length === 0 || isCellGap) {
        chunkSpansList.push([sp]);
      } else {
        chunkSpansList[chunkSpansList.length - 1].push(sp);
      }
      prevRight = Math.max(prevRight ?? -Infinity, sp.x + w);
    }

    const chunks: RawTableChunk[] = [];
    for (const cSpans of chunkSpansList) {
      const styled = buildStyledInlineRunsForChunk(cSpans, lineBaseFont, lineBaseY);
      if (!styled.text) continue;
      chunks.push({
        x1: Math.min(...cSpans.map((s) => s.x)),
        x2: Math.max(...cSpans.map((s) => s.x + getEffectiveSpanWidth(s))),
        spans: cSpans,
        ...styled,
      });
    }
    if (chunks.length > 0) {
      rawRows.push({ yAvg: lineBaseY, maxFont, chunks });
    }
  }

  if (rawRows.length < 2) return null;

  // Cluster chunk x1 anchors into column starts
  const anchorTol = Math.max(18, medianFont * 1.8);
  const allStarts = rawRows
    .flatMap((r) => r.chunks.map((c) => c.x1))
    .sort((a, b) => a - b);
  const anchorClusters: number[][] = [];
  for (const x of allStarts) {
    const last = anchorClusters[anchorClusters.length - 1];
    if (last && Math.abs(x - last[0]) <= anchorTol) {
      last.push(x);
    } else {
      anchorClusters.push([x]);
    }
  }

  // Keep column anchors supported across multiple rows when available so centered super-headers do not spawn phantom columns
  const multiRowClusters = anchorClusters.filter((c) => c.length >= 2);
  const filteredAnchorClusters =
    rawRows.length >= 3 && multiRowClusters.length >= 2
      ? anchorClusters.filter((c) => {
          if (c.length >= 2) return true;
          const xAvg = c[0];
          const minMulti = multiRowClusters[0][0];
          const maxMulti = multiRowClusters[multiRowClusters.length - 1][0];
          // Keep singleton edge column (beyond outermost multi-row columns), drop singleton centered between columns
          return xAvg < minMulti - anchorTol || xAvg > maxMulti + anchorTol;
        })
      : anchorClusters;

  const colAnchors = filteredAnchorClusters.map((c) => c.reduce((s, v) => s + v, 0) / c.length);
  if (colAnchors.length < 2 || colAnchors.length > 7) return null;
  const colCount = colAnchors.length;

  // Estimate column bounding ranges from single-column chunks so merged/spanned cells can align cleanly
  const colRightBounds: number[] = colAnchors.map((a, idx) =>
    idx + 1 < colAnchors.length ? colAnchors[idx + 1] - 6 : a + 120
  );
  for (const r of rawRows) {
    if (r.chunks.length >= colCount) {
      r.chunks.forEach((chunk, idx) => {
        if (idx < colCount) {
          colRightBounds[idx] = Math.max(colRightBounds[idx], chunk.x2);
        }
      });
    }
  }
  const colCenters = colAnchors.map((left, idx) => {
    const right = idx + 1 < colCount ? colAnchors[idx + 1] - 6 : Math.max(left + 40, colRightBounds[idx]);
    return (left + right) * 0.5;
  });

  const findStartCol = (chunk: RawTableChunk): number => {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let c = 0; c < colCount; c++) {
      const d = Math.abs(chunk.x1 - colAnchors[c]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = c;
      }
    }
    return bestIdx;
  };

  interface PlacedGridCell {
    chunk: RawTableChunk;
    startCol: number;
    colSpan: number;
  }

  interface GridRow {
    slots: Array<PlacedGridCell | null>;
    coveredByColSpan: boolean[];
    yAvg: number;
    maxFont: number;
    isBoldDominant: boolean;
  }

  const mappedRows: GridRow[] = [];
  for (const r of rawRows) {
    const slots: Array<PlacedGridCell | null> = new Array(colCount).fill(null);
    const coveredByColSpan = new Array(colCount).fill(false);

    // Place chunks left-to-right, computing horizontal colSpan when a header/group banner spans multiple columns
    const sortedChunks = [...r.chunks].sort((a, b) => a.x1 - b.x1);
    for (let cIdx = 0; cIdx < sortedChunks.length; cIdx++) {
      const chunk = sortedChunks[cIdx];
      const nextChunk = sortedChunks[cIdx + 1];
      let startCol = findStartCol(chunk);

      // Centered super-header cell (e.g. "Hemodynamics" centered above col 1 and col 2)
      const chunkMid = (chunk.x1 + chunk.x2) * 0.5;
      if (chunk.x1 > colAnchors[startCol] + anchorTol && startCol + 1 < colCount) {
        for (let k = startCol; k < colCount; k++) {
          if (chunk.x1 <= colCenters[k] + 10) {
            startCol = k;
            break;
          }
        }
      }

      if (slots[startCol] !== null || coveredByColSpan[startCol]) {
        return null;
      }

      const nextOccupiedCol = nextChunk ? findStartCol(nextChunk) : colCount;
      let endCol = startCol;
      for (let k = startCol + 1; k < nextOccupiedCol; k++) {
        const reachesCol = chunk.x2 >= colAnchors[k] + 8;
        const centeredOverSpan =
          chunk.x1 <= colCenters[startCol] + 14 &&
          chunkMid >= colAnchors[k] - 12 &&
          sortedChunks.length < colCount;
        if (reachesCol || centeredOverSpan) {
          endCol = k;
        } else {
          break;
        }
      }

      const colSpan = endCol - startCol + 1;
      slots[startCol] = { chunk, startCol, colSpan };
      for (let k = startCol + 1; k <= endCol; k++) {
        coveredByColSpan[k] = true;
      }
    }

    const placedList = slots.filter((s): s is PlacedGridCell => Boolean(s));
    const singleColCount = placedList.filter((s) => s.colSpan === 1).length;
    const prevRow = mappedRows[mappedRows.length - 1];
    const vGap = prevRow ? prevRow.yAvg - r.yAvg : Infinity;

    // Fold obvious wrapped right-hand cell continuation lines into previous row when not a distinct sub-row
    if (
      prevRow &&
      mappedRows.length >= 2 &&
      placedList.length === 1 &&
      singleColCount === 1 &&
      vGap > 0 &&
      vGap <= r.maxFont * 1.65 &&
      !slots[0]
    ) {
      const targetCol = placedList[0].startCol;
      const existing = prevRow.slots[targetCol];
      const cont = placedList[0].chunk;
      if (existing && existing.colSpan === 1) {
        existing.chunk.text = joinReflowLines([existing.chunk.text, cont.text]);
        existing.chunk.runs = normalizeInlineRuns([
          ...existing.chunk.runs,
          { text: ' ' },
          ...cont.runs,
        ]);
        existing.chunk.isBold = existing.chunk.isBold && cont.isBold;
        existing.chunk.hasNumericUnit = existing.chunk.hasNumericUnit || cont.hasNumericUnit;
        continue;
      }
    }

    const boldPlaced = placedList.filter((p) => p.chunk.isBold || p.chunk.isSans).length;
    mappedRows.push({
      slots,
      coveredByColSpan,
      yAvg: r.yAvg,
      maxFont: r.maxFont,
      isBoldDominant: placedList.length > 0 && boldPlaced >= Math.ceil(placedList.length * 0.7),
    });
  }

  if (mappedRows.length < 2) return null;
  const effectiveDenseRows = mappedRows.filter((r) => {
    const filledCols = r.slots.reduce((sum, s) => sum + (s ? s.colSpan : 0), 0);
    return filledCols >= 2;
  }).length;
  if (effectiveDenseRows < Math.ceil(mappedRows.length * 0.6)) return null;
  if (mappedRows.some((r) => r.slots.some((s) => s && s.chunk.text.length > 220))) return null;

  const toTableCell = (
    chunk: RawTableChunk | null,
    isHeader: boolean,
    opts?: { colSpan?: number; rowSpan?: number; centerIfSpanned?: boolean }
  ): ReflowTableCell => {
    if (!chunk) {
      return { text: '', runs: [], isHeader, align: 'left' };
    }
    const isRightAligned =
      !isHeader &&
      !(opts?.colSpan && opts.colSpan > 1) &&
      chunk.text.length <= 16 &&
      /^[<>≤≥±~]?\s*\d+(?:[.,–\-/]\d+)?(?:\s*(?:%|mg|mcg|g|kg|mL|L|mmHg|cmH2O|ms|min|s|h|hr|IU|U))?$/i.test(
        chunk.text
      );
    const colSpan = opts?.colSpan && opts.colSpan > 1 ? opts.colSpan : undefined;
    const rowSpan = opts?.rowSpan && opts.rowSpan > 1 ? opts.rowSpan : undefined;
    return {
      text: chunk.text,
      runs: chunk.runs,
      isHeader,
      align:
        colSpan && (isHeader || opts?.centerIfSpanned)
          ? 'center'
          : isRightAligned
          ? 'right'
          : 'left',
      ...(colSpan ? { colSpan } : undefined),
      ...(rowSpan ? { rowSpan } : undefined),
    };
  };

  // Detect 1-row or 2-row multi-header band (e.g. grouped column super-headers)
  const firstPlaced = mappedRows[0].slots.filter((s): s is PlacedGridCell => Boolean(s));
  const bodyChunksAfter0 = mappedRows
    .slice(1)
    .flatMap((r) => r.slots.filter((s): s is PlacedGridCell => Boolean(s)).map((s) => s.chunk));
  const firstNumericCount = firstPlaced.filter((s) => s.chunk.hasNumericUnit).length;
  const bodyNumericCount = bodyChunksAfter0.filter((c) => c.hasNumericUnit).length;
  const firstConcise = firstPlaced.every((s) => s.chunk.text.split(/\s+/).length <= 5);
  const firstHasSpans = firstPlaced.some((s) => s.colSpan > 1);

  const hasSingleOrMultiHeader =
    mappedRows.length >= 2 &&
    (firstPlaced.length >= 2 || firstHasSpans) &&
    ((mappedRows[0].isBoldDominant && bodyChunksAfter0.some((c) => !c.isBold)) ||
      (firstNumericCount === 0 && bodyNumericCount > 0 && firstConcise) ||
      (Boolean(resolvedCaption) && firstNumericCount === 0 && firstConcise) ||
      (firstHasSpans && firstNumericCount === 0));

  let headerRowCount = hasSingleOrMultiHeader ? 1 : 0;
  if (hasSingleOrMultiHeader && mappedRows.length >= 3) {
    const row0 = mappedRows[0];
    const row1 = mappedRows[1];
    const row1Placed = row1.slots.filter((s): s is PlacedGridCell => Boolean(s));
    const row1Numeric = row1Placed.filter((s) => s.chunk.hasNumericUnit).length;
    const row1Concise =
      row1Placed.length >= 1 && row1Placed.every((s) => s.chunk.text.split(/\s+/).length <= 4);
    const row0HasSuperGroup = firstPlaced.some((s) => s.colSpan > 1);
    const row1FillsSubColsUnderGroup =
      row0HasSuperGroup &&
      row1Placed.some((s) =>
        firstPlaced.some(
          (g) => g.colSpan > 1 && s.startCol >= g.startCol && s.startCol < g.startCol + g.colSpan
        )
      );
    if (
      row1Numeric === 0 &&
      row1Concise &&
      (row1.isBoldDominant || row1FillsSubColsUnderGroup) &&
      mappedRows.length >= 3
    ) {
      headerRowCount = 2;
    }
  }

  const headerRows: ReflowTableCell[][] = [];
  if (headerRowCount === 1) {
    const r0 = mappedRows[0];
    const rowCells: ReflowTableCell[] = [];
    for (let c = 0; c < colCount; c++) {
      if (r0.coveredByColSpan[c]) continue;
      const cell = r0.slots[c];
      rowCells.push(toTableCell(cell?.chunk ?? null, true, { colSpan: cell?.colSpan }));
    }
    headerRows.push(rowCells);
  } else if (headerRowCount === 2) {
    const r0 = mappedRows[0];
    const r1 = mappedRows[1];
    const row0Out: ReflowTableCell[] = [];
    const row1Out: ReflowTableCell[] = [];
    const skippedRow1Cols = new Set<number>();

    for (let c = 0; c < colCount; c++) {
      if (r0.coveredByColSpan[c]) continue;
      const cell0 = r0.slots[c];
      // Vertical rowSpan=2 when single header cell spans down into empty slot beneath it
      if (cell0 && cell0.colSpan === 1 && !r1.slots[c] && !r1.coveredByColSpan[c]) {
        row0Out.push(toTableCell(cell0.chunk, true, { rowSpan: 2 }));
        skippedRow1Cols.add(c);
      } else {
        row0Out.push(toTableCell(cell0?.chunk ?? null, true, { colSpan: cell0?.colSpan }));
      }
    }
    for (let c = 0; c < colCount; c++) {
      if (skippedRow1Cols.has(c) || r1.coveredByColSpan[c]) continue;
      const cell1 = r1.slots[c];
      row1Out.push(toTableCell(cell1?.chunk ?? null, true, { colSpan: cell1?.colSpan }));
    }
    headerRows.push(row0Out);
    if (row1Out.length > 0) {
      headerRows.push(row1Out);
    }
  }

  // Leaf flattened headers array for backwards compatibility
  const leafHeaders: ReflowTableCell[] =
    headerRowCount > 0
      ? mappedRows[headerRowCount - 1].slots.map((s, c) =>
          toTableCell(s?.chunk ?? mappedRows[0].slots[c]?.chunk ?? null, true)
        )
      : [];

  const dataRowSlice = mappedRows.slice(headerRowCount);
  if (dataRowSlice.length === 0) return null;

  // Build body grid first, then detect vertical rowSpan grouping on column 0 (e.g. drug class / agent name spanning sub-rows)
  const col0PopulatedCount = dataRowSlice.filter((r) => Boolean(r.slots[0])).length;
  const allowCol0RowSpan =
    dataRowSlice.length >= 2 &&
    col0PopulatedCount >= 1 &&
    col0PopulatedCount < dataRowSlice.length &&
    col0PopulatedCount / dataRowSlice.length >= 0.25;

  const col0RowSpans = new Array<number>(dataRowSlice.length).fill(1);
  const col0Skipped = new Array<boolean>(dataRowSlice.length).fill(false);

  if (allowCol0RowSpan) {
    let r = 0;
    while (r < dataRowSlice.length) {
      const anchorSlot = dataRowSlice[r].slots[0];
      if (anchorSlot && anchorSlot.colSpan === 1) {
        let spanEnd = r;
        while (
          spanEnd + 1 < dataRowSlice.length &&
          !dataRowSlice[spanEnd + 1].slots[0] &&
          !dataRowSlice[spanEnd + 1].coveredByColSpan[0] &&
          dataRowSlice[spanEnd + 1].slots.slice(1).some(Boolean)
        ) {
          spanEnd++;
        }
        if (spanEnd > r) {
          col0RowSpans[r] = spanEnd - r + 1;
          for (let k = r + 1; k <= spanEnd; k++) {
            col0Skipped[k] = true;
          }
        }
        r = spanEnd + 1;
      } else {
        r++;
      }
    }
  }

  const rows: ReflowTableCell[][] = dataRowSlice.map((r, rIdx) => {
    const outCells: ReflowTableCell[] = [];
    for (let c = 0; c < colCount; c++) {
      if (r.coveredByColSpan[c]) continue;
      if (c === 0 && col0Skipped[rIdx]) continue;
      const cell = r.slots[c];
      const rowSpan = c === 0 ? col0RowSpans[rIdx] : 1;
      outCells.push(
        toTableCell(cell?.chunk ?? null, false, {
          colSpan: cell?.colSpan,
          rowSpan,
          centerIfSpanned: Boolean(cell && cell.colSpan >= colCount),
        })
      );
    }
    return outCells;
  });

  return {
    caption: resolvedCaption,
    headers: leafHeaders,
    ...(headerRows.length > 0 ? { headerRows } : undefined),
    rows,
    hasHeaderRow: headerRowCount > 0,
    columnCount: colCount,
  };
}

/**
 * Identifies shaded textbook heading banners (e.g. orange/blue/teal section header bars)
 * and multi-paragraph shaded clinical callout boxes from filled vector rectangles.
 */
export function extractShadedBoxesFromVectors(input: {
  page: PositionedPageInput;
  vectorPrimitives: ReflowVectorPrimitive[];
}): ReflowShadedBox[] {
  const { page, vectorPrimitives } = input;
  const { pageWidth, pageHeight, spans } = page;
  if (pageWidth <= 0 || pageHeight <= 0 || vectorPrimitives.length === 0) return [];

  const pageArea = Math.max(1, pageWidth * pageHeight);
  const rows = groupSpansIntoRows(filterOuterEdgeVerticalChrome(spans, pageWidth));
  const candidates: ReflowShadedBox[] = [];

  for (const prim of vectorPrimitives) {
    if (prim.isRule || prim.isBulletDot || (!prim.isFilled && !prim.isStroked)) continue;
    const rect = clampRect(prim, pageWidth, pageHeight);
    const w = rect.x2 - rect.x1;
    const h = rect.y2 - rect.y1;
    if (w < 44 || h < 10) continue;
    // Skip side thumb-index bars (like "DISEASES" right-edge vertical strip)
    if (w < pageWidth * 0.08 && h > pageHeight * 0.25 && (rect.x1 > pageWidth * 0.88 || rect.x2 < pageWidth * 0.12)) {
      continue;
    }
    if ((w * h) / pageArea >= 0.72) continue;

    const insideRows = rows.filter(
      (r) =>
        r.xMax >= rect.x1 - 4 &&
        r.xMin <= rect.x2 + 4 &&
        r.yAvg >= rect.y1 - 3 &&
        r.yAvg <= rect.y2 + 3
    );
    if (insideRows.length === 0) continue;

    const avgCells = insideRows.reduce((s, r) => s + r.cells.length, 0) / insideRows.length;
    const rowWidth = Math.max(1, insideRows[0].xMax - insideRows[0].xMin);
    const boxCoversFullBannerRow = w >= rowWidth * 0.6;
    const accentHex = prim.fillHex || prim.strokeHex;

    if (
      insideRows.length === 1 &&
      h <= 34 &&
      insideRows[0].text.length <= 85 &&
      avgCells <= 1.5 &&
      boxCoversFullBannerRow &&
      (prim.isFilled || (prim.isStroked && w >= 60))
    ) {
      candidates.push({
        ...rect,
        kind: 'heading-banner',
        fillHex: accentHex,
      });
    } else if (
      insideRows.length >= (prim.isFilled ? 1 : 2) &&
      h >= 34 &&
      w >= (prim.isFilled ? 44 : 110) &&
      avgCells <= 1.55 &&
      !insideRows.some((r) => TABLE_CAPTION_RE.test(r.text) || FIGURE_CAPTION_RE.test(r.text))
    ) {
      candidates.push({
        ...rect,
        kind: 'callout-box',
        fillHex: accentHex,
      });
    }
  }

  // Fold small top-border kicker pills (e.g. centered "CLINICAL" badge straddling a callout frame) into the outer callout-box
  const calloutBoxes = candidates.filter((b) => b.kind === 'callout-box');
  const consumedBannerIndices = new Set<number>();
  for (let i = 0; i < candidates.length; i++) {
    const banner = candidates[i];
    if (banner.kind !== 'heading-banner') continue;
    const bw = banner.x2 - banner.x1;
    const bh = banner.y2 - banner.y1;
    const bcx = (banner.x1 + banner.x2) * 0.5;
    if (bh > 26 || bw > pageWidth * 0.45) continue;

    const hostCallout = calloutBoxes.find(
      (cb) =>
        bcx >= cb.x1 - 8 &&
        bcx <= cb.x2 + 8 &&
        banner.y1 >= cb.y2 - 24 &&
        banner.y1 <= cb.y2 + 8 &&
        banner.y2 >= cb.y2 - 8
    );
    if (hostCallout) {
      hostCallout.y2 = Math.max(hostCallout.y2, banner.y2);
      if (!hostCallout.fillHex && banner.fillHex) {
        hostCallout.fillHex = banner.fillHex;
      }
      consumedBannerIndices.add(i);
    }
  }

  // Return callout-boxes first so findMatchingShadedBox resolves nested callout kickers to their calloutGroupId
  const mergedOut = candidates.filter((_, idx) => !consumedBannerIndices.has(idx));
  return [
    ...mergedOut.filter((b) => b.kind === 'callout-box'),
    ...mergedOut.filter((b) => b.kind === 'heading-banner'),
  ];
}

/**
 * Unifies raster embedded images, clustered vector diagrams/shaded tables, and
 * text-detected borderless tables into clean, non-overlapping crop regions with captions,
 * while safeguarding multi-column prose and shaded heading banners from false table crops.
 */
export function classifyAndMergeVisualRegions(input: {
  page: PositionedPageInput;
  rasterRects: ReflowPdfRect[];
  vectorPrimitives: ReflowVectorPrimitive[];
}): ClassifiedVisualRegion[] {
  const { page, rasterRects, vectorPrimitives } = input;
  const { pageWidth, pageHeight, spans } = page;
  if (pageWidth <= 0 || pageHeight <= 0) return [];

  const pageArea = Math.max(1, pageWidth * pageHeight);
  const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth);
  const rows = groupSpansIntoRows(cleanSpans);
  const layout = detectMultiColumnLayout(cleanSpans, pageWidth, pageHeight);
  const shadedBoxes = extractShadedBoxesFromVectors({ page, vectorPrimitives });

  // 1. Filter out edge rules, tiny fraction rules (saved for equation detector), bullet dots, margin tabs, and heading banners
  const usableVectors = vectorPrimitives
    .filter((v) => !v.isBulletDot)
    .map((v) => ({
      ...clampRect(v, pageWidth, pageHeight),
      isRule: v.isRule,
      isFilled: v.isFilled,
      isStroked: v.isStroked,
    }))
    .filter((v) => {
      const w = v.x2 - v.x1;
      const h = v.y2 - v.y1;
      const areaFrac = (w * h) / pageArea;
      if (areaFrac >= 0.84) return false;
      const yCenterFrac = 1 - ((v.y1 + v.y2) * 0.5) / pageHeight;
      if (h <= 3.5 && (yCenterFrac < 0.08 || yCenterFrac > 0.92)) return false;
      // Wide standalone horizontal section divider rule should not bridge adjacent diagrams/columns
      if (v.isRule && h <= 3.5 && w >= pageWidth * 0.45) return false;
      // Short horizontal fraction bar rules (< 40pt) belong to equations, not tables/diagrams
      if (v.isRule && h <= 3.5 && w < 38) return false;
      // Margin thumb-index strip on left/right edge
      if (w <= pageWidth * 0.085 && h >= pageHeight * 0.18 && (v.x1 >= pageWidth * 0.88 || v.x2 <= pageWidth * 0.12)) {
        return false;
      }
      if (w < 8 && h < 8) return false;

      // Single-row shaded heading banner or inline word pill (e.g., "Risk", "CLINICAL", "MECHANISM")
      if (!v.isRule && h <= 34) {
        const inside = rows.filter(
          (r) =>
            r.xMax >= v.x1 - 4 &&
            r.xMin <= v.x2 + 4 &&
            r.yAvg >= v.y1 - 3 &&
            r.yAvg <= v.y2 + 3
        );
        if (
          inside.length <= 1 &&
          (inside.length === 0 ||
            (inside[0].cells.length === 1 &&
              inside[0].text.length <= 85 &&
              !TABLE_CAPTION_RE.test(inside[0].text) &&
              !FIGURE_CAPTION_RE.test(inside[0].text)))
        ) {
          return false;
        }
      }
      return true;
    });

  // Cluster overlapping/adjacent vector primitives into cohesive boxes/diagrams/tables
  interface VectorCluster {
    rect: ReflowPdfRect;
    shapeCount: number;
    ruleCount: number;
  }
  const clusters: VectorCluster[] = [];
  for (const prim of usableVectors) {
    const pad = prim.isRule ? 6 : 10;
    const touchingIndices: number[] = [];
    for (let idx = 0; idx < clusters.length; idx++) {
      if (rectsOverlapOrNear(clusters[idx].rect, prim, pad)) {
        touchingIndices.push(idx);
      }
    }
    if (touchingIndices.length === 0) {
      clusters.push({
        rect: { x1: prim.x1, y1: prim.y1, x2: prim.x2, y2: prim.y2 },
        shapeCount: prim.isRule ? 0 : 1,
        ruleCount: prim.isRule ? 1 : 0,
      });
    } else {
      const primary = clusters[touchingIndices[0]];
      primary.rect = unionRects(primary.rect, prim);
      primary.shapeCount += prim.isRule ? 0 : 1;
      primary.ruleCount += prim.isRule ? 1 : 0;
      for (let k = touchingIndices.length - 1; k >= 1; k--) {
        const other = clusters[touchingIndices[k]];
        primary.rect = unionRects(primary.rect, other.rect);
        primary.shapeCount += other.shapeCount;
        primary.ruleCount += other.ruleCount;
        clusters.splice(touchingIndices[k], 1);
      }
    }
  }

  const candidates: ClassifiedVisualRegion[] = [];

  // 2. Add raster image regions (embedded photographs, radiology, scanned figures)
  const mergedRasters: ReflowPdfRect[] = [];
  for (const raw of rasterRects) {
    const r = clampRect(raw, pageWidth, pageHeight);
    const w = r.x2 - r.x1;
    const h = r.y2 - r.y1;
    if (w < 48 || h < 40) continue;
    if ((w * h) / pageArea >= 0.88) continue;
    // Skip tall thin margin edge graphics
    if (w <= pageWidth * 0.08 && h >= pageHeight * 0.25 && (r.x1 >= pageWidth * 0.88 || r.x2 <= pageWidth * 0.12)) {
      continue;
    }

    const existing = mergedRasters.find((m) => rectsOverlapOrNear(m, r, 12));
    if (existing) {
      Object.assign(existing, unionRects(existing, r));
    } else {
      mergedRasters.push(r);
    }
  }

  for (const r of mergedRasters) {
    const caption = findCaptionNearRect(rows, r, 'figure');
    const isTableCaption = Boolean(caption && TABLE_CAPTION_RE.test(caption));
    candidates.push({
      rect: r,
      kind: isTableCaption ? 'table' : 'figure',
      caption,
      suppressText: isTableCaption,
      hasRasterPhoto: !isTableCaption,
    });
  }

  // 3. Evaluate vector clusters (bordered/shaded tables, vector flowcharts/algorithms, charts)
  for (const cluster of clusters) {
    const { rect, shapeCount, ruleCount } = cluster;
    const w = rect.x2 - rect.x1;
    const h = rect.y2 - rect.y1;
    if (w < 68 || h < 46) continue;
    if ((w * h) / pageArea >= 0.84) continue;

    const insideRows = rows.filter(
      (r) =>
        r.xMax >= rect.x1 - 4 &&
        r.xMin <= rect.x2 + 4 &&
        r.yAvg >= rect.y1 - 4 &&
        r.yAvg <= rect.y2 + 4
    );
    const multiColRows = insideRows.filter((r) => r.cells.length >= 2).length;
    const proseLikeRows = insideRows.filter((r) =>
      rowLooksLikeMultiColumnProse(r, pageWidth, layout.gutters)
    ).length;

    const nearTableCap = findCaptionNearRect(rows, rect, 'table');
    const hasTableLabel =
      insideRows.some((r) => TABLE_CAPTION_RE.test(r.text)) ||
      Boolean(nearTableCap && TABLE_CAPTION_RE.test(nearTableCap));

    const nearFigCap = findCaptionNearRect(rows, rect, 'figure');
    const hasFigureLabel =
      insideRows.some((r) => FIGURE_CAPTION_RE.test(r.text)) ||
      Boolean(nearFigCap && FIGURE_CAPTION_RE.test(nearFigCap));

    // Protect prose callout-box frames (e.g., stroked CLINICAL box) from becoming vector diagram/table crops
    const matchesProseCalloutBox = shadedBoxes.some(
      (sb) =>
        sb.kind === 'callout-box' &&
        rectsOverlapOrNear(sb, rect, 6) &&
        Math.abs(sb.x2 - sb.x1 - w) <= 24 &&
        Math.abs(sb.y2 - sb.y1 - h) <= 30
    );
    if (
      matchesProseCalloutBox &&
      !hasTableLabel &&
      !hasFigureLabel &&
      multiColRows < 2 &&
      shapeCount <= 3 &&
      ruleCount <= 2
    ) {
      continue;
    }

    // Reject false vector table when the region is simply multi-column textbook prose with shaded headings/rules
    const isProseFalsePositive =
      !hasTableLabel &&
      !hasFigureLabel &&
      (proseLikeRows >= 2 || (layout.gutters.length >= 1 && w >= pageWidth * 0.65 && ruleCount < 3));

    const isVectorTable =
      !isProseFalsePositive &&
      (hasTableLabel ||
        (multiColRows >= 2 && (shapeCount >= 2 || ruleCount >= 2)) ||
        (ruleCount >= 3 && insideRows.length >= 3));

    const isVectorDiagram =
      !isVectorTable &&
      !isProseFalsePositive &&
      (hasFigureLabel ||
        (shapeCount >= 3 && h >= 72) ||
        (shapeCount + ruleCount >= 6 && h >= 72));

    if (isVectorTable) {
      candidates.push({
        rect,
        kind: 'table',
        caption: nearTableCap,
        suppressText: true,
        hasRasterPhoto: false,
      });
    } else if (isVectorDiagram) {
      candidates.push({
        rect,
        kind: 'figure',
        caption: nearFigCap,
        suppressText: true,
        hasRasterPhoto: false,
      });
    }
  }

  // 4. Add borderless text-detected tables (if not already covered by a vector/raster region)
  const textTables = detectTabularRegionsFromSpans(page);
  for (const tbl of textTables) {
    const alreadyCovered = candidates.some((c) => rectsOverlapOrNear(c.rect, tbl.rect, 8));
    if (!alreadyCovered) {
      candidates.push({
        rect: tbl.rect,
        kind: 'table',
        caption: tbl.caption ?? findCaptionNearRect(rows, tbl.rect, 'table'),
        suppressText: true,
        hasRasterPhoto: false,
      });
    }
  }

  // 4b. Add multi-line/stacked display mathematical & physiological equation regions
  const equationRegions = detectEquationRegionsFromSpans(
    page,
    vectorPrimitives,
    candidates.map((c) => c.rect)
  );
  for (const eq of equationRegions) {
    const alreadyCovered = candidates.some((c) => rectsOverlapOrNear(c.rect, eq.rect, 6));
    if (!alreadyCovered) {
      candidates.push({
        rect: eq.rect,
        kind: 'figure',
        caption: eq.caption,
        suppressText: true,
        hasRasterPhoto: false,
        isEquation: true,
      });
    }
  }

  // 5. Merge any overlapping candidates cleanly
  const merged: ClassifiedVisualRegion[] = [];
  for (const cand of candidates) {
    const existing = merged.find((m) => rectsOverlapOrNear(m.rect, cand.rect, 10));
    if (existing) {
      existing.rect = unionRects(existing.rect, cand.rect);
      if (cand.kind === 'table') existing.kind = 'table';
      if (cand.suppressText) existing.suppressText = true;
      if (cand.hasRasterPhoto) existing.hasRasterPhoto = true;
      if (cand.isEquation && existing.kind !== 'table') existing.isEquation = true;
      if (!existing.caption && cand.caption) existing.caption = cand.caption;
    } else {
      merged.push({ ...cand, rect: { ...cand.rect } });
    }
  }

  // 6. Add subtle visual padding and sort top-to-bottom in reading order
  return merged
    .map((m) => ({
      ...m,
      rect: clampRect(
        {
          x1: m.rect.x1 - 5,
          y1: m.rect.y1 - 5,
          x2: m.rect.x2 + 5,
          y2: m.rect.y2 + 5,
        },
        pageWidth,
        pageHeight
      ),
    }))
    .sort((a, b) => b.rect.y2 - a.rect.y2)
    .slice(0, 10);
}

const STRICT_MATH_OP_RE = /[≈≠≤≥±×÷∑∫√→⇌∂∆∇]/;
const GREEK_MATH_RE = /[ΔαβγδεθλμνπρστφχψωΣΠΩ]/;
const EQ_NUMBER_RE = /(?:\(\d+(?:[.\-]\d+)?\)|\[(?:Eq\.?|Equation)\s*\d+(?:[.\-]\d+)?\])$/i;

/**
 * Detects multi-line stacked fractions and physiological/pharmacokinetic display equations
 * (e.g., Alveolar Gas, Fick, Starling, Henderson-Hasselbalch) so they render as crisp
 * high-DPI equation snapshots instead of scrambled linear text.
 */
export function detectEquationRegionsFromSpans(
  page: PositionedPageInput,
  vectorPrimitives: ReflowVectorPrimitive[] = [],
  excludedRects: ReflowPdfRect[] = []
): Array<{ rect: ReflowPdfRect; caption?: string }> {
  const { pageWidth, pageHeight, spans } = page;
  if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 2) return [];

  const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth).filter(
    (s) =>
      normalizePdfTextLigatures(s.str).trim().length > 0 &&
      !excludedRects.some((ex) => spanCenterInRect(s, ex, 4))
  );
  if (cleanSpans.length === 0) return [];

  const bodySpans = cleanSpans.filter((s) => {
    const yFrac = 1 - s.y / pageHeight;
    return yFrac >= 0.055 && yFrac <= 0.945;
  });
  if (bodySpans.length === 0) return [];

  const regions: Array<{ rect: ReflowPdfRect; caption?: string }> = [];
  const containerBoxes = vectorPrimitives.filter(
    (v) =>
      !v.isRule &&
      !v.isBulletDot &&
      (v.isFilled || v.isStroked) &&
      v.x2 - v.x1 >= 40 &&
      v.y2 - v.y1 >= 14
  );

  // 1. Vector fraction bar detection: short horizontal rule with numerator above & denominator below
  const fractionBars = vectorPrimitives.filter((v) => {
    const w = v.x2 - v.x1;
    const h = v.y2 - v.y1;
    const midY = (v.y1 + v.y2) * 0.5;
    const yFrac = 1 - midY / pageHeight;
    if (
      !v.isRule ||
      h > 3.5 ||
      w < 14 ||
      w > pageWidth * 0.44 ||
      yFrac < 0.06 ||
      yFrac > 0.94 ||
      excludedRects.some((ex) => rectsOverlapOrNear(ex, v, 4))
    ) {
      return false;
    }
    // Reject rules hugging top/bottom borders of callout boxes or pill badges (e.g. CLINICAL box border)
    const hugsBoxEdge = containerBoxes.some(
      (box) =>
        v.x2 >= box.x1 - 8 &&
        v.x1 <= box.x2 + 8 &&
        (Math.abs(midY - box.y2) <= 8 || Math.abs(midY - box.y1) <= 8)
    );
    return !hugsBoxEdge;
  });

  for (const bar of fractionBars) {
    const barMidY = (bar.y1 + bar.y2) * 0.5;
    const numerSpans = bodySpans.filter((sp) => {
      const spW = getEffectiveSpanWidth(sp);
      const spCenterX = sp.x + spW * 0.5;
      return (
        sp.y >= barMidY + 0.5 &&
        sp.y <= barMidY + 24 &&
        spCenterX >= bar.x1 - 4 &&
        spCenterX <= bar.x2 + 4
      );
    });
    const denomSpans = bodySpans.filter((sp) => {
      const spW = getEffectiveSpanWidth(sp);
      const spCenterX = sp.x + spW * 0.5;
      return (
        sp.y <= barMidY - 0.5 &&
        sp.y >= barMidY - 24 &&
        spCenterX >= bar.x1 - 4 &&
        spCenterX <= bar.x2 + 4
      );
    });
    if (numerSpans.length === 0 || denomSpans.length === 0) continue;

    // A genuine stacked fraction has compact numerator & denominator bounded horizontally near the bar (never full-width prose lines)
    const numerXMin = Math.min(...numerSpans.map((s) => s.x));
    const numerXMax = Math.max(...numerSpans.map((s) => s.x + getEffectiveSpanWidth(s)));
    const denomXMin = Math.min(...denomSpans.map((s) => s.x));
    const denomXMax = Math.max(...denomSpans.map((s) => s.x + getEffectiveSpanWidth(s)));
    if (
      numerXMin < bar.x1 - 24 ||
      numerXMax > bar.x2 + 28 ||
      denomXMin < bar.x1 - 24 ||
      denomXMax > bar.x2 + 28
    ) {
      continue;
    }

    const numerText = numerSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(' ').trim();
    const denomText = denomSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(' ').trim();
    if (
      numerText.length > 48 ||
      denomText.length > 48 ||
      /[.;!?]/.test(numerText) ||
      /[.;!?]/.test(denomText)
    ) {
      continue;
    }
    const numerWords = numerText.split(/\s+/).filter((w) => /^[a-z]{4,}$/i.test(w)).length;
    const denomWords = denomText.split(/\s+/).filter((w) => /^[a-z]{4,}$/i.test(w)).length;
    if (numerWords > 3 || denomWords > 3) continue;

    // Collect full equation band (LHS variable / equals sign / RHS terms aligned vertically with fraction band)
    const minBandY = Math.min(...denomSpans.map((s) => s.y)) - 6;
    const maxBandY = Math.max(...numerSpans.map((s) => s.y + Math.max(8, s.fontSize))) + 6;
    const bandSpans = bodySpans.filter((sp) => {
      if (sp.y < minBandY || sp.y > maxBandY) return false;
      const spRight = sp.x + getEffectiveSpanWidth(sp);
      return spRight >= bar.x1 - pageWidth * 0.42 && sp.x <= bar.x2 + pageWidth * 0.42;
    });
    const bandText = bandSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(' ');
    if (BULLET_OR_LIST_MARKER_RE.test(bandText)) continue;
    if (/[.;!?]\s+[A-Z]/.test(bandText)) continue;
    const wordSeq = bandText.split(/\s+/).filter((w) => /^[a-z]{4,}[.,;:]?$/i.test(w));
    if (wordSeq.length > 8 || (wordSeq.length > 6 && !STRICT_MATH_OP_RE.test(bandText))) continue;

    const eqRect = clampRect(
      {
        x1: Math.min(bar.x1, ...bandSpans.map((s) => s.x)) - 6,
        x2: Math.max(bar.x2, ...bandSpans.map((s) => s.x + getEffectiveSpanWidth(s))) + 6,
        y1: Math.min(bar.y1, ...bandSpans.map((s) => s.y - Math.max(2, s.fontSize * 0.25))) - 4,
        y2: Math.max(bar.y2, ...bandSpans.map((s) => s.y + Math.max(8, s.fontSize))) + 4,
      },
      pageWidth,
      pageHeight
    );
    const eqNumMatch = bandText.match(EQ_NUMBER_RE);
    regions.push({
      rect: eqRect,
      caption: eqNumMatch ? `Equation ${eqNumMatch[0]}` : undefined,
    });
  }

  // 2. Dense operator / stacked display formula lines without vector fraction bar
  const rows = groupSpansIntoRows(bodySpans);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (regions.some((r) => rectsOverlapOrNear(r.rect, { x1: row.xMin, y1: row.yMin, x2: row.xMax, y2: row.yMax }, 4))) {
      continue;
    }
    const text = row.text.trim();
    if (!text || text.length > 96 || BULLET_OR_LIST_MARKER_RE.test(text)) continue;
    if (/^[A-Za-z\s]{2,20}:\s+\S/.test(text)) continue; // Key-value clinical line
    if (/[.;!?]\s+[A-Z]/.test(text)) continue; // Multi-sentence prose

    // Count math signals vs plain English sentence prose ("Term = clinical definition")
    const opMatches = (text.match(/[=≈≠≤≥±×÷∑∫√→⇌+\-*/]/g) ?? []).length;
    const hasEquals = /[=≈≠≤≥⇌]/.test(text);
    const hasStrictMath = STRICT_MATH_OP_RE.test(text) || GREEK_MATH_RE.test(text);
    const hasArithmeticOp = /[+*/×÷∑∫√]/.test(text);
    const plainWordCount = text.split(/\s+/).filter((w) => /^[a-z]{4,}[.,;:]?$/i.test(w)).length;
    if (/^[A-Z][a-z]{3,}(?:\s+[A-Za-z-]+){0,2}\s*[=≈]\s*[a-z]/.test(text) && plainWordCount >= 3) {
      continue;
    }
    const hasEqNum = EQ_NUMBER_RE.test(text);

    // Check if adjacent row stacks tightly with overlapping X (e.g. numerator / denominator without vector line)
    const nextRow = i + 1 < rows.length ? rows[i + 1] : null;
    const prevRow = i > 0 ? rows[i - 1] : null;
    const vGapPrev = prevRow ? prevRow.yAvg - row.yAvg : Infinity;
    const vGapNext = nextRow ? row.yAvg - nextRow.yAvg : Infinity;
    const isVerticallyIsolated = vGapPrev >= Math.max(11, row.maxFont * 1.15) || vGapNext >= Math.max(11, row.maxFont * 1.15);

    const qualifiesDisplayFormula =
      hasEquals &&
      (hasStrictMath || hasArithmeticOp) &&
      opMatches >= 2 &&
      plainWordCount <= 5 &&
      (hasEqNum || isVerticallyIsolated || (row.xMax - row.xMin <= pageWidth * 0.68 && /[\[\]()/]/.test(text)));

    if (!qualifiesDisplayFormula) continue;

    // Expand vertically if closely stacked companion numerator/denominator row sits within 15pt and overlaps X
    const includedRows = [row];
    if (
      prevRow &&
      prevRow.yAvg - row.yAvg > 0 &&
      prevRow.yAvg - row.yAvg <= 15 &&
      prevRow.text.length <= 36 &&
      prevRow.xMax >= row.xMin &&
      prevRow.xMin <= row.xMax &&
      !/[.?!]$/.test(prevRow.text)
    ) {
      includedRows.unshift(prevRow);
    }
    if (
      nextRow &&
      row.yAvg - nextRow.yAvg > 0 &&
      row.yAvg - nextRow.yAvg <= 15 &&
      nextRow.text.length <= 36 &&
      nextRow.xMax >= row.xMin &&
      nextRow.xMin <= row.xMax &&
      !/[.?!]$/.test(nextRow.text)
    ) {
      includedRows.push(nextRow);
      i++;
    }

    const eqRect = clampRect(
      {
        x1: Math.min(...includedRows.map((r) => r.xMin)) - 6,
        x2: Math.max(...includedRows.map((r) => r.xMax)) + 6,
        y1: Math.min(...includedRows.map((r) => r.yMin)) - 5,
        y2: Math.max(...includedRows.map((r) => r.yMax)) + 5,
      },
      pageWidth,
      pageHeight
    );
    const eqNumMatch = text.match(EQ_NUMBER_RE);
    regions.push({
      rect: eqRect,
      caption: eqNumMatch ? `Equation ${eqNumMatch[0]}` : undefined,
    });
  }

  // Merge overlapping equation regions
  const merged: Array<{ rect: ReflowPdfRect; caption?: string }> = [];
  for (const r of regions) {
    const existing = merged.find((m) => rectsOverlapOrNear(m.rect, r.rect, 6));
    if (existing) {
      existing.rect = unionRects(existing.rect, r.rect);
      if (!existing.caption && r.caption) existing.caption = r.caption;
    } else {
      merged.push({ rect: { ...r.rect }, caption: r.caption });
    }
  }
  return merged;
}

const TRAILING_HYPHEN_WORD_RE = /[a-z\u00DF-\u00FF]{2,}[-\u2010\u2011]\s*$/;
const CONTINUATION_LOWER_RE = /^[a-z\u00DF-\u00FF]/;

/**
 * Joins wrapped lines into flowing prose while repairing end-of-line hyphenation
 * (e.g. "hyper-\ntension" -> "hypertension", preserving explicit compound words like "beta-blocker").
 */
export function joinReflowLines(lines: string[]): string {
  let out = '';
  for (const raw of lines) {
    const line = raw.replace(/\s+/g, ' ').trim();
    if (!line) continue;
    if (!out) {
      out = line;
      continue;
    }
    if (TRAILING_HYPHEN_WORD_RE.test(out) && CONTINUATION_LOWER_RE.test(line)) {
      out = `${out.replace(/[-\u2010\u2011]\s*$/, '')}${line}`;
    } else {
      out = `${out} ${line}`;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function mergeLineRuns(lines: ReflowLine[]): ReflowInlineSpan[] {
  const allRuns: ReflowInlineSpan[] = [];
  for (let i = 0; i < lines.length; i++) {
    const lineRuns = lines[i].runs.map((r) => ({ ...r }));
    while (lineRuns.length > 0 && !lineRuns[0].text.trim()) {
      lineRuns.shift();
    }
    if (lineRuns.length === 0) continue;

    if (i > 0 && allRuns.length > 0) {
      while (allRuns.length > 0 && !allRuns[allRuns.length - 1].text.trim()) {
        allRuns.pop();
      }
      const prevRun = allRuns[allRuns.length - 1];
      const nextFirstRun = lineRuns[0];
      if (
        prevRun &&
        nextFirstRun &&
        TRAILING_HYPHEN_WORD_RE.test(prevRun.text) &&
        CONTINUATION_LOWER_RE.test(nextFirstRun.text.trimStart())
      ) {
        prevRun.text = prevRun.text.replace(/[-\u2010\u2011]\s*$/, '');
        nextFirstRun.text = nextFirstRun.text.trimStart();
      } else {
        allRuns.push({ text: ' ' });
      }
    }
    for (const r of lineRuns) {
      allRuns.push(r);
    }
  }
  return normalizeInlineRuns(allRuns);
}

function computeMedianSpanFont(spans: PositionedSpan[]): number {
  const sizes = spans
    .filter((s) => normalizePdfTextLigatures(s.str).trim().length >= 3)
    .map((s) => s.fontSize)
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);
  return sizes.length > 0 ? sizes[Math.floor(sizes.length * 0.5)] : 10;
}

function shouldInsertSpaceBetweenSpans(
  fullText: string,
  clean: string,
  sp: PositionedSpan,
  prevRight: number | null,
  lineBaseFont: number,
  lineBaseY: number
): boolean {
  if (prevRight === null || !fullText || fullText.endsWith(' ') || clean.startsWith(' ')) {
    return false;
  }

  const trimmedClean = clean.trimStart();
  if (!trimmedClean) return false;

  // Never insert a stray space right before a tiny vertically offset superscript/subscript (e.g. mmol.L⁻¹)
  const isTinyScript =
    sp.fontSize <= lineBaseFont * 0.84 &&
    Math.abs(sp.y - lineBaseY) >= 1.2 &&
    trimmedClean.length <= 6;
  const gap = sp.x - prevRight;
  if (isTinyScript && gap < sp.fontSize * 0.55) {
    return false;
  }

  if (sp.spaceBefore) {
    return true;
  }

  if (gap > Math.max(1.0, sp.fontSize * 0.12)) {
    return true;
  }

  const prevChar = fullText[fullText.length - 1];
  const nextChar = trimmedClean[0];
  if (prevChar === ';' || prevChar === ':' || prevChar === ')') {
    if (/[A-Za-z0-9(\[]/.test(nextChar) && gap > -2.5) {
      return true;
    }
  }
  if (prevChar === ',') {
    const prevPrevChar = fullText.length >= 2 ? fullText[fullText.length - 2] : '';
    const isNumericComma = /\d/.test(prevPrevChar) && /\d/.test(nextChar);
    if (!isNumericComma && /[A-Za-z0-9(\[]/.test(nextChar) && gap > -2.5) {
      return true;
    }
  }

  return false;
}

function buildLinesFromSpans(
  spans: PositionedSpan[],
  pageHeight: number,
  column: string,
  columnIndex: number,
  bandIndex: number,
  medianSpanFont?: number
): ReflowLine[] {
  if (spans.length === 0) return [];
  const baseFontRef = medianSpanFont ?? computeMedianSpanFont(spans);
  const sorted = [...spans].sort((a, b) => b.y - a.y || a.x - b.x);
  const rawGroups: PositionedSpan[][] = [];

  for (const sp of sorted) {
    const lastGroup = rawGroups[rawGroups.length - 1];
    const groupBaseY =
      lastGroup && lastGroup.length > 0
        ? lastGroup.reduce((sum, g) => sum + g.y, 0) / lastGroup.length
        : 0;
    const groupMaxFont =
      lastGroup && lastGroup.length > 0 ? Math.max(...lastGroup.map((g) => g.fontSize)) : sp.fontSize;
    const tolerance = Math.max(3.2, Math.max(sp.fontSize, groupMaxFont) * 0.42);
    if (lastGroup && Math.abs(groupBaseY - sp.y) <= tolerance) {
      lastGroup.push(sp);
    } else {
      rawGroups.push([sp]);
    }
  }

  // Merge isolated tiny superscript/subscript groups (e.g. "−1" in "mmol.L⁻¹", "2" in "PaCO₂") back onto parent line
  const mergedGroups: PositionedSpan[][] = [];
  const consumed = new Set<number>();

  const groupMetrics = rawGroups.map((g) => {
    const text = g
      .map((s) => normalizePdfTextLigatures(s.str).trim())
      .join('')
      .trim();
    const maxFont = Math.max(...g.map((s) => s.fontSize));
    const avgY = g.reduce((sum, s) => sum + s.y, 0) / g.length;
    const xLeft = Math.min(...g.map((s) => s.x));
    const xRight = Math.max(...g.map((s) => s.x + getEffectiveSpanWidth(s)));
    return { text, maxFont, avgY, xLeft, xRight };
  });

  for (let idx = 0; idx < rawGroups.length; idx++) {
    const m = groupMetrics[idx];
    const isTinyScriptGroup =
      m.maxFont <= baseFontRef * 0.84 && m.text.length > 0 && m.text.length <= 8;
    if (!isTinyScriptGroup) continue;

    let bestTarget = -1;
    let bestDist = Infinity;
    const maxVerticalOffset = Math.max(7.5, baseFontRef * 0.72);

    for (const candidate of [idx - 1, idx + 1]) {
      if (candidate < 0 || candidate >= rawGroups.length || consumed.has(candidate)) continue;
      const cm = groupMetrics[candidate];
      if (cm.maxFont <= baseFontRef * 0.84 && cm.text.length <= 8) continue;
      const dist = Math.abs(cm.avgY - m.avgY);
      const horizNear = m.xLeft >= cm.xLeft - 8 && m.xRight <= cm.xRight + 24;
      if (dist <= maxVerticalOffset && horizNear && dist < bestDist) {
        bestDist = dist;
        bestTarget = candidate;
      }
    }

    if (bestTarget !== -1) {
      rawGroups[bestTarget].push(...rawGroups[idx]);
      consumed.add(idx);
    }
  }

  for (let idx = 0; idx < rawGroups.length; idx++) {
    if (!consumed.has(idx)) {
      mergedGroups.push(rawGroups[idx]);
    }
  }

  const lines: ReflowLine[] = [];
  for (const group of mergedGroups) {
    group.sort((a, b) => a.x - b.x);
    const runs: ReflowInlineSpan[] = [];
    let fullText = '';
    let maxFont = 0;
    let boldChars = 0;
    let italicChars = 0;
    let sansChars = 0;
    let totalChars = 0;
    let prevRight: number | null = null;
    const fontKeyCounts = new Map<string, number>();
    const colorCounts = new Map<string, number>();

    const primarySpans = group.filter((g) => g.fontSize >= baseFontRef * 0.84);
    const baselineSource = primarySpans.length > 0 ? primarySpans : group;
    const lineBaseY = baselineSource.reduce((sum, g) => sum + g.y, 0) / baselineSource.length;
    const lineBaseFont = Math.max(...baselineSource.map((g) => g.fontSize));

    for (const sp of group) {
      const normalized = normalizePdfTextLigatures(sp.str);
      const clean = normalized.replace(/\s+/g, ' ');
      if (!clean.trim()) continue;

      const needSpace = shouldInsertSpaceBetweenSpans(
        fullText,
        clean,
        sp,
        prevRight,
        lineBaseFont,
        lineBaseY
      );

      const piece = needSpace ? ` ${clean.trimStart()}` : clean;
      const bold = isFontBold(sp.fontName);
      const italic = isFontItalic(sp.fontName);
      const sans = isFontSans(sp);
      const colorHex = !isNeutralBodyColor(sp.colorHex) ? sp.colorHex : undefined;

      const trimmedClean = clean.trim();
      const isTinyScript =
        sp.fontSize <= lineBaseFont * 0.84 && trimmedClean.length <= 8;
      const sup = isTinyScript && sp.y - lineBaseY >= 1.35;
      const sub = isTinyScript && !sup && lineBaseY - sp.y >= 1.1;

      runs.push({
        text: piece,
        bold: bold || undefined,
        italic: italic || undefined,
        sup: sup || undefined,
        sub: sub || undefined,
        sans: sans || undefined,
        colorHex,
      });
      fullText += piece;
      maxFont = Math.max(maxFont, sp.fontSize);

      const trimmedLen = trimmedClean.length;
      totalChars += trimmedLen;
      if (bold) boldChars += trimmedLen;
      if (italic) italicChars += trimmedLen;
      if (sans) sansChars += trimmedLen;
      if (colorHex) {
        colorCounts.set(colorHex, (colorCounts.get(colorHex) ?? 0) + trimmedLen);
      }

      const fk = resolveSpanFontKey(sp);
      if (fk && sp.fontSize >= lineBaseFont * 0.85) {
        fontKeyCounts.set(fk, (fontKeyCounts.get(fk) ?? 0) + trimmedLen);
      }

      prevRight = sp.x + getEffectiveSpanWidth(sp, trimmedLen);
    }

    const trimmed = fullText.replace(/\s+/g, ' ').trim();
    if (!trimmed) continue;

    if (DOTTED_LEADER_RE.test(trimmed)) {
      continue;
    }

    while (runs.length > 0 && !runs[runs.length - 1].text.trim()) {
      runs.pop();
    }
    if (runs.length > 0) {
      runs[0].text = runs[0].text.replace(/^\s+/, '');
      runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/\s+$/, '');
    }

    const xLeft = Math.min(...group.map((g) => g.x));
    const xRight = Math.max(...group.map((g) => g.x + getEffectiveSpanWidth(g)));
    const yFraction = pageHeight > 0 ? Math.max(0, Math.min(1, 1 - lineBaseY / pageHeight)) : 0;

    let dominantFontKey: string | undefined;
    let bestFkCount = 0;
    for (const [fk, count] of fontKeyCounts.entries()) {
      if (count > bestFkCount) {
        bestFkCount = count;
        dominantFontKey = fk;
      }
    }

    let dominantColorHex: string | undefined;
    let bestColorCount = 0;
    for (const [hex, count] of colorCounts.entries()) {
      if (count > bestColorCount) {
        bestColorCount = count;
        dominantColorHex = hex;
      }
    }

    lines.push({
      yPdf: lineBaseY,
      yFraction,
      xLeft,
      xRight,
      fontSize: maxFont || 10,
      text: trimmed,
      runs: normalizeInlineRuns(runs),
      isBold: totalChars > 0 && boldChars / totalChars >= 0.6,
      isItalic: totalChars > 0 && italicChars / totalChars >= 0.6,
      isSans: totalChars > 0 && sansChars / totalChars >= 0.6,
      dominantColorHex,
      dominantFontKey,
      column,
      columnIndex,
      bandIndex,
      spans: group,
    });
  }

  return lines;
}

function buildOrderedLinesForPage(
  validSpans: PositionedSpan[],
  pageWidth: number,
  pageHeight: number,
  options?: ReflowExtractionOptions
): { lines: ReflowLine[]; gutters: number[] } {
  if (validSpans.length === 0) return { lines: [], gutters: [] };

  const sideCleanSpans = filterOuterEdgeVerticalChrome(validSpans, pageWidth);
  const fullPageRows = groupSpansIntoRows(sideCleanSpans);
  const chromeRowIndices = classifyPageMarginChromeLines(
    fullPageRows.map((row) => ({
      y1: row.yMin,
      y2: row.yMax,
      text: row.text,
      fontSize: row.maxFont,
    })),
    {
      pageHeight,
      bookTitle: options?.bookTitle,
      topicTitle: options?.topicTitle,
    }
  );
  const chromeSpans = new Set<PositionedSpan>();
  for (const rowIdx of chromeRowIndices) {
    const row = fullPageRows[rowIdx];
    if (!row) continue;
    for (const sp of row.spans) {
      chromeSpans.add(sp);
    }
  }
  const bodySpans =
    chromeSpans.size > 0 ? sideCleanSpans.filter((sp) => !chromeSpans.has(sp)) : sideCleanSpans;
  if (bodySpans.length === 0) return { lines: [], gutters: [] };

  const medianSpanFont = computeMedianSpanFont(bodySpans);
  const layout = detectMultiColumnLayout(bodySpans, pageWidth, pageHeight);

  if (layout.gutters.length === 0) {
    return {
      lines: buildLinesFromSpans(bodySpans, pageHeight, 'full', -1, 0, medianSpanFont),
      gutters: [],
    };
  }

  // Band-segmented N-column ordering:
  // Full-width crossing rows (e.g. chapter headers, mid-page topic titles, wide authors/dividers)
  // divide the page vertically into bands; inside each band, columns read left-to-right top-to-bottom.
  const rows = groupSpansIntoRows(bodySpans);
  const minGutterWidth = Math.max(10, pageWidth * 0.016);

  interface ClassifiedRow {
    kind: 'full' | 'split';
    spans: PositionedSpan[];
  }

  const classified: ClassifiedRow[] = [];
  for (const row of rows) {
    const sorted = [...row.spans].sort((a, b) => a.x - b.x);
    let crossesAnyGutterWithoutGap = false;

    for (const gx of layout.gutters) {
      if (row.xMin < gx - pageWidth * 0.045 && row.xMax > gx + pageWidth * 0.045) {
        let hasGapAtGx = false;
        let runRight = -Infinity;
        for (let i = 0; i < sorted.length; i++) {
          const sp = sorted[i];
          const spRight = sp.x + getEffectiveSpanWidth(sp);
          if (i > 0) {
            const gap = sp.x - runRight;
            if (gap >= minGutterWidth && runRight <= gx + 14 && sp.x >= gx - 14) {
              hasGapAtGx = true;
              break;
            }
          }
          runRight = Math.max(runRight, spRight);
        }
        if (!hasGapAtGx) {
          crossesAnyGutterWithoutGap = true;
          break;
        }
      }
    }

    classified.push({
      kind: crossesAnyGutterWithoutGap ? 'full' : 'split',
      spans: row.spans,
    });
  }

  const resultLines: ReflowLine[] = [];
  let bandIndex = 0;
  let idx = 0;

  while (idx < classified.length) {
    if (classified[idx].kind === 'full') {
      const fullSpans: PositionedSpan[] = [];
      while (idx < classified.length && classified[idx].kind === 'full') {
        fullSpans.push(...classified[idx].spans);
        idx++;
      }
      resultLines.push(
        ...buildLinesFromSpans(fullSpans, pageHeight, 'full', -1, bandIndex++, medianSpanFont)
      );
    } else {
      const colBuckets: PositionedSpan[][] = Array.from(
        { length: layout.gutters.length + 1 },
        () => []
      );
      while (idx < classified.length && classified[idx].kind === 'split') {
        for (const sp of classified[idx].spans) {
          const cx = sp.x + getEffectiveSpanWidth(sp) * 0.5;
          let colIdx = layout.gutters.length;
          for (let g = 0; g < layout.gutters.length; g++) {
            if (cx < layout.gutters[g]) {
              colIdx = g;
              break;
            }
          }
          colBuckets[colIdx].push(sp);
        }
        idx++;
      }
      const thisBand = bandIndex++;
      for (let c = 0; c < colBuckets.length; c++) {
        if (colBuckets[c].length === 0) continue;
        const colTag =
          colBuckets.length === 2
            ? c === 0
              ? 'left'
              : 'right'
            : `col-${c}`;
        resultLines.push(
          ...buildLinesFromSpans(
            colBuckets[c],
            pageHeight,
            colTag,
            c,
            thisBand,
            medianSpanFont
          )
        );
      }
    }
  }

  return { lines: resultLines, gutters: layout.gutters };
}

function isBulletOrNumberedList(text: string): boolean {
  return BULLET_OR_LIST_MARKER_RE.test(text);
}

function splitListMarker(text: string): { marker?: string; bodyText: string } {
  const m = text.match(BULLET_OR_LIST_MARKER_RE);
  if (!m) return { bodyText: text };
  return { marker: m[1], bodyText: m[2] };
}

type ListMarkerGroup = 'bullet-primary' | 'bullet-sub' | 'number' | 'alpha';

function classifyListMarkerGroup(marker?: string): ListMarkerGroup {
  if (!marker) return 'bullet-primary';
  if (/^(?:[•●])$/.test(marker)) return 'bullet-primary';
  if (/^(?:[◦▪▸\-–—])$/.test(marker)) return 'bullet-sub';
  if (/^\(?\d{1,2}[.)]?$/.test(marker)) return 'number';
  return 'alpha';
}

const CLINICAL_KEY_VALUE_LABELS = new Set([
  'dose',
  'dosing',
  'adult dose',
  'paediatric dose',
  'pediatric dose',
  'loading dose',
  'maintenance',
  'bolus',
  'infusion',
  'max dose',
  'route',
  'routes',
  'presentation',
  'preparation',
  'onset',
  'peak',
  'duration',
  'half-life',
  't1/2',
  'clearance',
  'metabolism',
  'elimination',
  'excretion',
  'bioavailability',
  'vd',
  'protein binding',
  'pka',
  'moa',
  'mechanism',
  'actions',
  'effects',
  'se',
  'side effects',
  'adverse effects',
  'ci',
  'contraindications',
  'cautions',
  'precautions',
  'interactions',
  'indications',
  'uses',
  'antidote',
  'reversal',
  'monitoring',
  'target',
  'storage',
  'pregnancy',
  'breastfeeding',
  'renal',
  'hepatic',
]);

function isCalloutPrefix(text: string): boolean {
  return /^(?:key\s+points?|clinical\s+pearl|warning|caution|note|box\s+\d+|table\s+\d+|summary|pearls?)\b[:.\s-]/i.test(
    text
  );
}

function matchClinicalKeyValueLine(
  line: ReflowLine
): { label: string; value: string } | null {
  if (isCalloutPrefix(line.text) || isBulletOrNumberedList(line.text)) return null;
  const m = line.text.match(/^([A-Za-z][A-Za-z0-9/+\-\s]{0,20}):\s+(\S.*)$/);
  if (!m) return null;
  const label = m[1].trim();
  const value = m[2].trim();
  if (!label || !value) return null;
  const wordCount = label.split(/\s+/).length;
  if (wordCount > 3 || label.length > 22) return null;

  const lower = label.toLowerCase();
  if (CLINICAL_KEY_VALUE_LABELS.has(lower)) {
    return { label, value };
  }

  // Also allow bold/sans/colored compact handbook field labels (e.g., "Target MAP: >= 65 mmHg")
  const firstRun = line.runs.find((r) => r.text.trim().length > 0);
  const hasStyledPrefix = Boolean(
    firstRun && (firstRun.bold || firstRun.sans || firstRun.colorHex)
  );
  if (
    hasStyledPrefix &&
    wordCount <= 2 &&
    label.length <= 18 &&
    !/^(?:fig|figure|table|box|step|stage|phase|chapter|section)\b/i.test(lower)
  ) {
    return { label, value };
  }
  return null;
}

function isAllCapsHeading(text: string): boolean {
  if (text.length < 3 || text.length > 68) return false;
  const letters = text.replace(/[^A-Za-z]/g, '');
  if (letters.length < 3) return false;
  return letters === letters.toUpperCase() && !/[.;,]$/.test(text);
}

function findMatchingShadedBox(
  line: ReflowLine,
  pageHeight: number,
  shadedBoxes?: ReflowShadedBox[]
): ReflowShadedBox | undefined {
  if (!shadedBoxes || shadedBoxes.length === 0 || pageHeight <= 0) return undefined;
  const cx = (line.xLeft + line.xRight) * 0.5;
  const cy = line.yPdf;
  return (
    shadedBoxes.find(
      (box) =>
        box.kind === 'callout-box' &&
        cx >= box.x1 - 4 &&
        cx <= box.x2 + 4 &&
        cy >= box.y1 - 4 &&
        cy <= box.y2 + 8
    ) ??
    shadedBoxes.find(
      (box) =>
        cx >= box.x1 - 4 &&
        cx <= box.x2 + 4 &&
        cy >= box.y1 - 4 &&
        cy <= box.y2 + 6
    )
  );
}

function resolveColumnIndexForX(xMid: number, gutters: number[]): number {
  if (gutters.length === 0) return -1;
  for (let i = 0; i < gutters.length; i++) {
    if (xMid < gutters[i]) return i;
  }
  return gutters.length;
}

/**
 * Pure semantic PDF text & inline figure/table reflow engine.
 * Converts positioned PDF text spans + extracted visual snapshots + shaded banners into clean,
 * responsive, EPUB-like reading blocks in true 1-, 2-, or 3-column reading order,
 * preserving textbook heading hierarchy, colors, superscripts/subscripts, and callouts.
 */
export function buildReflowBlocksFromPositionedPage(
  page: PositionedPageInput,
  figures: ReflowFigureInput[] = [],
  options?: ReflowExtractionOptions
): ReflowBlock[] {
  const { pageNumber, pageWidth, pageHeight, spans } = page;
  const suppressedRects: ReflowPdfRect[] = figures
    .filter((f) => f.suppressText && f.pdfRect)
    .map((f) => f.pdfRect!);

  // Enrich table figures with structured tableData when clean tabular spans exist,
  // and auto-promote uncropped borderless tables (e.g. instant text-first Stage 1 reflow).
  const enrichedFigures: Array<ReflowFigureInput & { tableData?: ReflowTableData }> = figures.map(
    (fig) => {
      if (fig.kind === 'table' && fig.pdfRect && !fig.hasRasterPhoto) {
        const tableData = extractStructuredTableDataFromSpans(spans, fig.pdfRect, fig.caption);
        if (tableData) {
          return { ...fig, tableData };
        }
      }
      return fig;
    }
  );

  const detectedBorderlessTables = detectTabularRegionsFromSpans(page);
  for (let tIdx = 0; tIdx < detectedBorderlessTables.length; tIdx++) {
    const tbl = detectedBorderlessTables[tIdx];
    const coveredByExisting = enrichedFigures.some(
      (f) => f.pdfRect && rectsOverlapOrNear(f.pdfRect, tbl.rect, 10)
    );
    if (coveredByExisting) continue;
    const tableData = extractStructuredTableDataFromSpans(spans, tbl.rect, tbl.caption);
    if (!tableData) continue;
    suppressedRects.push(tbl.rect);
    const yFraction =
      pageHeight > 0
        ? Math.max(0, Math.min(1, 1 - tbl.rect.y2 / pageHeight))
        : 0;
    enrichedFigures.push({
      id: `p${pageNumber}-native-table-${tIdx}`,
      pageNumber,
      kind: 'table',
      yFraction,
      width: Math.max(1, Math.round(tbl.rect.x2 - tbl.rect.x1)),
      height: Math.max(1, Math.round(tbl.rect.y2 - tbl.rect.y1)),
      dataUrl: '',
      caption: tableData.caption ?? tbl.caption,
      pdfRect: tbl.rect,
      suppressText: true,
      hasRasterPhoto: false,
      tableData,
    });
  }

  const validSpans = spans.filter((s) => {
    if (normalizePdfTextLigatures(s.str).trim().length === 0) return false;
    if (suppressedRects.length > 0 && suppressedRects.some((r) => spanCenterInRect(s, r))) {
      return false;
    }
    return true;
  });

  const { lines: orderedLines, gutters } = buildOrderedLinesForPage(
    validSpans,
    pageWidth,
    pageHeight,
    options
  );

  // Compute median body font size, dominant body font key, body right edge, and typical line leading
  const bodyLines = orderedLines.filter((l) => l.text.length >= 24);
  const bodyFontSamples = bodyLines.map((l) => l.fontSize).sort((a, b) => a - b);
  const medianFont =
    bodyFontSamples.length > 0
      ? bodyFontSamples[Math.floor(bodyFontSamples.length * 0.5)]
      : 10.5;

  const bodyFontKeyFreq = new Map<string, number>();
  for (const bl of bodyLines) {
    if (bl.dominantFontKey) {
      bodyFontKeyFreq.set(
        bl.dominantFontKey,
        (bodyFontKeyFreq.get(bl.dominantFontKey) ?? 0) + bl.text.length
      );
    }
  }
  let dominantBodyFontKey: string | undefined;
  let maxBodyKeyWeight = 0;
  for (const [fk, weight] of bodyFontKeyFreq.entries()) {
    if (weight > maxBodyKeyWeight) {
      maxBodyKeyWeight = weight;
      dominantBodyFontKey = fk;
    }
  }

  let bodySansChars = 0;
  let bodyTotalChars = 0;
  for (const bl of bodyLines) {
    bodyTotalChars += bl.text.length;
    if (bl.isSans) bodySansChars += bl.text.length;
  }
  const bodyIsSans = bodyTotalChars > 0 && bodySansChars / bodyTotalChars >= 0.5;

  const bodyWidths = bodyLines.map((l) => l.xRight - l.xLeft).sort((a, b) => a - b);
  const typicalBodyWidth =
    bodyWidths.length > 0
      ? bodyWidths[Math.floor(bodyWidths.length * 0.7)]
      : pageWidth * 0.65;

  const lineSteps: number[] = [];
  for (let i = 1; i < orderedLines.length; i++) {
    const a = orderedLines[i - 1];
    const b = orderedLines[i];
    if (a.column === b.column && a.bandIndex === b.bandIndex) {
      const step = a.yPdf - b.yPdf;
      if (step > 4 && step < medianFont * 2.4) {
        lineSteps.push(step);
      }
    }
  }
  lineSteps.sort((a, b) => a - b);
  const medianLineStep =
    lineSteps.length > 0 ? lineSteps[Math.floor(lineSteps.length * 0.5)] : medianFont * 1.25;

  const attachedCaptions = new Set(
    enrichedFigures
      .map((f) => f.caption?.trim().toLowerCase())
      .filter((c): c is string => Boolean(c && c.length >= 8))
  );

  const shadedBoxes = options?.shadedBoxes ?? [];
  const shadedBoxGroupIds = new Map<ReflowShadedBox, string>();
  shadedBoxes.forEach((box, idx) => {
    shadedBoxGroupIds.set(box, `p${pageNumber}-callout-${idx}`);
  });

  // Restore vector bullet dots (tiny filled circles/squares aligned left of non-suppressed lines)
  const bulletDots = (options?.bulletDots ?? []).filter((dot) => {
    if (suppressedRects.some((r) => rectCenterInRect(dot, r, 4))) return false;
    return true;
  });
  if (bulletDots.length > 0 && orderedLines.length > 0) {
    for (const dot of bulletDots) {
      const dotMidY = (dot.y1 + dot.y2) * 0.5;
      let bestLineIdx = -1;
      let bestScore = Infinity;
      for (let li = 0; li < orderedLines.length; li++) {
        const line = orderedLines[li];
        const dx = line.xLeft - dot.x2;
        if (dx < -2.5 || dx > 26) continue;
        const dy = Math.abs(dotMidY - (line.yPdf + line.fontSize * 0.35));
        if (dy > Math.max(6, line.fontSize * 0.72)) continue;
        if (isBulletOrNumberedList(line.text)) continue;
        const matchedBox = findMatchingShadedBox(line, pageHeight, shadedBoxes);
        if (matchedBox?.kind === 'heading-banner') continue;
        const score = dy * 2 + Math.max(0, dx) * 0.25;
        if (score < bestScore) {
          bestScore = score;
          bestLineIdx = li;
        }
      }
      if (bestLineIdx !== -1) {
        const target = orderedLines[bestLineIdx];
        const dotColor = dot.fillHex && !isNeutralBodyColor(dot.fillHex) ? dot.fillHex : undefined;
        target.text = `• ${target.text}`;
        target.runs = normalizeInlineRuns([
          { text: '• ', sans: true, ...(dotColor ? { colorHex: dotColor } : undefined) },
          ...target.runs,
        ]);
      }
    }
  }

  const classifyHeadingLine = (
    idx: number
  ): {
    headingLevel: 1 | 2 | 3;
    headingStyle: ReflowHeadingStyle;
    accentColor?: string;
    isSansHeading: boolean;
  } | null => {
    const candidate = orderedLines[idx];
    if (!candidate) return null;
    if (attachedCaptions.has(candidate.text.trim().toLowerCase())) return null;

    const matchedBox = findMatchingShadedBox(candidate, pageHeight, shadedBoxes);
    const inBannerBox = matchedBox?.kind === 'heading-banner';
    const ratio = candidate.fontSize / Math.max(6, medianFont);
    const prevOrdered = idx > 0 ? orderedLines[idx - 1] : null;
    const nextOrdered = idx + 1 < orderedLines.length ? orderedLines[idx + 1] : null;

    const prevGap =
      prevOrdered &&
      prevOrdered.column === candidate.column &&
      prevOrdered.bandIndex === candidate.bandIndex
        ? prevOrdered.yPdf - candidate.yPdf
        : Infinity;
    const lineWidth = candidate.xRight - candidate.xLeft;
    const wordCount = candidate.text.split(/\s+/).filter(Boolean).length;

    const hasDistinctSubheadingFont =
      (Boolean(dominantBodyFontKey) &&
        Boolean(candidate.dominantFontKey) &&
        candidate.dominantFontKey !== dominantBodyFontKey &&
        !candidate.isItalic) ||
      (!bodyIsSans && candidate.isSans && !candidate.isItalic);

    const precededByBreak =
      !prevOrdered ||
      prevOrdered.column !== candidate.column ||
      prevOrdered.bandIndex !== candidate.bandIndex ||
      prevGap > medianLineStep * 1.18 ||
      /[.?!:"”]$/.test(prevOrdered.text) ||
      prevOrdered.xLeft - candidate.xLeft >= 6;

    const nextIsListStart = Boolean(nextOrdered && isBulletOrNumberedList(nextOrdered.text));
    const followedByBodyStart =
      Boolean(nextOrdered) &&
      nextOrdered!.column === candidate.column &&
      nextOrdered!.bandIndex === candidate.bandIndex &&
      (nextIsListStart ||
        (nextOrdered!.xRight - nextOrdered!.xLeft >= typicalBodyWidth * 0.45 &&
          /^[A-Z0-9(•●▪▸◦\[]/.test(nextOrdered!.text)));

    const nextContinuesLowercase =
      Boolean(nextOrdered) &&
      nextOrdered!.column === candidate.column &&
      nextOrdered!.bandIndex === candidate.bandIndex &&
      /^[a-z,;)]/.test(nextOrdered!.text) &&
      !nextOrdered!.isBold;

    const prevContinuesMidSentence =
      Boolean(prevOrdered) &&
      prevOrdered!.column === candidate.column &&
      prevOrdered!.bandIndex === candidate.bandIndex &&
      prevGap <= medianLineStep * 1.22 &&
      !/[.?!:"”)]$/.test(prevOrdered!.text) &&
      !isBulletOrNumberedList(prevOrdered!.text);

    const looksLikeBoldHeading =
      candidate.isBold &&
      !/[.;,]$/.test(candidate.text) &&
      !nextContinuesLowercase &&
      ((ratio >= 0.94 &&
        candidate.text.length <= 92 &&
        !(prevContinuesMidSentence && /^[a-z]/.test(candidate.text))) ||
        (ratio >= 0.8 &&
          candidate.text.length >= 3 &&
          candidate.text.length <= 84 &&
          wordCount <= 10 &&
          /^[A-Z0-9]/.test(candidate.text) &&
          precededByBreak));

    const maxStandaloneWidth =
      hasDistinctSubheadingFont || candidate.isBold || nextIsListStart
        ? typicalBodyWidth * 0.86
        : typicalBodyWidth * 0.65;
    const maxStandaloneWords =
      hasDistinctSubheadingFont || candidate.isBold || nextIsListStart ? 9 : 6;

    const looksLikeStandaloneSubheading =
      ratio >= 0.8 &&
      ratio < 1.18 &&
      candidate.text.length >= 3 &&
      candidate.text.length <= 72 &&
      wordCount <= maxStandaloneWords &&
      lineWidth < maxStandaloneWidth &&
      /^[A-Z0-9]/.test(candidate.text) &&
      !/[.,;:?!]$/.test(candidate.text) &&
      precededByBreak &&
      !nextContinuesLowercase &&
      (hasDistinctSubheadingFont || followedByBodyStart);

    const looksLikeColoredHeading =
      Boolean(candidate.dominantColorHex) &&
      candidate.text.length <= 80 &&
      wordCount <= 9 &&
      !/[.;,]$/.test(candidate.text) &&
      precededByBreak;

    const looksLikeKeyValue = Boolean(matchClinicalKeyValueLine(candidate));
    const looksLikeHeading =
      inBannerBox ||
      (!isBulletOrNumberedList(candidate.text) &&
        !looksLikeKeyValue &&
        candidate.text.length <= 135 &&
        (ratio >= 1.18 ||
          looksLikeBoldHeading ||
          isAllCapsHeading(candidate.text) ||
          looksLikeColoredHeading ||
          looksLikeStandaloneSubheading));

    if (!looksLikeHeading) return null;

    const headingLevel: 1 | 2 | 3 =
      ratio >= 1.44 || (candidate.columnIndex === -1 && ratio >= 1.24)
        ? 1
        : inBannerBox || ratio >= 1.16 || Boolean(candidate.dominantColorHex)
        ? 2
        : 3;
    const headingStyle: ReflowHeadingStyle = inBannerBox
      ? 'banner'
      : headingLevel === 1
      ? 'underline'
      : isAllCapsHeading(candidate.text)
      ? 'kicker'
      : 'plain';

    return {
      headingLevel,
      headingStyle,
      accentColor: inBannerBox ? matchedBox?.fillHex : candidate.dominantColorHex,
      isSansHeading: candidate.isSans || inBannerBox || headingLevel <= 2,
    };
  };

  const textBlocks: ReflowBlock[] = [];
  let paraBuffer: ReflowLine[] = [];
  let paraCalloutBox: ReflowShadedBox | undefined;
  let blockSeq = 0;
  let listIndentStack: Array<{ xLeft: number; markerGroup: ListMarkerGroup }> = [];
  let lastListContextKey = '';

  const flushParagraph = () => {
    if (paraBuffer.length === 0) return;
    const text = joinReflowLines(paraBuffer.map((l) => l.text));
    if (text && !attachedCaptions.has(text.trim().toLowerCase())) {
      const first = paraBuffer[0];
      const hasBoxCallout = Boolean(paraCalloutBox && paraCalloutBox.kind === 'callout-box');
      const kind: ReflowBlockKind =
        hasBoxCallout || isCalloutPrefix(text) ? 'callout' : 'paragraph';
      textBlocks.push({
        id: `p${pageNumber}-b${blockSeq++}`,
        pageNumber,
        kind,
        calloutGroupId: hasBoxCallout ? shadedBoxGroupIds.get(paraCalloutBox!) : undefined,
        calloutColor: hasBoxCallout ? paraCalloutBox?.fillHex : undefined,
        columnIndex: first.columnIndex,
        text,
        runs: mergeLineRuns(paraBuffer),
        yFraction: first.yFraction,
      });
    }
    paraBuffer = [];
    paraCalloutBox = undefined;
  };

  for (let i = 0; i < orderedLines.length; i++) {
    const line = orderedLines[i];
    if (attachedCaptions.has(line.text.trim().toLowerCase())) {
      flushParagraph();
      continue;
    }

    const matchedBox = findMatchingShadedBox(line, pageHeight, shadedBoxes);
    const inCalloutBox = matchedBox?.kind === 'callout-box' ? matchedBox : undefined;
    const prev = paraBuffer[paraBuffer.length - 1];

    const headingMeta = classifyHeadingLine(i);
    if (headingMeta) {
      flushParagraph();
      listIndentStack = [];
      textBlocks.push({
        id: `p${pageNumber}-b${blockSeq++}`,
        pageNumber,
        kind: 'heading',
        headingLevel: headingMeta.headingLevel,
        headingStyle: headingMeta.headingStyle,
        accentColor: headingMeta.accentColor,
        isSansHeading: headingMeta.isSansHeading,
        calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : undefined,
        calloutColor: inCalloutBox?.fillHex,
        columnIndex: line.columnIndex,
        text: line.text,
        runs: line.runs,
        yFraction: line.yFraction,
      });
      continue;
    }

    // Structured clinical handbook key-value row (e.g. Dose:, SE:, CI:, Onset:, Duration:)
    const keyValueMatch = matchClinicalKeyValueLine(line);
    if (keyValueMatch) {
      flushParagraph();
      const ctxKey = `${line.column}:${line.bandIndex}`;
      if (lastListContextKey !== ctxKey) {
        listIndentStack = [];
        lastListContextKey = ctxKey;
      }
      const indentTol = Math.max(8, line.fontSize * 0.72);
      const kvLevel: 0 | 1 | 2 =
        listIndentStack.length >= 2 && line.xLeft >= listIndentStack[1].xLeft - 4
          ? 2
          : listIndentStack.length >= 1 && line.xLeft - listIndentStack[0].xLeft >= indentTol
          ? 1
          : 0;

      const kvLines: ReflowLine[] = [line];
      while (i + 1 < orderedLines.length) {
        const nxt = orderedLines[i + 1];
        const prevItem = kvLines[kvLines.length - 1];
        const vGap = Math.abs(prevItem.yPdf - nxt.yPdf);
        const nxtRatio = nxt.fontSize / Math.max(6, medianFont);
        const nxtBox = findMatchingShadedBox(nxt, pageHeight, shadedBoxes);
        const nxtCalloutBox = nxtBox?.kind === 'callout-box' ? nxtBox : undefined;
        const nxtIsHeading = Boolean(classifyHeadingLine(i + 1));
        const prevEndedSentence = /[.?!:"”)]$/.test(prevItem.text);
        const paragraphGapAfterRow =
          prevEndedSentence &&
          vGap > Math.max(line.fontSize * 1.45, medianLineStep * 1.32) &&
          nxt.xLeft <= line.xLeft + 4 &&
          /^[A-Z0-9(\[]/.test(nxt.text);
        if (
          nxt.column === line.column &&
          nxt.bandIndex === line.bandIndex &&
          nxtCalloutBox === inCalloutBox &&
          nxtBox?.kind !== 'heading-banner' &&
          !isBulletOrNumberedList(nxt.text) &&
          !matchClinicalKeyValueLine(nxt) &&
          !isCalloutPrefix(nxt.text) &&
          !nxtIsHeading &&
          !paragraphGapAfterRow &&
          nxtRatio < 1.18 &&
          vGap <= line.fontSize * 1.85 &&
          nxt.xLeft >= line.xLeft - 8
        ) {
          kvLines.push(nxt);
          i++;
        } else {
          break;
        }
      }
      const joinedKvText = joinReflowLines(kvLines.map((l) => l.text));
      textBlocks.push({
        id: `p${pageNumber}-b${blockSeq++}`,
        pageNumber,
        kind: 'list-item',
        listLevel: kvLevel,
        keyValueLabel: keyValueMatch.label,
        calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : undefined,
        calloutColor: inCalloutBox?.fillHex,
        columnIndex: line.columnIndex,
        text: joinedKvText,
        runs: mergeLineRuns(kvLines),
        yFraction: line.yFraction,
      });
      continue;
    }

    // Bulleted / numbered list item (supports 1. -> a) / • nested sub-indentation)
    if (isBulletOrNumberedList(line.text)) {
      flushParagraph();
      const ctxKey = `${line.column}:${line.bandIndex}`;
      if (lastListContextKey !== ctxKey) {
        listIndentStack = [];
        lastListContextKey = ctxKey;
      }

      const itemLines: ReflowLine[] = [line];
      while (i + 1 < orderedLines.length) {
        const nxt = orderedLines[i + 1];
        const prevItem = itemLines[itemLines.length - 1];
        const vGap = Math.abs(prevItem.yPdf - nxt.yPdf);
        const nxtRatio = nxt.fontSize / Math.max(6, medianFont);
        const nxtBox = findMatchingShadedBox(nxt, pageHeight, shadedBoxes);
        const nxtCalloutBox = nxtBox?.kind === 'callout-box' ? nxtBox : undefined;
        const nxtIsHeading = Boolean(classifyHeadingLine(i + 1));
        const prevEndedSentence = /[.?!:"”)]$/.test(prevItem.text);
        const paragraphGapAfterBullet =
          prevEndedSentence &&
          vGap > Math.max(line.fontSize * 1.45, medianLineStep * 1.32) &&
          nxt.xLeft <= line.xLeft + 4 &&
          /^[A-Z0-9(\[]/.test(nxt.text);
        if (
          nxt.column === line.column &&
          nxt.bandIndex === line.bandIndex &&
          nxtCalloutBox === inCalloutBox &&
          nxtBox?.kind !== 'heading-banner' &&
          !isBulletOrNumberedList(nxt.text) &&
          !matchClinicalKeyValueLine(nxt) &&
          !isCalloutPrefix(nxt.text) &&
          !nxtIsHeading &&
          !paragraphGapAfterBullet &&
          nxtRatio < 1.18 &&
          vGap <= line.fontSize * 1.85 &&
          nxt.xLeft >= line.xLeft - 8
        ) {
          itemLines.push(nxt);
          i++;
        } else {
          break;
        }
      }
      const joinedText = joinReflowLines(itemLines.map((l) => l.text));
      const { marker } = splitListMarker(joinedText);
      const markerGroup = classifyListMarkerGroup(marker);
      const indentTol = Math.max(7.5, line.fontSize * 0.68);

      let listLevel: 0 | 1 | 2 = 0;
      if (listIndentStack.length === 0) {
        listIndentStack.push({ xLeft: line.xLeft, markerGroup });
        listLevel = 0;
      } else {
        const top = listIndentStack[listIndentStack.length - 1];
        const isFurtherIndented = line.xLeft - top.xLeft >= indentTol;
        const isSemanticSubUnderNumberOrPrimary =
          listIndentStack.length === 1 &&
          ((top.markerGroup === 'number' &&
            (markerGroup === 'alpha' || markerGroup === 'bullet-primary' || markerGroup === 'bullet-sub')) ||
            (top.markerGroup === 'bullet-primary' &&
              (markerGroup === 'bullet-sub' || markerGroup === 'alpha'))) &&
          line.xLeft >= top.xLeft + 3.5;

        if (isFurtherIndented || isSemanticSubUnderNumberOrPrimary) {
          if (listIndentStack.length < 3) {
            listIndentStack.push({ xLeft: line.xLeft, markerGroup });
          } else {
            listIndentStack[2] = { xLeft: line.xLeft, markerGroup };
          }
          listLevel = Math.min(2, listIndentStack.length - 1) as 0 | 1 | 2;
        } else {
          // Match or pop back to an ancestor indentation level
          let matchedIdx = -1;
          for (let s = listIndentStack.length - 1; s >= 0; s--) {
            if (Math.abs(line.xLeft - listIndentStack[s].xLeft) < indentTol) {
              matchedIdx = s;
              break;
            }
          }
          if (matchedIdx >= 0) {
            listIndentStack = listIndentStack.slice(0, matchedIdx + 1);
            listIndentStack[matchedIdx] = { xLeft: line.xLeft, markerGroup };
            listLevel = Math.min(2, matchedIdx) as 0 | 1 | 2;
          } else if (line.xLeft < listIndentStack[0].xLeft) {
            listIndentStack = [{ xLeft: line.xLeft, markerGroup }];
            listLevel = 0;
          } else {
            listIndentStack = [{ xLeft: line.xLeft, markerGroup }];
            listLevel = 0;
          }
        }
      }

      textBlocks.push({
        id: `p${pageNumber}-b${blockSeq++}`,
        pageNumber,
        kind: 'list-item',
        listMarker: marker,
        listLevel,
        calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : undefined,
        calloutColor: inCalloutBox?.fillHex,
        columnIndex: line.columnIndex,
        text: joinedText,
        runs: mergeLineRuns(itemLines),
        yFraction: line.yFraction,
      });
      continue;
    }

    // Check paragraph boundary (column/band change, callout box change, large gap, indent, or short line end)
    if (paraBuffer.length === 0) {
      listIndentStack = [];
    }
    if (prev) {
      const vGap = Math.abs(prev.yPdf - line.yPdf);
      const colChanged = prev.column !== line.column || prev.bandIndex !== line.bandIndex;
      const boxChanged = paraCalloutBox !== inCalloutBox;
      const largeGap = vGap > Math.max(prev.fontSize, line.fontSize) * 1.65;
      const indentBreak =
        line.xLeft - prev.xLeft > line.fontSize * 0.85 &&
        /[.?!:"”]$/.test(prev.text);
      const prevShortLineEnded =
        prev.xRight - prev.xLeft < typicalBodyWidth * 0.72 &&
        /[.?!:"”]$/.test(prev.text) &&
        /^[A-Z0-9(\[]/.test(line.text);

      // Carry hyphenated / mid-sentence lines cleanly across a column break when no heading separates them
      const carriesAcrossColumn =
        colChanged &&
        prev.bandIndex === line.bandIndex &&
        !boxChanged &&
        ((/[a-z]{2,}-$/.test(prev.text) && /^[a-z]/.test(line.text)) ||
          (!/[.?!:"”]$/.test(prev.text) && /^[a-z(,;]/.test(line.text)));

      if ((colChanged && !carriesAcrossColumn) || boxChanged || largeGap || indentBreak || prevShortLineEnded) {
        flushParagraph();
      }
    }

    if (paraBuffer.length === 0) {
      paraCalloutBox = inCalloutBox;
    }
    paraBuffer.push(line);
  }

  flushParagraph();

  // Annotate subtle cross-page sentence continuity hints
  if (textBlocks.length > 0) {
    const firstText = textBlocks.find((b) => b.kind === 'paragraph' || b.kind === 'list-item');
    if (firstText && /^[a-z,;)]/.test(firstText.text)) {
      firstText.startsMidSentence = true;
    }
    for (let k = textBlocks.length - 1; k >= 0; k--) {
      const b = textBlocks[k];
      if (b.kind === 'paragraph' || b.kind === 'list-item') {
        if (/[a-zA-Z,;:\-–—]$/.test(b.text) && !/[.?!:"”)]$/.test(b.text)) {
          b.endsMidSentence = true;
          if (/[a-z]{2,}-$/.test(b.text)) {
            b.endsWithHyphen = true;
          }
        }
        break;
      }
    }
  }

  if (enrichedFigures.length === 0) {
    return textBlocks;
  }

  const figureBlocks: ReflowBlock[] = enrichedFigures.map((fig, idx) => {
    const blockKind: 'figure' | 'table' = fig.kind === 'table' ? 'table' : 'figure';
    const mediaKind: ReflowMediaKind =
      fig.kind === 'table' ? 'table' : fig.kind === 'equation' ? 'equation' : 'figure';
    const isEquation = Boolean(fig.isEquation || fig.kind === 'equation') && blockKind !== 'table';
    let figCol = -1;
    if (fig.pdfRect && gutters.length > 0) {
      const figWidth = fig.pdfRect.x2 - fig.pdfRect.x1;
      if (figWidth < pageWidth * 0.58) {
        const figMidX = (fig.pdfRect.x1 + fig.pdfRect.x2) * 0.5;
        figCol = resolveColumnIndexForX(figMidX, gutters);
      }
    }
    const headerSourceRows = fig.tableData?.headerRows ?? (fig.tableData?.headers ? [fig.tableData.headers] : []);
    const tableText = fig.tableData
      ? [
          fig.tableData.caption,
          ...(fig.tableData.hasHeaderRow
            ? headerSourceRows.map((hr) => hr.map((c) => c.text).join(' | '))
            : []),
          ...fig.tableData.rows.map((r) => r.map((c) => c.text).join(' | ')),
        ]
          .filter(Boolean)
          .join('\n')
      : undefined;
    const hasImagePreview = Boolean(fig.dataUrl && fig.dataUrl.length > 0);
    return {
      id: `p${pageNumber}-${blockKind}-${idx}`,
      pageNumber,
      kind: blockKind,
      columnIndex: figCol,
      text:
        tableText ||
        fig.caption ||
        (blockKind === 'table' ? `Table on page ${pageNumber}` : `Figure on page ${pageNumber}`),
      yFraction: Math.max(0, Math.min(1, fig.yFraction)),
      ...(fig.tableData ? { tableData: fig.tableData } : undefined),
      ...(hasImagePreview || !fig.tableData
        ? {
            figure: {
              id: fig.id,
              pageNumber: fig.pageNumber,
              kind: mediaKind,
              yFraction: fig.yFraction,
              width: fig.width,
              height: fig.height,
              dataUrl: fig.dataUrl,
              caption: fig.caption,
              pdfRect: fig.pdfRect,
              suppressText: fig.suppressText,
              hasRasterPhoto: fig.hasRasterPhoto,
              isEquation,
            },
          }
        : undefined),
    };
  });

  if (textBlocks.length === 0) {
    return figureBlocks;
  }

  // Column-aware interleaving: pair each figure with text in its matching column (when multi-column)
  // before falling back to natural vertical reading order.
  const figHostCalloutGroupIds = new Map<ReflowBlock, string>();
  for (const fb of figureBlocks) {
    const fRect = fb.figure?.pdfRect;
    if (!fRect) continue;
    const hostBox = shadedBoxes.find(
      (sb) => sb.kind === 'callout-box' && rectCenterInRect(fRect, sb, 4)
    );
    if (hostBox) {
      const gid = shadedBoxGroupIds.get(hostBox);
      if (gid) figHostCalloutGroupIds.set(fb, gid);
    }
  }

  const remainingFigs = [...figureBlocks].sort((a, b) => {
    const colA = a.columnIndex ?? -1;
    const colB = b.columnIndex ?? -1;
    if (colA !== colB) return colA - colB;
    return a.yFraction - b.yFraction;
  });

  const combined: ReflowBlock[] = [];
  const seenCalloutGroupIds = new Set<string>();
  let lastCalloutGroupId: string | undefined;
  for (const tb of textBlocks) {
    const tbCol = tb.columnIndex ?? -1;
    // Keep multi-paragraph callout cards contiguous: never flush an inset figure before or mid-callout
    const continuingCalloutGroup = Boolean(
      tb.calloutGroupId && tb.calloutGroupId === lastCalloutGroupId
    );
    if (!continuingCalloutGroup) {
      while (remainingFigs.length > 0) {
        const nextFig = remainingFigs[0];
        const hostGroupId = figHostCalloutGroupIds.get(nextFig);
        if (hostGroupId && tb.calloutGroupId === hostGroupId) {
          break;
        }
        const figCol = nextFig.columnIndex ?? -1;
        const hostCalloutCompleted = Boolean(hostGroupId && seenCalloutGroupIds.has(hostGroupId));
        const sameColAndBefore =
          (figCol === -1 || tbCol === -1 || figCol === tbCol) &&
          (nextFig.yFraction <= tb.yFraction || hostCalloutCompleted);
        const earlierCol = figCol !== -1 && tbCol !== -1 && figCol < tbCol;
        if (sameColAndBefore || earlierCol) {
          combined.push(remainingFigs.shift()!);
        } else {
          break;
        }
      }
    }
    combined.push(tb);
    if (tb.calloutGroupId) seenCalloutGroupIds.add(tb.calloutGroupId);
    lastCalloutGroupId = tb.calloutGroupId;
  }
  while (remainingFigs.length > 0) {
    combined.push(remainingFigs.shift()!);
  }

  return combined;
}

// ---------------------------------------------------------------------------
// Bidirectional Reading Mode <-> Page View Annotation Helpers
// ---------------------------------------------------------------------------

function normalizeAlphaNum(text: string): { norm: string; toOrig: number[] } {
  let norm = '';
  const toOrig: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i].toLowerCase();
    if (/[a-z0-9]/.test(ch)) {
      norm += ch;
      toOrig.push(i);
    }
  }
  return { norm, toOrig };
}

/**
 * Aligns a text selection made inside Reading Mode back to exact per-line PDF bounding boxes
 * (`PdfRect[]` in bottom-left PDF user space), proportionally slicing partial start/end spans.
 * Enables full two-way sync so Reading Mode highlights render accurately in Page View & Save PDF.
 */
export function matchSelectedTextToPdfRects(
  page: PositionedPageInput,
  selectedText: string,
  contextText?: string
): ReflowPdfRect[] {
  const { pageWidth, pageHeight, spans } = page;
  if (pageWidth <= 0 || pageHeight <= 0 || spans.length === 0) return [];

  const cleanNeedle = normalizePdfTextLigatures(selectedText).trim();
  const { norm: normNeedle } = normalizeAlphaNum(cleanNeedle);
  if (normNeedle.length < 2) return [];

  const validSpans = spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0);
  const { lines: orderedLines } = buildOrderedLinesForPage(validSpans, pageWidth, pageHeight);
  if (orderedLines.length === 0) return [];

  interface CharCoordRef {
    lineIdx: number;
    span: PositionedSpan;
    charIdxInSpan: number;
    spanTextLen: number;
  }

  let normStream = '';
  const normRefs: CharCoordRef[] = [];

  for (let lineIdx = 0; lineIdx < orderedLines.length; lineIdx++) {
    const line = orderedLines[lineIdx];
    const sortedLineSpans = [...line.spans].sort((a, b) => a.x - b.x);
    for (const sp of sortedLineSpans) {
      const spText = normalizePdfTextLigatures(sp.str);
      const spanTextLen = Math.max(1, spText.length);
      for (let c = 0; c < spText.length; c++) {
        const ch = spText[c].toLowerCase();
        if (/[a-z0-9]/.test(ch)) {
          normStream += ch;
          normRefs.push({
            lineIdx,
            span: sp,
            charIdxInSpan: c,
            spanTextLen,
          });
        }
      }
    }
  }

  if (normStream.length < normNeedle.length) return [];

  const matches: number[] = [];
  let searchFrom = 0;
  while (searchFrom <= normStream.length - normNeedle.length) {
    const idx = normStream.indexOf(normNeedle, searchFrom);
    if (idx === -1) break;
    matches.push(idx);
    searchFrom = idx + 1;
  }

  if (matches.length === 0) return [];

  let chosenIdx = matches[0];
  if (matches.length > 1 && contextText) {
    const { norm: normContext } = normalizeAlphaNum(normalizePdfTextLigatures(contextText));
    if (normContext.length >= normNeedle.length) {
      let bestScore = -1;
      for (const mIdx of matches) {
        const winStart = Math.max(0, mIdx - 60);
        const winEnd = Math.min(normStream.length, mIdx + normNeedle.length + 60);
        const windowStr = normStream.slice(winStart, winEnd);
        let score = 0;
        const step = Math.max(4, Math.floor(normContext.length / 10));
        for (let k = 0; k + 8 <= normContext.length; k += step) {
          const gram = normContext.slice(k, k + 8);
          if (windowStr.includes(gram)) score++;
        }
        if (score > bestScore) {
          bestScore = score;
          chosenIdx = mIdx;
        }
      }
    }
  }

  const matchedRefs = normRefs.slice(chosenIdx, chosenIdx + normNeedle.length);
  if (matchedRefs.length === 0) return [];

  const byLine = new Map<
    number,
    Map<PositionedSpan, { minChar: number; maxChar: number; spanTextLen: number }>
  >();

  for (const ref of matchedRefs) {
    let lineMap = byLine.get(ref.lineIdx);
    if (!lineMap) {
      lineMap = new Map();
      byLine.set(ref.lineIdx, lineMap);
    }
    const existing = lineMap.get(ref.span);
    if (existing) {
      existing.minChar = Math.min(existing.minChar, ref.charIdxInSpan);
      existing.maxChar = Math.max(existing.maxChar, ref.charIdxInSpan);
    } else {
      lineMap.set(ref.span, {
        minChar: ref.charIdxInSpan,
        maxChar: ref.charIdxInSpan,
        spanTextLen: ref.spanTextLen,
      });
    }
  }

  const rects: ReflowPdfRect[] = [];
  const sortedLineIndices = Array.from(byLine.keys()).sort((a, b) => a - b);

  for (const lineIdx of sortedLineIndices) {
    const spanMap = byLine.get(lineIdx)!;
    let x1 = Infinity;
    let x2 = -Infinity;
    let y1 = Infinity;
    let y2 = -Infinity;

    for (const [sp, range] of spanMap.entries()) {
      const spW = getEffectiveSpanWidth(sp, range.spanTextLen);
      const fracStart = Math.max(0, Math.min(1, range.minChar / range.spanTextLen));
      const fracEnd = Math.max(fracStart, Math.min(1, (range.maxChar + 1) / range.spanTextLen));
      const sx1 = sp.x + fracStart * spW;
      const sx2 = sp.x + fracEnd * spW;
      const sy1 = sp.y - sp.fontSize * 0.22;
      const sy2 = sp.y + sp.fontSize * 0.92;

      x1 = Math.min(x1, sx1);
      x2 = Math.max(x2, sx2);
      y1 = Math.min(y1, sy1);
      y2 = Math.max(y2, sy2);
    }

    if (Number.isFinite(x1) && Number.isFinite(x2) && x2 > x1) {
      rects.push(clampRect({ x1, y1, x2, y2 }, pageWidth, pageHeight));
    }
  }

  return rects;
}

/**
 * Resolves the underlying text of rect-only annotations (such as pre-existing embedded PDF
 * highlights or Page View drag highlights) from positioned spans so they display inline in Reading Mode.
 */
export function extractTextForPositionedRects(
  page: PositionedPageInput,
  rects: ReflowPdfRect[]
): string {
  if (!rects || rects.length === 0 || page.spans.length === 0) return '';
  const hitPieces: Array<{ y: number; x: number; text: string }> = [];

  for (const sp of page.spans) {
    const text = normalizePdfTextLigatures(sp.str);
    if (!text.trim()) continue;
    const spW = getEffectiveSpanWidth(sp, text.length);
    const spX1 = sp.x;
    const spX2 = sp.x + spW;
    const spY1 = sp.y - sp.fontSize * 0.2;
    const spY2 = sp.y + sp.fontSize * 0.9;
    const spMidY = (spY1 + spY2) * 0.5;

    for (const rc of rects) {
      if (spMidY < rc.y1 - 2 || spMidY > rc.y2 + 2) continue;
      const ox1 = Math.max(spX1, rc.x1);
      const ox2 = Math.min(spX2, rc.x2);
      if (ox2 - ox1 <= Math.min(3, spW * 0.2)) continue;

      const fracStart = Math.max(0, Math.min(1, (ox1 - spX1) / Math.max(1, spW)));
      const fracEnd = Math.max(fracStart, Math.min(1, (ox2 - spX1) / Math.max(1, spW)));
      const cStart = Math.floor(fracStart * text.length);
      const cEnd = Math.ceil(fracEnd * text.length);
      const slice = text.slice(cStart, cEnd).trim();
      if (slice) {
        hitPieces.push({ y: sp.y, x: ox1, text: slice });
        break;
      }
    }
  }

  if (hitPieces.length === 0) return '';
  hitPieces.sort((a, b) => (Math.abs(a.y - b.y) > 4 ? b.y - a.y : a.x - b.x));
  return hitPieces
    .map((p) => p.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits a block's styled inline runs against active page annotations (highlights, underlines, notes)
 * so Reading Mode renders inline marks while preserving bold/italic/sup/sub/color typography cleanly.
 * Uses optional block yFraction & PDF annotation rects to disambiguate short repeated phrases.
 */
export function segmentRunsWithAnnotations(
  runs: ReflowInlineSpan[],
  annotations: ReflowInlineAnnotation[],
  options?: { blockYFraction?: number; pageHeight?: number }
): AnnotatedReflowSegment[] {
  if (runs.length === 0) return [];
  const activeAnnots = annotations.filter(
    (a) =>
      (a.kind === 'highlight' || a.kind === 'underline' || a.kind === 'note') &&
      Boolean(a.selectedText && a.selectedText.trim().length >= 2)
  );
  if (activeAnnots.length === 0) {
    return runs.map((r) => ({
      text: r.text,
      bold: r.bold,
      italic: r.italic,
      sup: r.sup,
      sub: r.sub,
      sans: r.sans,
      colorHex: r.colorHex,
    }));
  }

  let fullText = '';
  const charBold: boolean[] = [];
  const charItalic: boolean[] = [];
  const charSup: boolean[] = [];
  const charSub: boolean[] = [];
  const charSans: boolean[] = [];
  const charColor: Array<string | undefined> = [];
  for (const r of runs) {
    if (!r.text) continue;
    for (let i = 0; i < r.text.length; i++) {
      fullText += r.text[i];
      charBold.push(Boolean(r.bold));
      charItalic.push(Boolean(r.italic));
      charSup.push(Boolean(r.sup));
      charSub.push(Boolean(r.sub));
      charSans.push(Boolean(r.sans));
      charColor.push(r.colorHex);
    }
  }
  if (!fullText) return [];

  const lowerFull = fullText.toLowerCase();
  const { norm: normFull, toOrig } = normalizeAlphaNum(fullText);
  const charAnn: Array<ReflowInlineAnnotation | undefined> = new Array(fullText.length);
  const annEndPos = new Map<string, number>();

  for (const ann of activeAnnots) {
    // If annotation has bounding rects and block coordinates are known, skip blocks clearly far away vertically
    if (
      options?.blockYFraction !== undefined &&
      options?.pageHeight &&
      options.pageHeight > 0 &&
      ann.rects &&
      ann.rects.length > 0
    ) {
      const minRectYFrac = Math.min(
        ...ann.rects.map((rc) => Math.max(0, Math.min(1, 1 - rc.y2 / options.pageHeight!)))
      );
      const maxRectYFrac = Math.max(
        ...ann.rects.map((rc) => Math.max(0, Math.min(1, 1 - rc.y1 / options.pageHeight!)))
      );
      if (
        options.blockYFraction < minRectYFrac - 0.16 ||
        options.blockYFraction > maxRectYFrac + 0.16
      ) {
        continue;
      }
    }

    const needleRaw = normalizePdfTextLigatures(ann.selectedText ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    if (needleRaw.length < 2) continue;

    let matchStart = -1;
    let matchEnd = -1;

    const exactIdx = lowerFull.indexOf(needleRaw.toLowerCase());
    if (exactIdx !== -1) {
      matchStart = exactIdx;
      matchEnd = exactIdx + needleRaw.length;
    } else {
      const { norm: normNeedle } = normalizeAlphaNum(needleRaw);
      if (normNeedle.length >= 2) {
        const normIdx = normFull.indexOf(normNeedle);
        if (normIdx !== -1) {
          matchStart = toOrig[normIdx];
          matchEnd = toOrig[normIdx + normNeedle.length - 1] + 1;
        } else if (normFull.length >= 12 && normNeedle.includes(normFull)) {
          matchStart = 0;
          matchEnd = fullText.length;
        }
      }
    }

    if (matchStart >= 0 && matchEnd > matchStart) {
      for (let pos = matchStart; pos < matchEnd && pos < fullText.length; pos++) {
        charAnn[pos] = ann;
      }
      annEndPos.set(ann.id, Math.min(fullText.length - 1, matchEnd - 1));
    }
  }

  const segments: AnnotatedReflowSegment[] = [];
  for (let i = 0; i < fullText.length; i++) {
    const bold = charBold[i] || undefined;
    const italic = charItalic[i] || undefined;
    const sup = charSup[i] || undefined;
    const sub = charSub[i] || undefined;
    const sans = charSans[i] || undefined;
    const colorHex = charColor[i];
    const ann = charAnn[i];
    const prev = segments[segments.length - 1];

    if (
      prev &&
      Boolean(prev.bold) === Boolean(bold) &&
      Boolean(prev.italic) === Boolean(italic) &&
      Boolean(prev.sup) === Boolean(sup) &&
      Boolean(prev.sub) === Boolean(sub) &&
      Boolean(prev.sans) === Boolean(sans) &&
      (prev.colorHex ?? '') === (colorHex ?? '') &&
      prev.annotation?.id === ann?.id &&
      !prev.showNoteIcon
    ) {
      prev.text += fullText[i];
    } else {
      segments.push({
        text: fullText[i],
        bold,
        italic,
        sup,
        sub,
        sans,
        colorHex,
        annotation: ann,
      });
    }

    if (ann && ann.noteText && ann.noteText.trim().length > 0 && annEndPos.get(ann.id) === i) {
      segments[segments.length - 1].showNoteIcon = true;
    }
  }

  return segments;
}

/**
 * Determines whether two adjacent pages in Reflow Mode can stitch a split paragraph
 * into a single unbroken prose block across the page boundary.
 */
export function canStitchCrossPageParagraphs(
  prevBlocks: ReadonlyArray<ReflowBlock> | undefined,
  nextBlocks: ReadonlyArray<ReflowBlock> | undefined,
  hasOpeningTopic = false
): { tailBlock: ReflowBlock; headBlock: ReflowBlock; joinHyphenated: boolean } | null {
  if (hasOpeningTopic || !prevBlocks || !nextBlocks) return null;
  if (prevBlocks.length === 0 || nextBlocks.length === 0) return null;
  const tailBlock = prevBlocks[prevBlocks.length - 1];
  const headBlock = nextBlocks[0];
  if (
    tailBlock.kind !== 'paragraph' ||
    headBlock.kind !== 'paragraph' ||
    tailBlock.calloutGroupId ||
    headBlock.calloutGroupId ||
    !tailBlock.endsMidSentence ||
    !headBlock.startsMidSentence
  ) {
    return null;
  }
  const joinHyphenated = Boolean(
    tailBlock.endsWithHyphen && /^[a-z]/.test(headBlock.text.trimStart())
  );
  return { tailBlock, headBlock, joinHyphenated };
}

/**
 * Joins two split cross-page paragraph strings, healing end-of-page hyphenation cleanly.
 */
export function joinCrossPageParagraphText(tailText: string, headText: string): string {
  const cleanTail = tailText.trimEnd();
  const cleanHead = headText.trimStart();
  if (/[a-z]{2,}-$/.test(cleanTail) && /^[a-z]/.test(cleanHead)) {
    return `${cleanTail.slice(0, -1)}${cleanHead}`;
  }
  return `${cleanTail} ${cleanHead}`.trim();
}

/**
 * Extracts the exact sequence of visible Reflow word tokens matching `ReaderReflowView`
 * so Read Aloud & Word Glow stay aligned even for prefetched or off-window Reflow pages.
 */
export function extractReflowPageWordTokens(
  blocks: ReadonlyArray<ReflowBlock>
): Array<{
  text: string;
  blockId?: string;
  blockKind?: ReflowBlock['kind'];
  calloutGroupId?: string;
  visualLabel?: string;
  joinedWithNext?: boolean;
}> {
  const words: Array<{
    text: string;
    blockId?: string;
    blockKind?: ReflowBlock['kind'];
    calloutGroupId?: string;
    visualLabel?: string;
    joinedWithNext?: boolean;
  }> = [];
  const pushRuns = (
    runs: ReadonlyArray<ReflowInlineSpan>,
    meta: {
      blockId?: string;
      blockKind?: ReflowBlock['kind'];
      calloutGroupId?: string;
      visualLabel?: string;
    }
  ) => {
    const nonEmptyRuns = runs.filter((r) => Boolean(r.text));
    for (let rIdx = 0; rIdx < nonEmptyRuns.length; rIdx++) {
      const run = nonEmptyRuns[rIdx];
      const nextRun = nonEmptyRuns[rIdx + 1];
      const startWordIdx = words.length;
      const tokens = splitTextIntoWordTokens(run.text);
      for (const tok of tokens) {
        if (!tok.isSpace) {
          words.push({
            text: tok.text,
            ...(meta.blockId ? { blockId: meta.blockId } : undefined),
            ...(meta.blockKind ? { blockKind: meta.blockKind } : undefined),
            ...(meta.calloutGroupId ? { calloutGroupId: meta.calloutGroupId } : undefined),
            ...(meta.visualLabel ? { visualLabel: meta.visualLabel } : undefined),
          });
        }
      }
      if (
        nextRun &&
        words.length > startWordIdx &&
        !run.sup &&
        !nextRun.sup &&
        !run.sub &&
        !nextRun.sub &&
        !/\s$/.test(run.text) &&
        !/^\s/.test(nextRun.text) &&
        /[A-Za-z\u00DF-\u00FF-]$/.test(run.text) &&
        /^[A-Za-z\u00DF-\u00FF]/.test(nextRun.text)
      ) {
        words[words.length - 1].joinedWithNext = true;
      }
    }
  };

  for (const block of blocks) {
    if (block.kind === 'figure') {
      continue;
    }
    const visualLabel =
      block.tableData?.caption || block.figure?.caption || undefined;
    const meta = {
      blockId: block.id,
      blockKind: block.kind,
      calloutGroupId: block.calloutGroupId,
      visualLabel,
    };
    if (block.kind === 'table') {
      if (block.tableData) {
        if (block.tableData.hasHeaderRow) {
          const hdrRows =
            block.tableData.headerRows && block.tableData.headerRows.length > 0
              ? block.tableData.headerRows
              : [block.tableData.headers];
          for (const hRow of hdrRows) {
            for (const hCell of hRow) {
              pushRuns(
                hCell.runs.length > 0 ? hCell.runs : [{ text: hCell.text }],
                meta
              );
            }
          }
        }
        for (const row of block.tableData.rows) {
          for (const cell of row) {
            pushRuns(
              cell.runs.length > 0 ? cell.runs : [{ text: cell.text }],
              meta
            );
          }
        }
      }
      continue;
    }
    const runs =
      block.runs && block.runs.length > 0 ? block.runs : [{ text: block.text }];
    pushRuns(runs, meta);
  }
  return words;
}
