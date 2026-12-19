import test from 'node:test';
import assert from 'node:assert/strict';
import { distillChapterToStudyNote } from './chapterDistiller';
import type { PdfAnnotation, TextbookMeta, TopicSection } from '../types/vade';

test('distillChapterToStudyNote groups bookmarks, colored highlights, underlines, and margin notes with citations', () => {
  const book: TextbookMeta = {
    id: 'bk-pharm',
    title: 'Clinical Pharmacology',
    fileName: 'pharm.pdf',
    fileSizeBytes: 1024,
    totalPages: 120,
    addedAt: 100,
    detectionMethod: 'outline',
    coreStartPage: 1,
    coreEndPage: 120,
    topics: [],
    unsavedAnnotationCount: 0,
    rotationTags: ['Anesthesia'],
    bookmarks: [
      { id: 'bm1', pageNumber: 62, label: 'RSI Dosing Table', category: 'dosing', createdAt: 1 },
      { id: 'bm-outside', pageNumber: 90, label: 'Unrelated', category: 'general', createdAt: 2 },
    ],
  };

  const topic: TopicSection = {
    id: 'tp-ans',
    bookId: book.id,
    title: 'Autonomic Drugs',
    startPage: 60,
    endPage: 65,
    pageCount: 6,
    depth: 1,
    excluded: false,
    status: 'unread',
    readCount: 0,
  };

  const annotations: PdfAnnotation[] = [
    {
      id: 'a1',
      bookId: book.id,
      pageNumber: 61,
      kind: 'highlight',
      color: 'rose',
      rects: [],
      selectedText: 'Reserpine depletes vesicular norepinephrine.',
      noteText: 'Avoid abrupt hypotension.',
      createdAt: 10,
      syncedToPdf: false,
      source: 'vade',
    },
    {
      id: 'a2',
      bookId: book.id,
      pageNumber: 63,
      kind: 'underline',
      color: 'slate',
      rects: [],
      selectedText: 'COMT acts in the synaptic cleft.',
      createdAt: 20,
      syncedToPdf: false,
      source: 'vade',
    },
    {
      id: 'a3',
      bookId: book.id,
      pageNumber: 64,
      kind: 'note',
      color: 'amber',
      rects: [],
      noteText: 'Compare MAO-A vs MAO-B selectivity.',
      createdAt: 30,
      syncedToPdf: false,
      source: 'vade',
    },
    {
      id: 'a-outside',
      bookId: book.id,
      pageNumber: 90,
      kind: 'highlight',
      color: 'amber',
      rects: [],
      selectedText: 'Should be excluded.',
      createdAt: 40,
      syncedToPdf: false,
      source: 'vade',
    },
  ];

  const { note, stats } = distillChapterToStudyNote({ book, topic, annotations, nowMs: 5000 });
  assert.equal(stats.highlightCount, 1);
  assert.equal(stats.underlineCount, 1);
  assert.equal(stats.bookmarkCount, 1);
  assert.equal(stats.noteCount, 2); // 1 standalone + 1 attached
  assert.match(note.title, /Autonomic Drugs/);
  assert.match(note.content, /RSI Dosing Table/);
  assert.match(note.content, /Critical \/ Red Flag/);
  assert.match(note.content, /Reserpine depletes vesicular norepinephrine/);
  assert.match(note.content, /COMT acts in the synaptic cleft/);
  assert.match(note.content, /Compare MAO-A vs MAO-B selectivity/);
  assert.doesNotMatch(note.content, /Should be excluded/);
  assert.deepEqual(
    note.bookCitations.map((c) => c.pageNumber),
    [61, 62, 63, 64]
  );
  assert.ok(note.tags.includes('distilled'));
  assert.ok(note.tags.includes('anesthesia'));
});
