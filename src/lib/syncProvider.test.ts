import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWebDavAuthHeaders,
  buildWebDavTargetUrls,
  compareSyncManifests,
  computeWorkspaceFingerprint,
  parseWebDavPropfindXml,
  type SyncManifest,
} from './syncProvider';

test('buildWebDavTargetUrls normalizes scheme, folder segments, and manifest/snapshot URLs', () => {
  const urls = buildWebDavTargetUrls('cloud.clinic.org/remote.php/dav/files/alex/', '/Vade Sync/Medical/');
  assert.equal(
    urls.folderUrl,
    'https://cloud.clinic.org/remote.php/dav/files/alex/Vade%20Sync/Medical/'
  );
  assert.equal(
    urls.manifestUrl,
    'https://cloud.clinic.org/remote.php/dav/files/alex/Vade%20Sync/Medical/vade-sync-manifest.json'
  );
  assert.equal(
    urls.snapshotUrl,
    'https://cloud.clinic.org/remote.php/dav/files/alex/Vade%20Sync/Medical/vade-sync-snapshot.vade.json.gz'
  );
});

test('buildWebDavAuthHeaders encodes UTF-8 basic credentials cleanly', () => {
  const headers = buildWebDavAuthHeaders('dr.morgan', 'p@ssw0rd');
  assert.equal(headers.Authorization, `Basic ${Buffer.from('dr.morgan:p@ssw0rd', 'utf8').toString('base64')}`);
  assert.deepEqual(buildWebDavAuthHeaders('', ''), {});
});

test('parseWebDavPropfindXml parses HTTP 207 existence, size, and 404 responses', () => {
  const okXml = `<?xml version="1.0" encoding="utf-8"?>
    <d:multistatus xmlns:d="DAV:">
      <d:response>
        <d:propstat>
          <d:prop>
            <d:getcontentlength>4096</d:getcontentlength>
            <d:getlastmodified>Thu, 18 Dec 2026 04:10:00 GMT</d:getlastmodified>
          </d:prop>
          <d:status>HTTP/1.1 200 OK</d:status>
        </d:propstat>
      </d:response>
    </d:multistatus>`;
  const parsed = parseWebDavPropfindXml(okXml);
  assert.equal(parsed.exists, true);
  assert.equal(parsed.contentLength, 4096);
  assert.equal(parsed.lastModified, 'Thu, 18 Dec 2026 04:10:00 GMT');

  const missingXml = `<d:multistatus xmlns:d="DAV:"><d:response><d:propstat><d:status>HTTP/1.1 404 Not Found</d:status></d:propstat></d:response></d:multistatus>`;
  assert.equal(parseWebDavPropfindXml(missingXml).exists, false);
});

test('computeWorkspaceFingerprint detects mutations deterministically', () => {
  const base = {
    books: [
      {
        id: 'b1',
        title: 'Miller',
        fileName: 'miller.pdf',
        fileSizeBytes: 1000,
        totalPages: 500,
        lastViewedPage: 10,
        addedAt: 100,
        lastOpenedAt: 200,
        detectionMethod: 'outline' as const,
        coreStartPage: 1,
        coreEndPage: 500,
        topics: [],
        unsavedAnnotationCount: 0,
      },
    ],
    annotations: [],
    cards: [],
    logs: [],
    studyNotes: [],
  };
  const fp1 = computeWorkspaceFingerprint(base);
  const fp2 = computeWorkspaceFingerprint(base);
  assert.equal(fp1.hash, fp2.hash);
  assert.equal(fp1.latestChangeAt, 200);

  const edited = computeWorkspaceFingerprint({
    ...base,
    books: [{ ...base.books[0], lastViewedPage: 11, lastOpenedAt: 250 }],
  });
  assert.notEqual(edited.hash, fp1.hash);
  assert.equal(edited.latestChangeAt, 250);
});

test('compareSyncManifests classifies push, pull, in_sync, and bidirectional merge', () => {
  const remote: SyncManifest = {
    app: 'vade',
    schemaVersion: 1,
    deviceId: 'tablet',
    updatedAt: 500,
    snapshotHash: 'remote-hash-2',
    counts: { books: 1, annotations: 2, cards: 3, notes: 4, logs: 1 },
  };

  assert.equal(
    compareSyncManifests({
      localHash: 'local-1',
      localUpdatedAt: 200,
      remoteManifest: null,
      lastSyncedAt: null,
      lastSyncedHash: null,
    }),
    'push_local'
  );

  assert.equal(
    compareSyncManifests({
      localHash: 'remote-hash-2',
      localUpdatedAt: 500,
      remoteManifest: remote,
      lastSyncedAt: 400,
      lastSyncedHash: 'base-hash',
    }),
    'in_sync'
  );

  // Only remote changed since last sync
  assert.equal(
    compareSyncManifests({
      localHash: 'base-hash',
      localUpdatedAt: 350,
      remoteManifest: remote,
      lastSyncedAt: 400,
      lastSyncedHash: 'base-hash',
    }),
    'pull_remote'
  );

  // Both changed since last sync
  assert.equal(
    compareSyncManifests({
      localHash: 'local-edited-hash',
      localUpdatedAt: 510,
      remoteManifest: remote,
      lastSyncedAt: 400,
      lastSyncedHash: 'base-hash',
    }),
    'merge_both'
  );

  // Only local changed since last sync
  assert.equal(
    compareSyncManifests({
      localHash: 'local-edited-hash',
      localUpdatedAt: 510,
      remoteManifest: { ...remote, snapshotHash: 'base-hash', updatedAt: 300 },
      lastSyncedAt: 400,
      lastSyncedHash: 'base-hash',
    }),
    'push_local'
  );
});
