import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  FolderSearch,
  FolderSync,
  HardDrive,
  RefreshCw,
  SearchCheck,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AutoBackupFrequency,
  AutoBackupSettings,
  PdfAnnotation,
  ReadingSessionLog,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  StudyNoteMediaMeta,
  TextbookMeta,
} from '../types/vade';
import {
  formatBackupTimestampSlug,
  parseAndValidateVadeBackupInput,
  type RestoreMode,
  streamSerializeVadeBackupToGzipSink,
  streamSerializeVadeBackupToSink,
  type VadeBackupPayload,
} from '../lib/backupRestore';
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
import { formatFileSize } from '../lib/topicEngine';
import {
  getAllCardImageBlobs,
  getAllNoteMediaBlobs,
  getIndexedPagesForBook,
} from '../lib/vadeStorage';
import { blobToDataUrl } from '../lib/cardImageCodec';
import { loadSpeechPreferences } from '../lib/speechPreferences';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';
import {
  isNativeAndroid,
  isUserCancelledSafError,
  openNativeChunkedWriteSession,
  pickBackupBytesViaNativeSaf,
  pickBackupFolderViaNativeSaf,
} from '../lib/nativeSafBridge';
import {
  loadCrossDeviceSyncConfig,
  pullSyncedSnapshotViaPicker,
  runSyncedFolderSync,
  runWebDavSync,
  saveCrossDeviceSyncConfig,
  testWebDavConnection,
  type CrossDeviceSyncConfig,
  type SyncDirectoryHandle,
  type SyncProviderKind,
} from '../lib/syncProvider';

export interface RestoreBackupResult {
  missingPdfCount: number;
  autoRelinkedCount: number;
  restoredIndexPagesCount?: number;
}

export interface RestoreIndexBackupResult {
  restoredPages: number;
  matchedBooks: number;
  skippedBooks: number;
}

interface BackupRestoreModalProps {
  open: boolean;
  initialTab?: 'sync' | 'health';
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  logs: ReadingSessionLog[];
  studyNotebooks?: StudyNotebook[];
  studyNoteFolders?: StudyNoteFolder[];
  studyNotes?: StudyNote[];
  noteMediaMeta?: StudyNoteMediaMeta[];
  onClose: () => void;
  onRestoreBackup: (payload: VadeBackupPayload, mode: RestoreMode) => Promise<RestoreBackupResult>;
  onRestoreIndexBackup?: (
    payload: VadeIndexBackupPayload,
    mode: IndexRestoreMode
  ) => Promise<RestoreIndexBackupResult>;
  autoBackupSettings: AutoBackupSettings;
  onChangeAutoBackupSettings: (next: AutoBackupSettings) => void;
  onPickAutoBackupFolder: () => Promise<{ ok: boolean; message: string }>;
  onRunAutoBackupNow: () => Promise<{ ok: boolean; message: string }>;
  storageHealth: StorageHealthSummary | null;
  savedTextbookFolderName: string | null;
  indexingBusy: boolean;
  indexingStatusLabel: string | null;
  vaultIndexing?: boolean;
  onRefreshStorageHealth: (options?: { deep?: boolean }) => Promise<void>;
  onPurgeOrphanedImages: () => Promise<{ purgedCount: number; freedBytes: number }>;
  onIndexAllBooksOffline: () => Promise<void>;
  onIndexSingleBook?: (bookId: string, options?: { forceReindex?: boolean }) => Promise<void>;
  onIndexStudyVault?: () => Promise<void>;
  onCancelIndexing: () => void;
  onClearSearchIndex: () => Promise<void>;
  onAutoRelinkMissingPdfs: (
    mode?: 'saved_or_pick' | 'pick_new'
  ) => Promise<{ matchedCount: number; unmatchedCount: number; message: string }>;
  onJumpToLibraryForRelink?: () => void;
}

const LAST_BACKUP_KEY = 'vade_last_backup_at';

const FREQUENCY_OPTIONS: { id: AutoBackupFrequency; label: string }[] = [
  { id: 'session', label: 'After sessions' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
];

function readStoredLastBackupAt(): number | null {
  try {
    const raw = localStorage.getItem(LAST_BACKUP_KEY);
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function formatTimestamp(ms: number): string {
  try {
    return new Date(ms).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ms).toISOString();
  }
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  open,
  initialTab = 'sync',
  books,
  annotations,
  cards,
  logs,
  studyNotebooks = [],
  studyNoteFolders = [],
  studyNotes = [],
  noteMediaMeta = [],
  onClose,
  onRestoreBackup,
  onRestoreIndexBackup,
  autoBackupSettings,
  onChangeAutoBackupSettings,
  onPickAutoBackupFolder,
  onRunAutoBackupNow,
  storageHealth,
  savedTextbookFolderName,
  indexingBusy,
  indexingStatusLabel,
  vaultIndexing = false,
  onRefreshStorageHealth,
  onPurgeOrphanedImages,
  onIndexAllBooksOffline,
  onIndexSingleBook,
  onIndexStudyVault,
  onCancelIndexing,
  onClearSearchIndex,
  onAutoRelinkMissingPdfs,
  onJumpToLibraryForRelink,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const indexFileInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [modalTab, setModalTab] = useState<'sync' | 'health'>(initialTab);
  const [lastBackupAt, setLastBackupAt] = useState<number | null>(() => readStoredLastBackupAt());
  const [includeSearchIndex, setIncludeSearchIndex] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<VadeBackupPayload | null>(null);
  const [pendingFileName, setPendingFileName] = useState('');
  const [restoreMode, setRestoreMode] = useState<RestoreMode>('merge');
  const [pendingIndexPayload, setPendingIndexPayload] = useState<VadeIndexBackupPayload | null>(
    null
  );
  const [pendingIndexFileName, setPendingIndexFileName] = useState('');
  const [indexRestoreMode, setIndexRestoreMode] = useState<IndexRestoreMode>('merge');
  const [busy, setBusy] = useState(false);
  const [exportProgressLabel, setExportProgressLabel] = useState<string | null>(null);
  const [indexProgressLabel, setIndexProgressLabel] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [syncConfig, setSyncConfig] = useState<CrossDeviceSyncConfig>(() =>
    loadCrossDeviceSyncConfig()
  );
  const [syncAndroidFolderUri, setSyncAndroidFolderUri] = useState<string | null>(null);
  const syncDirHandleRef = useRef<SyncDirectoryHandle | null>(null);
  const [syncTesting, setSyncTesting] = useState(false);

  useScrollLock(open);
  useDialogFocus(open, { containerRef: dialogRef });
  const { isKeyboardOpen, bottomInset } = useKeyboardViewport();

  useBackHandler(
    () => {
      if (open) {
        if (busy) return true;
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: true }
  );

  useEffect(() => {
    if (!open) {
      setPendingPayload(null);
      setPendingFileName('');
      setPendingIndexPayload(null);
      setPendingIndexFileName('');
      setErrorMsg(null);
      setSuccessMsg(null);
      setExportProgressLabel(null);
      setIndexProgressLabel(null);
      setRestoreMode('merge');
      setIndexRestoreMode('merge');
      setModalTab('sync');
    } else {
      setModalTab(initialTab);
      setLastBackupAt(readStoredLastBackupAt());
      setSyncConfig(loadCrossDeviceSyncConfig());
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    void onRefreshStorageHealth({ deep: modalTab === 'health' });
  }, [open, modalTab, onRefreshStorageHealth]);

  const pendingIndexPlan: IndexRestorePlan | null = useMemo(() => {
    if (!pendingIndexPayload) return null;
    return matchIndexBackupBooksToLibrary(pendingIndexPayload.books, books);
  }, [pendingIndexPayload, books]);

  const indexBackupEstimate = useMemo(() => {
    if (!storageHealth?.indexStatsByBook) return null;
    return estimateIndexBackupBytes(storageHealth.indexStatsByBook);
  }, [storageHealth]);

  if (!open) return null;

  const handleExportBackup = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setExportProgressLabel(
      includeSearchIndex ? 'Compressing combined backup…' : 'Preparing backup…'
    );
    try {
      const now = Date.now();
      const timestampSlug = formatBackupTimestampSlug(now);
      const imageBlobMap = await getAllCardImageBlobs();
      const hasCardImages = Object.keys(imageBlobMap).length > 0;
      const noteMediaBlobMap = await getAllNoteMediaBlobs();
      const hasNoteMedia = Object.keys(noteMediaBlobMap).length > 0;

      const streamOptions: Parameters<typeof streamSerializeVadeBackupToSink>[2] = {
        nowMs: now,
        ...(hasCardImages
          ? {
              streamCardImages: {
                blobs: imageBlobMap,
                encodeBlob: blobToDataUrl,
                onImageProgress: (done: number, total: number) =>
                  setExportProgressLabel(`Encoding diagrams (${done}/${total})…`),
              },
            }
          : {}),
        ...(hasNoteMedia
          ? {
              streamNoteMedia: {
                blobs: noteMediaBlobMap,
                encodeBlob: blobToDataUrl,
                onMediaProgress: (done: number, total: number) =>
                  setExportProgressLabel(`Encoding note media (${done}/${total})…`),
              },
            }
          : {}),
        ...(includeSearchIndex
          ? {
              loadBookPages: getIndexedPagesForBook,
              onIndexProgress: (booksDone: number, totalBooks: number) =>
                setExportProgressLabel(`Compressing search text (${booksDone}/${totalBooks})…`),
            }
          : {}),
      };

      const speechCustomRules = loadSpeechPreferences().customPronunciations;
      const snapshotCore = {
        books,
        annotations,
        cards,
        logs,
        studyNotebooks,
        studyNoteFolders,
        studyNotes,
        noteMediaMeta,
        speechCustomRules,
      };
      let savedLabel = `vade-backup-${timestampSlug}.json`;
      let stats: { bytesWritten: number; exportedIndexPages: number; exportedIndexBooks: number };

      if (includeSearchIndex) {
        if (isNativeAndroid()) {
          const session = await openNativeChunkedWriteSession();
          try {
            const gzStats = await streamSerializeVadeBackupToGzipSink(
              snapshotCore,
              async (chunk) => {
                await session.write(chunk);
              },
              { ...streamOptions, preferGzip: true }
            );
            stats = gzStats;
            const fileName = `vade-backup-${timestampSlug}${gzStats.extension}`;
            const cleanMime = gzStats.mimeType.split(';')[0].trim() || 'application/gzip';
            const saved = await session.commitAsDocument(fileName, cleanMime);
            savedLabel = saved.fileName || fileName;
          } catch (err) {
            await session.abort();
            throw err;
          }
        } else {
          const chunks: Uint8Array[] = [];
          const gzStats = await streamSerializeVadeBackupToGzipSink(
            snapshotCore,
            (chunk) => {
              chunks.push(chunk.slice());
            },
            { ...streamOptions, preferGzip: true }
          );
          stats = gzStats;
          const fileName = `vade-backup-${timestampSlug}${gzStats.extension}`;
          savedLabel = fileName;
          triggerWebBinaryDownload(fileName, chunks, gzStats.mimeType);
        }
      } else {
        const fileName = `vade-backup-${timestampSlug}.json`;
        savedLabel = fileName;
        if (isNativeAndroid()) {
          const session = await openNativeChunkedWriteSession();
          try {
            stats = await streamSerializeVadeBackupToSink(
              snapshotCore,
              async (chunk) => {
                await session.write(chunk);
              },
              streamOptions
            );
            const saved = await session.commitAsDocument(fileName, 'application/json');
            savedLabel = saved.fileName || fileName;
          } catch (err) {
            await session.abort();
            throw err;
          }
        } else {
          const parts: BlobPart[] = [];
          stats = await streamSerializeVadeBackupToSink(
            snapshotCore,
            (chunk) => {
              const copy = new Uint8Array(chunk.byteLength);
              copy.set(chunk);
              parts.push(copy.buffer);
            },
            streamOptions
          );
          const blob = new Blob(parts, { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          a.rel = 'noopener';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
        }
      }

      const actionVerb = isNativeAndroid() ? 'Saved backup to' : 'Downloaded';
      if (includeSearchIndex) {
        if (stats.exportedIndexPages > 0) {
          setSuccessMsg(
            `${actionVerb} ${savedLabel} (${formatFileSize(stats.bytesWritten)} · ${stats.exportedIndexPages.toLocaleString()} indexed pp. across ${stats.exportedIndexBooks} textbook${stats.exportedIndexBooks === 1 ? '' : 's'}).`
          );
        } else {
          setSuccessMsg(
            `${actionVerb} ${savedLabel} (${formatFileSize(stats.bytesWritten)}). No offline search index pages existed yet, so only workspace data was bundled.`
          );
        }
      } else {
        setSuccessMsg(`${actionVerb} ${savedLabel}.`);
      }

      setLastBackupAt(now);
      try {
        localStorage.setItem(LAST_BACKUP_KEY, String(now));
      } catch {
        // Ignore private browsing quota errors
      }
    } catch (err) {
      if (!isUserCancelledSafError(err)) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to export backup.');
      }
    } finally {
      setBusy(false);
      setExportProgressLabel(null);
    }
  };

  const handleLoadBackupInput = async (
    input: string | Uint8Array | ArrayBuffer,
    fileName: string
  ) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const payload = await parseAndValidateVadeBackupInput(input);
      setPendingPayload(payload);
      setPendingFileName(fileName);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid Vade backup file.');
      setPendingPayload(null);
    }
  };

  const handlePickRestoreFile = async () => {
    if (isNativeAndroid()) {
      setBusy(true);
      setErrorMsg(null);
      setSuccessMsg(null);
      try {
        const picked = await pickBackupBytesViaNativeSaf((pct) =>
          setExportProgressLabel(`Reading backup (${pct}%)…`)
        );
        await handleLoadBackupInput(picked.bytes, picked.fileName);
      } catch (err) {
        if (!isUserCancelledSafError(err)) {
          setErrorMsg(err instanceof Error ? err.message : 'Could not open backup file.');
        }
      } finally {
        setBusy(false);
        setExportProgressLabel(null);
      }
      return;
    }
    fileInputRef.current?.click();
  };

  const handleConfirmRestore = async () => {
    if (!pendingPayload) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await onRestoreBackup(pendingPayload, restoreMode);
      const notes: string[] = ['Workspace restored cleanly.'];
      if (res.restoredIndexPagesCount && res.restoredIndexPagesCount > 0) {
        notes.push(
          `Restored ${res.restoredIndexPagesCount.toLocaleString()} indexed search page${res.restoredIndexPagesCount === 1 ? '' : 's'}.`
        );
      }
      if (res.autoRelinkedCount > 0) {
        notes.push(`Auto-relinked ${res.autoRelinkedCount} PDF(s).`);
      }
      if (res.missingPdfCount > 0) {
        notes.push(`${res.missingPdfCount} textbook(s) need local PDF relinking.`);
      }
      setSuccessMsg(notes.join(' '));
      setPendingPayload(null);
      setPendingFileName('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setBusy(false);
    }
  };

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
                  `Exporting index (${info.booksProcessed}/${info.totalBooks})…`
                ),
            }
          );
          if (stats.exportedPages === 0) {
            aborted = true;
            await session.abort();
            setErrorMsg('No indexed textbook pages found to export yet. Run Index All Books first.');
            return;
          }
          const fileName = `vade-search-index-${timestampSlug}${stats.extension}`;
          const cleanMime = stats.mimeType.split(';')[0].trim() || 'application/octet-stream';
          const saved = await session.commitAsDocument(fileName, cleanMime);
          setSuccessMsg(
            `Saved search index (${stats.exportedPages.toLocaleString()} pp. across ${stats.exportedBooks} book${stats.exportedBooks === 1 ? '' : 's'}) to ${saved.fileName || fileName}.`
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
              setIndexProgressLabel(
                `Exporting index (${info.booksProcessed}/${info.totalBooks})…`
              ),
          }
        );
        if (stats.exportedPages === 0) {
          setErrorMsg('No indexed textbook pages found to export yet. Run Index All Books first.');
          return;
        }
        const fileName = `vade-search-index-${timestampSlug}${stats.extension}`;
        triggerWebBinaryDownload(fileName, chunks, stats.mimeType);
        setSuccessMsg(
          `Downloaded ${fileName} (${stats.exportedPages.toLocaleString()} pp. across ${stats.exportedBooks} book${stats.exportedBooks === 1 ? '' : 's'}).`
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
          setIndexProgressLabel(`Reading index (${pct}%)…`)
        );
        await handleLoadIndexBytes(picked.bytes, picked.fileName);
      } catch (err) {
        if (!isUserCancelledSafError(err)) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Could not open search index backup file.'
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
          `Restored ${res.restoredPages.toLocaleString()} indexed page${res.restoredPages === 1 ? '' : 's'} across ${res.matchedBooks} textbook${res.matchedBooks === 1 ? '' : 's'}.${skippedNote}`
        );
      } else if (res.matchedBooks > 0) {
        setSuccessMsg(
          `Matched ${res.matchedBooks} textbook${res.matchedBooks === 1 ? '' : 's'} — all archived pages were already indexed locally.`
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

  const handleRunAutoBackup = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await onRunAutoBackupNow();
      if (res.ok) {
        setSuccessMsg(res.message);
        setLastBackupAt(Date.now());
      } else {
        setErrorMsg(res.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePickFolder = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await onPickAutoBackupFolder();
      if (res.ok) setSuccessMsg(res.message);
      else setErrorMsg(res.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAutoRelinkMissing = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await onAutoRelinkMissingPdfs('saved_or_pick');
      if (res.message) {
        if (res.matchedCount > 0) setSuccessMsg(res.message);
        else setErrorMsg(res.message);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not auto-relink folder.');
    } finally {
      setBusy(false);
    }
  };

  const handlePurgeOrphans = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await onPurgeOrphanedImages();
      setSuccessMsg(
        res.purgedCount > 0
          ? `Removed ${res.purgedCount} unused diagram image${res.purgedCount === 1 ? '' : 's'} (${formatFileSize(res.freedBytes)} freed).`
          : 'No orphaned diagram images found.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not clean up images.');
    } finally {
      setBusy(false);
    }
  };

  const handleClearIndex = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await onClearSearchIndex();
      setSuccessMsg('Cleared offline full-text search index.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to clear search index.');
    } finally {
      setBusy(false);
    }
  };

  const missingCount = storageHealth?.missingPdfBookIds.length ?? 0;
  const orphanCount = storageHealth?.orphanedCardImageIds.length ?? 0;
  const totalIndexedPages = storageHealth?.totalIndexedPages ?? 0;
  const bundledIndexPages =
    pendingPayload?.searchIndex?.reduce((sum, b) => sum + b.pages.length, 0) ?? 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      style={isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" />
        </div>

        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Database
              className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="backup-modal-title"
                className="font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate"
              >
                Backup &amp; Search Index
              </h2>
              <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                {books.length} books · {annotations.length} highlights · {studyNotes.length} notes ·{' '}
                {cards.length} cards
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close backup and search index modal"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white shrink-0">
          <div
            role="tablist"
            className="vade-segmented-track grid grid-cols-2 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={modalTab === 'sync'}
              onClick={() => setModalTab('sync')}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                modalTab === 'sync'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white'
              }`}
            >
              Backup &amp; Restore
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modalTab === 'health'}
              onClick={() => setModalTab('health')}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                modalTab === 'health'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white'
              }`}
            >
              Search Index &amp; Storage
            </button>
          </div>
        </div>

        {/* Hidden file input for web workspace restore (.json or .vade.json.gz) */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.gz,.vade.json.gz,application/json,application/gzip,application/x-gzip,*/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setBusy(true);
            try {
              const buf = await file.arrayBuffer();
              await handleLoadBackupInput(buf, file.name);
            } catch (err) {
              setErrorMsg(err instanceof Error ? err.message : 'Failed to read backup file.');
            } finally {
              setBusy(false);
            }
          }}
        />

        {/* Hidden file input for web Search Index Archive restore */}
        <input
          ref={indexFileInputRef}
          type="file"
          accept=".gz,.vade-index.gz,.json,.vade-index.json,application/gzip,application/json,*/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setBusy(true);
            setIndexProgressLabel('Reading index backup…');
            try {
              const buf = await file.arrayBuffer();
              await handleLoadIndexBytes(buf, file.name);
            } catch (err) {
              setErrorMsg(
                err instanceof Error ? err.message : 'Failed to read search index backup file.'
              );
            } finally {
              setBusy(false);
              setIndexProgressLabel(null);
            }
          }}
        />

        {/* Body */}
        <div
          data-vade-scroll-container="true"
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-5"
        >
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-300 dark:border-rose-800 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-rose-50 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200 eink:text-black eink-dark:text-white"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 break-words">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex items-start gap-2 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 break-words">{successMsg}</span>
            </div>
          )}

          {modalTab === 'sync' ? (
            <>
              {/* Export / Restore Workspace */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                    Workspace Backup (.json / .vade.json.gz)
                  </h3>
                  {lastBackupAt && (
                    <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      Last: {formatTimestamp(lastBackupAt)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed">
                  Exports all textbook metadata, reading progress, highlights, notes, and flashcards
                  (including diagram occlusion images). Original PDF files stay on your device.
                </p>

                <div className="space-y-1">
                  <label className="flex items-center gap-2 min-h-[40px] text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid="include-search-index-checkbox"
                      checked={includeSearchIndex}
                      onChange={(e) => setIncludeSearchIndex(e.target.checked)}
 className="rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
                    />
                    <span>Include offline search index (compressed .vade.json.gz)</span>
                  </label>
                  {includeSearchIndex && (
                    <p className="pl-6 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      {totalIndexedPages > 0
                        ? `Bundles ${totalIndexedPages.toLocaleString()} indexed pp. across ${
                            books.filter(
                              (b) => (storageHealth?.indexStatsByBook[b.id]?.total ?? 0) > 0
                            ).length
                          } textbook(s) into a compressed .vade.json.gz archive.`
                        : 'No indexed textbook pages found yet — run Index All Books in Search Index & Storage first to include search text.'}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    data-testid="export-backup-btn"
                    onClick={() => void handleExportBackup()}
                    className="vade-btn-primary text-xs"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{exportProgressLabel ?? 'Export Backup'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    data-testid="restore-backup-pick-btn"
                    onClick={() => void handlePickRestoreFile()}
                    className="vade-btn-secondary text-xs font-semibold"
                  >
                    <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Restore Backup</span>
                  </button>
                </div>

                {pendingPayload && (
                  <div className="rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black p-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                        Ready to restore: {pendingFileName}
                      </p>
                      <p className="mt-0.5 text-[11px] font-mono-num text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300">
                        {pendingPayload.books.length} books · {pendingPayload.annotations.length}{' '}
                        highlights · {(pendingPayload.studyNotes?.length ?? 0)} study notes ·{' '}
                        {pendingPayload.cards.length} flashcards
                        {bundledIndexPages > 0
                          ? ` · ${bundledIndexPages.toLocaleString()} indexed pp.`
                          : ''}
                      </p>
                    </div>

                    <div className="vade-segmented-track grid grid-cols-2 gap-1">
                      {(
                        [
                          { id: 'merge', label: 'Merge with current' },
                          { id: 'replace', label: 'Replace workspace' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRestoreMode(opt.id)}
                          className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs transition-colors ${
                            restoreMode === opt.id
                              ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black font-semibold shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white font-medium'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setPendingPayload(null)}
                        className="vade-btn-ghost text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        data-testid="confirm-restore-backup-btn"
                        onClick={() => void handleConfirmRestore()}
                        className="vade-btn-primary text-xs"
                      >
                        Confirm Restore
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* Cross-Device Sync (WebDAV & Synced Folder) */}
              <section
                data-testid="cross-device-sync-section"
                className="pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Cloud
                      className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                      Cross-Device Sync (WebDAV / Folder)
                    </h3>
                  </div>
                  {syncConfig.lastSyncedAt && (
                    <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                      Synced: {formatTimestamp(syncConfig.lastSyncedAt)}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed">
                  Sync books metadata, progress, highlights, study notes, and FSRS cards incrementally
                  across phone, tablet, and desktop via Nextcloud/WebDAV or a Syncthing/Drive folder.
                </p>

                <div className="vade-segmented-track grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'none', label: 'Off' },
                      { id: 'webdav', label: 'WebDAV' },
                      { id: 'folder', label: 'Synced Folder' },
                    ] as const
                  ).map((opt) => {
                    const active = syncConfig.provider === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`sync-provider-${opt.id}`}
                        onClick={() => {
                          const next: CrossDeviceSyncConfig = {
                            ...syncConfig,
                            provider: opt.id as SyncProviderKind,
                            lastError: undefined,
                          };
                          setSyncConfig(next);
                          saveCrossDeviceSyncConfig(next);
                        }}
                        className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-2 py-1 rounded-lg text-[11px] font-medium leading-tight text-center transition-colors ${
                          active
                            ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {syncConfig.provider === 'webdav' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="space-y-1 text-xs">
                        <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200">
                          WebDAV Server URL
                        </span>
                        <input
                          type="url"
                          data-testid="sync-webdav-url"
                          value={syncConfig.webdavUrl}
                          onChange={(e) => {
                            const next = { ...syncConfig, webdavUrl: e.target.value };
                            setSyncConfig(next);
                            saveCrossDeviceSyncConfig(next);
                          }}
                          placeholder="https://cloud.example.com/remote.php/dav/files/user"
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-[#2B3540] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-2.5 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                        />
                      </label>
                      <label className="space-y-1 text-xs">
                        <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200">
                          Remote Folder
                        </span>
                        <input
                          type="text"
                          data-testid="sync-webdav-folder"
                          value={syncConfig.webdavFolder}
                          onChange={(e) => {
                            const next = { ...syncConfig, webdavFolder: e.target.value };
                            setSyncConfig(next);
                            saveCrossDeviceSyncConfig(next);
                          }}
                          placeholder="VadeSync"
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-[#2B3540] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-2.5 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                        />
                      </label>
                      <label className="space-y-1 text-xs">
                        <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200">
                          Username
                        </span>
                        <input
                          type="text"
                          autoComplete="username"
                          value={syncConfig.webdavUsername}
                          onChange={(e) => {
                            const next = { ...syncConfig, webdavUsername: e.target.value };
                            setSyncConfig(next);
                            saveCrossDeviceSyncConfig(next);
                          }}
                          placeholder="Username or email"
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-[#2B3540] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-2.5 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                        />
                      </label>
                      <label className="space-y-1 text-xs">
                        <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200">
                          App Password
                        </span>
                        <input
                          type="password"
                          autoComplete="current-password"
                          value={syncConfig.webdavPassword}
                          onChange={(e) => {
                            const next = { ...syncConfig, webdavPassword: e.target.value };
                            setSyncConfig(next);
                            saveCrossDeviceSyncConfig(next);
                          }}
                          placeholder="App password or token"
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-[#2B3540] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-2.5 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                        />
                      </label>
                    </div>

                    <label className="flex items-center gap-2 min-h-[36px] text-[11px] text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={syncConfig.rememberCredentials}
                        onChange={(e) => {
                          const next = {
                            ...syncConfig,
                            rememberCredentials: e.target.checked,
                          };
                          setSyncConfig(next);
                          saveCrossDeviceSyncConfig(next);
                        }}
                        className="rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
                      />
                      <span>Remember WebDAV password on this device</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busy || syncTesting}
                        data-testid="sync-test-webdav-btn"
                        onClick={async () => {
                          setSyncTesting(true);
                          setErrorMsg(null);
                          setSuccessMsg(null);
                          try {
                            const res = await testWebDavConnection(syncConfig);
                            if (res.ok) {
                              setSuccessMsg(res.message);
                            } else {
                              setErrorMsg(res.message);
                            }
                          } finally {
                            setSyncTesting(false);
                          }
                        }}
                        className="vade-btn-secondary text-xs"
                      >
                        <span>{syncTesting ? 'Testing…' : 'Test Connection'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={busy || syncTesting}
                        data-testid="sync-now-btn"
                        onClick={async () => {
                          setBusy(true);
                          setErrorMsg(null);
                          setSuccessMsg(null);
                          try {
                            const res = await runWebDavSync({
                              config: syncConfig,
                              snapshotCore: {
                                books,
                                annotations,
                                cards,
                                logs,
                                studyNotebooks,
                                studyNoteFolders,
                                studyNotes,
                                noteMediaMeta,
                              },
                              onRestoreBackup,
                            });
                            setSyncConfig(res.config);
                            saveCrossDeviceSyncConfig(res.config);
                            if (res.ok) {
                              setSuccessMsg(res.message);
                            } else {
                              setErrorMsg(res.message);
                            }
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="vade-btn-primary text-xs"
                      >
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Sync Now</span>
                      </button>
                    </div>
                  </div>
                )}

                {syncConfig.provider === 'folder' && (
                  <div className="space-y-2.5">
                    {(syncConfig.folderName || autoBackupSettings.folderName) && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 truncate">
                        Linked folder:{' '}
                        <span className="font-medium">
                          {syncConfig.folderName ?? autoBackupSettings.folderName}
                        </span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        data-testid="sync-choose-folder-btn"
                        onClick={async () => {
                          setErrorMsg(null);
                          setSuccessMsg(null);
                          try {
                            if (isNativeAndroid()) {
                              const picked = await pickBackupFolderViaNativeSaf();
                              setSyncAndroidFolderUri(picked.uri);
                              const next: CrossDeviceSyncConfig = {
                                ...syncConfig,
                                folderName: picked.folderName,
                                lastError: undefined,
                              };
                              setSyncConfig(next);
                              saveCrossDeviceSyncConfig(next);
                              setSuccessMsg(`Linked Android sync folder: ${picked.folderName}`);
                              return;
                            }
                            if (
                              typeof window !== 'undefined' &&
                              typeof window.showDirectoryPicker === 'function'
                            ) {
                              const dirHandle = await window.showDirectoryPicker({
                                mode: 'readwrite',
                              });
                              syncDirHandleRef.current = dirHandle;
                              const next: CrossDeviceSyncConfig = {
                                ...syncConfig,
                                folderName: dirHandle.name,
                                lastError: undefined,
                              };
                              setSyncConfig(next);
                              saveCrossDeviceSyncConfig(next);
                              setSuccessMsg(`Linked synced folder: ${dirHandle.name}`);
                              return;
                            }
                            setErrorMsg(
                              'Direct folder sync requires a Chromium desktop browser or Vade Android app. Use Manual Backup or WebDAV on mobile web.'
                            );
                          } catch (err) {
                            if (!isUserCancelledSafError(err)) {
                              setErrorMsg(
                                err instanceof Error ? err.message : 'Could not select folder.'
                              );
                            }
                          }
                        }}
                        className="vade-btn-secondary text-xs"
                      >
                        <FolderSearch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {syncConfig.folderName ? 'Change Sync Folder' : 'Choose Sync Folder'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        data-testid="sync-folder-now-btn"
                        onClick={async () => {
                          setBusy(true);
                          setErrorMsg(null);
                          setSuccessMsg(null);
                          try {
                            const res = await runSyncedFolderSync({
                              config: syncConfig,
                              dirHandle: syncDirHandleRef.current,
                              androidFolderUri:
                                syncAndroidFolderUri ?? autoBackupSettings.folderUri ?? null,
                              snapshotCore: {
                                books,
                                annotations,
                                cards,
                                logs,
                                studyNotebooks,
                                studyNoteFolders,
                                studyNotes,
                                noteMediaMeta,
                              },
                              onRestoreBackup,
                            });
                            setSyncConfig(res.config);
                            saveCrossDeviceSyncConfig(res.config);
                            if (res.ok) {
                              setSuccessMsg(res.message);
                            } else {
                              setErrorMsg(res.message);
                            }
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="vade-btn-primary text-xs"
                      >
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Sync Folder Now</span>
                      </button>

                      {isNativeAndroid() && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            setErrorMsg(null);
                            setSuccessMsg(null);
                            try {
                              const res = await pullSyncedSnapshotViaPicker({ onRestoreBackup });
                              setSuccessMsg(res.message);
                            } catch (err) {
                              if (!isUserCancelledSafError(err)) {
                                setErrorMsg(
                                  err instanceof Error
                                    ? err.message
                                    : 'Failed to merge remote snapshot.'
                                );
                              }
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="vade-btn-secondary text-xs"
                        >
                          <span>Merge Remote Snapshot…</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {syncConfig.lastError && syncConfig.provider !== 'none' && (
                  <p className="text-[11px] text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white break-words">
                    Last sync error: {syncConfig.lastError}
                  </p>
                )}
              </section>

              {/* Scheduled Auto-Backup */}
              <section className="pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderSync
                      className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      Scheduled Auto-Backup
                    </h3>
                  </div>
                  <label className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoBackupSettings.enabled}
                      onChange={(e) =>
                        onChangeAutoBackupSettings({
                          ...autoBackupSettings,
                          enabled: e.target.checked,
                        })
                      }
 className="rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
                    />
                    <span>Enabled</span>
                  </label>
                </div>

                {(autoBackupSettings.folderName || autoBackupSettings.lastAutoBackupAt) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200">
                    {autoBackupSettings.folderName && (
                      <p className="truncate">
                        Folder:{' '}
                        <span className="font-medium">{autoBackupSettings.folderName}</span>
                      </p>
                    )}
                    {autoBackupSettings.lastAutoBackupAt && (
                      <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                        Last run: {formatTimestamp(autoBackupSettings.lastAutoBackupAt)}
                      </span>
                    )}
                  </div>
                )}

                {autoBackupSettings.lastAutoBackupError && (
                  <p className="text-[11px] text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white break-words">
                    Last auto-backup failed: {autoBackupSettings.lastAutoBackupError}
                  </p>
                )}

                <div className="vade-segmented-track grid grid-cols-3 gap-1">
                  {FREQUENCY_OPTIONS.map((opt) => {
                    const active = autoBackupSettings.frequency === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeAutoBackupSettings({
                            ...autoBackupSettings,
                            frequency: opt.id,
                          })
                        }
                        className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-3 py-1 rounded-lg text-[11px] font-medium leading-tight text-center transition-colors ${
                          active
                            ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePickFolder()}
                    className="vade-btn-secondary text-xs"
                  >
                    {autoBackupSettings.folderName ? 'Change Folder' : 'Choose Backup Folder'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRunAutoBackup()}
                    className="vade-btn-secondary text-xs font-semibold text-[var(--vade-accent-text)]"
                  >
                    Run Backup Now
                  </button>
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Missing PDFs Relink Notice */}
              {missingCount > 0 && (
                <section className="rounded-xl border border-amber-400/60 dark:border-amber-600/50 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/80 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black p-4 space-y-2.5">
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className="w-4 h-4 mt-0.5 text-amber-700 dark:text-amber-300 eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white">
                        {missingCount} textbook{missingCount === 1 ? '' : 's'} missing local PDF
                      </p>
                      <p className="mt-0.5 text-[11px] text-amber-900/90 dark:text-amber-200/90 eink:text-neutral-800 eink-dark:text-neutral-300">
                        {savedTextbookFolderName
                          ? `Saved folder: ${savedTextbookFolderName}`
                          : 'Pick your textbooks folder to auto-relink all missing PDFs.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleAutoRelinkMissing()}
                      className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50"
                    >
                      <FolderSearch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Auto-Relink Folder</span>
                    </button>
                    {onJumpToLibraryForRelink && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToLibraryForRelink();
                        }}
                        className="vade-btn-ghost text-xs text-amber-900 dark:text-amber-200 underline"
                      >
                        Open Library
                      </button>
                    )}
                  </div>
                </section>
              )}

              {/* Full-Text Search Index Controls */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SearchCheck
                      className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      Offline Full-Text Search Index
                    </h3>
                  </div>
                  {storageHealth && (
                    <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      {storageHealth.totalIndexedPages.toLocaleString()} pp. indexed
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed">
                  Background indexing makes every page of your PDFs instantly searchable across all
                  textbooks, completely offline.
                </p>

                {indexingBusy && indexingStatusLabel && (
                  <p className="text-xs font-mono-num text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                    {indexingStatusLabel}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {indexingBusy ? (
                    <button
                      type="button"
                      onClick={onCancelIndexing}
                      className="vade-btn-secondary text-xs font-semibold border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
                    >
                      <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Stop Indexing</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || books.length === 0}
                      data-testid="index-all-books-btn"
                      onClick={() => void onIndexAllBooksOffline()}
                      className="vade-btn-primary text-xs"
                    >
                      <SearchCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Index All Books</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy || indexingBusy}
                    onClick={() => void handleClearIndex()}
                    className="vade-btn-secondary text-xs hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Clear Index</span>
                  </button>
                </div>

                {/* Study Notes & Vault + Per-book indexing status */}
                {(books.length > 0 || studyNotes.length > 0) && (
                  <div className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden">
                    {(studyNotes.length > 0 || (storageHealth?.vaultIndexedNotesCount ?? 0) > 0) && (
                      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2.5 bg-slate-50/60 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                            Study Notes &amp; Obsidian Vault
                          </p>
                          <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                            {Math.min(
                              studyNotes.length,
                              storageHealth?.vaultIndexedNotesCount ?? 0
                            )}
                            /{studyNotes.length} notes indexed
                            {(storageHealth?.vaultIndexBytes ?? 0) > 0
                              ? ` · ${formatFileSize(storageHealth!.vaultIndexBytes!)}`
                              : ''}
                          </p>
                        </div>
                        {onIndexStudyVault && (
                          <button
                            type="button"
                            disabled={busy || indexingBusy || vaultIndexing || studyNotes.length === 0}
                            data-testid="index-study-vault-btn"
                            onClick={() =>
                              void onIndexStudyVault().then(() =>
                                setSuccessMsg('Rebuilt Study Notes & Vault search index.')
                              )
                            }
                            className="vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] shrink-0"
                          >
                            {vaultIndexing
                              ? 'Indexing…'
                              : (storageHealth?.vaultIndexedNotesCount ?? 0) >= studyNotes.length &&
                                  studyNotes.length > 0
                                ? 'Rebuild'
                                : 'Index Notes'}
                          </button>
                        )}
                      </div>
                    )}
                    {books.map((book) => {
                      const indexed = storageHealth?.indexStatsByBook[book.id]?.total ?? 0;
                      const pct =
                        book.totalPages > 0
                          ? Math.min(100, Math.round((indexed / book.totalPages) * 100))
                          : 0;
                      return (
                        <div
                          key={book.id}
                          className="px-3.5 py-2.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                              {book.title}
                            </p>
                            <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                              {indexed.toLocaleString()}/{book.totalPages.toLocaleString()} pp. ({pct}%)
                            </p>
                          </div>
                          {onIndexSingleBook && (
                            <button
                              type="button"
                              disabled={busy || indexingBusy}
                              onClick={() =>
                                void onIndexSingleBook(book.id, { forceReindex: pct >= 100 })
                              }
                              className="vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] shrink-0"
                            >
                              {pct >= 100 ? 'Rebuild' : indexed > 0 ? 'Resume' : 'Index'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Standalone Portable Search Index Backup & Restore */}
              <section className="pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Database
                      className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      Search Index Backup (.vade-index.gz)
                    </h3>
                  </div>
                  {indexBackupEstimate && indexBackupEstimate.rawBytes > 0 && (
                    <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      ~{formatFileSize(indexBackupEstimate.estimatedCompressedBytes)}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed">
                  Exports extracted textbook search text as a compact archive so you can restore
                  instant offline search across reinstalls without re-parsing PDFs.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={busy || indexingBusy || totalIndexedPages === 0 || books.length === 0}
                    data-testid="export-index-backup-btn"
                    onClick={() => void handleExportIndexBackup()}
                    className="vade-btn-primary text-xs"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{indexProgressLabel ?? 'Export Index Archive'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy || indexingBusy || !onRestoreIndexBackup}
                    data-testid="restore-index-backup-pick-btn"
                    onClick={() => void handlePickIndexRestoreFile()}
                    className="vade-btn-secondary text-xs font-semibold"
                  >
                    <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Restore Index</span>
                  </button>
                </div>

                {pendingIndexPayload && pendingIndexPlan && (
                  <div className="rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black p-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                        Ready to restore index: {pendingIndexFileName}
                      </p>
                      <p className="mt-0.5 text-[11px] font-mono-num text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300">
                        {pendingIndexPlan.matchedBookCount} matched ·{' '}
                        {pendingIndexPlan.unmatchedBookCount} unmatched ·{' '}
                        {pendingIndexPlan.restorablePages.toLocaleString()} restorable pp.
                      </p>
                    </div>

                    {pendingIndexPlan.matches.length > 0 && (
                      <div className="divide-y divide-slate-200/70 dark:divide-[#232B35] eink:divide-black eink-dark:divide-white rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden bg-white/80 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black">
                        {pendingIndexPlan.matches.slice(0, 6).map((m) => (
                          <div
                            key={`${m.archiveBook.bookId}_${m.archiveBook.fileName}`}
                            className="px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="min-w-0 truncate font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                              {m.targetBook ? m.targetBook.title : m.archiveBook.title}
                            </span>
                            <span
                              className={`shrink-0 font-mono-num ${
                                m.targetBook
                                  ? 'text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                                  : 'text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300'
                              }`}
                            >
                              {m.confidenceLabel} ({m.archiveBook.pages.length.toLocaleString()} pp.)
                            </span>
                          </div>
                        ))}
                        {pendingIndexPlan.matches.length > 6 && (
                          <div className="px-3 py-1.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                            +{pendingIndexPlan.matches.length - 6} more textbook(s)
                          </div>
                        )}
                      </div>
                    )}

                    {pendingIndexPlan.matchedBookCount === 0 && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 eink:text-black eink-dark:text-white">
                        No matching textbooks found in your library yet. Import your PDFs first,
                        then restore this index.
                      </p>
                    )}

                    <div className="vade-segmented-track grid grid-cols-2 gap-1">
                      {(
                        [
                          { id: 'merge', label: 'Fill missing pages' },
                          { id: 'overwrite', label: 'Overwrite matched' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setIndexRestoreMode(opt.id)}
                          className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs transition-colors ${
                            indexRestoreMode === opt.id
                              ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black font-semibold shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white font-medium'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setPendingIndexPayload(null);
                          setPendingIndexFileName('');
                        }}
                        className="vade-btn-ghost text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={
                          busy || indexingBusy || pendingIndexPlan.matchedBookCount === 0
                        }
                        data-testid="confirm-restore-index-backup-btn"
                        onClick={() => void handleConfirmRestoreIndex()}
                        className="vade-btn-primary text-xs"
                      >
                        Confirm Restore Index
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* Local Storage & Cleanup */}
              <section className="pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <HardDrive
                      className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      Local Device Storage
                    </h3>
                  </div>
                  {storageHealth?.usageBytes !== undefined && (
                    <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      {formatFileSize(storageHealth.usageBytes)} used
                      {storageHealth.quotaBytes
                        ? ` / ${formatFileSize(storageHealth.quotaBytes)}`
                        : ''}
                    </span>
                  )}
                </div>

                {orphanCount > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black p-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200">
                      {orphanCount} unused diagram image{orphanCount === 1 ? '' : 's'} can be
                      removed.
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handlePurgeOrphans()}
                      className="vade-btn-secondary text-xs font-semibold text-[var(--vade-accent-text)]"
                    >
                      Clean Up
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

