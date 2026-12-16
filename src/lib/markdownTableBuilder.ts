import {
  clampTableColWidth,
  clampTableRowHeight,
  parseTableSizingCommentLine,
  serializeTableSizingComment,
  type TableAlign,
} from './markdownEngine';
import type { MarkdownEditResult } from './markdownEditActions';

export interface TableDraft {
  headers: string[];
  alignments: TableAlign[];
  rows: string[][];
  colWidths?: (number | null)[];
  rowHeights?: (number | null)[];
}

export interface DetectedMarkdownTable {
  startOffset: number;
  endOffset: number;
  draft: TableDraft;
}

export function createEmptyTableDraft(cols = 3, rows = 2): TableDraft {
  const safeCols = Math.max(1, Math.min(8, Math.floor(cols)));
  const safeRows = Math.max(1, Math.min(12, Math.floor(rows)));
  return {
    headers: Array.from({ length: safeCols }, (_, idx) => `Column ${idx + 1}`),
    alignments: Array.from({ length: safeCols }, () => 'left'),
    rows: Array.from({ length: safeRows }, () =>
      Array.from({ length: safeCols }, () => '')
    ),
  };
}

function splitPipeRowCells(line: string): string[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return null;
  let body = trimmed;
  if (body.startsWith('|')) body = body.slice(1);
  if (body.endsWith('|')) body = body.slice(0, -1);

  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '\\' && body[i + 1] === '|') {
      current += '\\|';
      i++;
      continue;
    }
    if (ch === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells.length >= 1 ? cells : null;
}

export function parseTableDelimiterCells(line: string): TableAlign[] | null {
  const cells = splitPipeRowCells(line);
  if (!cells || cells.length === 0) return null;
  const alignments: TableAlign[] = [];
  for (const rawCell of cells) {
    const token = rawCell.trim();
    if (!/^:?-{2,}:?$/.test(token)) return null;
    const left = token.startsWith(':');
    const right = token.endsWith(':');
    if (left && right) alignments.push('center');
    else if (right) alignments.push('right');
    else alignments.push('left');
  }
  return alignments;
}

function escapeCellText(raw: string): string {
  return raw.replace(/\r?\n/g, ' ').replace(/(?<!\\)\|/g, '\\|').trim();
}

export function serializeTableDraftToMarkdown(draft: TableDraft): string {
  const colCount = Math.max(1, draft.headers.length);
  const normalizedHeaders = Array.from({ length: colCount }, (_, c) =>
    escapeCellText(draft.headers[c] ?? '') || `Col ${c + 1}`
  );
  const normalizedAligns: TableAlign[] = Array.from(
    { length: colCount },
    (_, c) => draft.alignments[c] ?? 'left'
  );
  const normalizedRows = (draft.rows.length > 0 ? draft.rows : [Array(colCount).fill('')]).map(
    (row) => Array.from({ length: colCount }, (_, c) => escapeCellText(row[c] ?? ''))
  );

  const normColWidths = Array.from({ length: colCount }, (_, c) =>
    clampTableColWidth(draft.colWidths?.[c])
  );
  const normRowHeights = Array.from({ length: 1 + normalizedRows.length }, (_, r) =>
    clampTableRowHeight(draft.rowHeights?.[r])
  );
  const sizingLine = serializeTableSizingComment(normColWidths, normRowHeights);

  const headerLine = `| ${normalizedHeaders.join(' | ')} |`;
  const delimTokens = normalizedAligns.map((align) =>
    align === 'center' ? ':---:' : align === 'right' ? '---:' : ':---'
  );
  const delimLine = `| ${delimTokens.join(' | ')} |`;
  const rowLines = normalizedRows.map((row) => `| ${row.join(' | ')} |`);

  return sizingLine
    ? [sizingLine, headerLine, delimLine, ...rowLines].join('\n')
    : [headerLine, delimLine, ...rowLines].join('\n');
}

export function detectMarkdownTableAtCursor(
  value: string,
  cursorPos: number
): DetectedMarkdownTable | null {
  if (!value) return null;
  const safeCursor = Math.max(0, Math.min(value.length, cursorPos));
  const lines = value.split('\n');

  // Compute start/end char offsets per line
  const lineBounds: Array<{ start: number; end: number; text: string }> = [];
  let offset = 0;
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    lineBounds.push({ start: offset, end: offset + text.length, text });
    offset += text.length + 1;
  }

  let cursorLineIdx = lineBounds.findIndex(
    (b, idx) =>
      safeCursor >= b.start &&
      (safeCursor <= b.end || idx === lineBounds.length - 1)
  );
  if (cursorLineIdx === -1) return null;

  if (
    parseTableSizingCommentLine(lineBounds[cursorLineIdx].text) &&
    cursorLineIdx + 1 < lineBounds.length &&
    lineBounds[cursorLineIdx + 1].text.includes('|')
  ) {
    cursorLineIdx += 1;
  }

  if (!lineBounds[cursorLineIdx].text.includes('|')) return null;

  // Walk up and down contiguous pipe-containing lines
  let startLine = cursorLineIdx;
  while (startLine > 0 && lineBounds[startLine - 1].text.includes('|')) {
    startLine--;
  }
  let endLine = cursorLineIdx;
  while (endLine < lineBounds.length - 1 && lineBounds[endLine + 1].text.includes('|')) {
    endLine++;
  }

  if (endLine - startLine < 1) return null;

  const headerCells = splitPipeRowCells(lineBounds[startLine].text);
  const alignments = parseTableDelimiterCells(lineBounds[startLine + 1].text);
  if (!headerCells || !alignments || headerCells.length !== alignments.length) {
    return null;
  }

  const colCount = headerCells.length;
  const rows: string[][] = [];
  for (let i = startLine + 2; i <= endLine; i++) {
    const rowCells = splitPipeRowCells(lineBounds[i].text);
    if (!rowCells) break;
    rows.push(
      Array.from({ length: colCount }, (_, c) => (rowCells[c] ?? '').replace(/\\\|/g, '|'))
    );
  }

  if (rows.length === 0) {
    rows.push(Array.from({ length: colCount }, () => ''));
  }

  const sizing =
    startLine > 0 ? parseTableSizingCommentLine(lineBounds[startLine - 1].text) : null;
  const startOffset = sizing
    ? lineBounds[startLine - 1].start
    : lineBounds[startLine].start;

  const colWidths = sizing
    ? Array.from({ length: colCount }, (_, c) => sizing.colWidths[c] ?? null)
    : undefined;
  const rowHeights = sizing
    ? Array.from({ length: 1 + rows.length }, (_, r) => sizing.rowHeights[r] ?? null)
    : undefined;

  return {
    startOffset,
    endOffset: lineBounds[endLine].end,
    draft: {
      headers: headerCells.map((h) => h.replace(/\\\|/g, '|')),
      alignments,
      rows,
      ...(colWidths?.some((v) => v !== null) ? { colWidths } : {}),
      ...(rowHeights?.some((v) => v !== null) ? { rowHeights } : {}),
    },
  };
}

export function applyTableDraftToText(
  value: string,
  draft: TableDraft,
  selection: { start: number; end: number; existingRange?: { startOffset: number; endOffset: number } | null }
): MarkdownEditResult {
  const tableMd = serializeTableDraftToMarkdown(draft);

  if (selection.existingRange) {
    const before = value.slice(0, selection.existingRange.startOffset);
    const after = value.slice(selection.existingRange.endOffset);
    const nextValue = before + tableMd + after;
    const cursorPos = before.length + tableMd.length;
    return {
      nextValue,
      nextCursorStart: cursorPos,
      nextCursorEnd: cursorPos,
    };
  }

  const start = Math.max(0, Math.min(value.length, selection.start));
  const end = Math.max(start, Math.min(value.length, selection.end));
  const before = value.slice(0, start);
  const after = value.slice(end);
  const leading =
    before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const trailing = after.length === 0 || after.startsWith('\n') ? '' : '\n';
  const insertion = `${leading}${tableMd}${trailing}`;
  const nextValue = before + insertion + after;
  const firstHeaderStart = before.length + leading.length + 2;
  const firstHeaderLen = (draft.headers[0] ?? 'Column 1').trim().length || 'Column 1'.length;
  return {
    nextValue,
    nextCursorStart: firstHeaderStart,
    nextCursorEnd: firstHeaderStart + firstHeaderLen,
  };
}

function stripQuotePrefix(line: string): { prefix: string; content: string } {
  const m = line.match(/^((?:\s*>\s?)+)(.*)$/);
  if (m) return { prefix: m[1], content: m[2] };
  return { prefix: '', content: line };
}

function looksLikePipeTableRow(content: string): boolean {
  const trimmed = content.trim();
  if (!trimmed.includes('|')) return false;
  if (/^\s*%%/.test(trimmed)) return false;
  return splitPipeRowCells(trimmed) !== null;
}

/**
 * Updates (inserts, replaces, or removes) the `%%vade-table:{...}%%` metadata line
 * immediately preceding the Nth GFM pipe table (`targetTableIndex`, 0-based) in Markdown text.
 */
export function updateNthMarkdownTableSizing(
  markdown: string,
  targetTableIndex: number,
  colWidths: (number | null)[],
  rowHeights: (number | null)[]
): string {
  if (!markdown || targetTableIndex < 0) return markdown;
  const usesCrlf = markdown.includes('\r\n');
  const normalized = markdown.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');

  let startLineIdx = 0;
  // Skip YAML frontmatter if present at start
  if (lines[0]?.replace(/^\uFEFF/, '') === '---') {
    for (let i = 1; i < lines.length; i++) {
      if (lines[i] === '---' || lines[i] === '...') {
        startLineIdx = i + 1;
        break;
      }
    }
  }

  let tableCount = 0;
  let inFence = false;
  let i = startLineIdx;

  while (i < lines.length) {
    const rawLine = lines[i];
    const { prefix, content } = stripQuotePrefix(rawLine);
    const trimmedContent = content.trim();

    if (/^```/.test(trimmedContent)) {
      inFence = !inFence;
      i += 1;
      continue;
    }
    if (inFence) {
      i += 1;
      continue;
    }

    if (i + 1 < lines.length && looksLikePipeTableRow(content)) {
      const nextStripped = stripQuotePrefix(lines[i + 1]);
      const delimAligns = parseTableDelimiterCells(nextStripped.content);
      if (delimAligns && delimAligns.length > 0) {
        if (tableCount === targetTableIndex) {
          const commentText = serializeTableSizingComment(colWidths, rowHeights);
          const formattedComment = commentText ? `${prefix}${commentText}` : null;

          const prevIdx = i - 1;
          const hasPrevSizing =
            prevIdx >= startLineIdx &&
            parseTableSizingCommentLine(stripQuotePrefix(lines[prevIdx]).content) !== null;

          const nextLines = [...lines];
          if (formattedComment) {
            if (hasPrevSizing) {
              nextLines[prevIdx] = formattedComment;
            } else {
              nextLines.splice(i, 0, formattedComment);
            }
          } else if (hasPrevSizing) {
            nextLines.splice(prevIdx, 1);
          }

          return nextLines.join(usesCrlf ? '\r\n' : '\n');
        }

        tableCount += 1;
        i += 2;
        while (i < lines.length) {
          const rowCheck = stripQuotePrefix(lines[i]);
          if (!looksLikePipeTableRow(rowCheck.content)) break;
          i += 1;
        }
        continue;
      }
    }

    i += 1;
  }

  return markdown;
}

