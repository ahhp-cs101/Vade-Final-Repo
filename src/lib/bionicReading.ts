import type { ReaderPaperMode } from '../types/vade';
import type { WordHighlightStyle } from './speechPreferences';

export type BionicStrength = 'subtle' | 'balanced' | 'strong';
export type PacerChunkSize = 1 | 2 | 3;

export interface BionicReadingConfig {
  enabled: boolean;
  strength: BionicStrength;
  dimSuffix: boolean;
}

export interface WordPacerConfig {
  enabled: boolean;
  wpm: number;
  chunkSize: PacerChunkSize;
  punctuationPauses: boolean;
}

export interface BionicWordSegment {
  prefix: string;
  suffix: string;
  sep: string;
}

export interface BionicWordSplit {
  leading: string;
  segments: BionicWordSegment[];
  trailing: string;
  isReadable: boolean;
}

export interface TextWordToken {
  text: string;
  isSpace: boolean;
  isReadable: boolean;
}

export interface WordGlowThemeSpec {
  style: WordHighlightStyle;
  fillRgba: string;
  strokeColor: string;
  strokeWidthPx: number;
  underlineColor: string;
  underlineHeightPx: number;
  sentenceFillRgba: string;
  blendMode: 'multiply' | 'screen' | 'normal';
  shadowCss: string;
  isEink: boolean;
}

export const BIONIC_READING_STORAGE_KEY = 'vade_bionic_reading_v1';
export const WORD_PACER_STORAGE_KEY = 'vade_word_pacer_v1';

export const MIN_PACER_WPM = 120;
export const MAX_PACER_WPM = 600;
export const DEFAULT_PACER_WPM = 260;
export const PACER_WPM_STEP = 25;

export const BIONIC_STRENGTH_LABELS: Record<BionicStrength, string> = {
  subtle: 'Subtle',
  balanced: 'Balanced',
  strong: 'Strong',
};

export const DEFAULT_BIONIC_CONFIG: BionicReadingConfig = {
  enabled: false,
  strength: 'balanced',
  dimSuffix: true,
};

export const DEFAULT_WORD_PACER_CONFIG: WordPacerConfig = {
  enabled: false,
  wpm: DEFAULT_PACER_WPM,
  chunkSize: 1,
  punctuationPauses: true,
};

const READABLE_CHAR_RE =
  /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LEADING_PUNCT_RE =
  /^[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/;
const TRAILING_PUNCT_RE =
  /[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+$/;
const ARABIC_SCRIPT_RE =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const SENTENCE_END_RE = /[.!?؟]["'”’)\]]*$/;
const CLAUSE_END_RE = /[,;:،؛—–]["')\]]*$/;

export function clampPacerWpm(wpm: number): number {
  if (!Number.isFinite(wpm)) return DEFAULT_PACER_WPM;
  return Math.round(Math.min(MAX_PACER_WPM, Math.max(MIN_PACER_WPM, wpm)));
}

export function sanitizeBionicConfig(raw: unknown): BionicReadingConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_BIONIC_CONFIG };
  }
  const obj = raw as Record<string, unknown>;
  const strength: BionicStrength =
    obj.strength === 'subtle' || obj.strength === 'balanced' || obj.strength === 'strong'
      ? obj.strength
      : DEFAULT_BIONIC_CONFIG.strength;
  return {
    enabled:
      typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_BIONIC_CONFIG.enabled,
    strength,
    dimSuffix:
      typeof obj.dimSuffix === 'boolean'
        ? obj.dimSuffix
        : DEFAULT_BIONIC_CONFIG.dimSuffix,
  };
}

export function sanitizeWordPacerConfig(raw: unknown): WordPacerConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_WORD_PACER_CONFIG };
  }
  const obj = raw as Record<string, unknown>;
  const chunkSize: PacerChunkSize =
    obj.chunkSize === 1 || obj.chunkSize === 2 || obj.chunkSize === 3
      ? obj.chunkSize
      : DEFAULT_WORD_PACER_CONFIG.chunkSize;
  const wpm =
    typeof obj.wpm === 'number'
      ? clampPacerWpm(obj.wpm)
      : DEFAULT_WORD_PACER_CONFIG.wpm;
  return {
    enabled:
      typeof obj.enabled === 'boolean'
        ? obj.enabled
        : DEFAULT_WORD_PACER_CONFIG.enabled,
    wpm,
    chunkSize,
    punctuationPauses:
      typeof obj.punctuationPauses === 'boolean'
        ? obj.punctuationPauses
        : DEFAULT_WORD_PACER_CONFIG.punctuationPauses,
  };
}

export function loadBionicConfig(
  storage?: Pick<Storage, 'getItem'>
): BionicReadingConfig {
  try {
    const store =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    const raw = store?.getItem(BIONIC_READING_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BIONIC_CONFIG };
    return sanitizeBionicConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_BIONIC_CONFIG };
  }
}

export function saveBionicConfig(
  config: BionicReadingConfig,
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const store =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    store?.setItem(
      BIONIC_READING_STORAGE_KEY,
      JSON.stringify(sanitizeBionicConfig(config))
    );
  } catch {
    // Ignore private mode / storage quota restrictions
  }
}

export function loadWordPacerConfig(
  storage?: Pick<Storage, 'getItem'>
): WordPacerConfig {
  try {
    const store =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    const raw = store?.getItem(WORD_PACER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_WORD_PACER_CONFIG };
    return sanitizeWordPacerConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_WORD_PACER_CONFIG };
  }
}

export function saveWordPacerConfig(
  config: WordPacerConfig,
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const store =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    store?.setItem(
      WORD_PACER_STORAGE_KEY,
      JSON.stringify(sanitizeWordPacerConfig(config))
    );
  } catch {
    // Ignore private mode / storage quota restrictions
  }
}

/**
 * True when a non-whitespace token carries alphanumeric or Greek clinical text
 * rather than standalone punctuation (e.g. "—", "•", "|").
 */
export function isReadableWordToken(token: string): boolean {
  return Boolean(token) && READABLE_CHAR_RE.test(token);
}

/**
 * Deterministic Bionic fixation stem length tuned for clinical readability.
 */
export function computeFixationLength(
  coreLength: number,
  strength: BionicStrength
): number {
  if (coreLength <= 0) return 0;
  if (coreLength === 1) {
    return strength === 'subtle' ? 0 : 1;
  }
  if (strength === 'subtle') {
    if (coreLength <= 3) return 1;
    if (coreLength <= 6) return 2;
    if (coreLength <= 9) return 3;
    return Math.min(coreLength - 1, Math.max(3, Math.round(coreLength * 0.34)));
  }
  if (strength === 'strong') {
    if (coreLength <= 2) return 1;
    if (coreLength === 3) return 2;
    if (coreLength <= 5) return 3;
    if (coreLength <= 7) return 4;
    return Math.min(coreLength - 1, Math.ceil(coreLength * 0.58));
  }
  // Balanced (~45% fixation)
  if (coreLength <= 2) return 1;
  if (coreLength <= 4) return 2;
  if (coreLength <= 7) return 3;
  if (coreLength <= 9) return 4;
  return Math.min(coreLength - 1, Math.max(4, Math.round(coreLength * 0.45)));
}

/**
 * Splits a single word token into leading punctuation, hyphen/slash-aware
 * fixation prefix/suffix segments, and trailing punctuation.
 */
export function computeBionicSplit(
  word: string,
  strength: BionicStrength
): BionicWordSplit {
  if (!word || !isReadableWordToken(word)) {
    return {
      leading: word,
      segments: [],
      trailing: '',
      isReadable: false,
    };
  }

  const leadingMatch = word.match(LEADING_PUNCT_RE);
  const leading = leadingMatch ? leadingMatch[0] : '';
  const withoutLeading = leading ? word.slice(leading.length) : word;

  const trailingMatch = withoutLeading.match(TRAILING_PUNCT_RE);
  const trailing = trailingMatch ? trailingMatch[0] : '';
  const core = trailing
    ? withoutLeading.slice(0, withoutLeading.length - trailing.length)
    : withoutLeading;

  if (!core) {
    return {
      leading: word,
      segments: [],
      trailing: '',
      isReadable: false,
    };
  }

  // Split compound clinical terms on hyphens or slashes (e.g. "beta-blocker", "mg/kg")
  const parts = core.split(/([-–/])/);
  const segments: BionicWordSegment[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const sub = parts[i] ?? '';
    const sep = parts[i + 1] ?? '';
    const fixLen = ARABIC_SCRIPT_RE.test(sub)
      ? 0
      : computeFixationLength(sub.length, strength);
    segments.push({
      prefix: sub.slice(0, fixLen),
      suffix: sub.slice(fixLen),
      sep,
    });
  }

  return {
    leading,
    segments,
    trailing,
    isReadable: true,
  };
}

/**
 * Splits a text run cleanly into alternating whitespace and non-whitespace tokens
 * while preserving exact character order.
 */
export function splitTextIntoWordTokens(text: string): TextWordToken[] {
  if (!text) return [];
  const matches = text.match(/\S+|\s+/g);
  if (!matches) return [];
  return matches.map((part) => {
    const isSpace = /^\s+$/.test(part);
    return {
      text: part,
      isSpace,
      isReadable: !isSpace && isReadableWordToken(part),
    };
  });
}

export type SpeechWordBlockKind =
  | 'heading'
  | 'paragraph'
  | 'list-item'
  | 'callout'
  | 'table'
  | 'figure';

export interface PacerWordTokenLike {
  text: string;
  /** Original PDF layout, when available. */
  lineIndex?: number;
  x1?: number;
  isBodyContent?: boolean;
  blockId?: string;
  blockKind?: SpeechWordBlockKind;
  calloutGroupId?: string;
  visualLabel?: string;
  /** Only on the first word of a structured table cell. */
  tableCell?: { row: number; label?: string };
  /** True when this token touches the next token without whitespace (e.g. split styled/annotated sub-word spans). */
  joinedWithNext?: boolean;
}

/**
 * True when a token represents genuine page body content rather than standalone
 * punctuation or running margin chrome (headers, footers, page numbers, watermarks).
 */
export function isPacerBodyWord(token: PacerWordTokenLike): boolean {
  return token.isBodyContent !== false && isReadableWordToken(token.text);
}

/**
 * Finds the first readable body content word index on a page, or null if scanned / margin-only.
 */
export function findFirstReadableWordIndex(
  tokens: ReadonlyArray<PacerWordTokenLike>
): number | null {
  for (let i = 0; i < tokens.length; i++) {
    if (isPacerBodyWord(tokens[i])) return i;
  }
  return null;
}

/**
 * True when `left` and `right` are adjacent halves of a single logical word
 * (either styled/annotated split runs or a line-broken hyphenated wrap like `adminis-` + `tration`).
 */
export function isSplitWordContinuation(
  left: PacerWordTokenLike | undefined,
  right: PacerWordTokenLike | undefined
): boolean {
  if (!left || !right) return false;
  if (!isPacerBodyWord(left) || !isPacerBodyWord(right)) return false;
  if (left.blockId && right.blockId && left.blockId !== right.blockId) return false;
  if (left.joinedWithNext) return true;
  const leftTrim = left.text.trim();
  const rightTrim = right.text.trim();
  return (
    /[A-Za-z\u00DF-\u00FF]*[a-z\u00DF-\u00FF]{2,}[-\u00AD\u2010\u2011]$/.test(leftTrim) &&
    /^[a-z\u00DF-\u00FF]/.test(rightTrim)
  );
}

/**
 * Resolves up to `chunkSize` logical readable body words starting at `startIndex`,
 * keeping hyphen-wrapped or split-run word halves (`adminis-` + `tration`, `**adminis**tration`)
 * grouped together so they always highlight as one unified word.
 */
export function resolveReadableWordRange(
  tokens: ReadonlyArray<PacerWordTokenLike>,
  startIndex: number,
  chunkSize: PacerChunkSize
): number[] {
  if (tokens.length === 0) return [];
  const safeStart = Math.max(0, Math.min(tokens.length - 1, Math.round(startIndex)));
  if (tokens[safeStart].isBodyContent === false && isReadableWordToken(tokens[safeStart].text)) {
    return [safeStart];
  }
  let anchor = safeStart;
  while (anchor > 0 && isSplitWordContinuation(tokens[anchor - 1], tokens[anchor])) {
    anchor -= 1;
  }
  const out: number[] = [];
  let logicalCount = 0;
  let i = anchor;
  while (i < tokens.length && logicalCount < chunkSize) {
    if (!isPacerBodyWord(tokens[i])) {
      i += 1;
      continue;
    }
    out.push(i);
    logicalCount += 1;
    let cur = i;
    while (cur + 1 < tokens.length && isSplitWordContinuation(tokens[cur], tokens[cur + 1])) {
      cur += 1;
      out.push(cur);
    }
    i = cur + 1;
  }
  return out;
}

/**
 * Computes the next readable body chunk start index in forward (+1) or backward (-1)
 * reading order, skipping non-readable punctuation and filtered margin chrome and
 * returning `null` when crossing a page boundary.
 */
export function findNextReadableWordIndex(
  tokens: ReadonlyArray<PacerWordTokenLike>,
  currentStartIndex: number,
  direction: 1 | -1,
  chunkSize: PacerChunkSize
): number | null {
  if (tokens.length === 0) return null;
  if (direction === 1) {
    const clampedCur = Math.max(0, Math.min(tokens.length - 1, Math.round(currentStartIndex)));
    const curIsFilteredOverride = tokens[clampedCur]?.isBodyContent === false;
    const curChunk = curIsFilteredOverride
      ? [clampedCur]
      : resolveReadableWordRange(tokens, clampedCur, chunkSize);
    const searchFrom =
      curChunk.length > 0
        ? curChunk[curChunk.length - 1] + 1
        : Math.max(0, clampedCur + 1);
    for (let i = searchFrom; i < tokens.length; i++) {
      if (isPacerBodyWord(tokens[i])) {
        return i;
      }
    }
    return null;
  }

  // Backward step: collect up to `chunkSize` logical body words strictly before current word head
  let head = Math.min(tokens.length, Math.max(0, currentStartIndex));
  while (head > 0 && head < tokens.length && isSplitWordContinuation(tokens[head - 1], tokens[head])) {
    head -= 1;
  }
  let earliest = -1;
  let collected = 0;
  let i = head - 1;
  while (i >= 0 && collected < chunkSize) {
    if (!isPacerBodyWord(tokens[i])) {
      i -= 1;
      continue;
    }
    let wordHead = i;
    while (wordHead > 0 && isSplitWordContinuation(tokens[wordHead - 1], tokens[wordHead])) {
      wordHead -= 1;
    }
    earliest = wordHead;
    collected += 1;
    i = wordHead - 1;
  }
  return earliest >= 0 ? earliest : null;
}

/**
 * Resolves the starting index of the final body chunk on a page (used when stepping
 * backward onto the previous page).
 */
export function findLastReadableChunkStartIndex(
  tokens: ReadonlyArray<PacerWordTokenLike>,
  chunkSize: PacerChunkSize
): number | null {
  if (tokens.length === 0) return null;
  return findNextReadableWordIndex(tokens, tokens.length, -1, chunkSize);
}

const PACER_ABBREV_DOT_RE =
  /^(?:fig|figs|tab|eq|sec|ch|pp|p|no|nos|vol|ed|eds|approx|ref|refs|e\.g|i\.e|vs|etc|al|dr|mr|mrs|ms|prof|st|jr|sr|q\.d|b\.i\.d|t\.i\.d|q\.i\.d|p\.r\.n|q\.h|a\.m|p\.m)\.$/i;

function isPacerSentenceTerminal(
  token: PacerWordTokenLike,
  prevToken?: PacerWordTokenLike
): boolean {
  const trimmed = token.text.trim();
  if (!SENTENCE_END_RE.test(trimmed)) return false;
  if (PACER_ABBREV_DOT_RE.test(trimmed)) return false;
  if (/^[A-Z]\.$/.test(trimmed)) return false;
  if (/^al\.$/i.test(trimmed) && prevToken && /^et$/i.test(prevToken.text.trim())) {
    return false;
  }
  return true;
}

/**
 * Resolves all readable body word indices belonging to the active sentence around
 * `activeWordIndex` so the Dual-Layer Sentence Track can render a soft context ribbon.
 */
export function resolveSentenceWordRange(
  tokens: ReadonlyArray<PacerWordTokenLike>,
  activeWordIndex: number | null
): number[] {
  if (tokens.length === 0 || activeWordIndex === null) return [];
  const safeIdx = Math.max(0, Math.min(tokens.length - 1, Math.round(activeWordIndex)));
  const anchorTok = tokens[safeIdx];
  if (!anchorTok || !isPacerBodyWord(anchorTok)) return [];

  const anchorBlockId = anchorTok.blockId;

  let start = safeIdx;
  for (let i = safeIdx - 1; i >= 0; i--) {
    const t = tokens[i];
    if (!isPacerBodyWord(t)) continue;
    if (anchorBlockId && t.blockId && t.blockId !== anchorBlockId) break;
    const prev = i > 0 ? tokens[i - 1] : undefined;
    if (isPacerSentenceTerminal(t, prev)) break;
    start = i;
    if (safeIdx - start >= 36) break;
  }

  let end = safeIdx;
  for (let i = safeIdx; i < tokens.length; i++) {
    const t = tokens[i];
    if (!isPacerBodyWord(t)) continue;
    if (anchorBlockId && t.blockId && t.blockId !== anchorBlockId) break;
    end = i;
    const prev = i > 0 ? tokens[i - 1] : undefined;
    if (isPacerSentenceTerminal(t, prev)) {
      // Keep any trailing split continuation before breaking
      while (end + 1 < tokens.length && isSplitWordContinuation(tokens[end], tokens[end + 1])) {
        end += 1;
      }
      break;
    }
    if (end - start >= 55) break;
  }

  const indices: number[] = [];
  for (let i = start; i <= end; i++) {
    if (isPacerBodyWord(tokens[i])) {
      indices.push(i);
    }
  }
  return indices;
}

function collectSentenceStartIndices(tokens: ReadonlyArray<PacerWordTokenLike>): number[] {
  const starts: number[] = [];
  let expectStart = true;
  for (let i = 0; i < tokens.length; i++) {
    if (!isPacerBodyWord(tokens[i])) continue;
    if (expectStart) {
      starts.push(i);
      expectStart = false;
    }
    const prev = i > 0 ? tokens[i - 1] : undefined;
    if (isPacerSentenceTerminal(tokens[i], prev)) {
      expectStart = true;
    }
  }
  return starts;
}

/**
 * Finds the starting word index of the last sentence on a page, or null when empty.
 */
export function findLastSentenceStartWordIndex(
  tokens: ReadonlyArray<PacerWordTokenLike>
): number | null {
  const starts = collectSentenceStartIndices(tokens);
  return starts.length > 0 ? starts[starts.length - 1] : null;
}

/**
 * Jumps forward (+1) or backward (-1) by one whole sentence boundary on a page,
 * returning `null` when crossing past the first or final sentence on the page.
 */
export function findNextSentenceStartWordIndex(
  tokens: ReadonlyArray<PacerWordTokenLike>,
  currentWordIndex: number | null,
  direction: 1 | -1
): number | null {
  const starts = collectSentenceStartIndices(tokens);
  if (starts.length === 0) return null;

  if (currentWordIndex === null) {
    return direction === 1 ? starts[0] : starts[starts.length - 1];
  }

  if (direction === 1) {
    for (let i = 0; i < starts.length; i++) {
      if (starts[i] > currentWordIndex) {
        return starts[i];
      }
    }
    return null;
  }

  let activeSentencePos = -1;
  for (let i = 0; i < starts.length; i++) {
    if (starts[i] <= currentWordIndex) {
      activeSentencePos = i;
    } else {
      break;
    }
  }

  if (activeSentencePos <= 0) {
    return null;
  }
  return starts[activeSentencePos - 1];
}

/**
 * Computes natural adaptive dwell duration (ms) for an active chunk of words
 * at the target WPM, giving subtle breathing room at clauses, sentence boundaries,
 * and long pharmacological/clinical terms.
 */
export function computePacerChunkDwellMs(
  wordsChunk: ReadonlyArray<string>,
  wpm: number,
  punctuationPauses: boolean
): number {
  const safeWpm = clampPacerWpm(wpm);
  const wordMs = 60_000 / safeWpm;
  const count = Math.max(1, wordsChunk.length);
  let multiplier = count;

  if (punctuationPauses && wordsChunk.length > 0) {
    let longWordBonus = 0;
    for (const raw of wordsChunk) {
      const alphaLen = raw.replace(
        /[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g,
        ''
      ).length;
      if (alphaLen >= 10) {
        longWordBonus += 0.16;
      }
    }
    multiplier += Math.min(0.45, longWordBonus);

    const lastWord = wordsChunk[wordsChunk.length - 1].trim();
    if (SENTENCE_END_RE.test(lastWord)) {
      multiplier += 0.65;
    } else if (CLAUSE_END_RE.test(lastWord)) {
      multiplier += 0.28;
    }
  }

  return Math.max(45, Math.round(wordMs * multiplier));
}

/**
 * Returns theme-accurate active tracking visual specs across Daylight, Night Call,
 * E-Ink Light, and E-Ink Dark for the 3 selectable Follow & Listen highlight styles:
 * - `pill`: calm borderless soft marker tint (thin crisp outline on E-Ink)
 * - `underline`: unobtrusive gliding rounded bar below the word
 * - `contrast`: high-contrast focus badge
 */
export function getWordGlowThemeSpec(
  paperMode: ReaderPaperMode,
  highlightStyle: WordHighlightStyle = 'pill'
): WordGlowThemeSpec {
  const isEink = paperMode === 'eink' || paperMode === 'eink-dark';
  const sentenceFillRgba =
    paperMode === 'eink'
      ? 'rgba(0, 0, 0, 0.055)'
      : paperMode === 'eink-dark'
      ? 'rgba(255, 255, 255, 0.085)'
      : paperMode === 'night'
      ? 'rgba(94, 234, 212, 0.07)'
      : 'rgba(13, 148, 136, 0.068)';

  if (paperMode === 'eink') {
    if (highlightStyle === 'underline') {
      return {
        style: highlightStyle,
        fillRgba: 'transparent',
        strokeColor: '#000000',
        strokeWidthPx: 0,
        underlineColor: '#000000',
        underlineHeightPx: 3,
        sentenceFillRgba,
        blendMode: 'normal',
        shadowCss: 'none',
        isEink: true,
      };
    }
    if (highlightStyle === 'contrast') {
      return {
        style: highlightStyle,
        fillRgba: 'rgba(0, 0, 0, 0.16)',
        strokeColor: '#000000',
        strokeWidthPx: 2,
        underlineColor: '#000000',
        underlineHeightPx: 3,
        sentenceFillRgba,
        blendMode: 'normal',
        shadowCss: 'none',
        isEink: true,
      };
    }
    return {
      style: 'pill',
      fillRgba: 'rgba(0, 0, 0, 0.12)',
      strokeColor: '#000000',
      strokeWidthPx: 1.5,
      underlineColor: '#000000',
      underlineHeightPx: 3,
      sentenceFillRgba,
      blendMode: 'normal',
      shadowCss: 'none',
      isEink: true,
    };
  }

  if (paperMode === 'eink-dark') {
    if (highlightStyle === 'underline') {
      return {
        style: highlightStyle,
        fillRgba: 'transparent',
        strokeColor: '#FFFFFF',
        strokeWidthPx: 0,
        underlineColor: '#FFFFFF',
        underlineHeightPx: 3,
        sentenceFillRgba,
        blendMode: 'normal',
        shadowCss: 'none',
        isEink: true,
      };
    }
    if (highlightStyle === 'contrast') {
      return {
        style: highlightStyle,
        fillRgba: 'rgba(255, 255, 255, 0.24)',
        strokeColor: '#FFFFFF',
        strokeWidthPx: 2,
        underlineColor: '#FFFFFF',
        underlineHeightPx: 3,
        sentenceFillRgba,
        blendMode: 'normal',
        shadowCss: 'none',
        isEink: true,
      };
    }
    return {
      style: 'pill',
      fillRgba: 'rgba(255, 255, 255, 0.20)',
      strokeColor: '#FFFFFF',
      strokeWidthPx: 1.5,
      underlineColor: '#FFFFFF',
      underlineHeightPx: 3,
      sentenceFillRgba,
      blendMode: 'normal',
      shadowCss: 'none',
      isEink: true,
    };
  }

  if (paperMode === 'night') {
    if (highlightStyle === 'underline') {
      return {
        style: highlightStyle,
        fillRgba: 'transparent',
        strokeColor: '#5EEAD4',
        strokeWidthPx: 0,
        underlineColor: '#5EEAD4',
        underlineHeightPx: 3,
        sentenceFillRgba,
        blendMode: 'normal',
        shadowCss: 'none',
        isEink: false,
      };
    }
    if (highlightStyle === 'contrast') {
      return {
        style: highlightStyle,
        fillRgba: 'rgba(94, 234, 212, 0.28)',
        strokeColor: '#5EEAD4',
        strokeWidthPx: 1.75,
        underlineColor: '#5EEAD4',
        underlineHeightPx: 3,
        sentenceFillRgba,
        blendMode: 'screen',
        shadowCss: 'none',
        isEink: false,
      };
    }
    return {
      style: 'pill',
      fillRgba: 'rgba(94, 234, 212, 0.20)',
      strokeColor: 'transparent',
      strokeWidthPx: 0,
      underlineColor: '#5EEAD4',
      underlineHeightPx: 3,
      sentenceFillRgba,
      blendMode: 'screen',
      shadowCss: 'none',
      isEink: false,
    };
  }

  // Daylight ('paper')
  if (highlightStyle === 'underline') {
    return {
      style: highlightStyle,
      fillRgba: 'transparent',
      strokeColor: '#0F766E',
      strokeWidthPx: 0,
      underlineColor: '#0F766E',
      underlineHeightPx: 3,
      sentenceFillRgba,
      blendMode: 'normal',
      shadowCss: 'none',
      isEink,
    };
  }
  if (highlightStyle === 'contrast') {
    return {
      style: highlightStyle,
      fillRgba: 'rgba(15, 118, 110, 0.24)',
      strokeColor: '#0F766E',
      strokeWidthPx: 1.75,
      underlineColor: '#0F766E',
      underlineHeightPx: 3,
      sentenceFillRgba,
      blendMode: 'multiply',
      shadowCss: 'none',
      isEink,
    };
  }
  return {
    style: 'pill',
    fillRgba: 'rgba(13, 148, 136, 0.18)',
    strokeColor: 'transparent',
    strokeWidthPx: 0,
    underlineColor: '#0F766E',
    underlineHeightPx: 3,
    sentenceFillRgba,
    blendMode: 'multiply',
    shadowCss: 'none',
    isEink,
  };
}

export interface PdfBionicRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  wordIndex: number;
}

export interface PdfBionicPageGeometry {
  stemRects: PdfBionicRect[];
  suffixRects: PdfBionicRect[];
}

export interface PdfBionicThemeSpec {
  suffixVeilRgba: string;
  stemAlpha: number;
  stemOffsetsCssPx: ReadonlyArray<{ dx: number; dy: number }>;
  blendMode: 'darken' | 'lighten';
  isEink: boolean;
}

export interface PdfBionicWordLike {
  text: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isBodyContent?: boolean;
}

function estimateBionicCharWeight(ch: string): number {
  if (ch === ' ' || ch === '\u00A0') return 0.28;
  if (
    ch === 'i' ||
    ch === 'l' ||
    ch === 'I' ||
    ch === '.' ||
    ch === ',' ||
    ch === ':' ||
    ch === ';' ||
    ch === '\'' ||
    ch === '!' ||
    ch === '|'
  ) {
    return 0.30;
  }
  if (
    ch === 'f' ||
    ch === 'j' ||
    ch === 'r' ||
    ch === 't' ||
    ch === '(' ||
    ch === ')' ||
    ch === '[' ||
    ch === ']' ||
    ch === '-' ||
    ch === '/'
  ) {
    return 0.38;
  }
  if (ch === 'm' || ch === 'w') return 0.80;
  if (ch === 'M' || ch === 'W' || ch === '—' || ch === '%') return 0.92;
  if (ch >= 'A' && ch <= 'Z') return 0.72;
  return 0.52;
}

/**
 * Computes proportional PDF user-space bounding rectangles for Bionic word stems
 * and optional softened word endings across every readable word on a PDF page.
 * Exempt word indices (e.g. active Word Glow chunk) skip suffix softening so
 * the illuminated phrase always stays at full crispness.
 */
export function computePdfWordsBionicGeometry(
  words: ReadonlyArray<PdfBionicWordLike>,
  strength: BionicStrength,
  dimSuffix: boolean,
  exemptIndices?: ReadonlySet<number>
): PdfBionicPageGeometry {
  if (words.length === 0) {
    return { stemRects: [], suffixRects: [] };
  }

  const stemRects: PdfBionicRect[] = [];
  const suffixRects: PdfBionicRect[] = [];

  for (let wordIdx = 0; wordIdx < words.length; wordIdx++) {
    const w = words[wordIdx];
    if (w.isBodyContent === false) continue;
    const spanW = w.x2 - w.x1;
    const spanH = w.y2 - w.y1;
    if (!w.text || spanW <= 0.5 || spanH <= 0.5) continue;

    const split = computeBionicSplit(w.text, strength);
    if (!split.isReadable || split.segments.length === 0) continue;

    const totalLen = w.text.length;
    const cumWeights = new Float64Array(totalLen + 1);
    for (let i = 0; i < totalLen; i++) {
      cumWeights[i + 1] = cumWeights[i] + estimateBionicCharWeight(w.text[i]);
    }
    const totalWeight = cumWeights[totalLen] || 1;
    const isExempt = Boolean(exemptIndices?.has(wordIdx));

    let cursor = split.leading.length;
    for (const seg of split.segments) {
      if (seg.prefix.length > 0) {
        const nextCursor = cursor + seg.prefix.length;
        const rx1 = w.x1 + spanW * (cumWeights[cursor] / totalWeight);
        const rx2 = w.x1 + spanW * (cumWeights[nextCursor] / totalWeight);
        if (rx2 - rx1 > 0.4) {
          stemRects.push({
            x1: rx1,
            y1: w.y1,
            x2: rx2,
            y2: w.y2,
            wordIndex: wordIdx,
          });
        }
        cursor = nextCursor;
      }

      if (seg.suffix.length > 0) {
        const nextCursor = cursor + seg.suffix.length;
        if (dimSuffix && !isExempt) {
          const rx1 = w.x1 + spanW * (cumWeights[cursor] / totalWeight);
          const rx2 = w.x1 + spanW * (cumWeights[nextCursor] / totalWeight);
          if (rx2 - rx1 > 0.4) {
            suffixRects.push({
              x1: rx1,
              y1: w.y1,
              x2: rx2,
              y2: w.y2,
              wordIndex: wordIdx,
            });
          }
        }
        cursor = nextCursor;
      }

      if (seg.sep.length > 0) {
        cursor += seg.sep.length;
      }
    }
  }

  return { stemRects, suffixRects };
}

/**
 * Serializes axis-aligned PDF bounding rects into a single SVG `<path d="..." />`
 * string in viewport CSS pixels so hundreds of words render in one composited node.
 */
export function buildPdfBionicSvgRectPath(
  rects: ReadonlyArray<PdfBionicRect>,
  pageViewport: { pdfHeight: number; scale: number },
  padX = 0.4,
  padY = 0.3
): string {
  if (rects.length === 0) return '';
  const { pdfHeight, scale } = pageViewport;
  const parts: string[] = [];
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    const x = r.x1 * scale - padX;
    const y = (pdfHeight - r.y2) * scale - padY;
    const w = Math.max(1, (r.x2 - r.x1) * scale + padX * 2);
    const h = Math.max(2, (r.y2 - r.y1) * scale + padY * 2);
    parts.push(
      `M${x.toFixed(1)},${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`
    );
  }
  return parts.join('');
}

/**
 * Theme-accurate Bionic PDF rendering spec across all 4 display themes:
 * Daylight (`paper`), Night Call (`night`), Light E-Ink (`eink`), and Dark E-Ink (`eink-dark`).
 */
export function getPdfBionicThemeSpec(
  paperMode: ReaderPaperMode,
  strength: BionicStrength
): PdfBionicThemeSpec {
  const stemOffsetsCssPx =
    strength === 'strong'
      ? [
          { dx: 0.62, dy: 0 },
          { dx: 0.34, dy: 0.24 },
          { dx: -0.18, dy: 0 },
        ]
      : strength === 'subtle'
      ? [{ dx: 0.32, dy: 0 }]
      : [
          { dx: 0.46, dy: 0 },
          { dx: -0.14, dy: 0.16 },
        ];

  const stemAlpha = strength === 'strong' ? 0.96 : strength === 'subtle' ? 0.72 : 0.88;

  if (paperMode === 'eink') {
    return {
      suffixVeilRgba: 'rgba(255, 255, 255, 0.34)',
      stemAlpha,
      stemOffsetsCssPx,
      blendMode: 'darken',
      isEink: true,
    };
  }
  if (paperMode === 'eink-dark') {
    return {
      suffixVeilRgba: 'rgba(0, 0, 0, 0.42)',
      stemAlpha,
      stemOffsetsCssPx,
      blendMode: 'lighten',
      isEink: true,
    };
  }
  if (paperMode === 'night') {
    return {
      suffixVeilRgba: 'rgba(28, 31, 34, 0.46)',
      stemAlpha,
      stemOffsetsCssPx,
      blendMode: 'lighten',
      isEink: false,
    };
  }
  return {
    suffixVeilRgba: 'rgba(255, 255, 255, 0.44)',
    stemAlpha,
    stemOffsetsCssPx,
    blendMode: 'darken',
    isEink: false,
  };
}

