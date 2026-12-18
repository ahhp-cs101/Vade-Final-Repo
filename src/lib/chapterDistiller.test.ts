import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { distillChapterToStudyNote } from './chapterDistiller';
import type { PdfAnnotation, TextbookMeta } from '../types/vade';

const SAMPLE_BOOK: TextbookMeta = {
  id: 'book_miller',
  title: "Miller's Basics of Anesthesia",
  fileName: 'miller.pdf',
  fileSizeBytes: 1024,
  totalPages: 400,
  addedAt: 1_700_000_000_000,
  detectionMethod: 'outline',
  coreStartPage: 1,
  coreEndPage: 400,
  unsavedAnnotationCount: 0,
  topics: [
    {
      id: 'topic_airway',
      bookId: 'book_miller',
      title: 'Airway Management',
      startPage: 100,
      endPage: 140,
      pageCount: 41,
      depth: 1,
      excluded: false,
      status: 'unread',
      readCount: 0,
    },
    {
      id: 'topic_pharm',
      bookId: 'book_miller',
      title: 'Intravenous Anesthetics',
      startPage: 141,
      endPage: 180,
      pageCount: 40,
      depth: 1,
      excluded: false,
      status: 'unread',
      readCount: 0,
    },
  ],
  bookmarks: [
    {
      id: 'bm_1',
      label: 'Difficult Airway Vortex Algorithm',
      pageNumber: 122,
      category: 'crisis',
      createdAt: 1000,
    },
    {
      id: 'bm_outside',
      label: 'Propofol TCI Target',
      pageNumber: 155,
      category: 'general',
      createdAt: 1000,
    },
  ],
};

const SAMPLE_ANNOTATIONS: PdfAnnotation[] = [
  {
    id: 'ann_top',
    bookId: 'book_miller',
    pageNumber: 105,
    kind: 'highlight',
    color: 'rose',
    rects: [{ x1: 50, y1: 680, x2: 300, y2: 700 }],
    selectedText: 'Can’t Intubate, Can’t Oxygenate requires immediate FONA.',
    noteText: 'Prepare scalpel-bougie-tube kit early.',
    createdAt: 2000,
    syncedToPdf: true,
    source: 'vade',
  },
  {
    id: 'ann_bottom',
    bookId: 'book_miller',
    pageNumber: 105,
    kind: 'underline',
    color: 'amber',
    rects: [{ x1: 50, y1: 200, x2: 300, y2: 220 }],
    selectedText: 'Mallampati III/IV combined with thyromental distance < 6 cm predicts difficult laryngoscopy.',
    createdAt: 1000,
    syncedToPdf: true,
    source: 'vade',
  },
  {
    id: 'ann_other_topic',
    bookId: 'book_miller',
    pageNumber: 150,
    kind: 'highlight',
    color: 'violet',
    rects: [{ x1: 40, y1: 500, x2: 250, y2: 520 }],
    selectedText: 'Etomidate preserves hemodynamic stability via minimal myocardial depression.',
    createdAt: 3000,
    syncedToPdf: true,
    source: 'vade',
  },
];

describe('chapterDistiller', () => {
  it('distills chapter highlights, margin notes, and pinned protocols into structured Markdown with page citations', () => {
    const result = distillChapterToStudyNote({
      book: SAMPLE_BOOK,
      annotations: SAMPLE_ANNOTATIONS,
      topicId: 'topic_airway',
      currentPage: 112,
    });

    assert.equal(result.chapterTitle, 'Airway Management');
    assert.equal(result.pageRangeLabel, 'pp. 100–140');
    assert.equal(result.annotationCount, 2);
    assert.equal(result.bookmarkCount, 1);

    const md = result.noteDraft.content;
    assert.ok(md.includes('## Pinned Protocols & Bookmarks'));
    assert.ok(md.includes('Difficult Airway Vortex Algorithm'));
    assert.ok(md.includes('## Red Flags & Critical Doses'));
    assert.ok(md.includes('## Core Clinical Concepts'));
    assert.ok(md.includes('Prepare scalpel-bougie-tube kit early.'));
    assert.ok(!md.includes('Etomidate preserves hemodynamic stability'));
    assert.ok(md.includes('#red-flag'));
    assert.ok(result.noteDraft.tags.includes('chapter-summary'));
    assert.ok(result.noteDraft.bookCitations.some((c) => c.pageNumber === 105));
    assert.ok(result.noteDraft.bookCitations.some((c) => c.pageNumber === 122));
  });
});
