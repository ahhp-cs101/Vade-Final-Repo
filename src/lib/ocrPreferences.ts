import { normalizeArabicForSearch } from './bidiText';
import { isOnDeviceOcrAvailable } from './ocrEngine';
import { detectOcrRuntimeSupport } from './scannedPageOcr';

export const OCR_INDEXING_PREF_KEY = 'vade_ocr_indexing_enabled_v1';

/** Minimum extracted character count below which a PDF page is considered image-only. */
export const IMAGE_ONLY_TEXT_THRESHOLD_CHARS = 24;

/**
 * Returns whether the user has opted into automatic OCR fallback for image-only pages
 * during offline indexing and abbreviation scanning. Defaults to false (opt-in).
 */
export function loadOcrIndexingEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(OCR_INDEXING_PREF_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveOcrIndexingEnabled(enabled: boolean): boolean {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(OCR_INDEXING_PREF_KEY, enabled ? 'true' : 'false');
    }
  } catch {
    // Ignore storage quota/privacy failures
  }
  return enabled;
}

/**
 * True when either the native Capacitor OCR bridge or browser TextDetector API is available.
 */
export function isAnyOcrRuntimeAvailable(): boolean {
  return isOnDeviceOcrAvailable() || detectOcrRuntimeSupport() !== 'unavailable';
}

/**
 * Determines whether an extracted page needs OCR fallback (only image-only pages
 * when the user explicitly opted in).
 */
export function shouldRunOcrOnPageText(
  extractedText: string,
  enableOcr?: boolean
): boolean {
  if (!enableOcr) return false;
  return extractedText.trim().length < IMAGE_ONLY_TEXT_THRESHOLD_CHARS;
}

export interface OcrVerificationResult {
  status: 'match' | 'improved' | 'mismatch' | 'partial';
  similarity: number;
  shouldReplace: boolean;
}

function tokenizeForOcrCompare(raw: string): Set<string> {
  const normalized = normalizeArabicForSearch(raw)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return new Set();
  return new Set(normalized.split(' ').filter((tok) => tok.length >= 2 || /\d/.test(tok)));
}

/**
 * Compares an OCR recognition result against a PDF page's existing embedded text layer.
 * - `match`: high token agreement (>= 92%); existing text layer is confirmed accurate.
 * - `improved`: full-coverage OCR differs meaningfully from a noisy/low-text layer; safe to replace.
 * - `partial`: OCR captured significantly less text (< 85% length); keep existing text intact and flag.
 * - `mismatch`: full-length OCR bears little similarity (< 45%); keep existing text intact and flag for review.
 */
export function compareTextLayerWithOcr(
  baseText: string,
  ocrText: string
): OcrVerificationResult {
  const baseCompactLen = (baseText ?? '').replace(/\s+/g, '').length;
  const ocrCompactLen = (ocrText ?? '').replace(/\s+/g, '').length;

  if (baseCompactLen < IMAGE_ONLY_TEXT_THRESHOLD_CHARS) {
    return {
      status: 'improved',
      similarity: 0,
      shouldReplace: ocrCompactLen > 0,
    };
  }

  if (ocrCompactLen === 0 || ocrCompactLen < baseCompactLen * 0.85) {
    const baseTokens = tokenizeForOcrCompare(baseText);
    const ocrTokens = tokenizeForOcrCompare(ocrText);
    let overlap = 0;
    for (const tok of ocrTokens) {
      if (baseTokens.has(tok)) overlap++;
    }
    const union = baseTokens.size + ocrTokens.size - overlap;
    return {
      status: 'partial',
      similarity: union > 0 ? Math.round((overlap / union) * 100) / 100 : 0,
      shouldReplace: false,
    };
  }

  const baseTokens = tokenizeForOcrCompare(baseText);
  const ocrTokens = tokenizeForOcrCompare(ocrText);
  let overlap = 0;
  for (const tok of ocrTokens) {
    if (baseTokens.has(tok)) overlap++;
  }
  const union = baseTokens.size + ocrTokens.size - overlap;
  const similarity = union > 0 ? Math.round((overlap / union) * 100) / 100 : 0;

  if (similarity >= 0.92) {
    return { status: 'match', similarity, shouldReplace: false };
  }
  if (similarity < 0.45 && baseCompactLen >= 80) {
    return { status: 'mismatch', similarity, shouldReplace: false };
  }
  return { status: 'improved', similarity, shouldReplace: true };
}
