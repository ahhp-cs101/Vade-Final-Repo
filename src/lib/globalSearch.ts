import type {
  PdfAnnotation,
  StudyCard,
  StudyNote,
  StudyNotebook,
  TextbookMeta,
  TopicSection,
} from '../types/vade';
import { mergeTagsWithInlineContent } from './studyNotesVault';
import { extractTagFilterFromQuery } from './vaultSearchIndex';

export type SearchResultKind = 'topic' | 'page_text' | 'annotation' | 'card' | 'study_note';

export interface GlobalSearchResult {
  id: string;
  kind: SearchResultKind;
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  topicId?: string;
  title: string;
  snippet: string;
  score: number;
  cardId?: string;
  annotationId?: string;
  noteId?: string;
}

export interface PageTextSearchHit {
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  text: string;
}

/**
 * Extracts a clean excerpt centered around the first occurrence of any query term.
 */
export function buildMatchSnippet(source: string, query: string, maxLen: number = 140): string {
  const clean = source.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;

  const lower = clean.toLowerCase();
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  let matchIdx = lower.indexOf(query.toLowerCase().trim());
  if (matchIdx < 0) {
    for (const term of terms) {
      const idx = lower.indexOf(term);
      if (idx >= 0) {
        matchIdx = idx;
        break;
      }
    }
  }

  if (matchIdx < 0) {
    return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
  }

  const start = Math.max(0, matchIdx - Math.floor(maxLen * 0.32));
  const end = Math.min(clean.length, start + maxLen);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

function scoreTextMatch(haystack: string, normalizedQuery: string, terms: string[]): number {
  const lower = haystack.toLowerCase();
  if (!lower) return 0;
  if (lower.includes(normalizedQuery)) {
    return lower.startsWith(normalizedQuery) ? 100 : 80;
  }
  if (terms.length > 1 && terms.every((t) => lower.includes(t))) {
    return 60;
  }
  return 0;
}

export function noteMatchesRequiredTags(note: StudyNote, requiredTags: string[]): boolean {
  if (requiredTags.length === 0) return true;
  const noteTags = mergeTagsWithInlineContent(note.tags, note.content).map((t) => t.toLowerCase());
  if (noteTags.length === 0) return false;
  return requiredTags.every((req) => noteTags.some((t) => t === req || t.startsWith(req)));
}

/**
 * Performs unified offline search across textbook topics, PDF highlights/notes,
 * flashcards, and Study Notes (including `#tag` filtering).
 */
export function searchWorkspace(params: {
  query: string;
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  studyNotes?: StudyNote[];
  studyNotebooks?: StudyNotebook[];
  pageTextHits?: PageTextSearchHit[];
  filter?: 'all' | 'textbooks' | 'annotations' | 'cards' | 'notes';
  limit?: number;
}): GlobalSearchResult[] {
  const { tags: requiredTags, textQuery } = extractTagFilterFromQuery(params.query);
  const normalized = textQuery.replace(/\s+/g, ' ').trim().toLowerCase();
  const hasTagFilter = requiredTags.length > 0;
  if (!hasTagFilter && normalized.length < 2) return [];

  const terms = normalized ? normalized.split(' ').filter((t) => t.length >= 2) : [];
  const filter = params.filter ?? 'all';
  const limit = params.limit ?? 60;
  const bookById = new Map(params.books.map((b) => [b.id, b]));
  const notebookById = new Map((params.studyNotebooks ?? []).map((nb) => [nb.id, nb]));
  const results: GlobalSearchResult[] = [];

  // 1. Textbook outlines, subjects, summaries & topic titles (only when free-text query >= 2 chars)
  if (normalized.length >= 2 && (filter === 'all' || filter === 'textbooks')) {
    for (const book of params.books) {
      const bookSubjects = book.subjects?.join(' ') ?? '';
      for (const topic of book.topics) {
        if (topic.excluded || topic.isContainerNode) continue;
        const subTitles = topic.subSections?.map((s) => s.title).join(' ') ?? '';
        const concepts = topic.keyConcepts?.join(' ') ?? '';
        const combined = [
          topic.title,
          topic.chapterTitle ?? '',
          topic.subject ?? '',
          topic.summary ?? '',
          concepts,
          subTitles,
          book.title,
          bookSubjects,
        ]
          .filter(Boolean)
          .join(' ');
        const score = scoreTextMatch(combined, normalized, terms);
        if (score > 0) {
          const fallbackMeta = topic.subject
            ? `${topic.subject} · pp. ${topic.startPage}–${topic.endPage}`
            : topic.chapterTitle
              ? `${topic.chapterTitle} · pp. ${topic.startPage}–${topic.endPage}`
              : `Textbook section · pp. ${topic.startPage}–${topic.endPage}`;
          results.push({
            id: `topic_${book.id}_${topic.id}`,
            kind: 'topic',
            bookId: book.id,
            bookTitle: book.title,
            pageNumber: topic.startPage,
            topicId: topic.id,
            title: topic.title,
            snippet: topic.summary
              ? `${topic.summary.slice(0, 115)}${topic.summary.length > 115 ? '…' : ''}`
              : fallbackMeta,
            score: score + 10,
          });
        }
      }
    }

    // Optional full-text PDF page matches
    for (const hit of params.pageTextHits ?? []) {
      const score = scoreTextMatch(hit.text, normalized, terms);
      if (score > 0) {
        results.push({
          id: `page_${hit.bookId}_${hit.pageNumber}`,
          kind: 'page_text',
          bookId: hit.bookId,
          bookTitle: hit.bookTitle,
          pageNumber: hit.pageNumber,
          title: `${hit.bookTitle} · p. ${hit.pageNumber}`,
          snippet: buildMatchSnippet(hit.text, normalized),
          score: score - 5,
        });
      }
    }
  }

  // 2. Highlights & Notes
  if (normalized.length >= 2 && (filter === 'all' || filter === 'annotations')) {
    for (const ann of params.annotations) {
      const content = `${ann.selectedText ?? ''} ${ann.noteText ?? ''}`.trim();
      if (!content) continue;
      const score = scoreTextMatch(content, normalized, terms);
      if (score > 0) {
        const book = bookById.get(ann.bookId);
        results.push({
          id: `ann_${ann.id}`,
          kind: 'annotation',
          bookId: ann.bookId,
          bookTitle: book?.title ?? 'Textbook',
          pageNumber: ann.pageNumber,
          title: `${ann.kind === 'ink' ? 'Handwriting' : 'Highlight'} · p. ${ann.pageNumber}`,
          snippet: buildMatchSnippet(content, normalized),
          score: score + 5,
          annotationId: ann.id,
        });
      }
    }
  }

  // 3. Flashcards (Clinical Pearls)
  if (normalized.length >= 2 && (filter === 'all' || filter === 'cards')) {
    for (const card of params.cards) {
      const combined = `${card.front} ${card.back} ${card.topicTitle} ${card.bookTitle}`;
      const score = scoreTextMatch(combined, normalized, terms);
      if (score > 0) {
        results.push({
          id: `card_${card.id}`,
          kind: 'card',
          bookId: card.bookId,
          bookTitle: card.bookTitle,
          pageNumber: card.pageNumber,
          topicId: card.topicId,
          title: card.front,
          snippet: buildMatchSnippet(card.back, normalized),
          score: score + 8,
          cardId: card.id,
        });
      }
    }
  }

  // 4. Standalone Study Notes (Personal Knowledge Vault)
  if (filter === 'all' || filter === 'notes') {
    for (const note of params.studyNotes ?? []) {
      if (hasTagFilter && !noteMatchesRequiredTags(note, requiredTags)) {
        continue;
      }

      const notebook = note.notebookId ? notebookById.get(note.notebookId) : undefined;
      const tags = mergeTagsWithInlineContent(note.tags, note.content);
      const citationsText = note.bookCitations
        .map((c) => `${c.bookTitle} p.${c.pageNumber} ${c.topicTitle ?? ''}`)
        .join(' ');

      let score = 0;
      if (normalized.length >= 2) {
        const titleScore = scoreTextMatch(note.title, normalized, terms);
        const metaAndBody = [
          note.title,
          notebook?.name ?? '',
          tags.map((t) => `#${t}`).join(' '),
          citationsText,
          note.content,
        ]
          .filter(Boolean)
          .join(' ');
        const bodyScore = scoreTextMatch(metaAndBody, normalized, terms);
        score = Math.max(titleScore > 0 ? titleScore + 18 : 0, bodyScore);
      } else if (hasTagFilter) {
        score = 88;
      }

      if (score > 0) {
        const metaLabel = notebook
          ? notebook.name
          : note.isDailyNote
            ? 'Daily Study Log'
            : 'Study Note';
        const snippetSource = note.content.trim() || tags.map((t) => `#${t}`).join(' ') || metaLabel;
        results.push({
          id: `study_note_${note.id}`,
          kind: 'study_note',
          bookId: '__study_notes__',
          bookTitle:
            tags.length > 0
              ? `${metaLabel} · ${tags
                  .slice(0, 3)
                  .map((t) => `#${t}`)
                  .join(' ')}`
              : metaLabel,
          pageNumber: 1,
          title: note.title || 'Untitled Note',
          snippet: buildMatchSnippet(snippetSource, normalized || requiredTags[0] || ''),
          score: score + (note.pinned ? 5 : 0) + (hasTagFilter ? 6 : 0),
          noteId: note.id,
        });
      }
    }
  }

  return results
    .sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber)
    .slice(0, limit);
}

export type TopicNote = Pick<StudyNote, 'id' | 'title' | 'bookCitations' | 'updatedAt'> & Partial<Pick<StudyNote, 'content'>>;
export interface LinkedTopicStudyNote {
  note: TopicNote;
  reason: string;
  score: number;
}

/**
 * Finds Study Notes connected to a textbook topic via explicit textbook/page citations
 * or direct title/keyword overlap (used inside ExploreView's RelatedBooksPanel).
 */
export function findStudyNotesForTopic(params: {
  bookId: string;
  topic: TopicSection;
  notes: TopicNote[];
  limit?: number;
}): LinkedTopicStudyNote[] {
  const { bookId, topic, notes, limit = 5 } = params;
  if (notes.length === 0) return [];

  const titleClean = topic.title.trim().toLowerCase();
  const titleWords = titleClean
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);

  const hits: LinkedTopicStudyNote[] = [];

  for (const note of notes) {
    let bestScore = 0;
    let reason = '';

    for (const cite of note.bookCitations) {
      if (cite.bookId !== bookId) continue;
      if (cite.topicId && cite.topicId === topic.id) {
        if (100 > bestScore) {
          bestScore = 100;
          reason = `Cites p. ${cite.pageNumber} (${topic.title})`;
        }
      } else if (cite.pageNumber >= topic.startPage && cite.pageNumber <= topic.endPage) {
        if (92 > bestScore) {
          bestScore = 92;
          reason = `Cites p. ${cite.pageNumber} in this section`;
        }
      } else if (45 > bestScore) {
        bestScore = 45;
        reason = `Cites this textbook (p. ${cite.pageNumber})`;
      }
    }

    const titleLower = (note.title || '').toLowerCase();
    const bodyLower = (note.content || '').toLowerCase();
    if (titleClean.length >= 4) {
      if (titleLower.includes(titleClean)) {
        if (85 > bestScore) {
          bestScore = 85;
          reason = reason || 'Note title matches topic';
        }
      } else if (bodyLower.includes(titleClean)) {
        if (70 > bestScore) {
          bestScore = 70;
          reason = reason || 'Mentions topic in note';
        }
      } else if (titleWords.length >= 2 && titleWords.every((w) => titleLower.includes(w) || bodyLower.includes(w))) {
        if (55 > bestScore) {
          bestScore = 55;
          reason = reason || 'Covers matching clinical terms';
        }
      }
    }

    if (bestScore >= 55) {
      hits.push({ note, reason, score: bestScore });
    }
  }

  return hits
    .sort((a, b) => b.score - a.score || b.note.updatedAt - a.note.updatedAt)
    .slice(0, limit);
}
