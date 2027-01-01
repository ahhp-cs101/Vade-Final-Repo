import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readWorkspaceStartup,
  readWorkspaceStartupCore,
  type WorkspaceStartupReader,
} from './workspaceStartup';
import { hasAnyStudyNotes } from './vadeStorage';
import { openDb, STORE_STUDY_NOTES } from './workspaceDb';

function emptyReader(read: () => Promise<never[]>): WorkspaceStartupReader {
  return {
    books: read, annotations: read, cards: read, logs: read,
    notebooks: read, folders: read, notes: read, mediaMeta: read,
  };
}

test('all eight startup reads start before the first resolves', async () => {
  let release!: (value: never[]) => void;
  const pending = new Promise<never[]>(resolve => { release = resolve; });
  let calls = 0;
  const result = readWorkspaceStartup(emptyReader(() => {
    calls++;
    return pending;
  }));
  assert.equal(calls, 8);
  release([]);
  assert.deepEqual(await result, {
    books: [], annotations: [], cards: [], logs: [], notebooks: [], folders: [], notes: [], mediaMeta: [],
  });
});

test('readWorkspaceStartupCore reads the 7 lightweight collections without invoking notes()', async () => {
  const reader = emptyReader(async () => []);
  let notesCalled = false;
  reader.notes = async () => {
    notesCalled = true;
    throw new Error('notes() must not be called during core startup');
  };
  const core = await readWorkspaceStartupCore(reader);
  assert.equal(notesCalled, false);
  assert.deepEqual(core, {
    books: [], annotations: [], cards: [], logs: [], notebooks: [], folders: [], mediaMeta: [],
  });
});

test('a failed collection rejects startup and retry reads fresh data', async () => {
  const reader = emptyReader(async () => []);
  let attempts = 0;
  reader.notes = async () => {
    if (++attempts === 1) throw new Error('Storage unavailable');
    return [{ id: 'retry', title: 'Recovered', content: '', tags: [], bookCitations: [],
      createdAt: 1, updatedAt: 1 }];
  };
  await assert.rejects(readWorkspaceStartup(reader), /Storage unavailable/);
  assert.equal((await readWorkspaceStartup(reader)).notes[0].id, 'retry');
});

test('IndexedDB startup retains note ordering, legacy defaults, and hasAnyStudyNotes detection', async () => {
  assert.equal(await hasAnyStudyNotes(), false);
  const db = await openDb();
  const tx = db.transaction(STORE_STUDY_NOTES, 'readwrite');
  const store = tx.objectStore(STORE_STUDY_NOTES);
  store.add({ id: 'a', title: 'Older', content: 'Legacy', createdAt: 1, updatedAt: 1 });
  store.add({ id: 'b', title: 'Newer', content: 'Current', createdAt: 2, updatedAt: 2,
    tags: ['example'], bookCitations: [] });
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  assert.equal(await hasAnyStudyNotes(), true);
  const { notes } = await readWorkspaceStartup();
  assert.deepEqual(notes.map(note => note.id), ['b', 'a']);
  assert.deepEqual(notes[0].tags, ['example']);
  assert.deepEqual(notes[1].tags, []);
  assert.deepEqual(notes[1].bookCitations, []);
});
