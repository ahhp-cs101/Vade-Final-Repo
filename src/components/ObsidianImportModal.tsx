import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, FolderOpen, Upload, X } from 'lucide-react';
import type { StudyNote, StudyNoteFolder, StudyNotebook } from '../types/vade';
import {
  planObsidianVaultImport,
  readObsidianDirectoryHandle,
  readObsidianFilesFromFileList,
  type DirectoryImportCollection,
  type ObsidianDuplicateResolution,
  type ObsidianImportPlan,
} from '../lib/obsidianImporter';
import {
  isNativeAndroid,
  isUserCancelledSafError,
  pickObsidianMarkdownFilesViaNativeSaf,
  pickObsidianVaultFolderViaNativeSaf,
} from '../lib/nativeSafBridge';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';

interface ObsidianImportModalProps {
  open: boolean;
  existingNotebooks: StudyNotebook[];
  existingFolders: StudyNoteFolder[];
  existingNotes: StudyNote[];
  onClose: () => void;
  onConfirmImport: (plan: ObsidianImportPlan) => Promise<void> | void;
}

export const ObsidianImportModal: React.FC<ObsidianImportModalProps> = ({
  open,
  existingNotebooks,
  existingFolders,
  existingNotes,
  onClose,
  onConfirmImport,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const filesInputRef = useRef<HTMLInputElement>(null);
  const sessionTokenRef = useRef(0);

  const [collection, setCollection] = useState<DirectoryImportCollection | null>(null);
  const [fallbackNotebookName, setFallbackNotebookName] = useState<string>('Imported Obsidian Vault');
  const [duplicateResolution, setDuplicateResolution] =
    useState<ObsidianDuplicateResolution>('skip');
  const [readingSource, setReadingSource] = useState<'folder' | 'files' | null>(null);
  const [readProgressLabel, setReadProgressLabel] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useScrollLock(open);
  useDialogFocus(open, { containerRef: dialogRef });
  const { isKeyboardOpen, bottomInset } = useKeyboardViewport();

  useBackHandler(
    () => {
      if (open && !importing) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: !importing }
  );

  useEffect(() => {
    sessionTokenRef.current += 1;
    if (open) {
      folderInputRef.current?.setAttribute('webkitdirectory', '');
      setCollection(null);
      setFallbackNotebookName('Imported Obsidian Vault');
      setDuplicateResolution('skip');
      setReadingSource(null);
      setReadProgressLabel(null);
      setImporting(false);
      setErrorMsg(null);
    }
  }, [open]);

  const plan = useMemo<ObsidianImportPlan | null>(() => {
    if (!collection || collection.markdownFiles.length === 0) return null;
    return planObsidianVaultImport({
      entries: collection.markdownFiles,
      existingNotebooks,
      existingFolders,
      existingNotes,
      fallbackNotebookName,
      duplicateResolution,
    });
  }, [
    collection,
    existingNotebooks,
    existingFolders,
    existingNotes,
    fallbackNotebookName,
    duplicateResolution,
  ]);

  if (!open) return null;

  const readingFiles = readingSource !== null;

  const applyScannedCollection = (
    result: DirectoryImportCollection,
    sourceLabel: 'folder' | 'files'
  ) => {
    setCollection(result);
    if (result.vaultName && sourceLabel === 'folder') {
      setFallbackNotebookName(result.vaultName);
    }
    if (result.markdownFiles.length === 0) {
      setErrorMsg(
        sourceLabel === 'folder'
          ? 'No Markdown (.md) notes were found inside the selected folder.'
          : 'No Markdown (.md) notes were found in that selection.'
      );
    }
  };

  const handlePickDirectory = async () => {
    setErrorMsg(null);
    const activeToken = sessionTokenRef.current;

    if (isNativeAndroid()) {
      try {
        setReadingSource('folder');
        setReadProgressLabel('Opening folder…');
        const res = await pickObsidianVaultFolderViaNativeSaf((done, total) => {
          if (sessionTokenRef.current === activeToken) {
            setReadProgressLabel(`Reading ${done}/${total}…`);
          }
        });
        if (sessionTokenRef.current !== activeToken) return;
        applyScannedCollection(
          {
            vaultName: res.vaultName,
            markdownFiles: res.files,
            skippedBinaryCount: res.skippedBinaryCount,
            skippedHiddenCount: res.skippedHiddenCount,
            skippedErrorCount: res.skippedErrorCount,
          },
          'folder'
        );
      } catch (err) {
        if (sessionTokenRef.current === activeToken && !isUserCancelledSafError(err)) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to read the selected vault folder.'
          );
        }
      } finally {
        if (sessionTokenRef.current === activeToken) {
          setReadingSource(null);
          setReadProgressLabel(null);
        }
      }
      return;
    }

    const dirPicker = (
      window as unknown as {
        showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
      }
    ).showDirectoryPicker;

    if (typeof dirPicker === 'function') {
      try {
        setReadingSource('folder');
        setReadProgressLabel('Scanning Vault…');
        const dirHandle = await dirPicker({ mode: 'read' });
        const result = await readObsidianDirectoryHandle(dirHandle, {
          onProgress: (count) => {
            if (sessionTokenRef.current === activeToken) {
              setReadProgressLabel(`Scanning (${count})…`);
            }
          },
        });
        if (sessionTokenRef.current !== activeToken) return;
        applyScannedCollection(result, 'folder');
      } catch (err) {
        if (sessionTokenRef.current === activeToken && (err as Error)?.name !== 'AbortError') {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to read the selected vault folder.'
          );
        }
      } finally {
        if (sessionTokenRef.current === activeToken) {
          setReadingSource(null);
          setReadProgressLabel(null);
        }
      }
      return;
    }

    // Fallback to webkitdirectory file input when File System Access API is unavailable
    folderInputRef.current?.setAttribute('webkitdirectory', '');
    folderInputRef.current?.click();
  };

  const handlePickMarkdownFiles = async () => {
    setErrorMsg(null);
    const activeToken = sessionTokenRef.current;

    if (isNativeAndroid()) {
      try {
        setReadingSource('files');
        setReadProgressLabel('Opening picker…');
        const res = await pickObsidianMarkdownFilesViaNativeSaf((done, total) => {
          if (sessionTokenRef.current === activeToken) {
            setReadProgressLabel(`Reading ${done}/${total}…`);
          }
        });
        if (sessionTokenRef.current !== activeToken) return;
        applyScannedCollection(
          {
            vaultName: res.vaultName,
            markdownFiles: res.files,
            skippedBinaryCount: res.skippedBinaryCount,
            skippedHiddenCount: res.skippedHiddenCount,
            skippedErrorCount: res.skippedErrorCount,
          },
          'files'
        );
      } catch (err) {
        if (sessionTokenRef.current === activeToken && !isUserCancelledSafError(err)) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to read the selected Markdown files.'
          );
        }
      } finally {
        if (sessionTokenRef.current === activeToken) {
          setReadingSource(null);
          setReadProgressLabel(null);
        }
      }
      return;
    }

    filesInputRef.current?.click();
  };

  const handleFilesSnapshotSelected = async (
    files: File[],
    sourceLabel: 'folder' | 'files'
  ) => {
    if (files.length === 0) return;
    const activeToken = sessionTokenRef.current;
    setErrorMsg(null);
    setReadingSource(sourceLabel);
    setReadProgressLabel(`Reading ${files.length} file${files.length === 1 ? '' : 's'}…`);
    try {
      const result = await readObsidianFilesFromFileList(files, {
        onProgress: (processed, total) => {
          if (sessionTokenRef.current === activeToken) {
            setReadProgressLabel(`Reading ${processed}/${total}…`);
          }
        },
      });
      if (sessionTokenRef.current !== activeToken) return;
      applyScannedCollection(result, sourceLabel);
    } catch (err) {
      if (sessionTokenRef.current === activeToken) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Failed to parse selected Markdown files.'
        );
      }
    } finally {
      if (sessionTokenRef.current === activeToken) {
        setReadingSource(null);
        setReadProgressLabel(null);
      }
    }
  };

  const handleConfirm = async () => {
    if (!plan) return;
    setImporting(true);
    setErrorMsg(null);
    try {
      await onConfirmImport(plan);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Vault import failed.');
    } finally {
      setImporting(false);
    }
  };

  const totalPendingChanges =
    (plan?.notesToCreate.length ?? 0) + (plan?.notesToUpdate.length ?? 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="obsidian-import-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !importing) onClose();
      }}
      style={isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Upload
              className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h2
              id="obsidian-import-title"
              className="font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate"
            >
              Import Obsidian Vault
            </h2>
          </div>
          <button
            type="button"
            disabled={importing}
            onClick={onClose}
            aria-label="Close Obsidian vault importer"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          <p className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed">
            Pick your Obsidian vault folder to preserve subfolders, YAML frontmatter tags, inline{' '}
            <code className="font-mono-num">#tags</code>, and{' '}
            <code className="font-mono-num">[[wikilinks]]</code>. Hidden folders like{' '}
            <code className="font-mono-num">.obsidian</code> are skipped automatically.
          </p>

          {/* Hidden browser inputs for non-native web folder / multi-file fallback */}
          <input
            ref={folderInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              const snapshot = e.target.files ? Array.from(e.target.files) : [];
              e.target.value = '';
              void handleFilesSnapshotSelected(snapshot, 'folder');
            }}
          />
          <input
            ref={filesInputRef}
            type="file"
            multiple
            accept=".md,.markdown,text/markdown,text/plain"
            className="hidden"
            onChange={(e) => {
              const snapshot = e.target.files ? Array.from(e.target.files) : [];
              e.target.value = '';
              void handleFilesSnapshotSelected(snapshot, 'files');
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={readingFiles || importing}
              onClick={() => void handlePickDirectory()}
              data-testid="pick-obsidian-folder-btn"
              className="vade-btn-secondary w-full !min-h-[40px] !border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)] text-xs font-semibold"
            >
              <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {readingSource === 'folder'
                  ? readProgressLabel || 'Scanning Vault…'
                  : 'Choose Vault Folder'}
              </span>
            </button>

            <button
              type="button"
              disabled={readingFiles || importing}
              onClick={() => void handlePickMarkdownFiles()}
              data-testid="pick-obsidian-files-btn"
              className="vade-btn-secondary w-full !min-h-[40px] text-xs"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {readingSource === 'files'
                  ? readProgressLabel || 'Reading Notes…'
                  : 'Pick .md Files'}
              </span>
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50/90 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 break-words">{errorMsg}</span>
            </div>
          )}

          {collection && plan && (
            <div className="space-y-3.5 pt-1">
              <div className="rounded-2xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{collection.vaultName}</span>
                  </span>
                  <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {collection.markdownFiles.length} .md files
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1">
                  <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                      {plan.previewSummary.newNoteCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">New Notes</div>
                  </div>
                  <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.updatedNoteCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Updated</div>
                  </div>
                  <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.notebookNames.length}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Notebooks</div>
                  </div>
                  <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.folderCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Folders</div>
                  </div>
                </div>

                {(plan.skippedDuplicateCount > 0 ||
                  collection.skippedBinaryCount > 0 ||
                  collection.skippedHiddenCount > 0 ||
                  (collection.skippedErrorCount ?? 0) > 0) && (
                  <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 pt-1 break-words">
                    Skipped: {plan.skippedDuplicateCount} duplicates · {collection.skippedBinaryCount}{' '}
                    attachments · {collection.skippedHiddenCount} hidden entries
                    {(collection.skippedErrorCount ?? 0) > 0
                      ? ` · ${collection.skippedErrorCount} unreadable`
                      : ''}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="obsidian-fallback-notebook"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                >
                  Fallback Notebook for Root Notes
                </label>
                <input
                  id="obsidian-fallback-notebook"
                  type="text"
                  value={fallbackNotebookName}
                  onChange={(e) => setFallbackNotebookName(e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                  Duplicate Title Handling
                </span>
                <div className="vade-segmented-track grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'skip', label: 'Skip Existing' },
                      { id: 'update_newer', label: 'Update Newer' },
                      { id: 'copy', label: 'Import Copies' },
                    ] as const
                  ).map((mode) => {
                    const active = duplicateResolution === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setDuplicateResolution(mode.id)}
                        aria-pressed={active}
                        className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] font-semibold leading-tight text-center transition-colors ${
                          active
                            ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={importing}
              onClick={onClose}
              className="vade-btn-ghost text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!plan || totalPendingChanges === 0 || importing}
              onClick={() => void handleConfirm()}
              data-testid="confirm-obsidian-import-btn"
              className="vade-btn-primary text-xs"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {importing
                  ? 'Importing…'
                  : totalPendingChanges > 0
                  ? `Import ${totalPendingChanges} Notes`
                  : 'Import Notes'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
