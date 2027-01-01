import type { NoteTextbookCitation, PdfAnnotation, StudyCard, StudyNote, TextbookMeta } from '../types/vade';

export function citationSourceChanged(
  source: NoteTextbookCitation['source'],
  book?: TextbookMeta
) {
  return !!source && !!book && (
    source.bytes !== book.fileSizeBytes ||
    source.fileName !== book.fileName ||
    source.edition !== book.bookInfo?.edition
  );
}

interface LinkedNote {
  id: string;
  title: string;
  pages: number[];
  sourceChanged: boolean;
}

export function hasCitedPage(book: TextbookMeta | undefined, page: number) {
  return !!book && Number.isSafeInteger(page) && page > 0 && page <= book.totalPages;
}

interface CitedPage {
  citation: NoteTextbookCitation;
  sourceChanged: boolean;
  highlights: PdfAnnotation[];
  cards: StudyCard[];
}

/** One group per exact source, in citation order. Never infer a link from matching prose. */
export function materialOnCitedPages(
  citations: readonly NoteTextbookCitation[],
  books: ReadonlyMap<string, TextbookMeta>,
  annotations: readonly PdfAnnotation[],
  cards: readonly StudyCard[]
) {
  const pages = new Map<string, Map<number, CitedPage>>();
  const ordered: CitedPage[] = [];
  for (const citation of citations) {
    const { bookId, pageNumber, source } = citation;
    const book = books.get(bookId);
    if (!hasCitedPage(book, pageNumber)) continue;
    if (!pages.has(bookId)) pages.set(bookId, new Map());
    const volume = pages.get(bookId)!;
    let group = volume.get(pageNumber);
    if (!group) {
      group = { citation, sourceChanged: false, highlights: [], cards: [] };
      volume.set(pageNumber, group);
      ordered.push(group);
    }
    group.sourceChanged ||= citationSourceChanged(source, book);
  }
  if (!ordered.length) return ordered;
  for (const ann of annotations) {
    const group = pages.get(ann.bookId)?.get(ann.pageNumber);
    if (group && (ann.selectedText?.trim() || ann.noteText?.trim())) group.highlights.push(ann);
  }
  for (const card of cards) pages.get(card.bookId)?.get(card.pageNumber)?.cards.push(card);
  return ordered.filter(group => group.highlights.length || group.cards.length);
}

/** A shared page is a citation relationship, not evidence of clinical agreement. */
export function notesCitingMatchedPages(
  hits: readonly { bookId: string; pageNumber: number }[],
  books: readonly TextbookMeta[],
  notes: readonly Pick<StudyNote, 'id' | 'title' | 'bookCitations'>[]
) {
  const links = new Map<string, LinkedNote[]>();
  const byId = new Map(books.map(book => [book.id, book]));
  const matched = new Map<string, Set<number>>();
  for (const { bookId, pageNumber } of hits) {
    const book = byId.get(bookId);
    if (!hasCitedPage(book, pageNumber)) continue;
    if (!matched.has(bookId)) matched.set(bookId, new Set());
    matched.get(bookId)!.add(pageNumber);
  }
  if (!matched.size) return links;

  for (const note of notes) {
    if (!note.bookCitations.length) continue;
    const perBook = new Map<string, LinkedNote>();
    for (const { bookId, pageNumber, source } of note.bookCitations) {
      if (!matched.get(bookId)?.has(pageNumber)) continue;
      let link = perBook.get(bookId);
      if (!link) {
        link = { id: note.id, title: note.title || 'Untitled note', pages: [], sourceChanged: false };
        perBook.set(bookId, link);
        if (!links.has(bookId)) links.set(bookId, []);
        links.get(bookId)!.push(link);
      }
      if (!link.pages.includes(pageNumber)) link.pages.push(pageNumber);
      link.sourceChanged ||= citationSourceChanged(source, byId.get(bookId));
    }
    for (const link of perBook.values()) link.pages.sort((a, b) => a - b);
  }
  return links;
}
