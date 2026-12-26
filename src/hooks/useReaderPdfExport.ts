import { useState } from 'react';
import type { TextbookMeta, PdfAnnotation, JobAlertItem } from '../types/vade';
import { getPdfBlob } from '../lib/vadeStorage';
import {
  isNativeAndroid, readFullPdfBytesFromNativeSaf, writePdfBytesInPlaceToNativeSaf,
} from '../lib/nativeSafBridge';

export function useReaderPdfExport({
  book, annotations, onMarkAnnotationsSynced, setShowSaveSheet, flashNotice, onJobError,
}: {
  book: TextbookMeta;
  annotations: PdfAnnotation[];
  onMarkAnnotationsSynced: (source: TextbookMeta, output: Blob | number, embedded: PdfAnnotation[]) => Promise<void>;
  setShowSaveSheet: (show: boolean) => void;
  flashNotice: (message: string) => void;
  onJobError?: (alert: JobAlertItem) => void;
}) {
  const [saveBusy, setSaveBusy] = useState(false);

  // Real ISO 32000 PDF annotation embedding + Native Android SAF In-Place Overwrite (or Web Share / Download)
  const handleEmbedAndExportPdf = async () => {
    if (saveBusy) return;
    setSaveBusy(true);
    let providerSaved = false;
    try {
      const { embedAnnotationsIntoPdf } = await import('../lib/pdfAnnotationWriter');
      const useNativeSafWrite = isNativeAndroid() && Boolean(book.nativeSafUri);

      if (useNativeSafWrite && book.nativeSafUri) {
        const originalBytes = await readFullPdfBytesFromNativeSaf(
          book.nativeSafUri,
          book.fileSizeBytes
        );
        const { bytes: savedBytes, embeddedCount, embedded } = await embedAnnotationsIntoPdf(
          originalBytes,
          annotations
        );
        if (embeddedCount > 0) {
          await writePdfBytesInPlaceToNativeSaf(book.nativeSafUri, savedBytes, book.fileSizeBytes);
          providerSaved = true;
          await onMarkAnnotationsSynced(book, savedBytes.byteLength, embedded);
        }
        setShowSaveSheet(false);
        flashNotice(
          `Saved ${embeddedCount} ISO PDF annotation${embeddedCount === 1 ? '' : 's'} directly into ${book.fileName} on device storage`
        );
        return;
      }

      const blob = await getPdfBlob(book.id);
      if (!blob) throw new Error('Original PDF not found offline.');
      const originalBytes = new Uint8Array(await blob.arrayBuffer());
      const { bytes: savedBytes, embeddedCount, embedded } = await embedAnnotationsIntoPdf(
        originalBytes,
        annotations
      );

      const updatedBlob = new Blob([new Uint8Array(savedBytes)], { type: 'application/pdf' });
      if (embeddedCount > 0) await onMarkAnnotationsSynced(book, updatedBlob, embedded);

      const outFileName = book.fileName.toLowerCase().endsWith('.pdf')
        ? book.fileName
        : `${book.fileName}.pdf`;
      const pdfFile = new File([updatedBlob], outFileName, { type: 'application/pdf' });

      const triggerBlobDownload = (dlBlob: Blob, dlName: string) => {
        const url = URL.createObjectURL(dlBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = dlName;
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 15_000);
      };

      // Prefer native Android Share Sheet on OnePlus Ace 5 if supported, else standard download
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [pdfFile] })
      ) {
        try {
          await navigator.share({
            files: [pdfFile],
            title: book.title,
            text: `${embeddedCount} PDF annotations embedded by Vade`,
          });
        } catch {
          // User dismissed share sheet; still provide direct download fallback
          triggerBlobDownload(updatedBlob, outFileName);
        }
      } else {
        triggerBlobDownload(updatedBlob, outFileName);
      }

      setShowSaveSheet(false);
      flashNotice(
        embeddedCount > 0
          ? `Embedded ${embeddedCount} native PDF annotation${embeddedCount === 1 ? '' : 's'} into ${outFileName}`
          : `Exported annotated ${outFileName}`
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Memory limit reached — try XFDF export for 400+ MB files.';
      const title = providerSaved ? 'PDF saved, but the library update failed' : 'Could Not Save Annotated PDF';
      flashNotice(`${title}: ${msg}`);
      onJobError?.({
        id: `pdf-save-err-${Date.now()}`,
        title,
        summary: providerSaved
          ? 'Check the saved PDF before retrying. Repeating this export could duplicate annotations.'
          : `Vade could not embed annotations directly into "${book.fileName}".`,
        details: [msg, 'Tip: Use Export .XFDF Sidecar for very large (400+ MB) PDF textbooks.'],
        severity: 'error',
      });
    } finally {
      setSaveBusy(false);
    }
  };

  const handleExportXfdf = async () => {
    const { exportAnnotationsAsXfdf } = await import('../lib/pdfAnnotationWriter');
    const xfdf = exportAnnotationsAsXfdf(book.fileName, annotations);
    const blob = new Blob([xfdf], { type: 'application/vnd.adobe.xfdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.fileName.replace(/\.pdf$/i, '')}.xfdf`;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 15_000);
    setShowSaveSheet(false);
    flashNotice('Exported Xodo/Adobe .xfdf annotation sidecar');
  };

  return { saveBusy, handleEmbedAndExportPdf, handleExportXfdf };
}
