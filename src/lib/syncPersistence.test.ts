import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import type { StudyNote, TextbookMeta } from '../types/vade';
import { createAutosaveQueue } from './autosaveQueue';
import { buildVadeBackupPayload, mergeVadeBackup, type VadeBackupPayload } from './backupRestore';
import {
  applyConflictResolution, DEFAULT_SYNC_CONFIG, loadSyncProviderConfig, loadSyncTombstones,
  pushWebDavSnapshot, recordSyncTombstone, runWebDavIncrementalSync, saveSyncProviderConfig,
} from './syncProvider';
import {
  flushAutosaves, getAllBooks, getAllStudyNotes, getCardImageBlob, getNoteMediaBlob,
  getNoteSaveStatus, hasUnsavedChangesAfterError, restoreWorkspaceSnapshot, saveCardImageBlob,
  saveNoteMediaAsset, scheduleCoalescedBookSave, scheduleCoalescedStudyNoteSave, VADE_DB_NAME,
} from './vadeStorage';

const config = { ...DEFAULT_SYNC_CONFIG, endpointUrl: 'https://example.org/dav', username: 'user' };
const note = (id: string, updatedAt = 10, content = id): StudyNote => ({
  id, title: id, content, tags: [], bookCitations: [], createdAt: 1, updatedAt,
});
const snapshot = (...studyNotes: StudyNote[]) => buildVadeBackupPayload({
  books: [], annotations: [], cards: [], logs: [], studyNotes,
});

const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
function newDevice() {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  });
  return storage;
}
afterEach(() => {
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
  else Reflect.deleteProperty(globalThis, 'localStorage');
});

function webDav() {
  const state = {
    data: '', manifest: '', revision: 0, collisions: 0, failManifest: false,
    auth: new Set<string | null>(), conditions: [] as (string | null)[],
  };
  const request: typeof fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    state.auth.add(headers.get('Authorization'));
    const isManifest = String(input).endsWith('-manifest.json');
    const tag = `"${state.revision}"`;
    if (init?.method === 'GET') {
      const body = isManifest ? state.manifest : state.data;
      return body ? new Response(body, { headers: { ETag: tag } }) : new Response(null, { status: 404 });
    }
    if (isManifest) {
      if (state.failManifest) return new Response(null, { status: 503 });
      state.manifest = String(init?.body);
    } else {
      const condition = headers.get('If-Match') ?? headers.get('If-None-Match');
      state.conditions.push(condition);
      if (state.data ? headers.get('If-Match') !== tag : headers.get('If-None-Match') !== '*') {
        state.collisions++;
        return new Response(null, { status: 412 });
      }
      state.data = String(init?.body);
      state.revision++;
    }
    return new Response(null, { status: 204 });
  };
  return { state, request };
}

test('session password is sent to WebDAV but only remembered with explicit consent', async () => {
  const storage = newDevice();
  const { state, request } = webDav();
  const runtime = saveSyncProviderConfig({ ...config, password: 'temporary' });
  assert.equal((await runWebDavIncrementalSync(runtime, snapshot(), request)).ok, true);
  assert.deepEqual([...state.auth], [`Basic ${btoa('user:temporary')}`]);
  assert.ok(![...storage.values()].some((value) => value.includes('temporary')));
  saveSyncProviderConfig({ ...runtime, rememberCredentials: true });
  assert.equal(loadSyncProviderConfig().password, 'temporary');
  saveSyncProviderConfig(runtime);
  assert.equal(loadSyncProviderConfig().password, '');
});

test('concurrent creates and updates retry against the winning revision', async () => {
  newDevice();
  const { state, request } = webDav();
  for (const ids of [['a', 'b'], ['c', 'd']]) {
    const results = await Promise.all(ids.map((id) =>
      runWebDavIncrementalSync(config, snapshot(note(id)), request)));
    for (const result of results) assert.ok(result.ok, result.message);
  }
  assert.equal(state.collisions, 2);
  assert.deepEqual(state.conditions, ['*', '*', '"1"', '"2"', '"2"', '"3"']);
  const final: VadeBackupPayload = JSON.parse(state.data);
  assert.deepEqual(final.studyNotes?.map((n) => n.id).sort(), ['a', 'b', 'c', 'd']);
});

test('missing or weak ETags and exhausted revision retries never allow an unconditional update', async () => {
  newDevice();
  for (const tag of ['', 'W/"1"', '"1"']) {
    let puts = 0;
    const result = await runWebDavIncrementalSync(config, snapshot(note('new')), async (_, init) => {
      if (init?.method === 'GET') return Response.json(snapshot(), { headers: { ETag: tag } });
      puts++;
      return new Response(null, { status: 412 });
    });
    assert.equal(result.ok, false);
    assert.equal(puts, tag === '"1"' ? 3 : 0);
    assert.match(result.message, tag === '"1"' ? /retry/ : /ETag/);
  }
});

test('manual resolution rejects a stale picker and a revision change during upload', async () => {
  newDevice();
  const { state, request } = webDav();
  const first = await runWebDavIncrementalSync(config, snapshot(note('a')), request);
  const previous = { ...config, lastSyncChecksum: first.checksum };
  const resolved = snapshot(note('a', 20, 'choice'));
  const raced = await pushWebDavSnapshot(previous, resolved, async (url, init) => {
    if (init?.method === 'PUT') state.revision++;
    return request(url, init);
  });
  assert.equal(raced.ok, false);
  assert.equal(state.collisions, 1);
  await runWebDavIncrementalSync(config, snapshot(note('b')), request);
  const latest = state.data;
  const stale = await pushWebDavSnapshot(previous, resolved, request);
  assert.equal(stale.ok, false);
  assert.equal(state.data, latest);
});

test('deletion-only changes reach two offline replicas and a newer edit survives', async () => {
  newDevice();
  const { state, request } = webDav();
  const stale = snapshot(note('gone'));
  await runWebDavIncrementalSync(config, stale, request);
  recordSyncTombstone('note', 'gone', 20);
  await runWebDavIncrementalSync(config, snapshot(), request);
  for (let i = 0; i < 2; i++) {
    newDevice();
    const pulled = await runWebDavIncrementalSync(config, stale, request);
    assert.equal(pulled.mergeSummary?.deletedCount, 1);
    assert.ok(pulled.mergedPayload);
    assert.equal(pulled.mergedPayload.studyNotes, undefined);
    assert.equal(loadSyncTombstones()[0].deletedAt, 20);
    assert.equal(JSON.parse(state.data).studyNotes, undefined);
  }
  await runWebDavIncrementalSync(config, snapshot(note('gone', 30)), request);
  assert.equal(JSON.parse(state.data).studyNotes[0].updatedAt, 30);
});

test('a failed manifest is reported and repaired without rewriting unchanged data', async () => {
  newDevice();
  const { state, request } = webDav();
  state.failManifest = true;
  const first = await runWebDavIncrementalSync(config, snapshot(note('a')), request);
  assert.match(first.warning ?? '', /manifest/);
  state.failManifest = false;
  const next = await runWebDavIncrementalSync(config, snapshot(note('a')), request);
  assert.equal(next.action, 'up_to_date');
  assert.equal(state.revision, 1);
  assert.equal(JSON.parse(state.manifest).checksum, first.checksum);
});

test('sync and manual conflict resolution preserve IndexedDB attachment bytes; replace still clears them', async () => {
  newDevice();
  const { state, request } = webDav();
  const local = snapshot(note('a', 10, 'mine'));
  const remote = snapshot(note('a', 10, 'theirs'), note('b'));
  await saveCardImageBlob('diagram', new Blob(['image']));
  await saveNoteMediaAsset({
    id: 'attachment', kind: 'pdf', mimeType: 'application/pdf', fileName: 'a.pdf', sizeBytes: 3, createdAt: 1,
  }, new Blob(['pdf']));
  await runWebDavIncrementalSync(config, remote, request);
  const sync = await runWebDavIncrementalSync(config, local, request);
  assert.ok(sync.mergedPayload && sync.mergeSummary);
  const resolved = applyConflictResolution(sync.mergedPayload, sync.mergeSummary.conflicts[0], 'local');
  for (const payload of [sync.mergedPayload, resolved]) {
    await restoreWorkspaceSnapshot({ ...mergeVadeBackup(local, payload, 'sync'), mode: 'sync' });
    assert.equal(await (await getCardImageBlob('diagram'))?.text(), 'image');
    assert.equal(await (await getNoteMediaBlob('attachment'))?.text(), 'pdf');
  }
  const push = await pushWebDavSnapshot({ ...config, lastSyncChecksum: sync.checksum }, resolved, request);
  assert.ok(push.ok, push.message);
  assert.equal(JSON.parse(state.data).studyNotes[0].content, 'mine');
  assert.equal(JSON.parse(state.data).noteMedia, undefined);
  assert.equal(JSON.parse(state.data).cardImages, undefined);
  await restoreWorkspaceSnapshot({ ...snapshot(), mode: 'replace' });
  assert.equal(await getCardImageBlob('diagram'), undefined);
  assert.equal(await getNoteMediaBlob('attachment'), undefined);
});

test('aborted IndexedDB autosaves remain retryable and prevent a destructive restore', async (t) => {
  const book: TextbookMeta = {
    id: 'book', title: 'Book', fileName: 'a.pdf', fileSizeBytes: 1, totalPages: 10, addedAt: 1,
    detectionMethod: 'outline', coreStartPage: 1, coreEndPage: 10, topics: [], unsavedAnnotationCount: 0,
  };
  const original = IDBObjectStore.prototype.put;
  const fault = t.mock.method(IDBObjectStore.prototype, 'put', function (this: IDBObjectStore, value: unknown) {
    const req = original.call(this, value);
    if (this.transaction.db.name === VADE_DB_NAME) this.transaction.abort();
    return req;
  });
  scheduleCoalescedStudyNoteSave(note('n'));
  scheduleCoalescedBookSave(book);
  await assert.rejects(restoreWorkspaceSnapshot({ ...snapshot(), mode: 'replace' }));
  assert.ok(hasUnsavedChangesAfterError());
  assert.equal(getNoteSaveStatus('n'), 'failed');
  fault.mock.restore();
  scheduleCoalescedStudyNoteSave(note('n', 20, 'latest'));
  await flushAutosaves();
  assert.equal((await getAllStudyNotes())[0].content, 'latest');
  assert.equal((await getAllBooks())[0].id, book.id);
  assert.equal(hasUnsavedChangesAfterError(), false);
});

test('a late write completion cannot remove a more recent edit', async () => {
  const writes: string[] = [];
  const first = Promise.withResolvers<void>();
  const queue = createAutosaveQueue(async (value: StudyNote) => {
    writes.push(value.content);
    if (writes.length === 1) await first.promise;
  });
  const saving = queue.save(note('a'));
  queue.schedule(note('a', 20, 'edited'), 1000);
  first.resolve();
  await saving;
  assert.equal(queue.status('a'), 'saving');
  await queue.flush();
  assert.deepEqual(writes, ['a', 'edited']);
});

test('automatic retries stop after success and cancellation prevents a delayed rewrite', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let attempts = 0;
  const queue = createAutosaveQueue(async (_value: StudyNote) => {
    if (++attempts === 1) throw new Error('temporarily unavailable');
  });
  await assert.rejects(queue.save(note('retry')));
  assert.equal(queue.status('retry'), 'failed');
  t.mock.timers.tick(1000);
  assert.equal(attempts, 2);
  await queue.flush();
  assert.equal(queue.status('retry'), 'idle');
  queue.schedule(note('cancelled'), 450);
  queue.cancel('cancelled');
  t.mock.timers.tick(20000);
  assert.equal(attempts, 2);
});
