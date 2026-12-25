import React from 'react';
import { FolderPlus, Hash, Plus, Search, Trash2, X } from 'lucide-react';
import type { StudyNoteFolder, StudyNotebook } from '../../types/vade';
import {
  NOTEBOOK_COLOR_ORDER,
  STUDY_NOTEBOOK_COLOR_META,
  type FolderTreeNode,
} from '../../lib/studyNotesVault';

export interface StudyNotesDesktopVaultRailProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  totalNotesCount: number;
  dailyNoteCount: number;
  unfiledNoteCount: number;
  notebooks: StudyNotebook[];
  noteCountsByNotebook: Map<string, number>;
  activeNotebookId: string;
  setActiveNotebookId: (id: string) => void;
  onDeleteNotebook: (nbId: string) => void;
  showNewNotebookForm: boolean;
  setShowNewNotebookForm: React.Dispatch<React.SetStateAction<boolean>>;
  newNotebookName: string;
  setNewNotebookName: (v: string) => void;
  newNotebookColor: StudyNotebook['color'];
  setNewNotebookColor: (v: StudyNotebook['color']) => void;
  handleCreateNotebookSubmit: (e: React.FormEvent) => void;
  folders: StudyNoteFolder[];
  folderTree: FolderTreeNode[];
  activeFolderId: string;
  setActiveFolderId: (id: string) => void;
  showNewFolderForm: boolean;
  setShowNewFolderForm: React.Dispatch<React.SetStateAction<boolean>>;
  newFolderParentId: string | null;
  setNewFolderParentId: (id: string | null) => void;
  newFolderName: string;
  setNewFolderName: (v: string) => void;
  desktopNewFolderInputRef: React.RefObject<HTMLInputElement | null>;
  handleCreateFolderSubmit: (e: React.FormEvent) => void;
  renderFolderTreeNodes: (nodes: FolderTreeNode[]) => React.ReactNode;
  tagStats: Array<{ tag: string; count: number }>;
  activeTag: string | null;
  setActiveTag: (tag: string | null) => void;
}

export const StudyNotesDesktopVaultRail: React.FC<StudyNotesDesktopVaultRailProps> = ({
  searchQuery,
  setSearchQuery,
  totalNotesCount,
  dailyNoteCount,
  unfiledNoteCount,
  notebooks,
  noteCountsByNotebook,
  activeNotebookId,
  setActiveNotebookId,
  onDeleteNotebook,
  showNewNotebookForm,
  setShowNewNotebookForm,
  newNotebookName,
  setNewNotebookName,
  newNotebookColor,
  setNewNotebookColor,
  handleCreateNotebookSubmit,
  folders,
  folderTree,
  activeFolderId,
  setActiveFolderId,
  showNewFolderForm,
  setShowNewFolderForm,
  newFolderParentId,
  setNewFolderParentId,
  newFolderName,
  setNewFolderName,
  desktopNewFolderInputRef,
  handleCreateFolderSubmit,
  renderFolderTreeNodes,
  tagStats,
  activeTag,
  setActiveTag,
}) => (
  <>
    {/* Desktop Search Input */}
    <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          dir="auto"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter notes, #tags, citations..."
          aria-label="Filter study notes"
          data-testid="study-notes-search-input"
          className="w-full min-h-[36px] pl-9 pr-8 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 text-start"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="Clear note filter"
            onClick={() => setSearchQuery('')}
            className="vade-icon-btn !w-7 !h-7 !absolute right-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>

    {/* Desktop Notebooks Section */}
    <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
          Notebooks
        </span>
        <button
          type="button"
          data-testid="add-notebook-toggle-btn"
          onClick={() => setShowNewNotebookForm((v) => !v)}
          aria-label="Create color-coded study notebook"
          className="vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {showNewNotebookForm && (
        <form
          onSubmit={handleCreateNotebookSubmit}
          className="pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]"
        >
          <input
            type="text"
            dir="auto"
            value={newNotebookName}
            onChange={(e) => setNewNotebookName(e.target.value)}
            placeholder="Notebook name (e.g. ICU Pearls)"
            aria-label="New notebook name"
            data-testid="new-notebook-name-input"
            className="w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white text-start"
          />
          <div className="flex flex-wrap gap-1" role="group" aria-label="Notebook color">
            {NOTEBOOK_COLOR_ORDER.map((col) => {
              const meta = STUDY_NOTEBOOK_COLOR_META[col];
              const selected = newNotebookColor === col;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => setNewNotebookColor(col)}
                  className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1 min-h-[30px] px-3 py-1 rounded-lg text-[11px] border ${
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
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setShowNewNotebookForm(false)}
              className="vade-btn-ghost min-h-[34px] px-3.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="create-notebook-submit-btn"
              className="vade-btn-primary min-h-[34px] px-4 text-xs"
            >
              Create
            </button>
          </div>
        </form>
      )}

      <div className="space-y-0.5">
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
                setActiveNotebookId(scope.id);
                setActiveFolderId('all');
              }}
              className={`w-full min-h-[38px] px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${
                active
                  ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold'
                  : 'text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
              }`}
            >
              <span className="truncate">{scope.label}</span>
              <span className="font-mono-num text-[11px] opacity-80 shrink-0">
                {scope.count}
              </span>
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
              className={`group flex items-center gap-1 rounded-xl pr-1 transition-colors ${
                active
                  ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                  : 'text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveNotebookId(nb.id);
                  setActiveFolderId('all');
                }}
                className="flex-1 min-w-0 min-h-[38px] px-3.5 py-2 flex items-center gap-2 text-left text-xs font-medium"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: meta.swatchHex }}
                  aria-hidden="true"
                />
                <span dir="auto" className="truncate flex-1 text-start">{nb.name}</span>
                <span className="font-mono-num text-[11px] opacity-80 shrink-0">
                  {count}
                </span>
              </button>
              <button
                type="button"
                aria-label={`Delete notebook ${nb.name}`}
                onClick={() => {
                  onDeleteNotebook(nb.id);
                  if (activeNotebookId === nb.id) setActiveNotebookId('all');
                }}
                className="vade-icon-btn !w-7 !h-7 opacity-0 group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>

    {/* Desktop Nested Folders Section */}
    <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
          Folders
        </span>
        <div className="flex items-center gap-1">
          {activeFolderId !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveFolderId('all')}
              className="vade-btn-ghost min-h-[32px] px-3 text-xs"
            >
              All
            </button>
          )}
          <button
            type="button"
            data-testid="add-folder-toggle-btn"
            onClick={() => {
              setNewFolderParentId(null);
              setShowNewFolderForm((v) => !v);
            }}
            aria-label="Create folder"
            className="vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]"
          >
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Folder</span>
          </button>
        </div>
      </div>

      {showNewFolderForm && (
        <form
          onSubmit={handleCreateFolderSubmit}
          className="pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]"
        >
          {newFolderParentId && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Inside:{' '}
              <span dir="auto" className="font-medium text-slate-700 dark:text-slate-200">
                {folders.find((f) => f.id === newFolderParentId)?.name}
              </span>
            </p>
          )}
          <input
            ref={desktopNewFolderInputRef}
            type="text"
            dir="auto"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name (e.g. Airway)"
            aria-label="New folder name"
            data-testid="new-folder-name-input"
            className="w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white text-start"
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                setShowNewFolderForm(false);
                setNewFolderParentId(null);
              }}
              className="vade-btn-ghost min-h-[34px] px-3.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="create-folder-submit-btn"
              className="vade-btn-primary min-h-[34px] px-4 text-xs"
            >
              Create
            </button>
          </div>
        </form>
      )}

      {folderTree.length === 0 ? (
        <p className="px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400">
          No folders yet.
        </p>
      ) : (
        <div className="space-y-0.5">{renderFolderTreeNodes(folderTree)}</div>
      )}
    </div>

    {/* Desktop Inline Tags Section */}
    {tagStats.length > 0 && (
      <div className="hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
            Tags
          </span>
          {activeTag && (
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className="text-[11px] text-[var(--vade-accent-text)] hover:underline"
            >
              Clear #{activeTag}
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1">
          {tagStats.slice(0, 18).map((item) => {
            const selected = activeTag === item.tag;
            return (
              <button
                key={item.tag}
                type="button"
                onClick={() => setActiveTag(selected ? null : item.tag)}
                className={`inline-flex items-center gap-0.5 min-h-[32px] text-xs font-mono-num transition-colors ${
                  selected
                    ? 'font-semibold underline underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-[var(--vade-accent-text)]'
                }`}
              >
                <Hash className="w-3 h-3 opacity-70" aria-hidden="true" />
                <span>{item.tag}</span>
                <span className="text-[10px] opacity-65">({item.count})</span>
              </button>
            );
          })}
        </div>
      </div>
    )}
  </>
);
