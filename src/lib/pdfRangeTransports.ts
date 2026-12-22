import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { cancelSafReadGroup, readPdfRangeFromNativeSaf } from './nativeSafBridge';
import { withTimeout } from './jobResilience';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

const STREAM_THRESHOLD_BYTES = 4 * 1024 * 1024; // Stream byte-ranges for PDFs > 4 MB (handles 400-500 MB safely)
const MAX_SAF_CACHED_CHUNKS = 16;

let safCancelGroupSeq = 0;

function createSafCancelGroupId(): string {
  safCancelGroupSeq = (safCancelGroupSeq + 1) % 1_000_000;
  return `saf_${Date.now()}_${safCancelGroupSeq}`;
}

/**
 * Custom PDF.js range transport backed directly by an IndexedDB/File Blob.
 * Allows opening 400-500 MB medical textbooks while loading only a few megabytes
 * into RAM (cross-reference table, outline tree, and active page).
 */
export class BlobRangeTransport extends pdfjsLib.PDFDataRangeTransport {
  private blob: Blob;
  private closed = false;

  constructor(blob: Blob) {
    super(blob.size, null);
    this.blob = blob;
  }

  override abort(): void {
    this.closed = true;
    super.abort();
  }

  override requestDataRange(begin: number, end: number): void {
    const safeBegin = Math.max(0, begin);
    const safeEnd = Math.min(this.blob.size, end);
    this.blob
      .slice(safeBegin, safeEnd)
      .arrayBuffer()
      .then((buf) => {
        if (!this.closed) {
          this.onDataRange(safeBegin, new Uint8Array(buf));
        }
      })
      .catch(() => {
        if (!this.closed) {
          this.abort();
        }
      });
  }
}

export interface OpenedPdfHandle {
  pdfDoc: PDFDocumentProxy;
  destroy: () => Promise<void>;
}

/**
 * Destroys a PDF.js handle with a strict timeout so a stalled worker or aborted
 * range transport can never deadlock recycling, retry loops, or `finally` blocks.
 */
export async function safeDestroyPdfHandle(
  handle: Pick<OpenedPdfHandle, 'destroy'> | null | undefined,
  timeoutMs = 4_000
): Promise<void> {
  if (!handle) return;
  try {
    await withTimeout(
      Promise.resolve().then(() => handle.destroy()),
      timeoutMs,
      'PDF handle destroy timed out'
    );
  } catch {
    // Swallow timeout/destroy errors so cleanup always terminates
  }
}

export async function safeCleanupPdfDoc(
  pdfDoc: PDFDocumentProxy | null | undefined,
  timeoutMs = 3_000
): Promise<void> {
  if (!pdfDoc || typeof pdfDoc.cleanup !== 'function') return;
  try {
    await withTimeout(
      Promise.resolve().then(() => pdfDoc.cleanup()),
      timeoutMs,
      'PDF document cleanup timed out'
    );
  } catch {
    // Non-fatal cache cleanup timeout
  }
}

export async function openPdfDocumentFromBlob(blob: Blob): Promise<OpenedPdfHandle> {
  if (blob.size > STREAM_THRESHOLD_BYTES) {
    const transport = new BlobRangeTransport(blob);
    const chunkSize = blob.size >= 50 * 1024 * 1024 ? 512 * 1024 : 256 * 1024;
    const task = pdfjsLib.getDocument({
      range: transport,
      rangeChunkSize: chunkSize,
      disableAutoFetch: true,
      disableStream: true,
      fontExtraProperties: true,
    });
    try {
      const pdfDoc = await task.promise;
      return { pdfDoc, destroy: () => task.destroy() };
    } catch (err) {
      await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2_000);
      throw err;
    }
  }

  const buffer = await blob.arrayBuffer();
  const task = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    fontExtraProperties: true,
  });
  try {
    const pdfDoc = await task.promise;
    return { pdfDoc, destroy: () => task.destroy() };
  } catch (err) {
    await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2_000);
    throw err;
  }
}

/**
 * Custom PDF.js range transport backed directly by an Android SAF content:// URI
 * via Capacitor's SafPdf native plugin. Supports cooperative cancel groups so
 * aborting an index or abbreviation scan immediately frees queued SAF threads.
 */
export class SafRangeTransport extends pdfjsLib.PDFDataRangeTransport {
  private uri: string;
  readonly cancelGroup: string;
  private closed = false;
  private chunkCache = new Map<string, Uint8Array>();
  private inFlight = new Map<string, Promise<Uint8Array>>();

  constructor(uri: string, fileSizeBytes: number, cancelGroup?: string) {
    super(fileSizeBytes, null);
    this.uri = uri;
    this.cancelGroup = cancelGroup ?? createSafCancelGroupId();
  }

  override abort(): void {
    if (!this.closed) {
      this.closed = true;
      this.chunkCache.clear();
      this.inFlight.clear();
      void cancelSafReadGroup(this.cancelGroup);
    }
    super.abort();
  }

  override requestDataRange(begin: number, end: number): void {
    const safeBegin = Math.max(0, begin);
    const length = Math.max(0, end - safeBegin);
    if (length === 0) {
      if (!this.closed) {
        this.onDataRange(safeBegin, new Uint8Array(0));
      }
      return;
    }

    const cacheKey = `${safeBegin}:${length}`;
    const cached = this.chunkCache.get(cacheKey);
    if (cached) {
      // Promote to MRU
      this.chunkCache.delete(cacheKey);
      this.chunkCache.set(cacheKey, cached);
      if (!this.closed) {
        // Pass a copy because PDF.js transfers the ArrayBuffer to its worker thread
        this.onDataRange(safeBegin, cached.slice());
      }
      return;
    }

    const readWithRetry = async (): Promise<Uint8Array> => {
      let lastErr: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        if (this.closed) throw new Error('Transport closed');
        try {
          return await withTimeout(
            readPdfRangeFromNativeSaf(this.uri, safeBegin, length, this.cancelGroup),
            20_000,
            'Android SAF byte-range read timed out'
          );
        } catch (err) {
          lastErr = err;
          if (this.closed || attempt === 1) break;
          await new Promise((r) => setTimeout(r, 150));
        }
      }
      throw lastErr;
    };

    let pending = this.inFlight.get(cacheKey);
    if (!pending) {
      pending = readWithRetry().finally(() => {
        this.inFlight.delete(cacheKey);
      });
      this.inFlight.set(cacheKey, pending);
    }

    pending
      .then((chunk) => {
        if (this.closed) return;
        if (
          !this.chunkCache.has(cacheKey) &&
          chunk.byteLength > 0 &&
          chunk.byteLength <= 1024 * 1024
        ) {
          this.chunkCache.set(cacheKey, chunk);
          while (this.chunkCache.size > MAX_SAF_CACHED_CHUNKS) {
            const oldestKey = this.chunkCache.keys().next().value;
            if (oldestKey === undefined) break;
            this.chunkCache.delete(oldestKey);
          }
        }
        // Pass a copy so PDF.js worker transfer never detaches our cached buffer
        this.onDataRange(safeBegin, chunk.slice());
      })
      .catch(() => {
        if (!this.closed) {
          this.abort();
        }
      });
  }
}

export async function openPdfDocumentFromSafUri(
  uri: string,
  fileSizeBytes: number,
  options?: { rangeChunkSize?: number; signal?: AbortSignal }
): Promise<OpenedPdfHandle> {
  const transport = new SafRangeTransport(uri, fileSizeBytes);
  const defaultChunkSize = fileSizeBytes >= 50 * 1024 * 1024 ? 512 * 1024 : 256 * 1024;
  const chunkSize = Math.max(
    128 * 1024,
    Math.min(1024 * 1024, options?.rangeChunkSize ?? defaultChunkSize)
  );

  const onAbort = () => {
    transport.abort();
  };
  if (options?.signal) {
    if (options.signal.aborted) {
      transport.abort();
    } else {
      options.signal.addEventListener('abort', onAbort, { once: true });
    }
  }

  const detachAbort = () => {
    options?.signal?.removeEventListener('abort', onAbort);
  };

  const task = pdfjsLib.getDocument({
    range: transport,
    rangeChunkSize: chunkSize,
    disableAutoFetch: true,
    disableStream: true,
    fontExtraProperties: true,
  });
  try {
    const pdfDoc = await task.promise;
    return {
      pdfDoc,
      destroy: async () => {
        detachAbort();
        transport.abort();
        await task.destroy();
      },
    };
  } catch (err) {
    detachAbort();
    transport.abort();
    await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2_000);
    throw err;
  }
}

/**
 * Opens a Blob or SAF PDF source with a strict timeout and destroys any late-resolving
 * handle if the timeout wins so worker tasks and SAF transports never leak.
 */
export async function openPdfSourceWithTimeout(
  source: Blob | { safUri: string; fileSizeBytes: number },
  timeoutMs: number,
  timeoutMessage: string,
  options?: { rangeChunkSize?: number; signal?: AbortSignal }
): Promise<OpenedPdfHandle> {
  let timedOut = false;
  const openPromise = (
    source instanceof Blob
      ? openPdfDocumentFromBlob(source)
      : openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes, options)
  ).then((opened) => {
    if (timedOut) {
      void safeDestroyPdfHandle(opened, 2_000);
    }
    return opened;
  });

  try {
    return await withTimeout(openPromise, timeoutMs, timeoutMessage);
  } catch (err) {
    timedOut = true;
    throw err;
  }
}
