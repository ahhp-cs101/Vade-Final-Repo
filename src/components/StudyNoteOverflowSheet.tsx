import { modalFocusRef } from '../lib/focusManagement';
import React, { useEffect, useState } from 'react';
import {
  AudioLines,
  Check,
  Copy,
  Download,
  Eye,
  Folder,
  Layers,
  Maximize2,
  NotebookPen,
  Paperclip,
  Pin,
  PinOff,
  Ruler,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { StudyNote, StudyNotebook } from '../types/vade';
import { STUDY_NOTEBOOK_COLOR_META } from '../lib/studyNotesVault';
import { countStudyNoteWords } from '../lib/markdownEngine';
import { useBackHandler } from '../lib/backNavigation';
import { useScrollLock } from '../lib/scrollLock';

interface FolderChoice {
  id: string;
  pathLabel: string;
}

interface StudyNoteOverflowSheetProps {
  open: boolean;
  onClose: () => void;
  note: StudyNote;
  notebooks: StudyNotebook[];
  availableFolders: FolderChoice[];
  bionicEnabled: boolean;
  rulerEnabled: boolean;
  followListenOpen: boolean;
  canCreateFlashcard: boolean;
  copiedJustNow: boolean;
  onChangeNotebook: (notebookId: string | undefined) => void;
  onChangeFolder: (folderId: string | undefined) => void;
  onToggleBionic: () => void;
  onToggleRuler: () => void;
  onToggleFollowListen: () => void;
  onOpenFocusRead: () => void;
  onOpenFind?: () => void;
  onCreateFlashcard: () => void;
  onTogglePin: () => void;
  onCopyMarkdown: () => void;
  onExportMarkdown: () => void;
  onAttachMedia?: () => void;
  onDeleteNote: () => void;
}

export const StudyNoteOverflowSheet: React.FC<StudyNoteOverflowSheetProps> = ({
  open,
  onClose,
  note,
  notebooks,
  availableFolders,
  bionicEnabled,
  rulerEnabled,
  followListenOpen,
  canCreateFlashcard,
  copiedJustNow,
  onChangeNotebook,
  onChangeFolder,
  onToggleBionic,
  onToggleRuler,
  onToggleFollowListen,
  onOpenFocusRead,
  onOpenFind,
  onCreateFlashcard,
  onTogglePin,
  onCopyMarkdown,
  onExportMarkdown,
  onAttachMedia,
  onDeleteNote,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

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

  useEffect(() => {
    if (!open) setConfirmDelete(false);
  }, [open, note.id]);

  if (!open) return null;

  const rowCls =
    'w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-start text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none vade-backdrop-in"
      onClick={onClose}
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label="Note actions and settings"
      data-testid="study-note-overflow-sheet"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-x md:border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet md:pb-5 vade-sheet-up md:vade-modal-in shadow-2xl"
      >
        {/* Mobile Drag Handle */}
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <span
            aria-hidden="true"
            className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
          />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-2 md:pt-4 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
              {note.title || 'Untitled Note'}
            </h2>
            <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              {countStudyNoteWords(note.content)} words · {note.bookCitations.length} citations
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close note options"
            className="vade-icon-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          {/* Placement: Notebook & Folder */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1">
              Organization
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white px-1">
                  <NotebookPen className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                  <span>Notebook</span>
                </span>
                <select
                  aria-label="Assign study notebook"
                  value={note.notebookId ?? ''}
                  onChange={(e) => onChangeNotebook(e.target.value || undefined)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"
                >
                  <option value="">Unfiled</option>
                  {notebooks.map((nb) => (
                    <option key={nb.id} value={nb.id}>
                      {nb.name} ({STUDY_NOTEBOOK_COLOR_META[nb.color].label})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white px-1">
                  <Folder className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                  <span>Folder</span>
                </span>
                <select
                  aria-label="Assign folder"
                  value={note.folderId ?? ''}
                  onChange={(e) => onChangeFolder(e.target.value || undefined)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"
                >
                  <option value="">No Folder</option>
                  {availableFolders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.pathLabel}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Reading Aids & Study Tools */}
          <div className="space-y-1 pt-2 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1 pb-1">
              Reading &amp; Study Tools
            </p>

            <button
              type="button"
              onClick={() => {
                onToggleFollowListen();
                onClose();
              }}
              aria-pressed={followListenOpen}
              data-testid="study-note-follow-listen-toggle"
              className={rowCls}
            >
              <span className="inline-flex items-center gap-3">
                <AudioLines className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" aria-hidden="true" />
                <span>Follow &amp; Listen Bar</span>
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                  followListenOpen
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400'
                }`}
              >
                {followListenOpen ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFocusRead();
              }}
              data-testid="study-note-focus-read-btn"
              className={rowCls}
            >
              <span className="inline-flex items-center gap-3">
                <Maximize2 className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" aria-hidden="true" />
                <span>Focus Reading Mode</span>
              </span>
            </button>

            {onOpenFind && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFind();
                }}
                data-testid="study-note-overflow-find-btn"
                className={rowCls}
              >
                <span className="inline-flex items-center gap-3">
                  <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white" aria-hidden="true" />
                  <span>Find in Note</span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleBionic}
              aria-pressed={bionicEnabled}
              data-testid="study-note-bionic-toggle"
              className={rowCls}
            >
              <span className="inline-flex items-center gap-3">
                <Eye className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white" aria-hidden="true" />
                <span>Bionic Reading</span>
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                  bionicEnabled
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400'
                }`}
              >
                {bionicEnabled ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleRuler}
              aria-pressed={rulerEnabled}
              data-testid="study-note-ruler-toggle"
              className={rowCls}
            >
              <span className="inline-flex items-center gap-3">
                <Ruler className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white" aria-hidden="true" />
                <span>Reading Ruler</span>
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                  rulerEnabled
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400'
                }`}
              >
                {rulerEnabled ? 'On' : 'Off'}
              </span>
            </button>

            {canCreateFlashcard && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCreateFlashcard();
                }}
                data-testid="study-note-create-card-btn"
                className={rowCls}
              >
                <span className="inline-flex items-center gap-3">
                  <Layers className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" aria-hidden="true" />
                  <span>Create Flashcard / Smart Cloze</span>
                </span>
              </button>
            )}
          </div>

          {/* Note Actions */}
          <div className="space-y-1 pt-2 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1 pb-1">
              Note Actions
            </p>

            {onAttachMedia && (
              <button
                type="button"
                data-testid="study-note-overflow-attach-media"
                onClick={() => {
                  onClose();
                  onAttachMedia();
                }}
                className={rowCls}
              >
                <span className="inline-flex items-center gap-3">
                  <Paperclip className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" aria-hidden="true" />
                  <span>Attach Image / Audio / Video / PDF</span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onTogglePin();
              }}
              className={rowCls}
            >
              <span className="inline-flex items-center gap-3">
                {note.pinned ? (
                  <PinOff className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" aria-hidden="true" />
                ) : (
                  <Pin className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white" aria-hidden="true" />
                )}
                <span>{note.pinned ? 'Unpin from top' : 'Pin note to top'}</span>
              </span>
            </button>

            <button type="button" onClick={onCopyMarkdown} className={rowCls}>
              <span className="inline-flex items-center gap-3">
                {copiedJustNow ? (
                  <Check className="w-4 h-4 text-[var(--vade-accent-muted)]" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white" aria-hidden="true" />
                )}
                <span>{copiedJustNow ? 'Copied Markdown' : 'Copy as Obsidian Markdown'}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onExportMarkdown();
                onClose();
              }}
              className={rowCls}
            >
              <span className="inline-flex items-center gap-3">
                <Download className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white" aria-hidden="true" />
                <span>Export Note (.md)</span>
              </span>
            </button>

            {confirmDelete ? (
              <div className="mt-2 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-rose-50/70 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-rose-800 dark:text-rose-200 eink:text-black eink-dark:text-white">
                  Delete this note permanently?
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="vade-btn-ghost"
                  >
                    Keep
                  </button>
                  <button
                    type="button"
                    data-testid="confirm-delete-study-note-btn"
                    onClick={() => {
                      onDeleteNote();
                      onClose();
                    }}
                    className="relative min-h-[36px] px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold whitespace-nowrap touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                data-testid="delete-study-note-btn"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-start text-sm font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50/80 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Delete Note</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
