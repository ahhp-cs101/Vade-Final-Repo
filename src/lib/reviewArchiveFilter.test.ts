import test from 'node:test';
import assert from 'node:assert/strict';
import type { StudyCard } from '../types/vade';
import {
  applyStudyCardEdits,
  computeReviewArchiveCounts,
  filterReviewArchiveCards,
} from './reviewArchiveFilter';

const NOW = 1_700_000_000_000;

const SAMPLE_CARDS: StudyCard[] = [
  {
    id: 'c1',
    bookId: 'book-1',
    bookTitle: "Miller's Anesthesia",
    topicId: 't1',
    topicTitle: 'Malignant Hyperthermia',
    pageNumber: 142,
    front: 'First-line drug for MH?',
    back: 'Dantrolene 2.5 mg/kg IV',
    createdAt: NOW - 5000,
    stabilityDays: 1,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    dueAt: NOW - 1000,
  },
  {
    id: 'c2',
    bookId: '__study_note__',
    bookTitle: 'Study Notes',
    topicId: 'note-1',
    topicTitle: 'Airway Pearls',
    pageNumber: 1,
    front: 'Mallampati IV shows?',
    back: 'Hard palate only',
    createdAt: NOW - 4000,
    stabilityDays: 4,
    difficulty: 4,
    reps: 2,
    lapses: 0,
    dueAt: NOW + 86_400_000,
  },
  {
    id: 'c3',
    bookId: 'manual',
    bookTitle: 'Clinical Pearls',
    topicId: 'manual',
    topicTitle: 'Spaced Recall',
    pageNumber: 1,
    front: 'MAC of Sevoflurane?',
    back: '2.0%',
    createdAt: NOW - 3000,
    stabilityDays: 1,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    dueAt: NOW,
  },
];

test('computeReviewArchiveCounts separates due, notes/manual, and book cards', () => {
  assert.deepEqual(computeReviewArchiveCounts(SAMPLE_CARDS, NOW), {
    all: 3,
    due: 2,
    notes: 2,
    books: 1,
  });
});

test('filterReviewArchiveCards filters by scope, bookId, and search query', () => {
  const due = filterReviewArchiveCards(SAMPLE_CARDS, {
    query: '',
    scope: 'due',
    bookId: 'all',
    nowMs: NOW,
  });
  assert.deepEqual(
    due.map((c) => c.id),
    ['c1', 'c3']
  );

  const noteSearch = filterReviewArchiveCards(SAMPLE_CARDS, {
    query: 'palate',
    scope: 'notes',
    bookId: 'all',
    nowMs: NOW,
  });
  assert.deepEqual(
    noteSearch.map((c) => c.id),
    ['c2']
  );

  const byBook = filterReviewArchiveCards(SAMPLE_CARDS, {
    query: '',
    scope: 'books',
    bookId: 'book-1',
    nowMs: NOW,
  });
  assert.deepEqual(
    byBook.map((c) => c.id),
    ['c1']
  );
});

test('applyStudyCardEdits trims updates and preserves non-empty values', () => {
  const updated = applyStudyCardEdits(SAMPLE_CARDS[0], {
    front: '  Updated front?  ',
    back: '  Updated back!  ',
    topicTitle: '  MH Emergency ',
  });
  assert.equal(updated.front, 'Updated front?');
  assert.equal(updated.back, 'Updated back!');
  assert.equal(updated.topicTitle, 'MH Emergency');
});
