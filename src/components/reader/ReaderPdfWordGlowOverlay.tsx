import React, { useEffect, useMemo, useRef } from 'react';
import type { ReaderPaperMode } from '../../types/vade';
import type { IndexedPdfWord } from '../../lib/pdfWordSelection';
import type { WordHighlightStyle } from '../../lib/speechPreferences';
import {
  getWordGlowThemeSpec,
  resolveReadableWordRange,
  resolveSentenceWordRange,
  type PacerChunkSize,
} from '../../lib/bionicReading';
import {
  usePacerPageWordIndex,
  type PacerCursorStore,
} from '../../lib/pacerCursorStore';
import type { PageViewportMetrics } from './ReaderAnnotationLayer';

interface ReaderPdfWordGlowOverlayProps {
  pageViewport: PageViewportMetrics;
  words: IndexedPdfWord[];
  activeWordIndex?: number | null;
  pacerCursorStore?: PacerCursorStore;
  pageNumber?: number;
  enabled?: boolean;
  chunkSize: PacerChunkSize;
  paperMode: ReaderPaperMode;
  highlightStyle?: WordHighlightStyle;
  sentenceTrack?: boolean;
}

interface PdfLineBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lineIndex: number;
  column: number;
}

function mergeWordsToPdfLineBoxes(
  words: IndexedPdfWord[],
  indices: ReadonlyArray<number>
): PdfLineBox[] {
  const boxes: PdfLineBox[] = [];
  for (const idx of indices) {
    const w = words[idx];
    if (!w) continue;
    const last = boxes[boxes.length - 1];
    if (last && last.lineIndex === w.lineIndex && last.column === w.column) {
      last.x1 = Math.min(last.x1, w.x1);
      last.y1 = Math.min(last.y1, w.y1);
      last.x2 = Math.max(last.x2, w.x2);
      last.y2 = Math.max(last.y2, w.y2);
    } else {
      boxes.push({
        x1: w.x1,
        y1: w.y1,
        x2: w.x2,
        y2: w.y2,
        lineIndex: w.lineIndex,
        column: w.column,
      });
    }
  }
  return boxes;
}

const PDF_GLIDE_TRANSITION =
  'x 110ms cubic-bezier(0.22, 1, 0.36, 1), width 110ms cubic-bezier(0.22, 1, 0.36, 1), y 110ms ease-out, height 110ms ease-out';

/**
 * Dual-layer SVG Word Tracking overlay rendered over PDF pages in Vertical Scroll,
 * Horizontal Page Flip, and Two-Page Spread views:
 * - Soft sentence context ribbon underneath (when `sentenceTrack` is enabled)
 * - Smoothly gliding active track (`pill`, `underline`, or `contrast`) that morphs
 *   along the same line and snaps cleanly on line wraps without fuzzy halo blur
 * - Uses `mix-blend-mode: multiply` on light paper so PDF ink stays razor-sharp
 */
export const ReaderPdfWordGlowOverlay: React.FC<ReaderPdfWordGlowOverlayProps> = React.memo(
  ({
    pageViewport,
    words,
    activeWordIndex: activeWordIndexProp = null,
    pacerCursorStore,
    pageNumber,
    enabled = true,
    chunkSize,
    paperMode,
    highlightStyle = 'pill',
    sentenceTrack = true,
  }) => {
    const resolvedActiveWordIndex = usePacerPageWordIndex(
      pacerCursorStore,
      pageNumber,
      enabled,
      activeWordIndexProp
    );

    const prevLineKeyRef = useRef<string | null>(null);

    const { glowBoxes, sentenceBoxes } = useMemo(() => {
      if (!enabled || resolvedActiveWordIndex === null || words.length === 0) {
        return { glowBoxes: [] as PdfLineBox[], sentenceBoxes: [] as PdfLineBox[] };
      }
      const activeIndices = resolveReadableWordRange(
        words,
        resolvedActiveWordIndex,
        chunkSize
      );
      const nextGlowBoxes = mergeWordsToPdfLineBoxes(words, activeIndices);
      const nextSentenceIndices = sentenceTrack
        ? resolveSentenceWordRange(words, resolvedActiveWordIndex)
        : [];
      const nextSentenceBoxes = mergeWordsToPdfLineBoxes(words, nextSentenceIndices);
      return {
        glowBoxes: nextGlowBoxes,
        sentenceBoxes: nextSentenceBoxes,
      };
    }, [enabled, words, resolvedActiveWordIndex, chunkSize, sentenceTrack]);

    const leadLineKey =
      glowBoxes.length > 0 ? `${glowBoxes[0].lineIndex}_${glowBoxes[0].column}` : null;
    const canGlidePrimary =
      leadLineKey !== null && prevLineKeyRef.current === leadLineKey;

    useEffect(() => {
      prevLineKeyRef.current = leadLineKey;
    }, [leadLineKey]);

    if (glowBoxes.length === 0) return null;

    const spec = getWordGlowThemeSpec(paperMode, highlightStyle);
    const padX = 2.2;
    const padY = 1.0;
    const sentPadX = 1.8;
    const sentPadY = 0.8;

    return (
      <svg
        data-testid="pdf-word-glow-overlay"
        data-paper-mode={paperMode}
        data-highlight-style={highlightStyle}
        aria-hidden="true"
        viewBox={`0 0 ${pageViewport.width} ${pageViewport.height}`}
        style={{
          mixBlendMode: spec.blendMode,
        }}
        className="vade-pdf-word-glow-svg pointer-events-none select-none absolute inset-0 w-full h-full z-15 overflow-visible"
      >
        {sentenceBoxes.map((b, i) => {
          const left = b.x1 * pageViewport.scale - sentPadX;
          const top = (pageViewport.pdfHeight - b.y2) * pageViewport.scale - sentPadY;
          const width = Math.max(6, (b.x2 - b.x1) * pageViewport.scale + sentPadX * 2);
          const height = Math.max(8, (b.y2 - b.y1) * pageViewport.scale + sentPadY * 2);
          return (
            <rect
              key={`sent_${b.lineIndex}_${i}`}
              data-testid="pdf-word-sentence-rect"
              x={left.toFixed(1)}
              y={top.toFixed(1)}
              width={width.toFixed(1)}
              height={height.toFixed(1)}
              rx={spec.isEink ? 2 : 4}
              fill={spec.sentenceFillRgba}
              stroke="none"
            />
          );
        })}

        {glowBoxes.map((b, i) => {
          const left = b.x1 * pageViewport.scale - (highlightStyle === 'underline' ? 0.5 : padX);
          const top = (pageViewport.pdfHeight - b.y2) * pageViewport.scale - padY;
          const width = Math.max(
            6,
            (b.x2 - b.x1) * pageViewport.scale +
              (highlightStyle === 'underline' ? 1 : padX * 2)
          );
          const height = Math.max(9, (b.y2 - b.y1) * pageViewport.scale + padY * 2);
          const shouldGlide = !spec.isEink && i === 0 && canGlidePrimary;

          if (highlightStyle === 'underline') {
            const underlineY = (pageViewport.pdfHeight - b.y1) * pageViewport.scale + 0.5;
            return (
              <rect
                key={`active_${i}`}
                data-testid="pdf-word-glow-rect"
                className="vade-pdf-word-glow-rect"
                x={left.toFixed(1)}
                y={underlineY.toFixed(1)}
                width={width.toFixed(1)}
                height={spec.underlineHeightPx.toFixed(1)}
                rx={spec.isEink ? 0.5 : 1.5}
                fill={spec.underlineColor}
                stroke="none"
                style={
                  shouldGlide
                    ? { transition: PDF_GLIDE_TRANSITION }
                    : { transition: 'none' }
                }
              />
            );
          }

          return (
            <rect
              key={`active_${i}`}
              data-testid="pdf-word-glow-rect"
              className="vade-pdf-word-glow-rect"
              x={left.toFixed(1)}
              y={top.toFixed(1)}
              width={width.toFixed(1)}
              height={height.toFixed(1)}
              rx={spec.isEink ? 2 : 5}
              fill={spec.fillRgba}
              stroke={spec.strokeWidthPx > 0 ? spec.strokeColor : 'none'}
              strokeWidth={spec.strokeWidthPx}
              style={
                shouldGlide
                  ? { transition: PDF_GLIDE_TRANSITION }
                  : { transition: 'none' }
              }
            />
          );
        })}
      </svg>
    );
  }
);
