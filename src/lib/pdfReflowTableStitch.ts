import type { ReflowBlock, ReflowTableCell, ReflowTableData } from './pdfReflowEngine';

export interface CrossPageTableStitch {
  tailTableBlock: ReflowBlock;
  headTableBlock: ReflowBlock;
  mergedTableData: ReflowTableData;
  continuedRowsCount: number;
  droppedRepeatedHeader: boolean;
}

function normalizeCellTextForSignature(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\b(?:continued|cont\.?|cont'd)\b/gi, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function rowSignature(cells: ReadonlyArray<ReflowTableCell>): string {
  return cells.map((c) => normalizeCellTextForSignature(c.text)).join('|');
}

function baseCaptionStem(caption: string | undefined): string {
  if (!caption) return '';
  return caption
    .toLowerCase()
    .replace(/\(\s*cont(?:inued|\.|'d)?\s*\)/gi, '')
    .replace(/[-–—:]\s*cont(?:inued|\.|'d)?\s*$/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks whether a table at the end of page N and a table at the start of page N+1
 * represent one logical clinical table split across a page boundary.
 */
export function canStitchCrossPageTables(
  prevBlocks: ReadonlyArray<ReflowBlock> | undefined,
  nextBlocks: ReadonlyArray<ReflowBlock> | undefined,
  hasOpeningTopic = false
): CrossPageTableStitch | null {
  if (hasOpeningTopic || !prevBlocks || !nextBlocks) return null;
  if (prevBlocks.length === 0 || nextBlocks.length === 0) return null;

  // Find the last substantive block on page N (ignoring pure figure spacer blocks if trailing)
  const tailBlock = prevBlocks[prevBlocks.length - 1];
  const headBlock = nextBlocks[0];
  if (tailBlock.kind !== 'table' || headBlock.kind !== 'table') return null;

  const tailTable = tailBlock.tableData;
  const headTable = headBlock.tableData;
  if (!tailTable || !headTable) return null;

  if (tailTable.columnCount < 2 || tailTable.columnCount !== headTable.columnCount) {
    return null;
  }

  const tailHdrSig = rowSignature(tailTable.headers);
  const headHdrSig = rowSignature(headTable.headers);
  const firstHeadBodySig =
    headTable.rows.length > 0 ? rowSignature(headTable.rows[0]) : '';

  const tailCapStem = baseCaptionStem(tailTable.caption);
  const headCapStem = baseCaptionStem(headTable.caption);
  const headLooksContinued = /\bcont(?:inued|\.|'d)\b/i.test(headTable.caption ?? '');

  const captionsMatch = Boolean(
    tailCapStem &&
      headCapStem &&
      (tailCapStem === headCapStem ||
        (headLooksContinued &&
          (headCapStem.startsWith(tailCapStem) || tailCapStem.startsWith(headCapStem))))
  );

  const repeatedHeaderMatch = Boolean(
    tailTable.hasHeaderRow &&
      tailHdrSig.replace(/\|/g, '').length > 0 &&
      ((headTable.hasHeaderRow && headHdrSig === tailHdrSig) ||
        firstHeadBodySig === tailHdrSig)
  );

  // Body-only continuation: next table has no header row (and no brand-new caption)
  const headerlessContinuation = Boolean(
    !headTable.hasHeaderRow &&
      (!headTable.caption || headLooksContinued || captionsMatch) &&
      headTable.rows.length > 0
  );

  if (!captionsMatch && !repeatedHeaderMatch && !headerlessContinuation) {
    return null;
  }

  let droppedRepeatedHeader = false;
  let continuationRows: ReflowTableCell[][] = [];

  if (headTable.hasHeaderRow && headHdrSig === tailHdrSig) {
    droppedRepeatedHeader = true;
    continuationRows = headTable.rows;
  } else if (firstHeadBodySig === tailHdrSig && tailTable.hasHeaderRow) {
    droppedRepeatedHeader = true;
    continuationRows = headTable.rows.slice(1);
  } else if (!headTable.hasHeaderRow) {
    continuationRows = headTable.rows;
  } else {
    // Different header text despite matching caption stem -> keep rows safely
    continuationRows = [headTable.headers, ...headTable.rows];
  }

  if (continuationRows.length === 0) return null;

  const mergedTableData: ReflowTableData = {
    caption: tailTable.caption ?? headTable.caption,
    headers: tailTable.headers,
    headerRows: tailTable.headerRows,
    rows: [...tailTable.rows, ...continuationRows],
    hasHeaderRow: tailTable.hasHeaderRow,
    columnCount: tailTable.columnCount,
  };

  return {
    tailTableBlock: tailBlock,
    headTableBlock: headBlock,
    mergedTableData,
    continuedRowsCount: continuationRows.length,
    droppedRepeatedHeader,
  };
}
