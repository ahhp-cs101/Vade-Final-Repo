import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllDurableOcrCorrections } from './ocrCorrections';
import { sharedPageTextLruCache } from './searchIndexEngine';
import { getAllStudyNotes, getCardImageBlob, getNoteMediaBlob, restoreWorkspaceSnapshot } from './vadeStorage';
import { STORE_OCR_REVIEW, STORE_NOTE_MEDIA, txPromise } from './workspaceDb';
import { restoreSummary } from './restorePreview';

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

test('merge preserves omitted records across stores; authoritative snapshots can remove them', async () => {
  const stores = ['books', 'annotations', 'cards', 'logs', 'study_notebooks', 'study_note_folders'];
  const ids = () => Promise.all(stores.map(name => txPromise(name, 'readonly', s => s.getAllKeys())));
  for (const name of stores) await txPromise(name, 'readwrite', s => s.put({ id: name }));
  await restoreWorkspaceSnapshot({ ...base, mode: 'merge' });
  assert.deepEqual(await ids(), stores.map(name => [name]));
  await restoreWorkspaceSnapshot({ ...base, mode: 'sync' });
  assert.deepEqual(await ids(), stores.map(() => []));
});

test('quota failure after image writes preserves previous attachments and notes; retry replaces both', async t => {
  const replacement = (value: string) => ({
    ...base, mode: 'replace' as const, studyNotes: [note(value)],
    cardImageBlobs: { diagram: new Blob([value]) },
    noteMediaBlobs: { illustration: new Blob([value]) },
  });
  const check = async (value: string) => {
    assert.equal(await (await getCardImageBlob('diagram'))?.text(), value);
    assert.equal(await (await getNoteMediaBlob('illustration'))?.text(), value);
    assert.deepEqual(await getAllStudyNotes(), [note(value)]);
  };
  await restoreWorkspaceSnapshot(replacement('original'));
  const put = IDBObjectStore.prototype.put;
  const fault = t.mock.method(IDBObjectStore.prototype, 'put', function (
    this: IDBObjectStore, ...args: Parameters<IDBObjectStore['put']>
  ) {
    if (this.name === STORE_NOTE_MEDIA) throw new DOMException('Storage full', 'QuotaExceededError');
    return put.apply(this, args);
  });
  await assert.rejects(restoreWorkspaceSnapshot(replacement('new')), { name: 'QuotaExceededError' });
  fault.mock.restore();
  await check('original');
  await restoreWorkspaceSnapshot(replacement('new'));
  await check('new');
});

test('partial restore explains both optional failures without claiming a rollback', () => {
  const result = restoreSummary({ indexRestoreFailed: true, studyRestoreFailed: true });
  assert.match(result, /Workspace restored\./);
  assert.match(result, /preferences/);
  assert.match(result, /rebuild the index/);
  assert.doesNotMatch(result, /cleanly|rolled back/);
  assert.match(restoreSummary({}), /cleanly/);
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
