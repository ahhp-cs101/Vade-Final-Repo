import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasMarkdownSyntax,
  MARKDOWN_TABLE_TEMPLATE,
  parseInlineMarkdown,
  parseMarkdownBlocks,
  parseVadeCiteUrl,
  sanitizeMarkdownMediaUrl,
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

  // Pipes inside [[Target|Alias]] wikilinks, inline code, and inline math stay inside their cell
  const complexTable = [
    '| AED | Effect | Interaction |',
    '| :--- | :--- | :--- |',
    '| Carbamazepine | `CYP|UGT` | $\\downarrow$ duration of [[Propofol|Propofol (IV)]] |',
  ].join('\n');
  const complexBlocks = parseMarkdownBlocks(complexTable);
  assert.equal(complexBlocks.length, 1);
  assert.equal(complexBlocks[0].type, 'table');
  if (complexBlocks[0].type === 'table') {
    assert.equal(complexBlocks[0].rows[0].length, 3);
    assert.equal(complexBlocks[0].rows[0][1][0]?.type, 'code');
    const cell2 = complexBlocks[0].rows[0][2];
    assert.ok(cell2.some((n) => n.type === 'math' && n.tex === '\\downarrow'));
    assert.ok(
      cell2.some(
        (n) =>
          n.type === 'wikilink' &&
          n.target === 'Propofol' &&
          n.label === 'Propofol (IV)'
      )
    );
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

test('MathJax inline ($...$, \\(...\\)) and display ($$...$$, \\[...\\], \\begin{align}) parse cleanly without breaking currency or code', async () => {
  const { latexToSpokenText } = await import('./mathSpeech');
  const { applyMarkdownEditAction } = await import('./markdownEditActions');

  // Inline $...$ and \(...\) plus non-math currency guardrails
  const mixed = 'Dose costs $5 to $10 today, and $\\text{MAP} = \\text{DBP} + \\frac{1}{3}\\text{PP}$ while \\(PaO_2 / FiO_2 < 300\\) and `$notMath$` stays code plus \\$50 escaped.';
  const inline = parseInlineMarkdown(mixed);
  const mathNodes = inline.filter((n) => n.type === 'math');
  assert.equal(mathNodes.length, 2);
  assert.deepEqual(mathNodes[0], {
    type: 'math',
    tex: '\\text{MAP} = \\text{DBP} + \\frac{1}{3}\\text{PP}',
    display: false,
  });
  assert.deepEqual(mathNodes[1], {
    type: 'math',
    tex: 'PaO_2 / FiO_2 < 300',
    display: false,
  });
  const codeNodes = inline.filter((n) => n.type === 'code');
  assert.equal(codeNodes.length, 1);
  if (codeNodes[0]?.type === 'code') {
    assert.equal(codeNodes[0].text, '$notMath$');
  }
  assert.equal(hasMarkdownSyntax('Henderson-Hasselbalch: $\\text{pH} = \\text{p}K_a + \\log_{10} R$'), true);
  assert.equal(hasMarkdownSyntax('Range is $5 to $10 only.'), false);

  // Display math blocks: $$, \[, and \begin{align}
  const mdBlocks = [
    'Henderson-Hasselbalch:',
    '',
    '$$',
    '\\text{pH} = 6.1 + \\log_{10}\\left(\\frac{[\\text{HCO}_3^-]}{0.03 \\times P_a\\text{CO}_2}\\right)',
    '$$',
    '',
    '\\[\\Delta P = Q \\times R\\]',
    '',
    '\\begin{align}',
    'a &= b + c \\\\',
    'd &= e^2',
    '\\end{align}',
  ].join('\n');

  const blocks = parseMarkdownBlocks(mdBlocks);
  const mathBlocks = blocks.filter((b) => b.type === 'math');
  assert.equal(mathBlocks.length, 3);
  if (mathBlocks[0].type === 'math') {
    assert.match(mathBlocks[0].tex, /\\text\{pH\} = 6\.1/);
  }
  if (mathBlocks[1].type === 'math') {
    assert.equal(mathBlocks[1].tex, '\\Delta P = Q \\times R');
  }
  if (mathBlocks[2].type === 'math') {
    assert.match(mathBlocks[2].tex, /\\begin\{align\}/);
  }

  // Cloze containing nested LaTeX braces
  const clozeWithMath = parseInlineMarkdown('Equation: {{c1::$\\frac{1}{2}mv^2$::kinetic energy}}');
  const clozeNode = clozeWithMath.find((n) => n.type === 'cloze');
  assert.ok(clozeNode && clozeNode.type === 'cloze');
  assert.equal(clozeNode.answer, '$\\frac{1}{2}mv^2$');
  assert.equal(clozeNode.hint, 'kinetic energy');

  // Speech normalization strips raw TeX syntax cleanly
  const spokenFormula = latexToSpokenText('\\Delta P = \\frac{\\alpha \\times x^2}{\\sqrt{R}}');
  assert.match(spokenFormula, /Delta P equals alpha times x squared over square root of R/);
  assert.equal(latexToSpokenText('\\rightarrow'), 'leads to');
  assert.equal(latexToSpokenText('\\uparrow'), 'increased');
  assert.equal(latexToSpokenText('\\downarrow'), 'decreased');
  assert.equal(latexToSpokenText('20\\text{-}30\\%'), '20 to 30 percent');
  assert.equal(latexToSpokenText('30\\text{-}50'), '30 to 50');
  const spokenDoc = stripMarkdownForSpeech('## Formula\n\n$$\\text{MAP} = \\frac{\\text{SBP} + 2\\text{DBP}}{3}$$');
  assert.ok(!spokenDoc.includes('\\frac'));
  assert.match(spokenDoc, /MAP equals SBP \+ 2 DBP over 3/);

  // Backticked & bare clinical TeX macros render as math (not code chips) & speak naturally
  const backtickTex = parseInlineMarkdown(
    'CYP3A4 `\\rightarrow` `\\uparrow` clearance by `20\\text{-}30\\%` (BIS `30\\text{-}50`) and \\rightarrow \\downarrow concentration.'
  );
  assert.equal(backtickTex.filter((n) => n.type === 'code').length, 0);
  assert.equal(backtickTex.filter((n) => n.type === 'math').length, 6);
  const spokenClinical = stripMarkdownForSpeech(
    'CYP3A4 `\\rightarrow` `\\uparrow` metabolic clearance by up to `20\\text{-}30\\%` for BIS `30\\text{-}50`.'
  );
  assert.equal(
    spokenClinical,
    'CYP3A4 leads to increased metabolic clearance by up to 20 to 30 percent for BIS 30 to 50.'
  );

  // Math toolbar edit action (inline & multi-line)
  const inlineMathEdit = applyMarkdownEditAction('Value: x^2 + 1', 'math', 7, 14);
  assert.equal(inlineMathEdit.nextValue, 'Value: $x^2 + 1$');
  const multiMathEdit = applyMarkdownEditAction('a = 1\nb = 2', 'math', 0, 11);
  assert.equal(multiMathEdit.nextValue, '$$\na = 1\nb = 2\n$$');
});

test('Obsidian YAML frontmatter, comments, callouts, footnotes, embeds, extended tasks, preview, and word counts parse cleanly', async () => {
  const {
    countStudyNoteWords,
    parseMarkdownDocument,
    resolveWikilinkParts,
    stripObsidianComments,
    stripObsidianMarkdownForPreview,
  } = await import('./markdownEngine');
  const { applyMarkdownEditAction } = await import('./markdownEditActions');

  const obsidianMd = [
    '---',
    'title: Perioperative Seizure Control',
    'aliases: [Status Epilepticus, Seizure Prophylaxis]',
    'tags: [neurology, #icu/rounds]',
    'published: true',
    '---',
    '%% private reminder never shown in preview %%',
    '',
    '> [!warning]+ Red Flag Dose',
    '> Give **levetiracetam** ==60 mg/kg== IV.',
    '> Check [^renal] adjustment and inline pearl^[Max 4500 mg].',
    '',
    '- [/] Draw trough level ^trough-item',
    '- [ ] Verify airway tray',
    '',
    'See ![[Airway Management#Checklist|Airway Embed]] and [[Status Epilepticus#^block-1]].',
    '',
    '[^renal]: Reduce maintenance dose when CrCl < 50 mL/min.',
  ].join('\n');

  const doc = parseMarkdownDocument(obsidianMd);
  assert.ok(doc.frontmatter);
  assert.deepEqual(doc.frontmatter.tags, ['neurology', 'icu/rounds']);
  assert.deepEqual(doc.frontmatter.aliases, ['Status Epilepticus', 'Seizure Prophylaxis']);
  assert.equal(doc.frontmatter.bodyLineOffset, 6);

  // Comment outside code is stripped while inside inline code stays intact
  assert.equal(
    stripObsidianComments('Keep `%%in-code%%` and %%secret%% gone'),
    'Keep `%%in-code%%` and  gone'
  );

  // Callout block parsed with type, title, fold, and nested children
  const callout = doc.blocks.find((b) => b.type === 'callout');
  assert.ok(callout && callout.type === 'callout');
  assert.equal(callout.calloutType, 'warning');
  assert.equal(callout.title, 'Red Flag Dose');
  assert.equal(callout.fold, 'open');
  assert.ok(callout.blocks.length >= 1);

  // Extended task marks & block IDs preserve exact line index despite 6-line frontmatter offset
  const taskList = doc.blocks.find((b) => b.type === 'list');
  assert.ok(taskList && taskList.type === 'list');
  assert.equal(taskList.items[0].taskMark, '/');
  assert.equal(taskList.items[0].blockId, 'trough-item');
  assert.equal(taskList.items[1].lineIndex, 13);

  const toggledLine13 = toggleMarkdownChecklistLine(obsidianMd, 13);
  assert.match(toggledLine13, /^- \[x\] Verify airway tray$/m);

  // Footnote definitions parsed cleanly
  assert.equal(doc.footnotes.length, 1);
  assert.equal(doc.footnotes[0].id, 'renal');

  // Anchor & embed wikilinks resolve cleanly
  assert.deepEqual(resolveWikilinkParts('Note Title#Section 2#^abc123'), {
    noteTarget: 'Note Title',
    heading: 'Section 2',
    blockId: 'abc123',
  });
  const embedLinks = parseInlineMarkdown('See ![[Airway Management#Checklist|Airway Embed]]');
  const embedNode = embedLinks.find((n) => n.type === 'wikilink');
  assert.ok(embedNode && embedNode.type === 'wikilink');
  assert.equal(embedNode.embed, true);
  assert.equal(embedNode.target, 'Airway Management#Checklist');
  assert.equal(embedNode.noteTarget, 'Airway Management');
  assert.equal(embedNode.heading, 'Checklist');
  assert.equal(embedNode.label, 'Airway Embed');

  // List preview never leaks raw YAML frontmatter or Obsidian comments
  const preview = stripObsidianMarkdownForPreview(obsidianMd, 120);
  assert.ok(!preview.includes('aliases:'));
  assert.ok(!preview.includes('private reminder'));
  assert.ok(!preview.includes('---'));
  assert.match(preview, /Red Flag Dose|Give levetiracetam/);

  // Word count excludes YAML frontmatter & comments
  assert.ok(countStudyNoteWords(obsidianMd) > 10 && countStudyNoteWords(obsidianMd) < 40);

  // Callout edit action formats selected text cleanly
  const calloutEdit = applyMarkdownEditAction('Check potassium first', 'callout', 0, 21);
  assert.equal(calloutEdit.nextValue, '> [!note] Clinical Pearl\n> Check potassium first');

  // Speech normalization turns callouts and embeds into clean spoken prose
  const spoken = stripMarkdownForSpeech(obsidianMd);
  assert.ok(!spoken.includes('[!warning]'));
  assert.ok(!spoken.includes('private reminder'));
  assert.match(spoken, /Warning\. Red Flag Dose/);
  assert.match(spoken, /Airway Embed/);
});

test('parseInlineMarkdown & sanitizeMarkdownMediaUrl parse local vade-media, Obsidian media embeds, PDF pages, and block unsafe URLs', () => {
  assert.equal(sanitizeMarkdownMediaUrl('vade-media://nmed_123_abc#page=4'), 'vade-media://nmed_123_abc#page=4');
  assert.equal(sanitizeMarkdownMediaUrl('<attachments/chest xray.png>'), 'attachments/chest xray.png');
  assert.equal(sanitizeMarkdownMediaUrl('https://cdn.example.org/ecg.png'), 'https://cdn.example.org/ecg.png');
  assert.equal(sanitizeMarkdownMediaUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeMarkdownMediaUrl('data:image/svg+xml,<svg/>'), null);
  assert.equal(sanitizeMarkdownMediaUrl('blob:https://app/123'), null);

  const mdNodes = parseInlineMarkdown(
    'Review ![AFib ECG|340](vade-media://nmed_ecg) and ![Protocol](vade-media://nmed_pdf#page=7).'
  );
  const mediaNodes = mdNodes.filter((n) => n.type === 'media');
  assert.equal(mediaNodes.length, 2);
  if (mediaNodes[0].type === 'media' && mediaNodes[1].type === 'media') {
    assert.equal(mediaNodes[0].src, 'vade-media://nmed_ecg');
    assert.equal(mediaNodes[0].alt, 'AFib ECG');
    assert.equal(mediaNodes[0].width, 340);
    assert.equal(mediaNodes[0].isObsidianEmbed, undefined);

    assert.equal(mediaNodes[1].src, 'vade-media://nmed_pdf#page=7');
    assert.equal(mediaNodes[1].alt, 'Protocol');
    assert.equal(mediaNodes[1].pageNumber, 7);
  }

  const obsNodes = parseInlineMarkdown(
    '![[chest_xray.png|480x320]]\n![[guidelines.pdf#page=14]]\n![[Other Study Note]]'
  );
  const obsMedia = obsNodes.filter((n) => n.type === 'media');
  const obsWikilink = obsNodes.filter((n) => n.type === 'wikilink');
  assert.equal(obsMedia.length, 2);
  assert.equal(obsWikilink.length, 1);
  if (obsMedia[0].type === 'media' && obsMedia[1].type === 'media') {
    assert.equal(obsMedia[0].src, 'chest_xray.png');
    assert.equal(obsMedia[0].width, 480);
    assert.equal(obsMedia[0].height, 320);
    assert.equal(obsMedia[0].isObsidianEmbed, true);

    assert.equal(obsMedia[1].src, 'guidelines.pdf#page=14');
    assert.equal(obsMedia[1].pageNumber, 14);
    assert.equal(obsMedia[1].isObsidianEmbed, true);
  }

  // Unsafe media URL falls back to plain text instead of rendering media node
  const unsafeMedia = parseInlineMarkdown('![bad](javascript:alert(1))');
  assert.equal(unsafeMedia.some((n) => n.type === 'media'), false);

  assert.equal(hasMarkdownSyntax('![](vade-media://nmed_1)'), true);
  assert.equal(
    stripMarkdownForSpeech('See ![AFib ECG](vade-media://nmed_ecg) and ![[s3.mp3]]'),
    'See AFib ECG and s3.mp3'
  );
});

test('Obsidian [!success], [!danger], and [! abstract] callouts (collapsible and non-collapsible) parse and emit to TTS speech', async () => {
  const {
    countStudyNoteWords,
    parseMarkdownDocument,
  } = await import('./markdownEngine');
  const { formatStudyNoteForSearchIndex } = await import('./vaultSearchIndex');

  const noteMd = [
    '> [!success] Extubation Criteria',
    '> Patient follows commands and maintains SpO2 above 94%.',
    '',
    '> [!danger]- Malignant Hyperthermia',
    '> Administer dantrolene 2.5 mg/kg IV immediately.',
    '',
    '> [! abstract]',
    '> Key perioperative summary paragraph.',
    '',
    '> [! abstract]- Collapsed Abstract Details',
    '> Secondary hidden outcome metrics.',
  ].join('\n');

  const doc = parseMarkdownDocument(noteMd);
  const callouts = doc.blocks.filter((b) => b.type === 'callout');
  assert.equal(callouts.length, 4);

  if (
    callouts[0].type === 'callout' &&
    callouts[1].type === 'callout' &&
    callouts[2].type === 'callout' &&
    callouts[3].type === 'callout'
  ) {
    assert.equal(callouts[0].calloutType, 'success');
    assert.equal(callouts[0].title, 'Extubation Criteria');
    assert.equal(callouts[0].fold, undefined);
    assert.equal(callouts[0].blocks.length, 1);

    assert.equal(callouts[1].calloutType, 'danger');
    assert.equal(callouts[1].title, 'Malignant Hyperthermia');
    assert.equal(callouts[1].fold, 'closed');
    assert.equal(callouts[1].blocks.length, 1);

    assert.equal(callouts[2].calloutType, 'abstract');
    assert.equal(callouts[2].title, 'Abstract');
    assert.equal(callouts[2].fold, undefined);
    assert.equal(callouts[2].blocks.length, 1);

    assert.equal(callouts[3].calloutType, 'abstract');
    assert.equal(callouts[3].title, 'Collapsed Abstract Details');
    assert.equal(callouts[3].fold, 'closed');
    assert.equal(callouts[3].blocks.length, 1);
  }

  const spoken = stripMarkdownForSpeech(noteMd);
  assert.match(spoken, /Success\. Extubation Criteria\./);
  assert.match(spoken, /Patient follows commands and maintains SpO2 above 94%\./);
  assert.match(spoken, /Danger\. Malignant Hyperthermia\./);
  assert.match(spoken, /Administer dantrolene 2\.5 mg\/kg IV immediately\./);
  assert.match(spoken, /Abstract\. Key perioperative summary paragraph\./);
  assert.match(spoken, /Abstract\. Collapsed Abstract Details\./);
  assert.match(spoken, /Secondary hidden outcome metrics\./);
  assert.ok(!spoken.includes('[!'));

  // Word counter excludes callout bracket syntax while keeping prose words
  assert.ok(countStudyNoteWords(noteMd) >= 24);

  // Vault search index unwraps `[! abstract]` cleanly
  const indexed = formatStudyNoteForSearchIndex({
    id: 'n-callout',
    title: 'Callout Test',
    content: noteMd,
    tags: [],
    bookCitations: [],
    createdAt: 1,
    updatedAt: 1,
  });
  assert.ok(!indexed.includes('[!'));
  assert.match(indexed, /abstract Collapsed Abstract Details/i);
  assert.match(indexed, /Malignant Hyperthermia/);
});

