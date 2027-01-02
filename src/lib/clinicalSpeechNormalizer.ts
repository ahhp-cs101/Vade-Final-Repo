/**
 * 4-Tier Deterministic Clinical Speech Normalizer.
 *
 * Tier 1: User-defined Global Custom Pronunciation Dictionary (highest precedence).
 * Tier 2: Active Textbook Per-Book Abbreviation Dictionary (full spoken expansion).
 * Tier 3: Structural Clinical Grammar Parser (BP slash notation, numeric/percent ranges,
 *         scientific exponents, Greek letters, comparison/clinical symbols, hyphenated
 *         dose modifiers, dilution ratios, q<N>h schedules, and compound SI/clinical units).
 * Tier 4: Curated Built-in Clinical Lexicon + Context Guards + Safe Passthrough
 *         (preserving ambiguous prose words, Roman-numeral stages, and unseen terms).
 */

import type { BookAbbreviationEntry } from '../types/vade';
import { normalizeArabicPresentationForms } from './bidiText';
import {
  isPacerBodyWord,
  type PacerWordTokenLike,
  type SpeechWordBlockKind,
} from './bionicReading';
import type {
  CustomPronunciationRule,
  SpeechVoiceProvider,
  SpeechTableFigureMode,
} from './speechPreferences';

export type SpeechDictionaryRule = CustomPronunciationRule | BookAbbreviationEntry;

export interface NormalizeSpeechOptions {
  /** Local inference must finish a whole clip before playback can start. */
  voiceProvider?: SpeechVoiceProvider;
  expandClinicalNotation?: boolean;
  cleanNarration?: boolean;
  naturalPauses?: boolean;
  tableFigureMode?: SpeechTableFigureMode;
  customRules?: ReadonlyArray<CustomPronunciationRule>;
  bookAbbreviations?: ReadonlyArray<BookAbbreviationEntry>;
  /** Controls whether unmasked text vs pre-reveal cloze blanks are spoken as ", blank, ". */
  maskCloze?: boolean;
}

export interface SpeechWordWeight {
  wordIndex: number;
  weight: number;
  charWeight?: number;
}

export interface SpeechSentenceChunk {
  chunkIndex: number;
  pageNumber: number;
  displayText: string;
  spokenText: string;
  startWordIndex: number;
  endWordIndex: number;
  wordWeights: SpeechWordWeight[];
  wordTexts?: string[];
  /** Per-token flag indicating token i attaches directly to token i+1 without whitespace. */
  wordJoinFlags?: boolean[];
  /** Structural block metadata for cadence & pause orchestration. */
  blockId?: string;
  blockKind?: SpeechWordBlockKind;
  calloutGroupId?: string;
  isHeading?: boolean;
  isVisualSummary?: boolean;
  /** Natural breath pause (ms) after this chunk completes before the next chunk begins. */
  pauseAfterMs?: number;
  endsListItem?: boolean;
  sectionNumber?: boolean;
}

interface UnitSpec {
  singular: string;
  plural: string;
  /** Units like "g", "L", "h", "d", "U", "s", "m", "mm", "cm" require numeric/slash context. */
  strictContext?: boolean;
}

const UNIT_SPECS: Record<string, UnitSpec> = {
  mcg: { singular: 'microgram', plural: 'micrograms' },
  ug: { singular: 'microgram', plural: 'micrograms' },
  'μg': { singular: 'microgram', plural: 'micrograms' },
  'µg': { singular: 'microgram', plural: 'micrograms' },
  mg: { singular: 'milligram', plural: 'milligrams' },
  ng: { singular: 'nanogram', plural: 'nanograms' },
  pg: { singular: 'picogram', plural: 'picograms' },
  gm: { singular: 'gram', plural: 'grams' },
  gms: { singular: 'gram', plural: 'grams' },
  g: { singular: 'gram', plural: 'grams', strictContext: true },
  kg: { singular: 'kilogram', plural: 'kilograms' },
  meq: { singular: 'milliequivalent', plural: 'milliequivalents' },
  mmol: { singular: 'millimole', plural: 'millimoles' },
  nmol: { singular: 'nanomole', plural: 'nanomoles' },
  pmol: { singular: 'picomole', plural: 'picomoles' },
  miu: { singular: 'milli-international unit', plural: 'milli-international units', strictContext: true },
  'µiu': { singular: 'micro-international unit', plural: 'micro-international units', strictContext: true },
  'μiu': { singular: 'micro-international unit', plural: 'micro-international units', strictContext: true },
  umol: { singular: 'micromole', plural: 'micromoles' },
  'μmol': { singular: 'micromole', plural: 'micromoles' },
  'µmol': { singular: 'micromole', plural: 'micromoles' },
  mol: { singular: 'mole', plural: 'moles' },
  mosm: { singular: 'milliosmole', plural: 'milliosmoles' },
  iu: { singular: 'international unit', plural: 'international units' },
  u: { singular: 'unit', plural: 'units', strictContext: true },
  ml: { singular: 'milliliter', plural: 'milliliters' },
  cc: { singular: 'cubic centimeter', plural: 'cubic centimeters' },
  cm3: { singular: 'cubic centimeter', plural: 'cubic centimeters' },
  'cm³': { singular: 'cubic centimeter', plural: 'cubic centimeters' },
  mm3: { singular: 'cubic millimeter', plural: 'cubic millimeters' },
  'mm³': { singular: 'cubic millimeter', plural: 'cubic millimeters' },
  dl: { singular: 'deciliter', plural: 'deciliters' },
  ul: { singular: 'microliter', plural: 'microliters' },
  'μl': { singular: 'microliter', plural: 'microliters' },
  'µl': { singular: 'microliter', plural: 'microliters' },
  l: { singular: 'liter', plural: 'liters', strictContext: true },
  mmhg: { singular: 'millimeter of mercury', plural: 'millimeters of mercury' },
  cmh2o: { singular: 'centimeter of water', plural: 'centimeters of water' },
  kpa: { singular: 'kilopascal', plural: 'kilopascals' },
  torr: { singular: 'torr', plural: 'torr' },
  min: { singular: 'minute', plural: 'minutes' },
  mins: { singular: 'minute', plural: 'minutes' },
  hr: { singular: 'hour', plural: 'hours' },
  hrs: { singular: 'hour', plural: 'hours' },
  h: { singular: 'hour', plural: 'hours', strictContext: true },
  sec: { singular: 'second', plural: 'seconds' },
  ms: { singular: 'millisecond', plural: 'milliseconds', strictContext: true },
  s: { singular: 'second', plural: 'seconds', strictContext: true },
  day: { singular: 'day', plural: 'days' },
  d: { singular: 'day', plural: 'days', strictContext: true },
  wk: { singular: 'week', plural: 'weeks' },
  wks: { singular: 'week', plural: 'weeks' },
  mo: { singular: 'month', plural: 'months', strictContext: true },
  mos: { singular: 'month', plural: 'months', strictContext: true },
  yr: { singular: 'year', plural: 'years', strictContext: true },
  yrs: { singular: 'year', plural: 'years', strictContext: true },
  m2: { singular: 'square meter', plural: 'square meters' },
  'm²': { singular: 'square meter', plural: 'square meters' },
  cm2: { singular: 'square centimeter', plural: 'square centimeters' },
  'cm²': { singular: 'square centimeter', plural: 'square centimeters' },
  mm2: { singular: 'square millimeter', plural: 'square millimeters' },
  'mm²': { singular: 'square millimeter', plural: 'square millimeters' },
  um: { singular: 'micrometer', plural: 'micrometers', strictContext: true },
  'μm': { singular: 'micrometer', plural: 'micrometers' },
  'µm': { singular: 'micrometer', plural: 'micrometers' },
  mm: { singular: 'millimeter', plural: 'millimeters', strictContext: true },
  cm: { singular: 'centimeter', plural: 'centimeters', strictContext: true },
  km: { singular: 'kilometer', plural: 'kilometers', strictContext: true },
  m: { singular: 'meter', plural: 'meters', strictContext: true },
  hz: { singular: 'hertz', plural: 'hertz', strictContext: true },
  khz: { singular: 'kilohertz', plural: 'kilohertz' },
  mhz: { singular: 'megahertz', plural: 'megahertz' },
  bpm: { singular: 'beat per minute', plural: 'beats per minute' },
  kcal: { singular: 'kilocalorie', plural: 'kilocalories' },
};

const UNIT_ALTERNATION = Object.keys(UNIT_SPECS)
  .sort((a, b) => b.length - a.length)
  .map(escapeRegExp)
  .join('|');

const UNIT_START_BOUNDARY = '(?<![A-Za-z0-9_μµ²³])';
const UNIT_END_BOUNDARY = '(?![A-Za-z0-9_μµ²³])';
const ATTACHED_COMPOUND_UNIT = new RegExp(`(\\d)(?=(?:${UNIT_ALTERNATION})/)`, 'gi');

const HYPHENATED_UNIT_MODIFIER_RE = new RegExp(
  `\\b(\\d+(?:,\\d{3})*(?:\\.\\d+)?)-(?:${UNIT_ALTERNATION})${UNIT_END_BOUNDARY}`,
  'gi'
);

const UNIT_CHAIN_RE = new RegExp(
  `(?:(\\d+(?:,\\d{3})*(?:\\.\\d+)?(?:\\s+to\\s+\\d+(?:,\\d{3})*(?:\\.\\d+)?)?)\\s*)?${UNIT_START_BOUNDARY}(${UNIT_ALTERNATION})((?:\\/(?:\\d+(?:\\.\\d+)?\\s*)?(?:${UNIT_ALTERNATION}))+)${UNIT_END_BOUNDARY}`,
  'gi'
);

const NUMERIC_SINGLE_UNIT_RE = new RegExp(
  `\\b(\\d+(?:,\\d{3})*(?:\\.\\d+)?(?:\\s+to\\s+\\d+(?:,\\d{3})*(?:\\.\\d+)?)?)\\s*(${UNIT_ALTERNATION})${UNIT_END_BOUNDARY}`,
  'gi'
);

const STANDALONE_EXPLICIT_UNIT_RE = new RegExp(
  `${UNIT_START_BOUNDARY}(${Object.entries(UNIT_SPECS)
    .filter(([, spec]) => !spec.strictContext)
    .map(([k]) => escapeRegExp(k))
    .sort((a, b) => b.length - a.length)
    .join('|')})${UNIT_END_BOUNDARY}`,
  'gi'
);

const SUPERSCRIPT_DIGIT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
};

function decodeSuperscriptDigits(raw: string): string {
  return raw
    .split('')
    .map((ch) => SUPERSCRIPT_DIGIT_MAP[ch] ?? ch)
    .join('');
}

function toSpokenOrdinal(n: number): string {
  const abs = Math.abs(Math.trunc(n));
  const mod100 = abs % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${abs}th`;
  switch (abs % 10) {
    case 1:
      return `${abs}st`;
    case 2:
      return `${abs}nd`;
    case 3:
      return `${abs}rd`;
    default:
      return `${abs}th`;
  }
}

function speakExponent(base: string, expText: string): string {
  const cleaned = expText.trim();
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return `${base} to the ${cleaned}`;
  if (num < 0) {
    return `${base} to the minus ${Math.abs(num)}`;
  }
  return `${base} to the ${toSpokenOrdinal(num)}`;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isSingularQuantity(qtyText: string | undefined): boolean {
  if (!qtyText) return false;
  const trimmed = qtyText.trim();
  if (/\bto\b/i.test(trimmed)) return false;
  const num = Number(trimmed.replace(/,/g, ''));
  return Number.isFinite(num) && Math.abs(num - 1) < 1e-9;
}

function lookupUnit(rawUnit: string): UnitSpec | undefined {
  // Case matters: an uppercase M must never be read as milli.
  if (rawUnit.toLowerCase() === 'miu' && rawUnit !== 'mIU') return undefined;
  return UNIT_SPECS[rawUnit.toLowerCase()];
}

// Words after which "IV", "II", "III", "V", "VI" represent Roman numerals rather than "intravenous"
const ROMAN_NUMERAL_HEAD_NOUN_RE =
  /\b(?:stage|grade|class|type|phase|chapter|section|part|factor|nerve|cn|craniotomy|asa|mallampati|nyha|forrest|rockwood|le\s*fort)\s+$/i;

// Built-in default lexicon (applied in Tier 4 after grammar, book abbreviations & user rules)
const CASE_SENSITIVE_LEXICON: Readonly<Record<string, string>> = {
  PRN: 'as needed',
  prn: 'as needed',
  STAT: 'immediately',
  BID: 'twice daily',
  bid: 'twice daily',
  TID: 'three times daily',
  tid: 'three times daily',
  QID: 'four times daily',
  qid: 'four times daily',
  PO: 'by mouth',
  po: 'by mouth',
  IVP: 'intravenous push',
  IVPB: 'intravenous piggyback',
  IM: 'intramuscular',
  SC: 'subcutaneous',
  SQ: 'subcutaneous',
  SubQ: 'subcutaneous',
  subQ: 'subcutaneous',
  subq: 'subcutaneous',
  SL: 'sublingual',
  IO: 'intraosseous',
  ETT: 'endotracheal tube',
  LMA: 'laryngeal mask airway',
  NPO: 'nothing by mouth',
  ACLS: 'A C L S',
  BLS: 'B L S',
  PALS: 'P A L S',
  RSI: 'rapid sequence intubation',
  SpO2: 'S P O 2',
  SaO2: 'S a O 2',
  EtCO2: 'end-tidal C O 2',
  ETCO2: 'end-tidal C O 2',
  PaO2: 'P a O 2',
  PaCO2: 'P a C O 2',
  FiO2: 'F i O 2',
  HCO3: 'bicarbonate',
  BP: 'blood pressure',
  MAP: 'mean arterial pressure',
  CVP: 'central venous pressure',
  ICP: 'intracranial pressure',
  CPP: 'cerebral perfusion pressure',
  SVR: 'systemic vascular resistance',
  PVR: 'pulmonary vascular resistance',
  ABG: 'arterial blood gas',
  VBG: 'venous blood gas',
  COPD: 'C O P D',
  ARDS: 'A R D S',
  ECG: 'E C G',
  EKG: 'E K G',
  CSF: 'cerebrospinal fluid',
  DVT: 'D V T',
  PE: 'pulmonary embolism',
  MI: 'myocardial infarction',
  STEMI: 'STEMI',
  NSTEMI: 'non-STEMI',
  CAD: 'coronary artery disease',
  CHF: 'heart failure',
  CKD: 'chronic kidney disease',
  AKI: 'acute kidney injury',
  OSA: 'obstructive sleep apnea',
  PONV: 'postoperative nausea and vomiting',
  PACU: 'pack-you',
  ICU: 'I C U',
  OR: 'operating room',
  MH: 'malignant hyperthermia',
  LAST: 'local anesthetic systemic toxicity',
  NSAIDs: 'N-saids',
  NSAID: 'N-said',
  BMI: 'B M I',
  BSA: 'body surface area',
  GFR: 'G F R',
  eGFR: 'estimated G F R',
  CrCl: 'creatinine clearance',
  HbA1c: 'hemoglobin A 1 C',
  HbA1C: 'hemoglobin A 1 C',
  LVEF: 'left ventricular ejection fraction',
  RVOT: 'right ventricular outflow tract',
  LVOT: 'left ventricular outflow tract',
  SVC: 'superior vena cava',
  IVC: 'inferior vena cava',
  LMWH: 'low molecular weight heparin',
  UFH: 'unfractionated heparin',
  D5W: '5 percent dextrose in water',
  INR: 'I N R',
  PTT: 'P T T',
  aPTT: 'a P T T',
  WBC: 'white blood cell count',
  RBC: 'red blood cell count',
  Hgb: 'hemoglobin',
  Hct: 'hematocrit',
  Plt: 'platelets',
  Cr: 'creatinine',
  BUN: 'B U N',
  AST: 'A S T',
  ALT: 'A L T',
  pH: 'p H',
  'Na+': 'sodium',
  'K+': 'potassium',
  'Ca2+': 'calcium',
  'Mg2+': 'magnesium',
  'Cl-': 'chloride',
  qHS: 'every bedtime',
  QHS: 'every bedtime',
  qhs: 'every bedtime',
  qAM: 'every morning',
  QAM: 'every morning',
  qam: 'every morning',
  qPM: 'every evening',
  QPM: 'every evening',
  qpm: 'every evening',
  qOD: 'every other day',
  QOD: 'every other day',
  qod: 'every other day',
};

// Simple device-only consonant-acronym helper for unseen abbreviations (e.g. "SVT" -> "S V T")
const DEVICE_CONSONANT_ACRONYM_RE = /\b[BCDFGHJKLMNPQRSTVWXZ]{2,5}\b/g;

function normalizeClozeForSpeech(text: string, maskCloze: boolean): string {
  if (!text.includes('{{')) return text;
  if (maskCloze) {
    return text.replace(
      /\{\{c\d+::([^:}]+)(?:::([^}]+))?\}\}/gi,
      (_full, _answer, hint) => {
        const cleanedHint = typeof hint === 'string' ? hint.trim() : '';
        return cleanedHint ? `, blank (${cleanedHint}), ` : ', blank, ';
      }
    );
  }
  return text.replace(/\{\{c\d+::([^:}]+)(?:::[^}]+)?\}\}/gi, '$1');
}

interface NormalizedDictionaryEntry {
  pattern: string;
  spoken: string;
  matchCase: boolean;
  wholeWord: boolean;
}

function applyProtectedRules(
  text: string,
  entries: ReadonlyArray<NormalizedDictionaryEntry>,
  tokenPrefix: string
): { text: string; protectedSegments: Array<{ token: string; value: string }> } {
  const protectedSegments: Array<{ token: string; value: string }> = [];
  if (entries.length === 0) {
    return { text, protectedSegments };
  }

  // Sort longest patterns first so multi-word/longer abbreviations win cleanly
  const sorted = [...entries].sort((a, b) => b.pattern.length - a.pattern.length);
  let working = text;

  for (const rule of sorted) {
    if (!rule.pattern || !rule.spoken) continue;
    const escaped = escapeRegExp(rule.pattern);
    const hasWordStart = /^[\p{L}\p{N}_]/u.test(rule.pattern);
    const hasWordEnd = /[\p{L}\p{N}_]$/u.test(rule.pattern);
    const prefix = rule.wholeWord && hasWordStart ? '(?<![\\p{L}\\p{N}_])' : '';
    const suffix = rule.wholeWord && hasWordEnd ? '(?![\\p{L}\\p{N}_])' : '';
    const flags = rule.matchCase ? 'gu' : 'giu';
    let re: RegExp;
    try {
      re = new RegExp(`${prefix}${escaped}${suffix}`, flags);
    } catch {
      continue;
    }
    working = working.replace(re, () => {
      const placeholder = `\uE000${tokenPrefix}_${protectedSegments.length}\uE001`;
      protectedSegments.push({ token: placeholder, value: rule.spoken });
      return placeholder;
    });
  }

  return { text: working, protectedSegments };
}

function toNormalizedCustomEntries(
  rules: ReadonlyArray<CustomPronunciationRule>
): NormalizedDictionaryEntry[] {
  return rules
    .filter((r) => r && r.pattern.trim().length > 0 && r.spoken.trim().length > 0)
    .map((r) => ({
      pattern: r.pattern.trim(),
      spoken: r.spoken.trim(),
      matchCase: r.matchCase,
      wholeWord: r.wholeWord,
    }));
}

function toNormalizedBookEntries(
  abbreviations: ReadonlyArray<BookAbbreviationEntry>
): NormalizedDictionaryEntry[] {
  return abbreviations
    .filter(
      (a) =>
        a &&
        a.enabled !== false &&
        typeof a.abbr === 'string' &&
        a.abbr.trim().length > 0 &&
        typeof a.expansion === 'string' &&
        a.expansion.trim().length > 0
    )
    .map((a) => ({
      pattern: a.abbr.trim(),
      spoken: a.expansion.trim(),
      matchCase: a.matchCase,
      wholeWord: a.wholeWord,
    }));
}

function restoreProtectedSegments(
  text: string,
  protectedSegments: ReadonlyArray<{ token: string; value: string }>
): string {
  if (protectedSegments.length === 0) return text;
  let working = text;
  for (let i = 0; i < protectedSegments.length; i++) {
    const seg = protectedSegments[i];
    working = working.split(seg.token).join(seg.value);
  }
  return working;
}

// Clean Narration clutter patterns (visible on screen, silently skipped when speaking)
const NUMERIC_BRACKET_CITATION_RE = /\[\s*\d+(?:\s*[-–—,]\s*\d+)*\s*\]/g;
const PAREN_AUTHOR_YEAR_CITATION_RE =
  /\([^()]{2,90}?(?:\bet\s+al\.?|[,;\s](?:19|20)\d{2}[a-z]?)(?:\s*;\s*[^()]{2,90}?(?:\bet\s+al\.?|[,;\s](?:19|20)\d{2}[a-z]?))*\)/gi;
const PAREN_CROSS_REFERENCE_RE =
  /\(\s*(?:e\.g\.,?\s*|i\.e\.,?\s*)?(?:see\s+(?:also\s+)?|cf\.?\s+|compare\s+)?(?:Figs?\.?|Figures?|Tables?|Tabs?\.?|Box(?:es)?|Algorithms?|Ch(?:ap(?:ter)?)?\.?|Sect?\.?|pp?\.?)\s*\d[^()]{0,44}\)/gi;
const PAREN_PAGE_ONLY_RE = /\(\s*pp?\.\s*\d+(?:\s*[-–—]\s*\d+)?\s*\)/gi;

function findCleanNarrationRanges(text: string): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  const patterns = [
    NUMERIC_BRACKET_CITATION_RE,
    PAREN_AUTHOR_YEAR_CITATION_RE,
    PAREN_CROSS_REFERENCE_RE,
    PAREN_PAGE_ONLY_RE,
  ];
  for (const baseRe of patterns) {
    const re = new RegExp(baseRe.source, baseRe.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (m[0].length > 0) {
        ranges.push([m.index, m.index + m[0].length]);
      }
    }
  }
  return ranges;
}

/**
 * Joins words broken across lines with trailing hyphens (e.g. "adminis-\ntration" or
 * "adminis- tration" -> "administration") and strips invisible soft hyphens while leaving
 * intentional inline compound words (e.g. "beta-blocker", "5-HT", "pH-dependent") intact.
 */
export function repairLineBrokenHyphenationForSpeech(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(/[\u00AD\u200B\u200C\u200D\uFEFF](?:\r?\n|\s)*/g, '')
    .replace(
      /([A-Za-z\u00DF-\u00FF]*[a-z\u00DF-\u00FF]{2,})[-\u2010\u2011](?:[ \t]*\r?\n[ \t]*|[ \t]+)([a-z\u00DF-\u00FF]+)/g,
      '$1$2'
    );
}

/**
 * Strips inline academic citations (`[14, 15]`, `(Smith et al., 2021)`) and figure/page
 * cross-references (`(see Fig. 6-2)`, `(pp. 120–124)`) for smoother dual-sensory listening.
 */
export function stripCitationClutterForSpeech(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(NUMERIC_BRACKET_CITATION_RE, ' ')
    .replace(PAREN_AUTHOR_YEAR_CITATION_RE, ' ')
    .replace(PAREN_CROSS_REFERENCE_RE, ' ')
    .replace(PAREN_PAGE_ONLY_RE, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Normalizes clinical text into natural spoken prose using Vade's 4-tier
 * deterministic pipeline (user custom rules -> book abbreviations -> structural grammar -> built-in lexicon).
 */
export function normalizeClinicalTextForSpeech(
  rawText: string,
  options: NormalizeSpeechOptions = {}
): string {
  if (!rawText) return '';
  const {
    expandClinicalNotation = true,
    cleanNarration = false,
    customRules = [],
    bookAbbreviations = [],
    maskCloze = false,
  } = options;

  let text = repairLineBrokenHyphenationForSpeech(
    normalizeArabicPresentationForms(
      normalizeClozeForSpeech(rawText, maskCloze).replace(/\u00A0/g, ' ')
    )
  )
    .replace(/\s+/g, ' ')
    .trim();

  if (cleanNarration && text) {
    text = stripCitationClutterForSpeech(text);
  }

  if (!text) return '';

  // Tier 1: Global User Custom Pronunciation Dictionary always runs first
  const customApplied = applyProtectedRules(
    text,
    toNormalizedCustomEntries(customRules),
    'CUSTOM'
  );
  text = customApplied.text;

  // Tier 2: Active Textbook Per-Book Abbreviation Dictionary
  const bookApplied = applyProtectedRules(
    text,
    toNormalizedBookEntries(bookAbbreviations),
    'BOOK'
  );
  text = bookApplied.text;

  if (!expandClinicalNotation) {
    text = restoreProtectedSegments(text, bookApplied.protectedSegments);
    text = restoreProtectedSegments(text, customApplied.protectedSegments);
    return text.replace(/\s+/g, ' ').trim();
  }

  // Tier 3: Structural Clinical Grammar & Templates
  text = text
    .replace(/\b(SpO|SaO|PaO|FiO|PaCO|EtCO|ETCO|CO|O|H)₂/g, (_, gas) => gas + '2')
    .replace(/\bHCO₃⁻?/g, 'bicarbonate')
    .replace(/\b(Na|K)⁺/g, '$1+')
    .replace(/\b(Ca|Mg)²[⁺+]/g, (_, ion) => ion + '2+')
    .replace(/\bCl⁻/g, 'chloride')
    .replace(/\bcm\s*H2O\b/gi, 'cmH2O')
    .replace(ATTACHED_COMPOUND_UNIT, '$1 ')
    .replace(/\bq\s*(\d+)\s*[-–]\s*(\d+)\s*(hrs?|h|mins?)\b/gi,
      (_, a, b, unit) => `every ${a} to ${b} ${/^h/i.test(unit) ? 'hours' : 'minutes'}`)
    .replace(/(?<=\d)\s*÷\s*(?=\d)/g, ' divided by ')
    .replace(/(?<=\d)\s*−\s*(?=\d)/g, ' minus ')
    .replace(/(^|[\s(=:])−(?=\d)/g, '$1minus ')
    .replace(/(?<=[A-Za-z0-9)])(?=[<>≥≤≠=])/g, ' ');
  // 3a. Blood gas / ratio / common clinical slash pairs (handle before unit chains & BP slash)
  text = text
    .replace(/\bPaO2\s*\/\s*FiO2\b/gi, 'P a O 2 to F i O 2 ratio')
    .replace(/\bV\s*\/\s*Q\b/g, 'ventilation-perfusion')
    .replace(/\band\/or\b/gi, 'and or');

  // 3b. Electrolyte ion labels with sign suffixes before numeric range/symbol rules touch +/-
  text = text
    .replace(/\bNa\+(?=\s|$|[,.;:)/\]])/g, 'sodium')
    .replace(/\bK\+(?=\s|$|[,.;:)/\]])/g, 'potassium')
    .replace(/\bCa2\+(?=\s|$|[,.;:)/\]])/g, 'calcium')
    .replace(/\bMg2\+(?=\s|$|[,.;:)/\]])/g, 'magnesium')
    .replace(/\bCl-(?=\s|$|[,.;:)/\]])/g, 'chloride')
    .replace(/\bHCO3-?(?=\s|$|[,.;:)/\]])/gi, 'bicarbonate');

  // 3c. Blood pressure & dual-value slash readings (e.g. "120/80 mmHg", "BP 140/90")
  text = text.replace(
    /(?<![/\d])(\d{2,3})\s*\/\s*(\d{2,3})\s*(?:mm\s*hg)\b/gi,
    '$1 over $2 millimeters of mercury'
  );
  text = text.replace(
    /(?<![/\d.])(\d{2,3})\/(\d{2,3})(?![/\d.])/g,
    (match, sStr, dStr, offset: number, full: string) => {
      const sys = Number(sStr);
      const dia = Number(dStr);
      const before = full.slice(Math.max(0, offset - 32), offset);
      const hasBpContext =
        /\b(?:bp|blood\s+pressure|sbp\/dbp|arterial\s+pressure|cuff|target|reading|\uE000(?:CUSTOM|BOOK)_\d+\uE001)\s*(?:of|is|was|:|=|<|>|<=|>=)?\s*$/i.test(
          before
        );
      if (hasBpContext || (sys >= 60 && sys <= 280 && dia >= 25 && dia <= 180 && sys > dia)) {
        return `${sStr} over ${dStr}`;
      }
      return match;
    }
  );

  // 3d. Temperatures, arrows, comparisons & unicode symbols
  text = text
    .replace(/(\d+(?:\.\d+)?)\s*°\s*C\b/gi, '$1 degrees Celsius')
    .replace(/(\d+(?:\.\d+)?)\s*°\s*F\b/gi, '$1 degrees Fahrenheit')
    .replace(/(>=|≥)\s*/g, 'greater than or equal to ')
    .replace(/(<=|≤)\s*/g, 'less than or equal to ')
    .replace(/(?:!=|≠)\s*/g, 'not equal to ')
    .replace(/\s*(?:→|->)\s*/g, ' to ')
    .replace(/>\s*(?=[-\d.]|[A-Za-z\uE000])/g, 'greater than ')
    .replace(/<\s*(?=[-\d.]|[A-Za-z\uE000])/g, 'less than ')
    .replace(/(?<=\s|\w|\uE001)=(?=\s|[-\d.A-Za-z(])/g, ' equals ')
    .replace(/±/g, ' plus or minus ')
    .replace(/[≈~](?=\s*\d)/g, 'approximately ')
    .replace(/↑\s*/g, 'increased ')
    .replace(/↓\s*/g, 'decreased ');

  // 3e. Scientific multiplication & exponents (e.g., "4.5 × 10^9/L", "10⁹/L", "10^-3")
  text = text
    .replace(
      /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:×|\*|[xX](?=\s+10(?:\^|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻])))\s*/g,
      '$1 times '
    )
    .replace(
      /\b(10)\s*(?:\^\s*\(?(-?\d+)\)?|([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+))\s*\/\s*(mm3|mm³|cm3|cm³|uL|μL|µL|mL|dL|L)\b/gi,
      (_m, base, caretExp, supExp, unitStr) => {
        const expVal = caretExp ? String(caretExp) : decodeSuperscriptDigits(String(supExp));
        const numExp = Number(expVal);
        const spokenExp =
          Number.isFinite(numExp) && numExp < 0
            ? `${base} to the minus ${Math.abs(numExp)}`
            : `${base} to the ${expVal}`;
        const unitSpec = lookupUnit(unitStr);
        return unitSpec ? `${spokenExp} per ${unitSpec.singular}` : `${spokenExp} per ${unitStr}`;
      }
    )
    .replace(/(\d+(?:\.\d+)?)\s*\^\s*\(?(-?\d+)\)?/g, (_m, base, exp) => speakExponent(base, exp))
    .replace(
      /(\b10)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g,
      (_m, base, sup) => speakExponent(base, decodeSuperscriptDigits(sup))
    )
    .replace(/×/g, ' times ');

  // 3f. Percent ranges & percentage numbers (handle "10%–20%" cleanly before general ranges)
  text = text
    .replace(
      /(\d+(?:,\d{3})*(?:\.\d+)?)\s*%\s*[–—-]\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*%/g,
      '$1 percent to $2 percent'
    )
    .replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*%/g, '$1 percent');

  // 3g. Hyphenated numeric-unit modifiers (e.g. "500-mg tablet", "24-h urine")
  text = text.replace(HYPHENATED_UNIT_MODIFIER_RE, (match, qty: string) => {
    const unitMatch = match.slice(qty.length + 1);
    const spec = lookupUnit(unitMatch);
    if (!spec) return match;
    return `${qty} ${spec.singular}`;
  });

  // 3h. Numeric ranges (e.g. "0.5–1.5", "10-20") -> "0.5 to 1.5"
  text = text.replace(
    /(\d+(?:,\d{3})*(?:\.\d+)?)\s*[–—-]\s*(\d+(?:,\d{3})*(?:\.\d+)?)/g,
    '$1 to $2'
  );

  // 3i. Clinical dilutions & multi-part ratios (e.g. "1:10,000", "1:1:1")
  text = text.replace(/\b(\d+(?:,\d{3})*):(\d+(?:,\d{3})*):(\d+(?:,\d{3})*)\b/g, '$1 to $2 to $3');
  text = text.replace(
    /\b1:(\d{1,3}(?:,\d{3})+|\d{3,}|100)\b/g,
    (_m, denom) => `1 in ${denom}`
  );

  // 3j. Parametric schedules q<N>h / q<N>min / q<N>d / q<N>wks (arbitrary numbers)
  text = text.replace(/\bq\s*(\d+)\s*(h|hr|hrs|min|mins|d|wk|wks)\b/gi, (_m, numStr, unitStr) => {
    const num = Number(numStr);
    const u = unitStr.toLowerCase();
    const plural = num !== 1;
    if (u.startsWith('h')) return `every ${num} ${plural ? 'hours' : 'hour'}`;
    if (u.startsWith('m')) return `every ${num} ${plural ? 'minutes' : 'minute'}`;
    if (u.startsWith('d')) return `every ${num} ${plural ? 'days' : 'day'}`;
    return `every ${num} ${plural ? 'weeks' : 'week'}`;
  });

  // 3k. Compositional compound units with slashes (e.g. "0.5 to 1.5 mcg/kg/min", "mL/min/1.73m²", "g/dL")
  text = text.replace(UNIT_CHAIN_RE, (_m, qty: string | undefined, head: string, tail: string) => {
    const headSpec = lookupUnit(head);
    if (!headSpec) return _m;
    const singularHead = isSingularQuantity(qty);
    const headWord = singularHead ? headSpec.singular : headSpec.plural;
    const denomParts = tail
      .slice(1)
      .split('/')
      .map((part) => {
        const numPrefixMatch = part.match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
        if (numPrefixMatch) {
          const factor = numPrefixMatch[1];
          const unitSpec = lookupUnit(numPrefixMatch[2]);
          if (unitSpec) {
            const unitWord = isSingularQuantity(factor) ? unitSpec.singular : unitSpec.plural;
            return `${factor} ${unitWord}`;
          }
          return part;
        }
        return lookupUnit(part)?.singular ?? part;
      });
    const spokenChain = `${headWord} per ${denomParts.join(' per ')}`;
    return qty ? `${qty.trim()} ${spokenChain}` : spokenChain;
  });

  // 3l. Single numeric + unit (handles both "2.5 mg" and strict-context "5 g", "2 L", "10 U", "5 mm")
  text = text.replace(
    NUMERIC_SINGLE_UNIT_RE,
    (_m, qty: string, unit: string) => {
      const spec = lookupUnit(unit);
      if (!spec) return _m;
      const word = isSingularQuantity(qty) ? spec.singular : spec.plural;
      return `${qty.trim()} ${word}`;
    }
  );

  // 3m. Standalone unambiguous units without explicit preceding number (e.g. "dosed in mcg")
  text = text.replace(STANDALONE_EXPLICIT_UNIT_RE, (m) => {
    const spec = lookupUnit(m);
    return spec ? spec.plural : m;
  });

  // 3n. "cm H2O" with space
  text = text.replace(
    /(\d+(?:\.\d+)?(?:\s+to\s+\d+(?:\.\d+)?)?)\s*cm\s+H2O\b/gi,
    '$1 centimeters of water'
  );

  // 3o. Greek letters (after μg/μmol/μL/μm unit rules have already expanded micro-units)
  text = text
    .replace(/α(?=-)/g, 'alpha')
    .replace(/α(?=\d|\s|$|[,.;:)/\]])/g, 'alpha ')
    .replace(/β(?=-)/g, 'beta')
    .replace(/β(?=\d|\s|$|[,.;:)/\]])/g, 'beta ')
    .replace(/γ(?=-)/g, 'gamma')
    .replace(/γ(?=\d|\s|$|[,.;:)/\]])/g, 'gamma ')
    .replace(/[δΔ](?=-)/g, 'delta')
    .replace(/[δΔ](?=\d|\s|[A-Za-z]|$|[,.;:)/\]])/g, 'delta ')
    .replace(/ε(?=-)/g, 'epsilon')
    .replace(/ε(?=\d|\s|$|[,.;:)/\]])/g, 'epsilon ')
    .replace(/κ(?=-)/g, 'kappa')
    .replace(/κ(?=\d|\s|$|[,.;:)/\]])/g, 'kappa ')
    .replace(/λ(?=-)/g, 'lambda')
    .replace(/λ(?=\d|\s|$|[,.;:)/\]])/g, 'lambda ')
    .replace(/σ(?=-)/g, 'sigma')
    .replace(/σ(?=\d|\s|$|[,.;:)/\]])/g, 'sigma ')
    .replace(/ω(?=-)/g, 'omega')
    .replace(/ω(?=\d|\s|$|[,.;:)/\]])/g, 'omega ')
    .replace(/[μµ](?=-)/g, 'mu')
    .replace(/[μµ](?=\d|\s|$|[,.;:)/\]])/g, 'mu ');

  // Tier 4: Built-in Clinical Lexicon + Context Guards
  // Dotted reference, dosing, and Latin abbreviations
  text = text
    .replace(/\bFigs?\.\s*(?=\d)/gi, (m) => (/^figs/i.test(m) ? 'Figures ' : 'Figure '))
    .replace(/\be\.g\.(?=\s|$|[,;])/gi, 'for example')
    .replace(/\bi\.e\.(?=\s|$|[,;])/gi, 'that is')
    .replace(/\bb\.i\.d\.(?=\s|$|[,.;:)/\]])/gi, 'twice daily')
    .replace(/\bt\.i\.d\.(?=\s|$|[,.;:)/\]])/gi, 'three times daily')
    .replace(/\bq\.i\.d\.(?=\s|$|[,.;:)/\]])/gi, 'four times daily')
    .replace(/\bq\.d\.(?=\s|$|[,.;:)/\]])/gi, 'once daily')
    .replace(/\bp\.r\.n\.(?=\s|$|[,.;:)/\]])/gi, 'as needed')
    .replace(/\bDr\.\s+(?=[A-Z])/g, 'Doctor ')
    .replace(/\bvs\.(?=\s|$)/gi, 'versus');

  // Guarded "IV" (intravenous unless preceded by Roman-numeral noun like Stage IV / Factor IV)
  text = text.replace(/\bIV\b/g, (match, offset: number, full: string) => {
    const before = full.slice(Math.max(0, offset - 28), offset);
    if (ROMAN_NUMERAL_HEAD_NOUN_RE.test(before)) {
      return 'four';
    }
    return 'intravenous';
  });

  // Guarded "po" only when following a dose/number/frequency (e.g. "500 milligrams po")
  text = text.replace(
    /\b(milligram|milligrams|microgram|micrograms|gram|grams|tablet|tablets|unit|units|\d+)\s+po\b/g,
    '$1 by mouth'
  );

  // Exact clinical acronyms & routes
  text = text
    .replace(/\bPE(?=\s*:\s*(?:[Gg]eneral|[Ee]xam|[Aa]lert|[Vv]itals?|[Hh]eart|[Ll]ungs?|[Aa]bdomen)\b)/g, 'physical examination')
    .replace(/\bOR(?=\s*(?:=|of\s+\d|\d+(?:\.\d+)?\s*[,;(]|equals\s+\d))/g, 'odds ratio')
    .replace(/\b([A-Z]{2,}) OR (?=[A-Z]{2,}\b)/g, '$1 or ');
  text = text.replace(/\b[A-Za-z0-9+]+\b/g, (tok) => {
    const replacement = CASE_SENSITIVE_LEXICON[tok];
    if (replacement) return replacement;
    return tok;
  });

  // Unseen consonant-only uppercase hospital acronyms (e.g. "SVT" -> "S V T")
  text = text.replace(DEVICE_CONSONANT_ACRONYM_RE, (abbr) => {
    return abbr.split('').join(' ');
  });

  // Restore Tier-2 book abbreviations and Tier-1 user overrides cleanly
  text = restoreProtectedSegments(text, bookApplied.protectedSegments);
  text = restoreProtectedSegments(text, customApplied.protectedSegments);

  return text
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

const SENTENCE_TERMINATOR_RE = /[.!?؟]["')\]]*$/;
const MAX_WORDS_PER_TTS_CHUNK = 28;
const MAX_CHARS_PER_TTS_CHUNK = 240;

const NON_TERMINAL_DOT_ABBR_SET = new Set([
  'fig',
  'figs',
  'tab',
  'table',
  'eq',
  'eqs',
  'ref',
  'refs',
  'dr',
  'mr',
  'mrs',
  'ms',
  'prof',
  'st',
  'vs',
  'approx',
  'ca',
  'est',
  'no',
  'nos',
  'vol',
  'ch',
  'chap',
  'sec',
  'sect',
  'p',
  'pp',
  'inc',
  'ltd',
  'co',
  'e.g',
  'i.e',
  'q.d',
  'b.i.d',
  't.i.d',
  'q.i.d',
  'q.h.s',
  'q.a.m',
  'q.p.m',
  'q.o.d',
  'p.r.n',
  'p.o',
  'i.v',
  'i.m',
  's.c',
  'u.s',
  'u.k',
]);

/**
 * Determines whether a token ending in `.`, `!`, or `?` genuinely ends a sentence
 * (ignoring clinical/editorial dotted abbreviations like `Fig. 3.2`, `b.i.d.`, `e.g.`, `Dr.`, `et al.`).
 */
export function isSentenceTerminalToken(
  tokenText: string,
  prevTokenText?: string,
  nextTokenText?: string
): boolean {
  const trimmed = tokenText.trim();
  if (!SENTENCE_TERMINATOR_RE.test(trimmed)) return false;

  // Strip trailing closing quotes/brackets
  const withoutClose = trimmed.replace(/["')\]]+$/, '');
  if (/[!?؟]$/.test(withoutClose)) return true;
  if (!withoutClose.endsWith('.')) return false;

  const withoutDot = withoutClose.slice(0, -1).replace(/^["'(\[]+/, '');
  if (!withoutDot) return false;

  const lowerCore = withoutDot.toLowerCase();
  if (NON_TERMINAL_DOT_ABBR_SET.has(lowerCore)) {
    return false;
  }

  // "et al." should only keep going when followed by lowercase/digit/punctuation/parenthesis
  if (lowerCore === 'al' && prevTokenText && /^et$/i.test(prevTokenText.trim())) {
    if (nextTokenText && /^[a-z0-9(\[]/.test(nextTokenText.trim())) {
      return false;
    }
    return true;
  }

  // Dotted multi-letter abbreviations like "q.4.h." or "N.P.O."
  if (/^(?:[a-z]\.){1,}[a-z]$/i.test(withoutDot)) {
    return false;
  }

  // Single uppercase initial (e.g. "R. D. Miller") when followed by another capitalized name/initial
  if (/^[A-Z]$/.test(withoutDot) && nextTokenText && /^[A-Z]/.test(nextTokenText.trim())) {
    return false;
  }

  return true;
}

function estimateNumberSpokenChars(numStr: string): number {
  const hasDecimal = numStr.includes('.');
  const cleanDigits = numStr.replace(/[.,]/g, '');
  if (hasDecimal) {
    return Math.max(12, 7 + cleanDigits.length * 4);
  }
  const len = cleanDigits.length;
  if (len <= 1) return 4;
  if (len === 2) return 10;
  if (len === 3) return 14;
  return Math.min(26, 8 + len * 4);
}

function normalizeTokenWithContext(
  tokenText: string,
  prevTokenText: string,
  options: NormalizeSpeechOptions
): string {
  if (options.expandClinicalNotation !== false && prevTokenText) {
    const trimmedPrev = prevTokenText.replace(/[,;:()[\]]+$/g, '');
    if (ROMAN_NUMERAL_HEAD_NOUN_RE.test(`${trimmedPrev} `)) {
      const romanMatch = tokenText.match(/^IV([.,;:!?)'"\]]*)$/i);
      if (romanMatch && tokenText.slice(0, 2) === 'IV') {
        return `four${romanMatch[1] ?? ''}`;
      }
    }
    if (
      /^po([.,;:!?)'"\]]*)$/i.test(tokenText) &&
      tokenText.slice(0, 2) === 'po' &&
      /\b(?:mg|mcg|g|gm|gms|ml|l|u|iu|tablet|tablets|dose|daily|qd|bid|tid|qid|\d+)\b/i.test(
        trimmedPrev
      )
    ) {
      const m = tokenText.match(/^po([.,;:!?)'"\]]*)$/);
      return `by mouth${m?.[1] ?? ''}`;
    }
  }
  return normalizeClinicalTextForSpeech(tokenText, options);
}

function isHyphenatedLineWrapPair(
  leftText: string,
  rightText: string | undefined
): boolean {
  if (!leftText || !rightText) return false;
  return (
    /[A-Za-z\u00DF-\u00FF]*[a-z\u00DF-\u00FF]{2,}[-\u00AD\u2010\u2011]$/.test(leftText) &&
    /^[a-z\u00DF-\u00FF]/.test(rightText)
  );
}

function joinSpeechWordTokens(
  entries: ReadonlyArray<{ text: string; joinedWithNext?: boolean }>
): {
  joined: string;
  ranges: Array<[number, number]>;
  mergedGroupIds: number[];
  mergedGroupTexts: string[];
} {
  let out = '';
  const ranges: Array<[number, number]> = [];
  const mergedGroupIds: number[] = [];
  const mergedGroupTexts: string[] = [];

  for (let i = 0; i < entries.length; i++) {
    const clean = entries[i].text.replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, '');
    if (i === 0) {
      const start = 0;
      out = clean;
      ranges.push([start, out.length]);
      mergedGroupIds.push(0);
      mergedGroupTexts.push(clean);
      continue;
    }

    const prevEntry = entries[i - 1];
    const prevClean = prevEntry.text.replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, '');
    const attachDirect = Boolean(prevEntry.joinedWithNext);
    const attachDehyphenated = !attachDirect && isHyphenatedLineWrapPair(prevClean, clean);

    if (attachDirect) {
      const start = out.length;
      out += clean;
      ranges.push([start, out.length]);
      const grpId = mergedGroupIds[i - 1];
      mergedGroupIds.push(grpId);
      mergedGroupTexts[grpId] += clean;
    } else if (attachDehyphenated) {
      out = out.replace(/[-\u00AD\u2010\u2011]$/, '');
      if (ranges[i - 1] && ranges[i - 1][1] > ranges[i - 1][0]) {
        ranges[i - 1][1] = out.length;
      }
      const start = out.length;
      out += clean;
      ranges.push([start, out.length]);
      const grpId = mergedGroupIds[i - 1];
      mergedGroupIds.push(grpId);
      mergedGroupTexts[grpId] = `${mergedGroupTexts[grpId].replace(/[-\u00AD\u2010\u2011]$/, '')}${clean}`;
    } else {
      out += ' ';
      const start = out.length;
      out += clean;
      ranges.push([start, out.length]);
      const grpId = mergedGroupTexts.length;
      mergedGroupIds.push(grpId);
      mergedGroupTexts.push(clean);
    }
  }

  return { joined: out, ranges, mergedGroupIds, mergedGroupTexts };
}

function computeChunkWordWeights(
  bucket: ReadonlyArray<{ wordIndex: number; text: string; joinedWithNext?: boolean }>,
  options: NormalizeSpeechOptions
): SpeechWordWeight[] {
  const { joined, ranges, mergedGroupIds, mergedGroupTexts } = joinSpeechWordTokens(bucket);
  const strippedRanges =
    options.cleanNarration === true ? findCleanNarrationRanges(joined) : [];

  // Precompute normalized spoken weights for each merged word group so split halves
  // ("adminis-" + "tration" or <b>adminis</b>tration) get coherent proportional weights.
  const groupNormalizedMetrics = new Map<
    number,
    { durationLen: number; charLen: number; punctBonus: number; rawTotalLen: number }
  >();

  return bucket.map((b, idx) => {
    const [tokenStart, tokenEnd] = ranges[idx];
    const inStrippedCitation =
      strippedRanges.length > 0 &&
      strippedRanges.some(([rs, re]) => tokenEnd > rs && tokenStart < re);
    if (inStrippedCitation) {
      return {
        wordIndex: b.wordIndex,
        weight: 0.15,
        charWeight: 0.15,
      };
    }

    const grpId = mergedGroupIds[idx];
    const fullGroupText = mergedGroupTexts[grpId] ?? b.text;
    const isMergedGroup =
      (idx > 0 && mergedGroupIds[idx - 1] === grpId) ||
      (idx + 1 < bucket.length && mergedGroupIds[idx + 1] === grpId);

    if (isMergedGroup) {
      let metric = groupNormalizedMetrics.get(grpId);
      if (!metric) {
        const prevText = idx > 0 ? bucket[idx - 1].text : '';
        const nextText = idx + 1 < bucket.length ? bucket[idx + 1].text : undefined;
        const normalizedGroup = normalizeTokenWithContext(fullGroupText, prevText, options);
        const durationGroup = normalizedGroup.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (numStr) =>
          'x'.repeat(estimateNumberSpokenChars(numStr))
        );
        const punctBonus = isSentenceTerminalToken(fullGroupText, prevText, nextText)
          ? 5
          : /[,;:،؛—–]$/.test(fullGroupText)
          ? 2.5
          : 0;
        metric = {
          durationLen: Math.max(1, durationGroup.length),
          charLen: Math.max(1, normalizedGroup.length + 1),
          punctBonus,
          rawTotalLen: Math.max(1, fullGroupText.length),
        };
        groupNormalizedMetrics.set(grpId, metric);
      }
      const partCleanLen = Math.max(
        1,
        b.text.replace(/[-\u00AD\u2010\u2011]$/, '').length
      );
      const frac = Math.min(1, partCleanLen / metric.rawTotalLen);
      const isLastInGroup =
        idx + 1 >= bucket.length || mergedGroupIds[idx + 1] !== grpId;
      return {
        wordIndex: b.wordIndex,
        weight: Math.max(0.8, metric.durationLen * frac + (isLastInGroup ? metric.punctBonus : 0)),
        charWeight: Math.max(0.8, metric.charLen * frac),
      };
    }

    const prevText = idx > 0 ? bucket[idx - 1].text : '';
    const nextText = idx + 1 < bucket.length ? bucket[idx + 1].text : undefined;
    const normalizedWord = normalizeTokenWithContext(b.text, prevText, options);
    const durationText = normalizedWord.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (numStr) =>
      'x'.repeat(estimateNumberSpokenChars(numStr))
    );
    const punctBonus = isSentenceTerminalToken(b.text, prevText, nextText)
      ? 5
      : /[,;:،؛—–]$/.test(b.text)
      ? 2.5
      : 0;
    return {
      wordIndex: b.wordIndex,
      weight: Math.max(1, durationText.length + punctBonus),
      charWeight: Math.max(1, normalizedWord.length + 1),
    };
  });
}

interface BodyTokenEntry {
  sectionNumber?: boolean;
  tableCell?: PacerWordTokenLike['tableCell'];
  wordIndex: number;
  text: string;
  blockId?: string;
  blockKind?: SpeechWordBlockKind;
  calloutGroupId?: string;
  visualLabel?: string;
  joinedWithNext?: boolean;
}

function formatTableSummarySpokenText(
  caption: string | undefined,
  headerWords: ReadonlyArray<string>,
  options: NormalizeSpeechOptions,
  blockKind: SpeechWordBlockKind = 'table'
): string {
  const isFigure = blockKind === 'figure';
  const rawLabel = (caption ?? '').trim().replace(/[.:]+$/, '');
  let spokenTitle = '';
  if (rawLabel) {
    spokenTitle = normalizeClinicalTextForSpeech(rawLabel, {
      ...options,
      cleanNarration: false,
    });
  } else if (headerWords.length > 0) {
    const preview = headerWords.slice(0, 6).join(' ');
    const normalizedPreview = normalizeClinicalTextForSpeech(preview, options);
    spokenTitle = normalizedPreview
      ? isFigure
        ? normalizedPreview
        : `Table comparing ${normalizedPreview}`
      : isFigure
      ? 'Figure'
      : 'Table';
  } else {
    spokenTitle = isFigure ? 'Clinical figure' : 'Clinical comparison table';
  }
  if (isFigure) {
    if (/^(?:figure|fig\.?|equation|diagram)\b/i.test(spokenTitle)) {
      return `${spokenTitle}. Continuing below.`;
    }
    return `Figure: ${spokenTitle}. Continuing below.`;
  }
  if (/^table\b/i.test(spokenTitle)) {
    return `${spokenTitle}. Continuing below.`;
  }
  return `Table: ${spokenTitle}. Continuing below.`;
}

function computePauseAfterChunkMs(
  current: SpeechSentenceChunk,
  next: SpeechSentenceChunk | undefined,
  naturalPauses: boolean
): number {
  if (!naturalPauses) return 0;
  if (next && current.endsListItem) return 480;
  if (next?.blockKind === 'list-item' && current.blockKind !== 'list-item') return 360;
  if (current.blockKind === 'heading') return 420;
  if (current.blockKind === 'table') return 360;
  if (!next) {
    if (current.blockKind === 'callout') return 320;
    return 0;
  }
  const changedCallout =
    Boolean(current.calloutGroupId || next.calloutGroupId) &&
    current.calloutGroupId !== next.calloutGroupId;
  if (changedCallout || current.blockKind === 'callout' || next.blockKind === 'callout') {
    return 320;
  }
  if (current.blockId && next.blockId && current.blockId !== next.blockId) {
    return 290;
  }
  return 0;
}

/**
 * Groups page body word tokens into natural sentence-bounded chunks and computes
 * each original token's relative spoken character weight for Word Glow alignment.
 */
export function buildPageSpeechChunks(
  pageNumber: number,
  tokens: ReadonlyArray<PacerWordTokenLike>,
  options: NormalizeSpeechOptions = {},
  startFromWordIndex = 0
): SpeechSentenceChunk[] {
  if (!tokens || tokens.length === 0) return [];

  const bodyEntries: BodyTokenEntry[] = [];
  const safeStart = Math.max(0, startFromWordIndex);
  let list: { id: string; left?: number } | undefined;
  for (let i = safeStart; i < tokens.length; i++) {
    const tok = tokens[i];
    let text = tok.text.trim();
    // Original PDF words have geometry but no semantic blocks. Inspect bullet
    // glyphs before the body-word filter discards standalone punctuation.
    const lineStart = tok.lineIndex !== undefined && tok.lineIndex !== tokens[i - 1]?.lineIndex;
    const plain = !tok.blockKind || tok.blockKind === 'paragraph';
    const bullet = tok.isBodyContent !== false &&
      /^[•●▪▸◦❖■◆‣\uF0B7\uF0A7\uF0D8]/.test(text);
    const marker = plain && tok.isBodyContent !== false &&
      ((lineStart && /^(?:[-–—*]|\(\d{1,3}\)|\d{1,3}[.)]|\([a-zA-Z]\)|[a-zA-Z][.)])$/.test(text) &&
        tokens[i + 1]?.lineIndex === tok.lineIndex) ||
       (/^\d{1,2}\)$/.test(text) && (i === 0 || list || /[:;]$/.test(tokens[i - 1].text))));
    if ((bullet && plain) || marker) {
      list = { id: `pdf-list-${pageNumber}-${i}`, left: tok.x1 };
    } else if (!plain || (lineStart && list?.left !== undefined && tok.x1 !== undefined &&
        tok.x1 <= list.left + 1)) {
      list = undefined;
    }
    if (bullet && (plain || tok.blockKind === 'list-item')) text = text.slice(1).trim();
    if (text && isPacerBodyWord(tok)) {
      bodyEntries.push({
        wordIndex: i,
        text,
        blockId: list?.id ?? tok.blockId,
        blockKind: list ? 'list-item' : tok.blockKind,
        calloutGroupId: tok.calloutGroupId,
        visualLabel: tok.visualLabel,
        tableCell: tok.tableCell,
        joinedWithNext: tok.joinedWithNext,
      });
    }
  }
  if (bodyEntries.length === 0) return [];

  const tableFigureMode: SpeechTableFigureMode = options.tableFigureMode ?? 'read';
  const naturalPauses = options.naturalPauses === true;
  // Some PDFs place the section number in its own heading run. Attach it
  // before sentence detection, keeping both source indices for seeking.
  for (let i = 0; i + 1 < bodyEntries.length; i++) {
    const number = bodyEntries[i];
    const title = bodyEntries[i + 1];
    if (number.blockKind !== 'heading' || !number.blockId ||
        bodyEntries[i - 1]?.blockId === number.blockId || number.blockId === title.blockId ||
        number.calloutGroupId !== title.calloutGroupId || !/^\d{1,3}[.)]?$/.test(number.text) ||
        !/^\p{L}/u.test(title.text)) continue;
    if (title.blockKind !== 'heading' &&
        !(title.blockKind === 'paragraph' && /[.)]$/.test(number.text))) continue;
    number.blockId = title.blockId;
    number.blockKind = title.blockKind;
    number.joinedWithNext = false;
    number.sectionNumber = true;
  }
  const chunks: SpeechSentenceChunk[] = [];
  let bucket: BodyTokenEntry[] = [];
  let bucketChars = 0;

  const flushBucket = () => {
    if (bucket.length === 0) return;
    const head = bucket[0];
    const wordTexts = bucket.map((b) => b.text);
    const wordJoinFlags = bucket.map((b) => Boolean(b.joinedWithNext));
    const hasJoinFlags = wordJoinFlags.some(Boolean);
    const rawJoined = joinSpeechWordTokens(bucket).joined;
    let spokenText = normalizeClinicalTextForSpeech(rawJoined, options);
    // Abbreviation expansion can push a short source passage beyond the
    // MultiTTS retry limit. Only split when the spoken content is identical.
    if (spokenText.length > 280 && head.blockKind !== 'table' && head.blockKind !== 'figure') {
      const cuts = bucket.flatMap((word, i) => {
        if (!i || i === bucket.length - 1 || word.joinedWithNext ||
            isHyphenatedLineWrapPair(word.text, bucket[i + 1].text) ||
            !/[\p{L},;:،؛]$/u.test(word.text)) return [];
        const distance = Math.abs((i + 1) / bucket.length - 0.5);
        if (distance > 0.32) return [];
        return [{ at: i + 1, score: distance - (/[,;:،؛]$/.test(word.text) ? 0.35 : 0) }];
      }).sort((a, b) => a.score - b.score);
      for (const { at } of cuts.slice(0, 4)) {
        const left = bucket.slice(0, at);
        const right = bucket.slice(at);
        const normalize = (part: BodyTokenEntry[]) =>
          normalizeClinicalTextForSpeech(joinSpeechWordTokens(part).joined, options);
        if (`${normalize(left)} ${normalize(right)}` !== spokenText) continue;
        bucket = left;
        flushBucket();
        bucket = right;
        flushBucket();
        return;
      }
    }
    const wordWeights = computeChunkWordWeights(bucket, options);
    if (head.blockKind === 'table' && bucket.some(t => t.tableCell)) {
      const cells: string[] = [];
      for (let start = 0; start < bucket.length;) {
        let end = start + 1;
        while (end < bucket.length && !bucket[end].tableCell) end++;
        const value = normalizeClinicalTextForSpeech(joinSpeechWordTokens(bucket.slice(start, end)).joined, options);
        const label = normalizeClinicalTextForSpeech(bucket[start].tableCell?.label ?? '', options);
        if (value) {
          const prefix = label && label.length <= 60 && label !== value ? `${label}: ` : '';
          cells.push(prefix + value);
          wordWeights[start].weight += prefix.length;
          wordWeights[start].charWeight = (wordWeights[start].charWeight ?? 0) + prefix.length;
        }
        start = end;
      }
      spokenText = cells.join('; ');
    }
    if (head.blockKind === 'figure' && spokenText && !/^(?:fig(?:ure)?s?\.?|illustration)\b/i.test(spokenText) &&
        (!chunks.length || chunks[chunks.length - 1].blockId !== head.blockId ||
          chunks[chunks.length - 1].blockKind !== 'figure')) {
      spokenText = `Figure: ${spokenText}`;
      wordWeights[0].weight += 8;
    }
    if (!spokenText) {
      bucket = [];
      bucketChars = 0;
      return;
    }

    chunks.push({
      chunkIndex: chunks.length,
      pageNumber,
      displayText: rawJoined,
      spokenText,
      startWordIndex: head.wordIndex,
      endWordIndex: bucket[bucket.length - 1].wordIndex,
      wordWeights,
      wordTexts,
      ...(hasJoinFlags ? { wordJoinFlags } : undefined),
      ...(head.blockId ? { blockId: head.blockId } : undefined),
      ...(head.blockKind ? { blockKind: head.blockKind } : undefined),
      ...(head.calloutGroupId ? { calloutGroupId: head.calloutGroupId } : undefined),
      ...(head.blockKind === 'heading' ? { isHeading: true } : undefined),
      ...(head.sectionNumber ? { sectionNumber: true } : undefined),
    });

    bucket = [];
    bucketChars = 0;
  };

  let idx = 0;
  while (idx < bodyEntries.length) {
    const entry = bodyEntries[idx];

    // Smart Table & Figure handling when tokens carry table/figure block metadata
    if (
      (entry.blockKind === 'table' || entry.blockKind === 'figure') &&
      tableFigureMode !== 'read'
    ) {
      flushBucket();
      const groupBlockId = entry.blockId;
      const groupTokens: BodyTokenEntry[] = [entry];
      let j = idx + 1;
      while (
        j < bodyEntries.length &&
        bodyEntries[j].blockKind === entry.blockKind &&
        ((groupBlockId && bodyEntries[j].blockId === groupBlockId) ||
          (!groupBlockId && bodyEntries[j].visualLabel === entry.visualLabel))
      ) {
        groupTokens.push(bodyEntries[j]);
        j++;
      }

      if (tableFigureMode === 'summary') {
        const summaryText = formatTableSummarySpokenText(
          entry.visualLabel,
          groupTokens.map((t) => t.text),
          options,
          entry.blockKind
        );
        const wordTexts = groupTokens.map((t) => t.text);
        const wordWeights: SpeechWordWeight[] = groupTokens.map((t, tIdx) => ({
          wordIndex: t.wordIndex,
          weight: tIdx === 0 ? Math.max(8, summaryText.length * 0.45) : 0.4,
          charWeight: tIdx === 0 ? Math.max(8, summaryText.length * 0.45) : 0.4,
        }));
        chunks.push({
          chunkIndex: chunks.length,
          pageNumber,
          displayText: wordTexts.join(' '),
          spokenText: summaryText,
          isVisualSummary: true,
          startWordIndex: groupTokens[0].wordIndex,
          endWordIndex: groupTokens[groupTokens.length - 1].wordIndex,
          wordWeights,
          wordTexts,
          ...(groupBlockId ? { blockId: groupBlockId } : undefined),
          blockKind: entry.blockKind,
        });
      }

      idx = j;
      continue;
    }

    const prevEntry = idx > 0 ? bodyEntries[idx - 1] : undefined;
    const nextEntry = idx + 1 < bodyEntries.length ? bodyEntries[idx + 1] : undefined;

    if (entry.tableCell && bucket.length) {
      const row = bucket.find(t => t.tableCell)?.tableCell?.row;
      if (entry.tableCell.row !== row || bucketChars >= 180) flushBucket();
    }

    // Never merge tokens from different structural blocks (heading vs paragraph vs callout vs bullet)
    if (
      bucket.length > 0 &&
      ((bucket[0].blockId && entry.blockId && bucket[0].blockId !== entry.blockId) ||
        (bucket[0].blockKind !== entry.blockKind &&
          [bucket[0].blockKind,entry.blockKind].some(kind=>kind==='table'||kind==='figure'||kind==='list-item')))
    ) {
      flushBucket();
    }

    bucket.push(entry);
    bucketChars += entry.text.length + 1;

    const ordinal = bucket.length === 1 && (
      (entry.blockKind === 'list-item' && /^(?:\d{1,3}|[a-zA-Z])\.$/.test(entry.text)) ||
      entry.sectionNumber);
    const hitSentenceEnd = !ordinal && isSentenceTerminalToken(entry.text, prevEntry?.text, nextEntry?.text);
    const hitSoftMax =
      bucket.length >= MAX_WORDS_PER_TTS_CHUNK || bucketChars >= MAX_CHARS_PER_TTS_CHUNK;
    // MultiTTS needs the rest of the sentence to carry intonation across a comma.
    const openingClause = options.voiceProvider === 'kokoro' &&
      bucketChars >= (chunks.length === 0 ? 42 : 88) && /[a-z][,;]/i.test(entry.text.slice(-2));
    const isSoftBreak =
      hitSoftMax && (/[,;:،؛—–]$/.test(entry.text) || bucket.length >= MAX_WORDS_PER_TTS_CHUNK + 10);
    const hitBlockEnd =
      Boolean(entry.blockId && nextEntry && nextEntry.blockId !== entry.blockId);
    const splitsWrappedWord =
      Boolean(nextEntry) &&
      (Boolean(entry.joinedWithNext) || isHyphenatedLineWrapPair(entry.text, nextEntry?.text)) &&
      bucket.length < MAX_WORDS_PER_TTS_CHUNK + 20;

    if (
      hitBlockEnd ||
      (!splitsWrappedWord &&
        (hitSentenceEnd || openingClause || isSoftBreak || bucketChars >= MAX_CHARS_PER_TTS_CHUNK + 60))
    ) {
      flushBucket();
    }

    idx += 1;
  }
  flushBucket();

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (chunk.blockKind === 'list-item') {
      chunk.endsListItem = chunks[i + 1]?.blockKind !== 'list-item' || chunk.blockId !== chunks[i + 1]?.blockId;
    }
    if (naturalPauses) {
      const pauseMs = computePauseAfterChunkMs(chunks[i], chunks[i + 1], true);
      if (pauseMs > 0) {
        chunks[i].pauseAfterMs = pauseMs;
      }
    }
  }

  return chunks;
}

/**
 * Resolves the active display wordIndex inside a SpeechSentenceChunk given
 * normalized audio progress ratio [0..1].
 */
export function resolveChunkWordIndexAtProgress(
  chunk: SpeechSentenceChunk,
  progressRatio: number
): number {
  const weights = chunk.wordWeights;
  if (weights.length === 0) return chunk.startWordIndex;
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progressRatio) ? progressRatio : 0));
  if (clamped >= 0.999) {
    return weights[weights.length - 1].wordIndex;
  }

  let totalWeight = 0;
  for (let i = 0; i < weights.length; i++) {
    totalWeight += weights[i].weight;
  }
  if (totalWeight <= 0) return weights[0].wordIndex;

  const target = clamped * totalWeight;
  let accum = 0;
  for (let i = 0; i < weights.length; i++) {
    accum += weights[i].weight;
    if (accum >= target) {
      return weights[i].wordIndex;
    }
  }
  return weights[weights.length - 1].wordIndex;
}

/**
 * Maps an exact character offset from SpeechSynthesis `onboundary` / Android `onRangeStart`
 * onto the corresponding PDF/Reflow wordIndex using punctuation-neutral `charWeight` spans.
 */
export function resolveChunkWordIndexAtCharOffset(
  chunk: SpeechSentenceChunk,
  charIndex: number,
  totalSpokenChars: number
): number {
  const weights = chunk.wordWeights;
  if (weights.length === 0) return chunk.startWordIndex;
  const safeTotal = Math.max(1, totalSpokenChars);
  const ratio = Math.max(0, Math.min(1, charIndex / safeTotal));
  if (ratio >= 0.999) {
    return weights[weights.length - 1].wordIndex;
  }

  let totalChars = 0;
  for (let i = 0; i < weights.length; i++) {
    totalChars += weights[i].charWeight ?? weights[i].weight;
  }
  if (totalChars <= 0) return weights[0].wordIndex;

  const target = ratio * totalChars;
  let accum = 0;
  for (let i = 0; i < weights.length; i++) {
    accum += weights[i].charWeight ?? weights[i].weight;
    if (accum > target) {
      return weights[i].wordIndex;
    }
  }
  return weights[weights.length - 1].wordIndex;
}

/**
 * Produces a clean sub-chunk starting from `fromWordIndex` while preserving original wordIndex
 * mappings, used when playback speed or pause/resume resumes mid-sentence on Device TTS.
 */
export function sliceSpeechChunkFromWord(
  chunk: SpeechSentenceChunk,
  fromWordIndex: number,
  options: NormalizeSpeechOptions = {}
): SpeechSentenceChunk | null {
  // Seeking inside a summary should replay its cue, never the underlying cells.
  if (chunk.isVisualSummary) return chunk;
  if (!chunk.wordTexts || chunk.wordTexts.length !== chunk.wordWeights.length) {
    return null;
  }
  const slicePos = chunk.wordWeights.findIndex((w) => w.wordIndex >= fromWordIndex);
  if (slicePos <= 0) {
    return null;
  }
  const remainingWeights = chunk.wordWeights.slice(slicePos);
  const remainingTexts = chunk.wordTexts.slice(slicePos);
  const remainingJoinFlags = chunk.wordJoinFlags?.slice(slicePos);
  if (remainingWeights.length === 0 || remainingTexts.length === 0) {
    return null;
  }
  const displayText = joinSpeechWordTokens(
    remainingTexts.map((text, idx) => ({
      text,
      joinedWithNext: remainingJoinFlags?.[idx],
    }))
  ).joined;
  const spokenText = normalizeClinicalTextForSpeech(displayText, options);
  if (!spokenText) {
    return null;
  }
  return {
    chunkIndex: chunk.chunkIndex,
    pageNumber: chunk.pageNumber,
    displayText,
    spokenText,
    startWordIndex: remainingWeights[0].wordIndex,
    endWordIndex: remainingWeights[remainingWeights.length - 1].wordIndex,
    wordWeights: remainingWeights,
    wordTexts: remainingTexts,
    ...(remainingJoinFlags?.some(Boolean) ? { wordJoinFlags: remainingJoinFlags } : undefined),
    ...(chunk.blockId ? { blockId: chunk.blockId } : undefined),
    ...(chunk.blockKind ? { blockKind: chunk.blockKind } : undefined),
    ...(chunk.calloutGroupId ? { calloutGroupId: chunk.calloutGroupId } : undefined),
    ...(chunk.isHeading ? { isHeading: chunk.isHeading } : undefined),
    endsListItem: chunk.endsListItem,
    ...(typeof chunk.pauseAfterMs === 'number' ? { pauseAfterMs: chunk.pauseAfterMs } : undefined),
  };
}

/**
 * Adds gentle punctuation-driven prosody cues for offline neural TTS engines
 * (such as MultiTTS) without changing on-screen display text or Web boundary contracts.
 *
 * - Ensures headings without terminal punctuation end with a period for a natural downward cadence.
 * - Softens stiff spaced hyphens / em-dashes / double-dashes into clean comma breaths.
 * - Preserves numbers, dosing ratios (1:10,000), and decimal punctuation intact.
 */
export function formatSpokenTextForOfflineLecturer(
  spokenText: string,
  options?: {
    isHeading?: boolean;
    naturalPauses?: boolean;
    blockKind?: SpeechWordBlockKind;
    multiTts?: boolean;
    endsListItem?: boolean;
    sectionNumber?: boolean;
  }
): string {
  let cleaned = spokenText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (options?.sectionNumber) cleaned = cleaned.replace(/^(\d{1,3})[.)]?\s+/, '$1, ');
  if (options?.blockKind === 'list-item') {
    cleaned = cleaned.replace(/^(\d{1,3}|[a-zA-Z])[.)]\s+/, '$1, ');
    if (options.endsListItem !== false && !/[.!?؟:]$/.test(cleaned)) {
      cleaned = cleaned.replace(/[,;،؛]$/, '') + '.';
    }
  }
  if (options?.naturalPauses === false) return cleaned;
  if (options?.multiTts) {
    // Preserve the author's phrasing. Injecting extra commas mid-clause makes
    // some voices restart their pitch contour or read an aside as a list.
    const text = cleaned.replace(/(^|[.!?]\s+)(However|Therefore|For example|In summary)\s+(?!(?:many|much|long|small|large)\b)(?=[a-z])/g, '$1$2, ');
    return (options.isHeading || options.blockKind === 'heading') && !/[.!?؟:;]$/.test(text)
      ? `${text}.` : text;
  }

  let out = cleaned
    // Normalize em-dashes / spaced double-hyphens into a smooth comma pause
    // A numeric range or a minus sign must never turn into a list of values.
    .replace(/\s*(?:--|—|–)\s*(?!\s*\d)/g, ', ')
    .replace(/\s+-\s+(?!\s*\d)/g, ', ')
    // Remove awkward double punctuation created by replacements
    .replace(/,\s*,+/g, ',')
    .replace(/,\s*([.;:!?])/g, '$1')
    .replace(/\s+([,.;:!?])/g, '$1')
    // Ensure a slight breath space after sentence/clause punctuation when missing
    .replace(/([;:])(?=[A-Za-z])/g, '$1 ')
    // Soften robotic stacked parentheses into a calm aside pause
    .replace(/\s*\(\s*/g, ', ')
    .replace(/\s*\)\s*/g, ', ')
    .replace(/^[,;:]\s*/, '')
    .replace(/,\s*([.;:!?])/g, '$1')
    .replace(/,\s*,+/g, ',')
    .replace(/\s*,\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!out) return '';

  // Mark the turn of an argument without paraphrasing the source. Avoid
  // inserting commas inside numbers, abbreviated units or short phrases.
  out = out
    .replace(/(^|[.!?]\s+)(However|In contrast|For example|In other words|As a result|Therefore|In summary|Most importantly)\s+(?!(?:with|to|of|many|much|long|small|large)\b)(?=[a-z])/g, '$1$2, ')
    .replace(/([a-z])\s+(but|whereas|although|however)\s+(?=[a-z])/gi,
      (match, last, conjunction, offset) => offset >= 38 ? `${last}, ${conjunction} ` : match);

  // Ensure headings & standalone callout/list labels land with terminal cadence
  if (
    (options?.isHeading || options?.blockKind === 'heading') &&
    !/[.!?؟:;]$/.test(out)
  ) {
    out = `${out}.`;
  }

  return out;
}

export interface UtteranceTextSegment {
  text: string;
  start: number;
  end: number;
}

/**
 * Splits long utterances for Android TTS engines preferring sentence endings first,
 * then clause punctuation, and falling back to whitespace only when a single clause
 * exceeds `maxChars`—while preserving exact `[start, end)` offsets into `text`.
 */
export function splitUtteranceAtNaturalBoundaries(
  text: string,
  maxChars = 480
): UtteranceTextSegment[] {
  const safeMax = Math.max(40, maxChars);
  if (!text || !text.trim()) return [];
  if (text.length <= safeMax) {
    const leading = text.search(/\S/);
    const trimmed = text.trim();
    return [{ text: trimmed, start: leading >= 0 ? leading : 0, end: (leading >= 0 ? leading : 0) + trimmed.length }];
  }

  const segments: UtteranceTextSegment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    while (cursor < text.length && /\s/.test(text[cursor])) {
      cursor += 1;
    }
    if (cursor >= text.length) break;

    if (text.length - cursor <= safeMax) {
      const slice = text.slice(cursor).trimEnd();
      if (slice.length > 0) {
        segments.push({ text: slice, start: cursor, end: cursor + slice.length });
      }
      break;
    }

    const windowEnd = cursor + safeMax;
    const minPreferred = cursor + Math.floor(safeMax * 0.35);

    let splitAt = -1;

    // 1. Prefer sentence-ending punctuation followed by whitespace
    for (let i = windowEnd; i > minPreferred; i--) {
      if (/\s/.test(text[i]) && /[.!?؟]["')\]]?$/.test(text.slice(Math.max(cursor, i - 2), i))) {
        splitAt = i;
        break;
      }
    }

    // 2. Next prefer clause punctuation followed by whitespace
    if (splitAt === -1) {
      for (let i = windowEnd; i > minPreferred; i--) {
        if (/\s/.test(text[i]) && /[,;:،؛]["')\]]?$/.test(text.slice(Math.max(cursor, i - 2), i))) {
          splitAt = i;
          break;
        }
      }
    }

    // 3. Fallback: last whitespace boundary within budget
    if (splitAt === -1) {
      for (let i = windowEnd; i > cursor; i--) {
        if (/\s/.test(text[i])) {
          splitAt = i;
          break;
        }
      }
    }

    // 4. Hard fallback for a single unbroken token longer than safeMax
    if (splitAt <= cursor) {
      splitAt = windowEnd;
    }

    const piece = text.slice(cursor, splitAt).trimEnd();
    if (piece.length > 0) {
      segments.push({ text: piece, start: cursor, end: cursor + piece.length });
    }
    cursor = splitAt;
  }

  return segments;
}

/**
 * Groups consecutive short body sentences within the same block/paragraph so neural
 * offline TTS engines (like MultiTTS) apply natural cross-sentence intonation instead
 * of resetting pitch at every period. Preserves word index & weight mappings exactly.
 */
export function groupAdjacentSpeechChunks(
  chunks: ReadonlyArray<SpeechSentenceChunk>,
  maxChars = 600,
  contextPacing = false,
  multiTts = false
): SpeechSentenceChunk[] {
  if (chunks.length <= 1) return chunks.map((c) => ({ ...c }));
  const safeMax = Math.max(90, maxChars);
  const grouped: SpeechSentenceChunk[] = [];

  for (const chunk of chunks) {
    const prev = grouped[grouped.length - 1];
    const canMerge =
      prev !== undefined &&
      !prev.pauseAfterMs &&
      !prev.endsListItem &&
      (!contextPacing || (multiTts
        ? multiTtsPacing(prev) === 1 && multiTtsPacing(chunk) === 1
        : estimateContextPacingMultiplier(prev) === estimateContextPacingMultiplier(chunk))) &&
      prev.pageNumber === chunk.pageNumber &&
      !prev.isHeading &&
      !chunk.isHeading &&
      prev.blockKind !== 'table' &&
      chunk.blockKind !== 'table' &&
      prev.blockKind !== 'figure' &&
      chunk.blockKind !== 'figure' &&
      prev.blockKind !== 'callout' &&
      chunk.blockKind !== 'callout' &&
      prev.blockKind === chunk.blockKind &&
      ((prev.blockId && chunk.blockId && prev.blockId === chunk.blockId) ||
        (!prev.blockId && !chunk.blockId)) &&
      prev.spokenText.length + 1 + chunk.spokenText.length <=
        (multiTts && grouped.length === 1 ? Math.min(175, safeMax) : safeMax) &&
      Array.isArray(prev.wordTexts) &&
      Array.isArray(chunk.wordTexts) &&
      prev.wordTexts.length === prev.wordWeights.length &&
      chunk.wordTexts.length === chunk.wordWeights.length &&
      prev.endWordIndex < chunk.startWordIndex;

    if (canMerge && prev) {
      const mergedDisplay = `${prev.displayText} ${chunk.displayText}`.trim();
      const mergedSpoken = `${prev.spokenText} ${chunk.spokenText}`.trim();
      const prevTexts = prev.wordTexts!;
      const curTexts = chunk.wordTexts!;
      const mergedJoinFlags =
        prev.wordJoinFlags || chunk.wordJoinFlags
          ? [
              ...(prev.wordJoinFlags ?? prevTexts.map(() => false)),
              ...(chunk.wordJoinFlags ?? curTexts.map(() => false)),
            ]
          : undefined;
      grouped[grouped.length - 1] = {
        ...prev,
        displayText: mergedDisplay,
        spokenText: mergedSpoken,
        endWordIndex: chunk.endWordIndex,
        wordWeights: [...prev.wordWeights, ...chunk.wordWeights],
        wordTexts: [...prevTexts, ...curTexts],
        ...(mergedJoinFlags ? { wordJoinFlags: mergedJoinFlags } : undefined),
        pauseAfterMs: chunk.pauseAfterMs,
        endsListItem: chunk.endsListItem,
      };
    } else {
      grouped.push({ ...chunk });
    }
  }

  return grouped.map((c, idx) => ({ ...c, chunkIndex: idx }));
}

/**
 * Returns a speed multiplier to give listeners slightly more
 * cognitive breathing room during dense dosing/numeric sentences and clinical callouts.
 */
export function estimateContextPacingMultiplier(
  chunk: Pick<SpeechSentenceChunk, 'spokenText' | 'blockKind' | 'isHeading'>,
  enabled = true
): number {
  if (!enabled) return 1.0;
  if (chunk.blockKind === 'callout' || chunk.blockKind === 'table') return 0.88;
  if (chunk.isHeading) return 0.9;

  const text = chunk.spokenText || '';
  if (!text) return 1.0;
  if (/^(?:warning|caution|clinical pearl|key point|remember|important)\s*[:.!—]/i.test(text)) return 0.88;
  if (/^(?:do not|never administer|contraindications?|avoid giving|immediately stop)\b/i.test(text)) return 0.88;
  if (/[?؟]$/.test(text)) return 0.93;
  const digitMatches = text.match(/\d+(?:\.\d+)?/g)?.length ?? 0;
  const unitMatches =
    text.match(
      /\b(?:(?:nano|pico|milli|micro|kilo)?grams?|(?:nano|pico|milli|micro)?moles?|units?|(?:milli|micro|deci)?liters?|milliequivalents?|percent|mmHg|millimeters of mercury|per minute|per hour|intravenous|subcutaneous)\b/gi
    )?.length ?? 0;
  if (digitMatches >= 3 || (digitMatches >= 2 && unitMatches >= 1)) {
    return 0.88;
  }
  if (digitMatches >= 1 && unitMatches >= 1) {
    return 0.93;
  }
  if (/\b(?:is defined as|refers to|is termed|is known as|is characterized by)\b/i.test(text) ||
      /^definition\s*:/i.test(text)) return 0.92;
  if (chunk.blockKind === 'list-item') return 0.96;
  if (/^(?:however|in contrast|in other words|therefore|in summary|most importantly)\b/i.test(text)) return 0.94;
  return 1.0;
}

/** Let MultiTTS voice the punctuation at its native tempo. Reserve mild
 * playback stretching for headings and clinically dense material. */
export function multiTtsPacing(chunk: SpeechSentenceChunk): number {
  const pace = estimateContextPacingMultiplier(chunk);
  if (pace === .88 || chunk.isHeading) return .95;
  if (pace === .93 && !/[?؟]$/.test(chunk.spokenText)) return .97;
  return 1;
}

/** Plan sentence boundaries before grouping so a warning or dose keeps its own tempo. */
export function planAndroidNarration(
  input: readonly SpeechSentenceChunk[],
  options: { naturalPauses: boolean; contextPacing: boolean; multiSentenceGrouping: boolean; voiceProvider?: string; multiTts?: boolean }
): SpeechSentenceChunk[] {
  const planned = input.map((chunk, i) => {
    const next = input[i + 1];
    if (!options.naturalPauses || !next) return chunk;
    let pause = chunk.pauseAfterMs ?? computePauseAfterChunkMs(chunk, next, true);
    if (options.multiTts) {
      // A sentence already has the engine's own cadence. Avoid a second
      // mechanical breath merely because the next sentence starts "However".
      if (/[?؟]$/.test(chunk.spokenText)) pause = Math.max(pause, 280);
      if (options.contextPacing && /^(?:warning|caution|do not|contraindications?|never administer)\b/i.test(chunk.spokenText))
        pause = Math.max(pause, 320);
      return pause ? { ...chunk, pauseAfterMs: pause } : chunk;
    }
    if (/[?؟]$/.test(chunk.spokenText)) pause = Math.max(pause, 440);
    else if (options.contextPacing && /^(?:warning|caution|do not|contraindications?|never administer)\b/i.test(chunk.spokenText))
      pause = Math.max(pause, 410);
    else if (options.contextPacing && estimateContextPacingMultiplier(chunk) === 0.92)
      pause = Math.max(pause, 310);
    else if (/^(?:however|in contrast|in other words|therefore|in summary|most importantly|warning|caution|clinical pearl|key point)\b/i.test(next.spokenText)) {
      pause = Math.max(pause, 260);
    } else if (options.contextPacing && /[.!]$/.test(chunk.spokenText) &&
      estimateContextPacingMultiplier(chunk) !== estimateContextPacingMultiplier(next)) {
      pause = Math.max(pause, 160);
    }
    return pause ? { ...chunk, pauseAfterMs: pause } : chunk;
  });
  // WAV synthesis renders an entire request before playback. Start with one sentence
  // so the listener can hear it while the next paragraph is being generated.
  const local = options.voiceProvider === 'kokoro';
  const groups = !options.multiSentenceGrouping ? planned :
    options.multiTts ? groupAdjacentSpeechChunks(planned, 280, options.contextPacing, true) :
    local && planned.length > 1
      ? [planned[0], ...groupAdjacentSpeechChunks(planned.slice(1), 105, options.contextPacing)]
          .map((c, chunkIndex) => ({ ...c, chunkIndex }))
      : groupAdjacentSpeechChunks(planned, 420, options.contextPacing);
  return groups.map((chunk, i) => {
    if (!options.naturalPauses) return { ...chunk, pauseAfterMs: undefined };
    if (options.multiTts) return chunk;
    // Give a long run of prose a breath at a complete sentence, never at a
    // length-based cut inside a sentence.
    if (groups[i + 1] && !chunk.pauseAfterMs && chunk.spokenText.length >= 180 &&
      /[.!]$/.test(chunk.spokenText)) return { ...chunk, pauseAfterMs: 170 };
    return chunk;
  });
}

/**
 * Converts structured Markdown/clinical comparison table headers and rows into
 * listener-friendly "Column: value" sentences instead of flat cell strings.
 */
export function formatTableRowsForSpeech(
  headers: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<string>>
): string {
  const cleanHeaders = headers.map((h) => h.replace(/\s+/g, ' ').trim());
  const spokenRows: string[] = [];

  for (const row of rows) {
    const parts: string[] = [];
    for (let c = 0; c < row.length; c++) {
      const value = (row[c] ?? '').replace(/\s+/g, ' ').trim();
      if (!value) continue;
      const header = cleanHeaders[c];
      if (header && c > 0) {
        parts.push(`${header}: ${value}`);
      } else {
        parts.push(value);
      }
    }
    if (parts.length > 0) {
      spokenRows.push(`${parts.join(', ')}.`);
    }
  }

  return spokenRows.join(' ');
}

