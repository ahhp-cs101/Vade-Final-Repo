import type { HighlightColor } from '../types/vade';
import { normalizeArabicPresentationForms, orderRowSpansForReading } from './bidiText';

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
  dir?: 'rtl' | 'ltr';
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
  dir?: 'rtl' | 'ltr';
  /** Optional continuation metadata when stitched across page N -> N+1 */
  continuedOnPage?: number;
  continuationRowIndex?: number;
}

export interface ReflowBlock {
  id: string;
  pageNumber: number;
  kind: ReflowBlockKind;
  dir?: 'rtl' | 'ltr';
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

export interface SpanRow {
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

export interface MultiColumnLayoutAnalysis {
  columnCount: number;
  gutters: number[];
  isTwoColumn: boolean;
  gutterX: number;
}

export const TABLE_CAPTION_RE = /^\s*(?:table|tab\.?|box)\s+\d+(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
export const FIGURE_CAPTION_RE =
  /^\s*(?:figure|fig\.?|algorithm|diagram|flowchart|chart|scheme|ecg|graph)\s+\d*(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
export const DOTTED_LEADER_RE = /^[.\u00B7\u2022…_\-–—\s'`,:;]{6,}$/;
export const BULLET_OR_LIST_MARKER_RE =
  /^([•●▪▸◦❖■◆\-–—]|\(\d{1,2}\)|\d{1,2}[.)]|\([a-zA-Z]\)|[a-z][.)]|[A-Z]\)|[A-Z]\.(?!\S))\s+(\S.*)$/;
export const TRAILING_HYPHEN_WORD_RE = /[a-z\u00DF-\u00FF]{2,}[-\u2010\u2011]\s*$/;
export const CONTINUATION_LOWER_RE = /^[a-z\u00DF-\u00FF]/;

/**
 * Expands Unicode typographic ligatures (ff, fi, fl, ffi, ffl, st), PDF PUA bullet glyphs,
 * Unicode hyphens (\u2010, \u2011), and non-breaking spaces commonly emitted by medical PDFs.
 */
export function normalizePdfTextLigatures(raw: string): string {
  if (!raw) return '';
  return normalizeArabicPresentationForms(raw)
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

export function getEffectiveSpanWidth(sp: PositionedSpan, textLen?: number): number {
  if (typeof sp.width === 'number' && Number.isFinite(sp.width) && sp.width > 0) {
    return sp.width;
  }
  const len = textLen ?? normalizePdfTextLigatures(sp.str).trim().length;
  return Math.max(sp.fontSize * 0.35, len * sp.fontSize * 0.45);
}

export function isFontBold(fontName?: string): boolean {
  return Boolean(
    fontName &&
      /(?:bold|black|heavy|demi|semibold|extrabold|ultrabold|-bd\b|-medi\b|medium|\.b(?:i)?\b|cmbx)/i.test(
        fontName
      )
  );
}

export function isFontItalic(fontName?: string): boolean {
  return Boolean(
    fontName &&
      /(?:italic|oblique|slant|-it\b|-obl\b|ital|\.i\b|\.bi\b|cmti)/i.test(fontName)
  );
}

export function isFontSans(sp: PositionedSpan): boolean {
  if (typeof sp.isSans === 'boolean') return sp.isSans;
  if (!sp.fontName) return false;
  if (
    /sans-serif|helvetica|arial|myriad|calibri|frutiger|univers|futura|inter|roboto|segoe|tahoma|verdana|gothic|gill|optima|trebuchet|avenir|proxima|lato|open\s*sans|source\s*sans/i.test(
      sp.fontName
    )
  ) {
    return true;
  }
  return false;
}

export function isNeutralBodyColor(hex?: string): boolean {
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
  if (sat < 22 && (max < 95 || min > 235)) return true;
  return false;
}

export function resolveSpanFontKey(sp: PositionedSpan): string | undefined {
  if (sp.fontKey && sp.fontKey.trim()) return sp.fontKey.trim();
  if (!sp.fontName) return undefined;
  const firstToken = sp.fontName.trim().split(/\s+/)[0];
  return firstToken || undefined;
}

export function normalizeInlineRuns(runs: ReflowInlineSpan[]): ReflowInlineSpan[] {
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

export function clampRect(r: ReflowPdfRect, pageWidth: number, pageHeight: number): ReflowPdfRect {
  const x1 = Math.max(0, Math.min(pageWidth, Math.min(r.x1, r.x2)));
  const x2 = Math.max(0, Math.min(pageWidth, Math.max(r.x1, r.x2)));
  const y1 = Math.max(0, Math.min(pageHeight, Math.min(r.y1, r.y2)));
  const y2 = Math.max(0, Math.min(pageHeight, Math.max(r.y1, r.y2)));
  return { x1, y1, x2, y2 };
}

export function rectsOverlapOrNear(a: ReflowPdfRect, b: ReflowPdfRect, pad: number): boolean {
  return (
    a.x1 <= b.x2 + pad &&
    a.x2 >= b.x1 - pad &&
    a.y1 <= b.y2 + pad &&
    a.y2 >= b.y1 - pad
  );
}

export function unionRects(a: ReflowPdfRect, b: ReflowPdfRect): ReflowPdfRect {
  return {
    x1: Math.min(a.x1, b.x1),
    y1: Math.min(a.y1, b.y1),
    x2: Math.max(a.x2, b.x2),
    y2: Math.max(a.y2, b.y2),
  };
}

export function spanCenterInRect(sp: PositionedSpan, rect: ReflowPdfRect, margin = 2): boolean {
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

export function rectCenterInRect(inner: ReflowPdfRect, outer: ReflowPdfRect, margin = 2): boolean {
  const cx = (inner.x1 + inner.x2) * 0.5;
  const cy = (inner.y1 + inner.y2) * 0.5;
  return (
    cx >= outer.x1 - margin &&
    cx <= outer.x2 + margin &&
    cy >= outer.y1 - margin &&
    cy <= outer.y2 + margin
  );
}

export function filterOuterEdgeVerticalChrome(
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
    if (
      inSideMargin &&
      clean.length <= 20 &&
      (/^\d{1,4}$/.test(clean) || /^[A-Z\s]{3,20}$/.test(clean))
    ) {
      return false;
    }
    return true;
  });
}

export function groupSpansIntoRows(spans: PositionedSpan[]): SpanRow[] {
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

  const gutters = strongGutters
    .slice(0, 3)
    .map((g) => g.x)
    .sort((a, b) => a - b);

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

export function rowLooksLikeMultiColumnProse(
  row: SpanRow,
  pageWidth: number,
  gutters: number[]
): boolean {
  if (row.cells.length < 2) return false;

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

  const bulletCells = row.cells.filter((c) => BULLET_OR_LIST_MARKER_RE.test(c.text)).length;
  if (bulletCells >= 1 && row.cells.some((c) => c.text.length >= 26)) {
    return true;
  }

  const wordCounts = row.cells.map((c) => c.text.split(/\s+/).filter(Boolean).length);
  const longProseCells = row.cells.filter(
    (c, idx) => wordCounts[idx] >= 5 && c.text.length >= 26
  ).length;

  if (longProseCells >= 2) {
    if (gutters.length >= 1) return true;
    const avgWords = wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length;
    if (avgWords >= 5.5) return true;
  }

  return false;
}

export function shouldInsertSpaceBetweenSpans(
  fullText: string,
  clean: string,
  sp: PositionedSpan,
  prevEdge: number | null,
  lineBaseFont: number,
  lineBaseY: number,
  isRtl = false,
  prevSpanBounds?: { left: number; right: number } | null
): boolean {
  if (prevEdge === null || !fullText || fullText.endsWith(' ') || clean.startsWith(' ')) {
    return false;
  }

  const trimmedClean = clean.trimStart();
  if (!trimmedClean) return false;

  const isTinyScript =
    sp.fontSize <= lineBaseFont * 0.84 &&
    Math.abs(sp.y - lineBaseY) >= 1.2 &&
    trimmedClean.length <= 6;
  const spWidth = getEffectiveSpanWidth(sp, trimmedClean.length);
  const gap = isRtl
    ? prevSpanBounds && sp.x >= prevSpanBounds.right - 2
      ? sp.x - prevSpanBounds.right
      : (prevSpanBounds ? prevSpanBounds.left : prevEdge) - (sp.x + spWidth)
    : sp.x - prevEdge;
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
  if (prevChar === ';' || prevChar === ':' || prevChar === ')' || prevChar === '؛') {
    if (/[\p{L}\p{N}(\[]/u.test(nextChar) && gap > -2.5) {
      return true;
    }
  }
  if (prevChar === ',' || prevChar === '،') {
    const prevPrevChar = fullText.length >= 2 ? fullText[fullText.length - 2] : '';
    const isNumericComma = /\d/.test(prevPrevChar) && /\d/.test(nextChar);
    if (!isNumericComma && /[\p{L}\p{N}(\[]/u.test(nextChar) && gap > -2.5) {
      return true;
    }
  }

  return false;
}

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

export function buildStyledInlineRunsForChunk(
  chunkSpans: PositionedSpan[],
  lineBaseFont: number,
  lineBaseY: number,
  baseDir?: 'rtl' | 'ltr'
): { text: string; runs: ReflowInlineSpan[]; isBold: boolean; isSans: boolean; hasNumericUnit: boolean } {
  const ordered = orderRowSpansForReading(chunkSpans, baseDir ? { baseDir } : undefined);
  const sorted = ordered.spans;
  const runs: ReflowInlineSpan[] = [];
  let fullText = '';
  let prevEdge: number | null = null;
  let prevSpanBounds: { left: number; right: number } | null = null;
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
      prevEdge,
      lineBaseFont,
      lineBaseY,
      ordered.isRtl,
      prevSpanBounds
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
    const effW = getEffectiveSpanWidth(sp, trimmedClean.length);
    prevEdge = ordered.isRtl ? sp.x : sp.x + effW;
    prevSpanBounds = { left: sp.x, right: sp.x + effW };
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
