import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Folder,
  FolderOpen,
  FolderPlus,
} from 'lucide-react';
import type { StudyNoteFolder } from '../../types/vade';
import type { FolderTreeNode } from '../../lib/studyNotesVault';

export interface StudyNotesFolderBrowserProps {
  activeFolderId: string;
  activeFolderTrail: StudyNoteFolder[];
  childFolderNodes: FolderTreeNode[];
  includeSubfolderNotes: boolean;
  onSelectFolder: (folderId: string) => void;
  onExpandFolder: (folderId: string) => void;
  onAddFolder: (parentId: string | null) => void;
  onToggleIncludeSubfolders: () => void;
}

export const StudyNotesFolderBrowser: React.FC<StudyNotesFolderBrowserProps> = ({
  activeFolderId,
  activeFolderTrail,
  childFolderNodes,
  includeSubfolderNotes,
  onSelectFolder,
  onExpandFolder,
  onAddFolder,
  onToggleIncludeSubfolders,
}) => {
  if (activeFolderId === 'all' && childFolderNodes.length === 0) return null;

  return (
    <div
      data-testid="study-notes-folder-browser"
      className="border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white"
    >
      <div className="px-3 py-2 flex items-center justify-between gap-2 bg-slate-50/75 dark:bg-[#111720]/75 eink:bg-neutral-50 eink-dark:bg-neutral-950 border-b border-[var(--vade-border-subtle)]/70">
        <div className="flex items-center gap-1 min-w-0 overflow-x-auto vade-no-scrollbar">
          {activeFolderId !== 'all' ? (
            <>
              <button
                type="button"
                aria-label="Go up one folder"
                onClick={() =>
                  onSelectFolder(
                    activeFolderTrail.length >= 2
                      ? activeFolderTrail[activeFolderTrail.length - 2].id
                      : 'all'
                  )
                }
                className="vade-icon-btn !w-8 !h-8 shrink-0 text-slate-600 dark:text-slate-300"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectFolder('all')}
                className="px-1.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)] whitespace-nowrap shrink-0"
              >
                Root
              </button>
              {activeFolderTrail.map((crumb, idx) => {
                const isLast = idx === activeFolderTrail.length - 1;
                return (
                  <React.Fragment key={crumb.id}>
                    <ChevronRight
                      className="w-3.5 h-3.5 text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      onClick={() => onSelectFolder(crumb.id)}
                      className={`px-1.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 ${
                        isLast
                          ? 'font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                          : 'font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)]'
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </React.Fragment>
                );
              })}
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Folders ({childFolderNodes.length})</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="folder-browser-add-subfolder-btn"
            onClick={() => onAddFolder(activeFolderId !== 'all' ? activeFolderId : null)}
            aria-label={activeFolderId !== 'all' ? 'New subfolder here' : 'New folder'}
            title={activeFolderId !== 'all' ? 'New subfolder' : 'New folder'}
            className="vade-icon-btn !w-8 !h-8 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
          >
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          {childFolderNodes.length > 0 && (
            <button
              type="button"
              data-testid="toggle-subfolder-notes-btn"
              onClick={onToggleIncludeSubfolders}
              className={`shrink-0 min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${
                includeSubfolderNotes
                  ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                  : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {includeSubfolderNotes ? 'By Folder' : 'All Notes'}
            </button>
          )}
        </div>
      </div>

      {childFolderNodes.length > 0 && !includeSubfolderNotes && (
        <div className="lg:hidden divide-y divide-[var(--vade-border-subtle)]/70 eink:divide-black/25 eink-dark:divide-white/25">
          {childFolderNodes.map((node) => (
            <button
              key={node.folder.id}
              type="button"
              data-testid={`folder-row-${node.folder.id}`}
              onClick={() => {
                onSelectFolder(node.folder.id);
                onExpandFolder(node.folder.id);
              }}
              className="w-full min-h-[48px] px-4 py-2.5 text-start flex items-center justify-between gap-3 hover:bg-[var(--vade-surface-hover)] transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0 flex-1">
                <Folder
                  className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                  {node.folder.name}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                {node.children.length > 0 && <span>{node.children.length} dir ·</span>}
                <span>{node.recursiveNoteCount}</span>
                <ChevronRight className="w-4 h-4 opacity-70" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
