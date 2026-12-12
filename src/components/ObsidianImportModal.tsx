import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Archive, CheckCircle2, FileText, FolderOpen, Upload, X } from 'lucide-react';
import type {
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  StudyNoteMediaMeta,
} from '../types/vade';
import {
  getObsidianFolderPickerCapability,
  isZipFileCandidate,
  planObsidianVaultImport,
  readObsidianDirectoryHandle,
  readObsidianFilesFromFileList,
  readObsidianZipFile,
  type DirectoryImportCollection,
  type ObsidianDuplicateResolution,
  type ObsidianFolderPickerCapability,
  type ObsidianImportPlan,
  type ObsidianVaultStructureMode,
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
  existingMedia?: StudyNoteMediaMeta[];
  onClose: () => void;
  onConfirmImport: (plan: ObsidianImportPlan) => Promise<void> | void;
}

export const ObsidianImportModal: React.FC<ObsidianImportModalProps> = ({
  open,
  existingNotebooks,
  existingFolders,
  existingNotes,
  existingMedia = [],
  onClose,
  onConfirmImport,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);
  const filesInputRef = useRef<HTMLInputElement>(null);
  const sessionTokenRef = useRef(0);
  const readAbortRef = useRef<AbortController | null>(null);

  const [collection, setCollection] = useState<DirectoryImportCollection | null>(null);
  const [fallbackNotebookName, setFallbackNotebookName] = useState<string>('Imported Obsidian Vault');
  const [duplicateResolution, setDuplicateResolution] =
    useState<ObsidianDuplicateResolution>('skip');
  const [structureMode, setStructureMode] =
    useState<ObsidianVaultStructureMode>('preserve_folders');
  const [readingSource, setReadingSource] = useState<'folder' | 'zip' | 'files' | null>(null);
  const [readProgressLabel, setReadProgressLabel] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [folderNoticeMsg, setFolderNoticeMsg] = useState<string | null>(null);
  const [folderCapability, setFolderCapability] =
    useState<ObsidianFolderPickerCapability>('directory_picker');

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
    readAbortRef.current?.abort();
    readAbortRef.current = null;
    if (open) {
      const cap = getObsidianFolderPickerCapability({ isNativeAndroid: isNativeAndroid() });
      setFolderCapability(cap);
      if (cap === 'webkitdirectory') {
        folderInputRef.current?.setAttribute('webkitdirectory', '');
      }
      setCollection(null);
      setFallbackNotebookName('Imported Obsidian Vault');
      setDuplicateResolution('skip');
      setStructureMode('preserve_folders');
      setReadingSource(null);
      setReadProgressLabel(null);
      setImporting(false);
      setErrorMsg(null);
      setFolderNoticeMsg(null);
    }
    return () => {
      readAbortRef.current?.abort();
      readAbortRef.current = null;
    };
  }, [open]);

  const plan = useMemo<ObsidianImportPlan | null>(() => {
    if (!collection || collection.markdownFiles.length === 0) return null;
    return planObsidianVaultImport({
      entries: collection.markdownFiles,
      mediaFiles: collection.mediaFiles,
      existingNotebooks,
      existingFolders,
      existingNotes,
      existingMedia,
      fallbackNotebookName,
      duplicateResolution,
      structureMode,
    });
  }, [
    collection,
    existingNotebooks,
    existingFolders,
    existingNotes,
    existingMedia,
    fallbackNotebookName,
    duplicateResolution,
    structureMode,
  ]);

  if (!open) return null;

  const readingFiles = readingSource !== null;
  const isFolderPickerBlocked =
    folderCapability === 'unsupported_mobile_web' || folderCapability === 'iframe_blocked';

  const applyScannedCollection = (
    result: DirectoryImportCollection,
    sourceLabel: 'folder' | 'zip' | 'files'
  ) => {
    setCollection(result);
    if (result.vaultName && (sourceLabel === 'folder' || sourceLabel === 'zip')) {
      setFallbackNotebookName(result.vaultName);
    }
    if (result.markdownFiles.length === 0) {
      setErrorMsg(
        sourceLabel === 'zip'
          ? 'No Markdown (.md) notes were found inside the selected .zip archive.'
          : sourceLabel === 'folder'
            ? 'No Markdown (.md) notes were found inside the selected folder.'
            : 'No Markdown (.md) notes were found in that selection.'
      );
    }
  };

  const getFolderUnsupportedMessage = (cap: ObsidianFolderPickerCapability): string =>
    cap === 'iframe_blocked'
      ? 'Folder browsing is blocked inside embedded preview windows. Use "Import Vault (.zip)" for a whole folder, or "Pick .md Files" for individual notes.'
      : 'Mobile browsers cannot browse whole folders directly. Compress your vault folder to a .zip archive and tap "Import Vault (.zip)", or use "Pick .md Files".';

  const handlePickDirectory = async () => {
    setErrorMsg(null);
    setFolderNoticeMsg(null);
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
            mediaFiles: res.mediaFiles,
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

    const cap = getObsidianFolderPickerCapability({ isNativeAndroid: false });
    setFolderCapability(cap);

    if (cap === 'iframe_blocked' || cap === 'unsupported_mobile_web') {
      setFolderNoticeMsg(getFolderUnsupportedMessage(cap));
      return;
    }

    const dirPicker = (
      window as unknown as {
        showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
      }
    ).showDirectoryPicker;

    if (cap === 'directory_picker' && typeof dirPicker === 'function') {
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
        if (sessionTokenRef.current === activeToken) {
          const errName = (err as Error)?.name;
          if (errName === 'SecurityError' || errName === 'NotAllowedError') {
            setFolderCapability('iframe_blocked');
            setFolderNoticeMsg(getFolderUnsupportedMessage('iframe_blocked'));
          } else if (errName !== 'AbortError') {
            setErrorMsg(
              err instanceof Error ? err.message : 'Unable to read the selected vault folder.'
            );
          }
        }
      } finally {
        if (sessionTokenRef.current === activeToken) {
          setReadingSource(null);
          setReadProgressLabel(null);
        }
      }
      return;
    }

    // Desktop Safari / Firefox fallback using webkitdirectory
    const input = folderInputRef.current;
    if (!input) {
      setFolderNoticeMsg(getFolderUnsupportedMessage('unsupported_mobile_web'));
      return;
    }

    input.value = '';
    input.setAttribute('webkitdirectory', '');
    input.setAttribute('directory', '');

    let sawBlur = false;
    const onWindowBlur = () => {
      sawBlur = true;
    };
    window.addEventListener('blur', onWindowBlur, { once: true });
    input.click();
    window.setTimeout(() => {
      window.removeEventListener('blur', onWindowBlur);
      if (
        sessionTokenRef.current === activeToken &&
        !sawBlur &&
        document.hasFocus() &&
        (!input.files || input.files.length === 0)
      ) {
        setFolderCapability('unsupported_mobile_web');
        setFolderNoticeMsg(getFolderUnsupportedMessage('unsupported_mobile_web'));
      }
    }, 450);
  };

  const handlePickZipArchive = () => {
    setErrorMsg(null);
    setFolderNoticeMsg(null);
    if (zipInputRef.current) {
      zipInputRef.current.value = '';
      zipInputRef.current.click();
    }
  };

  const handlePickMarkdownFiles = async () => {
    setErrorMsg(null);
    setFolderNoticeMsg(null);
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
            mediaFiles: res.mediaFiles,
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

    if (filesInputRef.current) {
      filesInputRef.current.value = '';
      filesInputRef.current.click();
    }
  };

  const handleFilesSnapshotSelected = async (
    files: File[],
    sourceLabel: 'folder' | 'zip' | 'files',
    inputEl: HTMLInputElement | null
  ) => {
    if (files.length === 0) return;
    const activeToken = sessionTokenRef.current;
    readAbortRef.current?.abort();
    const controller = new AbortController();
    readAbortRef.current = controller;

    const zipFiles = files.filter((f) => isZipFileCandidate(f.name, f.type));
    const looseFiles = files.filter((f) => !isZipFileCandidate(f.name, f.type));
    const effectiveSource: 'folder' | 'zip' | 'files' =
      zipFiles.length > 0 ? 'zip' : sourceLabel;

    setErrorMsg(null);
    setFolderNoticeMsg(null);
    setReadingSource(effectiveSource);
    setReadProgressLabel(
      effectiveSource === 'zip'
        ? 'Scanning .zip index…'
        : `Reading ${files.length} file${files.length === 1 ? '' : 's'}…`
    );
    try {
      let finalResult: DirectoryImportCollection;

      if (zipFiles.length > 0) {
        const mergedMarkdown: DirectoryImportCollection['markdownFiles'] = [];
        const mergedMedia: NonNullable<DirectoryImportCollection['mediaFiles']> = [];
        let skippedBinaryCount = 0;
        let skippedHiddenCount = 0;
        let skippedErrorCount = 0;
        let resolvedVaultName = '';

        for (const zipFile of zipFiles) {
          const zipRes = await readObsidianZipFile(zipFile, {
            signal: controller.signal,
            onProgress: (processed, total) => {
              if (sessionTokenRef.current === activeToken) {
                setReadProgressLabel(`Unpacking ${processed}/${total}…`);
              }
            },
          });
          if (!resolvedVaultName && zipRes.vaultName) {
            resolvedVaultName = zipRes.vaultName;
          }
          mergedMarkdown.push(...zipRes.markdownFiles);
          if (zipRes.mediaFiles) mergedMedia.push(...zipRes.mediaFiles);
          skippedBinaryCount += zipRes.skippedBinaryCount;
          skippedHiddenCount += zipRes.skippedHiddenCount;
          skippedErrorCount += zipRes.skippedErrorCount ?? 0;
        }

        if (looseFiles.length > 0) {
          const looseRes = await readObsidianFilesFromFileList(looseFiles, {
            signal: controller.signal,
            onProgress: (processed, total) => {
              if (sessionTokenRef.current === activeToken) {
                setReadProgressLabel(`Reading ${processed}/${total}…`);
              }
            },
          });
          mergedMarkdown.push(...looseRes.markdownFiles);
          if (looseRes.mediaFiles) mergedMedia.push(...looseRes.mediaFiles);
          skippedBinaryCount += looseRes.skippedBinaryCount;
          skippedHiddenCount += looseRes.skippedHiddenCount;
          skippedErrorCount += looseRes.skippedErrorCount ?? 0;
        }

        finalResult = {
          vaultName: resolvedVaultName || 'Imported Obsidian Vault',
          markdownFiles: mergedMarkdown,
          mediaFiles: mergedMedia,
          skippedBinaryCount,
          skippedHiddenCount,
          skippedErrorCount,
        };
      } else {
        finalResult = await readObsidianFilesFromFileList(files, {
          signal: controller.signal,
          onProgress: (processed, total) => {
            if (sessionTokenRef.current === activeToken) {
              setReadProgressLabel(`Reading ${processed}/${total}…`);
            }
          },
        });
      }

      if (sessionTokenRef.current !== activeToken) return;
      applyScannedCollection(finalResult, effectiveSource);
    } catch (err) {
      if (sessionTokenRef.current === activeToken && !controller.signal.aborted) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : effectiveSource === 'zip'
              ? 'Failed to unpack selected .zip archive.'
              : 'Failed to parse selected Markdown files.'
        );
      }
    } finally {
      if (inputEl) {
        inputEl.value = '';
      }
      if (readAbortRef.current === controller) {
        readAbortRef.current = null;
      }
      if (sessionTokenRef.current === activeToken) {
        setReadingSource(null);
        setReadProgressLabel(null);
      }
    }
  };

  const handleConfirm = async () => {
    if (!plan) return;
    const activeToken = sessionTokenRef.current;
    setImporting(true);
    setErrorMsg(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 0));
      await onConfirmImport(plan);
      if (sessionTokenRef.current === activeToken) {
        onClose();
      }
    } catch (err) {
      if (sessionTokenRef.current === activeToken) {
        setErrorMsg(err instanceof Error ? err.message : 'Vault import failed.');
      }
    } finally {
      if (sessionTokenRef.current === activeToken) {
        setImporting(false);
      }
    }
  };

  const totalPendingChanges =
    (plan?.notesToCreate.length ?? 0) + (plan?.notesToUpdate.length ?? 0);

  const modalNode = (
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
            {isFolderPickerBlocked ? (
              <>
                Compress your Obsidian vault folder to a{' '}
                <code className="font-mono-num">.zip</code> file in your device Files app and tap{' '}
                <strong className="font-semibold">Import Vault (.zip)</strong> to preserve
                subfolders, YAML tags, and <code className="font-mono-num">[[wikilinks]]</code>.
              </>
            ) : (
              <>
                Pick your Obsidian vault folder (or a <code className="font-mono-num">.zip</code>{' '}
                archive) to preserve subfolders, YAML frontmatter tags, inline{' '}
                <code className="font-mono-num">#tags</code>, and{' '}
                <code className="font-mono-num">[[wikilinks]]</code>. Hidden folders like{' '}
                <code className="font-mono-num">.obsidian</code> are skipped automatically.
              </>
            )}
          </p>

          {/* Hidden browser inputs for folder, .zip vault archive, and multi-file fallback */}
          <input
            ref={folderInputRef}
            type="file"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const inputEl = e.currentTarget;
              const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
              void handleFilesSnapshotSelected(snapshot, 'folder', inputEl);
            }}
          />
          <input
            ref={zipInputRef}
            type="file"
            accept=".zip,application/zip,application/x-zip-compressed"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            data-testid="obsidian-zip-file-input"
            onChange={(e) => {
              const inputEl = e.currentTarget;
              const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
              void handleFilesSnapshotSelected(snapshot, 'zip', inputEl);
            }}
          />
          <input
            ref={filesInputRef}
            type="file"
            multiple
            accept=".md,.markdown,.zip,text/markdown,text/x-markdown,text/plain,application/zip,application/x-zip-compressed,image/*,audio/*,video/*,application/pdf,.png,.jpg,.jpeg,.webp,.gif,.svg,.avif,.mp3,.wav,.m4a,.ogg,.aac,.flac,.mp4,.webm,.mov,.pdf"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const inputEl = e.currentTarget;
              const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
              void handleFilesSnapshotSelected(snapshot, 'files', inputEl);
            }}
          />

          <div
            className={`grid grid-cols-1 gap-2.5 ${
              isFolderPickerBlocked ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
            }`}
          >
            {!isFolderPickerBlocked && (
              <button
                type="button"
                disabled={readingFiles || importing}
                onClick={() => void handlePickDirectory()}
                data-testid="pick-obsidian-folder-btn"
                className="vade-btn-secondary w-full !min-h-[44px] text-xs !border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)] font-semibold whitespace-nowrap"
              >
                <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {readingSource === 'folder'
                    ? readProgressLabel || 'Scanning Vault…'
                    : 'Choose Vault Folder'}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={readingFiles || importing}
              onClick={handlePickZipArchive}
              data-testid="import-obsidian-zip-btn"
              className={`vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap ${
                isFolderPickerBlocked
                  ? '!border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)] font-semibold'
                  : ''
              }`}
            >
              <Archive className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {readingSource === 'zip'
                  ? readProgressLabel || 'Unpacking .zip…'
                  : 'Import Vault (.zip)'}
              </span>
            </button>

            <button
              type="button"
              disabled={readingFiles || importing}
              onClick={() => void handlePickMarkdownFiles()}
              data-testid="pick-obsidian-files-btn"
              className="vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {readingSource === 'files'
                  ? readProgressLabel || 'Reading Notes…'
                  : 'Pick .md Files'}
              </span>
            </button>
          </div>

          {folderNoticeMsg && (
            <div
              data-testid="obsidian-folder-capability-notice"
              className="rounded-xl border border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--vade-ink)] eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white flex items-start gap-2 leading-relaxed"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">{folderNoticeMsg}</span>
            </div>
          )}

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
                    {collection.markdownFiles.length} .md
                    {(collection.mediaFiles?.length ?? 0) > 0
                      ? ` · ${collection.mediaFiles!.length} media`
                      : ''}
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center pt-1">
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
                      {plan.previewSummary.folderCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Folders</div>
                  </div>
                  <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.notebookNames.length}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Notebooks</div>
                  </div>
                  <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2 col-span-2 sm:col-span-1">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.attachmentCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Media</div>
                  </div>
                </div>

                {(plan.skippedDuplicateCount > 0 ||
                  collection.skippedBinaryCount > 0 ||
                  collection.skippedHiddenCount > 0 ||
                  (collection.skippedErrorCount ?? 0) > 0) && (
                  <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 pt-1 break-words">
                    Skipped: {plan.skippedDuplicateCount} duplicates · {collection.skippedBinaryCount}{' '}
                    unsupported files · {collection.skippedHiddenCount} hidden entries
                    {(collection.skippedErrorCount ?? 0) > 0
                      ? ` · ${collection.skippedErrorCount} unreadable`
                      : ''}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                  Folder Structure
                </span>
                <div className="vade-segmented-track grid grid-cols-2 gap-1">
                  {(
                    [
                      { id: 'preserve_folders', label: 'Preserve Folder Tree' },
                      { id: 'top_dir_as_notebook', label: 'Top Folders → Notebooks' },
                    ] as const
                  ).map((mode) => {
                    const active = structureMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setStructureMode(mode.id)}
                        aria-pressed={active}
                        className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-2 py-1 rounded-lg text-[11px] font-semibold leading-tight text-center transition-colors ${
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

              <div className="space-y-1.5">
                <label
                  htmlFor="obsidian-fallback-notebook"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
                >
                  {structureMode === 'preserve_folders'
                    ? 'Vault Notebook Name'
                    : 'Fallback Notebook for Root Notes'}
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

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
