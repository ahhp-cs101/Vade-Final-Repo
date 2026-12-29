import type { PdfRect } from '../types/vade';
import { isRtlDominant, orderRowSpansForReading } from './bidiText';

/**
 * A positioned PDF text item in unscaled PDF user-space coordinates (origin bottom-left).
 */
export interface PositionedPdfTextItem {
  str: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function rectsOverlap(a: PositionedPdfTextItem, b: PdfRect, pad: number = 2): boolean {
  const bx1 = Math.min(b.x1, b.x2) - pad;
  const bx2 = Math.max(b.x1, b.x2) + pad;
  const by1 = Math.min(b.y1, b.y2) - pad;
  const by2 = Math.max(b.y1, b.y2) + pad;

  const overlapX = Math.min(a.x2, bx2) - Math.max(a.x1, bx1);
  const overlapY = Math.min(a.y2, by2) - Math.max(a.y1, by1);
  if (overlapX <= 0 || overlapY <= 0) return false;

  const itemW = Math.max(1, a.x2 - a.x1);
  const itemH = Math.max(1, a.y2 - a.y1);
  // Require meaningful vertical overlap (>= 30% of glyph height) and horizontal touch
  return overlapY / itemH >= 0.3 && overlapX / itemW >= 0.15;
}

/**
 * Extracts readable passage text from positioned PDF text items intersecting
 * one or more highlight rectangles, ordered top-to-bottom and respecting RTL/LTR BiDi runs.
 */
export function extractTextForPdfRects(
  items: PositionedPdfTextItem[],
  rects: PdfRect[]
): string {
  if (!items.length || !rects.length) return '';

  const matched: PositionedPdfTextItem[] = [];
  for (const item of items) {
    if (!item.str || !item.str.trim()) continue;
    if (rects.some((rc) => rectsOverlap(item, rc))) {
      matched.push(item);
    }
  }

  if (matched.length === 0) return '';

  // Sort top-to-bottom (higher y2 = higher on PDF page), grouping items into horizontal lines
  matched.sort((a, b) => (b.y1 + b.y2) / 2 - (a.y1 + a.y2) / 2 || a.x1 - b.x1);
  const lines: PositionedPdfTextItem[][] = [];
  for (const cur of matched) {
    const curMidY = (cur.y1 + cur.y2) / 2;
    const prevLine = lines[lines.length - 1];
    if (prevLine) {
      const ref = prevLine[0];
      const refMidY = (ref.y1 + ref.y2) / 2;
      const lineTol = Math.max(4, Math.min(cur.y2 - cur.y1, ref.y2 - ref.y1) * 0.55);
      if (Math.abs(curMidY - refMidY) <= lineTol) {
        prevLine.push(cur);
        continue;
      }
    }
    lines.push([cur]);
  }

  const passageBaseDir = isRtlDominant(matched.map((m) => m.str).join(' ')) ? 'rtl' : undefined;

  let out = '';
  for (const lineItems of lines) {
    const ordered = orderRowSpansForReading(
      lineItems.map((item) => ({
        item,
        str: item.str,
        x: Math.min(item.x1, item.x2),
        width: Math.max(0, Math.abs(item.x2 - item.x1)),
      })),
      passageBaseDir ? { baseDir: passageBaseDir } : undefined
    );

    let lineOut = '';
    let prev: PositionedPdfTextItem | null = null;
    for (const entry of ordered.spans) {
      const cur = entry.item;
      const piece = cur.str.replace(/\s+/g, ' ');
      if (!prev) {
        lineOut = piece.trimStart();
      } else {
        const curLeft = Math.min(cur.x1, cur.x2);
        const curRight = Math.max(cur.x1, cur.x2);
        const prevLeft = Math.min(prev.x1, prev.x2);
        const prevRight = Math.max(prev.x1, prev.x2);
        const gap = ordered.isRtl
          ? curLeft >= prevRight - 2
            ? curLeft - prevRight
            : prevLeft - curRight
          : curLeft - prevRight;
        const needsSpace = gap > 1.5 && !lineOut.endsWith(' ') && !piece.startsWith(' ');
        lineOut += (needsSpace ? ' ' : '') + piece;
      }
      prev = cur;
    }

    const cleanLine = lineOut.replace(/\s+/g, ' ').trim();
    if (!cleanLine) continue;
    if (!out) {
      out = cleanLine;
    } else if (out.endsWith('-')) {
      out = out.slice(0, -1) + cleanLine;
    } else {
      out += ' ' + cleanLine;
    }
  }

  return out.replace(/\s+/g, ' ').trim();
}
