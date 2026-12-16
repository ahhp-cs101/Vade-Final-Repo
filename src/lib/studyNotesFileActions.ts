import type {
  StudyNote,
  StudyNoteFolder,
  StudyNoteMediaMeta,
  StudyNotebook,
} from '../types/vade';
import {
  exportStudyNoteToMarkdown,
  exportStudyNotesCollectionToMarkdown,
  toSafeMarkdownFileName,
} from './studyNotesVault';
import {
  saveBinaryFileWithAndroidSafFallback,
  saveTextFileWithAndroidSafFallback,
} from './nativeSafBridge';
import { copyTextWithFallback } from './clipboard';
import { buildObsidianVaultZipBytes } from './obsidianImporter';
import { collectReferencedNoteMediaIds } from './noteMedia';
import { getNoteMediaBlobsByIds } from './vadeStorage';
import type { EnqueueToastOptions } from './toastQueue';

export async function exportActiveStudyNoteMarkdown(params: {
  note: StudyNote;
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  onNotify?: (opts: EnqueueToastOptions) => void;
}): Promise<void> {
  const { note, notebooks, folders, onNotify } = params;
  const markdown = exportStudyNoteToMarkdown(note, { notebooks, folders });
  const fileName = toSafeMarkdownFileName(note.title, 'study-note');
  await saveTextFileWithAndroidSafFallback(fileName, markdown, 'text/markdown');
  onNotify?.({ tone: 'success', message: `Exported "${fileName}".` });
}

export async function copyActiveStudyNoteMarkdown(params: {
  note: StudyNote;
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  onCopied: (noteId: string) => void;
  onNotify?: (opts: EnqueueToastOptions) => void;
}): Promise<void> {
  const { note, notebooks, folders, onCopied, onNotify } = params;
  const markdown = exportStudyNoteToMarkdown(note, { notebooks, folders });
  const copied = await copyTextWithFallback(markdown);
  if (copied) {
    onCopied(note.id);
    onNotify?.({ tone: 'success', message: 'Copied study note Markdown to clipboard.' });
    window.setTimeout(() => onCopied(''), 1800);
  } else {
    await exportActiveStudyNoteMarkdown({ note, notebooks, folders, onNotify });
  }
}

export async function exportStudyVaultCollectionMarkdown(params: {
  notes: StudyNote[];
  filteredNotes: StudyNote[];
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  notebooksById: Map<string, StudyNotebook>;
  activeNotebookId: string;
  activeTag: string | null;
  onNotify?: (opts: EnqueueToastOptions) => void;
}): Promise<void> {
  const {
    notes,
    filteredNotes,
    notebooks,
    folders,
    notebooksById,
    activeNotebookId,
    activeTag,
    onNotify,
  } = params;
  const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
  if (targetNotes.length === 0) return;

  const scopeLabel =
    activeNotebookId === 'daily'
      ? 'Daily Study Logs'
      : activeNotebookId === 'unfiled'
        ? 'Unfiled'
        : activeNotebookId !== 'all'
          ? notebooksById.get(activeNotebookId)?.name
          : activeTag
            ? `#${activeTag}`
            : 'All Study Notes';

  const markdown = exportStudyNotesCollectionToMarkdown(targetNotes, {
    notebooks,
    folders,
    scopeLabel,
  });
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `vade-study-notes-${dateStamp}.md`;
  await saveTextFileWithAndroidSafFallback(fileName, markdown, 'text/markdown');
  onNotify?.({
    tone: 'success',
    message: `Exported ${targetNotes.length} study note${targetNotes.length === 1 ? '' : 's'} to Markdown.`,
  });
}

export async function exportStudyVaultZipArchive(params: {
  notes: StudyNote[];
  filteredNotes: StudyNote[];
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  noteMediaMeta: StudyNoteMediaMeta[];
  onNotify?: (opts: EnqueueToastOptions) => void;
}): Promise<void> {
  const { notes, filteredNotes, notebooks, folders, noteMediaMeta, onNotify } = params;
  const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
  if (targetNotes.length === 0) return;
  try {
    const referencedIds = collectReferencedNoteMediaIds(targetNotes, noteMediaMeta);
    const mediaBlobsById =
      referencedIds.size > 0
        ? await getNoteMediaBlobsByIds(Array.from(referencedIds))
        : {};
    const { zipBytes, fileCount, folderCount, attachmentCount, fileName } =
      await buildObsidianVaultZipBytes({
        notes: targetNotes,
        notebooks,
        folders,
        noteMediaMeta,
        mediaBlobsById,
      });
    const res = await saveBinaryFileWithAndroidSafFallback(fileName, zipBytes, 'application/zip');
    if (res.cancelled) return;
    onNotify?.({
      tone: 'success',
      message:
        attachmentCount > 0
          ? `Exported ${fileCount} note${fileCount === 1 ? '' : 's'} and ${attachmentCount} attachment${attachmentCount === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'} to .zip.`
          : `Exported ${fileCount} note${fileCount === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'} to .zip.`,
    });
  } catch (err) {
    onNotify?.({
      tone: 'error',
      message: err instanceof Error ? err.message : 'Unable to export .zip vault archive.',
    });
  }
}
