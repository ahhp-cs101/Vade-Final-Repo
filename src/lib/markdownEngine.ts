/**
 * Lightweight, zero-dependency GFM Markdown + Cloze Deletion parser for Vade
 * Clinical Notes and Spaced-Recall Flashcards.
 *
 * Security: produces a pure typed AST rendered via React elements — never raw HTML.
 * Supports headings, paragraphs, bold/italic/strikethrough/highlight, inline code,
 * fenced code blocks, ordered/unordered/task lists, blockquotes, horizontal rules,
 * safe links (http/https/mailto), pipe tables with column alignment, and inline
 * `{{c1::answer}}` / `{{c1::answer::hint}}` cloze segments (including inside table cells).
 */

export type TableAlign = 'left' | 'center' | 'right';

export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'break' }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'em'; children: InlineNode[] }
  | { type: 'del'; children: InlineNode[] }
  | { type: 'mark'; children: InlineNode[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; children: InlineNode[] }
  | { type: 'citation'; bookId: string; pageNumber: number; topicId?: string; label: string }
  | { type: 'wikilink'; target: string; label?: string }
  | { type: 'hashtag'; tag: string }
  | { type: 'cloze'; index: number; answer: string; hint?: string };

export interface MarkdownListItem {
  children: InlineNode[];
  checked?: boolean;
  lineIndex?: number;
  subItems?: MarkdownListItem[];
}

export type MarkdownBlock =
  | { type: 'heading'; depth: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'blockquote'; blocks: MarkdownBlock[] }
  | { type: 'code'; lang?: string; code: string }
  | { type: 'hr' }
  | { type: 'list'; ordered: boolean; start: number; items: MarkdownListItem[] }
  | {
      type: 'table';
      alignments: TableAlign[];
      headers: InlineNode[][];
      rows: InlineNode[][][];
    };

export const MARKDOWN_TABLE_TEMPLATE = [
  '| Feature | Clinical Pearl |',
  '| :--- | :--- |',
  '| Mechanism |  |',
  '| Dose / Target |  |',
].join('\n');

const SAFE_LINK_PROTOCOL_RE = /^(?:https?:\/\/|mailto:|#)/i;

export function sanitizeMarkdownUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/[\u0000-\u001F\s]/.test(trimmed)) return null;
  if (!SAFE_LINK_PROTOCOL_RE.test(trimmed)) return null;
  return trimmed;
}

export function parseVadeCiteUrl(
  rawUrl: string
): { bookId: string; pageNumber: number; topicId?: string } | null {
  const trimmed = rawUrl.trim();
  if (!/^vade-cite:\/\//i.test(trimmed)) return null;
  const rest = trimmed.replace(/^vade-cite:\/\//i, '');
  const qIdx = rest.indexOf('?');
  const pathPart = qIdx >= 0 ? rest.slice(0, qIdx) : rest;
  const queryPart = qIdx >= 0 ? rest.slice(qIdx + 1) : '';
  const segments = pathPart.split('/');
  if (segments.length < 2) return null;
  const rawBookId = segments[0];
  const rawPage = segments[1];
  if (!rawBookId) return null;
  let bookId = rawBookId;
  try {
    bookId = decodeURIComponent(rawBookId);
  } catch {
    return null;
  }
  const pageNumber = Math.floor(Number(rawPage));
  if (!Number.isFinite(pageNumber) || pageNumber < 1) return null;

  let topicId: string | undefined;
  if (queryPart) {
    for (const pair of queryPart.split('&')) {
      const eqIdx = pair.indexOf('=');
      if (eqIdx <= 0) continue;
      const k = pair.slice(0, eqIdx);
      const v = pair.slice(eqIdx + 1);
      if (k === 'topic' && v) {
        try {
          topicId = decodeURIComponent(v) || undefined;
        } catch {
          topicId = v;
        }
      }
    }
  }

  return {
    bookId,
    pageNumber,
    ...(topicId ? { topicId } : {}),
  };
}

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*$/;
const FENCE_OPEN_RE = /^```([a-zA-Z0-9_-]*)\s*$/;
const HR_RE = /^([-*_])(?:\s*\1){2,}\s*$/;
const UL_ITEM_RE = /^(\s*)([-*+])\s+(.*)$/;
const OL_ITEM_RE = /^(\s*)(\d+)[.)]\s+(.*)$/;
const TASK_PREFIX_RE = /^\[( |x|X)\]\s+(.*)$/;
const TABLE_SEP_CELL_RE = /^:?-{2,}:?$/;

function splitPipeRow(line: string): string[] {
  let working = line.trim();
  if (working.startsWith('|')) working = working.slice(1);
  if (working.endsWith('|') && !working.endsWith('\\|')) {
    working = working.slice(0, -1);
  }
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < working.length; i++) {
    const ch = working[i];
    if (ch === '\\' && i + 1 < working.length && working[i + 1] === '|') {
      cur += '|';
      i++;
      continue;
    }
    if (ch === '|') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function parseTableSeparatorRow(line: string): TableAlign[] | null {
  if (!line.includes('|') && !line.trim().startsWith(':')) return null;
  const trimmed = line.trim();
  if (!trimmed.includes('-')) return null;
  const cells = splitPipeRow(trimmed);
  if (cells.length === 0) return null;
  // Require at least one pipe in header or separator for single-column tables, or >= 2 cells
  if (cells.length === 1 && !trimmed.includes('|')) return null;
  const aligns: TableAlign[] = [];
  for (const cell of cells) {
    const clean = cell.replace(/\s+/g, '');
    if (!TABLE_SEP_CELL_RE.test(clean)) return null;
    const leftColon = clean.startsWith(':');
    const rightColon = clean.endsWith(':');
    if (leftColon && rightColon) aligns.push('center');
    else if (rightColon) aligns.push('right');
    else aligns.push('left');
  }
  return aligns;
}

function looksLikeTableRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || !trimmed.includes('|')) return false;
  // Avoid matching a blockquote or fence line as a table row
  if (trimmed.startsWith('>') || trimmed.startsWith('```')) return false;
  return true;
}

export function parseInlineMarkdown(
  input: string,
  options?: { parseCloze?: boolean; depth?: number }
): InlineNode[] {
  const parseCloze = options?.parseCloze ?? true;
  const depth = options?.depth ?? 0;
  if (!input) return [];
  if (depth > 8) return [{ type: 'text', text: input }];

  const nodes: InlineNode[] = [];
  let textBuf = '';

  const flushText = () => {
    if (textBuf) {
      nodes.push({ type: 'text', text: textBuf });
      textBuf = '';
    }
  };

  let i = 0;
  while (i < input.length) {
    const ch = input[i];

    // Hard or preserved line break inside block
    if (ch === '\n') {
      flushText();
      nodes.push({ type: 'break' });
      i += 1;
      continue;
    }

    // Backslash escape for common punctuation
    if (ch === '\\' && i + 1 < input.length && /[\\`*_{}[\]()#+\-.!|~=]/.test(input[i + 1])) {
      textBuf += input[i + 1];
      i += 2;
      continue;
    }

    // Inline <br> / <br/> break commonly pasted into Markdown table cells
    if (ch === '<' && /^<br\s*\/?>/i.test(input.slice(i))) {
      const m = input.slice(i).match(/^<br\s*\/?>/i)!;
      flushText();
      nodes.push({ type: 'break' });
      i += m[0].length;
      continue;
    }

    // Cloze deletion {{c1::answer}} or {{c1::answer::hint}}
    if (parseCloze && ch === '{' && input[i + 1] === '{') {
      const clozeMatch = input
        .slice(i)
        .match(/^\{\{c(\d+)::([^}]+?)\}\}/i);
      if (clozeMatch) {
        flushText();
        const rawInner = clozeMatch[2];
        const hintSplitIdx = rawInner.indexOf('::');
        const answer =
          hintSplitIdx >= 0 ? rawInner.slice(0, hintSplitIdx).trim() : rawInner.trim();
        const hint =
          hintSplitIdx >= 0 ? rawInner.slice(hintSplitIdx + 2).trim() || undefined : undefined;
        nodes.push({
          type: 'cloze',
          index: Number(clozeMatch[1]) || 1,
          answer,
          ...(hint ? { hint } : {}),
        });
        i += clozeMatch[0].length;
        continue;
      }
    }

    // Inline code span `...`
    if (ch === '`') {
      const closeIdx = input.indexOf('`', i + 1);
      if (closeIdx > i + 1) {
        flushText();
        nodes.push({ type: 'code', text: input.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
        continue;
      }
    }

    // Obsidian Wikilink [[Target]] or [[Target|Display Label]]
    if (ch === '[' && input[i + 1] === '[') {
      const closeDouble = input.indexOf(']]', i + 2);
      const nextNewline = input.indexOf('\n', i + 2);
      if (closeDouble > i + 2 && (nextNewline === -1 || closeDouble < nextNewline)) {
        const inner = input.slice(i + 2, closeDouble).trim();
        if (inner && !inner.includes('[')) {
          const pipeIdx = inner.indexOf('|');
          const target = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
          const label = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() || undefined : undefined;
          if (target) {
            flushText();
            nodes.push({
              type: 'wikilink',
              target,
              ...(label ? { label } : {}),
            });
            i = closeDouble + 2;
            continue;
          }
        }
      }
    }

    // Link [label](url) — supports one level of balanced parentheses in URLs
    if (ch === '[') {
      const closeBracket = input.indexOf(']', i + 1);
      if (closeBracket > i && input[closeBracket + 1] === '(') {
        let depthParen = 1;
        let scan = closeBracket + 2;
        let closeParen = -1;
        while (scan < input.length) {
          if (input[scan] === '(') depthParen++;
          else if (input[scan] === ')') {
            depthParen--;
            if (depthParen === 0) {
              closeParen = scan;
              break;
            }
          }
          scan++;
        }
        if (closeParen > closeBracket + 2) {
          const labelText = input.slice(i + 1, closeBracket);
          const rawHref = input.slice(closeBracket + 2, closeParen);
          const citeTarget = parseVadeCiteUrl(rawHref);
          if (citeTarget) {
            flushText();
            nodes.push({
              type: 'citation',
              bookId: citeTarget.bookId,
              pageNumber: citeTarget.pageNumber,
              ...(citeTarget.topicId ? { topicId: citeTarget.topicId } : {}),
              label: labelText.trim() || `p. ${citeTarget.pageNumber}`,
            });
            i = closeParen + 1;
            continue;
          }
          const safeHref = sanitizeMarkdownUrl(rawHref);
          flushText();
          const labelNodes = parseInlineMarkdown(labelText, {
            parseCloze,
            depth: depth + 1,
          });
          if (safeHref) {
            nodes.push({ type: 'link', href: safeHref, children: labelNodes });
          } else {
            nodes.push(...labelNodes);
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Inline Obsidian #tag (must be preceded by start or whitespace/open-paren and start with a letter)
    if (ch === '#') {
      const prevChar = i > 0 ? input[i - 1] : '';
      if (i === 0 || /[\s(>:]/.test(prevChar)) {
        const tagMatch = input.slice(i).match(/^#([a-zA-Z][a-zA-Z0-9_/-]{0,48})/);
        if (tagMatch) {
          const cleanTag = tagMatch[1].replace(/\/+$/, '');
          if (cleanTag) {
            flushText();
            nodes.push({ type: 'hashtag', tag: cleanTag });
            i += 1 + cleanTag.length;
            continue;
          }
        }
      }
    }

    // Bold + Italic ***...*** or ___...___
    if (
      (input.startsWith('***', i) || input.startsWith('___', i)) &&
      i + 3 < input.length
    ) {
      const marker = input.slice(i, i + 3);
      const closeIdx = input.indexOf(marker, i + 3);
      if (closeIdx > i + 3) {
        flushText();
        nodes.push({
          type: 'strong',
          children: [
            {
              type: 'em',
              children: parseInlineMarkdown(input.slice(i + 3, closeIdx), {
                parseCloze,
                depth: depth + 1,
              }),
            },
          ],
        });
        i = closeIdx + 3;
        continue;
      }
    }

    // Bold **...** or __...__
    if (input.startsWith('**', i) || input.startsWith('__', i)) {
      const marker = input.slice(i, i + 2);
      const prevChar = i > 0 ? input[i - 1] : '';
      const canOpenUnderscore =
        marker === '**' || !/[a-zA-Z0-9]/.test(prevChar);
      if (canOpenUnderscore && i + 2 < input.length && !/\s/.test(input[i + 2])) {
        const closeIdx = input.indexOf(marker, i + 2);
        if (closeIdx > i + 2 && !/\s/.test(input[closeIdx - 1])) {
          flushText();
          nodes.push({
            type: 'strong',
            children: parseInlineMarkdown(input.slice(i + 2, closeIdx), {
              parseCloze,
              depth: depth + 1,
            }),
          });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Strikethrough ~~...~~
    if (input.startsWith('~~', i) && i + 2 < input.length && !/\s/.test(input[i + 2])) {
      const closeIdx = input.indexOf('~~', i + 2);
      if (closeIdx > i + 2 && !/\s/.test(input[closeIdx - 1])) {
        flushText();
        nodes.push({
          type: 'del',
          children: parseInlineMarkdown(input.slice(i + 2, closeIdx), {
            parseCloze,
            depth: depth + 1,
          }),
        });
        i = closeIdx + 2;
        continue;
      }
    }

    // Highlight ==...== (Obsidian / study emphasis)
    if (input.startsWith('==', i) && i + 2 < input.length && !/\s/.test(input[i + 2])) {
      const closeIdx = input.indexOf('==', i + 2);
      if (closeIdx > i + 2 && !/\s/.test(input[closeIdx - 1])) {
        flushText();
        nodes.push({
          type: 'mark',
          children: parseInlineMarkdown(input.slice(i + 2, closeIdx), {
            parseCloze,
            depth: depth + 1,
          }),
        });
        i = closeIdx + 2;
        continue;
      }
    }

    // Italic *...* or _..._
    if ((ch === '*' || ch === '_') && i + 1 < input.length && !/\s/.test(input[i + 1])) {
      const prevChar = i > 0 ? input[i - 1] : '';
      const canOpen = ch === '*' || !/[a-zA-Z0-9]/.test(prevChar);
      if (canOpen) {
        let closeIdx = -1;
        let searchFrom = i + 1;
        while (searchFrom < input.length) {
          const found = input.indexOf(ch, searchFrom);
          if (found === -1) break;
          // Ignore double markers inside *...*
          if (input[found + 1] === ch) {
            searchFrom = found + 2;
            continue;
          }
          const nextChar = found + 1 < input.length ? input[found + 1] : '';
          if (
            found > i + 1 &&
            !/\s/.test(input[found - 1]) &&
            (ch === '*' || !/[a-zA-Z0-9]/.test(nextChar))
          ) {
            closeIdx = found;
            break;
          }
          searchFrom = found + 1;
        }
        if (closeIdx > i + 1) {
          flushText();
          nodes.push({
            type: 'em',
            children: parseInlineMarkdown(input.slice(i + 1, closeIdx), {
              parseCloze,
              depth: depth + 1,
            }),
          });
          i = closeIdx + 1;
          continue;
        }
      }
    }

    textBuf += ch;
    i += 1;
  }

  flushText();
  return nodes;
}

export function parseMarkdownBlocks(
  rawText: string,
  options?: { parseCloze?: boolean }
): MarkdownBlock[] {
  const parseCloze = options?.parseCloze ?? true;
  const normalized = rawText.replace(/\r\n?/g, '\n');
  if (!normalized.trim()) return [];

  const lines = normalized.split('\n');
  const blocks: MarkdownBlock[] = [];
  let idx = 0;

  const isBlockBoundary = (lineIdx: number): boolean => {
    if (lineIdx >= lines.length) return true;
    const line = lines[lineIdx];
    const trimmed = line.trim();
    if (!trimmed) return true;
    if (FENCE_OPEN_RE.test(trimmed)) return true;
    if (HEADING_RE.test(trimmed)) return true;
    if (HR_RE.test(trimmed)) return true;
    if (trimmed.startsWith('>')) return true;
    if (UL_ITEM_RE.test(line) || OL_ITEM_RE.test(line)) return true;
    if (
      lineIdx + 1 < lines.length &&
      looksLikeTableRow(line) &&
      parseTableSeparatorRow(lines[lineIdx + 1]) !== null
    ) {
      return true;
    }
    return false;
  };

  while (idx < lines.length) {
    const line = lines[idx];
    const trimmed = line.trim();

    if (!trimmed) {
      idx += 1;
      continue;
    }

    // 1. Fenced Code Block
    const fenceMatch = trimmed.match(FENCE_OPEN_RE);
    if (fenceMatch) {
      const lang = fenceMatch[1] || undefined;
      idx += 1;
      const codeLines: string[] = [];
      while (idx < lines.length && !/^```\s*$/.test(lines[idx].trim())) {
        codeLines.push(lines[idx]);
        idx += 1;
      }
      if (idx < lines.length && /^```\s*$/.test(lines[idx].trim())) {
        idx += 1;
      }
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // 2. ATX Heading
    const headingMatch = trimmed.match(HEADING_RE);
    if (headingMatch) {
      const depth = Math.min(6, Math.max(1, headingMatch[1].length)) as 1 | 2 | 3 | 4 | 5 | 6;
      blocks.push({
        type: 'heading',
        depth,
        children: parseInlineMarkdown(headingMatch[2], { parseCloze }),
      });
      idx += 1;
      continue;
    }

    // 3. GFM Pipe Table (Header + Separator + 0..N Rows)
    if (idx + 1 < lines.length && looksLikeTableRow(line)) {
      const alignments = parseTableSeparatorRow(lines[idx + 1]);
      if (alignments) {
        const rawHeaders = splitPipeRow(line);
        const colCount = Math.max(alignments.length, rawHeaders.length);
        const normAlignments: TableAlign[] = Array.from(
          { length: colCount },
          (_, c) => alignments[c] ?? 'left'
        );
        const headers = Array.from({ length: colCount }, (_, c) =>
          parseInlineMarkdown(rawHeaders[c] ?? '', { parseCloze })
        );
        idx += 2;
        const rows: InlineNode[][][] = [];
        while (idx < lines.length && looksLikeTableRow(lines[idx])) {
          // Stop if another header+separator starts cleanly? Usually consecutive rows belong to table
          const rawCells = splitPipeRow(lines[idx]);
          rows.push(
            Array.from({ length: colCount }, (_, c) =>
              parseInlineMarkdown(rawCells[c] ?? '', { parseCloze })
            )
          );
          idx += 1;
        }
        blocks.push({
          type: 'table',
          alignments: normAlignments,
          headers,
          rows,
        });
        continue;
      }
    }

    // 4. Horizontal Rule
    if (HR_RE.test(trimmed)) {
      blocks.push({ type: 'hr' });
      idx += 1;
      continue;
    }

    // 5. Blockquote (> ...)
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (idx < lines.length && lines[idx].trim().startsWith('>')) {
        quoteLines.push(lines[idx].trim().replace(/^>\s?/, ''));
        idx += 1;
      }
      blocks.push({
        type: 'blockquote',
        blocks: parseMarkdownBlocks(quoteLines.join('\n'), { parseCloze }),
      });
      continue;
    }

    // 6. Ordered or Unordered List (supports simple 1-level nested items by indentation)
    const firstUl = line.match(UL_ITEM_RE);
    const firstOl = line.match(OL_ITEM_RE);
    if (firstUl || firstOl) {
      const ordered = Boolean(firstOl && !firstUl);
      const baseIndent = (firstUl ?? firstOl)![1].length;
      const start = ordered ? Number(firstOl![2]) || 1 : 1;
      const items: MarkdownListItem[] = [];

      while (idx < lines.length) {
        const curLine = lines[idx];
        if (!curLine.trim()) break;
        const ulM = curLine.match(UL_ITEM_RE);
        const olM = curLine.match(OL_ITEM_RE);
        const m = ulM ?? olM;
        if (!m) break;

        const indent = m[1].length;
        const curOrdered = Boolean(olM && !ulM);
        // Nested indented sub-item attached to previous top-level item
        if (indent >= baseIndent + 2 && items.length > 0) {
          const itemLineIndex = idx;
          let rawSub = m[3];
          let checked: boolean | undefined;
          if (!curOrdered) {
            const taskM = rawSub.match(TASK_PREFIX_RE);
            if (taskM) {
              checked = taskM[1].toLowerCase() === 'x';
              rawSub = taskM[2];
            }
          }
          const parent = items[items.length - 1];
          if (!parent.subItems) parent.subItems = [];
          parent.subItems.push({
            children: parseInlineMarkdown(rawSub, { parseCloze }),
            lineIndex: itemLineIndex,
            ...(checked !== undefined ? { checked } : {}),
          });
          idx += 1;
          continue;
        }

        if (curOrdered !== ordered && indent <= baseIndent) break;

        const itemLineIndex = idx;
        let rawItem = m[3];
        let checked: boolean | undefined;
        if (!ordered) {
          const taskM = rawItem.match(TASK_PREFIX_RE);
          if (taskM) {
            checked = taskM[1].toLowerCase() === 'x';
            rawItem = taskM[2];
          }
        }
        idx += 1;

        // Gather soft-wrapped continuation lines indented under this list item
        while (idx < lines.length) {
          const cont = lines[idx];
          if (!cont.trim()) break;
          if (UL_ITEM_RE.test(cont) || OL_ITEM_RE.test(cont)) break;
          if (/^\s{2,}\S/.test(cont)) {
            rawItem += `\n${cont.trim()}`;
            idx += 1;
          } else {
            break;
          }
        }

        items.push({
          children: parseInlineMarkdown(rawItem, { parseCloze }),
          lineIndex: itemLineIndex,
          ...(checked !== undefined ? { checked } : {}),
        });
      }

      blocks.push({ type: 'list', ordered, start, items });
      continue;
    }

    // 7. Paragraph (collect lines until blank line or next block opener)
    const paraLines: string[] = [line.trimEnd()];
    idx += 1;
    while (idx < lines.length && !isBlockBoundary(idx)) {
      paraLines.push(lines[idx].trimEnd());
      idx += 1;
    }
    blocks.push({
      type: 'paragraph',
      children: parseInlineMarkdown(paraLines.join('\n'), { parseCloze }),
    });
  }

  return blocks;
}

export function toggleMarkdownChecklistLine(rawText: string, lineIndex: number): string {
  if (!rawText || lineIndex < 0) return rawText;
  const usesCrlf = rawText.includes('\r\n');
  const lines = rawText.replace(/\r\n?/g, '\n').split('\n');
  if (lineIndex >= lines.length) return rawText;

  const line = lines[lineIndex];
  const m = line.match(/^(\s*[-*+]\s+\[)( |x|X)(\]\s+.*)$/);
  if (!m) return rawText;

  const nextMark = m[2].toLowerCase() === 'x' ? ' ' : 'x';
  lines[lineIndex] = `${m[1]}${nextMark}${m[3]}`;
  return lines.join(usesCrlf ? '\r\n' : '\n');
}

export function hasMarkdownSyntax(text: string): boolean {
  if (!text) return false;
  return (
    /(^|\n)\s{0,3}(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```)/m.test(text) ||
    /(^|\n)\s*\|?.+\|.+\n\s*\|?\s*:?-{2,}:?\s*\|/m.test(text) ||
    /\*\*[^*]+\*\*|~~[^~]+~~|==[^=]+==|`[^`]+`|\[[^\]]+\]\([^)]+\)|\[\[[^[\]\n]+\]\]/.test(text)
  );
}

/**
 * Strips Markdown formatting tokens and converts pipe tables / lists / headings
 * into clean, natural spoken prose while preserving `{{c1::...}}` cloze syntax
 * so downstream speech normalization handles cloze masking accurately.
 */
export function stripMarkdownForSpeech(rawText: string): string {
  if (!rawText) return '';
  const blocks = parseMarkdownBlocks(rawText, { parseCloze: false });
  if (blocks.length === 0) return rawText.trim();

  const flattenInline = (nodes: InlineNode[]): string =>
    nodes
      .map((node) => {
        switch (node.type) {
          case 'text':
            return node.text;
          case 'break':
            return ', ';
          case 'code':
            return node.text;
          case 'wikilink':
            return node.label ?? node.target;
          case 'citation':
            return node.label;
          case 'hashtag':
            return node.tag;
          case 'strong':
          case 'em':
          case 'del':
          case 'mark':
          case 'link':
            return flattenInline(node.children);
          case 'cloze':
            return `{{c${node.index}::${node.answer}${node.hint ? `::${node.hint}` : ''}}}`;
        }
      })
      .join('');

  const flattenBlocks = (blkList: MarkdownBlock[]): string[] => {
    const parts: string[] = [];
    for (const blk of blkList) {
      if (blk.type === 'heading' || blk.type === 'paragraph') {
        const s = flattenInline(blk.children).replace(/\s+/g, ' ').trim();
        if (s) parts.push(s);
      } else if (blk.type === 'blockquote') {
        parts.push(...flattenBlocks(blk.blocks));
      } else if (blk.type === 'list') {
        for (const item of blk.items) {
          const s = flattenInline(item.children).replace(/\s+/g, ' ').trim();
          if (s) parts.push(s.endsWith('.') ? s : `${s}.`);
          if (item.subItems) {
            for (const sub of item.subItems) {
              const ss = flattenInline(sub.children).replace(/\s+/g, ' ').trim();
              if (ss) parts.push(ss.endsWith('.') ? ss : `${ss}.`);
            }
          }
        }
      } else if (blk.type === 'table') {
        const headerTexts = blk.headers.map((h) => flattenInline(h).replace(/\s+/g, ' ').trim());
        if (blk.rows.length === 0) {
          const hLine = headerTexts.filter(Boolean).join(', ');
          if (hLine) parts.push(hLine);
        } else {
          for (const row of blk.rows) {
            const cellPairs: string[] = [];
            for (let c = 0; c < row.length; c++) {
              const val = flattenInline(row[c]).replace(/\s+/g, ' ').trim();
              if (!val) continue;
              const hdr = headerTexts[c];
              cellPairs.push(hdr ? `${hdr}: ${val}` : val);
            }
            if (cellPairs.length > 0) {
              parts.push(`${cellPairs.join(', ')}.`);
            }
          }
        }
      } else if (blk.type === 'code') {
        const s = blk.code.replace(/\s+/g, ' ').trim();
        if (s) parts.push(s);
      }
    }
    return parts;
  };

  return flattenBlocks(blocks).join(' ').replace(/\s+/g, ' ').trim();
}
