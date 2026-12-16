/**
 * Pure geometry & word-boundary utilities for Reflow Mode custom word-snap selection.
 *
 * Used on native Android (and double-tap / long-press on any platform) to snap words
 * cleanly inside reflowed EPUB-style text blocks WITHOUT triggering Android WebView's
 * system ActionMode floating menu.
 */

export interface ReflowWordBounds {
  start: number;
  end: number;
  word: string;
}

export interface ReflowHighlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ReflowSelectionHandleAnchors {
  start: { x: number; yTop: number; yBottom: number };
  end: { x: number; yTop: number; yBottom: number };
}

const WORD_CHAR_RX = /[\p{L}\p{N}_'-]/u;

/**
 * Expands a character offset inside a text node string to the enclosing word boundaries.
 * If the offset lands on whitespace or trailing punctuation, snaps to the nearest adjacent word.
 */
export function findWordBoundsAtOffset(
  text: string,
  rawOffset: number
): ReflowWordBounds | null {
  if (!text || text.trim().length === 0) return null;

  const len = text.length;
  let pos = Math.max(0, Math.min(len - 1, rawOffset));

  // If landing at the exact end of a word (whitespace/punctuation), nudge onto the adjacent word char
  if (!WORD_CHAR_RX.test(text[pos])) {
    if (pos > 0 && WORD_CHAR_RX.test(text[pos - 1])) {
      pos -= 1;
    } else if (pos + 1 < len && WORD_CHAR_RX.test(text[pos + 1])) {
      pos += 1;
    } else {
      // Scan outward up to 6 chars to recover from a tap in a space or punctuation run
      let found = -1;
      for (let d = 1; d <= 6; d++) {
        if (pos + d < len && WORD_CHAR_RX.test(text[pos + d])) {
          found = pos + d;
          break;
        }
        if (pos - d >= 0 && WORD_CHAR_RX.test(text[pos - d])) {
          found = pos - d;
          break;
        }
      }
      if (found < 0) return null;
      pos = found;
    }
  }

  let start = pos;
  while (start > 0 && WORD_CHAR_RX.test(text[start - 1])) {
    start -= 1;
  }
  let end = pos + 1;
  while (end < len && WORD_CHAR_RX.test(text[end])) {
    end += 1;
  }

  // Trim leading/trailing stray hyphens or apostrophes so quotes/dashes don't stick awkwardly
  while (start < end && (text[start] === '-' || text[start] === "'")) {
    start += 1;
  }
  while (end > start && (text[end - 1] === '-' || text[end - 1] === "'")) {
    end -= 1;
  }

  if (end <= start) return null;
  return { start, end, word: text.slice(start, end) };
}

/**
 * Merges fragmented `Range.getClientRects()` boxes (e.g. across inline `<strong>`, `<em>`,
 * or `<mark>` spans on the same wrapped line) into crisp per-line highlight quads relative
 * to the Reflow scroll container.
 */
export function mergeReflowClientRects(
  rects: ReflowHighlightRect[]
): ReflowHighlightRect[] {
  const valid = rects
    .filter((r) => r.width >= 1.5 && r.height >= 4)
    .sort((a, b) => {
      const aMid = a.top + a.height * 0.5;
      const bMid = b.top + b.height * 0.5;
      if (Math.abs(aMid - bMid) > Math.min(a.height, b.height) * 0.45) {
        return aMid - bMid;
      }
      return a.left - b.left;
    });

  if (valid.length <= 1) return valid;

  const lines: ReflowHighlightRect[][] = [];
  for (const r of valid) {
    const rMid = r.top + r.height * 0.5;
    let placed = false;
    for (const line of lines) {
      const ref = line[0];
      const refMid = ref.top + ref.height * 0.5;
      const tol = Math.max(4, Math.min(r.height, ref.height) * 0.5);
      if (Math.abs(rMid - refMid) <= tol) {
        line.push(r);
        placed = true;
        break;
      }
    }
    if (!placed) lines.push([r]);
  }

  const merged: ReflowHighlightRect[] = [];
  for (const line of lines) {
    line.sort((a, b) => a.left - b.left);
    let cur = { ...line[0] };
    for (let i = 1; i < line.length; i++) {
      const next = line[i];
      const curRight = cur.left + cur.width;
      const nextRight = next.left + next.width;
      if (next.left <= curRight + 6) {
        const left = Math.min(cur.left, next.left);
        const top = Math.min(cur.top, next.top);
        const right = Math.max(curRight, nextRight);
        const bottom = Math.max(cur.top + cur.height, next.top + next.height);
        cur = { left, top, width: right - left, height: bottom - top };
      } else {
        merged.push(cur);
        cur = { ...next };
      }
    }
    merged.push(cur);
  }

  return merged;
}

/**
 * Computes top-left start handle and bottom-right end handle anchors from merged Reflow quads.
 */
export function computeReflowHandleAnchors(
  rects: ReflowHighlightRect[]
): ReflowSelectionHandleAnchors | null {
  if (rects.length === 0) return null;
  const first = rects[0];
  const last = rects[rects.length - 1];
  return {
    start: {
      x: first.left,
      yTop: first.top,
      yBottom: first.top + first.height,
    },
    end: {
      x: last.left + last.width,
      yTop: last.top,
      yBottom: last.top + last.height,
    },
  };
}

/**
 * Normalizes extracted Reflow passage text to match `matchSelectedTextToPdfRects`.
 */
export function normalizeReflowSelectedText(raw: string, maxLen = 800): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

/**
 * Caret hit-test probe offsets ordered from closest intra-line snaps outward
 * across ~24px vertical paragraph spacing (`space-y-3.5` + line leading) so
 * Reflow selection handle drags never pause between paragraphs.
 */
export const REFLOW_CARET_PROBE_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0, -5],
  [0, 5],
  [-6, 0],
  [6, 0],
  [0, -10],
  [0, 10],
  [0, -16],
  [0, 16],
  [0, -24],
  [0, 24],
];

export interface ReflowPageSelectionSlice {
  pageNumber: number;
  text: string;
  contextText?: string;
  joinNoSpaceFromPrev?: boolean;
}

function getBoundaryCharOffsetInTextNode(
  textNode: Text,
  container: Node,
  offset: number,
  isStart: boolean
): number {
  if (container === textNode) {
    return Math.max(0, Math.min(textNode.data.length, offset));
  }
  const cmp = container.compareDocumentPosition(textNode);
  if (cmp & Node.DOCUMENT_POSITION_CONTAINS) {
    return isStart ? 0 : textNode.data.length;
  }
  return isStart ? 0 : textNode.data.length;
}

/**
 * Splits an active DOM Range inside Reflow Mode into ordered per-page text slices,
 * skipping page folio chips / buttons / figures while preserving seamless stitched paragraphs.
 */
export function extractReflowPageSlicesFromRange(
  range: Range,
  rootContainer: HTMLElement,
  fallbackPage: number
): { slices: ReflowPageSelectionSlice[]; combinedText: string } {
  if (range.collapsed || typeof document === 'undefined') {
    return { slices: [], combinedText: '' };
  }

  const doc = rootContainer.ownerDocument || document;
  const SHOW_TEXT = 4; // NodeFilter.SHOW_TEXT
  const FILTER_ACCEPT = 1;
  const FILTER_REJECT = 2;

  const walker = doc.createTreeWalker(
    rootContainer,
    SHOW_TEXT,
    {
      acceptNode(node: Node): number {
        const parent = node.parentElement;
        if (!parent) return FILTER_REJECT;
        if (
          parent.closest(
            'button, a, input, textarea, figure, [data-reflow-table-chrome], [data-reflow-folio], [data-reflow-selection-handle]'
          )
        ) {
          return FILTER_REJECT;
        }
        try {
          return range.intersectsNode(node) ? FILTER_ACCEPT : FILTER_REJECT;
        } catch {
          return FILTER_REJECT;
        }
      },
    } as unknown as NodeFilter
  );

  const slices: ReflowPageSelectionSlice[] = [];
  let node: Node | null = walker.nextNode();

  while (node) {
    const textNode = node as Text;
    const raw = textNode.data;
    if (raw) {
      let sOff = 0;
      let eOff = raw.length;
      if (textNode === range.startContainer) {
        sOff = getBoundaryCharOffsetInTextNode(textNode, range.startContainer, range.startOffset, true);
      } else if (range.startContainer.nodeType !== Node.TEXT_NODE) {
        // Check if textNode precedes the range start point inside an Element startContainer
        try {
          const cmpRange = doc.createRange();
          cmpRange.setStart(textNode, raw.length);
          cmpRange.collapse(true);
          if (cmpRange.compareBoundaryPoints(Range.START_TO_START, range) < 0) {
            node = walker.nextNode();
            continue;
          }
        } catch {
          // ignore
        }
      }
      if (textNode === range.endContainer) {
        eOff = getBoundaryCharOffsetInTextNode(textNode, range.endContainer, range.endOffset, false);
      } else if (range.endContainer.nodeType !== Node.TEXT_NODE) {
        try {
          const cmpRange = doc.createRange();
          cmpRange.setStart(textNode, 0);
          cmpRange.collapse(true);
          if (cmpRange.compareBoundaryPoints(Range.START_TO_END, range) > 0) {
            node = walker.nextNode();
            continue;
          }
        } catch {
          // ignore
        }
      }

      const piece = raw.slice(Math.max(0, sOff), Math.max(0, eOff));
      if (piece) {
        const parentEl = textNode.parentElement;
        let detectedPage = fallbackPage;
        let contextText: string | undefined;
        let joinNoSpace = false;
        let walk: Node | null = parentEl;
        while (walk && walk !== rootContainer) {
          if (walk instanceof HTMLElement) {
            if (!contextText && walk.dataset.reflowBlockText) {
              contextText = walk.dataset.reflowBlockText;
            }
            if (walk.dataset.reflowJoinHyphenated === 'true') {
              joinNoSpace = true;
            }
            if (walk.dataset.reflowPage) {
              const p = Number(walk.dataset.reflowPage);
              if (Number.isFinite(p)) detectedPage = p;
              break;
            }
          }
          walk = walk.parentNode;
        }

        const lastSlice = slices[slices.length - 1];
        if (lastSlice && lastSlice.pageNumber === detectedPage) {
          lastSlice.text += piece;
          if (!lastSlice.contextText && contextText) {
            lastSlice.contextText = contextText;
          }
        } else {
          slices.push({
            pageNumber: detectedPage,
            text: piece,
            contextText,
            joinNoSpaceFromPrev: joinNoSpace && slices.length > 0,
          });
        }
      }
    }
    node = walker.nextNode();
  }

  const cleanedSlices: ReflowPageSelectionSlice[] = [];
  for (const s of slices) {
    const norm = normalizeReflowSelectedText(s.text, 2000);
    if (!norm) continue;
    const prev = cleanedSlices[cleanedSlices.length - 1];
    if (prev && prev.pageNumber === s.pageNumber) {
      prev.text = normalizeReflowSelectedText(`${prev.text} ${norm}`, 2000);
    } else {
      cleanedSlices.push({
        pageNumber: s.pageNumber,
        text: norm,
        contextText: s.contextText,
        joinNoSpaceFromPrev: s.joinNoSpaceFromPrev,
      });
    }
  }

  let combinedText = '';
  for (const s of cleanedSlices) {
    if (!combinedText) {
      combinedText = s.text;
    } else if (s.joinNoSpaceFromPrev) {
      combinedText += s.text;
    } else {
      combinedText += ` ${s.text}`;
    }
  }

  return {
    slices: cleanedSlices,
    combinedText: normalizeReflowSelectedText(combinedText, 1200),
  };
}
