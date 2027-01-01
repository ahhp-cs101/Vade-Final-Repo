import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPageSpeechChunks,
  estimateContextPacingMultiplier,
  formatSpokenTextForOfflineLecturer,
  formatTableRowsForSpeech,
  groupAdjacentSpeechChunks,
  normalizeClinicalTextForSpeech,
  repairLineBrokenHyphenationForSpeech,
  resolveChunkWordIndexAtCharOffset,
  resolveChunkWordIndexAtProgress,
  sliceSpeechChunkFromWord,
  splitUtteranceAtNaturalBoundaries,
  stripCitationClutterForSpeech,
} from './clinicalSpeechNormalizer.ts';
import {
  annotatePdfWordsWithTableRegions,
  extractReflowPageWordTokens,
} from './pdfReflowEngine.ts';

test('normalizeClinicalTextForSpeech expands arbitrary dosing ranges, ratios, schedules, and compound units', () => {
  const text =
    'Start norepinephrine at 0.5–1.5 mcg/kg/min IV, or epinephrine 1:10,000 bolus, then q36h check SpO2 >= 94% and PaO2/FiO2.';
  const spoken = normalizeClinicalTextForSpeech(text);

  assert.match(spoken, /0\.5 to 1\.5 micrograms per kilogram per minute intravenous/i);
  assert.match(spoken, /1 in 10,000/);
  assert.match(spoken, /every 36 hours/);
  assert.match(spoken, /S P O 2 greater than or equal to 94 percent/);
  assert.match(spoken, /P a O 2 to F i O 2 ratio/);
});

test('normalizeClinicalTextForSpeech guards Roman numeral IV stages vs intravenous IV and ambiguous prose words', () => {
  const stageText = 'Stage IV pressure ulcer or Grade IV shock treated with 10 mg IV q4h PRN.';
  const spoken = normalizeClinicalTextForSpeech(stageText);

  assert.match(spoken, /Stage four pressure ulcer/i);
  assert.match(spoken, /Grade four shock/i);
  assert.match(spoken, /10 milligrams intravenous every 4 hours as needed/i);

  const proseText = 'In the morning or as needed for pain, take 1 g PO.';
  const proseSpoken = normalizeClinicalTextForSpeech(proseText);
  assert.match(proseSpoken, /^In the morning or as needed for pain, take 1 gram by mouth\.$/);
});

test('normalizeClinicalTextForSpeech prioritizes user custom pronunciation overrides over defaults and handles unseen terms', () => {
  const spoken = normalizeClinicalTextForSpeech(
    'Order ROTEM and check MAC with dexmedetomidine 0.7 mcg/kg/hr.',
    {
      customRules: [
        {
          id: 'r1',
          pattern: 'ROTEM',
          spoken: 'row-tem viscoelastic assay',
          matchCase: true,
          wholeWord: true,
        },
        {
          id: 'r2',
          pattern: 'MAC',
          spoken: 'minimum alveolar concentration',
          matchCase: true,
          wholeWord: true,
        },
      ],
    }
  );

  assert.match(spoken, /row-tem viscoelastic assay/);
  assert.match(spoken, /minimum alveolar concentration/);
  assert.match(spoken, /dexmedetomidine/);
  assert.match(spoken, /0\.7 micrograms per kilogram per hour/);
});

test('normalizeClinicalTextForSpeech masks cloze blanks prior to reveal without leaking answers', () => {
  const rawCloze = 'Dantrolene initial dose is {{c1::2.5 mg/kg IV::dose}} for MH.';
  const hidden = normalizeClinicalTextForSpeech(rawCloze, { maskCloze: true });
  const revealed = normalizeClinicalTextForSpeech(rawCloze, { maskCloze: false });

  assert.ok(!hidden.includes('2.5'));
  assert.match(hidden, /blank \(dose\)/i);
  assert.match(hidden, /malignant hyperthermia/i);
  assert.match(revealed, /2\.5 milligrams per kilogram intravenous/i);
});

test('buildPageSpeechChunks skips margin chrome and maps spoken audio progress back to page word indices', () => {
  const tokens = [
    { text: 'Chapter', isBodyContent: false },
    { text: '12', isBodyContent: false },
    { text: 'Give', isBodyContent: true },
    { text: '0.5–1.0', isBodyContent: true },
    { text: 'mcg/kg/min.', isBodyContent: true },
    { text: 'Monitor', isBodyContent: true },
    { text: 'EtCO2.', isBodyContent: true },
  ];

  const chunks = buildPageSpeechChunks(14, tokens);
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].startWordIndex, 2);
  assert.equal(chunks[0].endWordIndex, 4);
  assert.match(chunks[0].spokenText, /Give 0\.5 to 1\.0 micrograms per kilogram per minute\./);
  assert.equal(chunks[1].startWordIndex, 5);
  assert.match(chunks[1].spokenText, /Monitor end-tidal C O 2\./);

  // Midpoint of chunk 0 should stay anchored on weighted clinical words cleanly
  assert.equal(resolveChunkWordIndexAtProgress(chunks[0], 0.05), 2);
  assert.equal(resolveChunkWordIndexAtProgress(chunks[0], 0.85), 4);
});

test('buildPageSpeechChunks applies context-aware IV weights, charOffset mapping, and sliceSpeechChunkFromWord', () => {
  const tokens = [
    { text: 'Stage', isBodyContent: true },
    { text: 'IV', isBodyContent: true },
    { text: 'ulcer', isBodyContent: true },
    { text: 'needs', isBodyContent: true },
    { text: 'IV', isBodyContent: true },
    { text: 'fluids.', isBodyContent: true },
  ];

  const chunks = buildPageSpeechChunks(3, tokens);
  assert.equal(chunks.length, 1);
  const chunk = chunks[0];
  assert.equal(chunk.wordTexts?.length, 6);

  // First "IV" ("Stage IV") -> "four" (charWeight 5), second "IV" -> "intravenous" (charWeight 12)
  assert.equal(chunk.wordWeights[1].charWeight, 5);
  assert.equal(chunk.wordWeights[4].charWeight, 12);

  // Char offsets map accurately to display word indices
  const totalChars = chunk.spokenText.length;
  assert.equal(resolveChunkWordIndexAtCharOffset(chunk, 0, totalChars), 0);
  const ivPos = chunk.spokenText.indexOf('intravenous');
  assert.equal(resolveChunkWordIndexAtCharOffset(chunk, ivPos + 2, totalChars), 4);

  // Slicing mid-sentence for live speed/resume preserves original word indices
  const sliced = sliceSpeechChunkFromWord(chunk, 3);
  assert.ok(sliced);
  assert.equal(sliced.startWordIndex, 3);
  assert.equal(sliced.endWordIndex, 5);
  assert.equal(sliced.displayText, 'needs IV fluids.');
  assert.match(sliced.spokenText, /^needs intravenous fluids\.$/);
  assert.deepEqual(
    sliced.wordWeights.map((w) => w.wordIndex),
    [3, 4, 5]
  );
});

test('normalizeClinicalTextForSpeech handles Unicode microgram/m² unit boundaries and Na+/K+ ratios cleanly', () => {
  const text = 'Give 50 μg/kg IV, adjust chemo for 1.8 m², and check Na+/K+ pump.';
  const spoken = normalizeClinicalTextForSpeech(text);

  assert.match(spoken, /50 micrograms per kilogram intravenous/i);
  assert.match(spoken, /1\.8 square meters/i);
  assert.match(spoken, /sodium\/potassium pump/i);

  const standaloneMu = normalizeClinicalTextForSpeech('Dosed in μg only.');
  assert.match(standaloneMu, /Dosed in micrograms only\./);
});

test('normalizeClinicalTextForSpeech prioritizes custom rules > per-book abbreviations > built-ins cleanly', () => {
  const bookAbbreviations = [
    {
      id: 'b1',
      abbr: 'PE',
      expansion: 'preeclampsia',
      matchCase: true,
      wholeWord: true,
      enabled: true,
      source: 'pdf_extracted' as const,
    },
    {
      id: 'b2',
      abbr: 'MAC',
      expansion: 'mid-arm circumference',
      matchCase: true,
      wholeWord: true,
      enabled: true,
      source: 'llm_import' as const,
    },
    {
      id: 'b3',
      abbr: 'OLD',
      expansion: 'should not trigger',
      matchCase: true,
      wholeWord: true,
      enabled: false,
      source: 'manual' as const,
    },
  ];

  const spoken = normalizeClinicalTextForSpeech(
    'Screen PE before MAC and ignore pe or OLD.',
    {
      bookAbbreviations,
      customRules: [
        {
          id: 'c1',
          pattern: 'MAC',
          spoken: 'minimum alveolar concentration',
          matchCase: true,
          wholeWord: true,
        },
      ],
    }
  );

  // Per-book PE beats built-in pulmonary embolism; lowercase "pe" is untouched
  assert.match(spoken, /Screen preeclampsia before minimum alveolar concentration and ignore pe or OLD\./);
});

test('normalizeClinicalTextForSpeech reads BP readings, exponents, symbols, Greek letters, and hyphenated units cleanly', () => {
  const text =
    'BP 120/80 mmHg, WBC 11.5 x 10^9/L, platelets 150 x 10⁹/L, give 500-mg dose for 24-h (±5%, ↓ risk, ↑ perfusion, 10%–20%, < 0.05, pH = 7.40, α-blocker, β-agonist, V/Q mismatch, CrCl < 30 mL/min/1.73 m²).';
  const spoken = normalizeClinicalTextForSpeech(text);

  assert.match(spoken, /blood pressure 120 over 80 millimeters of mercury/i);
  assert.match(spoken, /10 to the 9 per liter/i);
  assert.match(spoken, /150 times 10 to the 9 per liter/i);
  assert.match(spoken, /500 milligram dose for 24 hour/i);
  assert.match(spoken, /plus or minus 5 percent/);
  assert.match(spoken, /decreased risk/);
  assert.match(spoken, /increased perfusion/);
  assert.match(spoken, /10 percent to 20 percent/);
  assert.match(spoken, /less than 0\.05/);
  assert.match(spoken, /p H equals 7\.40/);
  assert.match(spoken, /alpha-blocker/);
  assert.match(spoken, /beta-agonist/);
  assert.match(spoken, /ventilation-perfusion mismatch/);
  assert.match(spoken, /milliliters per minute per 1\.73 square meters/);
});

test('buildPageSpeechChunks keeps dotted abbreviations like Fig. 3.2, e.g., b.i.d., and Dr. in the same sentence', () => {
  const tokens = [
    { text: 'See', isBodyContent: true },
    { text: 'Fig.', isBodyContent: true },
    { text: '3.2', isBodyContent: true },
    { text: 'for', isBodyContent: true },
    { text: 'drugs,', isBodyContent: true },
    { text: 'e.g.', isBodyContent: true },
    { text: 'aspirin', isBodyContent: true },
    { text: 'b.i.d.', isBodyContent: true },
    { text: 'per', isBodyContent: true },
    { text: 'Dr.', isBodyContent: true },
    { text: 'Smith.', isBodyContent: true },
    { text: 'Stop', isBodyContent: true },
    { text: 'now.', isBodyContent: true },
  ];

  const chunks = buildPageSpeechChunks(1, tokens);
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].startWordIndex, 0);
  assert.equal(chunks[0].endWordIndex, 10);
  assert.match(chunks[0].spokenText, /Figure 3\.2/);
  assert.match(chunks[0].spokenText, /for example aspirin twice daily/);
  assert.equal(chunks[1].startWordIndex, 11);
  assert.equal(chunks[1].endWordIndex, 12);
});

test('stripCitationClutterForSpeech skips numeric brackets, author-year cites, and figure/page refs while keeping clinical doses', () => {
  const raw =
    'Beta-blockers reduce mortality [14, 15] in stable heart failure (Smith et al., 2021) at target dose (25–50 mg/day) (see Fig. 6-2, pp. 120–124).';
  const cleaned = stripCitationClutterForSpeech(raw);
  assert.ok(!cleaned.includes('[14, 15]'));
  assert.ok(!cleaned.includes('Smith et al.'));
  assert.ok(!cleaned.includes('Fig. 6-2'));
  assert.ok(!cleaned.includes('pp. 120'));
  assert.match(cleaned, /\(25–50 mg\/day\)/);
});

test('buildPageSpeechChunks respects block boundaries, attaches pauseAfterMs/isHeading, and handles tableFigureMode', () => {
  const tokens = [
    { text: 'Airway', isBodyContent: true, blockId: 'b1', blockKind: 'heading' as const },
    { text: 'Management', isBodyContent: true, blockId: 'b1', blockKind: 'heading' as const },
    { text: 'Maintain', isBodyContent: true, blockId: 'b2', blockKind: 'paragraph' as const },
    { text: 'patent', isBodyContent: true, blockId: 'b2', blockKind: 'paragraph' as const },
    { text: 'airway.', isBodyContent: true, blockId: 'b2', blockKind: 'paragraph' as const },
    {
      text: 'Drug',
      isBodyContent: true,
      blockId: 't1',
      blockKind: 'table' as const,
      visualLabel: 'MAO-A vs. MAO-B',
    },
    {
      text: 'Dose',
      isBodyContent: true,
      blockId: 't1',
      blockKind: 'table' as const,
      visualLabel: 'MAO-A vs. MAO-B',
    },
    {
      text: 'Confirm',
      isBodyContent: true,
      blockId: 'c1',
      blockKind: 'callout' as const,
      calloutGroupId: 'cg1',
    },
    {
      text: 'EtCO2.',
      isBodyContent: true,
      blockId: 'c1',
      blockKind: 'callout' as const,
      calloutGroupId: 'cg1',
    },
  ];

  const summaryChunks = buildPageSpeechChunks(7, tokens, {
    naturalPauses: true,
    cleanNarration: true,
    tableFigureMode: 'summary',
  });
  assert.equal(summaryChunks.length, 4);
  assert.equal(summaryChunks[0].isHeading, true);
  assert.equal(summaryChunks[0].spokenText, 'Airway Management');
  assert.equal(summaryChunks[0].pauseAfterMs, 420);
  assert.equal(summaryChunks[1].blockKind, 'paragraph');
  assert.equal(summaryChunks[1].pauseAfterMs, 290);
  assert.equal(summaryChunks[2].blockKind, 'table');
  assert.match(summaryChunks[2].spokenText, /Table: MAO-A versus MAO-B/i);
  assert.equal(summaryChunks[2].pauseAfterMs, 360);
  assert.equal(summaryChunks[3].blockKind, 'callout');
  assert.equal(summaryChunks[3].pauseAfterMs, 320);

  const skipChunks = buildPageSpeechChunks(7, tokens, {
    naturalPauses: true,
    tableFigureMode: 'skip',
  });
  assert.equal(skipChunks.length, 3);
  assert.ok(!skipChunks.some((c) => c.blockId === 't1'));
});

test('buildPageSpeechChunks with cleanNarration downweights citations without breaking Word Glow word mapping', () => {
  const tokens = [
    { text: 'Check', isBodyContent: true },
    { text: 'potassium', isBodyContent: true },
    { text: '[14]', isBodyContent: true },
    { text: 'before', isBodyContent: true },
    { text: 'dosing.', isBodyContent: true },
  ];

  const chunks = buildPageSpeechChunks(2, tokens, { cleanNarration: true });
  assert.equal(chunks.length, 1);
  assert.ok(!chunks[0].spokenText.includes('14'));
  assert.equal(chunks[0].wordWeights[2].charWeight, 0.15);
  assert.ok((chunks[0].wordWeights[3].charWeight ?? 0) > 1);
});

test('repairLineBrokenHyphenationForSpeech and normalizeClinicalTextForSpeech rejoin wrapped words while preserving compounds', () => {
  const raw =
    'Give during adminis-\ntration, check hyper-\r\ntension, monitor elec\u00ADtrolytes, and continue beta-blocker or pH-dependent 5-HT infusion.';
  const repaired = repairLineBrokenHyphenationForSpeech(raw);
  assert.match(repaired, /\badministration\b/);
  assert.match(repaired, /\bhypertension\b/);
  assert.match(repaired, /\belectrolytes\b/);
  assert.match(repaired, /\bbeta-blocker\b/);
  assert.match(repaired, /\bpH-dependent\b/);
  assert.match(repaired, /\b5-HT\b/);

  const spoken = normalizeClinicalTextForSpeech(raw);
  assert.match(spoken, /\badministration\b/);
  assert.match(spoken, /\bhypertension\b/);
  assert.match(spoken, /\belectrolytes\b/);
  assert.match(spoken, /\bbeta-blocker\b/);
});

test('buildPageSpeechChunks rejoins PDF line-wrapped hyphenated tokens, preserves Word Glow mapping, and avoids mid-word splits', () => {
  const tokens = [
    { text: 'During', isBodyContent: true },
    { text: 'adminis-', isBodyContent: true },
    { text: 'tration', isBodyContent: true },
    { text: 'monitor.', isBodyContent: true },
  ];

  const chunks = buildPageSpeechChunks(5, tokens);
  assert.equal(chunks.length, 1);
  const chunk = chunks[0];
  assert.equal(chunk.displayText, 'During administration monitor.');
  assert.equal(chunk.spokenText, 'During administration monitor.');

  const totalChars = chunk.spokenText.length;
  const adminIdx = chunk.spokenText.indexOf('administration');
  assert.equal(resolveChunkWordIndexAtCharOffset(chunk, adminIdx + 1, totalChars), 1);
  assert.equal(resolveChunkWordIndexAtCharOffset(chunk, adminIdx + 9, totalChars), 2);

  const sliced = sliceSpeechChunkFromWord(chunk, 1);
  assert.ok(sliced);
  assert.equal(sliced.displayText, 'administration monitor.');
  assert.equal(sliced.spokenText, 'administration monitor.');

  // Ensure soft-max chunk cap does not split between "adminis-" (word 19) and "tration" (word 20)
  const paddedTokens = [
    ...Array.from({ length: 18 }, (_, i) => ({
      text: i === 0 ? 'Start' : `word${i},`,
      isBodyContent: true,
    })),
    { text: 're-', isBodyContent: true },
    { text: 'adminis-', isBodyContent: true },
    { text: 'tration', isBodyContent: true },
    { text: 'now.', isBodyContent: true },
  ];
  const paddedChunks = buildPageSpeechChunks(6, paddedTokens);
  assert.ok(paddedChunks.length >= 1);
  assert.ok(
    paddedChunks.some((c) => c.spokenText.includes('readministration')),
    `Expected chunk to keep wrapped word intact, got: ${paddedChunks.map((c) => c.spokenText).join(' | ')}`
  );
});

test('extractReflowPageWordTokens marks touching styled sub-word spans with joinedWithNext for seamless TTS', () => {
  const reflowTokens = extractReflowPageWordTokens([
    {
      id: 'b1',
      pageNumber: 1,
      kind: 'paragraph',
      yFraction: 0.1,
      text: 'adminis\u00ADtration',
      runs: [
        { text: 'Give ', bold: false },
        { text: 'adminis', bold: true },
        { text: 'tration', bold: false },
        { text: ' slowly.', bold: false },
      ],
    },
  ]);

  assert.equal(reflowTokens[1]?.text, 'adminis');
  assert.equal(reflowTokens[1]?.joinedWithNext, true);
  assert.equal(reflowTokens[2]?.text, 'tration');

  const chunks = buildPageSpeechChunks(1, reflowTokens);
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].displayText, 'Give administration slowly.');
  assert.equal(chunks[0].spokenText, 'Give administration slowly.');
});

test('extractReflowPageWordTokens keeps visual-only tables and captioned figures and handles read/summary/skip modes', () => {
  const tokens = extractReflowPageWordTokens([
    {
      id: 'tbl-visual',
      pageNumber: 3,
      kind: 'table',
      yFraction: 0.2,
      text: 'Table 2. Vasopressor dosing summary',
      figure: {
        id: 'fig-t2',
        pageNumber: 3,
        kind: 'table',
        yFraction: 0.2,
        width: 400,
        height: 200,
        dataUrl: '',
        caption: 'Table 2. Vasopressor dosing summary',
      },
    },
    {
      id: 'fig-1',
      pageNumber: 3,
      kind: 'figure',
      yFraction: 0.6,
      text: 'Figure 1. Frank-Starling curve',
      figure: {
        id: 'fig-f1',
        pageNumber: 3,
        kind: 'figure',
        yFraction: 0.6,
        width: 300,
        height: 200,
        dataUrl: '',
        caption: 'Frank-Starling curve',
      },
    },
    {
      id: 'p-after',
      pageNumber: 3,
      kind: 'paragraph',
      yFraction: 0.85,
      text: 'Continue hemodynamic monitoring.',
    },
  ]);

  assert.ok(tokens.some((t) => t.blockKind === 'table' && t.text === 'Vasopressor'));
  assert.ok(tokens.some((t) => t.blockKind === 'figure' && t.text === 'Frank-Starling'));

  const readChunks = buildPageSpeechChunks(3, tokens, { tableFigureMode: 'read' });
  assert.ok(readChunks.some((c) => c.blockKind === 'table' && /Vasopressor dosing summary/i.test(c.spokenText)));
  assert.ok(readChunks.some((c) => c.blockKind === 'figure' && /Frank-Starling curve/i.test(c.spokenText)));

  const summaryChunks = buildPageSpeechChunks(3, tokens, { tableFigureMode: 'summary' });
  const tblSummary = summaryChunks.find((c) => c.blockKind === 'table');
  const figSummary = summaryChunks.find((c) => c.blockKind === 'figure');
  assert.ok(tblSummary && /^Table 2\b/i.test(tblSummary.spokenText));
  assert.ok(figSummary && /^Figure: Frank-Starling curve/i.test(figSummary.spokenText));

  const skipChunks = buildPageSpeechChunks(3, tokens, { tableFigureMode: 'skip' });
  assert.equal(skipChunks.length, 1);
  assert.equal(skipChunks[0].spokenText, 'Continue hemodynamic monitoring.');
});

test('table mode keeps surrounding prose, isolates cells and preserves the summary when seeking',()=>{
  const tokens=[{text:'Before'},...['Drug','Dose','Propofol','5','mg'].map(text=>({
    text,blockKind:'table' as const,blockId:'table1',visualLabel:'Drug, Dose',
  })),{text:'After'}];
  const chunks=(tableFigureMode:'read'|'skip'|'summary')=>buildPageSpeechChunks(1,tokens,{tableFigureMode});
  assert.deepEqual(chunks('skip').map(c=>c.displayText),['Before','After']);
  assert.deepEqual(chunks('read').map(c=>c.displayText),['Before','Drug Dose Propofol 5 mg','After']);
  const summary=chunks('summary');
  assert.equal(summary.length,3);
  assert.match(summary[1].spokenText,/Drug, Dose/i);
  assert.match(summary[1].spokenText,/\. Continuing below\./);
  assert.doesNotMatch(summary[1].spokenText,/tap to inspect/i);
  assert.doesNotMatch(summary[1].spokenText,/Propofol/i);
  assert.equal(sliceSpeechChunkFromWord(summary[1],3)?.spokenText,summary[1].spokenText);
});

test('annotatePdfWordsWithTableRegions tags borderless PDF table rows for Original View TTS', () => {
  const mkRow = (y: number, cols: string[]) =>
    cols.map((text, idx) => ({
      text,
      x1: 60 + idx * 160,
      y1: y,
      x2: 140 + idx * 160,
      y2: y + 11,
    }));
  const words: Array<{
    text: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    blockId?: string;
    blockKind?: 'table' | 'figure';
    visualLabel?: string;
  }> = [
    ...mkRow(700, ['Drug', 'Dose', 'Route']),
    ...mkRow(680, ['Aspirin', '325mg', 'PO']),
    ...mkRow(660, ['Heparin', '5000U', 'IV']),
    ...mkRow(640, ['Insulin', '10U', 'SC']),
    { text: 'Monitor', x1: 60, y1: 500, x2: 110, y2: 511 },
    { text: 'glucose.', x1: 116, y1: 500, x2: 165, y2: 511 },
  ];
  const tagged = annotatePdfWordsWithTableRegions(words, 1, 612, 792);
  const aspirin = tagged.find((w) => w.text === 'Aspirin');
  const monitor = tagged.find((w) => w.text === 'Monitor');
  assert.equal(aspirin?.blockKind, 'table');
  assert.equal(monitor?.blockKind, undefined);
});

test('formatSpokenTextForOfflineLecturer adds heading cadence, softens dashes/parentheses, and preserves clinical ratios', () => {
  assert.equal(
    formatSpokenTextForOfflineLecturer('Shock Management', {
      isHeading: true,
      naturalPauses: true,
    }),
    'Shock Management.'
  );
  assert.equal(
    formatSpokenTextForOfflineLecturer('Shock Management?', {
      isHeading: true,
      naturalPauses: true,
    }),
    'Shock Management?'
  );
  assert.equal(
    formatSpokenTextForOfflineLecturer('Give epinephrine 1:10,000 — titrate (slowly) -- monitor BP;recheck SpO2.', {
      naturalPauses: true,
    }),
    'Give epinephrine 1:10,000, titrate, slowly, monitor BP; recheck SpO2.'
  );
  assert.equal(
    formatSpokenTextForOfflineLecturer('Shock Management — Overview', {
      isHeading: true,
      naturalPauses: false,
    }),
    'Shock Management — Overview'
  );
});

test('splitUtteranceAtNaturalBoundaries prefers sentence and clause boundaries with exact offsets', () => {
  const text =
    'Administer crystalloids early and reassess perfusion. Monitor lactate closely, repeat blood gas at thirty minutes; escalate vasopressor support if hypotension persists despite adequate volume resuscitation.';
  const segments = splitUtteranceAtNaturalBoundaries(text, 95);
  assert.ok(segments.length >= 2);
  assert.equal(segments[0].text, 'Administer crystalloids early and reassess perfusion.');
  for (const seg of segments) {
    assert.equal(text.slice(seg.start, seg.end), seg.text);
    assert.ok(seg.text.length <= 95);
  }
  assert.equal(splitUtteranceAtNaturalBoundaries('Short sentence.', 480).length, 1);
  assert.equal(splitUtteranceAtNaturalBoundaries('   ', 480).length, 0);
});

test('groupAdjacentSpeechChunks merges short same-paragraph body sentences without crossing headings or tables', () => {
  const tokens = [
    { text: 'Induction', isBodyContent: true, blockId: 'h1', blockKind: 'heading' as const },
    { text: 'Give', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
    { text: 'propofol.', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
    { text: 'Monitor', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
    { text: 'airway.', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
    { text: 'Next', isBodyContent: true, blockId: 'p2', blockKind: 'paragraph' as const },
    { text: 'paragraph.', isBodyContent: true, blockId: 'p2', blockKind: 'paragraph' as const },
  ];
  const base = buildPageSpeechChunks(1, tokens, { naturalPauses: true });
  const grouped = groupAdjacentSpeechChunks(base, 560);
  assert.equal(grouped[0].isHeading, true);
  assert.match(grouped[1].spokenText, /Give propofol\. Monitor airway\./);
  assert.equal(grouped[1].wordTexts?.length, grouped[1].wordWeights.length);
  assert.equal(grouped[2].spokenText, 'Next paragraph.');
});

test('estimateContextPacingMultiplier slows dense dosing sentences and callouts gently', () => {
  assert.equal(
    estimateContextPacingMultiplier({ spokenText: 'The patient arrived comfortably.', blockKind: 'paragraph' }),
    1.0
  );
  assert.ok(
    estimateContextPacingMultiplier({
      spokenText: 'Give 1.5 to 2.5 milligrams per kilogram intravenous over 30 seconds.',
      blockKind: 'paragraph',
    }) < 0.95
  );
  assert.ok(
    estimateContextPacingMultiplier({ spokenText: 'Warning text.', blockKind: 'callout' }) < 0.95
  );
  assert.equal(
    estimateContextPacingMultiplier({ spokenText: 'Warning text.', blockKind: 'callout' }, false),
    1.0
  );
});

test('formatTableRowsForSpeech narrates rows as Column: value pairs', () => {
  const spoken = formatTableRowsForSpeech(
    ['Drug', 'Dose', 'Route'],
    [
      ['Propofol', '1.5–2.5 mg/kg', 'IV'],
      ['Ketamine', '1–2 mg/kg', 'IV'],
    ]
  );
  assert.equal(
    spoken,
    'Propofol, Dose: 1.5–2.5 mg/kg, Route: IV. Ketamine, Dose: 1–2 mg/kg, Route: IV.'
  );
});

