import type { StudyNote } from '../types/vade';

export function duplicateNotes(notes: StudyNote[]) {
  const groups = new Map<string, StudyNote[]>();
  for (const note of notes) {
    const content = note.content.normalize('NFC').trim().replace(/\s+/g,' ');
    if (!content) continue;
    const group = groups.get(content) ?? [];
    group.push(note);
    groups.set(content,group);
  }
  return [...groups.values()].filter((group) => group.length > 1);
}

export interface NoteOutlineHeading {
  id: string;
  depth: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  domId: string;
  lineIndex: number;
  charOffset: number;
}

export type EditorAutocompleteTrigger =
  | {
      kind: 'wikilink';
      startIdx: number;
      endIdx: number;
      query: string;
    }
  | {
      kind: 'tag';
      startIdx: number;
      endIdx: number;
      query: string;
    };

export interface NoteTextMatch {
  start: number;
  end: number;
}

/**
 * Computes the exact DOM heading ID used by `MarkdownRichText.tsx`
 * so Outline clicks smooth-scroll reliably to the rendered heading element.
 */
export function buildMarkdownHeadingDomId(plainHeadingText: string, blockId?: string): string {
  if (blockId) return `vade-block-${blockId}`;
  const slug = plainHeadingText
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  return slug ? `vade-heading-${slug}` : '';
}

function stripInlineHeadingSyntax(raw: string): string {
  return raw
    .replace(/\s+\^([a-zA-Z0-9_-]+)\s*$/, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/==([^=]+)==/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

/**
 * Extracts ATX headings (`#` .. `######`) from Markdown while skipping
 * leading YAML frontmatter and fenced code blocks.
 */
export function extractMarkdownOutline(markdown: string): NoteOutlineHeading[] {
  const normalized = markdown.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const headings: NoteOutlineHeading[] = [];

  let lineStartOffset = 0;
  let idx = 0;

  // Skip leading YAML frontmatter (`--- ... ---`)
  if (lines.length >= 3 && lines[0].trim() === '---') {
    for (let j = 1; j < lines.length; j++) {
      if (lines[j].trim() === '---') {
        for (let k = 0; k <= j; k++) {
          lineStartOffset += lines[k].length + 1;
        }
        idx = j + 1;
        break;
      }
    }
  }

  let activeFence: '```' | '~~~' | null = null;

  for (; idx < lines.length; idx++) {
    const line = lines[idx];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      activeFence = activeFence === '```' ? null : activeFence ?? '```';
    } else if (trimmed.startsWith('~~~')) {
      activeFence = activeFence === '~~~' ? null : activeFence ?? '~~~';
    } else if (!activeFence) {
      const m = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (m) {
        const depth = Math.min(6, Math.max(1, m[1].length)) as 1 | 2 | 3 | 4 | 5 | 6;
        const rawHeading = m[2];
        const blockIdMatch = rawHeading.match(/\s+\^([a-zA-Z0-9_-]+)\s*$/);
        const blockId = blockIdMatch?.[1];
        const cleanText = stripInlineHeadingSyntax(rawHeading);
        if (cleanText) {
          const domId = buildMarkdownHeadingDomId(cleanText, blockId);
          headings.push({
            id: `${idx}-${domId || cleanText}`,
            depth,
            text: cleanText,
            domId,
            lineIndex: idx,
            charOffset: lineStartOffset,
          });
        }
      }
    }

    lineStartOffset += line.length + 1;
  }

  return headings;
}

/**
 * Detects an active `[[wikilink` or inline `#tag` autocomplete trigger
 * immediately preceding the caret.
 */
export function detectEditorAutocompleteTrigger(
  text: string,
  cursorPos: number
): EditorAutocompleteTrigger | null {
  const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
  const before = text.slice(0, safeCursor);

  // 1. Prefer an open `[[...` wikilink trigger on the current line
  const openWikiIdx = before.lastIndexOf('[[');
  if (openWikiIdx >= 0) {
    const segment = before.slice(openWikiIdx + 2);
    if (!segment.includes(']]') && !segment.includes('\n')) {
      return {
        kind: 'wikilink',
        startIdx: openWikiIdx,
        endIdx: safeCursor,
        query: segment,
      };
    }
  }

  // 2. Otherwise check for an inline `#tag` token at the caret
  const lastNewline = before.lastIndexOf('\n');
  const currentLineBefore = before.slice(lastNewline + 1);
  const tagMatch = currentLineBefore.match(/(?:^|[\s(])#([a-zA-Z0-9_/-]{0,40})$/);
  if (tagMatch) {
    const query = tagMatch[1] ?? '';
    const hashPosInLine = currentLineBefore.length - query.length - 1;
    // Ignore Markdown headings (`##` or `# ` at line start)
    const afterHash = currentLineBefore.slice(hashPosInLine + 1);
    if (!afterHash.startsWith('#')) {
      const startIdx = lastNewline + 1 + hashPosInLine;
      return {
        kind: 'tag',
        startIdx,
        endIdx: safeCursor,
        query,
      };
    }
  }

  return null;
}

export function findNoteTextMatches(content: string, query: string): NoteTextMatch[] {
  const clean = query.trim();
  if (!clean) return [];
  const haystack = content.toLowerCase();
  const needle = clean.toLowerCase();
  const matches: NoteTextMatch[] = [];
  let cursor = 0;
  while (cursor <= haystack.length - needle.length) {
    const hit = haystack.indexOf(needle, cursor);
    if (hit === -1) break;
    matches.push({ start: hit, end: hit + needle.length });
    cursor = hit + Math.max(1, needle.length);
  }
  return matches;
}

export function pushNoteNavigationHistory(
  history: string[],
  currentNoteId: string,
  targetNoteId: string,
  maxLength = 16
): string[] {
  if (!currentNoteId || currentNoteId === targetNoteId) return history;
  if (history[history.length - 1] === currentNoteId) return history;
  return [...history.slice(-(maxLength - 1)), currentNoteId];
}

export function popNoteNavigationHistory(history: string[]): {
  previousNoteId: string | null;
  nextHistory: string[];
} {
  if (history.length === 0) {
    return { previousNoteId: null, nextHistory: [] };
  }
  return {
    previousNoteId: history[history.length - 1],
    nextHistory: history.slice(0, -1),
  };
}
