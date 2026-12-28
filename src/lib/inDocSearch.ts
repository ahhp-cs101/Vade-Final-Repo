import type { PdfRect } from '../types/vade';
import { normalizeArabicPresentationForms } from './bidiText';
import { isRtlDominant } from './bidiText';

export interface SearchableTextSpan {
  str: string;
  x: number;      // PDF user-space left X
  y: number;      // PDF user-space baseline/bottom Y
  width: number;  // PDF user-space width
  height: number; // PDF user-space height
}

export interface InDocPageMatch {
  id: string;
  pageNumber: number;
  matchIndexInPage: number;
  excerpt: string;
  rects: PdfRect[];
}

const ARABIC_DIACRITIC_RE = /[\u064B-\u065F\u0670\u0640]/;

function normalizeCharForInDocSearch(ch: string): string {
  // Expand common PDF ligatures
  if (ch === '\uFB00') return 'ff';
  if (ch === '\uFB01') return 'fi';
  if (ch === '\uFB02') return 'fl';
  if (ch === '\uFB03') return 'ffi';
  if (ch === '\uFB04') return 'ffl';
  if (ch === '\uFB05' || ch === '\uFB06') return 'st';
  // Strip Arabic tashkeel / tatweel for tolerant dual-language matching
  if (ARABIC_DIACRITIC_RE.test(ch)) return '';
  // Normalize Arabic presentation forms and alef/taa marbuta/alef maksura variants
  const form = normalizeArabicPresentationForms(ch);
  if (form === '\u0622' || form === '\u0623' || form === '\u0625' || form === '\u0671') return '\u0627';
  if (form === '\u0649') return '\u064A';
  if (form === '\u0629') return '\u0647';
  return form.toLowerCase();
}

function buildNormalizedSearchString(raw: string): {
  text: string;
  origStart: number[];
  origEnd: number[];
} {
  let text = '';
  const origStart: number[] = [];
  const origEnd: number[] = [];
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const norm = normalizeCharForInDocSearch(ch);
    for (let j = 0; j < norm.length; j++) {
      text += norm[j];
      origStart.push(i);
      origEnd.push(i + 1);
    }
  }
  return { text, origStart, origEnd };
}

/**
 * Finds all case-insensitive (and ligature / Arabic-variant tolerant) occurrences of `query`
 * inside a page's PDF text spans and returns exact PDF user-space highlight bounding rectangles.
 */
export function findMatchesInPageTextItems(
  spans: SearchableTextSpan[],
  query: string,
  pageNumber: number
): InDocPageMatch[] {
  const needle = buildNormalizedSearchString(query.trim()).text;
  if (needle.length < 2 || spans.length === 0) return [];

  // Build concatenated string with span char offsets so cross-span matches work too
  const segments: {
    span: SearchableTextSpan;
    startChar: number;
    endChar: number;
  }[] = [];

  let fullText = '';
  for (const span of spans) {
    if (!span.str) continue;
    const needsSpace =
      fullText.length > 0 &&
      !/\s$/.test(fullText) &&
      !/^\s/.test(span.str);
    if (needsSpace) {
      fullText += ' ';
    }
    const startChar = fullText.length;
    fullText += span.str;
    const endChar = fullText.length;
    segments.push({ span, startChar, endChar });
  }

  const normalized = buildNormalizedSearchString(fullText);
  const normFull = normalized.text;
  const matches: InDocPageMatch[] = [];
  let cursor = 0;
  let matchIndexInPage = 0;

  while (cursor < normFull.length) {
    const foundAt = normFull.indexOf(needle, cursor);
    if (foundAt < 0) break;
    const foundEnd = foundAt + needle.length;
    const origFoundAt = normalized.origStart[foundAt] ?? foundAt;
    const origFoundEnd = normalized.origEnd[foundEnd - 1] ?? Math.min(fullText.length, origFoundAt + needle.length);

    const rects: PdfRect[] = [];
    for (const seg of segments) {
      if (seg.endChar <= origFoundAt || seg.startChar >= origFoundEnd) continue;
      const segLen = Math.max(1, seg.endChar - seg.startChar);
      const overlapStart = Math.max(origFoundAt, seg.startChar) - seg.startChar;
      const overlapEnd = Math.min(origFoundEnd, seg.endChar) - seg.startChar;
      const fracStart = overlapStart / segLen;
      const fracEnd = overlapEnd / segLen;

      const rtl=isRtlDominant(seg.span.str);
      const x1 = seg.span.x + seg.span.width * (rtl?1-fracEnd:fracStart);
      const x2 = Math.max(x1 + 2, seg.span.x + seg.span.width * (rtl?1-fracStart:fracEnd));
      const h = Math.max(8, seg.span.height);
      const y1 = seg.span.y - h * 0.18;
      const y2 = seg.span.y + h * 1.02;

      rects.push({ x1, y1, x2, y2 });
    }

    if (rects.length > 0) {
      const ctxStart = Math.max(0, origFoundAt - 32);
      const ctxEnd = Math.min(fullText.length, origFoundEnd + 42);
      const excerpt = fullText.slice(ctxStart, ctxEnd).replace(/\s+/g, ' ').trim();
      matches.push({
        id: `m-${pageNumber}-${matchIndexInPage}`,
        pageNumber,
        matchIndexInPage,
        excerpt,
        rects,
      });
      matchIndexInPage++;
    }

    cursor = foundEnd;
  }

  return matches;
}
