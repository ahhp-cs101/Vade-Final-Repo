import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyConflictResolution,
  clearSyncTombstone,
  computeSyncChecksum,
  loadSyncTombstones,
  mergeVadePayloadsWithConflicts,
  pushWebDavSnapshot,
  recordSyncTombstone,
  runWebDavIncrementalSync,
} from './syncProvider';
import { buildVadeBackupPayload, serializeLightweightSyncPackage } from './backupRestore';

test('computeSyncChecksum is deterministic and detects mutations', () => {
  const a = computeSyncChecksum('{"notes":1}');
  const b = computeSyncChecksum('{"notes":1}');
  const c = computeSyncChecksum('{"notes":2}');
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('runWebDavIncrementalSync rejects insecure remote http URLs and merges remote payloads over mock fetch', async () => {
  const local = buildVadeBackupPayload({
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    studyNotes: [],
  });

  const insecure = await runWebDavIncrementalSync(
    {
      mode: 'webdav',
      endpointUrl: 'http://example.com/dav',
      username: 'u',
      password: 'p',
      rememberCredentials: false,
    },
    local
  );
  assert.equal(insecure.ok, false);
  assert.match(insecure.message, /HTTPS/i);

  const remotePayload = buildVadeBackupPayload({
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    studyNotes: [
      {
        id: 'n-remote',
        title: 'Remote Pearl',
        content: 'Check potassium before succinylcholine.',
        tags: ['critical'],
        bookCitations: [],
        createdAt: 10,
        updatedAt: 20,
      },
    ],
  });
  const remoteJson = serializeLightweightSyncPackage(remotePayload);
  const putUrls: string[] = [];

  const mockFetch: typeof fetch = async (input, init) => {
    const url = String(input);
    if (init?.method === 'PUT') {
      putUrls.push(url);
      return new Response(null, { status: 201 });
    }
    if (url.endsWith('vade-sync-manifest.json')) {
      return new Response(null, { status: 404 });
    }
    return new Response(remoteJson, { status: 200, headers: { 'Content-Type': 'application/json', ETag: '"1"' } });
  };

  const merged = await runWebDavIncrementalSync(
    {
      mode: 'webdav',
      endpointUrl: 'https://cloud.example.org/vade',
      username: 'doc',
      password: 'secret',
      rememberCredentials: false,
    },
    local,
    mockFetch
  );
  assert.equal(merged.ok, true);
  assert.equal(merged.action, 'pulled_and_merged');
  assert.equal(merged.mergedPayload?.studyNotes?.length, 1);
  assert.equal(putUrls.length, 2);
});

test('conflict snapshots support side-by-side resolution overrides and tombstones block resurrection', () => {
  const now = Date.now();
  const local = buildVadeBackupPayload({
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    studyNotes: [
      {
        id: 'n-conflict',
        title: 'Airway Plan',
        content: 'Phone edit: give sugammadex 16 mg/kg',
        tags: [],
        bookCitations: [],
        createdAt: now - 10_000,
        updatedAt: now - 5_000,
      },
    ],
  });
  const remote = buildVadeBackupPayload({
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    studyNotes: [
      {
        id: 'n-conflict',
        title: 'Airway Plan',
        content: 'Tablet edit: prepare videolaryngoscope',
        tags: [],
        bookCitations: [],
        createdAt: now - 10_000,
        updatedAt: now - 1_000,
      },
      {
        id: 'n-deleted',
        title: 'Old Deleted Note',
        content: 'Should stay deleted',
        tags: [],
        bookCitations: [],
        createdAt: now - 10_000,
        updatedAt: now - 6_000,
      },
    ],
  });

  const prevStorage = (globalThis as Record<string, unknown>).localStorage;
  const mem = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  };

  try {
    recordSyncTombstone('note', 'n-deleted', now - 2_000);
    const { merged, summary } = mergeVadePayloadsWithConflicts(local, remote, 'prefer_newest', now - 8_000);
    assert.equal(merged.studyNotes?.some((n) => n.id === 'n-deleted'), false);
    const conflict = summary.conflicts.find((c) => c.id === 'n-conflict');
    assert.ok(conflict, 'expected conflict record for n-conflict');
    assert.match(conflict.localPreview ?? '', /Phone edit/);
    assert.match(conflict.remotePreview ?? '', /Tablet edit/);
    assert.equal(merged.studyNotes?.[0].content, 'Tablet edit: prepare videolaryngoscope');

    const overridden = applyConflictResolution(merged, conflict, 'local', now);
    assert.equal(overridden.studyNotes?.[0].content, 'Phone edit: give sugammadex 16 mg/kg');

    clearSyncTombstone('note', 'n-deleted');
    assert.equal(loadSyncTombstones().some((t) => t.id === 'n-deleted'), false);
  } finally {
    if (prevStorage === undefined) {
      delete (globalThis as Record<string, unknown>).localStorage;
    } else {
      (globalThis as Record<string, unknown>).localStorage = prevStorage;
    }
  }
});

test('mergeVadePayloadsWithConflicts does not resurrect tombstoned notes when local notes list is empty', () => {
  const now = Date.now();
  const prevStorage = (globalThis as Record<string, unknown>).localStorage;
  const mem = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  };

  try {
    const local = buildVadeBackupPayload({
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      studyNotes: [],
    });
    const remote = buildVadeBackupPayload({
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      studyNotes: [
        {
          id: 'n-only-deleted',
          title: 'Deleted Only Note',
          content: 'Must not resurrect from baseMerged',
          tags: [],
          bookCitations: [],
          createdAt: now - 10_000,
          updatedAt: now - 5_000,
        },
      ],
    });
    recordSyncTombstone('note', 'n-only-deleted', now - 1_000);
    const { merged } = mergeVadePayloadsWithConflicts(local, remote, 'prefer_newest', now - 8_000);
    assert.equal(merged.studyNotes?.length ?? 0, 0);
  } finally {
    if (prevStorage === undefined) {
      delete (globalThis as Record<string, unknown>).localStorage;
    } else {
      (globalThis as Record<string, unknown>).localStorage = prevStorage;
    }
  }
});

test('applyConflictResolution preserves local Android SAF URI on remote book choice and stamps completedAt on logs', () => {
  const now = Date.now();
  const localBook = {
    id: 'b-1',
    title: 'Miller Local',
    fileName: 'miller.pdf',
    fileSizeBytes: 1000,
    totalPages: 500,
    addedAt: now - 10_000,
    lastOpenedAt: now - 2_000,
    lastViewedPage: 10,
    detectionMethod: 'outline' as const,
    coreStartPage: 1,
    coreEndPage: 500,
    unsavedAnnotationCount: 0,
    nativeSafUri: 'content://com.android.externalstorage/miller.pdf',
    nativeSafWritable: true,
    topics: [],
  };
  const remoteBook = {
    ...localBook,
    title: 'Miller Remote',
    lastViewedPage: 42,
    lastOpenedAt: now - 1_000,
    nativeSafUri: undefined,
    nativeSafWritable: undefined,
  };
  const merged = buildVadeBackupPayload({
    books: [localBook],
    annotations: [],
    cards: [],
    logs: [
      {
        id: 'log-1',
        bookId: 'b-1',
        bookTitle: 'Miller',
        topicId: 't-1',
        topicTitle: 'Airway',
        pageRange: '1-5',
        completedAt: now - 5_000,
        confidence: 'solid' as const,
        cardsCaptured: 3,
      },
    ],
  });

  const resolvedBook = applyConflictResolution(
    merged,
    {
      entityType: 'book',
      id: 'b-1',
      label: 'Miller',
      localUpdatedAt: now - 2_000,
      remoteUpdatedAt: now - 1_000,
      resolution: 'local',
      localSnapshot: localBook,
      remoteSnapshot: remoteBook,
    },
    'remote',
    now
  );
  assert.equal(resolvedBook.books[0].title, 'Miller Remote');
  assert.equal(resolvedBook.books[0].lastViewedPage, 42);
  assert.equal(resolvedBook.books[0].nativeSafUri, 'content://com.android.externalstorage/miller.pdf');
  assert.equal(resolvedBook.books[0].nativeSafWritable, true);

  const resolvedLog = applyConflictResolution(
    merged,
    {
      entityType: 'log',
      id: 'log-1',
      label: 'Airway',
      localUpdatedAt: now - 5_000,
      remoteUpdatedAt: now - 3_000,
      resolution: 'remote',
      localSnapshot: merged.logs[0],
      remoteSnapshot: { ...merged.logs[0], cardsCaptured: 8, completedAt: now - 3_000 },
    },
    'local',
    now
  );
  assert.equal(resolvedLog.logs[0].cardsCaptured, 3);
  assert.equal(resolvedLog.logs[0].completedAt, now);

  // Resolving a note conflict when payload.studyNotes is omitted should insert the chosen note.
  const insertedNote = applyConflictResolution(
    merged,
    {
      entityType: 'note',
      id: 'n-inserted',
      label: 'New Note',
      localUpdatedAt: now - 1_000,
      remoteUpdatedAt: now - 500,
      resolution: 'remote',
      localSnapshot: { id: 'n-inserted', title: 'New Note', content: 'Local body', tags: [], bookCitations: [], createdAt: now - 2_000, updatedAt: now - 1_000 },
      remoteSnapshot: { id: 'n-inserted', title: 'New Note', content: 'Remote body', tags: [], bookCitations: [], createdAt: now - 2_000, updatedAt: now - 500 },
    },
    'local',
    now
  );
  assert.equal(insertedNote.studyNotes?.length, 1);
  assert.equal(insertedNote.studyNotes?.[0].content, 'Local body');
});

test('pushWebDavSnapshot uploads payload and manifest to HTTPS endpoint', async () => {
  const puts: string[] = [];
  const payload = buildVadeBackupPayload({
    books: [],
    annotations: [],
    cards: [],
    logs: [],
  });
  const previous = serializeLightweightSyncPackage(payload);
  const res = await pushWebDavSnapshot(
    {
      mode: 'webdav',
      endpointUrl: 'https://cloud.example.org/vade',
      username: 'u',
      password: 'p',
      rememberCredentials: false,
      lastSyncChecksum: computeSyncChecksum(previous),
    },
    payload,
    async (input, init) => {
      if (init?.method === 'GET') return new Response(previous, { headers: { ETag: '"1"' } });
      if (init?.method === 'PUT') puts.push(String(input));
      return new Response(null, { status: 204 });
    }
  );
  assert.equal(res.ok, true);
  assert.equal(puts.length, 2);
  assert.ok(puts[0].endsWith('/vade-sync.json'));
  assert.ok(puts[1].endsWith('/vade-sync-manifest.json'));
});

