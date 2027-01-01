import assert from 'node:assert/strict';
import test from 'node:test';
import type { StudyNote } from '../types/vade';
import { appendFigureToNote, selectCaptureNote } from './readerCapture';

const source = { id: 'c1', bookId: 'b', bookTitle: 'Anatomy', pageNumber: 12, topicTitle: 'Airways' };
const image = { id: 'fig', kind: 'image' as const, fileName: 'airways.webp' };
const note = (id: string, updatedAt: number, related = false): StudyNote => ({
  id, title: id, content: 'Intro  ', tags: ['existing'], createdAt: 1, updatedAt,
  bookCitations: related ? [source] : [],
});

test('figure destination prefers active note, then related, then recent; ties preserve input order', () => {
  const notes = Object.freeze([note('active', 1), note('other', 9), note('old', 2, true),
    note('related', 5, true), note('tie', 5, true)]);
  assert.equal(selectCaptureNote(notes, 'active', 'b')?.id, 'active');
  assert.equal(selectCaptureNote(notes, 'deleted', 'b')?.id, 'related');
  assert.equal(selectCaptureNote(notes, null, 'unknown')?.id, 'other');
  assert.equal(selectCaptureNote([], null, 'b'), undefined);
});

test('figure insertion preserves existing text, merges tags and links to the original page', () => {
  const original = note('n', 2);
  const result = appendFigureToNote(original, image, source, 'Larynx', 'Upper airway\n#anatomy', 3);
  assert.ok(result.content.startsWith(
    'Intro\n\n![Larynx](vade-media://fig#page=12)\n> Upper airway\n> #anatomy\n> Source: '
  ));
  assert.match(result.content, /Anatomy · p\. 12.*Airways/);
  assert.deepEqual(result.bookCitations, [source]);
  assert.deepEqual(new Set(result.tags), new Set(['existing', 'anatomy']));
  assert.equal(result.updatedAt, 3);
  assert.deepEqual(original, note('n', 2));
});

test('repeated source pages share a citation; equal captions and notes appear once', () => {
  const original = note('n', 2, true);
  const result = appendFigureToNote(original, image, { ...source, id: 'new' }, 'Larynx', 'Larynx', 3);
  assert.deepEqual(result.bookCitations, [source]);
  assert.equal(result.content.match(/Larynx/g)?.length, 1);
  const other = { ...source, id: 'other', bookId: 'other' };
  assert.deepEqual(appendFigureToNote(result, image, other, 'Fig', '', 4).bookCitations, [source, other]);
});
