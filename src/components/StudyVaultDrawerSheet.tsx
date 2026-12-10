import React from 'react';
import {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none lg:hidden vade-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Vault notebooks, folders, and tags"
      data-testid="study-vault-drawer-sheet"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-3xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t border-x border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet vade-sheet-up shadow-2xl"
      >
        <div className="pt-3 pb-1 flex justify-center">
          <span
            aria-hidden="true"
            className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-4 pt-1 pb-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
          <div>
            <h2 className="font-display text-base font-semibold text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white">
              Vault &amp; Organization
            </h2>
            <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              {notebooks.length} notebooks · {folders.length} folders · {tagStats.length} tags
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vault filters"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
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
                className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Notebook</span>
              </button>
            </div>

            {showNewNotebookForm && (
              <form
                onSubmit={onSubmitNewNotebook}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5"
              >
                <input
                  type="text"
                  value={newNotebookName}
                  onChange={(e) => onChangeNewNotebookName(e.target.value)}
                  placeholder="Notebook name (e.g. ICU Pearls)"
                  aria-label="New notebook name"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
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
                        className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs border ${
                          selected
                            ? 'border-[#1E4D45] bg-[#1E4D45]/10 dark:border-[#4DA897] dark:bg-[#4DA897]/20 eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
                            : 'border-slate-200 dark:border-[#26303B] text-slate-600 dark:text-slate-300'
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
                    className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold"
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
                        ? 'bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black font-semibold'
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
                    className={`flex items-center gap-1 rounded-xl pr-1 transition-colors ${
                      active
                        ? 'bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                        : 'text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectNotebook(nb.id);
                        onClose();
                      }}
                      className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2.5 flex items-center gap-2.5 text-left text-sm font-medium"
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
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Folders */}
          <section className="space-y-2 pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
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
                    className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                  >
                    Show All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStartNewFolder(null)}
                  className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                >
                  <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Folder</span>
                </button>
              </div>
            </div>

            {showNewFolderForm && (
              <form
                onSubmit={onSubmitNewFolder}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5"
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
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onCancelNewFolder}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold"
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
            <section className="space-y-2 pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white">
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
                    className="text-xs text-[#1E4D45] dark:text-[#7CD0BF] hover:underline"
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
                          ? 'font-semibold underline underline-offset-2 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white'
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
          <section className="pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {onOpenObsidianImport && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenObsidianImport();
                }}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Import Vault</span>
              </button>
            )}
            <button
              type="button"
              disabled={!canExportNotes}
              onClick={() => {
                onClose();
                onExportVaultCollection();
              }}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] disabled:opacity-45"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Export Notes .md</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
