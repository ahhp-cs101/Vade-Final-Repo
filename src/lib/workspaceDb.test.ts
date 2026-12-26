import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IdbInvertedBackend } from './idbInvertedBackend';
import { openDb, VADE_DB_NAME, VADE_DB_VERSION } from './workspaceDb';
import {
  commitAnnotatedPdf, commitStudyVaultImport, getAllBooks, getAllStudyNotebooks, getAllStudyNotes,
  getAnnotationsForBook, getPdfBlob, restoreWorkspaceSnapshot, saveAnnotation, saveImportedBook, saveStudyNote,
} from './vadeStorage';
import type { PdfAnnotation, StudyNote, TextbookMeta } from '../types/vade';

test('a timed out open closes its late connection and permits retry', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let closed = false;
  const request = { result: { close() { closed = true; } } } as unknown as IDBOpenDBRequest;
  const stub = t.mock.method(indexedDB, 'open', () => request);
  const pending = openDb();
  t.mock.timers.tick(12_000);
  await assert.rejects(pending, /Timed out/);
  request.onsuccess?.(new Event('success'));
  assert.ok(closed);
  stub.mock.restore();
});

test('worker-first upgrade repairs incomplete v6 stores after an older tab releases its lock', async () => {
  const old = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(VADE_DB_NAME, 6);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('pdf_blobs').put(new Blob(['preserved']), 'book');
      req.result.createObjectStore('annotations', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const worker = new IdbInvertedBackend('worker-idb-bm25');
  try {
    await assert.rejects(worker.getStatus(), /blocked/);
  } finally {
    old.close();
  }
  assert.equal((await worker.getStatus()).ready, true);
  const db = await openDb();
  assert.equal(db.version, VADE_DB_VERSION);
  assert.equal(await (await getPdfBlob('book'))?.text(), 'preserved');
  const tx = db.transaction(['annotations', 'study_notes', 'note_media', 'note_media_meta']);
  assert.ok(tx.objectStore('annotations').indexNames.contains('by_book'));
  assert.ok(tx.objectStore('study_notes').indexNames.contains('by_daily_date'));
  assert.ok(tx.objectStore('note_media_meta').indexNames.contains('by_fileName'));
});

test('a synchronous clone failure after restore clears rolls back every store', async () => {
  const note: StudyNote = {
    id: 'safe', title: 'Original', content: 'unchanged', tags: [], bookCitations: [], createdAt: 1, updatedAt: 2,
  };
  await saveStudyNote(note);
  const invalid = { ...note, id: 'invalid', nonSerializable() {} };
  await assert.rejects(restoreWorkspaceSnapshot({
    books: [], annotations: [], logs: [], cards: [], mode: 'replace',
    studyNotes: [{ ...note, title: 'replacement' }, invalid],
  }), { name: 'DataCloneError' });
  assert.deepEqual(await getAllStudyNotes(), [note]);
});

test('vault imports roll back earlier notebook inserts on a note collision', async () => {
  const note: StudyNote = {
    id: 'collision', title: 'Keep', content: 'original', tags: [], bookCitations: [], createdAt: 1, updatedAt: 1,
  };
  await saveStudyNote(note);
  await assert.rejects(commitStudyVaultImport({
    notebooksToCreate: [{ id: 'vault', name: 'Vault', color: 'amber', createdAt: 1, updatedAt: 1 }],
    foldersToCreate: [], notesToCreate: [note], notesToUpdate: [],
  }), { name: 'ConstraintError' });
  assert.equal((await getAllStudyNotebooks()).length, 0);
});

test('PDF import rolls back book metadata when a blob already exists', async () => {
  const book = { id: 'collision', title: 'Book' } as TextbookMeta;
  const db = await openDb();
  const tx = db.transaction('pdf_blobs', 'readwrite');
  tx.objectStore('pdf_blobs').put(new Blob(['original']), book.id);
  await assert.rejects(saveImportedBook(book, new Blob(['replacement'])), { name: 'ConstraintError' });
  assert.equal((await getAllBooks()).length, 0);
  assert.equal(await (await getPdfBlob(book.id))?.text(), 'original');
});

test('PDF commit only acknowledges embedded revisions and rejects a late second export', async () => {
  const source = { id: 'export', fileName: 'book.pdf', fileSizeBytes: 3 } as TextbookMeta;
  await saveImportedBook(source, new Blob(['old']));
  const mark: PdfAnnotation = {
    id: 'mark', bookId: source.id, source: 'vade', kind: 'note', color: 'amber', pageNumber: 1,
    createdAt: 1, rects: [], syncedToPdf: false,
  };
  const edit = { ...mark, id: 'edit' };
  await saveAnnotation(mark);
  await saveAnnotation({ ...edit, noteText: 'newer revision' });
  await saveAnnotation({ ...mark, id: 'skipped' });
  const saved = await commitAnnotatedPdf(source, new Blob(['new PDF']), [mark, edit]);
  const annotations = await getAnnotationsForBook(source.id);
  assert.deepEqual(annotations.filter((a) => a.syncedToPdf).map((a) => a.id), ['mark']);
  assert.equal(annotations.find((a) => a.id === 'edit')?.noteText, 'newer revision');
  assert.equal(saved.markSynced({ ...mark, noteText: 'edited again' }).syncedToPdf, false);
  assert.equal((await getAllBooks()).find((b) => b.id === source.id)?.unsavedAnnotationCount, 2);
  await assert.rejects(commitAnnotatedPdf(source, new Blob(['stale']), [edit]), /changed/);
  assert.equal(await (await getPdfBlob(source.id))?.text(), 'new PDF');
});

test('concurrent search writers allocate distinct slots and failed removal keeps postings and counts', async (t) => {
  const backend = new IdbInvertedBackend('main-idb-bm25');
  const worker = new IdbInvertedBackend('worker-idb-bm25');
  const index = (engine: IdbInvertedBackend, bookId: string) => engine.indexPagesBatch(bookId, bookId, [{
    bookId, id: `${bookId}::1`, pageNumber: 1, updatedAt: 1, text: 'potassium calcium sodium',
  }]);
  await Promise.all([index(backend, 'one'), index(worker, 'two')]);
  assert.equal((await backend.getStatus()).indexedBooksCount, 2);
  assert.equal((await worker.getStatus()).indexedBooksCount, 2);
  const fresh = new IdbInvertedBackend('main-idb-bm25');
  assert.equal((await fresh.getStatus()).indexedBooksCount, 2);
  const put = IDBObjectStore.prototype.put;
  const mock = t.mock.method(IDBObjectStore.prototype, 'put', function (this: IDBObjectStore, value: unknown) {
    const result = put.call(this, value);
    if (this.name === 'index_meta' && (value as { id: string }).id === 'global') this.transaction.abort();
    return result;
  });
  await assert.rejects(fresh.removeBook('one'));
  mock.mock.restore();
  assert.equal((await fresh.getStatus()).indexedBooksCount, 2);
  const db = await openDb();
  const req = db.transaction('inverted_postings').objectStore('inverted_postings').get('potassium');
  await new Promise<void>((resolve, reject) => {
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
  assert.equal(new Set(req.result.postings.map((p: number[]) => p[0])).size, 2);
  await worker.indexPagesBatch('one', 'one', [{
    bookId: 'one', id: 'one::1', pageNumber: 1, updatedAt: 2, text: 'replaced',
  }]);
  assert.equal((await backend.autocomplete('potass'))[0]?.docCount, 1);
  await worker.removeBook('two');
  assert.deepEqual(await backend.autocomplete('potass'), []);
  assert.equal((await backend.getStatus()).indexedBooksCount, 1);
});
