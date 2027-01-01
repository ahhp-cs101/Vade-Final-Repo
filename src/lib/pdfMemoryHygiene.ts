import { releaseMuPdfModuleCache } from './anchorGuidedMupdf';
import { isNativeAndroid } from './nativeSafBridge';
import { sharedPdfDocumentPool } from './pdfDocumentPool';

export interface PdfMemoryHygieneDeps {
  getActiveBookId: () => string | null;
  releaseInactiveBooks?: (keepBookId: string | null) => Promise<void> | void;
  clearActiveBitmaps?: (bookId: string) => void;
  releaseMuPdf?: () => void;
  terminateReflow?: () => void;
  isAndroid?: () => boolean;
}

/**
 * Releases unneeded PDF handles, cached bitmaps, MuPDF module wrappers, and
 * background worker memory when the app enters background or closes.
 */
export async function runPdfMemoryTrim(
  reason: 'hidden' | 'pagehide',
  deps: PdfMemoryHygieneDeps
): Promise<void> {
  const activeBookId = deps.getActiveBookId();
  const releaseInactive =
    deps.releaseInactiveBooks ?? ((id) => sharedPdfDocumentPool.releaseInactive(id));
  const clearBitmaps =
    deps.clearActiveBitmaps ?? ((id) => sharedPdfDocumentPool.clearBitmapsForBook(id));
  const releaseMuPdf = deps.releaseMuPdf ?? releaseMuPdfModuleCache;
  const android = deps.isAndroid ? deps.isAndroid() : isNativeAndroid();

  await releaseInactive(reason === 'pagehide' ? null : activeBookId);

  if (activeBookId && (reason === 'pagehide' || android)) {
    clearBitmaps(activeBookId);
  }

  releaseMuPdf();

  if (reason === 'pagehide' || !activeBookId) {
    if (deps.terminateReflow) {
      deps.terminateReflow();
    } else {
      await import('./reflowWorkerClient')
        .then((m) => m.terminateReflowWorker())
        .catch(() => {});
    }
  }
}

/**
 * Installs `visibilitychange` and `pagehide` listeners to proactively shed PDF
 * and WASM memory pressure on mobile browsers and Capacitor Android WebViews.
 */
export function installPdfMemoryHygieneListeners(
  getActiveBookId: () => string | null
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const onVisibilityChange = () => {
    if (document.hidden) {
      void runPdfMemoryTrim('hidden', { getActiveBookId });
    }
  };

  const onPageHide = () => {
    void runPdfMemoryTrim('pagehide', { getActiveBookId });
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);

  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', onPageHide);
  };
}
