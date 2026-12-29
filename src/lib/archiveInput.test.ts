import test from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { decodeArchive, MAX_ARCHIVE_BYTES, readBoundedText, readCompressedWorkspace } from './archiveInput';
import { buildVadeBackupPayload, streamSerializeVadeBackupToSink, validateVadeBackup } from './backupRestore';
import { DEFAULT_SYNC_CONFIG, runWebDavIncrementalSync } from './syncProvider';
import { validateIndexBackupBooks } from './searchIndexBackup';
import { BlobRangeTransport, openPdfDocumentFromSafUri, openPdfSourceWithTimeout } from './pdfRangeTransports';

const empty = buildVadeBackupPayload({ books: [], annotations: [], cards: [], logs: [] });

test('streamed workspace decoding preserves UTF-8, bounds expansion and rejects incomplete records',async()=>{
  const data={text:'µg × 0.5 ✚'.repeat(20000),tags:['demo','__proto__'],note:'__proto__'};
  const file=gzipSync(JSON.stringify(data));
  assert.deepEqual(await readCompressedWorkspace(file),data);
  await assert.rejects(readCompressedWorkspace(file,65536),/limit/);
  await assert.rejects(readCompressedWorkspace(gzipSync('{"books":[')));
  await assert.rejects(readCompressedWorkspace(gzipSync('{"__proto__":{}}')));
});
const book = { id: 'test', fileName: 'test.pdf', title: 'Test', fileSizeBytes: 1, totalPages: 1, topics: [] };

test('backup size applies to actual UTF-8 bytes and decompressed data', async () => {
  const compressed = gzipSync('x'.repeat(4096));
  assert.ok(compressed.byteLength < 128);
  await assert.rejects(decodeArchive(compressed, 128), /limit/);
  await assert.rejects(decodeArchive('éé', 3), /limit/);
  await assert.rejects(decodeArchive(new Uint8Array([0xff])), /utf-8/i);
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      c.enqueue(new Uint8Array([0xc3]));
      c.enqueue(new Uint8Array([0xa9]));
      c.close();
    },
  });
  assert.equal(await readBoundedText(stream, 2), 'é');
});

test('invalid records, duplicate IDs and corrupt pages fail before restore', () => {
  for (const patch of [
    { books: [book, book] },
    { books: [{ ...book, id: '__proto__' }] },
    { books: [{ ...book, topics: [null] }] },
    { studyNotes: [{ id: 'n', title: 'N', content: {} }] },
    { studyNotebooks: [{}] },
    { annotations: [{ id: 'a', bookId: 'test', rects: [null] }] },
    { annotations: [{ id: 'a', bookId: 'test', kind: 'ink', pageNumber: 1, rects: [], strokes: [[null]] }] },
    { noteMediaMeta: [{ id: 'bad', kind: 'audio', fileName: 'test.mp3' }], noteMedia: { bad: 'invalid' } },
    { noteMediaMeta: {} },
  ]) assert.throws(() => validateVadeBackup({ ...empty, ...patch }), /invalid/i);
  assert.throws(() => validateIndexBackupBooks([{ bookId: 'b', title: 't', pages: [{ p: 0 }] }]), /invalid/i);
});

test('large attachments fail before allocating a base64 string', async () => {
  let encoded = false;
  await assert.rejects(streamSerializeVadeBackupToSink(empty, () => {}, {
    streamNoteMedia: {
      blobs: { huge: { size: MAX_ARCHIVE_BYTES } as Blob },
      encodeBlob: async () => { encoded = true; return ''; },
    },
  }), /limit/);
  assert.equal(encoded, false);
});

test('short local ranges report failure and stop serving the failed transport', async () => {
  const blob = new Blob(['original']);
  let reads = 0;
  blob.slice = () => { reads++; return new Blob(['x']); };
  const transport = new BlobRangeTransport(blob);
  const failure = new Promise<unknown>((resolve) => { transport.onFailure = resolve; });
  transport.requestDataRange(0, 4);
  assert.match(String(await failure), /Incomplete/);
  transport.requestDataRange(0, 4);
  assert.equal(reads, 1);
});

test('restoring a backup cannot grant native file access', () => {
  const restored = validateVadeBackup({
    ...empty, books: [{ ...book, nativeSafUri: 'content://foreign/document', nativeSafWritable: true }],
  });
  assert.deepEqual(restored.books, [book]);
});

test('WebDAV rejects unsafe endpoints and oversized or malformed responses without any PUT', async () => {
  const config = { ...DEFAULT_SYNC_CONFIG, endpointUrl: 'https://cloud.example/dav' };
  const calls: RequestInit[] = [];
  const request: typeof fetch = async (_, init) => {
    calls.push(init!);
    return new Response(JSON.stringify(empty), {
      headers: { 'Content-Length': String(MAX_ARCHIVE_BYTES + 1), ETag: '"1"' },
    });
  };
  for (const endpointUrl of ['https://u:p@cloud.example', 'https://cloud.example/path?token=x']) {
    assert.equal((await runWebDavIncrementalSync({ ...config, endpointUrl }, empty, request)).ok, false);
  }
  assert.equal(calls.length, 0);
  assert.match((await runWebDavIncrementalSync(config, empty, request)).message, /limit/);
  assert.deepEqual(calls.map((call) => [call.method, call.redirect, call.credentials]), [['GET', 'error', 'omit']]);
  const result = await runWebDavIncrementalSync(config, empty, async (_, init) => {
    calls.push(init!);
    return new Response(JSON.stringify({ ...empty, studyNotes: [null] }), { headers: { ETag: '"1"' } });
  });
  assert.equal(result.ok, false);
  assert.equal(calls.length, 2);
});

test('pre-cancelled opens reject before creating PDF workers or touching native storage', async () => {
  const controller = new AbortController();
  controller.abort();
  const options = { signal: controller.signal };
  await assert.rejects(openPdfDocumentFromSafUri('content://example', 12, options), { name: 'AbortError' });
  await assert.rejects(openPdfSourceWithTimeout(new Blob(['pdf']), 100, 'timed out', options), { name: 'AbortError' });
});
