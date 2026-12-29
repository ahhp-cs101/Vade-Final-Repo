/**
 * Pure, DOM-free bidirectional (Arabic / Hebrew RTL + Latin LTR) text utilities
 * shared by search tokenization, PDF reflow (Web Worker safe), TTS voice switching,
 * and Anki/notes rendering.
 */

const RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const RTL_CHAR_GLOBAL_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ARABIC_CHAR_GLOBAL_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LATIN_LETTER_GLOBAL_RE = /[A-Za-z\u00C0-\u024F]/g;

/** Arabic Presentation Forms-A and B (glyph-shaped characters emitted by many Arabic PDFs). */
const ARABIC_PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]+/g;

/** Arabic diacritics (tashkeel/harakat), Quranic marks, and superscript alef. */
const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;

/** Tatweel / kashida elongation character. */
const ARABIC_TATWEEL_RE = /\u0640/g;

/** Converts Arabic-Indic (٠-٩) and Extended Arabic-Indic (۰-۹) digits to ASCII 0-9. */
export function normalizeArabicDigits(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0));
}

/**
 * Converts Arabic Presentation Forms (often stored in PDFs as isolated/medial/final glyph codes)
 * back into logical Unicode Arabic characters without altering Latin math symbols or superscripts.
 */
export function normalizeArabicPresentationForms(text: string): string {
  if (!text) return '';
  if (!/[\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)) return text;
  return text.replace(ARABIC_PRESENTATION_FORM_RE, (chunk) => chunk.normalize('NFKC'));
}

/**
 * Normalizes Arabic text for search indexing and query matching:
 * converts presentation forms, strips diacritics/tatweel, unifies alef/ya/ta-marbuta variants,
 * and normalizes Arabic-Indic digits.
 */
export function normalizeArabicForSearch(text: string): string {
  if (!text) return '';
  const logical = normalizeArabicPresentationForms(text);
  return normalizeArabicDigits(logical)
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(ARABIC_TATWEEL_RE, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627') // آ أ إ ٱ -> ا
    .replace(/\u0649/g, '\u064A') // ى -> ي
    .replace(/\u0629/g, '\u0647') // ة -> ه
    .replace(/\u0624/g, '\u0648') // ؤ -> و
    .replace(/\u0626/g, '\u064A'); // ئ -> ي
}

/** Returns true if the text contains any RTL script character (Arabic or Hebrew). */
export function hasRtlScript(text: string): boolean {
  return Boolean(text && RTL_CHAR_RE.test(text));
}

/** Returns true if the text contains any Arabic script character. */
export function hasArabicScript(text: string): boolean {
  return Boolean(text && ARABIC_CHAR_RE.test(text));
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

export interface BidiSpeechSegment {
  text: string;
  lang: 'ar' | 'en';
}

export interface BidiSpeechSegmentWithOffsets extends BidiSpeechSegment {
  /** Inclusive start character offset within the input text. */
  start: number;
  /** Exclusive end character offset within the input text. */
  end: number;
}

const SPEAKABLE_CHAR_RE =
  /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/**
 * Splits mixed Arabic + English text into contiguous language runs AND preserves
 * each segment's exact `[start, end)` character span within the original `text`
 * so TTS word-progress highlighting never drifts or jumps backwards.
 */
export function splitTextByBidiScriptWithOffsets(text: string): BidiSpeechSegmentWithOffsets[] {
  if (!text) return [];
  const leadPad = text.length - text.trimStart().length;
  const trimmed = text.trim();
  if (!trimmed) return [];
  const trimEnd = leadPad + trimmed.length;

  const arabicMatches = trimmed.match(ARABIC_CHAR_GLOBAL_RE);
  if (!arabicMatches || arabicMatches.length === 0) {
    return [{ text: trimmed, lang: 'en', start: leadPad, end: trimEnd }];
  }
  const latinMatches = trimmed.match(LATIN_LETTER_GLOBAL_RE);
  if (!latinMatches || latinMatches.length === 0) {
    return [{ text: trimmed, lang: 'ar', start: leadPad, end: trimEnd }];
  }

  // Scan original string while preserving exact offsets; split glued mixed-script
  // tokens (e.g. "Propofol(بروبوفول)") across script boundaries.
  const rawSegments: Array<{
    text: string;
    lang: 'ar' | 'en' | 'neutral';
    start: number;
    end: number;
  }> = [];

  const pushRawPiece = (piece: string, start: number, end: number) => {
    if (!piece || !piece.trim()) return;
    const arCount = (piece.match(ARABIC_CHAR_GLOBAL_RE) ?? []).length;
    const latCount = (piece.match(LATIN_LETTER_GLOBAL_RE) ?? []).length;
    const lang: 'ar' | 'en' | 'neutral' =
      arCount > 0 && arCount >= latCount ? 'ar' : latCount > 0 ? 'en' : 'neutral';
    rawSegments.push({ text: piece, lang, start, end });
  };

  const tokenRe = /\S+/g;
  const subRunRe =
    /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+|[A-Za-z\u00C0-\u024F]+|[^\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFA-Za-z\u00C0-\u024F]+/g;

  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(text)) !== null) {
    const token = m[0];
    const tokenStart = m.index;
    const arCount = (token.match(ARABIC_CHAR_GLOBAL_RE) ?? []).length;
    const latCount = (token.match(LATIN_LETTER_GLOBAL_RE) ?? []).length;
    if (arCount > 0 && latCount > 0) {
      subRunRe.lastIndex = 0;
      let sm: RegExpExecArray | null;
      while ((sm = subRunRe.exec(token)) !== null) {
        const sub = sm[0];
        const subStart = tokenStart + sm.index;
        pushRawPiece(sub, subStart, subStart + sub.length);
      }
    } else {
      pushRawPiece(token, tokenStart, tokenStart + token.length);
    }
  }

  const defaultLang: 'ar' | 'en' = isRtlDominant(trimmed) ? 'ar' : 'en';
  const merged: BidiSpeechSegmentWithOffsets[] = [];
  for (let i = 0; i < rawSegments.length; i++) {
    const seg = rawSegments[i];
    const clean = seg.text.trim();
    if (!clean) continue;
    let resolvedLang: 'ar' | 'en';
    if (seg.lang === 'neutral') {
      const next = rawSegments[i + 1];
      const prev = merged[merged.length - 1];
      if (/\d/.test(clean) && next?.lang === 'en') {
        resolvedLang = 'en';
      } else if (prev) {
        resolvedLang = prev.lang;
      } else if (next && next.lang !== 'neutral') {
        resolvedLang = next.lang;
      } else {
        resolvedLang = defaultLang;
      }
    } else {
      resolvedLang = seg.lang;
    }
    const prev = merged[merged.length - 1];
    if (prev && prev.lang === resolvedLang) {
      prev.text = `${prev.text} ${clean}`;
      prev.end = seg.end;
    } else {
      merged.push({ text: clean, lang: resolvedLang, start: seg.start, end: seg.end });
    }
  }

  // Drop or absorb any standalone non-speakable (pure punctuation/symbol) segment
  const speakable: BidiSpeechSegmentWithOffsets[] = [];
  for (const seg of merged) {
    if (!SPEAKABLE_CHAR_RE.test(seg.text)) {
      if (speakable.length > 0) {
        speakable[speakable.length - 1].end = seg.end;
      }
      continue;
    }
    speakable.push(seg);
  }
  return speakable;
}

/**
 * Splits mixed Arabic + English text into contiguous language runs for per-segment
 * TTS voice switching. Preserves single-language text as a single segment with zero overhead.
 */
export function splitTextByBidiScript(text: string): BidiSpeechSegment[] {
  return splitTextByBidiScriptWithOffsets(text).map(({ text: segText, lang }) => ({
    text: segText,
    lang,
  }));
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
