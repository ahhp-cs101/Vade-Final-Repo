// Preserve the original reading order and glyphs of imported documents.
const RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const RTL_CHAR_GLOBAL_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LATIN_LETTER_GLOBAL_RE = /[A-Za-z\u00C0-\u024F]/g;

/** Arabic Presentation Forms-A and B (glyph-shaped characters emitted by many Arabic PDFs). */
const ARABIC_PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]+/g;

/**
 * Converts Arabic Presentation Forms (often stored in PDFs as isolated/medial/final glyph codes)
 * back into logical Unicode Arabic characters without altering Latin math symbols or superscripts.
 */
export function normalizeArabicPresentationForms(text: string): string {
  if (!text) return '';
  if (!/[\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)) return text;
  return text.replace(ARABIC_PRESENTATION_FORM_RE, (chunk) => chunk.normalize('NFKC'));
}

/** Returns true if the text contains any RTL script character (Arabic or Hebrew). */
export function hasRtlScript(text: string): boolean {
  return Boolean(text && RTL_CHAR_RE.test(text));
}


/**
 * Returns true when RTL letters dominate (or meaningfully represent) the text so a block,
 * table cell, or line should flow right-to-left.
 */
export function isRtlDominant(text: string): boolean {
  if (!text || !RTL_CHAR_RE.test(text)) return false;
  const rtlMatches = text.match(RTL_CHAR_GLOBAL_RE);
  const rtlCount = rtlMatches ? rtlMatches.length : 0;
  if (rtlCount === 0) return false;
  const latinMatches = text.match(LATIN_LETTER_GLOBAL_RE);
  const latinCount = latinMatches ? latinMatches.length : 0;
  if (latinCount === 0) return true;
  // In bilingual lines, treat as RTL when RTL characters are at least ~45% of alphabetic content
  return rtlCount >= latinCount * 0.85;
}

/** Returns 'rtl' for RTL-dominant text, otherwise 'ltr'. */
export function getTextDirection(text: string): 'rtl' | 'ltr' {
  return isRtlDominant(text) ? 'rtl' : 'ltr';
}

export interface BidiOrderableSpan {
  str: string;
  x: number;
  width?: number;
  fontSize?: number;
  height?: number;
}

export interface OrderRowSpansOptions {
  /** Base reading direction of the enclosing paragraph, column, table, or page. */
  baseDir?: 'rtl' | 'ltr';
}

/**
 * Orders positioned spans inside a single horizontal PDF line in true reading order.
 * Pure LTR lines sort ascending by `x`. RTL-dominant lines (or lines with RTL text inside
 * an RTL `baseDir` context) sort descending by `x` while keeping contiguous embedded LTR
 * runs (English terms, drug doses, numbers) in LTR order.
 */
export function orderRowSpansForReading<T extends BidiOrderableSpan>(
  spans: ReadonlyArray<T>,
  options?: OrderRowSpansOptions
): { spans: T[]; isRtl: boolean } {
  if (spans.length <= 1) {
    const onlyText = spans[0]?.str ?? '';
    const isRtl =
      options?.baseDir === 'rtl'
        ? hasRtlScript(onlyText)
        : isRtlDominant(onlyText);
    return { spans: [...spans], isRtl };
  }

  const combinedText = spans.map((s) => s.str).join(' ');
  const isRtl =
    options?.baseDir === 'rtl'
      ? hasRtlScript(combinedText)
      : isRtlDominant(combinedText);
  if (!isRtl) {
    const ltrSorted = [...spans].sort((a, b) => a.x - b.x);
    // In RTL-context documents, a wrapped line like "wave." often puts "." on the left edge
    // with no Arabic chars on that line; move that sentence-ending mark back to the end.
    if (
      options?.baseDir === 'rtl' &&
      ltrSorted.length >= 2 &&
      /^[.!?،؛؟]+$/.test(ltrSorted[0].str.trim())
    ) {
      const [leadingPunct, ...rest] = ltrSorted;
      return { spans: [...rest, leadingPunct], isRtl: true };
    }
    return { spans: ltrSorted, isRtl: false };
  }

  // Sort right-to-left visually first, then reverse any contiguous embedded LTR runs
  // (e.g. "mg/kg 2", "(COPD)", "Beta-blocker") back to logical LTR reading order.
  const rtlSorted = [...spans].sort((a, b) => {
    const aW = typeof a.width === 'number' && a.width > 0 ? a.width : 0;
    const bW = typeof b.width === 'number' && b.width > 0 ? b.width : 0;
    const aRight = a.x + aW;
    const bRight = b.x + bW;
    return bRight - aRight || b.x - a.x;
  });

  const isLtrToken = (sp: T): boolean => {
    const s = sp.str.trim();
    if (!s || RTL_CHAR_RE.test(s)) return false;
    return /[A-Za-z0-9]/.test(s);
  };

  // Neutral punctuation/connectors (e.g. "-", ",", "/", ":", "≤", "%") that bridge two LTR
  // tokens inside an RTL line belong to the embedded LTR phrase rather than breaking it.
  // Exclude ellipsis ("...", "…") because in bilingual RTL prose it separates two distinct terms.
  const isNeutralConnector = (sp: T): boolean => {
    const s = sp.str.trim();
    if (!s || RTL_CHAR_RE.test(s)) return false;
    if (/\.{2,}|…/.test(s)) return false;
    return !/[A-Za-z0-9]/.test(s) && /^[-–—,:;/.%+=<>≤≥±×÷()[\]°µμ]+$/.test(s);
  };

  const out: T[] = [];
  let i = 0;
  while (i < rtlSorted.length) {
    if (!isLtrToken(rtlSorted[i])) {
      out.push(rtlSorted[i]);
      i++;
      continue;
    }
    let j = i + 1;
    let lastLtrIdx = i;
    while (j < rtlSorted.length) {
      if (isLtrToken(rtlSorted[j])) {
        lastLtrIdx = j;
        j++;
        continue;
      }
      if (isNeutralConnector(rtlSorted[j])) {
        // Only absorb neutral connectors if another LTR token follows before any RTL token
        let k = j + 1;
        while (k < rtlSorted.length && isNeutralConnector(rtlSorted[k])) {
          k++;
        }
        if (k < rtlSorted.length && isLtrToken(rtlSorted[k])) {
          j = k + 1;
          lastLtrIdx = k;
          continue;
        }
      }
      break;
    }
    const endIdx = lastLtrIdx + 1;
    if (endIdx - i > 1) {
      const ltrRun = rtlSorted.slice(i, endIdx).sort((a, b) => a.x - b.x);
      out.push(...ltrRun);
    } else {
      out.push(rtlSorted[i]);
    }
    i = endIdx;
  }

  return { spans: out, isRtl: true };
}
