import { isRtlDominant, orderRowSpansForReading } from './bidiText';
import { splitTextIntoWordTokens } from './bionicReading';
import { classifyPageMarginChromeLines } from './pdfMarginChrome';
import {
  BULLET_OR_LIST_MARKER_RE,
  clampRect,
  CONTINUATION_LOWER_RE,
  detectMultiColumnLayout,
  DOTTED_LEADER_RE,
  FIGURE_CAPTION_RE,
  filterOuterEdgeVerticalChrome,
  getEffectiveSpanWidth,
  groupSpansIntoRows,
  isFontBold,
  isFontItalic,
  isFontSans,
  isNeutralBodyColor,
  joinReflowLines,
  normalizeInlineRuns,
  normalizePdfTextLigatures,
  rectCenterInRect,
  rectsOverlapOrNear,
  resolveSpanFontKey,
  rowLooksLikeMultiColumnProse,
  shouldInsertSpaceBetweenSpans,
  spanCenterInRect,
  TABLE_CAPTION_RE,
  TRAILING_HYPHEN_WORD_RE,
  unionRects,
  type AnnotatedReflowSegment,
  type ClassifiedVisualRegion,
  type MultiColumnLayoutAnalysis,
  type PositionedPageInput,
  type PositionedSpan,
  type ReflowBlock,
  type ReflowBlockKind,
  type ReflowExtractionOptions,
  type ReflowFigureInput,
  type ReflowHeadingStyle,
  type ReflowInlineAnnotation,
  type ReflowInlineSpan,
  type ReflowMediaKind,
  type ReflowPdfRect,
  type ReflowShadedBox,
  type ReflowTableCell,
  type ReflowTableData,
  type ReflowVectorPrimitive,
  type SpanRow,
} from './pdfReflowPrimitives';
import {
  canStitchCrossPageTables,
  detectTabularRegionsFromSpans,
  extractStructuredTableDataFromSpans,
  type CrossPageTableStitchResult,
} from './pdfReflowTables';

export type {
  AnnotatedReflowSegment,
  ClassifiedVisualRegion,
  CrossPageTableStitchResult,
  MultiColumnLayoutAnalysis,
  PositionedPageInput,
  PositionedSpan,
  ReflowBlock,
  ReflowBlockKind,
  ReflowExtractionOptions,
  ReflowFigureInput,
  ReflowHeadingStyle,
  ReflowInlineAnnotation,
  ReflowInlineSpan,
  ReflowMediaKind,
  ReflowPdfRect,
  ReflowShadedBox,
  ReflowTableCell,
  ReflowTableData,
  ReflowVectorPrimitive,
};
export {
  canStitchCrossPageTables,
  detectMultiColumnLayout,
  detectTabularRegionsFromSpans,
  extractStructuredTableDataFromSpans,
  joinReflowLines,
  normalizePdfTextLigatures,
};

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
  isRtl?: boolean;
  spans: PositionedSpan[];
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
  // Save wide horizontal body rules separately so left-column-shaded 2-column clinical tables can expand to full width.
  const wideHorizontalRules: ReflowPdfRect[] = [];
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
      if (v.isRule && h <= 3.5 && w >= pageWidth * 0.45) {
        wideHorizontalRules.push({ x1: v.x1, y1: v.y1, x2: v.x2, y2: v.y2 });
        return false;
      }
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
    filledBoxCount: number;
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
        filledBoxCount: !prim.isRule && prim.isFilled ? 1 : 0,
        ruleCount: prim.isRule ? 1 : 0,
      });
    } else {
      const primary = clusters[touchingIndices[0]];
      primary.rect = unionRects(primary.rect, prim);
      primary.shapeCount += prim.isRule ? 0 : 1;
      primary.filledBoxCount += !prim.isRule && prim.isFilled ? 1 : 0;
      primary.ruleCount += prim.isRule ? 1 : 0;
      for (let k = touchingIndices.length - 1; k >= 1; k--) {
        const other = clusters[touchingIndices[k]];
        primary.rect = unionRects(primary.rect, other.rect);
        primary.shapeCount += other.shapeCount;
        primary.filledBoxCount += other.filledBoxCount;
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
    const { rect, shapeCount, filledBoxCount, ruleCount } = cluster;
    const w = rect.x2 - rect.x1;
    const h = rect.y2 - rect.y1;
    if (w < 68 || h < 46) continue;
    if ((w * h) / pageArea >= 0.84) continue;

    // Detect left-column-shaded 2-column clinical tables (e.g. colored label column on left +
    // white prose column on right separated by full-width thin horizontal rules).
    // Expand the region across the full table width so the label column is never cropped alone.
    const isNarrowLeftShadedSpine =
      filledBoxCount >= 1 &&
      rect.x1 <= pageWidth * 0.25 &&
      w <= pageWidth * 0.45 &&
      !candidates.some((c) => c.hasRasterPhoto && rectsOverlapOrNear(c.rect, rect, 12));

    if (isNarrowLeftShadedSpine) {
      const bandTop = rect.y2 + 12;
      const bandBottom = rect.y1 - 12;
      const matchingWideRules = wideHorizontalRules.filter((rule) => {
        const rMidY = (rule.y1 + rule.y2) * 0.5;
        return (
          rMidY >= bandBottom &&
          rMidY <= bandTop &&
          rule.x1 <= rect.x1 + 24 &&
          rule.x2 >= rect.x2 + Math.max(80, pageWidth * 0.22)
        );
      });

      const leftSpansInBand = cleanSpans.filter((sp) => {
        const cy = sp.y + sp.fontSize * 0.35;
        const cx = sp.x + getEffectiveSpanWidth(sp) * 0.5;
        return cy >= rect.y1 - 4 && cy <= rect.y2 + 4 && cx >= rect.x1 - 4 && cx <= rect.x2 + 2;
      });
      const rightSpansInBand = cleanSpans.filter((sp) => {
        const cy = sp.y + sp.fontSize * 0.35;
        const cx = sp.x + getEffectiveSpanWidth(sp) * 0.5;
        return cy >= rect.y1 - 6 && cy <= rect.y2 + 6 && cx > rect.x2 + 2;
      });

      const leftRowsInBand = groupSpansIntoRows(leftSpansInBand);
      const rightRowsInBand = groupSpansIntoRows(rightSpansInBand);
      const leftRowsConcise =
        leftRowsInBand.length >= 1 &&
        leftRowsInBand.every((r) => r.text.split(/\s+/).filter(Boolean).length <= 5);
      const rightRowsStartNearSpine = rightRowsInBand.filter(
        (r) => r.xMin >= rect.x2 - 2 && r.xMin <= rect.x2 + 44
      ).length;
      const rightMaxX =
        rightSpansInBand.length > 0
          ? Math.max(...rightSpansInBand.map((s) => s.x + getEffectiveSpanWidth(s)))
          : rect.x2;
      const rightColumnSpansWide = rightMaxX >= rect.x2 + Math.max(80, pageWidth * 0.24);

      const qualifiesLeftShadedTable =
        rightSpansInBand.length >= 2 &&
        rightRowsInBand.length >= 2 &&
        rightColumnSpansWide &&
        rightRowsStartNearSpine >= Math.ceil(rightRowsInBand.length * 0.6) &&
        leftRowsConcise &&
        (matchingWideRules.length >= 1 || (filledBoxCount >= 2 && leftRowsInBand.length >= 2));

      if (qualifiesLeftShadedTable) {
        const expandedRect = clampRect(
          {
            x1: Math.min(
              rect.x1,
              ...matchingWideRules.map((r) => r.x1),
              ...leftSpansInBand.map((s) => s.x)
            ),
            x2: Math.max(
              rect.x2,
              ...matchingWideRules.map((r) => r.x2),
              rightMaxX
            ),
            y1: Math.min(
              rect.y1,
              ...matchingWideRules.map((r) => r.y1),
              ...rightSpansInBand.map((s) => s.y - Math.max(2, s.fontSize * 0.25))
            ),
            y2: Math.max(
              rect.y2,
              ...matchingWideRules.map((r) => r.y2),
              ...rightSpansInBand.map((s) => s.y + Math.max(8, s.fontSize * 0.95))
            ),
          },
          pageWidth,
          pageHeight
        );
        const nearTableCap = findCaptionNearRect(rows, expandedRect, 'table');
        candidates.push({
          rect: expandedRect,
          kind: 'table',
          caption: nearTableCap,
          suppressText: true,
          hasRasterPhoto: false,
        });
        continue;
      }
    }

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
      // If multi-column rows extend past the right edge of a narrow vector cluster, expand to avoid clipping
      const extendingRows = insideRows.filter(
        (r) => r.cells.length >= 2 && r.xMax > rect.x2 + 12 && r.xMin <= rect.x2 + 4
      );
      const effectiveRect =
        !hasTableLabel && extendingRows.length >= 2 && w < pageWidth * 0.45
          ? clampRect(
              {
                x1: Math.min(rect.x1, ...extendingRows.map((r) => r.xMin)),
                y1: Math.min(rect.y1, ...extendingRows.map((r) => r.yMin)),
                x2: Math.max(rect.x2, ...extendingRows.map((r) => r.xMax)),
                y2: Math.max(rect.y2, ...extendingRows.map((r) => r.yMax)),
              },
              pageWidth,
              pageHeight
            )
          : rect;
      candidates.push({
        rect: effectiveRect,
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



function buildLinesFromSpans(
  spans: PositionedSpan[],
  pageHeight: number,
  column: string,
  columnIndex: number,
  bandIndex: number,
  medianSpanFont?: number,
  baseDir?: 'rtl' | 'ltr'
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
    const ordered = orderRowSpansForReading(group, baseDir ? { baseDir } : undefined);
    const orderedGroup = ordered.spans;
    const runs: ReflowInlineSpan[] = [];
    let fullText = '';
    let maxFont = 0;
    let boldChars = 0;
    let italicChars = 0;
    let sansChars = 0;
    let totalChars = 0;
    let prevEdge: number | null = null;
    let prevSpanBounds: { left: number; right: number } | null = null;
    const fontKeyCounts = new Map<string, number>();
    const colorCounts = new Map<string, number>();

    const primarySpans = orderedGroup.filter((g) => g.fontSize >= baseFontRef * 0.84);
    const baselineSource = primarySpans.length > 0 ? primarySpans : orderedGroup;
    const lineBaseY = baselineSource.reduce((sum, g) => sum + g.y, 0) / baselineSource.length;
    const lineBaseFont = Math.max(...baselineSource.map((g) => g.fontSize));

    for (const sp of orderedGroup) {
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

      const effW = getEffectiveSpanWidth(sp, trimmedLen);
      prevEdge = ordered.isRtl ? sp.x : sp.x + effW;
      prevSpanBounds = { left: sp.x, right: sp.x + effW };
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
      ...(ordered.isRtl ? { isRtl: true } : undefined),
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

  const pageIsRtl = isRtlDominant(bodySpans.map((sp) => sp.str).join(' '));
  const pageBaseDir = pageIsRtl ? 'rtl' : undefined;
  const medianSpanFont = computeMedianSpanFont(bodySpans);
  const layout = detectMultiColumnLayout(bodySpans, pageWidth, pageHeight);

  if (layout.gutters.length === 0) {
    return {
      lines: buildLinesFromSpans(bodySpans, pageHeight, 'full', -1, 0, medianSpanFont, pageBaseDir),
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
        ...buildLinesFromSpans(fullSpans, pageHeight, 'full', -1, bandIndex++, medianSpanFont, pageBaseDir)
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
      const bandIsRtl = isRtlDominant(
        colBuckets
          .flat()
          .map((sp) => sp.str)
          .join(' ')
      );
      const columnOrder = bandIsRtl
        ? Array.from({ length: colBuckets.length }, (_, k) => colBuckets.length - 1 - k)
        : Array.from({ length: colBuckets.length }, (_, k) => k);
      for (const c of columnOrder) {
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
            medianSpanFont,
            bandIsRtl ? 'rtl' : undefined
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
        ...(isRtlDominant(text) || paraBuffer.some((l) => l.isRtl)
          ? { dir: 'rtl' as const }
          : undefined),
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
        ...(isRtlDominant(line.text) || line.isRtl ? { dir: 'rtl' as const } : undefined),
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
        ...(isRtlDominant(joinedKvText) || kvLines.some((l) => l.isRtl)
          ? { dir: 'rtl' as const }
          : undefined),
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
        ...(isRtlDominant(joinedText) || itemLines.some((l) => l.isRtl)
          ? { dir: 'rtl' as const }
          : undefined),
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
        /[.?!؟:"”]$/.test(prev.text);
      const prevShortLineEnded =
        prev.xRight - prev.xLeft < typicalBodyWidth * 0.72 &&
        /[.?!؟:"”]$/.test(prev.text) &&
        /^[\p{Lu}\p{N}(\[]/u.test(line.text);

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
        if (/[\p{L},;،؛:\-–—]$/u.test(b.text) && !/[.?!؟:"”)]$/.test(b.text)) {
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
    const resolvedBlockText =
      tableText ||
      fig.caption ||
      (blockKind === 'table' ? `Table on page ${pageNumber}` : `Figure on page ${pageNumber}`);
    const figBlockDir = fig.tableData?.dir ?? (isRtlDominant(resolvedBlockText) ? 'rtl' : undefined);
    return {
      id: `p${pageNumber}-${blockKind}-${idx}`,
      pageNumber,
      kind: blockKind,
      ...(figBlockDir ? { dir: figBlockDir } : undefined),
      columnIndex: figCol,
      text: resolvedBlockText,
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
    const visualLabel =
      block.tableData?.caption || block.figure?.caption || undefined;
    const meta = {
      blockId: block.id,
      blockKind: block.kind,
      calloutGroupId: block.calloutGroupId,
      visualLabel,
    };
    if (block.kind === 'figure') {
      const cap = block.figure?.caption?.trim();
      if (cap) {
        pushRuns([{ text: cap }], meta);
      }
      continue;
    }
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
      } else {
        const fallback = (block.figure?.caption || block.text || '').trim();
        if (fallback) {
          pushRuns([{ text: fallback }], { ...meta, visualLabel: fallback });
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

/**
 * Tags positioned PDF word tokens (from Original / Page View) that lie inside
 * detected tabular regions so TTS Read/Summary/Skip controls work outside Reflow Mode too.
 */
export function annotatePdfWordsWithTableRegions<
  T extends {
    text: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    blockId?: string;
    blockKind?: 'table' | 'figure';
    visualLabel?: string;
  },
>(
  words: ReadonlyArray<T>,
  pageNumber: number,
  pageWidth: number,
  pageHeight: number
): T[] {
  if (words.length < 4 || pageWidth <= 0 || pageHeight <= 0) {
    return words as T[];
  }
  const spans: PositionedSpan[] = words.map((w) => ({
    str: w.text,
    x: w.x1,
    y: w.y1,
    width: Math.max(1, w.x2 - w.x1),
    height: Math.max(1, w.y2 - w.y1),
    fontSize: Math.max(1, w.y2 - w.y1),
  }));
  const regions = detectTabularRegionsFromSpans({
    pageNumber,
    pageWidth,
    pageHeight,
    spans,
  });
  if (regions.length === 0) {
    return words as T[];
  }
  return words.map((w) => {
    const cx = (w.x1 + w.x2) * 0.5;
    const cy = (w.y1 + w.y2) * 0.5;
    for (let rIdx = 0; rIdx < regions.length; rIdx++) {
      const r = regions[rIdx].rect;
      if (cx >= r.x1 - 3 && cx <= r.x2 + 3 && cy >= r.y1 - 3 && cy <= r.y2 + 3) {
        return {
          ...w,
          blockId: `p${pageNumber}-pdf-table-${rIdx}`,
          blockKind: 'table' as const,
          ...(regions[rIdx].caption ? { visualLabel: regions[rIdx].caption } : undefined),
        };
      }
    }
    return w;
  });
}
