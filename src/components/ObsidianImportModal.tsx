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

  const [collection, setCollection] = useState<DirectoryImportCollection | null>(null);
  const [fallbackNotebookName, setFallbackNotebookName] = useState<string>('Imported Obsidian Vault');
  const [duplicateResolution, setDuplicateResolution] =
    useState<ObsidianDuplicateResolution>('skip');
  const [readingFiles, setReadingFiles] = useState(false);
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
    if (open) {
      folderInputRef.current?.setAttribute('webkitdirectory', '');
      setCollection(null);
      setFallbackNotebookName('Imported Obsidian Vault');
      setDuplicateResolution('skip');
      setReadingFiles(false);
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

  const handlePickDirectory = async () => {
    setErrorMsg(null);
    const dirPicker = (
      window as unknown as {
        showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
      }
    ).showDirectoryPicker;

    if (typeof dirPicker === 'function') {
      try {
        setReadingFiles(true);
        const dirHandle = await dirPicker({ mode: 'read' });
        const result = await readObsidianDirectoryHandle(dirHandle);
        setCollection(result);
        if (result.vaultName) {
          setFallbackNotebookName(result.vaultName);
        }
        if (result.markdownFiles.length === 0) {
          setErrorMsg('No Markdown (.md) notes were found inside the selected folder.');
        }
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to read the selected vault folder.'
          );
        }
      } finally {
        setReadingFiles(false);
      }
      return;
    }

    // Fallback to webkitdirectory file input when File System Access API is unavailable
    folderInputRef.current?.setAttribute('webkitdirectory', '');
    folderInputRef.current?.click();
  };

  const handleFileListSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setReadingFiles(true);
    try {
      const result = await readObsidianFilesFromFileList(files);
      setCollection(result);
      if (result.vaultName) {
        setFallbackNotebookName(result.vaultName);
      }
      if (result.markdownFiles.length === 0) {
        setErrorMsg('No Markdown (.md) notes were found in that selection.');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to parse selected Markdown files.'
      );
    } finally {
      setReadingFiles(false);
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
        className="w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Upload
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h2
              id="obsidian-import-title"
              className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate"
            >
              Import Obsidian Vault
            </h2>
          </div>
          <button
            type="button"
            disabled={importing}
            onClick={onClose}
            aria-label="Close Obsidian vault importer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] disabled:opacity-50"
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

          {/* Hidden native inputs for folder / multi-file fallback */}
          <input
            ref={folderInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              void handleFileListSelected(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={filesInputRef}
            type="file"
            multiple
            accept=".md,.markdown,text/markdown"
            className="hidden"
            onChange={(e) => {
              void handleFileListSelected(e.target.files);
              e.target.value = '';
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={readingFiles || importing}
              onClick={handlePickDirectory}
              data-testid="pick-obsidian-folder-btn"
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#1E4D45]/40 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/8 dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#1E4D45]/15 transition-colors disabled:opacity-50"
            >
              <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{readingFiles ? 'Scanning Vault…' : 'Choose Vault Folder'}</span>
            </button>

            <button
              type="button"
              disabled={readingFiles || importing}
              onClick={() => filesInputRef.current?.click()}
              data-testid="pick-obsidian-files-btn"
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors disabled:opacity-50"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Pick .md Files</span>
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50/90 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {collection && plan && (
            <div className="space-y-3.5 pt-1">
              <div className="rounded-2xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <CheckCircle2
                      className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{collection.vaultName}</span>
                  </span>
                  <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {collection.markdownFiles.length} .md files
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1">
                  <div className="rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white">
                      {plan.previewSummary.newNoteCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">New Notes</div>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.updatedNoteCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Updated</div>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.notebookNames.length}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Notebooks</div>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2">
                    <div className="font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {plan.previewSummary.folderCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Folders</div>
                  </div>
                </div>

                {(plan.skippedDuplicateCount > 0 ||
                  collection.skippedBinaryCount > 0 ||
                  collection.skippedHiddenCount > 0) && (
                  <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 pt-1">
                    Skipped: {plan.skippedDuplicateCount} duplicates · {collection.skippedBinaryCount}{' '}
                    attachments · {collection.skippedHiddenCount} hidden entries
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
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                  Duplicate Title Handling
                </span>
                <div className="grid grid-cols-3 gap-1.5">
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
                        className={`min-h-[40px] px-3 py-2 rounded-xl border text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                            : 'border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white'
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

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={importing}
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!plan || totalPendingChanges === 0 || importing}
              onClick={handleConfirm}
              data-testid="confirm-obsidian-import-btn"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45"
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
