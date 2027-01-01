import test from 'node:test';
import assert from 'node:assert/strict';
import type { StudyNote } from '../types/vade';
import {
  canExportStudyNotes,
  canSyncStudyVault,
  createNotesCoordinator,
  shouldShowFirstRunWithNotes,
} from './notesReadiness';

function makeNote(id: string, content: string, updatedAt: number): StudyNote {
  return {
    id,
    title: `Note ${id}`,
    content,
    tags: [],
    bookCitations: [],
    createdAt: 1,
    updatedAt,
  };
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

test('vault sync and export guards only allow loaded status', () => {
  assert.equal(canSyncStudyVault('unloaded'), false);
  assert.equal(canSyncStudyVault('loading'), false);
  assert.equal(canSyncStudyVault('error'), false);
  assert.equal(canSyncStudyVault('loaded'), true);

  assert.equal(canExportStudyNotes('unloaded'), false);
  assert.equal(canExportStudyNotes('loading'), false);
  assert.equal(canExportStudyNotes('error'), false);
  assert.equal(canExportStudyNotes('loaded'), true);
});

test('startup with only notes present bypasses first-run setup', () => {
  assert.equal(
    shouldShowFirstRunWithNotes({
      existingBooksCount: 0,
      existingCardsCount: 0,
      existingAnnotationsCount: 0,
      existingNotesCount: 1,
      setupCompletedFlag: false,
    }),
    false,
  );
  assert.equal(
    shouldShowFirstRunWithNotes({
      existingBooksCount: 0,
      existingCardsCount: 0,
      existingAnnotationsCount: 0,
      existingNotesCount: 0,
      setupCompletedFlag: false,
    }),
    true,
  );
});

test('edits made before the first body read survive hydration', async () => {
  const coordinator = createNotesCoordinator(async () => [makeNote('old', 'stored', 1)]);
  const created = makeNote('new', 'distilled while reading', 2);
  coordinator.recordUpsert(created);
  coordinator.recordDelete('old');
  assert.deepEqual(await coordinator.load(), [created]);
});

test('single-flight load deduplicates callers and preserves edits/deletes made while loading', async () => {
  const deferred = createDeferred<StudyNote[]>();
  let calls = 0;
  const coordinator = createNotesCoordinator(() => {
    calls++;
    return deferred.promise;
  });

  assert.equal(coordinator.getSnapshot().status, 'unloaded');

  const p1 = coordinator.load();
  const p2 = coordinator.load();
  assert.equal(calls, 1);
  assert.equal(coordinator.getSnapshot().status, 'loading');

  // Concurrent edits during load: newer edit to n1, create n3, delete n2
  coordinator.recordUpsert(makeNote('n1', 'fresh local edit', 200));
  coordinator.recordUpsert(makeNote('n3', 'created while loading', 150));
  coordinator.recordDelete('n2');

  deferred.resolve([
    makeNote('n1', 'older disk version', 100),
    makeNote('n2', 'should stay deleted', 100),
  ]);

  const [r1, r2] = await Promise.all([p1, p2]);
  assert.deepEqual(r1, r2);
  assert.equal(coordinator.getSnapshot().status, 'loaded');
  assert.deepEqual(
    r1.map((n) => [n.id, n.content]),
    [
      ['n1', 'fresh local edit'],
      ['n3', 'created while loading'],
    ],
  );
});

test('failed read stays in error state and retry recovers cleanly', async () => {
  let attempt = 0;
  const coordinator = createNotesCoordinator(async () => {
    attempt++;
    if (attempt === 1) throw new Error('IndexedDB blocked');
    return [makeNote('ok', 'recovered', 50)];
  });

  await assert.rejects(coordinator.load(), /IndexedDB blocked/);
  assert.equal(coordinator.getSnapshot().status, 'error');
  assert.equal(canSyncStudyVault(coordinator.getSnapshot().status), false);
  assert.equal(coordinator.getSnapshot().error, 'IndexedDB blocked');

  const recovered = await coordinator.retry();
  assert.equal(coordinator.getSnapshot().status, 'loaded');
  assert.equal(coordinator.getSnapshot().error, null);
  assert.deepEqual(recovered.map((n) => n.id), ['ok']);
});

test('replaceAll invalidates an older in-flight read so restored notes cannot be overwritten', async () => {
  const slowRead = createDeferred<StudyNote[]>();
  const coordinator = createNotesCoordinator(() => slowRead.promise);

  const pendingLoad = coordinator.load();
  coordinator.replaceAll([makeNote('restored', 'from backup', 999)]);
  assert.equal(coordinator.getSnapshot().status, 'loaded');

  slowRead.resolve([makeNote('stale', 'old disk state', 10)]);
  await pendingLoad;

  assert.deepEqual(
    coordinator.getSnapshot().notes.map((n) => n.id),
    ['restored'],
  );
});
