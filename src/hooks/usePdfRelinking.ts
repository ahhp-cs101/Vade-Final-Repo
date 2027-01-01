import {
  collectPdfsFromBrowserDirectory,
  type BrowserDirectoryHandle,
} from '../lib/browserPdfDirectory';
import { useCallback, useRef } from 'react';
import type { JobAlertItem, TextbookMeta } from '../types/vade';
import { relinkStoredBook } from '../lib/vadeStorage';
import { sharedPdfDocumentPool } from '../lib/pdfDocumentPool';
import { sharedPageTextLruCache } from '../lib/searchIndexEngine';
import {
  matchMissingBooksToDiscoveredPdfs,
  saveSavedTextbookFolder,
  type RelinkCandidateFile,
  type SavedTextbookFolder,
} from '../lib/batchRelink';
import {
  deleteNativeImportedPdfFile,
  isNativeAndroid,
  isUserCancelledSafError,
  pickPdfViaNativeSaf,
  pickTextbookFolderAndScanViaNativeSaf,
  scanSavedTextbookFolderViaNativeSaf,
  type SafPickedPdf,
} from '../lib/nativeSafBridge';

interface PdfRelinkingOptions {
  setBooks: React.Dispatch<React.SetStateAction<TextbookMeta[]>>;
  setRelinkNonce: React.Dispatch<React.SetStateAction<number>>;
  booksRef: React.MutableRefObject<TextbookMeta[]>;
  setImportingStatus: React.Dispatch<React.SetStateAction<string | null>>;
  refreshStorageDiagnostics: () => Promise<void>;
  setLibraryStatusMessage: (msg: string | null) => void;
  missingPdfBookIds: Set<string>;
  setJobAlert: (alert: JobAlertItem | null) => void;
  savedTextbookFolder: SavedTextbookFolder | null;
  setSavedTextbookFolder: React.Dispatch<React.SetStateAction<SavedTextbookFolder | null>>;
  webTextbookDirHandleRef: React.RefObject<BrowserDirectoryHandle | null>;
}

export function usePdfRelinking({
  setBooks,
  setRelinkNonce,
  booksRef,
  setImportingStatus,
  refreshStorageDiagnostics,
  setLibraryStatusMessage,
  missingPdfBookIds,
  setJobAlert,
  savedTextbookFolder,
  setSavedTextbookFolder,
  webTextbookDirHandleRef,
}: PdfRelinkingOptions) {
  const relinkFileInputRef = useRef<HTMLInputElement>(null);
  const batchRelinkFolderInputRef = useRef<HTMLInputElement>(null);
  const batchRelinkResolveRef = useRef<((files: File[]) => void) | null>(null);
  const relinkTargetBookIdRef = useRef<string | null>(null);

  const commitRelink = useCallback(
    async (existing: TextbookMeta, updated: TextbookMeta, file?: Blob) => {
      await relinkStoredBook(updated, file);
      setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setRelinkNonce((n) => n + 1);
      sharedPageTextLruCache.deleteBook(existing.id);
      await sharedPdfDocumentPool.release(existing.id);
      await import('../lib/intelligenceClient')
        .then((m) => m.intelligenceEngine.removeBook(existing.id))
        .catch(() => {});
      const previous = existing.nativeSafUri;
      if (
        previous?.startsWith('file://') &&
        previous !== updated.nativeSafUri &&
        !booksRef.current.some((b) => b.id !== existing.id && b.nativeSafUri === previous)
      ) {
        void deleteNativeImportedPdfFile(previous);
      }
    },
    [booksRef, setBooks],
  );

  const handleRelinkFileSelected = useCallback(
    async (file: File) => {
      const bookId = relinkTargetBookIdRef.current;
      relinkTargetBookIdRef.current = null;
      if (!bookId) return;
      const target = booksRef.current.find((b) => b.id === bookId);
      if (!target) return;
      try {
        setImportingStatus(`Relinking ${file.name}…`);
        const updated: TextbookMeta = {
          ...target,
          fileName: file.name,
          fileSizeBytes: file.size,
          nativeSafUri: undefined,
          nativeSafWritable: undefined,
        };
        await commitRelink(target, updated, file);
        await refreshStorageDiagnostics();
        setLibraryStatusMessage(`Relinked "${updated.title}" to ${file.name}.`);
        window.setTimeout(() => setLibraryStatusMessage(null), 3500);
      } catch (err) {
        setLibraryStatusMessage(
          err instanceof Error ? `Relink failed: ${err.message}` : 'Could not relink PDF file.',
        );
        window.setTimeout(() => setLibraryStatusMessage(null), 3500);
      } finally {
        setImportingStatus(null);
      }
    },
    [booksRef, commitRelink, refreshStorageDiagnostics, setLibraryStatusMessage],
  );

  const handleRelinkBookPdf = useCallback(
    async (bookId: string) => {
      const target = booksRef.current.find((b) => b.id === bookId);
      if (!target) return;
      if (isNativeAndroid()) {
        try {
          setImportingStatus(`Choose local PDF to relink "${target.title}"…`);
          const picked = await pickPdfViaNativeSaf();
          const updated: TextbookMeta = {
            ...target,
            fileName: picked.fileName,
            fileSizeBytes: picked.fileSizeBytes,
            nativeSafUri: picked.uri,
            nativeSafWritable: picked.writable,
          };
          await commitRelink(target, updated);
          await refreshStorageDiagnostics();
          setLibraryStatusMessage(`Relinked "${updated.title}" to ${picked.fileName}.`);
          window.setTimeout(() => setLibraryStatusMessage(null), 3500);
        } catch (err) {
          if (!isUserCancelledSafError(err)) {
            setLibraryStatusMessage(
              err instanceof Error ? `Relink failed: ${err.message}` : 'Could not relink PDF file.',
            );
            window.setTimeout(() => setLibraryStatusMessage(null), 3500);
          }
        } finally {
          setImportingStatus(null);
        }
        return;
      }

      relinkTargetBookIdRef.current = bookId;
      relinkFileInputRef.current?.click();
    },
    [booksRef, commitRelink, refreshStorageDiagnostics, setLibraryStatusMessage],
  );

  const runBatchRelinkWithCandidates = useCallback(
    async (
      candidates: RelinkCandidateFile[],
      options?: {
        booksOverride?: TextbookMeta[];
        missingIdsOverride?: Set<string>;
        silentIfEmpty?: boolean;
      },
    ): Promise<{
      matchedCount: number;
      unmatchedCount: number;
      matchedBookIds: string[];
      message: string;
    }> => {
      const targetBooks = options?.booksOverride ?? booksRef.current;
      const missingSet = options?.missingIdsOverride ?? missingPdfBookIds;
      const missingBooks = targetBooks.filter((b) => missingSet.has(b.id));

      if (missingBooks.length === 0) {
        return {
          matchedCount: 0,
          unmatchedCount: 0,
          matchedBookIds: [],
          message: 'All textbooks already have valid local PDF links.',
        };
      }

      const plan = matchMissingBooksToDiscoveredPdfs(missingBooks, candidates);
      if (plan.matches.length === 0) {
        const msg = `Scanned ${candidates.length} PDF${candidates.length === 1 ? '' : 's'}, but none matched your ${missingBooks.length} missing textbook${missingBooks.length === 1 ? '' : 's'}.`;
        if (!options?.silentIfEmpty) {
          setJobAlert({
            id: `relink-none-${Date.now()}`,
            title: 'No Matching PDFs Found in Folder',
            severity: 'warning',
            summary: msg,
            details: missingBooks.slice(0, 8).map((b) => `Expected: ${b.fileName} ("${b.title}")`),
          });
        }
        return {
          matchedCount: 0,
          unmatchedCount: missingBooks.length,
          matchedBookIds: [],
          message: msg,
        };
      }

      const updatedById = new Map<string, TextbookMeta>();
      for (const match of plan.matches) {
        const existing = targetBooks.find((b) => b.id === match.bookId);
        if (!existing) continue;
        setImportingStatus(`Auto-relinking "${existing.title}"…`);
        const updated: TextbookMeta = {
          ...existing,
          fileName: match.candidate.fileName,
          fileSizeBytes: match.candidate.fileSizeBytes,
          nativeSafUri: match.candidate.uri ?? undefined,
          nativeSafWritable: match.candidate.writable ?? undefined,
        };
        await commitRelink(existing, updated, match.candidate.file);
        updatedById.set(existing.id, updated);
      }

      setImportingStatus(null);
      await refreshStorageDiagnostics();

      const matchedBookIds = Array.from(updatedById.keys());
      const matchedCount = matchedBookIds.length;
      const unmatchedCount = plan.unmatchedBooks.length;
      const message =
        unmatchedCount === 0
          ? `Automatically relinked all ${matchedCount} textbook${matchedCount === 1 ? '' : 's'} with highlights & progress intact.`
          : `Auto-relinked ${matchedCount} textbook${matchedCount === 1 ? '' : 's'}. ${unmatchedCount} still need manual relink.`;

      setLibraryStatusMessage(message);
      window.setTimeout(() => setLibraryStatusMessage(null), 4500);

      if (unmatchedCount > 0 && !options?.silentIfEmpty) {
        setJobAlert({
          id: `relink-partial-${Date.now()}`,
          title: 'Auto-Relink Finished with Unmatched Books',
          severity: 'warning',
          summary: message,
          details: plan.unmatchedBooks.map(
            (b) => `Not found in selected folder: ${b.fileName} ("${b.title}")`,
          ),
        });
      }

      return { matchedCount, unmatchedCount, matchedBookIds, message };
    },
    [
      booksRef,
      commitRelink,
      missingPdfBookIds,
      refreshStorageDiagnostics,
      setJobAlert,
      setLibraryStatusMessage,
    ],
  );

  const handleAutoRelinkMissingPdfs = useCallback(
    async (
      mode: 'saved_or_pick' | 'pick_new' = 'saved_or_pick',
    ): Promise<{ matchedCount: number; unmatchedCount: number; message: string }> => {
      try {
        if (isNativeAndroid()) {
          let scanned: { treeUri: string; folderName: string; files: SafPickedPdf[] } | null = null;
          if (
            mode === 'saved_or_pick' &&
            savedTextbookFolder?.treeUri &&
            !savedTextbookFolder.treeUri.startsWith('web-session://')
          ) {
            try {
              setImportingStatus(`Scanning saved folder "${savedTextbookFolder.folderName}"…`);
              scanned = await scanSavedTextbookFolderViaNativeSaf(savedTextbookFolder.treeUri);
            } catch {
              scanned = null;
            }
          }
          if (!scanned) {
            setImportingStatus('Choose your medical textbooks folder…');
            scanned = await pickTextbookFolderAndScanViaNativeSaf();
            const nextFolder: SavedTextbookFolder = {
              treeUri: scanned.treeUri,
              folderName: scanned.folderName,
              savedAt: Date.now(),
            };
            setSavedTextbookFolder(nextFolder);
            saveSavedTextbookFolder(nextFolder);
          }

          const candidates: RelinkCandidateFile[] = scanned.files.map((f) => ({
            id: f.uri,
            fileName: f.fileName,
            fileSizeBytes: f.fileSizeBytes,
            uri: f.uri,
            writable: f.writable,
          }));
          return await runBatchRelinkWithCandidates(candidates);
        }

        if (typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function') {
          let dirHandle = mode === 'saved_or_pick' ? webTextbookDirHandleRef.current : null;
          if (!dirHandle) {
            setImportingStatus('Select your PDF textbooks folder…');
            dirHandle = await window.showDirectoryPicker({ mode: 'read' });
            webTextbookDirHandleRef.current = dirHandle;
            const nextFolder: SavedTextbookFolder = {
              treeUri: `web-session://${dirHandle.name}`,
              folderName: dirHandle.name,
              savedAt: Date.now(),
            };
            setSavedTextbookFolder(nextFolder);
            saveSavedTextbookFolder(nextFolder);
          }
          setImportingStatus(`Scanning "${dirHandle.name}" for PDFs…`);
          const candidates = await collectPdfsFromBrowserDirectory(dirHandle);
          return await runBatchRelinkWithCandidates(candidates);
        }

        const pickedFiles = await new Promise<File[]>((resolve) => {
          batchRelinkResolveRef.current = resolve;
          const input = batchRelinkFolderInputRef.current;
          if (!input) {
            batchRelinkResolveRef.current = null;
            resolve([]);
            return;
          }
          const handleCancel = () => {
            window.setTimeout(() => {
              if (batchRelinkResolveRef.current === resolve) {
                batchRelinkResolveRef.current = null;
                resolve([]);
              }
            }, 350);
          };
          window.addEventListener('focus', handleCancel, { once: true });
          input.click();
        });

        if (pickedFiles.length === 0) {
          return { matchedCount: 0, unmatchedCount: missingPdfBookIds.size, message: '' };
        }
        const candidates: RelinkCandidateFile[] = pickedFiles
          .filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))
          .map((f, idx) => ({
            id: `${f.name}_${f.size}_${idx}`,
            fileName: f.name,
            fileSizeBytes: f.size,
            file: f,
          }));
        return await runBatchRelinkWithCandidates(candidates);
      } catch (err) {
        if (isUserCancelledSafError(err)) {
          return { matchedCount: 0, unmatchedCount: missingPdfBookIds.size, message: '' };
        }
        const errMsg = err instanceof Error ? err.message : 'Folder scan failed.';
        setJobAlert({
          id: `batch-relink-err-${Date.now()}`,
          title: 'Auto-Relink Folder Failed',
          severity: 'error',
          summary: 'Vade could not scan your selected folder to relink missing textbooks.',
          details: [errMsg],
          retryLabel: 'Try Again',
          onRetry: () => void handleAutoRelinkMissingPdfs('pick_new'),
        });
        return { matchedCount: 0, unmatchedCount: missingPdfBookIds.size, message: errMsg };
      } finally {
        setImportingStatus(null);
      }
    },
    [missingPdfBookIds.size, runBatchRelinkWithCandidates, savedTextbookFolder, setJobAlert],
  );

  return {
    batchRelinkResolveRef,
    batchRelinkFolderInputRef,
    runBatchRelinkWithCandidates,
    relinkFileInputRef,
    handleRelinkFileSelected,
    handleRelinkBookPdf,
    handleAutoRelinkMissingPdfs,
  };
}
