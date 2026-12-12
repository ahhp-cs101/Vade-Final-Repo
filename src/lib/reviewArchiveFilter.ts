import type { StudyCard } from '../types/vade';

export type ReviewArchiveScope = 'all' | 'due' | 'notes' | 'books';

export interface ReviewArchiveFilterOptions {
  query: string;
  scope: ReviewArchiveScope;
  bookId: string;
  nowMs: number;
}

export function filterReviewArchiveCards(
  cards: StudyCard[],
  opts: ReviewArchiveFilterOptions
): StudyCard[] {
  const q = opts.query.trim().toLowerCase();

  return cards.filter((c) => {
    if (opts.scope === 'due' && c.dueAt > opts.nowMs) return false;
    if (opts.scope === 'notes' && c.bookId !== '__study_note__' && c.bookId !== 'manual') {
      return false;
    }
    if (opts.scope === 'books' && (c.bookId === '__study_note__' || c.bookId === 'manual')) {
      return false;
    }
    if (opts.bookId !== 'all' && c.bookId !== opts.bookId) {
      return false;
    }
    if (!q) return true;
    return (
      c.front.toLowerCase().includes(q) ||
      c.back.toLowerCase().includes(q) ||
      c.topicTitle.toLowerCase().includes(q) ||
      c.bookTitle.toLowerCase().includes(q)
    );
  });
}

export function computeReviewArchiveCounts(cards: StudyCard[], nowMs: number): {
  all: number;
  due: number;
  notes: number;
  books: number;
} {
  let due = 0;
  let notes = 0;
  let books = 0;
  for (const c of cards) {
    if (c.dueAt <= nowMs) due += 1;
    if (c.bookId === '__study_note__' || c.bookId === 'manual') notes += 1;
    else books += 1;
  }
  return {
    all: cards.length,
    due,
    notes,
    books,
  };
}

export function applyStudyCardEdits(
  card: StudyCard,
  patch: { front: string; back: string; topicTitle?: string }
): StudyCard {
  const nextFront = patch.front.trim();
  const nextBack = patch.back.trim();
  const nextTopic = patch.topicTitle !== undefined ? patch.topicTitle.trim() : undefined;
  return {
    ...card,
    front: nextFront || card.front,
    back: nextBack || card.back,
    ...(nextTopic ? { topicTitle: nextTopic } : {}),
  };
}
