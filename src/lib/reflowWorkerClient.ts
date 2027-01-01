/**
 * Client wrapper for the dedicated Reflow Layout Web Worker.
 * Lazily spawns the worker when Reflow runs in a browser/WebView and falls back
 * transparently to synchronous in-process execution in Node tests or if Workers
 * are unavailable/crash.
 */

import type {
  buildReflowBlocksFromPositionedPage,
  classifyAndMergeVisualRegions,
  extractShadedBoxesFromVectors,
  ReflowBlock,
} from './pdfReflowEngine';
import type {
  ReflowWorkerMethod,
  ReflowWorkerRequest,
  ReflowWorkerResponse,
} from '../workers/reflowWorker';

type VisualLayoutInput = {
  page: Parameters<typeof extractShadedBoxesFromVectors>[0]['page'];
  rasterRects: Parameters<typeof classifyAndMergeVisualRegions>[0]['rasterRects'];
  vectorPrimitives: Parameters<typeof extractShadedBoxesFromVectors>[0]['vectorPrimitives'];
  skipVisualRegions: boolean;
};

type VisualLayoutResult = {
  shadedBoxes: ReturnType<typeof extractShadedBoxesFromVectors>;
  visualRegions: ReturnType<typeof classifyAndMergeVisualRegions>;
};

let worker: Worker | null = null;
let workerDisabled = false;
let nextId = 1;
const pending = new Map<
  number,
  { resolve: (val: unknown) => void; reject: (err: Error) => void }
>();

function rejectAllPending(reason: Error): void {
  for (const entry of pending.values()) {
    entry.reject(reason);
  }
  pending.clear();
}

function getOrCreateWorker(): Worker | null {
  if (workerDisabled || typeof Worker === 'undefined') return null;
  if (worker) return worker;

  try {
    const w = new Worker(new URL('../workers/reflowWorker.ts', import.meta.url), {
      type: 'module',
    });
    w.onmessage = (event: MessageEvent<ReflowWorkerResponse>) => {
      const msg = event.data;
      if (!msg || typeof msg.id !== 'number') return;
      const entry = pending.get(msg.id);
      if (!entry) return;
      pending.delete(msg.id);
      if (msg.type === 'result') {
        entry.resolve(msg.result);
      } else {
        entry.reject(new Error(msg.error || 'Reflow worker RPC failed'));
      }
    };
    w.onerror = () => {
      rejectAllPending(new Error('Reflow worker terminated unexpectedly'));
      terminateReflowWorker();
      workerDisabled = true;
    };
    worker = w;
    return worker;
  } catch {
    workerDisabled = true;
    return null;
  }
}

export function terminateReflowWorker(): void {
  if (worker) {
    try {
      worker.terminate();
    } catch {
      // ignore
    }
    worker = null;
  }
  if (pending.size > 0) {
    rejectAllPending(new Error('Reflow worker terminated'));
  }
}

function runInWorker<T>(
  method: ReflowWorkerMethod,
  payload: unknown,
  timeoutMs = 15_000
): Promise<T> {
  const w = getOrCreateWorker();
  if (!w) {
    return Promise.reject(new Error('Reflow worker unavailable'));
  }
  const id = nextId++;
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      pending.delete(id);
      reject(new Error(`Reflow worker RPC "${method}" timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    pending.set(id, {
      resolve: (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(val as T);
      },
      reject: (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      },
    });
    const req: ReflowWorkerRequest = { id, method, payload };
    try {
      w.postMessage(req);
    } catch (err) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        pending.delete(id);
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    }
  });
}

async function analyzeVisualLayoutFallback(input: VisualLayoutInput): Promise<VisualLayoutResult> {
  const { extractShadedBoxesFromVectors, classifyAndMergeVisualRegions } = await import('./pdfReflowEngine');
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
  return { shadedBoxes, visualRegions };
}

export async function analyzeVisualLayoutOffThread(
  input: VisualLayoutInput
): Promise<VisualLayoutResult> {
  if (getOrCreateWorker()) {
    try {
      return await runInWorker<VisualLayoutResult>('analyzeVisualLayout', input);
    } catch {
      // Use the same local fallback as WebViews without Workers.
    }
  }
  return analyzeVisualLayoutFallback(input);
}

export async function buildReflowBlocksOffThread(
  positioned: Parameters<typeof buildReflowBlocksFromPositionedPage>[0],
  figures: Parameters<typeof buildReflowBlocksFromPositionedPage>[1] = [],
  options?: Parameters<typeof buildReflowBlocksFromPositionedPage>[2]
): Promise<ReflowBlock[]> {
  if (getOrCreateWorker()) {
    try {
      return await runInWorker<ReflowBlock[]>('buildReflowBlocks', {
        positioned,
        figures,
        options,
      });
    } catch {
      // Load the main-thread engine only when the worker cannot serve this request.
    }
  }
  const { buildReflowBlocksFromPositionedPage } = await import('./pdfReflowEngine');
  return buildReflowBlocksFromPositionedPage(positioned, figures, options);
}
