import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyMarkdownEditAction,
  detectActiveMarkdownFormats,
} from './markdownEditActions';
import {
  applyTableDraftToText,
  createEmptyTableDraft,
  detectMarkdownTableAtCursor,
  parseTableDelimiterCells,
  serializeTableDraftToMarkdown,
  type TableDraft,
} from './markdownTableBuilder';
import {
  CALLOUT_VISUAL_PRESETS,
  DEFAULT_NOTE_APPEARANCE,
  buildCalloutMarkdown,
  getNoteStyledCanvasPresentation,
  normalizeNoteAppearance,
  resolveEffectiveNoteAppearance,
} from './noteAppearance';
import { filterSlashCommands } from './studyNoteTemplates';
import { parseMarkdownDocument } from './markdownEngine';

test('createEmptyTableDraft bounds dimensions and initializes left alignments', () => {
  const draft = createEmptyTableDraft(4, 3);
  assert.equal(draft.headers.length, 4);
  assert.equal(draft.rows.length, 3);
  assert.deepEqual(draft.alignments, ['left', 'left', 'left', 'left']);

  const clamped = createEmptyTableDraft(99, 0);
  assert.equal(clamped.headers.length, 8);
  assert.equal(clamped.rows.length, 1);
});

test('parseTableDelimiterCells parses left, center, and right markdown alignments', () => {
  assert.deepEqual(parseTableDelimiterCells('| :--- | :---: | ---: | --- |'), [
    'left',
    'center',
    'right',
    'left',
  ]);
  assert.equal(parseTableDelimiterCells('not a table delimiter'), null);
});

test('serializeTableDraftToMarkdown escapes pipes and newlines and round-trips via cursor detection', () => {
  const draft: TableDraft = {
    headers: ['Agent', 'Dose | Route', 'Note'],
    alignments: ['left', 'center', 'right'],
    rows: [
      ['Propofol', '2 mg/kg\nIV', 'Hypotension'],
      ['Etomidate', '0.3 mg/kg', 'Hemodynamic stability'],
    ],
  };

  const md = serializeTableDraftToMarkdown(draft);
  assert.match(md, /\| Agent \| Dose \\\| Route \| Note \|/);
  assert.match(md, /\| :--- \| :---: \| ---: \|/);
  assert.match(md, /\| Propofol \| 2 mg\/kg IV \| Hypotension \|/);

  const fullDoc = `# Induction Agents\n\n${md}\n\nNext paragraph.`;
  const insideTableOffset = fullDoc.indexOf('Etomidate') + 3;
  const detected = detectMarkdownTableAtCursor(fullDoc, insideTableOffset);
  assert.ok(detected);
  assert.deepEqual(detected.draft.headers, ['Agent', 'Dose | Route', 'Note']);
  assert.deepEqual(detected.draft.alignments, ['left', 'center', 'right']);
  assert.equal(detected.draft.rows.length, 2);
  assert.equal(detected.draft.rows[1][0], 'Etomidate');

  // Re-applying modified table replaces exact slice without corrupting surrounding text
  const updatedDraft: TableDraft = {
    ...detected.draft,
    rows: [...detected.draft.rows, ['Ketamine', '1.5 mg/kg', 'Sympathomimetic']],
  };
  const replaced = applyTableDraftToText(fullDoc, updatedDraft, {
    start: insideTableOffset,
    end: insideTableOffset,
    existingRange: { startOffset: detected.startOffset, endOffset: detected.endOffset },
  });
  assert.ok(replaced.nextValue.startsWith('# Induction Agents\n\n'));
  assert.ok(replaced.nextValue.endsWith('\n\nNext paragraph.'));
  assert.match(replaced.nextValue, /\| Ketamine \| 1\.5 mg\/kg \| Sympathomimetic \|/);
});

test('applyTableDraftToText inserts cleanly at cursor with paragraph spacing', () => {
  const draft = createEmptyTableDraft(2, 1);
  const res = applyTableDraftToText('Summary line', draft, { start: 12, end: 12 });
  assert.ok(res.nextValue.startsWith('Summary line\n\n| Column 1 | Column 2 |'));
});

test('buildCalloutMarkdown supports all 9 semantic callouts and foldability modes', () => {
  assert.equal(CALLOUT_VISUAL_PRESETS.length, 9);

  const openCallout = buildCalloutMarkdown({
    calloutType: 'warning',
    title: 'MH Crisis',
    fold: 'open',
    body: 'Stop volatile anesthetics\nGive Dantrolene 2.5 mg/kg',
  });
  assert.equal(
    openCallout,
    '> [!warning]+ MH Crisis\n> Stop volatile anesthetics\n> Give Dantrolene 2.5 mg/kg'
  );

  const foldedCallout = buildCalloutMarkdown({
    calloutType: 'failure',
    fold: 'closed',
    body: 'Avoid succinylcholine in hyperkalemia.',
  });
  assert.match(foldedCallout, /^> \[!failure\]- Common Pitfall\n> Avoid succinylcholine/);

  const staticCallout = buildCalloutMarkdown({
    calloutType: 'success',
    title: '',
    fold: 'static',
    body: '',
  });
  assert.equal(staticCallout, '> [!success] Clinical Target\n> ');
});

test('noteAppearance normalization, workspace fallback, and presentation work reliably', () => {
  const normalized = normalizeNoteAppearance({
    fontPreset: 'serif',
    cardStyle: 'header_strip',
    accentTone: 'rose',
  });
  assert.equal(normalized.fontPreset, 'serif');
  assert.equal(normalized.cardStyle, 'header_strip');
  assert.equal(normalized.accentTone, 'rose');
  assert.equal(normalized.measure, DEFAULT_NOTE_APPEARANCE.measure);

  const invalidFallback = normalizeNoteAppearance({
    fontPreset: 'comic-sans' as unknown as 'sans',
    accentTone: 'neon' as unknown as 'theme',
  });
  assert.equal(invalidFallback.fontPreset, 'sans');
  assert.equal(invalidFallback.accentTone, 'theme');

  const resolved = resolveEffectiveNoteAppearance(
    { ...DEFAULT_NOTE_APPEARANCE, fontPreset: 'mono', accentTone: 'teal' },
    { ...DEFAULT_NOTE_APPEARANCE, fontPreset: 'serif', measure: 'narrow' }
  );
  assert.equal(resolved.fontPreset, 'mono');
  assert.equal(resolved.accentTone, 'teal');

  const pres = getNoteStyledCanvasPresentation(normalized, true);
  assert.equal(pres.isCardFramed, true);
  assert.equal(pres.hasHeaderStrip, true);
  assert.match(pres.fontClass, /font-display/);
  assert.match(pres.cardFrameClass, /\bborder\b/);
  assert.equal(pres.cardFrameClass.includes('border-l-4'), false);
});

test('markdownEditActions numbered_list and detectActiveMarkdownFormats handle active cursor context', () => {
  const multi = 'Check airway\nVerify tube';
  const numbered = applyMarkdownEditAction(multi, 'numbered_list', 0, multi.length);
  assert.equal(numbered.nextValue, '1. Check airway\n2. Verify tube');

  const unnumbered = applyMarkdownEditAction(
    numbered.nextValue,
    'numbered_list',
    0,
    numbered.nextValue.length
  );
  assert.equal(unnumbered.nextValue, multi);

  const doc = '## Airway Plan\n- [ ] Check **Epinephrine** ==dose==\n1. Confirm CO2';
  const headingFormats = detectActiveMarkdownFormats(doc, 5, 5);
  assert.equal(headingFormats.h2, true);
  assert.equal(headingFormats.h1, false);

  const boldStart = doc.indexOf('Epinephrine');
  const boldFormats = detectActiveMarkdownFormats(doc, boldStart, boldStart + 'Epinephrine'.length);
  assert.equal(boldFormats.checklist, true);
  assert.equal(boldFormats.bold, true);

  const numPos = doc.indexOf('Confirm');
  const numFormats = detectActiveMarkdownFormats(doc, numPos, numPos);
  assert.equal(numFormats.numbered_list, true);
  assert.equal(numFormats.list, false);
});

test('filterSlashCommands includes table and numbered-list actions', () => {
  const tableMatches = filterSlashCommands('table');
  assert.ok(tableMatches.some((item) => item.id === 'table'));

  const numMatches = filterSlashCommands('numbered');
  assert.ok(numMatches.some((item) => item.id === 'numbered-list'));
});

test('table colWidths and rowHeights serialize cleanly, round-trip at cursor, and attach to Markdown AST', () => {
  const autoDraft = createEmptyTableDraft(2, 1);
  assert.equal(serializeTableDraftToMarkdown(autoDraft).includes('%%vade-table:'), false);

  const sizedDraft: TableDraft = {
    headers: ['Drug', 'Indication'],
    alignments: ['left', 'center'],
    rows: [
      ['Lidocaine', 'Local infiltration'],
      ['Ropivacaine', 'Nerve block'],
    ],
    colWidths: [148, 224],
    rowHeights: [52, null, 84],
  };

  const md = serializeTableDraftToMarkdown(sizedDraft);
  assert.ok(md.startsWith('%%vade-table:'));

  const doc = `## Block Agents\n\n${md}\n\nAfter table.`;
  const insidePos = doc.indexOf('Ropivacaine') + 2;
  const detected = detectMarkdownTableAtCursor(doc, insidePos);
  assert.ok(detected);
  assert.deepEqual(detected.draft.colWidths, [148, 224]);
  assert.deepEqual(detected.draft.rowHeights, [52, null, 84]);

  // Updating table replaces the comment line + GFM block cleanly
  const updated = applyTableDraftToText(
    doc,
    { ...detected.draft, colWidths: [180, null] },
    {
      start: insidePos,
      end: insidePos,
      existingRange: { startOffset: detected.startOffset, endOffset: detected.endOffset },
    }
  );
  assert.ok(updated.nextValue.startsWith('## Block Agents\n\n%%vade-table:'));
  assert.ok(updated.nextValue.endsWith('\n\nAfter table.'));
  assert.equal(updated.nextValue.match(/%%vade-table:/g)?.length, 1);

  const parsed = parseMarkdownDocument(doc);
  const tableBlock = parsed.blocks.find((b) => b.type === 'table');
  assert.ok(tableBlock && tableBlock.type === 'table');
  assert.deepEqual(tableBlock.colWidths, [148, 224]);
  assert.deepEqual(tableBlock.rowHeights, [52, null, 84]);
});
