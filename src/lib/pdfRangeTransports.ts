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
  onFailure?: (reason: unknown) => void;

  constructor(blob: Blob) {
    super(blob.size, null);
    this.blob = blob;
  }

  override abort(): void {
    this.closed = true;
    super.abort();
  }

  override requestDataRange(begin: number, end: number): void {
    if (this.closed) return;
    const safeBegin = Math.max(0, begin);
    const safeEnd = Math.min(this.blob.size, end);
    this.blob
      .slice(safeBegin, safeEnd)
      .arrayBuffer()
      .then((buf) => {
        if (!this.closed) {
          if (buf.byteLength !== safeEnd - safeBegin) throw new Error('Incomplete local PDF range.');
          this.onDataRange(safeBegin, new Uint8Array(buf));
        }
      })
      .catch((err) => {
        if (!this.closed) {
          this.abort();
          this.onFailure?.(err);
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

// PDF.js does not reject a pending load when the backing range transport aborts.
// Race failures explicitly and dispose the worker even after the initial open.
async function managePdfTask(
  task: ReturnType<typeof pdfjsLib.getDocument>,
  transport?: BlobRangeTransport | SafRangeTransport,
  signal?: AbortSignal
): Promise<OpenedPdfHandle> {
  let rejectLoad!: (err: unknown) => void;
  const failure = new Promise<never>((_, reject) => { rejectLoad = reject; });
  let cleanup: Promise<void> | undefined;
  const destroy = () => {
    if (cleanup) return cleanup;
    signal?.removeEventListener('abort', onAbort);
    transport?.abort();
    cleanup = safeDestroyPdfHandle(task, 2_000);
    return cleanup;
  };
  const fail = (reason: unknown) => {
    rejectLoad(reason);
    void destroy();
  };
  const onAbort = () => fail(signal?.reason ?? new DOMException('PDF open cancelled', 'AbortError'));
  if (transport) transport.onFailure = fail;
  signal?.addEventListener('abort', onAbort, { once: true });
  if (signal?.aborted) onAbort();
  try {
    const pdfDoc = await Promise.race([failure, task.promise]);
    return { pdfDoc, destroy };
  } catch (err) {
    void destroy();
    throw err;
  }
}

export async function openPdfDocumentFromBlob(blob: Blob, signal?: AbortSignal): Promise<OpenedPdfHandle> {
  signal?.throwIfAborted();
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
    return managePdfTask(task, transport, signal);
  }

  const buffer = await blob.arrayBuffer();
  signal?.throwIfAborted();
  const task = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    fontExtraProperties: true,
  });
  return managePdfTask(task, undefined, signal);
}

/**
 * Custom PDF.js range transport backed directly by an Android SAF content:// URI
 * via Capacitor's SafPdf native plugin. Supports cooperative cancel groups so
 * aborting an index or abbreviation scan immediately frees queued SAF threads.
 */
export class SafRangeTransport extends pdfjsLib.PDFDataRangeTransport {
  onFailure?: (reason: unknown) => void;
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
    if (this.closed) return;
    const safeBegin = Math.max(0, begin);
    const length = Math.max(0, Math.min(this.length, end) - safeBegin);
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
          // PDF.js may combine adjacent chunks into one request larger than the bridge ceiling.
          const output = new Uint8Array(length);
          for (let offset = 0; offset < length;) {
            if (this.closed) throw new Error('Transport closed');
            const size = Math.min(4 * 1024 * 1024, length - offset);
            const bytes = await withTimeout(
              readPdfRangeFromNativeSaf(this.uri, safeBegin + offset, size, this.cancelGroup),
              20_000,
              'Android SAF byte-range read timed out'
            );
            if (bytes.byteLength !== size) throw new Error('Incomplete Android PDF range. Relink the document.');
            output.set(bytes, offset);
            offset += size;
          }
          return output;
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
      .catch((err) => {
        if (!this.closed) {
          this.abort();
          this.onFailure?.(err);
        }
      });
  }
}

export async function openPdfDocumentFromSafUri(
  uri: string,
  fileSizeBytes: number,
  options?: { rangeChunkSize?: number; signal?: AbortSignal }
): Promise<OpenedPdfHandle> {
  options?.signal?.throwIfAborted();
  if (!Number.isSafeInteger(fileSizeBytes) || fileSizeBytes <= 0) throw new Error('Invalid PDF size.');
  const transport = new SafRangeTransport(uri, fileSizeBytes);
  const defaultChunkSize = fileSizeBytes >= 50 * 1024 * 1024 ? 512 * 1024 : 256 * 1024;
  const chunkSize = Math.max(
    128 * 1024,
    Math.min(1024 * 1024, options?.rangeChunkSize ?? defaultChunkSize)
  );

  const task = pdfjsLib.getDocument({
    range: transport,
    rangeChunkSize: chunkSize,
    disableAutoFetch: true,
    disableStream: true,
    fontExtraProperties: true,
  });
  return managePdfTask(task, transport, options?.signal);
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
  const controller = new AbortController();
  const abort = () => controller.abort(options?.signal?.reason);
  options?.signal?.throwIfAborted();
  options?.signal?.addEventListener('abort', abort, { once: true });
  const detach = () => options?.signal?.removeEventListener('abort', abort);
  const openPromise =
    source instanceof Blob
      ? openPdfDocumentFromBlob(source, controller.signal)
      : openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes, { ...options, signal: controller.signal });

  try {
    const opened = await withTimeout(openPromise, timeoutMs, timeoutMessage);
    return { pdfDoc: opened.pdfDoc, destroy: () => { detach(); return opened.destroy(); } };
  } catch (err) {
    detach();
    controller.abort(err);
    throw err;
  }
}
