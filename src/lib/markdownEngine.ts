/**
 * Lightweight, zero-dependency Obsidian-flavored GFM Markdown + MathJax + Cloze parser
 * for Vade Clinical Notes and Spaced-Recall Flashcards.
 *
 * Security: produces a pure typed AST rendered via React elements — never raw HTML.
 * Supports:
 * - Obsidian YAML Frontmatter Properties (`--- ... ---`), stripped from body & previews
 * - Obsidian Comments (`%% ... %%`, inline and multi-line outside code)
 * - Obsidian Callouts (`> [!note]`, `> [!tip]+ Custom`, `> [!warning]- Collapsed`, etc.)
 * - Obsidian Wikilinks & Section/Block Links (`[[Note]]`, `[[Note|Alias]]`, `[[Note#Heading]]`, `[[Note#^block-id]]`, `[[#Heading]]`)
 * - Obsidian Note Embeds (`![[Note]]`, `![[Note#Heading]]`, `![[Note|Alias]]`)
 * - Extended Checkboxes (`- [ ]`, `- [x]`, `- [/]`, `- [-]`, `- [>]`, `- [<]`, `- [!]`, `- [?]`, `- [*]`)
 * - Footnotes (`[^1]`, `^[inline note]`, `[^1]: footnote body`) & Block IDs (`^block-id`)
 * - Headings, paragraphs, bold/italic/strikethrough/highlight (`== ==`), inline/fenced code,
 *   ordered/unordered lists, blockquotes, horizontal rules, safe links, pipe tables, MathJax,
 *   Vade citations (`vade-cite://`), hashtags (`#tag`), and Anki clozes (`{{c1::...}}`).
 */

import { latexToSpokenText } from './mathSpeech';
import {
  extractTargetPathAndPage,
  isSupportedNoteMediaFile,
  parseObsidianEmbedDimensions,
  parseVadeMediaUrl,
} from './noteMedia';

export type TableAlign = 'left' | 'center' | 'right';

export interface ObsidianProperty {
  key: string;
  value: string | string[];
}

export interface MarkdownFrontmatter {
  raw: string;
  properties: ObsidianProperty[];
  tags: string[];
  aliases: string[];
  body: string;
  bodyLineOffset: number;
}

export interface MarkdownFootnoteDef {
  id: string;
  blocks: MarkdownBlock[];
}

export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'break' }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'em'; children: InlineNode[] }
  | { type: 'del'; children: InlineNode[] }
  | { type: 'mark'; children: InlineNode[] }
  | { type: 'code'; text: string }
  | { type: 'math'; tex: string; display: boolean }
  | { type: 'link'; href: string; children: InlineNode[] }
  | { type: 'citation'; bookId: string; pageNumber: number; topicId?: string; label: string }
  | {
      type: 'wikilink';
      target: string;
      noteTarget?: string;
      heading?: string;
      blockId?: string;
      label?: string;
      embed?: boolean;
    }
  | { type: 'hashtag'; tag: string }
  | { type: 'footnoteRef'; id: string }
  | { type: 'inlineFootnote'; children: InlineNode[] }
  | { type: 'cloze'; index: number; answer: string; hint?: string }
  | {
      type: 'media';
      src: string;
      alt: string;
      width?: number;
      height?: number;
      pageNumber?: number;
      isObsidianEmbed?: boolean;
    };

export interface MarkdownListItem {
  children: InlineNode[];
  checked?: boolean;
  taskMark?: string;
  lineIndex?: number;
  blockId?: string;
  subItems?: MarkdownListItem[];
}

export type MarkdownBlock =
  | { type: 'heading'; depth: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[]; blockId?: string }
  | { type: 'paragraph'; children: InlineNode[]; blockId?: string }
  | { type: 'blockquote'; blocks: MarkdownBlock[] }
  | {
      type: 'callout';
      calloutType: string;
      title: string;
      fold?: 'open' | 'closed';
      blocks: MarkdownBlock[];
    }
  | { type: 'code'; lang?: string; code: string }
  | { type: 'math'; tex: string }
  | { type: 'hr' }
  | { type: 'list'; ordered: boolean; start: number; items: MarkdownListItem[] }
  | {
      type: 'table';
      tableIndex?: number;
      alignments: TableAlign[];
      headers: InlineNode[][];
      rows: InlineNode[][][];
      colWidths?: (number | null)[];
      rowHeights?: (number | null)[];
    };

export const TABLE_COL_WIDTH_MIN = 64;
export const TABLE_COL_WIDTH_MAX = 480;
export const TABLE_ROW_HEIGHT_MIN = 28;
export const TABLE_ROW_HEIGHT_MAX = 240;

export interface TableSizingMetadata {
  colWidths: (number | null)[];
  rowHeights: (number | null)[];
}

export function clampTableColWidth(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return Math.max(TABLE_COL_WIDTH_MIN, Math.min(TABLE_COL_WIDTH_MAX, Math.round(value)));
}

export function clampTableRowHeight(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return Math.max(TABLE_ROW_HEIGHT_MIN, Math.min(TABLE_ROW_HEIGHT_MAX, Math.round(value)));
}

function trimTrailingNullSizes(list: (number | null)[]): (number | null)[] {
  let end = list.length;
  while (end > 0 && list[end - 1] === null) end--;
  return list.slice(0, end);
}

export function serializeTableSizingComment(
  colWidths?: (number | null)[],
  rowHeights?: (number | null)[]
): string | null {
  const cols = trimTrailingNullSizes((colWidths ?? []).map(clampTableColWidth));
  const rows = trimTrailingNullSizes((rowHeights ?? []).map(clampTableRowHeight));
  const hasAnyCol = cols.some((v) => v !== null);
  const hasAnyRow = rows.some((v) => v !== null);
  if (!hasAnyCol && !hasAnyRow) return null;
  const payload: { cols?: (number | null)[]; rows?: (number | null)[] } = {};
  if (hasAnyCol) payload.cols = cols;
  if (hasAnyRow) payload.rows = rows;
  return `%%vade-table:${JSON.stringify(payload)}%%`;
}

const VADE_TABLE_SIZING_LINE_RE = /^\s*%%vade-table:(\{[^\n]+\})%%\s*$/;

export function parseTableSizingCommentLine(line: string): TableSizingMetadata | null {
  const match = line.match(VADE_TABLE_SIZING_LINE_RE);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1]) as { cols?: unknown; rows?: unknown };
    if (!parsed || typeof parsed !== 'object') return null;
    const colWidths = Array.isArray(parsed.cols)
      ? parsed.cols.slice(0, 16).map(clampTableColWidth)
      : [];
    const rowHeights = Array.isArray(parsed.rows)
      ? parsed.rows.slice(0, 64).map(clampTableRowHeight)
      : [];
    if (
      !colWidths.some((v) => v !== null) &&
      !rowHeights.some((v) => v !== null)
    ) {
      return null;
    }
    return { colWidths, rowHeights };
  } catch {
    return null;
  }
}

export interface ParsedMarkdownDocument {
  frontmatter: MarkdownFrontmatter | null;
  blocks: MarkdownBlock[];
  footnotes: MarkdownFootnoteDef[];
}

export const MARKDOWN_TABLE_TEMPLATE = [
  '| Feature | Clinical Pearl |',
  '| :--- | :--- |',
  '| Mechanism |  |',
  '| Dose / Target |  |',
].join('\n');

export const OBSIDIAN_CALLOUT_TEMPLATE = [
  '> [!note] Clinical Pearl',
  '> Key diagnostic or bedside takeaway.',
].join('\n');

const SAFE_LINK_PROTOCOL_RE = /^(?:https?:\/\/|mailto:|#)/i;

export function sanitizeMarkdownUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/[\u0000-\u001F\s]/.test(trimmed)) return null;
  if (!SAFE_LINK_PROTOCOL_RE.test(trimmed)) return null;
  return trimmed;
}

const UNSAFE_MEDIA_PROTOCOL_RE = /^(?:javascript|data|vbscript|file|blob):/i;
const GENERIC_PROTOCOL_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

export function sanitizeMarkdownMediaUrl(rawUrl: string): string | null {
  let trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/[\u0000-\u001F\r\n]/.test(trimmed)) return null;
  if (trimmed.startsWith('<') && trimmed.endsWith('>') && trimmed.length > 2) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  if (!trimmed) return null;
  if (UNSAFE_MEDIA_PROTOCOL_RE.test(trimmed)) return null;
  if (/^vade-media:\/\//i.test(trimmed)) {
    return parseVadeMediaUrl(trimmed) ? trimmed : null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return /\s/.test(trimmed) ? null : trimmed;
  }
  if (GENERIC_PROTOCOL_RE.test(trimmed)) return null;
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

/**
 * Splits an Obsidian wikilink target like `Airway#RSI`, `Airway#^b1`, or `#Heading`
 * into its base note title, optional heading, and optional block ID.
 */
export function resolveWikilinkParts(rawTarget: string): {
  noteTarget: string;
  heading?: string;
  blockId?: string;
} {
  const trimmed = rawTarget.trim();
  const hashIdx = trimmed.indexOf('#');
  if (hashIdx === -1) {
    return { noteTarget: trimmed };
  }
  const noteTarget = trimmed.slice(0, hashIdx).trim();
  const fragment = trimmed.slice(hashIdx + 1).trim();
  if (!fragment) {
    return { noteTarget };
  }
  if (fragment.startsWith('^') && fragment.length > 1) {
    return { noteTarget, blockId: fragment.slice(1).trim() };
  }
  const blockHashIdx = fragment.indexOf('#^');
  if (blockHashIdx !== -1) {
    const heading = fragment.slice(0, blockHashIdx).trim();
    const blockId = fragment.slice(blockHashIdx + 2).trim();
    return {
      noteTarget,
      ...(heading ? { heading } : {}),
      ...(blockId ? { blockId } : {}),
    };
  }
  return { noteTarget, heading: fragment };
}

function stripYamlQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseYamlListValues(rawVal: string, normalizeTags: boolean): string[] {
  const cleanVal = (s: string) => {
    const unquoted = stripYamlQuotes(s);
    return normalizeTags ? unquoted.replace(/^#+/, '').trim().toLowerCase() : unquoted;
  };
  const trimmed = rawVal.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1);
    return inner.split(',').map(cleanVal).filter(Boolean);
  }
  if (trimmed.includes(',')) {
    return trimmed.split(',').map(cleanVal).filter(Boolean);
  }
  const one = cleanVal(trimmed);
  return one ? [one] : [];
}

/**
 * Extracts Obsidian-compatible YAML frontmatter (`--- ... ---`) at the top of a note.
 * Preserves `bodyLineOffset` so checklist line indices still align with raw document lines.
 */
export function parseMarkdownFrontmatter(rawText: string): MarkdownFrontmatter | null {
  if (!rawText) return null;
  const normalized = rawText.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/) ?? normalized.match(/^---\n---(?:\n|$)/);
  if (!match) return null;

  const yamlBlock = match.length > 1 ? (match[1] ?? '') : '';
  const consumed = match[0];
  const body = normalized.slice(consumed.length);
  const bodyLineOffset = consumed.split('\n').length - 1;

  const properties: ObsidianProperty[] = [];
  const tags: string[] = [];
  const aliases: string[] = [];

  let activeProp: ObsidianProperty | null = null;
  let activeKeyLower = '';

  const pushTag = (raw: string) => {
    const t = stripYamlQuotes(raw).replace(/^#+/, '').trim().toLowerCase();
    if (t && !tags.includes(t)) tags.push(t);
  };
  const pushAlias = (raw: string) => {
    const a = stripYamlQuotes(raw);
    if (a && !aliases.includes(a)) aliases.push(a);
  };

  for (const line of yamlBlock.split('\n')) {
    const bulletMatch = line.match(/^\s+-\s+(.+)$/);
    if (bulletMatch && activeProp) {
      const item = stripYamlQuotes(bulletMatch[1]);
      if (item) {
        if (Array.isArray(activeProp.value)) {
          activeProp.value.push(item);
        } else if (activeProp.value) {
          activeProp.value = [activeProp.value, item];
        } else {
          activeProp.value = [item];
        }
        if (activeKeyLower === 'tags' || activeKeyLower === 'tag') pushTag(item);
        if (activeKeyLower === 'aliases' || activeKeyLower === 'alias') pushAlias(item);
      }
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
    if (!kvMatch) {
      if (!line.trim()) {
        activeProp = null;
        activeKeyLower = '';
      }
      continue;
    }

    const key = kvMatch[1].trim();
    const keyLower = key.toLowerCase();
    const rawVal = kvMatch[2].trim();

    if (!rawVal) {
      const prop: ObsidianProperty = { key, value: [] };
      properties.push(prop);
      activeProp = prop;
      activeKeyLower = keyLower;
      continue;
    }

    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      const arr = parseYamlListValues(rawVal, false);
      const prop: ObsidianProperty = { key, value: arr };
      properties.push(prop);
      activeProp = prop;
      activeKeyLower = keyLower;
      if (keyLower === 'tags' || keyLower === 'tag') {
        for (const v of arr) pushTag(v);
      } else if (keyLower === 'aliases' || keyLower === 'alias') {
        for (const v of arr) pushAlias(v);
      }
      continue;
    }

    const scalar = stripYamlQuotes(rawVal);
    const prop: ObsidianProperty = { key, value: scalar };
    properties.push(prop);
    activeProp = prop;
    activeKeyLower = keyLower;

    if (keyLower === 'tags' || keyLower === 'tag') {
      for (const v of parseYamlListValues(rawVal, true)) pushTag(v);
    } else if (keyLower === 'aliases' || keyLower === 'alias') {
      for (const v of parseYamlListValues(rawVal, false)) pushAlias(v);
    }
  }

  return {
    raw: consumed,
    properties,
    tags,
    aliases,
    body,
    bodyLineOffset,
  };
}

/**
 * Strips Obsidian `%% ... %%` comments (inline & multi-line) outside fenced code blocks
 * and inline code spans while preserving exact line breaks so line indices remain stable.
 */
export function stripObsidianComments(rawText: string): string {
  if (!rawText || !rawText.includes('%%')) return rawText;
  const normalized = rawText.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const outLines: string[] = [];
  let inFence = false;
  let inBlockComment = false;

  for (const line of lines) {
    if (!inBlockComment && /^\s{0,3}```/.test(line)) {
      inFence = !inFence;
      outLines.push(line);
      continue;
    }
    if (inFence) {
      outLines.push(line);
      continue;
    }

    let i = 0;
    let out = '';
    while (i < line.length) {
      if (inBlockComment) {
        const closePos = line.indexOf('%%', i);
        if (closePos === -1) {
          i = line.length;
        } else {
          inBlockComment = false;
          i = closePos + 2;
        }
        continue;
      }

      if (line[i] === '`') {
        const closeTick = line.indexOf('`', i + 1);
        if (closeTick !== -1) {
          out += line.slice(i, closeTick + 1);
          i = closeTick + 1;
          continue;
        }
      }

      if (line[i] === '%' && line[i + 1] === '%' && isUnescapedAt(line, i)) {
        const closeSameLine = line.indexOf('%%', i + 2);
        if (closeSameLine !== -1) {
          i = closeSameLine + 2;
          continue;
        }
        inBlockComment = true;
        i = line.length;
        continue;
      }

      out += line[i];
      i += 1;
    }
    outLines.push(out);
  }

  return outLines.join('\n');
}

const CALLOUT_HEADER_RE = /^\[!\s*([a-zA-Z][a-zA-Z0-9_-]*)\s*\](?:([+-])\s*(.*)|(?:\s+(.*))?)$/;
const CALLOUT_DEFAULT_TITLES: Record<string, string> = {
  note: 'Note',
  abstract: 'Abstract',
  summary: 'Summary',
  tldr: 'TL;DR',
  info: 'Info',
  todo: 'To-Do',
  tip: 'Tip',
  hint: 'Hint',
  important: 'Important',
  success: 'Success',
  check: 'Check',
  done: 'Done',
  question: 'Question',
  help: 'Help',
  faq: 'FAQ',
  warning: 'Warning',
  caution: 'Caution',
  attention: 'Attention',
  failure: 'Failure',
  fail: 'Fail',
  missing: 'Missing',
  danger: 'Danger',
  error: 'Error',
  bug: 'Bug',
  example: 'Example',
  quote: 'Quote',
  cite: 'Cite',
};

function formatCalloutDefaultTitle(kind: string): string {
  const lower = kind.toLowerCase();
  if (CALLOUT_DEFAULT_TITLES[lower]) return CALLOUT_DEFAULT_TITLES[lower];
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*$/;
const FENCE_OPEN_RE = /^```([a-zA-Z0-9_-]*)\s*$/;
const HR_RE = /^([-*_])(?:\s*\1){2,}\s*$/;
const UL_ITEM_RE = /^(\s*)([-*+])\s+(.*)$/;
const OL_ITEM_RE = /^(\s*)(\d+)[.)]\s+(.*)$/;
const TASK_PREFIX_RE = /^\[( |x|X|\/|-|>|<|!|\?|\*)\]\s+(.*)$/;
const TABLE_SEP_CELL_RE = /^:?-{2,}:?$/;
const FOOTNOTE_DEF_START_RE = /^\[\^([A-Za-z0-9_-]+)\]:\s*(.*)$/;
const TRAILING_BLOCK_ID_RE = /\s+\^([A-Za-z0-9][A-Za-z0-9-]{0,48})\s*$/;
const LATEX_MATH_ENV_OPEN_RE =
  /^\\begin\{(equation\*?|align\*?|aligned|gather\*?|multline\*?|eqnarray\*?|cases|split|pmatrix|bmatrix|vmatrix|Vmatrix)\}/;

function extractTrailingBlockId(text: string): { cleanText: string; blockId?: string } {
  if (!text.includes('^')) return { cleanText: text };
  const m = text.match(TRAILING_BLOCK_ID_RE);
  if (!m) return { cleanText: text };
  return {
    cleanText: text.slice(0, m.index ?? text.length).trimEnd(),
    blockId: m[1],
  };
}

function isUnescapedAt(str: string, idx: number): boolean {
  let backslashes = 0;
  let k = idx - 1;
  while (k >= 0 && str[k] === '\\') {
    backslashes++;
    k--;
  }
  return backslashes % 2 === 0;
}

function findNextUnescapedSeq(str: string, seq: string, fromIdx: number): number {
  let pos = fromIdx;
  while (pos < str.length) {
    const found = str.indexOf(seq, pos);
    if (found === -1) return -1;
    if (isUnescapedAt(str, found)) return found;
    pos = found + 1;
  }
  return -1;
}

function tryConsumeBlockMath(
  lines: string[],
  startIdx: number
): { tex: string; nextIdx: number } | null {
  const firstTrimmed = lines[startIdx].trim();

  if (firstTrimmed.startsWith('$$')) {
    const afterOpen = firstTrimmed.slice(2);
    const sameLineClose = findNextUnescapedSeq(afterOpen, '$$', 0);
    if (sameLineClose !== -1) {
      const trailing = afterOpen.slice(sameLineClose + 2).trim();
      const inner = afterOpen.slice(0, sameLineClose).trim();
      if (!trailing && inner) {
        return { tex: inner, nextIdx: startIdx + 1 };
      }
      return null;
    }

    const collected: string[] = [];
    if (afterOpen.trim()) collected.push(afterOpen);
    for (let j = startIdx + 1; j < lines.length; j++) {
      const cur = lines[j];
      const curTrim = cur.trim();
      const closeIdx = findNextUnescapedSeq(curTrim, '$$', 0);
      if (closeIdx !== -1 && curTrim.slice(closeIdx + 2).trim() === '') {
        const beforeClose = curTrim.slice(0, closeIdx);
        if (beforeClose.trim()) collected.push(beforeClose);
        const tex = collected.join('\n').trim();
        return tex ? { tex, nextIdx: j + 1 } : null;
      }
      collected.push(cur);
    }
    return null;
  }

  if (firstTrimmed.startsWith('\\[')) {
    const afterOpen = firstTrimmed.slice(2);
    const sameLineClose = findNextUnescapedSeq(afterOpen, '\\]', 0);
    if (sameLineClose !== -1) {
      const trailing = afterOpen.slice(sameLineClose + 2).trim();
      const inner = afterOpen.slice(0, sameLineClose).trim();
      if (!trailing && inner) {
        return { tex: inner, nextIdx: startIdx + 1 };
      }
      return null;
    }

    const collected: string[] = [];
    if (afterOpen.trim()) collected.push(afterOpen);
    for (let j = startIdx + 1; j < lines.length; j++) {
      const cur = lines[j];
      const curTrim = cur.trim();
      const closeIdx = findNextUnescapedSeq(curTrim, '\\]', 0);
      if (closeIdx !== -1 && curTrim.slice(closeIdx + 2).trim() === '') {
        const beforeClose = curTrim.slice(0, closeIdx);
        if (beforeClose.trim()) collected.push(beforeClose);
        const tex = collected.join('\n').trim();
        return tex ? { tex, nextIdx: j + 1 } : null;
      }
      collected.push(cur);
    }
    return null;
  }

  const envMatch = firstTrimmed.match(LATEX_MATH_ENV_OPEN_RE);
  if (envMatch) {
    const endToken = `\\end{${envMatch[1]}}`;
    const sameLineEnd = firstTrimmed.indexOf(endToken, envMatch[0].length);
    if (sameLineEnd !== -1 && firstTrimmed.slice(sameLineEnd + endToken.length).trim() === '') {
      return { tex: firstTrimmed, nextIdx: startIdx + 1 };
    }
    const collected = [lines[startIdx]];
    for (let j = startIdx + 1; j < lines.length; j++) {
      collected.push(lines[j]);
      const curTrim = lines[j].trim();
      const endPos = curTrim.indexOf(endToken);
      if (endPos !== -1 && curTrim.slice(endPos + endToken.length).trim() === '') {
        return { tex: collected.join('\n').trim(), nextIdx: j + 1 };
      }
    }
    return null;
  }

  return null;
}

function splitPipeRow(line: string): string[] {
  let working = line.trim();
  if (working.startsWith('|')) working = working.slice(1);
  if (working.endsWith('|') && isUnescapedAt(working, working.length - 1)) {
    working = working.slice(0, -1);
  }
  const cells: string[] = [];
  let cur = '';
  let inCode = false;
  let inMath = false;
  let inWikilink = false;

  for (let i = 0; i < working.length; i++) {
    const ch = working[i];
    if (ch === '\\' && i + 1 < working.length && working[i + 1] === '|') {
      cur += '|';
      i++;
      continue;
    }

    if (!inWikilink && !inMath && ch === '`') {
      if (inCode) {
        inCode = false;
      } else if (working.indexOf('`', i + 1) !== -1) {
        inCode = true;
      }
      cur += ch;
      continue;
    }

    if (!inCode && !inMath && ch === '[' && working[i + 1] === '[') {
      if (working.indexOf(']]', i + 2) !== -1) {
        inWikilink = true;
      }
      cur += '[[';
      i++;
      continue;
    }

    if (inWikilink && ch === ']' && working[i + 1] === ']') {
      inWikilink = false;
      cur += ']]';
      i++;
      continue;
    }

    if (!inCode && !inWikilink && ch === '$' && isUnescapedAt(working, i)) {
      if (inMath) {
        inMath = false;
      } else if (findNextUnescapedSeq(working, '$', i + 1) !== -1) {
        inMath = true;
      }
      cur += ch;
      continue;
    }

    if (ch === '|' && !inCode && !inMath && !inWikilink) {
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
  if (trimmed.startsWith('>') || trimmed.startsWith('```')) return false;
  return true;
}

const INLINE_TEX_NAMED_MACRO_RE =
  /\\(?:rightarrow|leftarrow|leftrightarrow|longrightarrow|longleftarrow|rightleftharpoons|Rightarrow|Leftarrow|Leftrightarrow|implies|iff|uparrow|downarrow|updownarrow|Uparrow|Downarrow|times|cdot|div|pm|mp|approx|simeq|cong|equiv|neq|ne|leq|le|geq|ge|ll|gg|propto|infty|partial|nabla|alpha|beta|gamma|delta|epsilon|varepsilon|zeta|eta|theta|vartheta|iota|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|upsilon|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Phi|Psi|Omega)(?![a-zA-Z])/;

const INLINE_TEX_BRACED_MACRO_RE =
  /\\(?:text|mathrm|mathbf|mathit|mathsf|textbf|textit|ce|pu|operatorname|frac|dfrac|tfrac|sqrt|left|right)\s*[{\[]/;

const BARE_NUMERIC_TEX_PREFIX_RE =
  /^\d+(?:\.\d+)?(?:\s*\\text\{[^}\n]{1,16}\}\s*\d+(?:\.\d+)?(?:\s*\\%|%)?|\s*\\%)/;

const BARE_BRACED_TEX_PREFIX_RE =
  /^\\(?:text|mathrm|mathbf|mathit|mathsf|textbf|textit|ce|pu|operatorname)\{[^}\n]{1,40}\}|^\\(?:frac|dfrac|tfrac)\{[^}\n]{1,32}\}\{[^}\n]{1,32}\}|^\\sqrt(?:\[[^\]\n]{1,12}\])?\{[^}\n]{1,32}\}/;

const BARE_SYMBOL_TEX_PREFIX_RE =
  /^\\(?:rightarrow|leftarrow|leftrightarrow|longrightarrow|longleftarrow|rightleftharpoons|Rightarrow|Leftarrow|Leftrightarrow|implies|iff|uparrow|downarrow|updownarrow|Uparrow|Downarrow|times|cdot|div|pm|mp|approx|simeq|cong|equiv|neq|ne|leq|le|geq|ge|ll|gg|propto|infty|partial|nabla|alpha|beta|gamma|delta|epsilon|varepsilon|zeta|eta|theta|vartheta|iota|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|upsilon|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Phi|Psi|Omega)(?![a-zA-Z])/;

function looksLikeInlineLatexSpan(rawInner: string): boolean {
  const trimmed = rawInner.trim();
  if (!trimmed || trimmed.length > 220 || /[\r\n$`]/.test(trimmed) || trimmed.includes('%%')) {
    return false;
  }
  return INLINE_TEX_NAMED_MACRO_RE.test(trimmed) || INLINE_TEX_BRACED_MACRO_RE.test(trimmed);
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

    // Inline code span `...` (takes precedence over markdown tokens, while rendering
    // clinical/mathematical TeX expressions like `\rightarrow` or `20\text{-}30\%` as math)
    if (ch === '`') {
      const closeIdx = input.indexOf('`', i + 1);
      if (closeIdx > i + 1) {
        const rawInner = input.slice(i + 1, closeIdx);
        flushText();
        if (looksLikeInlineLatexSpan(rawInner)) {
          nodes.push({ type: 'math', tex: rawInner.trim(), display: false });
        } else {
          nodes.push({ type: 'code', text: rawInner });
        }
        i = closeIdx + 1;
        continue;
      }
    }

    // Obsidian inline comment %%...%% if parseInlineMarkdown called directly
    if (ch === '%' && input[i + 1] === '%' && isUnescapedAt(input, i)) {
      const closeComment = input.indexOf('%%', i + 2);
      if (closeComment !== -1) {
        i = closeComment + 2;
        continue;
      }
    }

    // Inline MathJax \( ... \)
    if (ch === '\\' && input[i + 1] === '(') {
      const closeIdx = findNextUnescapedSeq(input, '\\)', i + 2);
      if (closeIdx > i + 2) {
        const tex = input.slice(i + 2, closeIdx).trim();
        if (tex) {
          flushText();
          nodes.push({ type: 'math', tex, display: false });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Inline/Display MathJax $$ ... $$ within paragraph or table cell
    if (ch === '$' && input[i + 1] === '$') {
      const closeIdx = findNextUnescapedSeq(input, '$$', i + 2);
      if (closeIdx > i + 2) {
        const tex = input.slice(i + 2, closeIdx).trim();
        if (tex) {
          flushText();
          nodes.push({ type: 'math', tex, display: true });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Inline MathJax $ ... $ (single-line, Pandoc/Obsidian guardrails against currency $5–$10)
    if (
      ch === '$' &&
      input[i + 1] !== '$' &&
      i + 1 < input.length &&
      !/\s/.test(input[i + 1])
    ) {
      let matchedEnd = -1;
      let j = i + 1;
      while (j < input.length && input[j] !== '\n') {
        if (input[j] === '\\') {
          j += 2;
          continue;
        }
        if (input[j] === '$') {
          if (
            input[j + 1] !== '$' &&
            j > i + 1 &&
            !/\s/.test(input[j - 1]) &&
            !/[0-9]/.test(input[j + 1] ?? '')
          ) {
            matchedEnd = j;
          }
          break;
        }
        j += 1;
      }
      if (matchedEnd > i + 1) {
        const tex = input.slice(i + 1, matchedEnd).trim();
        if (tex) {
          flushText();
          nodes.push({ type: 'math', tex, display: false });
          i = matchedEnd + 1;
          continue;
        }
      }
    }

    // Unbackticked numeric TeX range/percent such as 20\text{-}30\% or 30\text{-}50
    if (ch >= '0' && ch <= '9' && !/[A-Za-z]/.test(textBuf.slice(-1) || '')) {
      const numTexMatch = input.slice(i).match(BARE_NUMERIC_TEX_PREFIX_RE);
      if (numTexMatch) {
        flushText();
        nodes.push({ type: 'math', tex: numTexMatch[0].trim(), display: false });
        i += numTexMatch[0].length;
        continue;
      }
    }

    // Unbackticked inline TeX commands such as \rightarrow, \uparrow, \downarrow, \frac{1}{2}
    if (ch === '\\') {
      const rest = input.slice(i);
      const bareBraced = rest.match(BARE_BRACED_TEX_PREFIX_RE);
      if (bareBraced) {
        flushText();
        nodes.push({ type: 'math', tex: bareBraced[0], display: false });
        i += bareBraced[0].length;
        continue;
      }
      const bareSym = rest.match(BARE_SYMBOL_TEX_PREFIX_RE);
      if (bareSym) {
        flushText();
        nodes.push({ type: 'math', tex: bareSym[0], display: false });
        i += bareSym[0].length;
        continue;
      }
    }

    // Backslash escape for common punctuation
    if (
      ch === '\\' &&
      i + 1 < input.length &&
      /[\\`*_{}[\]()#+\-.!|~=$%^]/.test(input[i + 1])
    ) {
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

    // Cloze deletion {{c1::answer}} or {{c1::answer::hint}} (brace-depth aware for LaTeX)
    if (parseCloze && ch === '{' && input[i + 1] === '{') {
      const openM = input.slice(i).match(/^\{\{c(\d+)::/i);
      if (openM) {
        let scan = i + openM[0].length;
        let braceDepth = 0;
        let closeIdx = -1;
        while (scan < input.length) {
          if (input[scan] === '\\' && scan + 1 < input.length) {
            scan += 2;
            continue;
          }
          if (input[scan] === '{') {
            braceDepth++;
            scan++;
            continue;
          }
          if (input[scan] === '}') {
            if (braceDepth > 0) {
              braceDepth--;
              scan++;
              continue;
            }
            if (input[scan + 1] === '}') {
              closeIdx = scan;
              break;
            }
          }
          scan++;
        }
        if (closeIdx > i + openM[0].length) {
          flushText();
          const rawInner = input.slice(i + openM[0].length, closeIdx);
          const hintSplitIdx = rawInner.indexOf('::');
          const answer =
            hintSplitIdx >= 0 ? rawInner.slice(0, hintSplitIdx).trim() : rawInner.trim();
          const hint =
            hintSplitIdx >= 0 ? rawInner.slice(hintSplitIdx + 2).trim() || undefined : undefined;
          nodes.push({
            type: 'cloze',
            index: Number(openM[1]) || 1,
            answer,
            ...(hint ? { hint } : {}),
          });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Obsidian Inline Footnote ^[footnote content]
    if (ch === '^' && input[i + 1] === '[') {
      let depthBracket = 1;
      let scan = i + 2;
      let closeBracket = -1;
      while (scan < input.length && input[scan] !== '\n') {
        if (input[scan] === '[') depthBracket++;
        else if (input[scan] === ']') {
          depthBracket--;
          if (depthBracket === 0) {
            closeBracket = scan;
            break;
          }
        }
        scan++;
      }
      if (closeBracket > i + 2) {
        const inner = input.slice(i + 2, closeBracket).trim();
        if (inner) {
          flushText();
          nodes.push({
            type: 'inlineFootnote',
            children: parseInlineMarkdown(inner, { parseCloze, depth: depth + 1 }),
          });
          i = closeBracket + 1;
          continue;
        }
      }
    }

    // Obsidian Embed ![[Target]] / ![[Target|400]] / ![[Target#Heading|Alias]]
    if (ch === '!' && input[i + 1] === '[' && input[i + 2] === '[') {
      const closeDouble = input.indexOf(']]', i + 3);
      const nextNewline = input.indexOf('\n', i + 3);
      if (closeDouble > i + 3 && (nextNewline === -1 || closeDouble < nextNewline)) {
        const inner = input.slice(i + 3, closeDouble).trim();
        if (inner && !inner.includes('[')) {
          const pipeIdx = inner.indexOf('|');
          const target = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
          const label = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() || undefined : undefined;
          if (target) {
            const { cleanTarget, pageNumber } = extractTargetPathAndPage(target);
            if (cleanTarget && isSupportedNoteMediaFile(cleanTarget)) {
              const dims = parseObsidianEmbedDimensions(label);
              flushText();
              nodes.push({
                type: 'media',
                src: target,
                alt: dims.caption ?? '',
                ...(dims.width ? { width: dims.width } : {}),
                ...(dims.height ? { height: dims.height } : {}),
                ...(pageNumber ? { pageNumber } : {}),
                isObsidianEmbed: true,
              });
              i = closeDouble + 2;
              continue;
            }
            const parts = resolveWikilinkParts(target);
            flushText();
            nodes.push({
              type: 'wikilink',
              target,
              noteTarget: parts.noteTarget,
              ...(parts.heading ? { heading: parts.heading } : {}),
              ...(parts.blockId ? { blockId: parts.blockId } : {}),
              ...(label ? { label } : {}),
              embed: true,
            });
            i = closeDouble + 2;
            continue;
          }
        }
      }
    }

    // Standard Markdown Media/Image Embed ![alt](src) / ![alt|400](vade-media://...)
    if (ch === '!' && input[i + 1] === '[' && input[i + 2] !== '[') {
      const closeBracket = input.indexOf(']', i + 2);
      const nextNewlineAfterOpen = input.indexOf('\n', i + 2);
      if (
        closeBracket >= i + 2 &&
        (nextNewlineAfterOpen === -1 || closeBracket < nextNewlineAfterOpen) &&
        input[closeBracket + 1] === '('
      ) {
        let depthParen = 1;
        let scan = closeBracket + 2;
        let closeParen = -1;
        while (scan < input.length && input[scan] !== '\n') {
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
          const altRaw = input.slice(i + 2, closeBracket);
          let hrefBody = input.slice(closeBracket + 2, closeParen).trim();
          // Strip optional trailing Markdown image title ("title" or 'title')
          const titleMatch = hrefBody.match(/^(.+?)\s+(?:"[^"]*"|'[^']*')\s*$/);
          if (titleMatch) {
            hrefBody = titleMatch[1].trim();
          }
          const safeSrc = sanitizeMarkdownMediaUrl(hrefBody);
          if (safeSrc) {
            const parsedAlt = parseObsidianEmbedDimensions(altRaw);
            const vadeMedia = parseVadeMediaUrl(safeSrc);
            const pathAndPage = extractTargetPathAndPage(safeSrc);
            const pageNumber = vadeMedia?.pageNumber ?? pathAndPage.pageNumber;
            flushText();
            nodes.push({
              type: 'media',
              src: safeSrc,
              alt: parsedAlt.caption ?? '',
              ...(parsedAlt.width ? { width: parsedAlt.width } : {}),
              ...(parsedAlt.height ? { height: parsedAlt.height } : {}),
              ...(pageNumber ? { pageNumber } : {}),
            });
            i = closeParen + 1;
            continue;
          }
        }
      }
    }

    // Obsidian Wikilink [[Target]] / [[Target#Heading|Alias]] / [[Target#^block|Alias]]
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
            const parts = resolveWikilinkParts(target);
            flushText();
            nodes.push({
              type: 'wikilink',
              target,
              noteTarget: parts.noteTarget,
              ...(parts.heading ? { heading: parts.heading } : {}),
              ...(parts.blockId ? { blockId: parts.blockId } : {}),
              ...(label ? { label } : {}),
            });
            i = closeDouble + 2;
            continue;
          }
        }
      }
    }

    // Obsidian Footnote reference [^id] (not followed by `:` or `(`)
    if (ch === '[' && input[i + 1] === '^') {
      const fnM = input.slice(i).match(/^\[\^([A-Za-z0-9_-]+)\](?!:|\()/);
      if (fnM) {
        flushText();
        nodes.push({ type: 'footnoteRef', id: fnM[1] });
        i += fnM[0].length;
        continue;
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

function parseBodyBlocksInternal(
  bodyText: string,
  options: { parseCloze: boolean; lineOffset: number; tableCounter?: { next: number } }
): { blocks: MarkdownBlock[]; footnotes: MarkdownFootnoteDef[] } {
  const { parseCloze, lineOffset } = options;
  const tableCounter = options.tableCounter ?? { next: 0 };

  const tableSizingByStartLine = new Map<number, TableSizingMetadata>();
  if (bodyText.includes('%%vade-table:')) {
    const rawLines = bodyText.replace(/\r\n?/g, '\n').split('\n');
    let inFence = false;
    for (let k = 0; k < rawLines.length; k++) {
      if (/^\s{0,3}```/.test(rawLines[k])) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      const sizing = parseTableSizingCommentLine(rawLines[k]);
      if (sizing) {
        tableSizingByStartLine.set(k + 1, sizing);
      }
    }
  }

  const cleanedBody = stripObsidianComments(bodyText);
  if (!cleanedBody.trim()) {
    return { blocks: [], footnotes: [] };
  }

  const lines = cleanedBody.split('\n');
  const blocks: MarkdownBlock[] = [];
  const footnotes: MarkdownFootnoteDef[] = [];
  let idx = 0;

  const isBlockBoundary = (lineIdx: number): boolean => {
    if (lineIdx >= lines.length) return true;
    const line = lines[lineIdx];
    const trimmed = line.trim();
    if (!trimmed) return true;
    if (FENCE_OPEN_RE.test(trimmed)) return true;
    if (tryConsumeBlockMath(lines, lineIdx) !== null) return true;
    if (HEADING_RE.test(trimmed)) return true;
    if (HR_RE.test(trimmed)) return true;
    if (trimmed.startsWith('>')) return true;
    if (FOOTNOTE_DEF_START_RE.test(trimmed)) return true;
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

    // 1b. MathJax Display Block
    const mathBlock = tryConsumeBlockMath(lines, idx);
    if (mathBlock) {
      blocks.push({ type: 'math', tex: mathBlock.tex });
      idx = mathBlock.nextIdx;
      continue;
    }

    // 1c. Obsidian Footnote Definition (`[^id]: body`)
    const fnDefMatch = trimmed.match(FOOTNOTE_DEF_START_RE);
    if (fnDefMatch) {
      const fnId = fnDefMatch[1];
      const defLines: string[] = [];
      if (fnDefMatch[2].trim()) defLines.push(fnDefMatch[2]);
      idx += 1;
      while (idx < lines.length) {
        const cont = lines[idx];
        if (!cont.trim()) {
          if (idx + 1 < lines.length && /^(?:\s{2,}|\t)\S/.test(lines[idx + 1])) {
            defLines.push('');
            idx += 1;
            continue;
          }
          break;
        }
        if (/^(?:\s{2,}|\t)/.test(cont)) {
          defLines.push(cont.replace(/^(?:\s{2,4}|\t)/, ''));
          idx += 1;
          continue;
        }
        break;
      }
      const parsedFn = parseBodyBlocksInternal(defLines.join('\n'), {
        parseCloze,
        lineOffset: lineOffset + idx,
        tableCounter,
      });
      footnotes.push({
        id: fnId,
        blocks: parsedFn.blocks,
      });
      continue;
    }

    // 2. ATX Heading (with optional trailing ^block-id)
    const headingMatch = trimmed.match(HEADING_RE);
    if (headingMatch) {
      const depth = Math.min(6, Math.max(1, headingMatch[1].length)) as 1 | 2 | 3 | 4 | 5 | 6;
      const { cleanText, blockId } = extractTrailingBlockId(headingMatch[2]);
      blocks.push({
        type: 'heading',
        depth,
        children: parseInlineMarkdown(cleanText, { parseCloze }),
        ...(blockId ? { blockId } : {}),
      });
      idx += 1;
      continue;
    }

    // 3. GFM Pipe Table (Header + Separator + 0..N Rows)
    if (idx + 1 < lines.length && looksLikeTableRow(line)) {
      const alignments = parseTableSeparatorRow(lines[idx + 1]);
      if (alignments) {
        const tableStartIdx = idx;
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
          const rawCells = splitPipeRow(lines[idx]);
          rows.push(
            Array.from({ length: colCount }, (_, c) =>
              parseInlineMarkdown(rawCells[c] ?? '', { parseCloze })
            )
          );
          idx += 1;
        }
        const rawSizing = tableSizingByStartLine.get(tableStartIdx);
        const normColWidths = rawSizing
          ? Array.from({ length: colCount }, (_, c) => rawSizing.colWidths[c] ?? null)
          : undefined;
        const normRowHeights = rawSizing
          ? Array.from({ length: 1 + rows.length }, (_, r) => rawSizing.rowHeights[r] ?? null)
          : undefined;
        const hasColWidths = Boolean(normColWidths?.some((w) => w !== null));
        const hasRowHeights = Boolean(normRowHeights?.some((h) => h !== null));
        const tableIndex = tableCounter.next++;
        blocks.push({
          type: 'table',
          tableIndex,
          alignments: normAlignments,
          headers,
          rows,
          ...(hasColWidths ? { colWidths: normColWidths } : {}),
          ...(hasRowHeights ? { rowHeights: normRowHeights } : {}),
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

    // 5. Blockquote or Obsidian Callout (> [!type]...)
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      const startQuoteIdx = idx;
      while (idx < lines.length && lines[idx].trim().startsWith('>')) {
        quoteLines.push(lines[idx].trim().replace(/^>\s?/, ''));
        idx += 1;
      }
      const firstLine = (quoteLines[0] ?? '').trim();
      const calloutM = firstLine.match(CALLOUT_HEADER_RE);
      if (calloutM) {
        const calloutType = calloutM[1].toLowerCase();
        const foldMarker = calloutM[2];
        const fold =
          foldMarker === '+' ? 'open' : foldMarker === '-' ? 'closed' : undefined;
        const explicitTitle = (calloutM[3] ?? calloutM[4] ?? '').trim();
        const title = explicitTitle || formatCalloutDefaultTitle(calloutType);
        const innerLines = quoteLines.slice(1);
        const innerParsed = parseBodyBlocksInternal(innerLines.join('\n'), {
          parseCloze,
          lineOffset: lineOffset + startQuoteIdx + 1,
          tableCounter,
        });
        blocks.push({
          type: 'callout',
          calloutType,
          title,
          ...(fold ? { fold } : {}),
          blocks: innerParsed.blocks,
        });
      } else {
        const innerParsed = parseBodyBlocksInternal(quoteLines.join('\n'), {
          parseCloze,
          lineOffset: lineOffset + startQuoteIdx,
          tableCounter,
        });
        blocks.push({
          type: 'blockquote',
          blocks: innerParsed.blocks,
        });
      }
      continue;
    }

    // 6. Ordered or Unordered List (supports 1-level nested items + extended Obsidian tasks)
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
        if (indent >= baseIndent + 2 && items.length > 0) {
          const itemLineIndex = lineOffset + idx;
          let rawSub = m[3];
          let checked: boolean | undefined;
          let taskMark: string | undefined;
          if (!curOrdered) {
            const taskM = rawSub.match(TASK_PREFIX_RE);
            if (taskM) {
              const mark = taskM[1].toLowerCase() === 'x' ? 'x' : taskM[1];
              checked = mark === 'x';
              taskMark = mark;
              rawSub = taskM[2];
            }
          }
          const { cleanText, blockId } = extractTrailingBlockId(rawSub);
          const parent = items[items.length - 1];
          if (!parent.subItems) parent.subItems = [];
          parent.subItems.push({
            children: parseInlineMarkdown(cleanText, { parseCloze }),
            lineIndex: itemLineIndex,
            ...(checked !== undefined ? { checked } : {}),
            ...(taskMark ? { taskMark } : {}),
            ...(blockId ? { blockId } : {}),
          });
          idx += 1;
          continue;
        }

        if (curOrdered !== ordered && indent <= baseIndent) break;

        const itemLineIndex = lineOffset + idx;
        let rawItem = m[3];
        let checked: boolean | undefined;
        let taskMark: string | undefined;
        if (!ordered) {
          const taskM = rawItem.match(TASK_PREFIX_RE);
          if (taskM) {
            const mark = taskM[1].toLowerCase() === 'x' ? 'x' : taskM[1];
            checked = mark === 'x';
            taskMark = mark;
            rawItem = taskM[2];
          }
        }
        idx += 1;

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

        const { cleanText, blockId } = extractTrailingBlockId(rawItem);
        items.push({
          children: parseInlineMarkdown(cleanText, { parseCloze }),
          lineIndex: itemLineIndex,
          ...(checked !== undefined ? { checked } : {}),
          ...(taskMark ? { taskMark } : {}),
          ...(blockId ? { blockId } : {}),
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
    const { cleanText, blockId } = extractTrailingBlockId(paraLines.join('\n'));
    if (cleanText.trim()) {
      blocks.push({
        type: 'paragraph',
        children: parseInlineMarkdown(cleanText, { parseCloze }),
        ...(blockId ? { blockId } : {}),
      });
    }
  }

  return { blocks, footnotes };
}

/**
 * Full Obsidian-aware document parser returning optional YAML frontmatter,
 * content blocks, and extracted footnote definitions.
 */
export function parseMarkdownDocument(
  rawText: string,
  options?: { parseCloze?: boolean }
): ParsedMarkdownDocument {
  const parseCloze = options?.parseCloze ?? true;
  if (!rawText) {
    return { frontmatter: null, blocks: [], footnotes: [] };
  }
  const normalized = rawText.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const frontmatter = parseMarkdownFrontmatter(normalized);
  const body = frontmatter ? frontmatter.body : normalized;
  const lineOffset = frontmatter ? frontmatter.bodyLineOffset : 0;
  const { blocks, footnotes } = parseBodyBlocksInternal(body, {
    parseCloze,
    lineOffset,
    tableCounter: { next: 0 },
  });
  return { frontmatter, blocks, footnotes };
}

export function parseMarkdownBlocks(
  rawText: string,
  options?: { parseCloze?: boolean }
): MarkdownBlock[] {
  return parseMarkdownDocument(rawText, options).blocks;
}

export function toggleMarkdownChecklistLine(rawText: string, lineIndex: number): string {
  if (!rawText || lineIndex < 0) return rawText;
  const usesCrlf = rawText.includes('\r\n');
  const lines = rawText.replace(/\r\n?/g, '\n').split('\n');
  if (lineIndex >= lines.length) return rawText;

  const line = lines[lineIndex];
  const m = line.match(/^(\s*[-*+]\s+\[)( |x|X|\/|-|>|<|!|\?|\*)(\]\s+.*)$/);
  if (!m) return rawText;

  const nextMark = m[2].toLowerCase() === 'x' ? ' ' : 'x';
  lines[lineIndex] = `${m[1]}${nextMark}${m[3]}`;
  return lines.join(usesCrlf ? '\r\n' : '\n');
}

export function hasMarkdownSyntax(text: string): boolean {
  if (!text) return false;
  return (
    /^---\n[\s\S]*?\n---(?:\n|$)/.test(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')) ||
    /(^|\n)\s{0,3}(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```|\[\^[^\]]+\]:)/m.test(text) ||
    /(^|\n)\s*\|?.+\|.+\n\s*\|?\s*:?-{2,}:?\s*\|/m.test(text) ||
    /\*\*[^*]+\*\*|~~[^~]+~~|==[^=]+==|`[^`]+`|!?\[[^\]\n]*\]\([^)\n]+\)|!?\[\[[^[\]\n]+\]\]|%%[\s\S]+?%%|\[\^[A-Za-z0-9_-]+\]|\^\[[^\]\n]+\]/.test(
      text
    ) ||
    /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|\$[^\s$][^\n$]*?(?<!\\|\s)\$(?![0-9])/.test(
      text
    ) ||
    INLINE_TEX_NAMED_MACRO_RE.test(text) ||
    INLINE_TEX_BRACED_MACRO_RE.test(text)
  );
}

/**
 * Strips Markdown & Obsidian syntax (frontmatter, comments, callouts, wikilinks, embeds,
 * citations, formatting, tables, MathJax) into clean spoken prose while preserving `{{c1::...}}`.
 */
export function stripMarkdownForSpeech(rawText: string): string {
  return markdownSpeechParts(rawText).map(part => part.text).join(' ').replace(/\s+/g, ' ').trim();
}

export function markdownSpeechParts(rawText: string): { text: string; listItem?: boolean }[] {
  if (!rawText) return [];
  const doc = parseMarkdownDocument(rawText.replace(/^([ \t]*)[•●▪▸◦❖■◆‣\uF0B7][ \t]*/gm, '$1- '), { parseCloze: false });
  if (doc.blocks.length === 0) return [];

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
          case 'math':
            return latexToSpokenText(node.tex);
          case 'wikilink': {
            if (node.label) return node.label;
            if (node.noteTarget) return node.noteTarget;
            if (node.heading) return node.heading;
            return node.target.replace(/^#/, '');
          }
          case 'citation':
            return node.label;
          case 'hashtag':
            return node.tag;
          case 'footnoteRef':
            return '';
          case 'inlineFootnote':
            return '';
          case 'strong':
          case 'em':
          case 'del':
          case 'mark':
          case 'link':
            return flattenInline(node.children);
          case 'cloze':
            return `{{c${node.index}::${node.answer}${node.hint ? `::${node.hint}` : ''}}}`;
          case 'media': {
            const label = node.alt.trim();
            if (label) return label;
            if (node.isObsidianEmbed) {
              const { cleanTarget } = extractTargetPathAndPage(node.src);
              const base = cleanTarget.split(/[\\/]/).filter(Boolean).pop();
              if (base) return base;
            }
            return 'Attachment';
          }
        }
      })
      .join('');

  type Part = string | {text: string; listItem: true};
  const flattenBlocks = (blkList: MarkdownBlock[]): Part[] => {
    const parts: Part[] = [];
    for (const blk of blkList) {
      if (blk.type === 'heading' || blk.type === 'paragraph') {
        const s = flattenInline(blk.children).replace(/\s+/g, ' ').trim();
        if (s) parts.push(s);
      } else if (blk.type === 'math') {
        const spoken = latexToSpokenText(blk.tex);
        if (spoken) parts.push(spoken.endsWith('.') ? spoken : `${spoken}.`);
      } else if (blk.type === 'blockquote') {
        parts.push(...flattenBlocks(blk.blocks));
      } else if (blk.type === 'callout') {
        const typeLabel = formatCalloutDefaultTitle(blk.calloutType);
        const titleTrim = blk.title.trim();
        if (titleTrim && titleTrim.toLowerCase() !== typeLabel.toLowerCase()) {
          parts.push(`${typeLabel}. ${titleTrim.endsWith('.') ? titleTrim : `${titleTrim}.`}`);
        } else {
          parts.push(`${typeLabel}.`);
        }
        parts.push(...flattenBlocks(blk.blocks));
      } else if (blk.type === 'list') {
        const addItem = (item: MarkdownListItem) => {
          const s = flattenInline(item.children).replace(/\s+/g, ' ').trim();
          if (s) parts.push({text: /[.!?؟:]$/.test(s) ? s : `${s.replace(/[,;]$/, '')}.`, listItem:true});
          item.subItems?.forEach(addItem);
        };
        blk.items.forEach(addItem);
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

  return flattenBlocks(doc.blocks).map(part => typeof part === 'string' ? {text:part} : part);
}

/**
 * Generates clean single-line prose for Study Note cards and search snippets,
 * omitting YAML frontmatter properties, Obsidian `%%...%%` comments, callout markers,
 * footnotes, and Markdown formatting tokens.
 */
export function stripObsidianMarkdownForPreview(rawText: string, maxLength = 140): string {
  if (!rawText) return '';
  const normalized = rawText.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const fm = parseMarkdownFrontmatter(normalized);
  const body = fm ? fm.body : normalized;
  const boundedPrefix =
    body.length > 1400 ? body.slice(0, 1400) : body;
  const spoken = stripMarkdownForSpeech(boundedPrefix);
  if (!spoken) {
    // Fallback if note only had frontmatter or headings: summarize aliases/tags cleanly
    if (fm && fm.tags.length > 0) {
      return fm.tags.map((t) => `#${t}`).join(' ').slice(0, maxLength);
    }
    return '';
  }
  const singleLine = spoken.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLength) return singleLine;
  return `${singleLine.slice(0, Math.max(1, maxLength - 1)).trimEnd()}…`;
}

/**
 * Counts body words in a study note excluding YAML frontmatter, Obsidian comments,
 * and structural Markdown punctuation (`>`, `- [ ]`, `^block-id`, `[!callout]`).
 */
export function countStudyNoteWords(rawText: string): number {
  if (!rawText) return 0;
  const fm = parseMarkdownFrontmatter(rawText);
  const body = stripObsidianComments(fm ? fm.body : rawText)
    .replace(/^\s*(?:>\s*)+/gm, '')
    .replace(/\[!\s*[a-zA-Z0-9_-]+\s*\][+-]?/g, '')
    .replace(/^\s*[-*+]\s+(?:\[.\]\s+)?/gm, '')
    .replace(/\s+\^[A-Za-z0-9][A-Za-z0-9-]{0,48}\s*$/gm, '')
    .trim();
  if (!body) return 0;
  return body.split(/\s+/).filter((tok) => /[A-Za-z0-9]/.test(tok)).length;
}
