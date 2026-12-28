import { useSettings } from '../../lib/settings';
import React from 'react';
import { ChevronRight, Pin } from 'lucide-react';
import type { StudyNote, StudyNotebook } from '../../types/vade';
import { STUDY_NOTEBOOK_COLOR_META } from '../../lib/studyNotesVault';
import { stripObsidianMarkdownForPreview } from '../../lib/markdownEngine';

export interface StudyNoteListItemProps {
  note: StudyNote;
  notebook?: StudyNotebook;
  folderPathLabel: string;
  isSelected: boolean;
  onSelect: (noteId: string) => void;
}

/**
 * Memoized Study Note row so typing in the active editor, toggling popovers,
 * or changing toolbar state skips re-rendering untouched list items.
 */
export const StudyNoteListItem: React.FC<StudyNoteListItemProps> = React.memo(
  ({ note, notebook, folderPathLabel, isSelected, onSelect }) => {
    const hidePreviews=useSettings().values.hidePreviews;
    const meta = notebook ? STUDY_NOTEBOOK_COLOR_META[notebook.color] : null;
    const cleanPreview = React.useMemo(
      () => stripObsidianMarkdownForPreview(note.content, 115),
      [note.content]
    );
    const updatedLabel = React.useMemo(
      () =>
        new Date(note.updatedAt).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
      [note.updatedAt]
    );

    return (
      <button
        type="button"
        data-testid={`study-note-list-item-${note.id}`}
        onClick={() => onSelect(note.id)}
        className={`w-full min-h-[68px] px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_76px] ${
          isSelected
            ? 'lg:bg-[var(--vade-accent-soft)] lg:eink:bg-neutral-100 lg:eink-dark:bg-neutral-900 hover:bg-[var(--vade-surface-hover)]'
            : 'hover:bg-[var(--vade-surface-hover)]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="inline-flex items-center gap-2 min-w-0">
              {meta && (
                <span
                  className="w-2 h-2 rounded-full shrink-0 border border-black/20"
                  style={{ backgroundColor: meta.swatchHex }}
                  aria-hidden="true"
                />
              )}
              <span
                dir="auto"
                className="text-sm lg:text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate"
              >
                {note.title || 'Untitled Note'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
              {note.pinned && <Pin className="w-3 h-3" aria-label="Pinned" />}
              {updatedLabel}
            </span>
          </div>
          {cleanPreview && !hidePreviews && (
            <p
              dir="auto"
              className="mt-1 text-xs text-slate-600 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1"
            >
              {cleanPreview}
            </p>
          )}
          {(notebook || folderPathLabel || note.tags.length > 0 || note.bookCitations.length > 0) && (
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono-num text-slate-400 dark:text-slate-500 truncate">
              {notebook && <bdi className="shrink-0">{notebook.name}</bdi>}
              {folderPathLabel && (
                <span className="inline-flex items-center gap-1 truncate">
                  {notebook ? '· ' : ''}
                  <bdi>{folderPathLabel}</bdi>
                </span>
              )}
              {note.tags.length > 0 && (
                <span className="truncate">
                  {notebook || folderPathLabel ? '· ' : ''}
                  <bdi>
                    {note.tags
                      .slice(0, 3)
                      .map((t) => `#${t}`)
                      .join(' ')}
                  </bdi>
                </span>
              )}
              {note.bookCitations.length > 0 && (
                <span className="shrink-0">
                  {notebook || folderPathLabel || note.tags.length > 0 ? '· ' : ''}
                  {note.bookCitations.length}{' '}
                  {note.bookCitations.length === 1 ? 'citation' : 'citations'}
                </span>
              )}
            </div>
          )}
        </div>
        <ChevronRight
          className="w-4 h-4 text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white shrink-0 lg:hidden"
          aria-hidden="true"
        />
      </button>
    );
  }
);
StudyNoteListItem.displayName = 'StudyNoteListItem';
