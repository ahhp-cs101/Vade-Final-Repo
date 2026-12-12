import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMarkdownHeadingDomId,
  detectEditorAutocompleteTrigger,
  extractMarkdownOutline,
  findNoteTextMatches,
  popNoteNavigationHistory,
  pushNoteNavigationHistory,
} from './studyNoteWorkflow';
import { applyMarkdownEditAction } from './markdownEditActions';

test('extractMarkdownOutline skips frontmatter and code fences while tracking line indices', () => {
  const md = [
    '---',
    'title: Ignore Frontmatter',
    'tags: [airway]',
    '---',
    '# Overview ^ov1',
    'Body prose.',
    '```md',
    '# Code Comment Heading Should Be Ignored',
    '```',
    '## **Dosing** & [[Dantrolene]]',
    '### Monitoring',
  ].join('\n');

  const outline = extractMarkdownOutline(md);
  assert.equal(outline.length, 3);
  assert.deepEqual(
    outline.map((h) => ({ depth: h.depth, text: h.text, domId: h.domId, lineIndex: h.lineIndex })),
    [
      { depth: 1, text: 'Overview', domId: 'vade-block-ov1', lineIndex: 4 },
      {
        depth: 2,
        text: 'Dosing & Dantrolene',
        domId: buildMarkdownHeadingDomId('Dosing & Dantrolene'),
        lineIndex: 9,
      },
      { depth: 3, text: 'Monitoring', domId: 'vade-heading-monitoring', lineIndex: 10 },
    ]
  );
});

test('detectEditorAutocompleteTrigger distinguishes [[wikilink]], #tag, and Markdown headings', () => {
  const wiki = detectEditorAutocompleteTrigger('Treat with [[Dantrol', 'Treat with [[Dantrol'.length);
  assert.deepEqual(wiki, {
    kind: 'wikilink',
    startIdx: 11,
    endIdx: 20,
    query: 'Dantrol',
  });

  const closedWiki = detectEditorAutocompleteTrigger('See [[Dantrolene]] for', 22);
  assert.equal(closedWiki, null);

  const tag = detectEditorAutocompleteTrigger('Pearl #anes', 11);
  assert.deepEqual(tag, {
    kind: 'tag',
    startIdx: 6,
    endIdx: 11,
    query: 'anes',
  });

  const headingNotTag = detectEditorAutocompleteTrigger('## Section', 2);
  assert.equal(headingNotTag, null);
});

test('findNoteTextMatches returns case-insensitive spans', () => {
  const matches = findNoteTextMatches('Dantrolene inhibits RyR1. dantrolene dose 2.5 mg/kg.', 'dantrolene');
  assert.equal(matches.length, 2);
  assert.deepEqual(matches[0], { start: 0, end: 10 });
  assert.deepEqual(matches[1], { start: 26, end: 36 });
});

test('pushNoteNavigationHistory & popNoteNavigationHistory manage back stack cleanly', () => {
  let h = pushNoteNavigationHistory([], 'n1', 'n2');
  h = pushNoteNavigationHistory(h, 'n1', 'n2'); // duplicate ignored
  h = pushNoteNavigationHistory(h, 'n2', 'n3');
  assert.deepEqual(h, ['n1', 'n2']);
  const popped = popNoteNavigationHistory(h);
  assert.equal(popped.previousNoteId, 'n2');
  assert.deepEqual(popped.nextHistory, ['n1']);
});

test('applyMarkdownEditAction supports strike and hr divider', () => {
  const struck = applyMarkdownEditAction('old dose', 'strike', 0, 8);
  assert.equal(struck.nextValue, '~~old dose~~');

  const divider = applyMarkdownEditAction('Line A', 'hr', 6, 6);
  assert.equal(divider.nextValue, 'Line A\n\n---\n');
});
