import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMatchSnippet,
  findStudyNotesForTopic,
  searchWorkspace,
} from './globalSearch';
import type { PdfAnnotation, StudyCard, StudyNote, TextbookMeta } from '../types/vade';

const BOOKS: TextbookMeta[] = [
  {
    id: 'b1',
    title: 'Miller Anesthesia Compendium',
    fileName: 'miller.pdf',
    fileSizeBytes: 5_000_000,
    totalPages: 40,
    addedAt: 1,
    detectionMethod: 'outline',
    coreStartPage: 4,
    coreEndPage: 36,
    unsavedAnnotationCount: 0,
    topics: [
      {
        id: 't1',
        bookId: 'b1',
        title: 'Malignant Hyperthermia Crisis',
        startPage: 12,
        endPage: 13,
        pageCount: 2,
        depth: 0,
        excluded: false,
        status: 'unread',
        readCount: 0,
      },
      {
        id: 't_ex',
        bookId: 'b1',
        title: 'Index of Malignant Hyperthermia',
        startPage: 39,
        endPage: 40,
        pageCount: 2,
        depth: 0,
        excluded: true,
        status: 'unread',
        readCount: 0,
      },
    ],
  },
];

const ANNOTS: PdfAnnotation[] = [
  {
    id: 'a1',
    bookId: 'b1',
    pageNumber: 12,
    kind: 'highlight',
    color: 'amber',
    rects: [{ x1: 10, y1: 10, x2: 100, y2: 20 }],
    selectedText: 'Initial dantrolene bolus is 2.5 mg/kg IV rapid push.',
    createdAt: 10,
    syncedToPdf: false,
    source: 'vade',
  },
];

const CARDS: StudyCard[] = [
  {
    id: 'c1',
    bookId: 'b1',
    bookTitle: 'Miller Anesthesia Compendium',
    topicId: 't1',
    topicTitle: 'Malignant Hyperthermia Crisis',
    pageNumber: 12,
    front: 'First-line dantrolene dose in MH?',
    back: '2.5 mg/kg IV rapid push, repeat every 5–10 minutes.',
    createdAt: 10,
    stabilityDays: 1,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    dueAt: 10,
  },
];

const STUDY_NOTES: StudyNote[] = [
  {
    id: 'sn1',
    title: 'MH Protocol Checklist',
    content: 'Cool actively and push dantrolene 2.5 mg/kg. #crisis',
    tags: ['pharma'],
    bookCitations: [
      {
        id: 'cit1',
        bookId: 'b1',
        bookTitle: 'Miller Anesthesia Compendium',
        pageNumber: 12,
        topicId: 't1',
        topicTitle: 'Malignant Hyperthermia Crisis',
      },
    ],
    createdAt: 1,
    updatedAt: 50,
  },
  {
    id: 'sn2',
    title: 'Sugammadex Notes',
    content: 'Reversal dosing pearls',
    tags: ['pharma'],
    bookCitations: [],
    createdAt: 2,
    updatedAt: 60,
  },
];

test('searchWorkspace searches across topics, annotations, cards, and PDF page text', () => {
  const all = searchWorkspace({
    query: 'dantrolene',
    books: BOOKS,
    annotations: ANNOTS,
    cards: CARDS,
    studyNotes: STUDY_NOTES,
    pageTextHits: [
      {
        bookId: 'b1',
        bookTitle: 'Miller Anesthesia Compendium',
        pageNumber: 12,
        text: 'Administer dantrolene sodium immediately and call for the MH cart.',
      },
    ],
  });

  const kinds = new Set(all.map((r) => r.kind));
  assert.ok(kinds.has('annotation'));
  assert.ok(kinds.has('card'));
  assert.ok(kinds.has('page_text'));
  assert.ok(kinds.has('study_note'));

  // Filter strictly to annotations
  const annOnly = searchWorkspace({
    query: 'dantrolene',
    books: BOOKS,
    annotations: ANNOTS,
    cards: CARDS,
    filter: 'annotations',
  });
  assert.equal(annOnly.length, 1);
  assert.equal(annOnly[0].annotationId, 'a1');

  // Excludes quarantined topics
  const mhTopics = searchWorkspace({
    query: 'malignant hyperthermia',
    books: BOOKS,
    annotations: ANNOTS,
    cards: CARDS,
    filter: 'textbooks',
  });
  assert.equal(mhTopics.length, 1);
  assert.equal(mhTopics[0].topicId, 't1');
});

test('searchWorkspace supports #tag filters alone and combined with text terms', () => {
  const tagOnly = searchWorkspace({
    query: '#pharma',
    books: BOOKS,
    annotations: ANNOTS,
    cards: CARDS,
    studyNotes: STUDY_NOTES,
  });
  assert.equal(tagOnly.length, 2);
  assert.ok(tagOnly.every((r) => r.kind === 'study_note'));

  const tagAndText = searchWorkspace({
    query: '#pharma dantrolene',
    books: BOOKS,
    annotations: ANNOTS,
    cards: CARDS,
    studyNotes: STUDY_NOTES,
    filter: 'notes',
  });
  assert.equal(tagAndText.length, 1);
  assert.equal(tagAndText[0].noteId, 'sn1');
});

test('findStudyNotesForTopic finds notes citing or mentioning the topic', () => {
  const linked = findStudyNotesForTopic({
    bookId: 'b1',
    topic: BOOKS[0].topics[0],
    notes: STUDY_NOTES,
  });
  assert.equal(linked.length, 1);
  assert.equal(linked[0].note.id, 'sn1');
  assert.ok(linked[0].reason.includes('12'));
});

test('buildMatchSnippet centers excerpt around matched query term', () => {
  const longText = `${'A'.repeat(120)} target clinical threshold ${'B'.repeat(120)}`;
  const snippet = buildMatchSnippet(longText, 'clinical threshold', 60);
  assert.ok(snippet.includes('clinical threshold'));
  assert.ok(snippet.startsWith('…'));
  assert.ok(snippet.endsWith('…'));
});
