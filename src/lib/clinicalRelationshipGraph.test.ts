import assert from 'node:assert/strict';
import test from 'node:test';
import type { PdfAnnotation, StudyCard, StudyNote, TextbookMeta } from '../types/vade';
import { buildClinicalRelationshipGraph } from './clinicalRelationshipGraph';

const sampleBooks: TextbookMeta[] = [
  {
    id: 'book-miller',
    title: "Miller's Anesthesia",
    fileName: 'miller.pdf',
    fileSizeBytes: 1000,
    totalPages: 500,
    addedAt: 1,
    detectionMethod: 'outline',
    coreStartPage: 1,
    coreEndPage: 500,
    topics: [],
    unsavedAnnotationCount: 0,
  },
];

const sampleNotes: StudyNote[] = [
  {
    id: 'note-1',
    title: 'Airway Management',
    content: 'Review [[Difficult Airway]] and [[RSI Checklist]] #airway',
    tags: ['airway', 'critical'],
    bookCitations: [
      { id: 'c1', bookId: 'book-miller', bookTitle: "Miller's Anesthesia", pageNumber: 120 },
    ],
    createdAt: 1,
    updatedAt: 2,
  },
  {
    id: 'note-2',
    title: 'Difficult Airway',
    content: 'Prepare videolaryngoscopy #airway',
    tags: ['airway'],
    bookCitations: [
      { id: 'c2', bookId: 'book-miller', bookTitle: "Miller's Anesthesia", pageNumber: 125 },
    ],
    createdAt: 1,
    updatedAt: 3,
  },
  {
    id: 'note-3',
    title: 'RSI Checklist',
    content: 'Preoxygenation first.',
    tags: ['critical'],
    bookCitations: [],
    createdAt: 1,
    updatedAt: 4,
  },
  {
    id: 'note-4',
    title: 'Unlinked Pearl',
    content: 'Standalone draft note.',
    tags: [],
    bookCitations: [],
    createdAt: 1,
    updatedAt: 5,
  },
];

const sampleAnnotations: PdfAnnotation[] = [
  {
    id: 'a1',
    bookId: 'book-miller',
    pageNumber: 120,
    kind: 'highlight',
    color: 'rose',
    selectedText: 'Apneic oxygenation',
    noteText: '',
    rects: [],
    createdAt: 1,
    syncedToPdf: false,
    source: 'vade',
  },
];

const sampleCards: StudyCard[] = [
  {
    id: 'card-1',
    bookId: 'book-miller',
    bookTitle: "Miller's Anesthesia",
    topicId: 't1',
    topicTitle: 'Airway',
    pageNumber: 120,
    front: 'RSI dose?',
    back: 'Check weight',
    createdAt: 1,
    stabilityDays: 1,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    dueAt: 1,
  },
];

test('buildClinicalRelationshipGraph connects notes, textbooks, tags, highlights, and orphans deterministically', () => {
  const first = buildClinicalRelationshipGraph({
    notes: sampleNotes,
    books: sampleBooks,
    annotations: sampleAnnotations,
    cards: sampleCards,
    scope: 'all',
    includeBooks: true,
    includeTags: true,
    includeOrphans: true,
  });

  const second = buildClinicalRelationshipGraph({
    notes: sampleNotes,
    books: sampleBooks,
    annotations: sampleAnnotations,
    cards: sampleCards,
    scope: 'all',
    includeBooks: true,
    includeTags: true,
    includeOrphans: true,
  });

  assert.equal(first.stats.totalNotes, 4);
  assert.equal(first.stats.linkedNotes, 3);
  assert.equal(first.stats.orphanNotes, 1);
  assert.equal(first.stats.booksConnected, 1);
  assert.equal(first.stats.wikilinkEdges, 2);
  assert.equal(first.stats.citationEdges, 2);
  assert.equal(first.stats.tagsConnected, 2);

  const bookNode = first.nodeById.get('book:book-miller');
  assert.ok(bookNode);
  assert.equal(bookNode.highlightCount, 1);
  assert.equal(bookNode.cardCount, 1);

  assert.deepEqual(
    first.nodes.map((n) => [n.id, n.x, n.y]),
    second.nodes.map((n) => [n.id, n.x, n.y])
  );
});

test('buildClinicalRelationshipGraph respects focus, orphans, and book scopes', () => {
  const orphans = buildClinicalRelationshipGraph({
    notes: sampleNotes,
    books: sampleBooks,
    annotations: sampleAnnotations,
    cards: sampleCards,
    scope: 'orphans',
    includeBooks: true,
  });
  assert.deepEqual(
    orphans.nodes.map((n) => n.noteId),
    ['note-4']
  );

  const focused = buildClinicalRelationshipGraph({
    notes: sampleNotes,
    books: sampleBooks,
    annotations: sampleAnnotations,
    cards: sampleCards,
    scope: 'focus',
    focusNoteId: 'note-1',
    maxHops: 1,
    includeBooks: true,
    includeTags: false,
  });
  assert.ok(focused.nodeById.has('note:note-1'));
  assert.ok(focused.nodeById.has('note:note-2'));
  assert.ok(focused.nodeById.has('note:note-3'));
  assert.ok(focused.nodeById.has('book:book-miller'));
  assert.equal(focused.nodeById.has('note:note-4'), false);

  const byBook = buildClinicalRelationshipGraph({
    notes: sampleNotes,
    books: sampleBooks,
    annotations: sampleAnnotations,
    cards: sampleCards,
    scope: 'book',
    filterBookId: 'book-miller',
    includeBooks: true,
  });
  assert.equal(byBook.nodeById.has('note:note-1'), true);
  assert.equal(byBook.nodeById.has('note:note-2'), true);
  assert.equal(byBook.nodeById.has('note:note-3'), false);
});

test('buildClinicalRelationshipGraph flags changed citation sources and missing books', () => {
  const changed = buildClinicalRelationshipGraph({
    notes: [
      {
        id: 'n-changed',
        title: 'Edition Check',
        content: '',
        tags: [],
        bookCitations: [
          {
            id: 'c-chg',
            bookId: 'book-miller',
            bookTitle: "Miller's Anesthesia",
            pageNumber: 50,
            source: { capturedAt: 1, fileName: 'old-miller.pdf', bytes: 999 },
          },
          {
            id: 'c-miss',
            bookId: 'book-deleted',
            bookTitle: 'Removed Book',
            pageNumber: 12,
          },
        ],
        createdAt: 1,
        updatedAt: 2,
      },
    ],
    books: sampleBooks,
    annotations: [],
    cards: [],
    scope: 'all',
    includeBooks: true,
  });

  const millerEdge = changed.edges.find((e) => e.targetId === 'book:book-miller');
  const deletedEdge = changed.edges.find((e) => e.targetId === 'book:book-deleted');
  assert.equal(millerEdge?.hasChangedSource, true);
  assert.equal(deletedEdge?.hasMissingSource, true);
});
