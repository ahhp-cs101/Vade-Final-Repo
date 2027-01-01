import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type { HighlightColor, PdfAnnotation, PdfRect } from '../types/vade';
import {
  formatPdfLinkLabel,
  normalizeNamedAction,
  parsePdfDestArray,
  sanitizeExternalLinkUrl,
  type PdfInternalLink,
} from './pdfInternalLinks';
import {
  rawPdfPointToCanonical,
  rawPdfQuadToCanonical,
  rawPdfRectToCanonical,
} from './pdfCoordinateTransform';

function mapRgbToHighlightColor(c?: number[] | Uint8ClampedArray): HighlightColor {
  if (!c || c.length < 3) return 'amber';
  const r = c[0] > 1 ? c[0] / 255 : c[0];
  const g = c[1] > 1 ? c[1] / 255 : c[1];
  const b = c[2] > 1 ? c[2] / 255 : c[2];

  const palette: { key: HighlightColor; rgb: [number, number, number] }[] = [
    { key: 'amber', rgb: [0.97, 0.85, 0.30] },
    { key: 'sage', rgb: [0.49, 0.88, 0.71] },
    { key: 'slate', rgb: [0.49, 0.77, 0.97] },
    { key: 'rose', rgb: [0.99, 0.64, 0.69] },
    { key: 'violet', rgb: [0.77, 0.71, 0.99] },
    { key: 'peach', rgb: [0.99, 0.73, 0.45] },
  ];

  let best: HighlightColor = 'amber';
  let bestDist = Infinity;
  for (const entry of palette) {
    const dr = r - entry.rgb[0];
    const dg = g - entry.rgb[1];
    const db = b - entry.rgb[2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = entry.key;
    }
  }
  return best;
}

/**
 * Extracts pre-existing standard PDF /Highlight, /Underline, /Ink, and /Text annotations already
 * embedded inside the user's PDF file (e.g., created in Xodo, Preview, or Adobe)
 * so they appear visibly inside Vade without duplicating them.
 */
export async function readEmbeddedPdfAnnotations(
  page: PDFPageProxy,
  bookId: string,
  pageNumber: number
): Promise<PdfAnnotation[]> {
  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const rawAnnots = await page.getAnnotations();
    const out: PdfAnnotation[] = [];

    for (let i = 0; i < rawAnnots.length; i++) {
      const a = rawAnnots[i] as {
        subtype?: string;
        rect?: number[];
        quadPoints?: Float32Array | number[];
        inkLists?: (Float32Array | number[])[];
        borderStyle?: { width?: number };
        color?: Uint8ClampedArray | number[];
        contentsObj?: { str?: string };
        contents?: string;
        id?: string;
      };

      if (
        a.subtype !== 'Highlight' &&
        a.subtype !== 'Underline' &&
        a.subtype !== 'Ink' &&
        a.subtype !== 'Text'
      ) {
        continue;
      }

      const rects: PdfRect[] = [];
      if (a.quadPoints && a.quadPoints.length >= 8) {
        for (let q = 0; q + 7 < a.quadPoints.length; q += 8) {
          rects.push(rawPdfQuadToCanonical(baseViewport, a.quadPoints, q));
        }
      } else if (a.rect && a.rect.length === 4) {
        rects.push(rawPdfRectToCanonical(baseViewport, a.rect));
      }

      let strokes: { x: number; y: number }[][] | undefined;
      if (a.subtype === 'Ink' && Array.isArray(a.inkLists) && a.inkLists.length > 0) {
        strokes = a.inkLists
          .map((list) => {
            const pts: { x: number; y: number }[] = [];
            for (let k = 0; k + 1 < list.length; k += 2) {
              pts.push(
                rawPdfPointToCanonical(baseViewport, Number(list[k]), Number(list[k + 1]))
              );
            }
            return pts;
          })
          .filter((s) => s.length >= 2);
        if (strokes.length === 0) continue;
      }

      if (rects.length === 0 && (!strokes || strokes.length === 0)) continue;

      const noteText = a.contentsObj?.str || a.contents || undefined;
      const kind: PdfAnnotation['kind'] =
        a.subtype === 'Text'
          ? 'note'
          : a.subtype === 'Underline'
          ? 'underline'
          : a.subtype === 'Ink'
          ? 'ink'
          : 'highlight';

      out.push({
        id: `pdf_${bookId}_p${pageNumber}_${a.id ?? i}`,
        bookId,
        pageNumber,
        kind,
        color: mapRgbToHighlightColor(a.color),
        rects,
        strokes,
        strokeWidth: a.borderStyle?.width ?? (kind === 'ink' ? 2.0 : undefined),
        noteText,
        createdAt: 0,
        syncedToPdf: true,
        source: 'imported_pdf',
      });
    }

    return out;
  } catch {
    return [];
  }
}

/**
 * Extracts clickable PDF /Link annotations (internal destinations, named actions, and
 * safe external URLs) from a page. Uses per-call memoization for destination strings
 * and page references so dense Table of Contents pages in 1,000+ page medical textbooks
 * resolve without redundant worker round-trips.
 */
export async function readPageInternalLinks(
  pdfDoc: PDFDocumentProxy,
  page: PDFPageProxy,
  pageNumber: number
): Promise<PdfInternalLink[]> {
  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const rawAnnots = await page.getAnnotations({ intent: 'display' });
    if (!Array.isArray(rawAnnots) || rawAnnots.length === 0) return [];

    const destStringCache = new Map<string, unknown>();
    const pageRefCache = new Map<string, number | null>();
    const totalPages = pdfDoc.numPages;

    const resolvePageIndex = async (ref: unknown): Promise<number | null> => {
      if (!ref || typeof ref !== 'object') return null;
      const r = ref as { num?: number; gen?: number };
      const cacheKey =
        typeof r.num === 'number' && typeof r.gen === 'number'
          ? `${r.num}_${r.gen}`
          : null;
      if (cacheKey && pageRefCache.has(cacheKey)) {
        return pageRefCache.get(cacheKey) ?? null;
      }
      try {
        const idx = await pdfDoc.getPageIndex(ref as Parameters<PDFDocumentProxy['getPageIndex']>[0]);
        if (cacheKey) pageRefCache.set(cacheKey, idx);
        return idx;
      } catch {
        if (cacheKey) pageRefCache.set(cacheKey, null);
        return null;
      }
    };

    const links: PdfInternalLink[] = [];

    for (let i = 0; i < rawAnnots.length; i++) {
      const a = rawAnnots[i] as {
        id?: string;
        subtype?: string;
        rect?: number[];
        dest?: string | unknown[];
        action?: string;
        url?: string;
        unsafeUrl?: string;
      };

      if (a.subtype !== 'Link') continue;
      if (!Array.isArray(a.rect) || a.rect.length !== 4) continue;
      const rawLinkRect: [number, number, number, number] = [
        Number(a.rect[0]),
        Number(a.rect[1]),
        Number(a.rect[2]),
        Number(a.rect[3]),
      ];
      if (!rawLinkRect.every((n) => Number.isFinite(n))) continue;
      const canonicalLinkRect = rawPdfRectToCanonical(baseViewport, rawLinkRect);
      const rect: [number, number, number, number] = [
        canonicalLinkRect.x1,
        canonicalLinkRect.y1,
        canonicalLinkRect.x2,
        canonicalLinkRect.y2,
      ];
      if (Math.abs(rect[2] - rect[0]) < 1 || Math.abs(rect[3] - rect[1]) < 1) continue;

      const linkId = `link_p${pageNumber}_${a.id ?? i}`;

      // 1. Internal PDF destination (named destination string OR explicit array)
      if (a.dest !== undefined && a.dest !== null) {
        let destArray: unknown = a.dest;
        if (typeof a.dest === 'string') {
          if (destStringCache.has(a.dest)) {
            destArray = destStringCache.get(a.dest);
          } else {
            try {
              destArray = await pdfDoc.getDestination(a.dest);
            } catch {
              destArray = null;
            }
            destStringCache.set(a.dest, destArray);
          }
        }

        const parsed = await parsePdfDestArray(destArray, resolvePageIndex, {
          totalPages,
        });
        if (parsed) {
          links.push({
            id: linkId,
            kind: 'internal',
            rect,
            targetPage: parsed.pageNumber,
            destTopPdfY: parsed.destTopPdfY,
            targetYFraction: parsed.targetYFraction,
            label: formatPdfLinkLabel({
              kind: 'internal',
              targetPage: parsed.pageNumber,
            }),
          });
          continue;
        }
      }

      // 2. Standard PDF Named Action (FirstPage, PrevPage, NextPage, LastPage, GoBack)
      const namedAction = normalizeNamedAction(a.action);
      if (namedAction) {
        links.push({
          id: linkId,
          kind: 'named_action',
          rect,
          namedAction,
          label: formatPdfLinkLabel({
            kind: 'named_action',
            namedAction,
          }),
        });
        continue;
      }

      // 3. Sanitized external URI (https:, http:, mailto: only)
      const safeUrl = sanitizeExternalLinkUrl(a.url ?? a.unsafeUrl);
      if (safeUrl) {
        links.push({
          id: linkId,
          kind: 'external',
          rect,
          url: safeUrl,
          label: formatPdfLinkLabel({
            kind: 'external',
            url: safeUrl,
          }),
        });
      }
    }

    return links;
  } catch {
    return [];
  }
}
