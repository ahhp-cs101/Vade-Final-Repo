import {
  BULLET_OR_LIST_MARKER_RE,
  clampRect,
  detectMultiColumnLayout,
  FIGURE_CAPTION_RE,
  filterOuterEdgeVerticalChrome,
  getEffectiveSpanWidth,
  groupSpansIntoRows,
  normalizePdfTextLigatures,
  rectsOverlapOrNear,
  rowLooksLikeMultiColumnProse,
  spanCenterInRect,
  TABLE_CAPTION_RE,
  unionRects,
  type ClassifiedVisualRegion,
  type PositionedPageInput,
  type ReflowMediaKind,
  type ReflowPdfRect,
  type ReflowShadedBox,
  type ReflowVectorPrimitive,
  type SpanRow,
} from './pdfReflowPrimitives';
import { detectTabularRegionsFromSpans } from './pdfReflowTables';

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
