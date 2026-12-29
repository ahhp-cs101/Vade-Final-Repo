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

export {compareTextLayerWithOcr, type OcrVerificationResult} from './ocrComparison';
