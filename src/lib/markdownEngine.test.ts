import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasMarkdownSyntax,
  MARKDOWN_TABLE_TEMPLATE,
  parseInlineMarkdown,
  parseMarkdownBlocks,
  sanitizeMarkdownUrl,
  stripMarkdownForSpeech,
} from './markdownEngine';
import { applyMarkdownSnippetToValue } from '../components/MarkdownFormatToolbar';

test('parseMarkdownBlocks parses headings, lists, task items, blockquotes, fenced code, and hr', () => {
  const input = [
    '# Rapid Sequence Induction',
    '',
    '> Avoid **depolarizers** in hyperkalemia.',
    '',
    '- [x] Preoxygenate `100%` O2',
    '- [ ] Propofol ==2 mg/kg==',
    '  - Titrate in ~~elderly~~ frail patients',
    '',
    '1. First step',
    '2. Second step',
    '',
    '---',
    '',
    '```dose',
    'Rocuronium 1.2 mg/kg',
    '```',
  ].join('\n');

  const blocks = parseMarkdownBlocks(input);
  assert.equal(blocks[0].type, 'heading');
  if (blocks[0].type === 'heading') {
    assert.equal(blocks[0].depth, 1);
  }

  assert.equal(blocks[1].type, 'blockquote');
  assert.equal(blocks[2].type, 'list');
  if (blocks[2].type === 'list') {
    assert.equal(blocks[2].ordered, false);
    assert.equal(blocks[2].items.length, 2);
    assert.equal(blocks[2].items[0].checked, true);
    assert.equal(blocks[2].items[1].checked, false);
    assert.equal(blocks[2].items[1].subItems?.length, 1);
  }

  assert.equal(blocks[3].type, 'list');
  if (blocks[3].type === 'list') {
    assert.equal(blocks[3].ordered, true);
    assert.equal(blocks[3].start, 1);
  }

  assert.equal(blocks[4].type, 'hr');
  assert.equal(blocks[5].type, 'code');
  if (blocks[5].type === 'code') {
    assert.equal(blocks[5].lang, 'dose');
    assert.equal(blocks[5].code, 'Rocuronium 1.2 mg/kg');
  }
});

test('parseMarkdownBlocks parses GFM pipe tables with alignment, escaped pipes, <br>, and cloze cells', () => {
  const tableMd = [
    '| Agent | Onset | Dose (mg/kg) |',
    '| :--- | :---: | ---: |',
    '| **Propofol** | Fast<br>30s | {{c1::1.5–2.5::induction}} |',
    'Etomidate | Fast \\| stable | 0.3',
  ].join('\n');

  const blocks = parseMarkdownBlocks(tableMd, { parseCloze: true });
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].type, 'table');
  if (blocks[0].type !== 'table') return;

  assert.deepEqual(blocks[0].alignments, ['left', 'center', 'right']);
  assert.equal(blocks[0].headers.length, 3);
  assert.equal(blocks[0].rows.length, 2);

  // Row 0 cell 1 contains <br> break node
  const row0Cell1 = blocks[0].rows[0][1];
  assert.ok(row0Cell1.some((n) => n.type === 'break'));

  // Row 0 cell 2 contains parsed cloze node with hint
  const row0Cell2 = blocks[0].rows[0][2];
  assert.equal(row0Cell2[0].type, 'cloze');
  if (row0Cell2[0].type === 'cloze') {
    assert.equal(row0Cell2[0].index, 1);
    assert.equal(row0Cell2[0].answer, '1.5–2.5');
    assert.equal(row0Cell2[0].hint, 'induction');
  }

  // Row 1 without outer pipes preserves escaped pipe
  const row1Cell1 = blocks[0].rows[1][1];
  assert.equal(row1Cell1[0].type, 'text');
  if (row1Cell1[0].type === 'text') {
    assert.equal(row1Cell1[0].text, 'Fast | stable');
  }
});

test('sanitizeMarkdownUrl and parseInlineMarkdown block unsafe link protocols', () => {
  assert.equal(sanitizeMarkdownUrl('https://pubmed.ncbi.nlm.nih.gov/123'), 'https://pubmed.ncbi.nlm.nih.gov/123');
  assert.equal(sanitizeMarkdownUrl('mailto:team@example.org'), 'mailto:team@example.org');
  assert.equal(sanitizeMarkdownUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeMarkdownUrl('data:text/html,<script>alert(1)</script>'), null);

  const unsafeNodes = parseInlineMarkdown('[Click me](javascript:alert(1))');
  assert.equal(unsafeNodes.length, 1);
  assert.equal(unsafeNodes[0].type, 'text');
  if (unsafeNodes[0].type === 'text') {
    assert.equal(unsafeNodes[0].text, 'Click me');
  }

  const safeNodes = parseInlineMarkdown('[Guideline](https://example.org/guideline)');
  assert.equal(safeNodes[0].type, 'link');
});

test('stripMarkdownForSpeech formats tables into spoken prose and preserves cloze syntax', () => {
  const md = [
    '## Induction Agents',
    '',
    '| Drug | Bolus |',
    '| :--- | :--- |',
    '| **Propofol** | {{c1::2 mg/kg}} |',
    '| Ketamine | 1–2 mg/kg |',
  ].join('\n');

  const spoken = stripMarkdownForSpeech(md);
  assert.ok(!spoken.includes('|'));
  assert.ok(!spoken.includes('**'));
  assert.ok(!spoken.includes('##'));
  assert.match(spoken, /Induction Agents/);
  assert.match(spoken, /Drug: Propofol, Bolus: \{\{c1::2 mg\/kg\}\}\./);
  assert.match(spoken, /Drug: Ketamine, Bolus: 1–2 mg\/kg\./);
  assert.equal(hasMarkdownSyntax(md), true);
});

test('applyMarkdownSnippetToValue inserts bold, list, and table templates cleanly', () => {
  const bold = applyMarkdownSnippetToValue('Give dantrolene now', 'bold', 5, 15);
  assert.equal(bold.nextValue, 'Give **dantrolene** now');

  const list = applyMarkdownSnippetToValue('First line', 'list', 10, 10);
  assert.equal(list.nextValue, 'First line\n- Clinical point');

  const table = applyMarkdownSnippetToValue('Summary:', 'table', 8, 8);
  assert.equal(table.nextValue, `Summary:\n\n${MARKDOWN_TABLE_TEMPLATE}`);
});
