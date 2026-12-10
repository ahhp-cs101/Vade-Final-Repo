import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasMarkdownSyntax,
  MARKDOWN_TABLE_TEMPLATE,
  parseInlineMarkdown,
  parseMarkdownBlocks,
  parseVadeCiteUrl,
  sanitizeMarkdownUrl,
  stripMarkdownForSpeech,
  toggleMarkdownChecklistLine,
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

test('parseInlineMarkdown parses [[wikilinks]], [[target|label]], and #hashtags while stripping cleanly for speech', () => {
  const nodes = parseInlineMarkdown(
    'Compare [[Airway Management]] with [[Rapid Sequence Induction|RSI]] (#airway #icu/rounds)'
  );
  const wikilinks = nodes.filter((n) => n.type === 'wikilink');
  assert.equal(wikilinks.length, 2);
  if (wikilinks[0].type === 'wikilink' && wikilinks[1].type === 'wikilink') {
    assert.equal(wikilinks[0].target, 'Airway Management');
    assert.equal(wikilinks[0].label, undefined);
    assert.equal(wikilinks[1].target, 'Rapid Sequence Induction');
    assert.equal(wikilinks[1].label, 'RSI');
  }

  const hashtags = nodes.filter((n) => n.type === 'hashtag');
  assert.equal(hashtags.length, 2);
  if (hashtags[0].type === 'hashtag' && hashtags[1].type === 'hashtag') {
    assert.equal(hashtags[0].tag, 'airway');
    assert.equal(hashtags[1].tag, 'icu/rounds');
  }

  const spoken = stripMarkdownForSpeech('See [[Airway Management]] and [[RSI Protocol|RSI]]');
  assert.equal(spoken, 'See Airway Management and RSI');
  assert.equal(hasMarkdownSyntax('See [[Airway Management]] #airway'), true);
});

test('parseVadeCiteUrl and parseInlineMarkdown parse clickable vade-cite textbook citations cleanly', () => {
  assert.deepEqual(parseVadeCiteUrl('vade-cite://book_miller/412?topic=topic_peep'), {
    bookId: 'book_miller',
    pageNumber: 412,
    topicId: 'topic_peep',
  });
  assert.deepEqual(parseVadeCiteUrl('vade-cite://book_1/19'), {
    bookId: 'book_1',
    pageNumber: 19,
  });
  assert.equal(parseVadeCiteUrl('vade-cite://book_1/0'), null);
  assert.equal(parseVadeCiteUrl('https://example.com'), null);

  const md = 'Verify PEEP table in [Miller · Lung Protective · p. 412](vade-cite://book_miller/412?topic=topic_peep).';
  const nodes = parseInlineMarkdown(md);
  const citationNode = nodes.find((n) => n.type === 'citation');
  assert.ok(citationNode && citationNode.type === 'citation');
  assert.equal(citationNode.bookId, 'book_miller');
  assert.equal(citationNode.pageNumber, 412);
  assert.equal(citationNode.topicId, 'topic_peep');
  assert.equal(citationNode.label, 'Miller · Lung Protective · p. 412');

  const spoken = stripMarkdownForSpeech(md);
  assert.equal(spoken, 'Verify PEEP table in Miller · Lung Protective · p. 412.');
});

test('toggleMarkdownChecklistLine toggles top-level and indented task items without disturbing other lines', () => {
  const md = [
    '- [ ] Preoxygenate patient',
    '  - [x] Verify suction',
    '- [ ] Ready laryngoscope',
  ].join('\n');

  const firstToggled = toggleMarkdownChecklistLine(md, 0);
  assert.match(firstToggled, /^- \[x\] Preoxygenate patient/m);
  assert.match(firstToggled, /^  - \[x\] Verify suction/m);

  const nestedToggled = toggleMarkdownChecklistLine(firstToggled, 1);
  assert.match(nestedToggled, /^  - \[ \] Verify suction/m);
});

test('markdownEditActions handles headings, checklists, italic, code, blockquote, highlight, and indent/outdent', async () => {
  const {
    applyMarkdownEditAction,
    createEditHistory,
    pushEditHistory,
    undoEditHistory,
    redoEditHistory,
  } = await import('./markdownEditActions');

  // Headings H1/H2/H3 and toggle off
  const h1 = applyMarkdownEditAction('Airway Plan', 'h1', 0, 0);
  assert.equal(h1.nextValue, '# Airway Plan');
  const h2 = applyMarkdownEditAction(h1.nextValue, 'h2', 4, 4);
  assert.equal(h2.nextValue, '## Airway Plan');
  const hOff = applyMarkdownEditAction(h2.nextValue, 'h2', 4, 4);
  assert.equal(hOff.nextValue, 'Airway Plan');

  // Italic, code, highlight, blockquote
  const italic = applyMarkdownEditAction('Give lidocaine IV', 'italic', 5, 14);
  assert.equal(italic.nextValue, 'Give *lidocaine* IV');
  const unwrapItalic = applyMarkdownEditAction(italic.nextValue, 'italic', 6, 15);
  assert.equal(unwrapItalic.nextValue, 'Give lidocaine IV');

  const inlineCode = applyMarkdownEditAction('Use 1.2 mg/kg', 'code', 4, 13);
  assert.equal(inlineCode.nextValue, 'Use `1.2 mg/kg`');

  const fencedCode = applyMarkdownEditAction('Line A\nLine B', 'code', 0, 13);
  assert.equal(fencedCode.nextValue, '```\nLine A\nLine B\n```');

  const mark = applyMarkdownEditAction('Critical pearl', 'highlight', 0, 8);
  assert.equal(mark.nextValue, '==Critical== pearl');

  const quote = applyMarkdownEditAction('Hold beta blockers', 'blockquote', 0, 4);
  assert.equal(quote.nextValue, '> Hold beta blockers');

  // Checklist + multi-line indent/outdent
  const checked = applyMarkdownEditAction('Check cuff\nVerify ETCO2', 'checklist', 0, 18);
  assert.equal(checked.nextValue, '- [ ] Check cuff\n- [ ] Verify ETCO2');

  const indented = applyMarkdownEditAction(checked.nextValue, 'indent', 0, checked.nextValue.length);
  assert.equal(indented.nextValue, '  - [ ] Check cuff\n  - [ ] Verify ETCO2');

  const outdented = applyMarkdownEditAction(indented.nextValue, 'outdent', 0, indented.nextValue.length);
  assert.equal(outdented.nextValue, '- [ ] Check cuff\n- [ ] Verify ETCO2');

  // Undo / Redo history stack
  let stack = createEditHistory('note-1', 'Initial', 7, 7);
  stack = pushEditHistory(stack, { text: 'Initial edit', selStart: 12, selEnd: 12, source: 'toolbar' });
  stack = pushEditHistory(stack, { text: '**Initial** edit', selStart: 2, selEnd: 9, source: 'toolbar' });

  const u1 = undoEditHistory(stack);
  assert.equal(u1.snapshot?.text, 'Initial edit');
  const r1 = redoEditHistory(u1.nextStack);
  assert.equal(r1.snapshot?.text, '**Initial** edit');
});



