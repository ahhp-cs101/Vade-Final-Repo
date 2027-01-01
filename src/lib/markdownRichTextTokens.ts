import type { InlineNode, MarkdownBlock } from './markdownEngine';
import {
  splitTextIntoWordTokens,
  type PacerWordTokenLike,
  type SpeechWordBlockKind,
} from './bionicReading';

export interface WordTrackerState {
  enabled: boolean;
  pageNumber: number;
  words: PacerWordTokenLike[];
  onSelectWord?: (wordIndex: number) => void;
  lastEndedWithLetterOrHyphen?: boolean;
  activeMeta?: {
    blockId?: string;
    blockKind?: SpeechWordBlockKind;
    visualLabel?: string;
  };
}

export function getExtendedTaskGlyph(
  mark: string | undefined,
  checked: boolean | undefined
): string {
  if (checked || mark === 'x') return '✓';
  switch (mark) {
    case '/':
      return '◐';
    case '-':
      return '—';
    case '>':
      return '→';
    case '<':
      return '←';
    case '!':
      return '!';
    case '?':
      return '?';
    case '*':
      return '★';
    default:
      return '';
  }
}

export function appendTrackedWordToken(
  tracker: WordTrackerState,
  tokenText: string,
  isReadable: boolean,
  isFirstInRun: boolean
): number {
  if (
    isFirstInRun &&
    tracker.lastEndedWithLetterOrHyphen &&
    tracker.words.length > 0 &&
    /^[A-Za-z\u00DF-\u00FF]/.test(tokenText)
  ) {
    tracker.words[tracker.words.length - 1].joinedWithNext = true;
  }
  const wordIdx = tracker.words.length;
  tracker.words.push({
    text: tokenText,
    isBodyContent: isReadable,
    ...(tracker.activeMeta?.blockId ? { blockId: tracker.activeMeta.blockId } : undefined),
    ...(tracker.activeMeta?.blockKind ? { blockKind: tracker.activeMeta.blockKind } : undefined),
    ...(tracker.activeMeta?.visualLabel
      ? { visualLabel: tracker.activeMeta.visualLabel }
      : undefined),
  });
  tracker.lastEndedWithLetterOrHyphen = /[A-Za-z\u00DF-\u00FF-]$/.test(tokenText);
  return wordIdx;
}

export function collectInlineFootnotesFromBlocks(blocks: MarkdownBlock[]): InlineNode[][] {
  const out: InlineNode[][] = [];
  const walkInline = (nodes: InlineNode[]) => {
    for (const n of nodes) {
      if (n.type === 'inlineFootnote') {
        out.push(n.children);
      } else if ('children' in n && Array.isArray(n.children)) {
        walkInline(n.children);
      }
    }
  };
  const walkBlocks = (list: MarkdownBlock[]) => {
    for (const b of list) {
      if (b.type === 'heading' || b.type === 'paragraph') walkInline(b.children);
      else if (b.type === 'blockquote' || b.type === 'callout') walkBlocks(b.blocks);
      else if (b.type === 'list') {
        for (const it of b.items) {
          walkInline(it.children);
          if (it.subItems) {
            for (const sub of it.subItems) walkInline(sub.children);
          }
        }
      } else if (b.type === 'table') {
        for (const h of b.headers) walkInline(h);
        for (const r of b.rows) for (const c of r) walkInline(c);
      }
    }
  };
  walkBlocks(blocks);
  return out;
}

/**
 * Pure helper to collect word tokens for a plain text segment using the exact
 * same word-splitting and cross-run hyphen joining rules as MarkdownRichText.
 */
export function collectWordTokensFromText(
  text: string,
  tracker: WordTrackerState
): PacerWordTokenLike[] {
  const tokens = splitTextIntoWordTokens(text);
  for (let idx = 0; idx < tokens.length; idx++) {
    const tok = tokens[idx];
    if (tok.isSpace) {
      tracker.lastEndedWithLetterOrHyphen = false;
      continue;
    }
    appendTrackedWordToken(tracker, tok.text, tok.isReadable, idx === 0);
  }
  return tracker.words;
}
