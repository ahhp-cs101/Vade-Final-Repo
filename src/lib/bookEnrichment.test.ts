import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyBookEnrichment,
  buildLlmEnrichmentPrompt,
  ENRICHMENT_SCHEMA_ID,
  parseAndValidateEnrichmentPayload,
  suggestDefaultMergeMode,
} from './bookEnrichment.ts';
import { mergeVadeBackup, parseAndValidateVadeBackup, serializeVadeBackup } from './backupRestore.ts';
import type { TextbookMeta } from '../types/vade.ts';

function makeSampleBook(overrides?: Partial<TextbookMeta>): TextbookMeta {
  return {
    id: 'book_1',
    title: 'Miller Basics of Anesthesia',
    fileName: 'miller.pdf',
    fileSizeBytes: 25_000_000,
    totalPages: 400,
    addedAt: 1000,
    detectionMethod: 'outline',
    coreStartPage: 15,
    coreEndPage: 380,
    unsavedAnnotationCount: 0,
    visitedPages: [15, 16, 17],
    bookmarks: [
      {
        id: 'bm1',
        pageNumber: 42,
        label: 'MH Dosing',
        category: 'crisis',
        createdAt: 1200,
      },
    ],
    topics: [
      {
        id: 'topic_1',
        bookId: 'book_1',
        title: 'Chapter 1: Preoperative Evaluation',
        startPage: 15,
        endPage: 34,
        pageCount: 20,
        depth: 0,
        excluded: false,
        status: 'completed',
        confidence: 'solid',
        lastReadAt: 2000,
        nextDueAt: 9000,
        readCount: 2,
        localExcerpt: 'Preoperative risk stratification starts with functional capacity.',
      },
    ],
    ...overrides,
  };
}

test('buildLlmEnrichmentPrompt embeds book snapshot, topic IDs, and mode-specific guidance', () => {
  const book = makeSampleBook();
  const fullPrompt = buildLlmEnrichmentPrompt(book, 'full_pdf');
  assert.match(fullPrompt, /"schema": "vade-book-enrichment\/v1"/);
  assert.match(fullPrompt, /topic_1/);
  assert.match(fullPrompt, /FULL PDF ATTACHED/);

  const tocPrompt = buildLlmEnrichmentPrompt(
    makeSampleBook({ detectionMethod: 'scanned_fallback', topics: [] }),
    'toc_and_online'
  );
  assert.match(tocPrompt, /TOC & ABBREVIATIONS PAGES \+ ONLINE BOOK LOOKUP/);
  assert.match(tocPrompt, /fallback\/range-based outline/i);
});

test('parseAndValidateEnrichmentPayload strips markdown code fences and rejects invalid inputs', () => {
  const validWrapped = [
    'Here is your enriched JSON file:',
    '```json',
    JSON.stringify({
      schema: ENRICHMENT_SCHEMA_ID,
      book: {
        title: 'Miller Basics of Anesthesia',
        subjects: ['Anesthesiology', 'Critical Care'],
      },
      pageMapping: {
        pageNumberType: 'printed',
        printedPage1PdfPage: 15,
      },
      abbreviations: [
        { abbr: 'MAC', expansion: 'minimum alveolar concentration', matchCase: true, wholeWord: true },
      ],
      topics: [
        {
          existingTopicId: 'topic_1',
          title: 'Preoperative Evaluation',
          startPage: 1,
          endPage: 20,
          subject: 'Perioperative Medicine',
          summary: 'Covers ASA classification and cardiac risk evaluation.',
          keyConcepts: ['ASA status', 'METs', 'RCRI'],
          subtopics: [{ title: 'Airway Exam', startPage: 5, endPage: 9 }],
        },
      ],
    }),
    '```',
  ].join('\n');

  const parsed = parseAndValidateEnrichmentPayload(validWrapped);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.payload.pageMapping.pageNumberType, 'printed');
    assert.equal(parsed.payload.pageMapping.printedPage1PdfPage, 15);
    assert.equal(parsed.payload.abbreviations.length, 1);
    assert.equal(parsed.payload.topics[0].subtopics?.length, 1);
  }

  const badBackup = parseAndValidateEnrichmentPayload(
    JSON.stringify({ app: 'vade', schemaVersion: 1, libraryMeta: {}, books: [] })
  );
  assert.equal(badBackup.ok, false);

  const unsafe = parseAndValidateEnrichmentPayload('{"schema":"vade-book-enrichment/v1","__proto__":{}}');
  assert.equal(unsafe.ok, false);
});

test('applyBookEnrichment shifts printed page numbers and preserves progress, bookmarks, and subtopics', () => {
  const book = makeSampleBook();
  const parsed = parseAndValidateEnrichmentPayload(
    JSON.stringify({
      schema: ENRICHMENT_SCHEMA_ID,
      book: {
        subjects: ['Anesthesiology', 'Pharmacology'],
        overview: 'Core foundational anesthesiology textbook.',
        clinicalScope: 'Perioperative physiology, pharmacology, and airway management.',
      },
      pageMapping: {
        pageNumberType: 'printed',
        printedPage1PdfPage: 15,
      },
      abbreviations: [
        { abbr: 'ETT', expansion: 'endotracheal tube', matchCase: true },
      ],
      topics: [
        {
          existingTopicId: 'topic_1',
          title: 'Chapter 1: Preoperative Evaluation',
          startPage: 1,
          endPage: 20,
          subject: 'Perioperative Medicine',
          summary: 'Assesses surgical risk and comorbidities.',
          keyConcepts: ['ASA class', 'Functional capacity'],
          subtopics: [{ title: 'Airway Assessment', startPage: 4, endPage: 8 }],
        },
        {
          title: 'Chapter 2: Inhaled Anesthetics',
          startPage: 21,
          endPage: 40,
          subject: 'Pharmacology',
          summary: 'MAC, blood-gas partition coefficients, and uptake.',
        },
      ],
    })
  );
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(suggestDefaultMergeMode(book, parsed.payload), 'enrich');

  const { updatedBook, summary } = applyBookEnrichment(book, parsed.payload, {
    mergeMode: 'enrich',
    printedPage1PdfPage: 15,
  });

  assert.equal(summary.pageOffset, 14);
  assert.equal(summary.matchedTopicCount, 1);
  assert.equal(summary.newTopicCount, 1);
  assert.deepEqual(updatedBook.subjects, ['Anesthesiology', 'Pharmacology', 'Perioperative Medicine']);
  assert.equal(updatedBook.bookmarks?.length, 1);

  const ch1 = updatedBook.topics.find((t) => t.id === 'topic_1');
  assert.ok(ch1);
  // Progress & local excerpt strictly preserved
  assert.equal(ch1.status, 'completed');
  assert.equal(ch1.confidence, 'solid');
  assert.equal(ch1.readCount, 2);
  assert.equal(ch1.localExcerpt, 'Preoperative risk stratification starts with functional capacity.');
  assert.equal(ch1.subject, 'Perioperative Medicine');
  // Shifted subtopic: printed 4..8 + 14 -> PDF 18..22
  assert.equal(ch1.subSections?.[0].startPage, 18);
  assert.equal(ch1.subSections?.[0].endPage, 22);

  const ch2 = updatedBook.topics.find((t) => t.title.includes('Inhaled Anesthetics'));
  assert.ok(ch2);
  assert.equal(ch2.startPage, 35);
  assert.equal(ch2.endPage, 54);
  assert.equal(updatedBook.abbreviations?.[0].abbr, 'ETT');

  // Verify backup serialize + restore preserves enrichment fields cleanly
  const backupJson = serializeVadeBackup({
    books: [updatedBook],
    annotations: [],
    cards: [],
    logs: [],
  });
  const parsedBackup = parseAndValidateVadeBackup(backupJson);
  const mergedBackup = mergeVadeBackup(
    { books: [], annotations: [], cards: [], logs: [] },
    parsedBackup,
    'merge'
  );
  assert.equal(mergedBackup.books[0].abbreviations?.[0].abbr, 'ETT');
  assert.equal(mergedBackup.books[0].topics[0].subject, 'Perioperative Medicine');
  assert.ok(mergedBackup.books[0].enrichmentMeta);
});
