import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllDurableOcrCorrections } from './ocrCorrections';
import { sharedPageTextLruCache } from './searchIndexEngine';
import { getAllStudyNotes, restoreWorkspaceSnapshot } from './vadeStorage';
import { STORE_OCR_REVIEW } from './workspaceDb';

const base = { books: [], annotations: [], cards: [], logs: [] };
const note = (id: string) => ({
  id, title: id, content: 'Synthetic', tags: [], bookCitations: [], createdAt: 1, updatedAt: 1,
});
const original = {
  id: 'book::1', bookId: 'book', pageNumber: 1, text: 'Original', correctedAt: 1, previousText: 'Draft',
};

test('a partial merge cannot remove local notes absent from the incoming snapshot', async () => {
  await restoreWorkspaceSnapshot({ ...base, mode: 'replace', studyNotes: [note('local')] });
  await restoreWorkspaceSnapshot({ ...base, mode: 'merge', studyNotes: [note('incoming')] });
  assert.deepEqual((await getAllStudyNotes()).map(n => n.id).sort(), ['incoming', 'local']);
});

test('an aborted OCR review write rolls back workspace, corrections and cache; retry commits', async t => {
  await restoreWorkspaceSnapshot({
    ...base, mode: 'replace', studyNotes: [note('local')], ocrCorrections: [original],
  });
  const before = await getAllDurableOcrCorrections();
  const replacement = {
    ...base, mode: 'replace' as const, studyNotes: [note('incoming')],
    ocrCorrections: [{ ...original, text: 'Replacement', correctedAt: 2, previousText: 'Prior' }],
  };
  const put = IDBObjectStore.prototype.put;
  let aborted = false;
  const fault = t.mock.method(IDBObjectStore.prototype, 'put', function (
    this: IDBObjectStore, ...args: Parameters<IDBObjectStore['put']>
  ) {
    const request = put.apply(this, args);
    if (this.name === STORE_OCR_REVIEW && !aborted) {
      aborted = true;
      request.onsuccess = () => this.transaction.abort();
    }
    return request;
  });
  await assert.rejects(restoreWorkspaceSnapshot(replacement), /aborted/i);
  fault.mock.restore();
  assert.ok(aborted);
  assert.deepEqual(await getAllStudyNotes(), [note('local')]);
  assert.deepEqual(await getAllDurableOcrCorrections(), before);
  assert.equal(sharedPageTextLruCache.get('book', 1), 'Original');

  assert.equal(await restoreWorkspaceSnapshot(replacement), 1);
  assert.deepEqual(await getAllStudyNotes(), [note('incoming')]);
  assert.equal(sharedPageTextLruCache.get('book', 1), 'Replacement');
  assert.equal((await getAllDurableOcrCorrections())[0].previousText, 'Prior');
  for (const mode of ['merge', 'sync'] as const) {
    assert.equal(await restoreWorkspaceSnapshot({ ...replacement, mode, ocrCorrections: [original] }), 0);
    assert.equal((await getAllDurableOcrCorrections())[0].text, 'Replacement');
  }
  await restoreWorkspaceSnapshot({ ...base, mode: 'replace' });
  assert.deepEqual(await getAllDurableOcrCorrections(), []);
});
