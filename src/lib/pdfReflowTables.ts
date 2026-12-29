import { getTextDirection, isRtlDominant } from './bidiText';
import {
  buildStyledInlineRunsForChunk,
  BULLET_OR_LIST_MARKER_RE,
  clampRect,
  detectMultiColumnLayout,
  DOTTED_LEADER_RE,
  filterOuterEdgeVerticalChrome,
  getEffectiveSpanWidth,
  groupSpansIntoRows,
  joinReflowLines,
  normalizeInlineRuns,
  normalizePdfTextLigatures,
  rowLooksLikeMultiColumnProse,
  spanCenterInRect,
  TABLE_CAPTION_RE,
  type PositionedPageInput,
  type PositionedSpan,
  type ReflowBlock,
  type ReflowInlineSpan,
  type ReflowPdfRect,
  type ReflowTableCell,
  type ReflowTableData,
  type SpanRow,
} from './pdfReflowPrimitives';

export interface CrossPageTableStitchResult {
  tailTableBlock: ReflowBlock;
  headTableBlock: ReflowBlock;
  mergedTableData: ReflowTableData;
}

/**
 * Detects borderless or minimal-rule multi-column clinical tables purely from positioned text spans.
 * Carefully distinguishes structured tables (e.g. dosing regimens, lab reference grids) from
 * 2-column and 3-column textbook prose.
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

    if (!captionRow && startIdx > 0) {
      const prevRow = rows[startIdx - 1];
      const gapToCaption = prevRow.yAvg - firstRow.yAvg;
      if (gapToCaption >= 0 && gapToCaption <= 34 && TABLE_CAPTION_RE.test(prevRow.text)) {
        captionRow = prevRow;
      }
    }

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

/**
 * Extracts a clean structured ReflowTableData grid from positioned spans inside a table bounding rect.
 * Supports multi-row super-headers (colSpan / header rowSpan) and multi-column hierarchical body rowSpans.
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

  const normalizedCaption = caption
    ? normalizePdfTextLigatures(caption).replace(/\s+/g, ' ').trim().toLowerCase()
    : '';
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

  const rawTableSample = [
    resolvedCaption ?? '',
    ...filteredRowGroups.flatMap((g) => g.map((s) => normalizePdfTextLigatures(s.str))),
  ].join(' ');
  const tableBaseDir = getTextDirection(rawTableSample) === 'rtl' ? 'rtl' : undefined;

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
      const styled = buildStyledInlineRunsForChunk(cSpans, lineBaseFont, lineBaseY, tableBaseDir);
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

  const multiRowClusters = anchorClusters.filter((c) => c.length >= 2);
  const filteredAnchorClusters =
    rawRows.length >= 3 && multiRowClusters.length >= 2
      ? anchorClusters.filter((c) => {
          if (c.length >= 2) return true;
          const xAvg = c[0];
          const minMulti = multiRowClusters[0][0];
          const maxMulti = multiRowClusters[multiRowClusters.length - 1][0];
          return xAvg < minMulti - anchorTol || xAvg > maxMulti + anchorTol;
        })
      : anchorClusters;

  const colAnchors = filteredAnchorClusters.map((c) => c.reduce((s, v) => s + v, 0) / c.length);
  if (colAnchors.length < 2 || colAnchors.length > 7) return null;
  const colCount = colAnchors.length;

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
    const right =
      idx + 1 < colCount ? colAnchors[idx + 1] - 6 : Math.max(left + 40, colRightBounds[idx]);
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
    lastLineY: number;
    maxFont: number;
    isBoldDominant: boolean;
  }

  const mappedRows: GridRow[] = [];
  for (const r of rawRows) {
    const slots: Array<PlacedGridCell | null> = new Array(colCount).fill(null);
    const coveredByColSpan = new Array(colCount).fill(false);

    const sortedChunks = [...r.chunks].sort((a, b) => a.x1 - b.x1);
    for (let cIdx = 0; cIdx < sortedChunks.length; cIdx++) {
      const chunk = sortedChunks[cIdx];
      const nextChunk = sortedChunks[cIdx + 1];
      let startCol = findStartCol(chunk);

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
    const vGap = prevRow ? prevRow.lastLineY - r.yAvg : Infinity;

    if (
      prevRow &&
      placedList.length === 1 &&
      singleColCount === 1 &&
      vGap > 0 &&
      vGap <= Math.max(prevRow.maxFont, r.maxFont) * 1.65
    ) {
      const targetCol = placedList[0].startCol;
      const existing = prevRow.slots[targetCol];
      const cont = placedList[0].chunk;
      const prevFilledOtherCol = prevRow.slots.some((s, idx) => idx !== targetCol && Boolean(s));
      const contStartsLowerOrPunct = /^[a-z(\-,;]/.test(cont.text);
      const prevEndsIncomplete =
        Boolean(existing) &&
        (/[-\u2010\u2011&,\/]$/.test(existing!.chunk.text) ||
          /\b(?:of|and|or|for|with|in|to|by)$/i.test(existing!.chunk.text));
      const sameBoldLabelStyle =
        Boolean(existing) &&
        existing!.chunk.isBold &&
        cont.isBold &&
        !prevRow.isBoldDominant;
      const canMergeNonZeroCol =
        targetCol > 0 &&
        (mappedRows.length >= 2 || !prevRow.isBoldDominant || contStartsLowerOrPunct || prevEndsIncomplete);
      const canMergeColZeroWrap =
        targetCol === 0 &&
        prevFilledOtherCol &&
        (contStartsLowerOrPunct || prevEndsIncomplete || sameBoldLabelStyle);

      if (existing && existing.colSpan === 1 && (canMergeNonZeroCol || canMergeColZeroWrap)) {
        existing.chunk.text = joinReflowLines([existing.chunk.text, cont.text]);
        existing.chunk.runs = normalizeInlineRuns([
          ...existing.chunk.runs,
          { text: ' ' },
          ...cont.runs,
        ]);
        existing.chunk.isBold = existing.chunk.isBold && cont.isBold;
        existing.chunk.hasNumericUnit = existing.chunk.hasNumericUnit || cont.hasNumericUnit;
        prevRow.lastLineY = r.yAvg;
        continue;
      }
    }

    const boldPlaced = placedList.filter((p) => p.chunk.isBold).length;
    mappedRows.push({
      slots,
      coveredByColSpan,
      yAvg: r.yAvg,
      lastLineY: r.yAvg,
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

  // Allow longer right-column clinical prose cells in structured 2-column label/body tables
  // (e.g. Respiratory / Cardiovascular perioperative considerations) while keeping the 220-char
  // guard against misclassifying two-column textbook prose as a table.
  const isConciseLabelProseTable =
    colCount === 2 &&
    mappedRows.every((r) => {
      const left = r.slots[0];
      if (!left) return true;
      return left.colSpan === 1 && left.chunk.text.length <= 42 && left.chunk.text.split(/\s+/).filter(Boolean).length <= 5;
    }) &&
    mappedRows.some((r) => {
      const right = r.slots[1];
      return Boolean(right && right.chunk.text.length > 100);
    });
  const maxAllowedCellChars = isConciseLabelProseTable ? 1600 : 220;
  if (mappedRows.some((r) => r.slots.some((s) => s && s.chunk.text.length > maxAllowedCellChars))) {
    return null;
  }

  // For RTL tables, reverse physical left-to-right column slots into logical right-to-left order
  // so <table dir="rtl"> and TTS token extraction both read from the rightmost column leftward.
  const preTableSample = [
    resolvedCaption ?? '',
    ...mappedRows.slice(0, 7).flatMap((r) => r.slots.filter((s): s is PlacedGridCell => Boolean(s)).map((s) => s.chunk.text)),
  ].join(' ');
  const detectedTableDir = getTextDirection(preTableSample);
  if (detectedTableDir === 'rtl') {
    for (const r of mappedRows) {
      const revSlots: Array<PlacedGridCell | null> = new Array(colCount).fill(null);
      const revCovered = new Array(colCount).fill(false);
      for (let c = 0; c < colCount; c++) {
        const cell = r.slots[c];
        if (!cell) continue;
        const newStart = colCount - (c + cell.colSpan);
        revSlots[newStart] = { ...cell, startCol: newStart };
        for (let k = newStart + 1; k < newStart + cell.colSpan; k++) {
          revCovered[k] = true;
        }
      }
      r.slots = revSlots;
      r.coveredByColSpan = revCovered;
    }
  }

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
    const cellDir = isRtlDominant(chunk.text) ? 'rtl' : undefined;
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
      ...(cellDir ? { dir: cellDir } : undefined),
      ...(colSpan ? { colSpan } : undefined),
      ...(rowSpan ? { rowSpan } : undefined),
    };
  };

  const firstPlaced = mappedRows[0].slots.filter((s): s is PlacedGridCell => Boolean(s));
  const bodyChunksAfter0 = mappedRows
    .slice(1)
    .flatMap((r) => r.slots.filter((s): s is PlacedGridCell => Boolean(s)).map((s) => s.chunk));
  const firstNumericCount = firstPlaced.filter((s) => s.chunk.hasNumericUnit).length;
  const bodyNumericCount = bodyChunksAfter0.filter((c) => c.hasNumericUnit).length;
  const firstConcise = firstPlaced.every((s) => s.chunk.text.split(/\s+/).length <= 5);
  const firstHasSpans = firstPlaced.some((s) => s.colSpan > 1);

  const firstSansDominantHeader =
    firstConcise &&
    firstPlaced.every((s) => s.chunk.isSans) &&
    bodyChunksAfter0.some((c) => !c.isSans);
  const hasSingleOrMultiHeader =
    mappedRows.length >= 2 &&
    (firstPlaced.length >= 2 || firstHasSpans) &&
    ((mappedRows[0].isBoldDominant && firstConcise && bodyChunksAfter0.some((c) => !c.isBold)) ||
      firstSansDominantHeader ||
      (firstNumericCount === 0 && bodyNumericCount > 0 && firstConcise) ||
      (Boolean(resolvedCaption) && firstNumericCount === 0 && firstConcise) ||
      (firstHasSpans && firstNumericCount === 0));

  let headerRowCount = hasSingleOrMultiHeader ? 1 : 0;
  if (hasSingleOrMultiHeader && mappedRows.length >= 3) {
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

  const leafHeaders: ReflowTableCell[] =
    headerRowCount > 0
      ? mappedRows[headerRowCount - 1].slots.map((s, c) =>
          toTableCell(s?.chunk ?? mappedRows[0].slots[c]?.chunk ?? null, true)
        )
      : [];

  const dataRowSlice = mappedRows.slice(headerRowCount);
  if (dataRowSlice.length === 0) return null;

  // Multi-column hierarchical vertical rowSpan detection (e.g. Col 0 Drug Class + Col 1 Specific Agent spanning Route/Dose sub-rows).
  const rowCount = dataRowSlice.length;
  const maxGroupingCols = Math.min(colCount - 1, 2);
  const bodyRowSpans: number[][] = Array.from({ length: rowCount }, () =>
    new Array(colCount).fill(1)
  );
  const bodySkipped: boolean[][] = Array.from({ length: rowCount }, () =>
    new Array(colCount).fill(false)
  );
  // Tracks which logical group row-index each row belongs to after column c completes
  const groupBoundaryEnd: number[][] = Array.from({ length: maxGroupingCols }, () =>
    new Array(rowCount).fill(rowCount - 1)
  );

  for (let c = 0; c < maxGroupingCols; c++) {
    const colPopulated = dataRowSlice.filter((r) => Boolean(r.slots[c])).length;
    const allowColSpan =
      rowCount >= 2 &&
      colPopulated >= 1 &&
      colPopulated < rowCount &&
      colPopulated / rowCount >= (c === 0 ? 0.25 : 0.2);

    let r = 0;
    while (r < rowCount) {
      const parentMaxEnd = c > 0 ? groupBoundaryEnd[c - 1][r] : rowCount - 1;
      const anchorSlot = dataRowSlice[r].slots[c];
      const looksCategorical =
        anchorSlot &&
        anchorSlot.colSpan === 1 &&
        !dataRowSlice[r].coveredByColSpan[c] &&
        (!anchorSlot.chunk.hasNumericUnit || c === 0);

      if (allowColSpan && looksCategorical) {
        let spanEnd = r;
        while (
          spanEnd + 1 <= parentMaxEnd &&
          !dataRowSlice[spanEnd + 1].slots[c] &&
          !dataRowSlice[spanEnd + 1].coveredByColSpan[c] &&
          dataRowSlice[spanEnd + 1].slots.slice(c + 1).some(Boolean)
        ) {
          spanEnd++;
        }
        if (spanEnd > r) {
          bodyRowSpans[r][c] = spanEnd - r + 1;
          for (let k = r + 1; k <= spanEnd; k++) {
            bodySkipped[k][c] = true;
          }
        }
        for (let k = r; k <= spanEnd; k++) {
          groupBoundaryEnd[c][k] = spanEnd;
        }
        r = spanEnd + 1;
      } else {
        groupBoundaryEnd[c][r] = r;
        r++;
      }
    }
  }

  const rows: ReflowTableCell[][] = dataRowSlice.map((r, rIdx) => {
    const outCells: ReflowTableCell[] = [];
    for (let c = 0; c < colCount; c++) {
      if (r.coveredByColSpan[c]) continue;
      if (bodySkipped[rIdx][c]) continue;
      const cell = r.slots[c];
      const rowSpan = bodyRowSpans[rIdx][c];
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

  const combinedTableSample = [
    resolvedCaption ?? '',
    ...leafHeaders.map((c) => c.text),
    ...rows.slice(0, 6).flatMap((r) => r.map((c) => c.text)),
  ].join(' ');
  const tableDir = getTextDirection(combinedTableSample);

  return {
    caption: resolvedCaption,
    headers: leafHeaders,
    ...(headerRows.length > 0 ? { headerRows } : undefined),
    rows,
    hasHeaderRow: headerRowCount > 0,
    columnCount: colCount,
    ...(tableDir === 'rtl' ? { dir: 'rtl' } : undefined),
  };
}

function extractTableNumberKey(caption?: string): string | null {
  if (!caption) return null;
  const m = caption.match(/^\s*(?:table|tab\.?|box)\s+(\d+(?:[.-]\d+)?[a-z]?)/i);
  return m ? m[1].toLowerCase() : null;
}

function normalizeHeaderRowSignature(cells: ReadonlyArray<ReflowTableCell>): string {
  return cells
    .map((c) => c.text.replace(/\s+/g, ' ').trim().toLowerCase())
    .join('|');
}

function headersMatchContinuation(tail: ReflowTableData, head: ReflowTableData): boolean {
  if (!head.hasHeaderRow || head.headers.length === 0 || tail.headers.length === 0) {
    return false;
  }
  const len = Math.min(tail.headers.length, head.headers.length);
  if (len === 0) return false;
  let matches = 0;
  for (let i = 0; i < len; i++) {
    const a = tail.headers[i].text.replace(/\s+/g, ' ').trim().toLowerCase();
    const b = head.headers[i].text.replace(/\s+/g, ' ').trim().toLowerCase();
    if (a && a === b) {
      matches++;
    }
  }
  return matches / len >= 0.7;
}

/**
 * Determines whether a table at the end of page N continues seamlessly into a table
 * at the top of page N+1, stripping duplicate repeated headers/captions and returning
 * the combined `ReflowTableData` grid.
 */
export function canStitchCrossPageTables(
  prevBlocks: ReadonlyArray<ReflowBlock> | undefined,
  nextBlocks: ReadonlyArray<ReflowBlock> | undefined,
  startsNewTopic = false
): CrossPageTableStitchResult | null {
  if (startsNewTopic || !prevBlocks || !nextBlocks) return null;
  if (prevBlocks.length === 0 || nextBlocks.length === 0) return null;

  const tailBlock = prevBlocks[prevBlocks.length - 1];
  const headBlock = nextBlocks[0];
  if (
    tailBlock.kind !== 'table' ||
    headBlock.kind !== 'table' ||
    !tailBlock.tableData ||
    !headBlock.tableData ||
    tailBlock.calloutGroupId ||
    headBlock.calloutGroupId
  ) {
    return null;
  }

  const tailData = tailBlock.tableData;
  const headData = headBlock.tableData;
  if (tailData.columnCount !== headData.columnCount || tailData.columnCount < 2) {
    return null;
  }
  if (tailData.rows.length === 0 || headData.rows.length === 0) {
    return null;
  }

  const tailNum = extractTableNumberKey(tailData.caption);
  const headNum = extractTableNumberKey(headData.caption);
  const hasExplicitContinuedCaption = Boolean(
    headData.caption && /\b(?:cont(?:'d|inued)?\.?)\b/i.test(headData.caption)
  );

  // Guard against stitching two completely separate numbered tables (e.g. Table 4-1 -> Table 4-2)
  if (tailNum && headNum && tailNum !== headNum && !hasExplicitContinuedCaption) {
    return null;
  }

  const sameTableNumber = Boolean(tailNum && headNum && tailNum === headNum);
  const repeatedHeadersMatch = headersMatchContinuation(tailData, headData);
  const headerlessOverflow =
    !headData.caption &&
    !headData.hasHeaderRow &&
    tailData.rows.length >= 2;

  if (!hasExplicitContinuedCaption && !sameTableNumber && !repeatedHeadersMatch && !headerlessOverflow) {
    return null;
  }

  // Also strip a leading body row on page N+1 if it literally duplicates tail's column headers
  const tailHeaderSig = tailData.hasHeaderRow ? normalizeHeaderRowSignature(tailData.headers) : '';
  const filteredHeadRows = headData.rows.filter((row, idx) => {
    if (idx === 0 && tailHeaderSig) {
      return normalizeHeaderRowSignature(row) !== tailHeaderSig;
    }
    return true;
  });

  if (filteredHeadRows.length === 0) {
    return null;
  }

  const mergedTableData: ReflowTableData = {
    caption: tailData.caption || headData.caption,
    headers: tailData.headers,
    ...(tailData.headerRows ? { headerRows: tailData.headerRows } : undefined),
    rows: [...tailData.rows, ...filteredHeadRows],
    hasHeaderRow: tailData.hasHeaderRow,
    columnCount: tailData.columnCount,
    continuedOnPage: headBlock.pageNumber,
    continuationRowIndex: tailData.rows.length,
  };

  return {
    tailTableBlock: tailBlock,
    headTableBlock: headBlock,
    mergedTableData,
  };
}
