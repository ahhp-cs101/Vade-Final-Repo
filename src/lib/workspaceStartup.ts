import type {
  PdfAnnotation, ReadingSessionLog, StudyCard, StudyNote, StudyNotebook,
  StudyNoteFolder, StudyNoteMediaMeta, TextbookMeta,
} from '../types/vade';
import {
  getAllAnnotations, getAllBooks, getAllCards, getAllLogs, getAllNoteMediaMeta,
  getAllStudyNoteFolders, getAllStudyNotebooks, getAllStudyNotes,
} from './vadeStorage';

/** Only collections needed at startup. Blobs and page indexes stay in storage. */
export interface WorkspaceStartupReader {
  books(): Promise<TextbookMeta[]>;
  annotations(): Promise<PdfAnnotation[]>;
  cards(): Promise<StudyCard[]>;
  logs(): Promise<ReadingSessionLog[]>;
  notebooks(): Promise<StudyNotebook[]>;
  folders(): Promise<StudyNoteFolder[]>;
  notes(): Promise<StudyNote[]>;
  mediaMeta(): Promise<StudyNoteMediaMeta[]>;
}

const indexedDbReader: WorkspaceStartupReader = {
  books: getAllBooks,
  annotations: getAllAnnotations,
  cards: getAllCards,
  logs: getAllLogs,
  notebooks: getAllStudyNotebooks,
  folders: getAllStudyNoteFolders,
  notes: getAllStudyNotes,
  mediaMeta: getAllNoteMediaMeta,
};

// A rejected collection must never appear as an empty one to setup, sync or backup.
export async function readWorkspaceStartup(reader: WorkspaceStartupReader = indexedDbReader) {
  const [books, annotations, cards, logs, notebooks, folders, notes, mediaMeta] =
    await Promise.all([
      reader.books(), reader.annotations(), reader.cards(), reader.logs(),
      reader.notebooks(), reader.folders(), reader.notes(), reader.mediaMeta(),
    ]);
  return { books, annotations, cards, logs, notebooks, folders, notes, mediaMeta };
}
