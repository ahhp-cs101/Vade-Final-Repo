import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSyncChecksum, runWebDavIncrementalSync } from './syncProvider';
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
    return new Response(remoteJson, { status: 200, headers: { 'Content-Type': 'application/json' } });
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
