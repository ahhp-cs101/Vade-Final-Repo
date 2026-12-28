import { modalFocusRef } from '../lib/focusManagement';
import React from 'react';
import { createPortal } from 'react-dom';
import {
  Archive,
  Download,
  FolderPlus,
  Hash,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { HighlightColor, StudyNoteFolder, StudyNotebook } from '../types/vade';
import {
  NOTEBOOK_COLOR_ORDER,
  STUDY_NOTEBOOK_COLOR_META,
  type FolderTreeNode,
} from '../lib/studyNotesVault';
import { useBackHandler } from '../lib/backNavigation';
import { useScrollLock } from '../lib/scrollLock';

interface TagStat {
  tag: string;
  count: number;
}

interface StudyVaultDrawerSheetProps {
  open: boolean;
  onClose: () => void;
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  folderTree: FolderTreeNode[];
  tagStats: TagStat[];
  totalNotesCount: number;
  dailyNoteCount: number;
  unfiledNoteCount: number;
  noteCountsByNotebook: Map<string, number>;
  activeNotebookId: string;
  activeFolderId: string;
  activeTag: string | null;
  onSelectNotebook: (notebookId: string) => void;
  onSelectFolder: (folderId: string) => void;
  onSelectTag: (tag: string | null) => void;
  onDeleteNotebook: (notebookId: string) => void;
  showNewNotebookForm: boolean;
  onToggleNewNotebookForm: () => void;
  newNotebookName: string;
  onChangeNewNotebookName: (val: string) => void;
  newNotebookColor: HighlightColor;
  onChangeNewNotebookColor: (color: HighlightColor) => void;
  onSubmitNewNotebook: (e: React.FormEvent) => void;
  showNewFolderForm: boolean;
  newFolderParentId: string | null;
  onStartNewFolder: (parentId: string | null) => void;
  onCancelNewFolder: () => void;
  newFolderName: string;
  onChangeNewFolderName: (val: string) => void;
  onSubmitNewFolder: (e: React.FormEvent) => void;
  renderFolderTree: React.ReactNode;
  onOpenObsidianImport?: () => void;
  onExportVaultCollection: () => void;
  onExportVaultZip?: () => void;
  canExportNotes: boolean;
}

export const StudyVaultDrawerSheet: React.FC<StudyVaultDrawerSheetProps> = ({
  open,
  onClose,
  notebooks,
  folders,
  folderTree,
  tagStats,
  totalNotesCount,
  dailyNoteCount,
  unfiledNoteCount,
  noteCountsByNotebook,
  activeNotebookId,
  activeFolderId,
  activeTag,
  onSelectNotebook,
  onSelectFolder,
  onSelectTag,
  onDeleteNotebook,
  showNewNotebookForm,
  onToggleNewNotebookForm,
  newNotebookName,
  onChangeNewNotebookName,
  newNotebookColor,
  onChangeNewNotebookColor,
  onSubmitNewNotebook,
  showNewFolderForm,
  newFolderParentId,
  onStartNewFolder,
  onCancelNewFolder,
  newFolderName,
  onChangeNewFolderName,
  onSubmitNewFolder,
  renderFolderTree,
  onOpenObsidianImport,
  onExportVaultCollection,
  onExportVaultZip,
  canExportNotes,
}) => {
  useScrollLock(open);
  useBackHandler(
    () => {
      if (open) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: true }
  );

  if (!open) return null;

  const sheetNode = (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none lg:hidden vade-backdrop-in"
      onClick={onClose}
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label="Vault notebooks, folders, and tags"
      data-testid="study-vault-drawer-sheet"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-3xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-x border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet vade-sheet-up shadow-2xl"
      >
        <div className="pt-3 pb-1 flex justify-center">
          <span
            aria-hidden="true"
            className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-4 pt-1 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
              Vault &amp; Organization
            </h2>
            <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
              {notebooks.length} notebooks · {folders.length} folders · {tagStats.length} tags
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vault filters"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-5">
          {/* Notebooks */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Notebooks
              </h3>
              <button
                type="button"
                onClick={onToggleNewNotebookForm}
                className="vade-btn-ghost min-h-[34px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Notebook</span>
              </button>
            </div>

            {showNewNotebookForm && (
              <form
                onSubmit={onSubmitNewNotebook}
                className="p-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5"
              >
                <input
                  type="text"
                  value={newNotebookName}
                  onChange={(e) => onChangeNewNotebookName(e.target.value)}
                  placeholder="Notebook name (e.g. ICU Pearls)"
                  aria-label="New notebook name"
                  className="w-full min-h-[38px] px-3 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Notebook color">
                  {NOTEBOOK_COLOR_ORDER.map((col) => {
                    const meta = STUDY_NOTEBOOK_COLOR_META[col];
                    const selected = newNotebookColor === col;
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => onChangeNewNotebookColor(col)}
                        className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg text-xs border ${
                          selected
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
                            : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: meta.swatchHex }}
                          aria-hidden="true"
                        />
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onToggleNewNotebookForm}
                    className="vade-btn-ghost"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="vade-btn-primary"
                  >
                    Create
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-1">
              {(
                [
                  { id: 'all', label: 'All Study Notes', count: totalNotesCount },
                  { id: 'daily', label: 'Daily Study Logs', count: dailyNoteCount },
                  { id: 'unfiled', label: 'Unfiled', count: unfiledNoteCount },
                ] as const
              ).map((scope) => {
                const active = activeNotebookId === scope.id;
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => {
                      onSelectNotebook(scope.id);
                      onClose();
                    }}
                    className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm transition-colors ${
                      active
                        ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold'
                        : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <span>{scope.label}</span>
                    <span className="font-mono-num text-xs opacity-80">{scope.count}</span>
                  </button>
                );
              })}

              {notebooks.map((nb) => {
                const active = activeNotebookId === nb.id;
                const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
                const count = noteCountsByNotebook.get(nb.id) ?? 0;
                return (
                  <div
                    key={nb.id}
                    className={`flex items-center gap-1 rounded-xl pe-1 transition-colors ${
                      active
                        ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                        : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectNotebook(nb.id);
                        onClose();
                      }}
                      className="flex-1 min-w-0 min-h-[44px] px-4 py-2.5 flex items-center gap-2.5 text-start text-sm font-medium"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: meta.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="truncate flex-1">{nb.name}</span>
                      <span className="font-mono-num text-xs opacity-80 shrink-0">{count}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete notebook ${nb.name}`}
                      onClick={() => onDeleteNotebook(nb.id)}
                      className="vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Folders */}
          <section className="space-y-2 pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                Folders
              </h3>
              <div className="flex items-center gap-1">
                {activeFolderId !== 'all' && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectFolder('all');
                      onClose();
                    }}
                    className="vade-btn-ghost min-h-[34px] px-3 text-xs"
                  >
                    Show All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStartNewFolder(null)}
                  className="vade-btn-ghost min-h-[34px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]"
                >
                  <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Folder</span>
                </button>
              </div>
            </div>

            {showNewFolderForm && (
              <form
                onSubmit={onSubmitNewFolder}
                className="p-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5"
              >
                {newFolderParentId && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Inside:{' '}
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {folders.find((f) => f.id === newFolderParentId)?.name}
                    </span>
                  </p>
                )}
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => onChangeNewFolderName(e.target.value)}
                  placeholder="Folder name (e.g. Airway)"
                  aria-label="New folder name"
                  className="w-full min-h-[38px] px-3 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onCancelNewFolder}
                    className="vade-btn-ghost"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="vade-btn-primary"
                  >
                    Create
                  </button>
                </div>
              </form>
            )}

            {folderTree.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-1">No folders yet.</p>
            ) : (
              <div className="space-y-0.5">{renderFolderTree}</div>
            )}
          </section>

          {/* Tags */}
          {tagStats.length > 0 && (
            <section className="space-y-2 pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  Tags
                </h3>
                {activeTag && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTag(null);
                      onClose();
                    }}
                    className="text-xs text-[var(--vade-accent-text)] hover:underline"
                  >
                    Clear #{activeTag}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                {tagStats.slice(0, 24).map((item) => {
                  const selected = activeTag === item.tag;
                  return (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => {
                        onSelectTag(selected ? null : item.tag);
                        onClose();
                      }}
                      className={`inline-flex items-center gap-0.5 min-h-[38px] text-xs font-mono-num transition-colors ${
                        selected
                          ? 'font-semibold underline underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                          : 'text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      <Hash className="w-3 h-3 opacity-70" aria-hidden="true" />
                      <span>{item.tag}</span>
                      <span className="text-[11px] opacity-65">({item.count})</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Obsidian Vault Import & Export */}
          <section className="pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2.5">
            {onOpenObsidianImport && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenObsidianImport();
                }}
                data-testid="drawer-open-obsidian-import-btn"
                className="vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Import Vault</span>
              </button>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              {onExportVaultZip && (
                <button
                  type="button"
                  disabled={!canExportNotes}
                  onClick={() => {
                    onClose();
                    onExportVaultZip();
                  }}
                  data-testid="drawer-export-vault-zip-btn"
                  className="vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap"
                >
                  <Archive className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Export .zip</span>
                </button>
              )}
              <button
                type="button"
                disabled={!canExportNotes}
                onClick={() => {
                  onClose();
                  onExportVaultCollection();
                }}
                data-testid="drawer-export-vault-md-btn"
                className={`vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap ${
                  onExportVaultZip ? '' : 'col-span-2'
                }`}
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Export .md</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheetNode, document.body) : sheetNode;
};
