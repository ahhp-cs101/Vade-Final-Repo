import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyNoteMediaFile,
  collectReferencedNoteMediaIds,
  createNoteMediaUrlCache,
  formatNoteMediaMarkdown,
  parseObsidianEmbedDimensions,
  parseVadeMediaUrl,
  resolveAttachmentTarget,
  rewriteMarkdownMediaForArchiveExport,
  sanitizeNoteMediaFileName,
} from './noteMedia';
import type { StudyNote, StudyNoteMediaMeta } from '../types/vade';

test('classifyNoteMediaFile identifies image, audio, video, and pdf attachments accurately', () => {
  assert.deepEqual(classifyNoteMediaFile('ecg_strip.png', ''), {
    kind: 'image',
    mimeType: 'image/png',
  });
  assert.deepEqual(classifyNoteMediaFile('diagram.svg', 'image/svg+xml'), {
    kind: 'image',
    mimeType: 'image/svg+xml',
  });
  assert.deepEqual(classifyNoteMediaFile('systolic_murmur.mp3', ''), {
    kind: 'audio',
    mimeType: 'audio/mpeg',
  });
  assert.deepEqual(classifyNoteMediaFile('echo_clip.mp4', 'video/mp4'), {
    kind: 'video',
    mimeType: 'video/mp4',
  });
  assert.deepEqual(classifyNoteMediaFile('esc_guidelines.pdf', 'application/pdf'), {
    kind: 'pdf',
    mimeType: 'application/pdf',
  });
  assert.equal(classifyNoteMediaFile('notes.md', 'text/markdown'), null);
  assert.equal(classifyNoteMediaFile('script.exe', 'application/octet-stream'), null);
});

test('parseVadeMediaUrl & formatNoteMediaMarkdown handle media IDs and PDF page fragments', () => {
  const md = formatNoteMediaMarkdown({
    mediaId: 'nmed_12345_abc',
    fileName: 'AFib Guidelines.pdf',
    caption: 'ESC AFib Guidelines',
    kind: 'pdf',
    pageNumber: 14,
  });
  assert.equal(md, '![ESC AFib Guidelines](vade-media://nmed_12345_abc#page=14)');

  assert.deepEqual(parseVadeMediaUrl('vade-media://nmed_12345_abc#page=14'), {
    mediaId: 'nmed_12345_abc',
    pageNumber: 14,
  });
  assert.deepEqual(parseVadeMediaUrl('vade-media://nmed_999'), {
    mediaId: 'nmed_999',
  });
  assert.equal(parseVadeMediaUrl('https://example.com/ecg.png'), null);
});

test('parseObsidianEmbedDimensions parses width, WxH, and caption|width forms', () => {
  assert.deepEqual(parseObsidianEmbedDimensions('420'), { width: 420 });
  assert.deepEqual(parseObsidianEmbedDimensions('420x260'), { width: 420, height: 260 });
  assert.deepEqual(parseObsidianEmbedDimensions('ECG Rhythm|360'), {
    caption: 'ECG Rhythm',
    width: 360,
  });
  assert.deepEqual(parseObsidianEmbedDimensions('Precordial leads'), {
    caption: 'Precordial leads',
  });
});

test('resolveAttachmentTarget matches vade-media://, relative vault paths, and shortest Obsidian filename', () => {
  const mediaList: StudyNoteMediaMeta[] = [
    {
      id: 'nmed_1',
      kind: 'image',
      fileName: 'ecg_afib.png',
      vaultPath: 'attachments/cardiology/ecg_afib.png',
      mimeType: 'image/png',
      sizeBytes: 1200,
      createdAt: 100,
    },
    {
      id: 'nmed_2',
      kind: 'pdf',
      fileName: 'sepsis_bundle.pdf',
      vaultPath: 'attachments/sepsis_bundle.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 5400,
      createdAt: 200,
    },
  ];

  assert.equal(resolveAttachmentTarget('vade-media://nmed_1', mediaList)?.meta.id, 'nmed_1');
  assert.equal(
    resolveAttachmentTarget('../attachments/cardiology/ecg_afib.png', mediaList, ['Cardiology'])?.meta.id,
    'nmed_1'
  );
  assert.equal(resolveAttachmentTarget('ecg_afib.png', mediaList)?.meta.id, 'nmed_1');
  assert.deepEqual(resolveAttachmentTarget('sepsis_bundle.pdf#page=5', mediaList), {
    meta: mediaList[1],
    pageNumber: 5,
  });
});

test('rewriteMarkdownMediaForArchiveExport translates vade-media:// to relative attachments/ paths & tracks Obsidian embeds', () => {
  const mediaList: StudyNoteMediaMeta[] = [
    {
      id: 'nmed_img',
      kind: 'image',
      fileName: 'chest xray.png',
      mimeType: 'image/png',
      sizeBytes: 2048,
      createdAt: 100,
    },
    {
      id: 'nmed_aud',
      kind: 'audio',
      fileName: 's3_gallop.mp3',
      vaultPath: 'attachments/s3_gallop.mp3',
      mimeType: 'audio/mpeg',
      sizeBytes: 4096,
      createdAt: 150,
    },
  ];

  const { markdown, referencedMedia } = rewriteMarkdownMediaForArchiveExport({
    markdown: 'See figure:\n\n![CXR](vade-media://nmed_img)\n\n![[s3_gallop.mp3]]',
    mediaList,
    noteDepthFromVaultRoot: 2,
    getArchivePathForMedia: (m) => `attachments/${m.fileName}`,
  });

  assert.ok(markdown.includes('![CXR](../../attachments/chest%20xray.png)'));
  assert.ok(markdown.includes('![[s3_gallop.mp3]]'));
  assert.deepEqual(
    referencedMedia.map((m) => m.id).sort(),
    ['nmed_aud', 'nmed_img']
  );
});

test('collectReferencedNoteMediaIds protects both vade-media:// and Obsidian embeds from orphan purge', () => {
  const mediaList: StudyNoteMediaMeta[] = [
    { id: 'nmed_1', kind: 'image', fileName: 'a.png', mimeType: 'image/png', sizeBytes: 10, createdAt: 1 },
    { id: 'nmed_2', kind: 'audio', fileName: 'b.mp3', mimeType: 'audio/mpeg', sizeBytes: 10, createdAt: 2 },
    { id: 'nmed_orphan', kind: 'pdf', fileName: 'old.pdf', mimeType: 'application/pdf', sizeBytes: 10, createdAt: 3 },
  ];
  const notes: StudyNote[] = [
    {
      id: 'note_1',
      title: 'Test',
      content: '![A](vade-media://nmed_1)\n![[b.mp3]]',
      tags: [],
      bookCitations: [],
      createdAt: 1,
      updatedAt: 1,
    },
  ];

  const kept = collectReferencedNoteMediaIds(notes, mediaList);
  assert.equal(kept.has('nmed_1'), true);
  assert.equal(kept.has('nmed_2'), true);
  assert.equal(kept.has('nmed_orphan'), false);
});

test('createNoteMediaUrlCache caches and revokes evicted ObjectURLs cleanly', async () => {
  const revoked: string[] = [];
  let seq = 0;
  const cache = createNoteMediaUrlCache({
    maxEntries: 4,
    loadBlob: async (id) => new Blob([id], { type: 'image/png' }),
    createObjectUrl: () => `blob:test-${++seq}`,
    revokeObjectUrl: (url) => revoked.push(url),
  });

  await cache.loadOrGetUrl('m1');
  await cache.loadOrGetUrl('m2');
  await cache.loadOrGetUrl('m3');
  await cache.loadOrGetUrl('m4');
  assert.equal(cache.size(), 4);
  await cache.loadOrGetUrl('m5');
  assert.equal(cache.size(), 4);
  assert.deepEqual(revoked, ['blob:test-1']);
  cache.clear();
  assert.equal(cache.size(), 0);
  assert.equal(revoked.length, 5);
});

test('sanitizeNoteMediaFileName removes unsafe path characters and preserves valid media extensions', () => {
  assert.equal(sanitizeNoteMediaFileName('folder/ECG: Strip #1?.png', 'image'), 'ECG- Strip #1-.png');
  assert.equal(sanitizeNoteMediaFileName('', 'audio', 'audio/wav'), 'clinical-audio.wav');
});
