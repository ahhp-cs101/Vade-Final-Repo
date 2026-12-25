/**
 * Offline Scanned-Page OCR Adapter Seam.
 *
 * Routes to an on-device Android ML Kit OCR plugin (`VadeNativeOcr`) when present
 * inside native builds, and exposes a clean fallback contract on web/PWA so
 * scanned textbook pages surface an actionable "Run OCR" affordance instead of
 * only "Skip to Text".
 */

import type { PositionedPageInput, PositionedSpan } from './pdfReflowEngine';

export interface OcrLineBox {
  text: string;
  /** Normalized 0..1 coordinates from top-left of page image */
  x: number;
  y: number;
  width: number;
  height: number;
  confidence?: number;
}

export interface OcrPageResult {
  ok: boolean;
  provider: 'android-mlkit' | 'unavailable';
  fullText: string;
  lines: OcrLineBox[];
  arabicBundled?: boolean;
  message?: string;
}

interface NativeOcrBridge {
  recognizePageText: (params: {
    imageDataUrl?: string;
    nativeSafUri?: string;
    pageNumber: number;
    script?: 'auto' | 'latin' | 'arabic';
  }) => Promise<{
    text?: string;
    arabicBundled?: boolean;
    lines?: Array<{
      text: string;
      x: number;
      y: number;
      width: number;
      height: number;
      confidence?: number;
    }>;
  }>;
  getCapabilities?: () => Promise<{
    available?: boolean;
    provider?: string;
    supportedScripts?: string[];
    arabicBundled?: boolean;
  }>;
}

function getNativeOcrPlugin(): NativeOcrBridge | null {
  try {
    const cap = (globalThis as Record<string, unknown>).Capacitor as
      | { Plugins?: Record<string, unknown> }
      | undefined;
    const plugin = cap?.Plugins?.NativeOcr as Partial<NativeOcrBridge> | undefined;
    if (plugin && typeof plugin.recognizePageText === 'function') {
      return plugin as NativeOcrBridge;
    }
  } catch {
    // Ignore missing global in tests/SSR
  }
  return null;
}

export function isOnDeviceOcrAvailable(): boolean {
  return getNativeOcrPlugin() !== null;
}

export async function runScannedPageOcr(input: {
  pageNumber: number;
  imageDataUrl?: string;
  nativeSafUri?: string;
  script?: 'auto' | 'latin' | 'arabic';
}): Promise<OcrPageResult> {
  const native = getNativeOcrPlugin();
  if (!native) {
    return {
      ok: false,
      provider: 'unavailable',
      fullText: '',
      lines: [],
      message:
        'On-device OCR runs in the Android app (ML Kit). Use Skip to Text on web or run indexing with a text-embedded PDF.',
    };
  }

  try {
    const res = await native.recognizePageText({
      pageNumber: input.pageNumber,
      imageDataUrl: input.imageDataUrl,
      nativeSafUri: input.nativeSafUri,
      script: input.script ?? 'auto',
    });
    const lines: OcrLineBox[] = (res.lines ?? [])
      .filter((l) => l && typeof l.text === 'string' && l.text.trim().length > 0)
      .map((l) => ({
        text: l.text.trim(),
        x: Math.max(0, Math.min(1, Number(l.x) || 0)),
        y: Math.max(0, Math.min(1, Number(l.y) || 0)),
        width: Math.max(0.01, Math.min(1, Number(l.width) || 0.8)),
        height: Math.max(0.008, Math.min(0.25, Number(l.height) || 0.02)),
        confidence: typeof l.confidence === 'number' ? l.confidence : undefined,
      }));
    const fullText = (res.text ?? lines.map((l) => l.text).join('\n')).trim();
    const arabicNote =
      input.script === 'arabic' && res.arabicBundled === false
        ? ' Arabic script OCR is not yet bundled in the offline Android ML Kit model.'
        : '';
    return {
      ok: fullText.length > 0,
      provider: 'android-mlkit',
      fullText,
      lines,
      arabicBundled: res.arabicBundled,
      message:
        fullText.length === 0
          ? `No readable text detected on this scanned page.${arabicNote}`
          : arabicNote
            ? arabicNote.trim()
            : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      provider: 'android-mlkit',
      fullText: '',
      lines: [],
      message: err instanceof Error ? err.message : 'On-device OCR failed for this page.',
    };
  }
}

/**
 * Converts normalized top-left OCR line boxes into PDF bottom-left PositionedPageInput
 * so recognized scanned pages flow into Reflow, Search Indexing, and Read Aloud.
 */
export function ocrLinesToPositionedPage(
  pageNumber: number,
  lines: ReadonlyArray<OcrLineBox>,
  pageWidth = 612,
  pageHeight = 792
): PositionedPageInput {
  const spans: PositionedSpan[] = lines
    .filter((l) => l.text.trim().length > 0)
    .map((line) => {
      const h = Math.max(8, line.height * pageHeight);
      const yTop = line.y * pageHeight;
      return {
        str: line.text.trim(),
        x: line.x * pageWidth,
        y: Math.max(0, pageHeight - yTop - h),
        width: Math.max(12, line.width * pageWidth),
        height: h,
        fontSize: Math.max(9, Math.min(28, h * 0.85)),
      };
    });

  return {
    pageNumber,
    pageWidth,
    pageHeight,
    spans,
  };
}
