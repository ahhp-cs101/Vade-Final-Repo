import React, { useMemo, useRef, useState } from 'react';
import type { TextbookMeta } from '../types/vade';
import { formatBackupTimestampSlug } from '../lib/backupRestore';
import {
  estimateIndexBackupBytes,
  matchIndexBackupBooksToLibrary,
  parseIndexBackupInput,
  streamEncodeIndexBackupToSink,
  triggerWebBinaryDownload,
  type IndexRestoreMode,
  type IndexRestorePlan,
  type VadeIndexBackupPayload,
} from '../lib/searchIndexBackup';
import type { StorageHealthSummary } from '../lib/storageHygiene';
import { getIndexedPagesForBook } from '../lib/vadeStorage';
import {
  isNativeAndroid,
  isUserCancelledSafError,
  openNativeChunkedWriteSession,
  pickBackupBytesViaNativeSaf,
} from '../lib/nativeSafBridge';

export interface RestoreIndexBackupResult {
  restoredPages: number;
  matchedBooks: number;
  skippedBooks: number;
}

interface IndexBackupOptions {
  books: TextbookMeta[];
  storageHealth: StorageHealthSummary | null;
  setBusy: React.Dispatch<React.SetStateAction<boolean>>;
  setErrorMsg: React.Dispatch<React.SetStateAction<string | null>>;
  setSuccessMsg: React.Dispatch<React.SetStateAction<string | null>>;
  setIndexProgressLabel: React.Dispatch<React.SetStateAction<string | null>>;
  onRestoreIndexBackup:
    | ((
        payload: VadeIndexBackupPayload,
        mode: IndexRestoreMode,
      ) => Promise<RestoreIndexBackupResult>)
    | undefined;
}

export function useIndexBackup({
  books,
  storageHealth,
  setBusy,
  setErrorMsg,
  setSuccessMsg,
  setIndexProgressLabel,
  onRestoreIndexBackup,
}: IndexBackupOptions) {
  const indexFileInputRef = useRef<HTMLInputElement>(null);

  const [pendingIndexPayload, setPendingIndexPayload] = useState<VadeIndexBackupPayload | null>(
    null,
  );
  const [pendingIndexFileName, setPendingIndexFileName] = useState('');
  const [indexRestoreMode, setIndexRestoreMode] = useState<IndexRestoreMode>('merge');

  const pendingIndexPlan: IndexRestorePlan | null = useMemo(() => {
    if (!pendingIndexPayload) return null;
    return matchIndexBackupBooksToLibrary(pendingIndexPayload.books, books);
  }, [pendingIndexPayload, books]);

  const indexBackupEstimate = useMemo(() => {
    if (!storageHealth?.indexStatsByBook) return null;
    return estimateIndexBackupBytes(storageHealth.indexStatsByBook);
  }, [storageHealth]);

  const handleExportIndexBackup = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setIndexProgressLabel('Exporting search index…');
    try {
      const now = Date.now();
      const timestampSlug = formatBackupTimestampSlug(now);

      if (isNativeAndroid()) {
        const session = await openNativeChunkedWriteSession();
        let aborted = false;
        try {
          const stats = await streamEncodeIndexBackupToSink(
            books,
            getIndexedPagesForBook,
            async (chunk) => {
              await session.write(chunk);
            },
            {
              nowMs: now,
              onProgress: (info) =>
                setIndexProgressLabel(
                  `Exporting index (${info.booksProcessed}/${info.totalBooks})…`,
                ),
            },
          );
          if (stats.exportedPages === 0) {
            aborted = true;
            await session.abort();
            setErrorMsg(
              'No indexed textbook pages found to export yet. Run Index All Books first.',
            );
            return;
          }
          const fileName = `vade-search-index-${timestampSlug}${stats.extension}`;
          const cleanMime = stats.mimeType.split(';')[0].trim() || 'application/octet-stream';
          const saved = await session.commitAsDocument(fileName, cleanMime);
          setSuccessMsg(
            `Saved search index (${stats.exportedPages.toLocaleString()} pp. across ${stats.exportedBooks} book${stats.exportedBooks === 1 ? '' : 's'}) to ${saved.fileName || fileName}.`,
          );
        } catch (err) {
          if (!aborted) {
            await session.abort();
          }
          throw err;
        }
      } else {
        const chunks: Uint8Array[] = [];
        const stats = await streamEncodeIndexBackupToSink(
          books,
          getIndexedPagesForBook,
          (chunk) => {
            chunks.push(chunk.slice());
          },
          {
            nowMs: now,
            onProgress: (info) =>
              setIndexProgressLabel(`Exporting index (${info.booksProcessed}/${info.totalBooks})…`),
          },
        );
        if (stats.exportedPages === 0) {
          setErrorMsg('No indexed textbook pages found to export yet. Run Index All Books first.');
          return;
        }
        const fileName = `vade-search-index-${timestampSlug}${stats.extension}`;
        triggerWebBinaryDownload(fileName, chunks, stats.mimeType);
        setSuccessMsg(
          `Downloaded ${fileName} (${stats.exportedPages.toLocaleString()} pp. across ${stats.exportedBooks} book${stats.exportedBooks === 1 ? '' : 's'}).`,
        );
      }
    } catch (err) {
      if (!isUserCancelledSafError(err)) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to export search index backup.');
      }
    } finally {
      setBusy(false);
      setIndexProgressLabel(null);
    }
  };

  const handleLoadIndexBytes = async (input: Uint8Array | ArrayBuffer, fileName: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const payload = await parseIndexBackupInput(input);
      if (payload.books.length === 0) {
        setErrorMsg('Selected search index backup contains no indexed books.');
        setPendingIndexPayload(null);
        return;
      }
      setPendingIndexPayload(payload);
      setPendingIndexFileName(fileName);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid Search Index backup file.');
      setPendingIndexPayload(null);
    }
  };

  const handlePickIndexRestoreFile = async () => {
    if (!onRestoreIndexBackup) return;
    if (isNativeAndroid()) {
      setBusy(true);
      setErrorMsg(null);
      setSuccessMsg(null);
      try {
        const picked = await pickBackupBytesViaNativeSaf((pct) =>
          setIndexProgressLabel(`Reading index (${pct}%)…`),
        );
        await handleLoadIndexBytes(picked.bytes, picked.fileName);
      } catch (err) {
        if (!isUserCancelledSafError(err)) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Could not open search index backup file.',
          );
        }
      } finally {
        setBusy(false);
        setIndexProgressLabel(null);
      }
      return;
    }
    indexFileInputRef.current?.click();
  };

  const handleConfirmRestoreIndex = async () => {
    if (!pendingIndexPayload || !onRestoreIndexBackup) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setIndexProgressLabel('Restoring search index…');
    try {
      const res = await onRestoreIndexBackup(pendingIndexPayload, indexRestoreMode);
      if (res.restoredPages > 0) {
        const skippedNote =
          res.skippedBooks > 0
            ? ` (${res.skippedBooks} archive book${res.skippedBooks === 1 ? '' : 's'} not in library yet.)`
            : '';
        setSuccessMsg(
          `Restored ${res.restoredPages.toLocaleString()} indexed page${res.restoredPages === 1 ? '' : 's'} across ${res.matchedBooks} textbook${res.matchedBooks === 1 ? '' : 's'}.${skippedNote}`,
        );
      } else if (res.matchedBooks > 0) {
        setSuccessMsg(
          `Matched ${res.matchedBooks} textbook${res.matchedBooks === 1 ? '' : 's'} — all archived pages were already indexed locally.`,
        );
      } else {
        setErrorMsg('No matching textbooks found in your library for this index backup.');
      }
      setPendingIndexPayload(null);
      setPendingIndexFileName('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Search index restore failed.');
    } finally {
      setBusy(false);
      setIndexProgressLabel(null);
    }
  };

  return {
    cancelIndexRestore() {
      setPendingIndexPayload(null);
      setPendingIndexFileName('');
    },
    setIndexRestoreMode,
    indexFileInputRef,
    handleLoadIndexBytes,
    indexBackupEstimate,
    handleExportIndexBackup,
    handlePickIndexRestoreFile,
    pendingIndexPayload,
    pendingIndexPlan,
    pendingIndexFileName,
    indexRestoreMode,
    handleConfirmRestoreIndex,
  };
}
