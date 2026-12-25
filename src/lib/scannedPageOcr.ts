import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  buildReflowBlocksFromPositionedPage,
  type PositionedPageInput,
  type PositionedSpan,
  type ReflowBlock,
} from './pdfReflowEngine';
import {
  buildPageTextEntryId,
  CURRENT_INDEX_VERSION,
  normalizeIndexedPageText,
} from './searchIndexEngine';
import { isRtlDominant, normalizeArabicPresentationForms } from './bidiText';
import { savePageTextEntries } from './vadeStorage';

export interface OcrDetectedBox {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence?: number;
}

export type OcrRuntimeSupport = 'native-bridge' | 'text-detector' | 'unavailable';

export interface ScannedPageOcrResult {
  ok: boolean;
  support: OcrRuntimeSupport;
  pageNumber: number;
  blocks: ReflowBlock[];
  positioned: PositionedPageInput | null;
  text: string;
  wordsDetected: number;
  reason?: 'unsupported' | 'no-text' | 'error';
  message: string;
}

interface TextDetectorInstance {
  detect: (
    image: CanvasImageSource
  ) => Promise<
    Array<{
      rawValue?: string;
      boundingBox?: { x: number; y: number; width: number; height: number };
    }>
  >;
}

interface WindowWithOcr extends Window {
  TextDetector?: new () => TextDetectorInstance;
  Capacitor?: {
    Plugins?: {
      NativeOcr?: {
        recognizePageImageText?: (options: {
          imageBase64: string;
          width: number;
          height: number;
          script?: 'auto' | 'latin' | 'arabic';
        }) => Promise<{ boxes?: OcrDetectedBox[]; lines?: OcrDetectedBox[]; text?: string }>;
      };
      SafPdf?: {
        recognizePageImageText?: (options: {
          imageBase64: string;
          width: number;
          height: number;
        }) => Promise<{ boxes?: OcrDetectedBox[]; text?: string }>;
      };
    };
  };
}

export function detectOcrRuntimeSupport(): OcrRuntimeSupport {
  if (typeof window === 'undefined') return 'unavailable';
  const w = window as WindowWithOcr;
  if (
    typeof w.Capacitor?.Plugins?.NativeOcr?.recognizePageImageText === 'function' ||
    typeof w.Capacitor?.Plugins?.SafPdf?.recognizePageImageText === 'function'
  ) {
    return 'native-bridge';
  }
  if (typeof w.TextDetector === 'function') {
    return 'text-detector';
  }
  return 'unavailable';
}

/**
 * Converts top-left pixel OCR bounding boxes from an offscreen canvas into
 * bottom-left PDF point coordinates so Reflow, Word Pacer, Search Highlight,
 * and Selection work identically to native text PDFs.
 */
export function convertOcrBoxesToPositionedPage(
  boxes: readonly OcrDetectedBox[],
  canvasWidth: number,
  canvasHeight: number,
  pageWidth: number,
  pageHeight: number,
  pageNumber: number
): PositionedPageInput {
  const safeCanvasW = Math.max(1, canvasWidth);
  const safeCanvasH = Math.max(1, canvasHeight);
  const safePageW = Math.max(1, pageWidth);
  const safePageH = Math.max(1, pageHeight);
  const scaleX = safePageW / safeCanvasW;
  const scaleY = safePageH / safeCanvasH;

  const spans: PositionedSpan[] = [];
  for (const box of boxes) {
    const cleaned = (box.text ?? '').replace(/\s+/g, ' ').trim();
    if (!cleaned) continue;
    const bx = Number.isFinite(box.x) ? Math.max(0, box.x) : 0;
    const by = Number.isFinite(box.y) ? Math.max(0, box.y) : 0;
    const bw = Number.isFinite(box.width) ? Math.max(2, box.width) : 12;
    const bh = Number.isFinite(box.height) ? Math.max(4, box.height) : 12;

    const xPdf = Math.min(safePageW - 2, bx * scaleX);
    const widthPdf = Math.max(2, Math.min(safePageW - xPdf, bw * scaleX));
    const heightPdf = Math.max(6, Math.min(safePageH * 0.25, bh * scaleY));
    const yPdf = Math.max(0, Math.min(safePageH - heightPdf, safePageH - (by + bh) * scaleY));
    const fontSize = Math.max(8, Math.min(28, heightPdf * 0.85));

    spans.push({
      str: cleaned,
      x: xPdf,
      y: yPdf,
      width: widthPdf,
      height: heightPdf,
      fontSize,
    });
  }

  spans.sort((a, b) => b.y - a.y || a.x - b.x);

  return {
    pageNumber,
    pageWidth: safePageW,
    pageHeight: safePageH,
    spans,
  };
}

/**
 * Rebuilds clean reading-mode paragraph blocks from plain indexed/OCR text stored
 * in the offline index when a scanned page is reopened later.
 */
export function buildBlocksFromIndexedText(pageNumber: number, rawText: string): ReflowBlock[] {
  if (!rawText || !rawText.trim()) return [];

  const logicalRaw = normalizeArabicPresentationForms(rawText).replace(/\r\n?/g, '\n');

  const rawParagraphs = logicalRaw
    .split(/\n{2,}/)
    .map((chunk) => normalizeIndexedPageText(chunk).replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  let chunks = rawParagraphs;
  if (chunks.length === 1) {
    const lines = normalizeIndexedPageText(logicalRaw)
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length > 1) {
      const grouped: string[] = [];
      let cur = '';
      for (const line of lines) {
        const looksShortHeading =
          line.length <= 64 &&
          !/[.!?؟]$/.test(line) &&
          line.split(/\s+/).length <= 8 &&
          cur.length === 0;
        if (looksShortHeading) {
          grouped.push(line);
          continue;
        }
        cur = cur ? `${cur} ${line}` : line;
        if (/[.!?؟]["»”']?$/.test(line) && cur.length >= 160) {
          grouped.push(cur);
          cur = '';
        }
      }
      if (cur) grouped.push(cur);
      if (grouped.length > 1) chunks = grouped;
    }
  }

  if (chunks.length === 0) return [];

  const total = chunks.length;
  return chunks.map((text, idx) => {
    const isShortHeading =
      idx === 0 &&
      text.length <= 72 &&
      !/[.!?؟]$/.test(text) &&
      text.split(/\s+/).length <= 10;
    const isRtl = isRtlDominant(text);
    return {
      id: `p${pageNumber}-ocr-${idx}`,
      kind: isShortHeading ? 'heading' : 'paragraph',
      headingLevel: isShortHeading ? 3 : undefined,
      pageNumber,
      yFraction: Number(((idx + 0.5) / Math.max(1, total)).toFixed(3)),
      text,
      dir: isRtl ? 'rtl' : undefined,
      runs: [{ text, bold: isShortHeading }],
    };
  });
}

async function detectBoxesOnCanvas(
  canvas: HTMLCanvasElement,
  support: OcrRuntimeSupport
): Promise<OcrDetectedBox[]> {
  const w = window as WindowWithOcr;
  const nativeOcrFn = w.Capacitor?.Plugins?.NativeOcr?.recognizePageImageText;
  const legacySafOcrFn = w.Capacitor?.Plugins?.SafPdf?.recognizePageImageText;
  const bridgeFn = nativeOcrFn ?? legacySafOcrFn;
  if (support === 'native-bridge' && bridgeFn) {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const comma = dataUrl.indexOf(',');
    const imageBase64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
    const res = await bridgeFn({
      imageBase64,
      width: canvas.width,
      height: canvas.height,
    });
    const rawBoxes =
      Array.isArray(res?.boxes) && res.boxes.length > 0
        ? res.boxes
        : 'lines' in (res ?? {}) && Array.isArray((res as { lines?: OcrDetectedBox[] }).lines)
          ? (res as { lines?: OcrDetectedBox[] }).lines ?? []
          : [];
    if (rawBoxes.length > 0) {
      return rawBoxes;
    }
    if (res?.text?.trim()) {
      const lines = res.text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const lineStep = Math.max(14, Math.floor(canvas.height / Math.max(1, lines.length + 1)));
      return lines.map((line, idx) => ({
        text: line,
        x: Math.round(canvas.width * 0.06),
        y: Math.min(canvas.height - lineStep, idx * lineStep + 16),
        width: Math.round(canvas.width * 0.88),
        height: Math.max(12, Math.round(lineStep * 0.72)),
      }));
    }
    return [];
  }

  if (support === 'text-detector' && typeof w.TextDetector === 'function') {
    const detector = new w.TextDetector();
    const detected = await detector.detect(canvas);
    return (detected ?? [])
      .map((item) => ({
        text: item.rawValue ?? '',
        x: item.boundingBox?.x ?? 0,
        y: item.boundingBox?.y ?? 0,
        width: item.boundingBox?.width ?? 0,
        height: item.boundingBox?.height ?? 0,
      }))
      .filter((b) => b.text.trim().length > 0);
  }

  return [];
}

/**
 * Renders an individual scanned PDF page offscreen, runs on-device OCR when supported,
 * rebuilds positioned Reflow blocks, and persists extracted text into the offline search index.
 */
export async function recognizeScannedPdfPage(options: {
  pdfDoc: PDFDocumentProxy;
  bookId: string;
  pageNumber: number;
  bookTitle?: string;
  topicTitle?: string;
  saveToIndex?: boolean;
  detectBoxes?: (canvas: HTMLCanvasElement) => Promise<OcrDetectedBox[]>;
}): Promise<ScannedPageOcrResult> {
  const { pdfDoc, bookId, pageNumber, bookTitle, topicTitle, saveToIndex = true, detectBoxes } =
    options;
  const support = detectBoxes ? 'text-detector' : detectOcrRuntimeSupport();
  if (support === 'unavailable') {
    return {
      ok: false,
      support,
      pageNumber,
      blocks: [],
      positioned: null,
      text: '',
      wordsDetected: 0,
      reason: 'unsupported',
      message:
        'On-device TextDetector OCR is unavailable in this browser runtime. Try Chrome on Android/Desktop or export with embedded text.',
    };
  }

  if (typeof document === 'undefined') {
    return {
      ok: false,
      support,
      pageNumber,
      blocks: [],
      positioned: null,
      text: '',
      wordsDetected: 0,
      reason: 'unsupported',
      message: 'Canvas rendering is unavailable outside a browser environment.',
    };
  }

  const safePage = Math.max(1, Math.min(pdfDoc.numPages, Math.round(pageNumber)));
  const page = await pdfDoc.getPage(safePage);
  const offscreen = document.createElement('canvas');

  try {
    const baseVp = page.getViewport({ scale: 1 });
    const maxScale = Math.min(2.2, 2200 / Math.max(1, baseVp.width, baseVp.height));
    const renderScale = Math.max(1.25, maxScale);
    const vp = page.getViewport({ scale: renderScale });

    offscreen.width = Math.max(1, Math.floor(vp.width));
    offscreen.height = Math.max(1, Math.floor(vp.height));
    const ctx = offscreen.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize offscreen OCR canvas context');
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);
    await page.render({ canvasContext: ctx, canvas: offscreen, viewport: vp }).promise;

    const boxes = detectBoxes
      ? await detectBoxes(offscreen)
      : await detectBoxesOnCanvas(offscreen, support);
    if (!boxes || boxes.length === 0) {
      return {
        ok: false,
        support,
        pageNumber: safePage,
        blocks: [],
        positioned: null,
        text: '',
        wordsDetected: 0,
        reason: 'no-text',
        message: `OCR inspected page ${safePage} but detected no recognizable text.`,
      };
    }

    const positioned = convertOcrBoxesToPositionedPage(
      boxes,
      offscreen.width,
      offscreen.height,
      baseVp.width,
      baseVp.height,
      safePage
    );

    const extractedBlocks = buildReflowBlocksFromPositionedPage(positioned, [], {
      bookTitle,
      topicTitle,
    });
    const combinedText = normalizeIndexedPageText(
      extractedBlocks.map((b) => b.text).filter(Boolean).join('\n\n') ||
        positioned.spans.map((s) => s.str).join(' ')
    );
    const blocks =
      extractedBlocks.length > 0
        ? extractedBlocks
        : buildBlocksFromIndexedText(safePage, combinedText);
    const wordsDetected = combinedText.split(/\s+/).filter(Boolean).length;

    if (!combinedText || wordsDetected === 0) {
      return {
        ok: false,
        support,
        pageNumber: safePage,
        blocks: [],
        positioned,
        text: '',
        wordsDetected: 0,
        reason: 'no-text',
        message: `OCR inspected page ${safePage} but extracted 0 readable words.`,
      };
    }

    if (saveToIndex && bookId) {
      await savePageTextEntries([
        {
          id: buildPageTextEntryId(bookId, safePage),
          bookId,
          pageNumber: safePage,
          text: combinedText,
          updatedAt: Date.now(),
          indexVersion: CURRENT_INDEX_VERSION,
        },
      ]);
    }

    return {
      ok: true,
      support,
      pageNumber: safePage,
      blocks,
      positioned,
      text: combinedText,
      wordsDetected,
      message: `Extracted ${wordsDetected} word${wordsDetected === 1 ? '' : 's'} on p. ${safePage}.`,
    };
  } catch (err) {
    return {
      ok: false,
      support,
      pageNumber: safePage,
      blocks: [],
      positioned: null,
      text: '',
      wordsDetected: 0,
      reason: 'error',
      message: err instanceof Error ? err.message : `OCR failed on page ${safePage}.`,
    };
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
    page.cleanup();
  }
}
