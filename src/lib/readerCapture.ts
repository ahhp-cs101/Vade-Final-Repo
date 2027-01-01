import type { NoteTextbookCitation, StudyNote, StudyNoteMediaMeta } from '../types/vade';
import { formatNoteMediaMarkdown } from './noteMedia';
import { formatTextbookCitationMarkdown, mergeTagsWithInlineContent } from './studyNotesVault';

/** Prefer the open note, then the latest note citing this book, then the latest note overall. */
export function selectCaptureNote(notes: readonly StudyNote[], activeId: string | null, bookId: string) {
  let latest: StudyNote | undefined;
  let related: StudyNote | undefined;
  for (const note of notes) {
    if (activeId && note.id === activeId) return note;
    if (!latest || note.updatedAt > latest.updatedAt) latest = note;
    if ((!related || note.updatedAt > related.updatedAt) &&
        note.bookCitations.some(c => c.bookId === bookId)) related = note;
  }
  return related ?? latest;
}

export function appendFigureToNote(
  targetNote: StudyNote,
  savedMeta: Pick<StudyNoteMediaMeta, 'id' | 'fileName' | 'kind'>,
  citationRecord: NoteTextbookCitation,
  cleanCaption: string,
  cleanNote: string,
  updatedAt: number
): StudyNote {
  const { bookId, pageNumber: targetPage } = citationRecord;
  const mediaMarkdown = formatNoteMediaMarkdown({
    mediaId: savedMeta.id,
    fileName: savedMeta.fileName,
    caption: cleanCaption,
    kind: savedMeta.kind,
    pageNumber: targetPage,
  });
  const citationMarkdown = formatTextbookCitationMarkdown(citationRecord);
  const blockLines = [mediaMarkdown];
  if (cleanNote && cleanNote !== cleanCaption) {
    blockLines.push(`> ${cleanNote.replace(/\r?\n/g, '\n> ')}`);
  }
  blockLines.push(citationMarkdown);
  const block = blockLines.join('\n');

  const alreadyCited = targetNote.bookCitations.some(
    (c) => c.bookId === bookId && c.pageNumber === targetPage
  );
  const nextCitations = alreadyCited
    ? targetNote.bookCitations
    : [...targetNote.bookCitations, citationRecord];

  const nextContent = targetNote.content.trim()
    ? `${targetNote.content.trimEnd()}\n\n${block}`
    : block;

  return {
    ...targetNote,
    content: nextContent,
    bookCitations: nextCitations,
    tags: mergeTagsWithInlineContent(targetNote.tags, nextContent),
    updatedAt,
  };
}
