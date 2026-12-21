/**
 * Dedicated Reflow Layout Web Worker (Off Main UI Thread).
 * Runs CPU-heavy PDF reflow reconstruction (shaded boxes, equation detection,
 * vector table/diagram clustering, multi-column gutter detection, and block
 * building) on a background thread so fast chapter scrolling, pinch-zoom, and
 * TTS follow-along stay silky smooth.
 */

import '../polyfills';
import {
  buildReflowBlocksFromPositionedPage,
  classifyAndMergeVisualRegions,
  extractShadedBoxesFromVectors,
} from '../lib/pdfReflowEngine';

export type ReflowWorkerMethod =
  | 'analyzeVisualLayout'
  | 'buildReflowBlocks';

export interface ReflowWorkerRequest {
  id: number;
  method: ReflowWorkerMethod;
  payload: unknown;
}

export interface ReflowWorkerResponse {
  id: number;
  type: 'result' | 'error';
  result?: unknown;
  error?: string;
}

type AnalyzeVisualLayoutInput = {
  page: Parameters<typeof extractShadedBoxesFromVectors>[0]['page'];
  rasterRects: Parameters<typeof classifyAndMergeVisualRegions>[0]['rasterRects'];
  vectorPrimitives: Parameters<typeof extractShadedBoxesFromVectors>[0]['vectorPrimitives'];
  skipVisualRegions: boolean;
};

type BuildReflowBlocksInput = {
  positioned: Parameters<typeof buildReflowBlocksFromPositionedPage>[0];
  figures: Parameters<typeof buildReflowBlocksFromPositionedPage>[1];
  options?: Parameters<typeof buildReflowBlocksFromPositionedPage>[2];
};

self.onmessage = (event: MessageEvent<ReflowWorkerRequest>) => {
  const req = event.data;
  if (!req || typeof req.id !== 'number') return;

  try {
    let result: unknown;
    switch (req.method) {
      case 'analyzeVisualLayout': {
        const input = req.payload as AnalyzeVisualLayoutInput;
        const shadedBoxes = extractShadedBoxesFromVectors({
          page: input.page,
          vectorPrimitives: input.vectorPrimitives,
        });
        const visualRegions = input.skipVisualRegions
          ? []
          : classifyAndMergeVisualRegions({
              page: input.page,
              rasterRects: input.rasterRects,
              vectorPrimitives: input.vectorPrimitives,
            });
        result = { shadedBoxes, visualRegions };
        break;
      }
      case 'buildReflowBlocks': {
        const input = req.payload as BuildReflowBlocksInput;
        result = buildReflowBlocksFromPositionedPage(
          input.positioned,
          input.figures,
          input.options
        );
        break;
      }
      default:
        throw new Error(`Unknown reflow worker method: ${String(req.method)}`);
    }

    const msg: ReflowWorkerResponse = { id: req.id, type: 'result', result };
    self.postMessage(msg);
  } catch (err) {
    const msg: ReflowWorkerResponse = {
      id: req.id,
      type: 'error',
      error: err instanceof Error ? err.message : String(err),
    };
    self.postMessage(msg);
  }
};
