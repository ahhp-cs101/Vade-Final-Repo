import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TextbookMeta } from '../types/vade';
import {
  ALL_LIBRARY_FILTER,
  collectLibraryFilterFacets,
  countUnindexedBooks,
  filterLibraryBooks,
} from './libraryFilter';

function makeBook(overrides: Partial<TextbookMeta>): TextbookMeta {
  return {
    id: 'b1',
    title: 'Sample Book',
    fileName: 'sample.pdf',
    fileSizeBytes: 1024,
    totalPages: 100,
    addedAt: 1,
    detectionMethod: 'outline',
    coreStartPage: 1,
    coreEndPage: 100,
    topics: [],
    unsavedAnnotationCount: 0,
    ...overrides,
  };
}

test('collectLibraryFilterFacets deduplicates subjects and rotations case-insensitively', () => {
  const books = [
    makeBook({ id: 'b1', subjects: ['Anesthesia', 'Pharmacology'], rotationTags: ['ICU'] }),
    makeBook({ id: 'b2', subjects: ['anesthesia'], rotationTags: ['OR', 'icu'] }),
    makeBook({ id: 'b3', totalPages: 50 }),
  ];
  const indexed = { b1: 100, b2: 40 };
  const facets = collectLibraryFilterFacets(books, indexed);

  assert.equal(facets.subjects.length, 2);
  assert.equal(facets.subjects[0].label, 'Anesthesia');
  assert.equal(facets.subjects[0].count, 2);
  assert.equal(facets.rotations.length, 2);
  assert.equal(facets.unindexedCount, 2);
  assert.equal(countUnindexedBooks(books, indexed), 2);
});

test('filterLibraryBooks filters by subject, rotation, unindexed status, and text query', () => {
  const books = [
    makeBook({
      id: 'b1',
      title: 'Miller Anesthesia',
      subjects: ['Anesthesiology'],
      rotationTags: ['Cardiac'],
      totalPages: 200,
    }),
    makeBook({
      id: 'b2',
      title: 'Marino ICU Book',
      subjects: ['Critical Care'],
      rotationTags: ['ICU'],
      totalPages: 150,
    }),
  ];
  const indexed = { b1: 200, b2: 20 };

  assert.equal(filterLibraryBooks(books, '', ALL_LIBRARY_FILTER, indexed).length, 2);
  assert.deepEqual(
    filterLibraryBooks(books, '', { kind: 'subject', value: 'critical care' }, indexed).map((b) => b.id),
    ['b2']
  );
  assert.deepEqual(
    filterLibraryBooks(books, '', { kind: 'rotation', value: 'Cardiac' }, indexed).map((b) => b.id),
    ['b1']
  );
  assert.deepEqual(
    filterLibraryBooks(books, '', { kind: 'unindexed', value: '' }, indexed).map((b) => b.id),
    ['b2']
  );
  assert.deepEqual(
    filterLibraryBooks(books, 'marino', { kind: 'unindexed', value: '' }, indexed).map((b) => b.id),
    ['b2']
  );
});
