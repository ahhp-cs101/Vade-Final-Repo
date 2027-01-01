import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  openDb,
  STORE_ANNOTATIONS,
  STORE_BLOBS,
  STORE_BOOKS,
  STORE_CARD_IMAGES,
  STORE_CARDS,
  STORE_CONCEPT_FACTS,
  STORE_INDEX_META,
  STORE_INVERTED_POSTINGS,
  STORE_LOGS,
  STORE_NOTE_MEDIA,
  STORE_NOTE_MEDIA_META,
  STORE_OCR_REVIEW,
  STORE_PAGE_TEXT,
  STORE_STUDY_NOTE_FOLDERS,
  STORE_STUDY_NOTE_SUMMARIES,
  STORE_STUDY_NOTEBOOKS,
  STORE_STUDY_NOTES,
  VADE_DB_NAME,
  VADE_DB_VERSION,
} from './workspaceDb';
import {
  deleteBookWithOptions,
  deleteStudyNote,
  getAllStudyNoteSummaries,
  getCardImageBlob,
  getCardsForBook,
  getDueCards,
  getIndexedPageEntry,
  getLogsForBook,
  getStudyNotesByTag,
  getStudyNoteSummariesForBook,
  restoreWorkspaceSnapshot,
  saveStudyNote,
  saveStudyNotesBatch,
} from './vadeStorage';
import type { ReadingSessionLog, StudyCard, StudyNote, TextbookMeta } from '../types/vade';

function createPopulatedV8Database(): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(VADE_DB_NAME, 8);
    req.onupgradeneeded = () => {
      const db = req.result;
      db.createObjectStore(STORE_BLOBS);
      db.createObjectStore(STORE_BOOKS, { keyPath: 'id' });
      db.createObjectStore(STORE_ANNOTATIONS, { keyPath: 'id' }).createIndex('by_book', 'bookId');
      db.createObjectStore(STORE_CARDS, { keyPath: 'id' });
      db.createObjectStore(STORE_LOGS, { keyPath: 'id' });
      db.createObjectStore(STORE_CARD_IMAGES);
      db.createObjectStore(STORE_PAGE_TEXT, { keyPath: 'id' }).createIndex('by_book', 'bookId');
      db.createObjectStore(STORE_OCR_REVIEW, { keyPath: 'id' }).createIndex('by_book', 'bookId');
      db.createObjectStore(STORE_INVERTED_POSTINGS, { keyPath: 'token' });
      db.createObjectStore(STORE_INDEX_META, { keyPath: 'id' });
      const facts = db.createObjectStore(STORE_CONCEPT_FACTS, { keyPath: 'id' });
      facts.createIndex('by_book', 'bookId');
      facts.createIndex('by_concept', 'conceptIds', { multiEntry: true });
      db.createObjectStore(STORE_STUDY_NOTEBOOKS, { keyPath: 'id' });
      db.createObjectStore(STORE_STUDY_NOTE_FOLDERS, { keyPath: 'id' }).createIndex(
        'by_notebook',
        'notebookId'
      );
      const notes = db.createObjectStore(STORE_STUDY_NOTES, { keyPath: 'id' });
      notes.createIndex('by_notebook', 'notebookId');
      notes.createIndex('by_folder', 'folderId');
      notes.createIndex('by_daily_date', 'dailyDateIso');
      db.createObjectStore(STORE_NOTE_MEDIA);
      db.createObjectStore(STORE_NOTE_MEDIA_META, { keyPath: 'id' }).createIndex(
        'by_fileName',
        'fileName'
      );
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction(
        [
          STORE_BOOKS,
          STORE_CARDS,
          STORE_CARD_IMAGES,
          STORE_LOGS,
          STORE_PAGE_TEXT,
          STORE_STUDY_NOTES,
        ],
        'readwrite'
      );
      const books: TextbookMeta[] = [
        {
          id: 'book-a',
          title: 'Book A',
          fileName: 'a.pdf',
          fileSizeBytes: 100,
          totalPages: 50,
          addedAt: 10,
          detectionMethod: 'outline',
          coreStartPage: 1,
          coreEndPage: 50,
          topics: [],
          unsavedAnnotationCount: 0,
        },
        {
          id: 'book-b',
          title: 'Book B',
          fileName: 'b.pdf',
          fileSizeBytes: 200,
          totalPages: 80,
          addedAt: 20,
          detectionMethod: 'outline',
          coreStartPage: 1,
          coreEndPage: 80,
          topics: [],
          unsavedAnnotationCount: 0,
        },
      ];
      for (const b of books) tx.objectStore(STORE_BOOKS).put(b);

      const cards: StudyCard[] = [
        {
          id: 'c1',
          bookId: 'book-a',
          bookTitle: 'Book A',
          topicId: 't1',
          topicTitle: 'Airway',
          pageNumber: 1,
          front: 'Q1',
          back: 'A1',
          imageBlobId: 'img-only-a',
          createdAt: 1,
          stabilityDays: 1,
          difficulty: 5,
          reps: 0,
          lapses: 0,
          dueAt: 100,
        },
        {
          id: 'c2',
          bookId: 'book-a',
          bookTitle: 'Book A',
          topicId: 't1',
          topicTitle: 'Airway',
          pageNumber: 2,
          front: 'Q2',
          back: 'A2',
          imageBlobId: 'img-shared',
          createdAt: 2,
          stabilityDays: 1,
          difficulty: 5,
          reps: 0,
          lapses: 0,
          dueAt: 500,
        },
        {
          id: 'c3',
          bookId: 'book-b',
          bookTitle: 'Book B',
          topicId: 't2',
          topicTitle: 'Shock',
          pageNumber: 10,
          front: 'Q3',
          back: 'A3',
          imageBlobId: 'img-shared',
          createdAt: 3,
          stabilityDays: 1,
          difficulty: 5,
          reps: 0,
          lapses: 0,
          dueAt: 200,
        },
      ];
      for (const c of cards) tx.objectStore(STORE_CARDS).put(c);
      tx.objectStore(STORE_CARD_IMAGES).put(new Blob(['only-a']), 'img-only-a');
      tx.objectStore(STORE_CARD_IMAGES).put(new Blob(['shared']), 'img-shared');

      const logs: ReadingSessionLog[] = [
        {
          id: 'l1',
          bookId: 'book-a',
          bookTitle: 'Book A',
          topicId: 't1',
          topicTitle: 'Airway',
          pageRange: 'pp. 1–10',
          completedAt: 1000,
          confidence: 'solid',
          cardsCaptured: 2,
        },
        {
          id: 'l2',
          bookId: 'book-b',
          bookTitle: 'Book B',
          topicId: 't2',
          topicTitle: 'Shock',
          pageRange: 'pp. 10–25',
          completedAt: 2000,
          confidence: 'mastered',
          cardsCaptured: 1,
        },
      ];
      for (const l of logs) tx.objectStore(STORE_LOGS).put(l);

      // Non-canonical primary key to verify by_book_page compound index fallback.
      tx.objectStore(STORE_PAGE_TEXT).put({
        id: 'legacy-key-42',
        bookId: 'book-b',
        pageNumber: 42,
        text: 'compound index lookup hit',
        updatedAt: 1,
      });

      const notes: StudyNote[] = [
        {
          id: 'n1',
          title: 'Airway Note',
          content: 'Preoxygenate before RSI induction.',
          tags: ['airway', 'critical'],
          bookCitations: [
            { id: 'ci1', bookId: 'book-a', bookTitle: 'Book A', pageNumber: 12 },
            { id: 'ci2', bookId: 'book-a', bookTitle: 'Book A', pageNumber: 14 },
            { id: 'ci3', bookId: 'book-b', bookTitle: 'Book B', pageNumber: 20 },
          ],
          createdAt: 10,
          updatedAt: 100,
        },
        {
          id: 'n2',
          title: 'Shock Note',
          content: 'Early vasopressor titration.',
          tags: ['shock'],
          bookCitations: [],
          createdAt: 20,
          updatedAt: 200,
        },
      ];
      for (const n of notes) tx.objectStore(STORE_STUDY_NOTES).put(n);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => reject(tx.error ?? new Error('v8 seed aborted'));
    };
    req.onerror = () => reject(req.error);
  });
}

test('an interrupted summary backfill leaves the v8 database intact and retryable', async t => {
  t.after(() => new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(VADE_DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('Migration fixture database still open'));
  }));
  await createPopulatedV8Database();
  const put = IDBObjectStore.prototype.put;
  let inserted = 0;
  const fault = t.mock.method(IDBObjectStore.prototype, 'put', function (
    this: IDBObjectStore, ...args: Parameters<IDBObjectStore['put']>
  ) {
    const request = put.apply(this, args);
    if (this.name === STORE_STUDY_NOTE_SUMMARIES && ++inserted === 2) {
      request.onsuccess = () => this.transaction.abort();
    }
    return request;
  });
  await assert.rejects(openDb(), { name: 'AbortError' });
  fault.mock.restore();
  assert.equal(inserted, 2);
  const old = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(VADE_DB_NAME);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    assert.equal(old.version, 8);
    assert.equal(old.objectStoreNames.contains(STORE_STUDY_NOTE_SUMMARIES), false);
    const notes = old.transaction(STORE_STUDY_NOTES).objectStore(STORE_STUDY_NOTES);
    assert.equal(notes.indexNames.contains('by_tag'), false);
    const rows = await new Promise<StudyNote[]>((resolve, reject) => {
      const req = notes.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    assert.deepEqual(rows.map(n => n.content), ['Preoxygenate before RSI induction.', 'Early vasopressor titration.']);
  } finally {
    old.close();
  }
  assert.equal((await openDb()).version, 9);
  assert.equal((await getAllStudyNoteSummaries()).length, 2);
});

test('v8 to v9 migration adds indexes, backfills note summaries without content, and serves indexed queries', async () => {
  await createPopulatedV8Database();
  assert.equal(VADE_DB_VERSION, 9);

  const db = await openDb();
  assert.equal(db.version, 9);

  const tx = db.transaction([
    STORE_CARDS,
    STORE_LOGS,
    STORE_PAGE_TEXT,
    STORE_CONCEPT_FACTS,
    STORE_STUDY_NOTES,
    STORE_STUDY_NOTE_SUMMARIES,
  ]);
  assert.ok(tx.objectStore(STORE_CARDS).indexNames.contains('by_book'));
  assert.ok(tx.objectStore(STORE_CARDS).indexNames.contains('by_dueAt'));
  assert.ok(tx.objectStore(STORE_LOGS).indexNames.contains('by_book'));
  assert.ok(tx.objectStore(STORE_LOGS).indexNames.contains('by_completedAt'));
  assert.ok(tx.objectStore(STORE_PAGE_TEXT).indexNames.contains('by_book_page'));
  assert.ok(tx.objectStore(STORE_CONCEPT_FACTS).indexNames.contains('by_book_page'));
  assert.ok(tx.objectStore(STORE_STUDY_NOTES).indexNames.contains('by_updatedAt'));
  assert.ok(tx.objectStore(STORE_STUDY_NOTES).indexNames.contains('by_tag'));
  const summaryStore = tx.objectStore(STORE_STUDY_NOTE_SUMMARIES);
  assert.ok(summaryStore.indexNames.contains('by_notebook'));
  assert.ok(summaryStore.indexNames.contains('by_folder'));
  assert.ok(summaryStore.indexNames.contains('by_updatedAt'));
  assert.ok(summaryStore.indexNames.contains('by_tag'));
  assert.ok(summaryStore.indexNames.contains('by_cited_book'));

  // Backfill omits Markdown content and deduplicates citedBookIds.
  const summaries = await getAllStudyNoteSummaries();
  assert.deepEqual(
    summaries.map((s) => s.id),
    ['n2', 'n1']
  );
  const n1Summary = summaries.find((s) => s.id === 'n1')!;
  assert.equal('content' in (n1Summary as unknown as Record<string, unknown>), false);
  assert.deepEqual(n1Summary.citedBookIds, ['book-a', 'book-b']);
  assert.equal(n1Summary.wordCount, 4);

  // Indexed read helpers.
  assert.deepEqual(
    (await getStudyNoteSummariesForBook('book-a')).map((s) => s.id),
    ['n1']
  );
  assert.deepEqual(
    (await getStudyNotesByTag('critical')).map((n) => n.id),
    ['n1']
  );
  assert.deepEqual(
    (await getCardsForBook('book-a')).map((c) => c.id),
    ['c1', 'c2']
  );
  assert.deepEqual(
    (await getDueCards(250)).map((c) => c.id),
    ['c1', 'c3']
  );
  assert.deepEqual(
    (await getLogsForBook('book-b')).map((l) => l.id),
    ['l2']
  );
  const hit = await getIndexedPageEntry('book-b', 42);
  assert.equal(hit?.text, 'compound index lookup hit');

  // deleteBookWithOptions deletes book-a cards via by_book, drops unreferenced img-only-a,
  // and keeps img-shared because book-b still references it.
  const res = await deleteBookWithOptions('book-a', { deleteLinkedCards: true });
  assert.deepEqual(res.deletedCardIds.sort(), ['c1', 'c2']);
  assert.deepEqual(res.deletedImageIds, ['img-only-a']);
  assert.equal(await getCardImageBlob('img-only-a'), undefined);
  assert.ok(await getCardImageBlob('img-shared'));
  assert.deepEqual(
    (await getCardsForBook('book-b')).map((c) => c.id),
    ['c3']
  );

  // Dual-writes keep study_note_summaries synchronized across save, batch, delete, and restore.
  await saveStudyNote({
    id: 'n3',
    title: 'New Note',
    content: 'One two three',
    tags: ['sepsis'],
    bookCitations: [{ id: 'ci4', bookId: 'book-b', bookTitle: 'Book B', pageNumber: 5 }],
    createdAt: 30,
    updatedAt: 300,
  });
  await saveStudyNotesBatch([
    {
      id: 'n4',
      title: 'Batch Note',
      content: 'Four five',
      tags: ['renal'],
      bookCitations: [],
      createdAt: 40,
      updatedAt: 400,
    },
  ]);
  assert.deepEqual(
    (await getAllStudyNoteSummaries()).map((s) => s.id),
    ['n4', 'n3', 'n2', 'n1']
  );
  assert.deepEqual(
    (await getStudyNoteSummariesForBook('book-b')).map((s) => s.id),
    ['n3', 'n1']
  );

  // A partially populated derived store must not hide an existing citation.
  const partial = db.transaction(STORE_STUDY_NOTE_SUMMARIES, 'readwrite');
  partial.objectStore(STORE_STUDY_NOTE_SUMMARIES).delete('n3');
  assert.deepEqual((await getStudyNoteSummariesForBook('book-b')).map(s => s.id), ['n3', 'n1']);
  const recovered = await getAllStudyNoteSummaries();
  assert.equal(recovered.length, 4);
  assert.ok(recovered.every(row => !('content' in row)));
  db.transaction(STORE_STUDY_NOTE_SUMMARIES, 'readwrite')
    .objectStore(STORE_STUDY_NOTE_SUMMARIES).put(recovered.find(row => row.id === 'n3')!);

  await deleteStudyNote('n4');
  assert.deepEqual(
    (await getAllStudyNoteSummaries()).map((s) => s.id),
    ['n3', 'n2', 'n1']
  );

  await restoreWorkspaceSnapshot({
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    mode: 'replace',
    studyNotes: [
      {
        id: 'restored-1',
        title: 'Restored',
        content: 'Alpha beta',
        tags: ['restored'],
        bookCitations: [],
        createdAt: 50,
        updatedAt: 500,
      },
    ],
  });
  assert.deepEqual(
    (await getAllStudyNoteSummaries()).map((s) => s.id),
    ['restored-1']
  );
});
