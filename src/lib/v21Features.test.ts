import test from 'node:test';
import assert from 'node:assert/strict';
import {
  matchMissingBooksToDiscoveredPdfs,
  normalizePdfFileName,
  type RelinkCandidateFile,
} from './batchRelink';
import {
  buildIndexingJobAlert,
  JobTimeoutError,
  withTimeout,
} from './jobResilience';
import {
  EMPTY_ANNOTATION_HISTORY,
  describeAnnotationHistoryStep,
  popRedoAnnotationAction,
  popUndoAnnotationAction,
  pushAnnotationAction,
} from './annotationHistory';
import {
  updateNthMarkdownTableSizing,
} from './markdownTableBuilder';
import {
  buildReflowBlocksFromPositionedPage,
  canStitchCrossPageParagraphs,
  classifyAndMergeVisualRegions,
  detectEquationRegionsFromSpans,
  detectTabularRegionsFromSpans,
  extractReflowPageWordTokens,
  extractShadedBoxesFromVectors,
  extractStructuredTableDataFromSpans,
  extractTextForPositionedRects,
  joinCrossPageParagraphText,
  joinReflowLines,
  matchSelectedTextToPdfRects,
  normalizePdfTextLigatures,
  segmentRunsWithAnnotations,
  type ReflowFigureInput,
} from './pdfReflowEngine';

test('normalizePdfFileName strips extensions, duplicate suffixes, and punctuation', () => {
  assert.equal(
    normalizePdfFileName("Miller's_Anesthesia_10th_Ed (1).PDF"),
    "miller's anesthesia 10th ed"
  );
  assert.equal(normalizePdfFileName('  Marino-ICU-Book.pdf '), 'marino icu book');
});

test('matchMissingBooksToDiscoveredPdfs matches by name+size, normalized name, unique size, and title similarity', () => {
  const missingBooks = [
    {
      id: 'b1',
      title: "Miller's Anesthesia",
      fileName: 'Millers_Anesthesia_9th.pdf',
      fileSizeBytes: 85_000_000,
    },
    {
      id: 'b2',
      title: "Marino's The ICU Book",
      fileName: 'Marino_ICU_Book_4e.pdf',
      fileSizeBytes: 42_123_456,
    },
    {
      id: 'b3',
      title: 'Stoelting Pharmacology and Physiology',
      fileName: 'Stoelting_Pharm_Phys.pdf',
      fileSizeBytes: 31_500_111,
    },
    {
      id: 'b4',
      title: 'Barash Clinical Anesthesia Fundamentals',
      fileName: 'Barash_Clinical_Anesthesia.pdf',
      fileSizeBytes: 55_000_000,
    },
    {
      id: 'b5',
      title: 'Unmatched Unrelated Volume',
      fileName: 'Missing_Book_XYZ.pdf',
      fileSizeBytes: 99_999_999,
    },
  ];

  const candidates: RelinkCandidateFile[] = [
    // Exact name + exact size for b1
    {
      id: 'c1',
      fileName: 'Millers_Anesthesia_9th.pdf',
      fileSizeBytes: 85_000_000,
      uri: 'content://tree/b1',
    },
    // Normalized name match with duplicate suffix & slightly changed size (annotated copy) for b2
    {
      id: 'c2',
      fileName: 'marino-icu-book-4e (1).pdf',
      fileSizeBytes: 42_128_900,
      uri: 'content://tree/b2',
    },
    // Renamed file on disk, matched via unique exact byte size for b3
    {
      id: 'c3',
      fileName: 'Renamed_Textbook_Copy.pdf',
      fileSizeBytes: 31_500_111,
      uri: 'content://tree/b3',
    },
    // Title/filename token overlap for b4
    {
      id: 'c4',
      fileName: 'Barash_Anesthesia_Fundamentals_9th_Edition.pdf',
      fileSizeBytes: 58_100_000,
      uri: 'content://tree/b4',
    },
  ];

  const plan = matchMissingBooksToDiscoveredPdfs(missingBooks, candidates);
  assert.equal(plan.matches.length, 4);
  assert.equal(plan.unmatchedBooks.length, 1);
  assert.equal(plan.unmatchedBooks[0].id, 'b5');

  const byBook = new Map(plan.matches.map((m) => [m.bookId, m]));
  assert.equal(byBook.get('b1')?.strategy, 'exact_name_and_size');
  assert.equal(byBook.get('b2')?.strategy, 'normalized_name');
  assert.equal(byBook.get('b3')?.strategy, 'exact_size_unique');
  assert.equal(byBook.get('b4')?.strategy, 'title_similarity');
});

test('withTimeout resolves fast promises and rejects stalled operations without unhandled late rejections', async () => {
  const ok = await withTimeout(Promise.resolve('done'), 200, 'should not timeout');
  assert.equal(ok, 'done');

  let unhandledCount = 0;
  const onUnhandled = () => {
    unhandledCount++;
  };
  process.on('unhandledRejection', onUnhandled);
  try {
    let rejectLate!: (err: Error) => void;
    const lateFailPromise = new Promise<string>((_, reject) => {
      rejectLate = reject;
    });

    await assert.rejects(
      () => withTimeout(lateFailPromise, 100, 'Page timed out'),
      (err: unknown) => err instanceof JobTimeoutError && err.message === 'Page timed out'
    );

    // Reject the losing promise AFTER timeout already fired
    rejectLate(new Error('Cancelled worker task'));
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(unhandledCount, 0);
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

test('buildIndexingJobAlert returns null on clean runs and structured error/warning alerts on failures', () => {
  const clean = buildIndexingJobAlert({
    totalBooksAttempted: 2,
    totalPagesIndexed: 500,
    failures: [],
  });
  assert.equal(clean, null);

  const partial = buildIndexingJobAlert({
    totalBooksAttempted: 2,
    totalPagesIndexed: 420,
    failures: [
      {
        bookId: 'b1',
        bookTitle: 'Morgan & Mikhail',
        reason: '2 pages timed out',
        skippedPages: [14, 15],
      },
    ],
  });
  assert.ok(partial);
  assert.equal(partial.severity, 'warning');
  assert.match(partial.details[0], /skipped p\. 14, 15/);

  const totalFail = buildIndexingJobAlert({
    totalBooksAttempted: 1,
    totalPagesIndexed: 0,
    failures: [
      {
        bookId: 'b2',
        bookTitle: "Miller's Anesthesia",
        reason: 'PDF document timed out while opening',
        skippedPages: [],
      },
    ],
  });
  assert.ok(totalFail);
  assert.equal(totalFail.severity, 'error');
});

test('joinReflowLines de-hyphenates wrapped clinical words while preserving normal spacing', () => {
  assert.equal(
    joinReflowLines(['Malignant hyper-', 'thermia requires rapid dantrolene', 'administration.']),
    'Malignant hyperthermia requires rapid dantrolene administration.'
  );
});

test('buildReflowBlocksFromPositionedPage reconstructs headings, paragraphs, bullets, and inline figures', () => {
  const page = {
    pageNumber: 12,
    pageWidth: 612,
    pageHeight: 792,
    spans: [
      // Running page number near top edge (should be stripped)
      { str: '12', x: 560, y: 775, width: 12, height: 9, fontSize: 9, fontName: 'Regular' },
      // Section heading
      { str: 'Airway Management Crisis', x: 50, y: 700, width: 220, height: 16, fontSize: 16, fontName: 'Helvetica-Bold' },
      // Body paragraph (2 wrapped lines with hyphenation)
      { str: 'Rapid sequence induc-', x: 50, y: 660, width: 150, height: 11, fontSize: 11, fontName: 'Times-Roman' },
      { str: 'tion minimizes aspiration risk during emergency intubation.', x: 50, y: 645, width: 320, height: 11, fontSize: 11, fontName: 'Times-Roman' },
      // Bullet list item
      { str: '• Preoxygenate with 100% FiO2 for 3 minutes.', x: 58, y: 610, width: 260, height: 11, fontSize: 11, fontName: 'Times-Roman' },
    ],
  };

  const figure: ReflowFigureInput = {
    id: 'fig-1',
    pageNumber: 12,
    yFraction: 0.28,
    width: 300,
    height: 180,
    dataUrl: 'data:image/jpeg;base64,AA==',
    caption: 'Figure 12.1 Difficult Airway Algorithm',
  };

  const blocks = buildReflowBlocksFromPositionedPage(page, [figure]);
  assert.equal(blocks.some((b) => b.kind === 'heading' && b.text.includes('Airway Management Crisis')), true);
  assert.equal(
    blocks.some(
      (b) =>
        b.kind === 'paragraph' &&
        b.text.includes('Rapid sequence induction minimizes aspiration risk')
    ),
    true
  );
  assert.equal(blocks.some((b) => b.kind === 'list-item' && b.text.includes('Preoxygenate')), true);
  assert.equal(blocks.some((b) => b.kind === 'figure' && b.figure?.id === 'fig-1'), true);
});

test('detectTabularRegionsFromSpans detects borderless clinical dosing tables without flagging 2-column prose', () => {
  const tablePage = {
    pageNumber: 4,
    pageWidth: 595,
    pageHeight: 842,
    spans: [
      { str: 'Table 1-1. Sugammadex Dosing by Depth of Block', x: 68, y: 520, width: 260, height: 10, fontSize: 10, fontName: 'Helvetica-Bold' },
      { str: 'Moderate Block (TOF >= 2)', x: 68, y: 496, width: 150, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold' },
      { str: '2 mg/kg IV', x: 310, y: 496, width: 70, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'Deep Block (PTC >= 1)', x: 68, y: 476, width: 140, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold' },
      { str: '4 mg/kg IV', x: 310, y: 476, width: 70, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'Immediate Rescue', x: 68, y: 456, width: 110, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold' },
      { str: '16 mg/kg IV', x: 310, y: 456, width: 75, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    ],
  };
  const tables = detectTabularRegionsFromSpans(tablePage);
  assert.equal(tables.length, 1);
  assert.match(tables[0].caption || '', /Table 1-1/);
  assert.ok(tables[0].rect.x1 <= 68 && tables[0].rect.x2 >= 380);

  // Two-column running prose should NOT be misclassified as a table
  const twoColProse = {
    pageNumber: 9,
    pageWidth: 600,
    pageHeight: 800,
    spans: [
      { str: 'During lateral decubitus one-lung ventilation blood flow', x: 40, y: 650, width: 230, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      { str: 'volatile anesthetics blunt hypoxic pulmonary response in', x: 315, y: 650, width: 230, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      { str: 'shifts toward the dependent lung because gravity lowers', x: 40, y: 634, width: 230, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      { str: 'a dose-dependent manner whereas propofol preserves the', x: 315, y: 634, width: 230, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      { str: 'vascular resistance while hypoxic vasoconstriction limits', x: 40, y: 618, width: 230, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      { str: 'reflex across clinical concentrations during thoracic cases', x: 315, y: 618, width: 230, height: 10, fontSize: 10, fontName: 'Times-Roman' },
    ],
  };
  assert.equal(detectTabularRegionsFromSpans(twoColProse).length, 0);
});

test('classifyAndMergeVisualRegions classifies vector tables and vector flowcharts while preserving plain text boxes', () => {
  const page = {
    pageNumber: 6,
    pageWidth: 595,
    pageHeight: 842,
    spans: [
      { str: 'Figure 2-1. Stepwise Algorithm for Hypoxemia', x: 68, y: 540, width: 240, height: 10, fontSize: 10, fontName: 'Helvetica-Bold' },
      { str: '1. FiO2 -> 1.0 & Confirm DLT Position', x: 94, y: 500, width: 200, height: 9.2, fontSize: 9.2, fontName: 'Helvetica-Bold' },
      { str: '2. Recruit Dependent Lung & Titrate PEEP', x: 94, y: 454, width: 210, height: 9.2, fontSize: 9.2, fontName: 'Helvetica-Bold' },
      // Plain cross-reference callout lower on page (should stay reflow prose)
      { str: 'Cross-reference: See Chapter 5 on p. 12', x: 68, y: 200, width: 220, height: 10, fontSize: 10, fontName: 'Helvetica' },
    ],
  };

  const regions = classifyAndMergeVisualRegions({
    page,
    rasterRects: [],
    vectorPrimitives: [
      // Running header hairline (should be ignored)
      { x1: 54, y1: 794, x2: 541, y2: 794, isRule: true },
      // Vector flowchart outer container + inner boxes + connector line
      { x1: 54, y1: 350, x2: 541, y2: 565 },
      { x1: 82, y1: 490, x2: 513, y2: 518 },
      { x1: 82, y1: 444, x2: 513, y2: 472 },
      { x1: 297, y1: 472, x2: 298, y2: 490, isRule: true },
      // Single plain text callout box (only 1 shape, no Table/Figure caption, no multi-column rows)
      { x1: 54, y1: 180, x2: 541, y2: 225 },
    ],
  });

  assert.equal(regions.length, 1);
  assert.equal(regions[0].kind, 'figure');
  assert.equal(regions[0].suppressText, true);
  assert.match(regions[0].caption || '', /Figure 2-1/);
});

test('buildReflowBlocksFromPositionedPage suppresses duplicated table text inside cropped table snapshots', () => {
  const page = {
    pageNumber: 4,
    pageWidth: 595,
    pageHeight: 842,
    spans: [
      { str: 'Sugammadex encapsulates rocuronium in plasma.', x: 54, y: 650, width: 320, height: 11, fontSize: 11, fontName: 'Times-Roman' },
      { str: 'Table 1-1. Sugammadex Dosing by Depth of Block', x: 68, y: 520, width: 260, height: 10, fontSize: 10, fontName: 'Helvetica-Bold' },
      { str: 'Moderate Block', x: 68, y: 496, width: 100, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold' },
      { str: '2 mg/kg IV', x: 310, y: 496, width: 70, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    ],
  };

  const tableCrop: ReflowFigureInput = {
    id: 'p4-table-0',
    pageNumber: 4,
    kind: 'table',
    yFraction: 0.36,
    width: 487,
    height: 122,
    dataUrl: 'data:image/jpeg;base64,AA==',
    caption: 'Table 1-1. Sugammadex Dosing by Depth of Block',
    pdfRect: { x1: 50, y1: 440, x2: 545, y2: 536 },
    suppressText: true,
  };

  const blocks = buildReflowBlocksFromPositionedPage(page, [tableCrop]);
  assert.equal(blocks.some((b) => b.kind === 'paragraph' && b.text.includes('Sugammadex encapsulates')), true);
  assert.equal(blocks.some((b) => b.kind === 'table' && b.figure?.id === 'p4-table-0'), true);
  // Flattened table cell text inside pdfRect must NOT duplicate as prose
  assert.equal(
    blocks.some((b) => b.kind !== 'table' && b.text.includes('Moderate Block')),
    false
  );
});

test('buildReflowBlocksFromPositionedPage preserves single-column prose fragmented by ligatures, italics, superscripts, and obfuscated subheadings (Peck & Hill p. 60 regression)', () => {
  const spans = [
    // Running header near top (should be stripped)
    { str: '40   Basic Principles', x: 52, y: 765, width: 120, height: 8.5, fontSize: 8.5, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    // Heading: Summation
    { str: 'Summation', x: 52, y: 660, width: 72, height: 12.5, fontSize: 12.5, fontName: 'g_d0_f2 serif', fontKey: 'g_d0_f2' },
    // Line split into narrow spans across center (simulating Cambridge PDF ligature/kerning splits)
    { str: 'Summation refers to the action of the two drugs', x: 52, y: 642, width: 210, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'being additive, with each drug having an', x: 266, y: 642, width: 195, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1', spaceBefore: true },
    { str: 'independent action in the absence of the other.', x: 52, y: 629, width: 205, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'Therefore, the co-administration of mid-', x: 261, y: 629, width: 200, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1', spaceBefore: true },
    { str: 'azolam and propofol reduces the amount of propofol', x: 52, y: 616, width: 230, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'necessary for the same anaesthetic e\uFB00', x: 286, y: 616, width: 145, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1', spaceBefore: true },
    { str: 'ect.', x: 431, y: 616, width: 16, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },

    // Heading: Potentiation
    { str: 'Potentiation', x: 52, y: 584, width: 76, height: 12.5, fontSize: 12.5, fontName: 'g_d0_f2 serif', fontKey: 'g_d0_f2' },
    { str: 'such that the e\uFB00', x: 52, y: 566, width: 68, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'ect of a dose of penicillin is enhanced', x: 120, y: 566, width: 165, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'without itself having antibiotic activity.', x: 289, y: 566, width: 172, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1', spaceBefore: true },

    // Heading: Synergism
    { str: 'Synergism', x: 52, y: 534, width: 66, height: 12.5, fontSize: 12.5, fontName: 'g_d0_f2 serif', fontKey: 'g_d0_f2' },
    { str: 'from purely an additive e\uFB00', x: 52, y: 516, width: 112, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'ect. Often this is because drugs act', x: 164, y: 516, width: 155, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'through di\uFB00', x: 323, y: 516, width: 48, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1', spaceBefore: true },
    { str: 'erent mechanisms.', x: 371, y: 516, width: 82, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'Propofol and remifentanil act synergistically to', x: 52, y: 503, width: 215, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'maintain anaesthesia.', x: 271, y: 503, width: 95, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1', spaceBefore: true },

    // Obfuscated-font same-size bold subheading: Isobologram (no "Bold" in fontName!)
    { str: 'Isobologram', x: 52, y: 472, width: 58, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f4 serif', fontKey: 'g_d0_f4' },
    // Body lines with italic transitions, tight semicolon spacing, and superscript mmol.L^-1
    { str: 'The nature of interactions between di\uFB00', x: 52, y: 458, width: 165, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'erent agents may be studied by use of an isobologram', x: 217, y: 458, width: 245, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: '(Greek ', x: 52, y: 445, width: 32, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'isos', x: 84, y: 445, width: 16, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f3 italic', fontKey: 'g_d0_f3' },
    { str: ', equal;', x: 100, y: 445, width: 30, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    // Intentionally tight x right after semicolon to verify punctuation-to-italic spacing
    { str: 'bolus', x: 130.2, y: 445, width: 22, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f3 italic', fontKey: 'g_d0_f3' },
    { str: ', e\uFB00', x: 152.2, y: 445, width: 14, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'ect). An isobologram describes the combined e\uFB00', x: 166.2, y: 445, width: 215, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'ect of two drugs.', x: 381.2, y: 445, width: 78, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'required e\uFB00', x: 52, y: 432, width: 48, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: 'ect at concentrations a and b mmol.L', x: 100, y: 432, width: 165, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    // Superscript "-1" shifted 3.8pt up with smaller font size
    { str: '−1', x: 265.2, y: 435.8, width: 9, height: 6.5, fontSize: 6.5, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    { str: ', respectively. A curve may be constructed.', x: 274.5, y: 432, width: 185, height: 9.8, fontSize: 9.8, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
    // Footer decorative dotted rule artifact (should be filtered out)
    { str: '.................................', x: 80, y: 120, width: 200, height: 9, fontSize: 9, fontName: 'g_d0_f1 serif', fontKey: 'g_d0_f1' },
  ];

  const blocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 60,
    pageWidth: 520,
    pageHeight: 792,
    spans,
  });

  // Verify headings are cleanly separated and ordered (including obfuscated-font "Isobologram")
  const headings = blocks.filter((b) => b.kind === 'heading').map((b) => b.text);
  assert.deepEqual(headings, ['Summation', 'Potentiation', 'Synergism', 'Isobologram']);

  const allText = blocks.map((b) => b.text).join('\n');
  // Ligatures expanded & hyphenation joined without dropping words
  assert.match(allText, /co-administration of midazolam and propofol/);
  assert.match(allText, /same anaesthetic effect\./);
  assert.match(allText, /such that the effect of a dose of penicillin is enhanced without itself having antibiotic activity\./);
  assert.match(allText, /from purely an additive effect\. Often this is because drugs act through different mechanisms\./);
  // Italic spacing repaired
  assert.match(allText, /\(Greek isos, equal; bolus, effect\)/);
  // Superscript stayed inline instead of splitting paragraph
  assert.match(allText, /concentrations a and b mmol\.L−1, respectively\./);
  // Dotted leader rule stripped
  assert.equal(allText.includes('..........'), false);
  // Summation paragraph appears BEFORE Isobologram (no column-scrambling inversion)
  assert.ok(allText.indexOf('Summation refers') < allText.indexOf('Isobologram'));
});

test('buildReflowBlocksFromPositionedPage detects true 2-column layouts via vertical gutter and reads left column then right column', () => {
  const spans = [
    // Full-width top chapter title
    { str: 'Chapter 14. Neuromuscular Blocking Agents', x: 50, y: 720, width: 420, height: 15, fontSize: 15, fontName: 'Helvetica-Bold', fontKey: 'f-bold' },
  ];
  const leftLines = [
    'Left line one introduces succinylcholine onset.',
    'Left line two covers phase one depolarization block.',
    'Left line three notes fasciculations and potassium rise.',
    'Left line four explains pseudocholinesterase hydrolysis.',
    'Left line five summarizes rapid sequence indications.',
    'Left line six warns about hyperkalemia after burns.',
    'Left line seven reviews malignant hyperthermia risk.',
  ];
  const rightLines = [
    'Right line one discusses rocuronium steroidal action.',
    'Right line two details competitive nicotinic blockade.',
    'Right line three describes sugammadex encapsulation.',
    'Right line four covers train of four monitoring goals.',
    'Right line five notes hepatic biliary elimination route.',
    'Right line six compares vecuronium and cisatracurium.',
    'Right line seven concludes residual blockade prevention.',
  ];

  for (let i = 0; i < leftLines.length; i++) {
    const y = 680 - i * 16;
    spans.push({
      str: leftLines[i],
      x: 45,
      y,
      width: 225,
      height: 10,
      fontSize: 10,
      fontName: 'Times-Roman',
      fontKey: 'f-body',
    });
    spans.push({
      str: rightLines[i],
      x: 318,
      y,
      width: 230,
      height: 10,
      fontSize: 10,
      fontName: 'Times-Roman',
      fontKey: 'f-body',
    });
  }

  const blocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 14,
    pageWidth: 600,
    pageHeight: 792,
    spans,
  });

  const combined = blocks.map((b) => b.text).join('\n');
  assert.ok(combined.indexOf('Chapter 14.') < combined.indexOf('Left line one'));
  assert.ok(combined.indexOf('Left line seven') < combined.indexOf('Right line one'));
  assert.ok(combined.indexOf('Right line one') < combined.indexOf('Right line seven'));
});

test('matchSelectedTextToPdfRects recovers accurate per-line PDF rects and disambiguates repeated terms via context', () => {
  const page = {
    pageNumber: 7,
    pageWidth: 600,
    pageHeight: 800,
    spans: [
      { str: 'Propofol lowers systemic vascular resistance rapidly.', x: 50, y: 680, width: 280, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      { str: 'Induction with mid-', x: 50, y: 660, width: 110, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      { str: 'azolam and Propofol reduces total hypnotic requirement.', x: 50, y: 645, width: 290, height: 10, fontSize: 10, fontName: 'Times-Roman' },
    ],
  };

  // Multi-line selection spanning hyphenated "mid-azolam"
  const multiRects = matchSelectedTextToPdfRects(page, 'with midazolam and Propofol');
  assert.equal(multiRects.length, 2);
  assert.ok(multiRects[0].y2 > multiRects[1].y2);
  assert.ok(multiRects[0].x1 > 50, 'should proportionally slice start of "with mid-" inside span');

  // Disambiguate second occurrence of "Propofol" using surrounding contextText
  const secondPropofol = matchSelectedTextToPdfRects(
    page,
    'Propofol',
    'Induction with midazolam and Propofol reduces total hypnotic requirement.'
  );
  assert.equal(secondPropofol.length, 1);
  assert.ok(Math.abs(secondPropofol[0].y1 - (645 - 2.2)) < 1.5);

  // Reverse lookup: extractTextForPositionedRects recovers text from rect-only highlights
  const hydrated = extractTextForPositionedRects(page, multiRects);
  assert.match(hydrated.toLowerCase(), /propofol/);
});

test('segmentRunsWithAnnotations preserves bold/italic runs, attaches note icons once, and normalizes ligatures', () => {
  assert.equal(normalizePdfTextLigatures('e\uFB00ect and di\uFB00erent \uFB01ndings'), 'effect and different findings');

  const runs = [
    { text: 'The Greek ' },
    { text: 'isos', italic: true },
    { text: ', equal; ' },
    { text: 'bolus', italic: true },
    { text: ', effect describes combined action.' },
  ];

  const segments = segmentRunsWithAnnotations(runs, [
    {
      id: 'ann-1',
      kind: 'highlight',
      color: 'amber',
      selectedText: 'isos, equal; bolus',
      noteText: 'High-yield exam definition',
    },
    {
      id: 'ann-2',
      kind: 'underline',
      color: 'sage',
      selectedText: 'combined action',
    },
  ]);

  // Italic runs inside the highlight remain italic
  const highlightedItalic = segments.filter((s) => s.annotation?.id === 'ann-1' && s.italic);
  assert.equal(highlightedItalic.length, 2);
  assert.equal(highlightedItalic[0].text, 'isos');
  assert.equal(highlightedItalic[1].text, 'bolus');

  // Note icon appears exactly once at the end of ann-1
  const noteIcons = segments.filter((s) => s.showNoteIcon);
  assert.equal(noteIcons.length, 1);
  assert.equal(noteIcons[0].annotation?.id, 'ann-1');

  // Second annotation (underline) also matches cleanly
  const underlined = segments.filter((s) => s.annotation?.id === 'ann-2');
  assert.equal(underlined.map((s) => s.text).join(''), 'combined action');
});

test('buildReflowBlocksFromPositionedPage handles 3-column textbooks with full-width dividers, orange banners, and zero false tables', () => {
  // Simulates a 3-column reference page like "Essence of Anesthesia Practice" (p. 42)
  const pageWidth = 612;
  const pageHeight = 792;
  const spans = [
    // Right-edge rotated thumb tab ("DISEASES" + "5") — must be filtered out
    { str: 'DISEASES', x: 594, y: 500, width: 10, height: 60, fontSize: 10, fontName: 'Helvetica-Bold', isSans: true, isVerticalMargin: true },
    { str: '5', x: 594, y: 80, width: 6, height: 10, fontSize: 9, fontName: 'Helvetica-Bold', isSans: true },

    // Top 3-column band
    { str: 'Perioperative Implications', x: 36, y: 740, width: 130, height: 10, fontSize: 9, fontName: 'Helvetica-Bold', isSans: true, colorHex: '#1A1A1A' },
    { str: '• Hemodynamic instability may occur rapidly.', x: 36, y: 724, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
    { str: '• Correct underlying acid-base deficit first.', x: 36, y: 710, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },

    { str: 'Intraoperative', x: 222, y: 740, width: 70, height: 9, fontSize: 8.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: '• Invasive arterial monitoring is indicated.', x: 222, y: 724, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
    { str: '• Inotropes and vasopressors ready.', x: 222, y: 710, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },

    { str: 'Anticipated Problems', x: 408, y: 740, width: 110, height: 9, fontSize: 9, fontName: 'Helvetica-Bold', isSans: true },
    { str: '• Reduced responsiveness to pressors.', x: 408, y: 724, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
    { str: '• Bicarbonate therapy raises PaCO', x: 408, y: 710, width: 130, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
    { str: '2', x: 538, y: 708, width: 4, height: 6, fontSize: 5.5, fontName: 'Times-Roman' },

    // Mid-page full-width section header band
    { str: 'Acidosis, Renal Tubular', x: 36, y: 635, width: 190, height: 16, fontSize: 15, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Amit Prabhakar | Alan David Kaye', x: 420, y: 637, width: 150, height: 9, fontSize: 8.5, fontName: 'Times-Italic' },

    // Lower 3-column band with shaded orange banners
    { str: 'Risk', x: 38, y: 590, width: 28, height: 10, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: '• Incidence in USA remains unknown.', x: 36, y: 572, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
    { str: '• Present in a variety of disease states.', x: 36, y: 558, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },

    { str: 'Overview', x: 224, y: 590, width: 55, height: 10, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: '• Distal RTA (type 1) impairs tubular H', x: 222, y: 572, width: 155, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
    { str: '+', x: 377, y: 575, width: 5, height: 6, fontSize: 5.5, fontName: 'Times-Roman' },
    { str: '  secretion and causes acidosis.', x: 222, y: 558, width: 150, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },

    { str: 'Usual Treatment', x: 410, y: 590, width: 92, height: 10, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: '• Alkaline replacement with bicarbonate.', x: 408, y: 572, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
    { str: '• Treat hypokalemia carefully.', x: 408, y: 558, width: 165, height: 9, fontSize: 8.5, fontName: 'Times-Roman' },
  ];

  const page = { pageNumber: 42, pageWidth, pageHeight, spans };

  // Ensure neither text-span table heuristic nor vector shape heuristic misclassifies 3-column prose as a table
  const spanTables = detectTabularRegionsFromSpans(page);
  assert.equal(spanTables.length, 0, '3-column textbook prose must not be misclassified as a table');

  const visualRegions = classifyAndMergeVisualRegions({
    page,
    rasterRects: [],
    vectorPrimitives: [
      // Mid-page horizontal divider rule
      { x1: 36, y1: 660, x2: 576, y2: 661.5, isRule: true },
      // Orange shaded heading banners in col 1, 2, 3
      { x1: 36, y1: 586, x2: 196, y2: 601, isFilled: true, fillHex: '#D97742' },
      { x1: 222, y1: 586, x2: 382, y2: 601, isFilled: true, fillHex: '#D97742' },
      { x1: 408, y1: 586, x2: 568, y2: 601, isFilled: true, fillHex: '#D97742' },
      // Outer right-edge vertical orange DISEASES tab
      { x1: 586, y1: 420, x2: 612, y2: 620, isFilled: true, fillHex: '#D94E28' },
    ],
  });
  assert.equal(visualRegions.length, 0, 'horizontal rules, banners, and outer-edge tabs must not become table crops');

  const blocks = buildReflowBlocksFromPositionedPage(
    page,
    [],
    {
      shadedBoxes: [
        { x1: 36, y1: 586, x2: 196, y2: 601, fillHex: '#D97742', kind: 'heading-banner' },
        { x1: 222, y1: 586, x2: 382, y2: 601, fillHex: '#D97742', kind: 'heading-banner' },
        { x1: 408, y1: 586, x2: 568, y2: 601, fillHex: '#D97742', kind: 'heading-banner' },
      ],
    }
  );

  const combined = blocks.map((b) => b.text).join('\n');
  // Outer vertical margin tab filtered out
  assert.ok(!combined.includes('DISEASES'));

  // Top band columns stay in order before mid-page heading, followed by bottom band columns left-to-right
  assert.ok(combined.indexOf('Perioperative Implications') < combined.indexOf('Intraoperative'));
  assert.ok(combined.indexOf('Intraoperative') < combined.indexOf('Anticipated Problems'));
  assert.ok(combined.indexOf('Anticipated Problems') < combined.indexOf('Acidosis, Renal Tubular'));
  assert.ok(combined.indexOf('Acidosis, Renal Tubular') < combined.indexOf('Risk'));
  assert.ok(combined.indexOf('Risk') < combined.indexOf('Overview'));
  assert.ok(combined.indexOf('Overview') < combined.indexOf('Usual Treatment'));

  // Banner headings retain accentColor & headingStyle === 'banner'
  const riskHeading = blocks.find((b) => b.text === 'Risk');
  assert.ok(riskHeading && riskHeading.kind === 'heading');
  assert.equal(riskHeading.headingStyle, 'banner');
  assert.equal(riskHeading.accentColor, '#D97742');
  assert.equal(riskHeading.isSansHeading, true);

  // List markers detected and subscript/superscript runs preserved
  const firstBullet = blocks.find((b) => b.text.includes('Hemodynamic instability'));
  assert.equal(firstBullet?.listMarker, '•');

  const paco2Block = blocks.find((b) => b.text.includes('PaCO'));
  assert.ok(paco2Block?.runs?.some((r) => r.sub && r.text === '2'), 'PaCO2 subscript preserved');

  const hPlusBlock = blocks.find((b) => b.text.includes('tubular H'));
  assert.ok(hPlusBlock?.runs?.some((r) => r.sup && r.text === '+'), 'H+ superscript preserved');
});

test('buildReflowBlocksFromPositionedPage groups shaded callout boxes, places column figures accurately, and disambiguates duplicate inline highlights by rect yFraction', () => {
  const pageWidth = 600;
  const pageHeight = 800;
  const spans = [
    // Left column text + callout box
    { str: 'Clinical Pearl', x: 50, y: 700, width: 90, height: 11, fontSize: 10.5, fontName: 'Helvetica-Bold', isSans: true, colorHex: '#1D4ED8' },
    { str: 'Monitor electrolytes closely every 4 hours.', x: 50, y: 682, width: 210, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    { str: 'Avoid rapid overcorrection of acidosis.', x: 50, y: 666, width: 210, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    { str: 'Evaluate renal tubular acidification carefully.', x: 50, y: 620, width: 210, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    // Repeated short term near top-left
    { str: 'Normal anion gap acidosis.', x: 50, y: 500, width: 150, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    { str: 'Serum potassium may vary by etiology.', x: 50, y: 200, width: 200, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },

    // Right column text
    { str: 'Management Overview', x: 320, y: 700, width: 140, height: 11, fontSize: 11, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Alkali therapy stabilizes serum potassium.', x: 320, y: 682, width: 210, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    { str: 'Oral citrate or bicarbonate is preferred.', x: 320, y: 666, width: 210, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    { str: 'Dose titration prevents nephrolithiasis.', x: 320, y: 620, width: 210, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    { str: 'Follow-up labs confirm resolution.', x: 320, y: 500, width: 190, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
    // Repeated short term near bottom-right
    { str: 'Normal anion gap acidosis.', x: 320, y: 200, width: 150, height: 10, fontSize: 9.5, fontName: 'Times-Roman' },
  ];

  const rightColFigure: ReflowFigureInput = {
    id: 'fig-1',
    pageNumber: 9,
    kind: 'figure',
    yFraction: (pageHeight - 620) / pageHeight,
    width: 220,
    height: 160,
    dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    caption: 'Figure 9-1. Diagnostic algorithm.',
    pdfRect: { x1: 315, y1: 460, x2: 535, y2: 620 },
    hasRasterPhoto: false,
  };

  const blocks = buildReflowBlocksFromPositionedPage(
    { pageNumber: 9, pageWidth, pageHeight, spans },
    [rightColFigure],
    {
      shadedBoxes: [
        { x1: 44, y1: 654, x2: 268, y2: 716, fillHex: '#EEF4FA', kind: 'callout-box' },
      ],
    }
  );

  // Shaded callout box lines grouped under same calloutGroupId
  const calloutBlocks = blocks.filter((b) => Boolean(b.calloutGroupId));
  assert.ok(calloutBlocks.length >= 2);
  assert.equal(new Set(calloutBlocks.map((b) => b.calloutGroupId)).size, 1);
  assert.equal(calloutBlocks[0].calloutColor, '#EEF4FA');

  // Colored sans heading preserved
  const pearlHeading = calloutBlocks.find((b) => b.text === 'Clinical Pearl');
  assert.equal(pearlHeading?.kind, 'heading');
  assert.equal(pearlHeading?.accentColor, '#1D4ED8');

  // Column-aware figure placement places right-column figure AFTER right-column intro ("Management Overview"), not inside left column
  const figIndex = blocks.findIndex((b) => b.kind === 'figure');
  const rightIntroIndex = blocks.findIndex((b) => b.text.includes('Alkali therapy'));
  const leftBottomIndex = blocks.findIndex((b) => b.yFraction > 0.3 && b.text === 'Normal anion gap acidosis.');
  assert.ok(figIndex > rightIntroIndex && rightIntroIndex > leftBottomIndex);

  // Rect-aware highlight tiebreaking skips top-left occurrence when annotation rect is near bottom (y=200/800 => yFraction=0.75)
  const topBlockRuns = [{ text: 'Normal anion gap acidosis.' }];
  const annWithBottomRect = [
    {
      id: 'ann-bottom',
      kind: 'highlight' as const,
      color: 'amber' as const,
      selectedText: 'Normal anion gap',
      rects: [{ x1: 320, y1: 198, x2: 410, y2: 210 }],
    },
  ];
  const topSegs = segmentRunsWithAnnotations(topBlockRuns, annWithBottomRect, {
    blockYFraction: 1 - 500 / pageHeight,
    pageHeight,
  });
  assert.equal(topSegs.some((s) => Boolean(s.annotation)), false, 'should NOT highlight top occurrence when PDF rect is at bottom');

  const bottomSegs = segmentRunsWithAnnotations(topBlockRuns, annWithBottomRect, {
    blockYFraction: 1 - 200 / pageHeight,
    pageHeight,
  });
  assert.equal(bottomSegs.some((s) => s.annotation?.id === 'ann-bottom'), true, 'SHOULD highlight matching bottom occurrence');
});

test('pdfReflowEngine preserves Elsevier/Springer subset font styles, cross-page continuity hints, and per-run Word Glow token parity', () => {
  const pageWidth = 600;
  const pageHeight = 800;

  // Page 1 ends mid-sentence with Elsevier .B and .I subset font names
  const page1Blocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 1,
    pageWidth,
    pageHeight,
    spans: [
      { str: 'Severe hypercapnia', x: 50, y: 700, width: 110, height: 10, fontSize: 10, fontName: 'AdvOT3b30f6db.B' },
      { str: ' increases ', x: 160, y: 700, width: 55, height: 10, fontSize: 10, fontName: 'AdvOTce3d9a73' },
      { str: 'PaCO', x: 215, y: 700, width: 32, height: 10, fontSize: 10, fontName: 'AdvOTce3d9a73' },
      { str: '2', x: 247, y: 698, width: 5, height: 6, fontSize: 6, fontName: 'AdvOTce3d9a73' },
      { str: ' and induces ', x: 253, y: 700, width: 65, height: 10, fontSize: 10, fontName: 'AdvOTce3d9a73' },
      { str: 'vasodilation', x: 318, y: 700, width: 70, height: 10, fontSize: 10, fontName: 'AdvOT3b30f6db.I' },
    ],
  });

  assert.equal(page1Blocks.length, 1);
  assert.equal(page1Blocks[0].endsMidSentence, true);
  assert.equal(page1Blocks[0].runs?.some((r) => r.bold && r.text.includes('Severe hypercapnia')), true);
  assert.equal(page1Blocks[0].runs?.some((r) => r.italic && r.text.includes('vasodilation')), true);

  // Per-run token count matches DOM segment rendering ('Severe','hypercapnia','increases','PaCO','2','and','induces','vasodilation' = 8 tokens)
  const wordTokens = extractReflowPageWordTokens(page1Blocks);
  assert.equal(wordTokens.length, 8);

  // Page 2 starts mid-sentence
  const page2Blocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 2,
    pageWidth,
    pageHeight,
    spans: [
      { str: 'resulting in elevated intracranial pressure.', x: 50, y: 700, width: 230, height: 10, fontSize: 10, fontName: 'AdvOTce3d9a73' },
    ],
  });
  assert.equal(page2Blocks[0].startsMidSentence, true);
});

test('buildReflowBlocksFromPositionedPage keeps smaller bold subheadings after bullet items on their own heading line without splitting mid-sentence bold text', () => {
  const pageWidth = 420;
  const pageHeight = 680;

  const blocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 312,
    pageWidth,
    pageHeight,
    spans: [
      // Bullet item ending a sentence on a wrapped continuation line
      { str: '• Marfan syndrome and Ehlers–Danlos', x: 40, y: 580, width: 175, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
      { str: 'syndrome.', x: 50, y: 567, width: 52, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
      // Smaller bold subheading immediately following (8.5pt bold vs 10pt body)
      { str: 'Conduct of anaesthesia', x: 40, y: 552, width: 105, height: 8.5, fontSize: 8.5, fontName: 'Helvetica-Bold', isSans: true },
      // Next bullet item below the subheading
      { str: '• Formal PFTs. Cobb angle exceeding 65° is', x: 40, y: 538, width: 195, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
      { str: 'likely to be associated with compromised', x: 50, y: 525, width: 185, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
      { str: 'respiratory function.', x: 50, y: 512, width: 92, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
      // Mid-sentence bold emphasis wrapped inside a paragraph (must NOT become a heading)
      { str: 'Patients with severe kyphoscoliosis', x: 40, y: 486, width: 175, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
      { str: 'perioperative pulmonary hypertension', x: 40, y: 473, width: 175, height: 10, fontSize: 10, fontName: 'Helvetica-Bold', isSans: true },
      { str: 'require invasive arterial monitoring.', x: 40, y: 460, width: 170, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    ],
  });

  assert.equal(blocks[0]?.kind, 'list-item');
  assert.equal(blocks[0]?.text, '• Marfan syndrome and Ehlers–Danlos syndrome.');

  assert.equal(blocks[1]?.kind, 'heading');
  assert.equal(blocks[1]?.headingLevel, 3);
  assert.equal(blocks[1]?.text, 'Conduct of anaesthesia');

  assert.equal(blocks[2]?.kind, 'list-item');
  assert.match(blocks[2]?.text ?? '', /^• Formal PFTs\. Cobb angle exceeding 65°/);

  assert.equal(blocks[3]?.kind, 'paragraph');
  assert.match(blocks[3]?.text ?? '', /perioperative pulmonary hypertension require invasive/);
});

test('pdfReflowEngine converts borderless/drawn clinical tables into structured reflow tables with Word Glow parity and keeps raster figures intact', () => {
  const pageWidth = 580;
  const pageHeight = 760;

  const tableSpans = [
    // Table caption
    { str: 'Table 4.2 Induction agents for rapid sequence intubation', x: 50, y: 690, width: 320, height: 10, fontSize: 10, fontName: 'Helvetica-Bold', isSans: true },
    // Header row (3 aligned columns)
    { str: 'Agent', x: 50, y: 668, width: 45, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'IV Dose (mg/kg)', x: 210, y: 668, width: 95, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Onset (s)', x: 390, y: 668, width: 60, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    // Row 1
    { str: 'Propofol', x: 50, y: 648, width: 48, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '1.5–2.5', x: 210, y: 648, width: 42, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '30', x: 390, y: 648, width: 16, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    // Row 2
    { str: 'Etomidate', x: 50, y: 628, width: 55, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '0.2–0.3', x: 210, y: 628, width: 42, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '45', x: 390, y: 628, width: 16, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    // Row 3
    { str: 'Ketamine', x: 50, y: 608, width: 52, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '1.0–2.0', x: 210, y: 608, width: 42, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '60', x: 390, y: 608, width: 16, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    // Prose below table
    { str: 'Preoxygenation with 100% oxygen preserves safe apnea time.', x: 50, y: 560, width: 310, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
  ];

  const blocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 42,
    pageWidth,
    pageHeight,
    spans: tableSpans,
  });

  const tableBlock = blocks.find((b) => b.kind === 'table');
  assert.ok(tableBlock, 'expected tabular spans to auto-promote into a reflow table block');
  assert.ok(tableBlock.tableData, 'expected structured tableData grid');
  assert.equal(tableBlock.tableData.columnCount, 3);
  assert.equal(tableBlock.tableData.hasHeaderRow, true);
  assert.deepEqual(
    tableBlock.tableData.headers.map((h) => h.text),
    ['Agent', 'IV Dose (mg/kg)', 'Onset (s)']
  );
  assert.equal(tableBlock.tableData.rows.length, 3);
  assert.equal(tableBlock.tableData.rows[0][0].text, 'Propofol');
  assert.equal(tableBlock.tableData.rows[0][2].align, 'right');

  // Word Glow token extraction includes native table header + cell words plus prose
  const words = extractReflowPageWordTokens(blocks);
  assert.equal(words.some((w) => w.text === 'Propofol'), true);
  assert.equal(words.some((w) => w.text === 'Preoxygenation'), true);

  // Direct structured extractor returns null when a photographic/diagram region has <2 tabular rows
  const sparse = extractStructuredTableDataFromSpans(
    [{ str: 'ECG lead II', x: 60, y: 300, width: 65, height: 9, fontSize: 9, fontName: 'Helvetica' }],
    { x1: 40, y1: 240, x2: 320, y2: 360 }
  );
  assert.equal(sparse, null);
});

test('pdfReflowEngine preserves nested 1. -> a) -> bullet list hierarchy and structured Dose/SE/CI handbook rows', () => {
  const blocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 88,
    pageWidth: 500,
    pageHeight: 720,
    spans: [
      // Level 0 numbered item
      { str: '1. Perform airway assessment before induction.', x: 42, y: 640, width: 220, height: 10, fontSize: 10, fontName: 'Helvetica' },
      // Level 1 lettered sub-item (indented +18pt)
      { str: 'a) Inspect thyromental distance and cervical spine.', x: 60, y: 622, width: 235, height: 10, fontSize: 10, fontName: 'Helvetica' },
      // Level 2 bullet sub-item (indented +36pt)
      { str: '• Note Mallampati class and dentition.', x: 78, y: 604, width: 195, height: 10, fontSize: 10, fontName: 'Helvetica' },
      // Structured clinical dosing rows
      { str: 'Dose: 1–2 mg/kg IV slow bolus over 30 s.', x: 42, y: 576, width: 210, height: 10, fontSize: 10, fontName: 'Helvetica' },
      { str: 'SE: Transient apnea, hypotension, injection pain.', x: 42, y: 558, width: 235, height: 10, fontSize: 10, fontName: 'Helvetica' },
      { str: 'CI: Severe hypovolemia or egg-soy anaphylaxis.', x: 42, y: 540, width: 235, height: 10, fontSize: 10, fontName: 'Helvetica' },
    ],
  });

  const listItems = blocks.filter((b) => b.kind === 'list-item' && !b.keyValueLabel);
  assert.equal(listItems.length, 3);
  assert.equal(listItems[0].listLevel, 0);
  assert.equal(listItems[1].listLevel, 1);
  assert.equal(listItems[2].listLevel, 2);

  const kvRows = blocks.filter((b) => Boolean(b.keyValueLabel));
  assert.deepEqual(
    kvRows.map((b) => b.keyValueLabel),
    ['Dose', 'SE', 'CI']
  );
  assert.match(kvRows[0].text, /Dose: 1–2 mg\/kg IV/);
});

test('canStitchCrossPageParagraphs & joinCrossPageParagraphText stitch split sentences with hyphen healing and guard boundaries', () => {
  const pageA = buildReflowBlocksFromPositionedPage({
    pageNumber: 14,
    pageWidth: 520,
    pageHeight: 740,
    spans: [
      { str: 'Positive pressure ventilation reduces venous', x: 48, y: 620, width: 230, height: 10, fontSize: 10, fontName: 'Helvetica' },
      { str: 'return and may exacerbate systemic hypoten-', x: 48, y: 604, width: 225, height: 10, fontSize: 10, fontName: 'Helvetica' },
    ],
  });
  const pageB = buildReflowBlocksFromPositionedPage({
    pageNumber: 15,
    pageWidth: 520,
    pageHeight: 740,
    spans: [
      { str: 'sion in patients with right ventricular failure.', x: 48, y: 660, width: 230, height: 10, fontSize: 10, fontName: 'Helvetica' },
    ],
  });

  const match = canStitchCrossPageParagraphs(pageA, pageB, false);
  assert.ok(match);
  assert.equal(match.joinHyphenated, true);
  assert.equal(
    joinCrossPageParagraphText(match.tailBlock.text, match.headBlock.text),
    'Positive pressure ventilation reduces venous return and may exacerbate systemic hypotension in patients with right ventricular failure.'
  );

  // Never stitch across a topic boundary divider
  assert.equal(canStitchCrossPageParagraphs(pageA, pageB, true), null);

  // Never stitch when next page opens with a heading or complete-sentence start
  const pageCHeading = buildReflowBlocksFromPositionedPage({
    pageNumber: 16,
    pageWidth: 520,
    pageHeight: 740,
    spans: [
      { str: 'Management Overview', x: 48, y: 660, width: 150, height: 15, fontSize: 15, fontName: 'Helvetica-Bold' },
    ],
  });
  assert.equal(canStitchCrossPageParagraphs(pageA, pageCHeading, false), null);
});

test('annotationHistory supports atomic add-batch undo/redo for cross-page selections', () => {
  const annPage1 = {
    id: 'cross-1-p1',
    bookId: 'book-1',
    pageNumber: 14,
    kind: 'highlight' as const,
    color: 'amber' as const,
    rects: [{ x1: 48, y1: 600, x2: 260, y2: 612 }],
    selectedText: 'systemic hypoten-',
    syncedToPdf: false,
    source: 'vade' as const,
    createdAt: 1000,
  };
  const annPage2 = {
    id: 'cross-1-p2',
    bookId: 'book-1',
    pageNumber: 15,
    kind: 'highlight' as const,
    color: 'amber' as const,
    rects: [{ x1: 48, y1: 660, x2: 240, y2: 672 }],
    selectedText: 'sion in patients',
    syncedToPdf: false,
    source: 'vade' as const,
    createdAt: 1001,
  };

  const pushed = pushAnnotationAction(EMPTY_ANNOTATION_HISTORY, {
    type: 'add-batch',
    anns: [annPage1, annPage2],
  });
  assert.equal(pushed.undo.length, 1);

  const undone = popUndoAnnotationAction(pushed);
  assert.equal(undone.action?.type, 'add-batch');
  assert.equal(undone.action.anns.length, 2);
  assert.equal(describeAnnotationHistoryStep(undone.action, 'undo'), 'Undid cross-page highlight');

  const redone = popRedoAnnotationAction(undone.next);
  assert.equal(redone.action?.type, 'add-batch');
  assert.equal(describeAnnotationHistoryStep(redone.action, 'redo'), 'Restored cross-page highlight');
});

test('extractStructuredTableDataFromSpans handles multi-row super-headers (colSpan/rowSpan) and grouped col-0 rowSpans', () => {
  const spans = [
    // Row 0: Super-header "Drug" (col 0) + "Hemodynamic Effect" (spanning cols 1 & 2)
    { str: 'Drug', x: 50, y: 690, width: 32, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Hemodynamic Effect', x: 240, y: 690, width: 140, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    // Row 1: Sub-headers under "Hemodynamic Effect"
    { str: 'SVR', x: 205, y: 672, width: 28, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Cardiac Output', x: 345, y: 672, width: 85, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    // Row 2 & 3: Propofol group (col 0 blank on row 3 => rowSpan 2)
    { str: 'Propofol', x: 50, y: 650, width: 52, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '-25%', x: 205, y: 650, width: 32, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '10', x: 345, y: 650, width: 18, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '-30%', x: 205, y: 632, width: 32, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '15', x: 345, y: 632, width: 18, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    // Row 4: Etomidate
    { str: 'Etomidate', x: 50, y: 614, width: 58, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '0%', x: 205, y: 614, width: 20, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
    { str: '0', x: 345, y: 614, width: 12, height: 9.5, fontSize: 9.5, fontName: 'Helvetica', isSans: true },
  ];

  const data = extractStructuredTableDataFromSpans(spans, { x1: 40, y1: 600, x2: 460, y2: 710 });
  assert.ok(data, 'expected multi-header clinical table to parse');
  assert.equal(data.hasHeaderRow, true);
  assert.ok(data.headerRows && data.headerRows.length === 2, 'expected 2-row thead header group');
  assert.equal(data.headerRows[0][0].rowSpan, 2);
  assert.equal(data.headerRows[0][0].text, 'Drug');
  assert.equal(data.headerRows[0][1].colSpan, 2);
  assert.equal(data.headerRows[0][1].text, 'Hemodynamic Effect');
  assert.deepEqual(
    data.headerRows[1].map((c) => c.text),
    ['SVR', 'Cardiac Output']
  );

  // Body col-0 grouped rowSpan for Propofol across rows 0 & 1 (row 1 skips occupied col 0 cleanly)
  assert.equal(data.rows.length, 3);
  assert.equal(data.rows[0][0].text, 'Propofol');
  assert.equal(data.rows[0][0].rowSpan, 2);
  assert.deepEqual(
    data.rows[1].map((c) => c.text),
    ['-30%', '15']
  );
});

test('detectEquationRegionsFromSpans isolates fraction-bar and dense operator display equations while ignoring plain prose', () => {
  const page = {
    pageNumber: 77,
    pageWidth: 595,
    pageHeight: 842,
    spans: [
      { str: 'The alveolar gas equation relates inspired oxygen tension:', x: 54, y: 700, width: 290, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      // Multi-line fraction: PAO2 = PiO2 - PaCO2 / RQ
      { str: 'PAO2 = PiO2 −', x: 165, y: 654, width: 80, height: 10, fontSize: 10, fontName: 'Times-Italic' },
      { str: 'PaCO2', x: 256, y: 662, width: 38, height: 9.5, fontSize: 9.5, fontName: 'Times-Italic' },
      { str: 'RQ', x: 266, y: 644, width: 20, height: 9.5, fontSize: 9.5, fontName: 'Times-Italic' },
      { str: '(14-2)', x: 500, y: 654, width: 32, height: 9.5, fontSize: 9.5, fontName: 'Times-Roman' },
      // Isolated dense Greek display equation without fraction bar
      { str: 'ΔP = Q × (8ηL / πr⁴)', x: 185, y: 560, width: 150, height: 10, fontSize: 10, fontName: 'Times-Roman' },
      // Plain body prose
      { str: 'Hypoventilation raises alveolar carbon dioxide proportionally.', x: 54, y: 510, width: 300, height: 10, fontSize: 10, fontName: 'Times-Roman' },
    ],
  };

  const detected = detectEquationRegionsFromSpans(
    page,
    [{ x1: 252, y1: 656, x2: 298, y2: 657, isRule: true }],
    []
  );
  assert.equal(detected.length, 2);
  assert.equal(detected[0].caption, 'Equation (14-2)');

  // When wired as equation visual figures, Reflow keeps prose & renders inline equation figures without duplicating scrambled formula spans
  const blocks = buildReflowBlocksFromPositionedPage(page, [
    {
      id: 'p77-eq-0',
      pageNumber: 77,
      kind: 'equation',
      yFraction: (page.pageHeight - detected[0].rect.y2) / page.pageHeight,
      width: 390,
      height: 36,
      dataUrl: 'data:image/jpeg;base64,AA==',
      caption: detected[0].caption,
      pdfRect: detected[0].rect,
      suppressText: true,
    },
  ]);

  const eqBlock = blocks.find((b) => b.figure?.id === 'p77-eq-0');
  assert.ok(eqBlock);
  assert.equal(eqBlock.figure?.kind, 'equation');
  assert.equal(eqBlock.figure?.isEquation, true);
  assert.equal(blocks.some((b) => b.kind === 'paragraph' && b.text.includes('PaCO2')), false);
  assert.equal(blocks.some((b) => b.kind === 'paragraph' && b.text.includes('alveolar gas equation')), true);
});

test('updateNthMarkdownTableSizing updates target tables accurately, respects code fences & callouts, and cleans empty sizing metadata', () => {
  const sample = [
    '---',
    'title: Clinical Pharm',
    '---',
    '',
    '```markdown',
    '| Code | Ignored |',
    '| --- | --- |',
    '| A | B |',
    '```',
    '',
    '| Drug | Dose |',
    '| :--- | ---: |',
    '| Propofol | 2 mg/kg |',
    '',
    '> [!pearl]',
    '> | Agent | MAC |',
    '> | :--- | ---: |',
    '> | Sevoflurane | 2.0% |',
  ].join('\n');

  // Update 2nd real table (index 1 inside callout quote) without touching fenced code block or table 0
  const withSizing = updateNthMarkdownTableSizing(sample, 1, [220, 140], [44, 52]);
  assert.match(withSizing, /> %%vade-table:\{"cols":\[220,140\],"rows":\[44,52\]\}%%\n> \| Agent \| MAC \|/);
  assert.equal(withSizing.includes('%%vade-table:{"cols":[220,140],"rows":[44,52]}%%\n| Code'), false);

  // Update existing sizing comment on table 1 cleanly (trailing nulls trimmed by serializeTableSizingComment)
  const updatedAgain = updateNthMarkdownTableSizing(withSizing, 1, [260, null], [null, 60]);
  assert.match(updatedAgain, /> %%vade-table:\{"cols":\[260\],"rows":\[null,60\]\}%%\n> \| Agent \| MAC \|/);

  // Auto-fit reset removes %%vade-table:...%% line completely when all dimensions are null
  const cleared = updateNthMarkdownTableSizing(updatedAgain, 1, [null, null], [null, null]);
  assert.equal(cleared.includes('%%vade-table:'), false);
  assert.equal(cleared, sample);
});

test('pdfReflowEngine handles pharmacology callout boxes, clinical = definitions, vector bullet dots, trailing-space hyphens, and inline badges cleanly', () => {
  const pageWidth = 595;
  const pageHeight = 842;

  const spans = [
    // Bulleted MAO & COMT lines with trailing-space & Unicode hyphen line breaks (bullet dots drawn as vectors)
    { str: 'MAO', x: 58, y: 600, width: 24, height: 10, fontSize: 10, fontName: 'Helvetica-Bold', isSans: true },
    { str: ' (monoamine oxidase) — sits on the mitochon- ', x: 82, y: 600, width: 245, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    { str: 'dria of the nerve ending and metabolizes NE.', x: 58, y: 586, width: 220, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },

    { str: 'COMT', x: 58, y: 570, width: 30, height: 10, fontSize: 10, fontName: 'Helvetica-Bold', isSans: true },
    { str: ' (catechol-O-methyl trans\u2010', x: 88, y: 570, width: 130, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    { str: 'ferase) — metabolizes NE in the synaptic space.', x: 58, y: 556, width: 225, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },

    // Stroked CLINICAL callout box with centered top pill badge & adjacent right-side raster photo
    { str: 'CLINICAL', x: 266, y: 525, width: 52, height: 9, fontSize: 9, fontName: 'Helvetica-Bold', isSans: true, colorHex: '#8C3B3B' },
    { str: 'Depression = decreased NA and/or serotonin at the synapse. Tricyclic', x: 52, y: 506, width: 350, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    { str: 'antidepressants block neuronal uptake; MAO inhibitors block', x: 52, y: 492, width: 320, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    { str: 'metabolism. Both lead to accumulation of NA and serotonin in the synapse.', x: 52, y: 478, width: 310, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    { str: 'Parkinsonism = deficiency of dopamine in the ni-', x: 52, y: 458, width: 260, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    { str: 'grostriatal pathway. Inhibiting MAO-B (selegiline) accumulates dopamine.', x: 52, y: 444, width: 340, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },

    // Subsequent bullet list where MECHANISM sits inside a small inline shaded pill on the same row
    { str: 'What it is', x: 58, y: 390, width: 45, height: 10, fontSize: 10, fontName: 'Helvetica-Bold', isSans: true },
    { str: ' — an old antihypertensive.', x: 103, y: 390, width: 135, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
    { str: 'MECHANISM', x: 60, y: 374, width: 56, height: 8.5, fontSize: 8.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: ' Reserpine blocks the entry of NE into vesicles.', x: 120, y: 374, width: 210, height: 10, fontSize: 10, fontName: 'Helvetica', isSans: true },
  ];

  const vectorPrimitives = [
    // Short horizontal border rule near CLINICAL box top edge (must NOT trigger equation fraction detection)
    { x1: 44, y1: 527, x2: 258, y2: 528.2, isRule: true },
    // CLINICAL outer stroked rounded frame + top pill badge
    { x1: 44, y1: 432, x2: 550, y2: 528, isStroked: true, strokeHex: '#C9A7A7' },
    { x1: 260, y1: 521, x2: 324, y2: 536, isFilled: true, fillHex: '#F9ECEC', isStroked: true, strokeHex: '#C9A7A7' },
    // Small inline pill around MECHANISM word (must NOT turn entire bullet line into heading-banner)
    { x1: 58, y1: 371, x2: 118, y2: 384, isFilled: true, fillHex: '#E6F4F1' },
  ];

  const rasterRects = [
    // Right-hand inset illustration inside CLINICAL box bounds
    { x1: 425, y1: 442, x2: 538, y2: 520 },
  ];

  const bulletDots = [
    { x1: 46, y1: 601, x2: 50, y2: 605, fillHex: '#0D9488' },
    { x1: 46, y1: 571, x2: 50, y2: 575, fillHex: '#0D9488' },
    { x1: 46, y1: 391, x2: 50, y2: 395, fillHex: '#0D9488' },
    { x1: 46, y1: 375, x2: 50, y2: 379, fillHex: '#0D9488' },
  ];

  const page = { pageNumber: 63, pageWidth, pageHeight, spans };

  // 1. Neither "Depression =" nor "Parkinsonism =" nor the box rule triggers a false equation region
  const equations = detectEquationRegionsFromSpans(page, vectorPrimitives, []);
  assert.equal(equations.length, 0, 'clinical prose with "=" and box borders must not trigger false equation crops');

  // 2. Callout box unifies CLINICAL top pill and never promotes inline MECHANISM pill to heading-banner
  const shadedBoxes = extractShadedBoxesFromVectors({ page, vectorPrimitives });
  assert.equal(shadedBoxes.length, 1);
  assert.equal(shadedBoxes[0].kind, 'callout-box');

  // 3. Visual region detector keeps only the right-side raster photo (no equation or giant vector diagram over CLINICAL)
  const visuals = classifyAndMergeVisualRegions({ page, rasterRects, vectorPrimitives });
  assert.equal(visuals.length, 1);
  assert.equal(visuals[0].hasRasterPhoto, true);
  assert.equal(visuals[0].isEquation, undefined);

  const companionFig: ReflowFigureInput = {
    id: 'p63-fig-0',
    pageNumber: 63,
    kind: 'figure',
    yFraction: (pageHeight - visuals[0].rect.y2) / pageHeight,
    width: 113,
    height: 78,
    dataUrl: 'data:image/jpeg;base64,AA==',
    pdfRect: visuals[0].rect,
    suppressText: false,
    hasRasterPhoto: true,
  };

  const blocks = buildReflowBlocksFromPositionedPage(page, [companionFig], {
    shadedBoxes,
    bulletDots,
  });

  // 4. Vector bullet dots create separate list-items (MAO & COMT do NOT merge into one paragraph)
  const maoBullet = blocks.find((b) => b.kind === 'list-item' && b.text.includes('MAO (monoamine oxidase)'));
  const comtBullet = blocks.find((b) => b.kind === 'list-item' && b.text.includes('COMT (catechol-O-methyl'));
  const mechBullet = blocks.find((b) => b.kind === 'list-item' && b.text.includes('MECHANISM'));
  assert.ok(maoBullet, 'expected MAO bullet as distinct list-item');
  assert.ok(comtBullet, 'expected COMT bullet as distinct list-item');
  assert.ok(mechBullet, 'expected MECHANISM bullet as distinct list-item (not swallowed as heading-banner)');
  assert.equal(maoBullet.listMarker, '•');
  assert.equal(comtBullet.listMarker, '•');

  // 5. Hyphenated words repair cleanly in both block.text and block.runs
  assert.ok(maoBullet.text.includes('mitochondria'), `expected healed "mitochondria", got: ${maoBullet.text}`);
  assert.equal(maoBullet.runs?.map((r) => r.text).join('').includes('mitochondria'), true);
  assert.ok(comtBullet.text.includes('transferase'), `expected healed "transferase", got: ${comtBullet.text}`);
  assert.equal(comtBullet.runs?.map((r) => r.text).join('').includes('transferase'), true);

  // 6. CLINICAL box stays a single contiguous calloutGroupId NOT split mid-card by the companion figure
  const calloutGroupBlocks = blocks.filter((b) => Boolean(b.calloutGroupId));
  assert.equal(calloutGroupBlocks.length, 3, 'expected CLINICAL kicker + Depression + Parkinsonism inside one callout group');
  assert.equal(new Set(calloutGroupBlocks.map((b) => b.calloutGroupId)).size, 1);
  assert.ok(calloutGroupBlocks[2].text.includes('nigrostriatal'), 'expected healed "nigrostriatal" inside callout');

  const firstCalloutIdx = blocks.findIndex((b) => Boolean(b.calloutGroupId));
  const lastCalloutIdx = blocks.map((b) => Boolean(b.calloutGroupId)).lastIndexOf(true);
  const figIdx = blocks.findIndex((b) => b.kind === 'figure');
  assert.equal(lastCalloutIdx - firstCalloutIdx, 2, 'callout blocks must remain contiguous');
  assert.ok(figIdx > lastCalloutIdx, 'companion inset photo must follow the contiguous callout card instead of splitting it');
});

test('left-column-shaded 2-column clinical tables expand to full width and reflow natively without orphaned prose', () => {
  const pageWidth = 612;
  const pageHeight = 792;
  const page = {
    pageNumber: 2214,
    pageWidth,
    pageHeight,
    spans: [
      { str: 'ANESTHETIC CONSIDERATIONS', x: 54, y: 690, width: 170, height: 10, fontSize: 10, fontName: 'Helvetica-Bold', isSans: true, colorHex: '#C2743B' },
      { str: 'PREOPERATIVE', x: 54, y: 672, width: 96, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true, colorHex: '#0F766E' },
      { str: 'Typically, there are two patient populations for abdominoplasty: the generally healthy and the morbidly obese.', x: 54, y: 656, width: 490, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },

      // Left column olive-shaded labels + right column white prose (>220 chars across 6 lines)
      { str: 'Respiratory', x: 60, y: 580, width: 58, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
      { str: 'In the morbidly obese patient, findings include increased O2 consumption, CO2 production,', x: 186, y: 580, width: 355, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'restrictive lung disease, decreased FRC, ERV, VC, and PaO2. These changes are exacerbated', x: 186, y: 568, width: 352, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'by the supine position. Younger patients may show alveolar hyperventilation in response to', x: 186, y: 556, width: 356, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'hypoxemia; older patients may not and may therefore retain CO2. Obese patients are at high', x: 186, y: 544, width: 354, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'risk of pulmonary aspiration due to hiatal hernia, GERD, and gastric volumes >25 mL.', x: 186, y: 532, width: 342, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'Tests: Consider CXR, room-air ABG, and PFT (helpful, but may not predict complications).', x: 186, y: 520, width: 348, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },

      { str: 'Cardiovascular', x: 60, y: 492, width: 70, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
      { str: 'Increased CO and blood volume lead to LVH. Chronic hypoxia and pulmonary compromise', x: 186, y: 492, width: 350, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
      { str: 'may produce right heart failure, decreased exercise tolerance, and pulmonary hypertension.', x: 186, y: 480, width: 348, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    ],
  };

  const vectorPrimitives = [
    // Full-width thin olive divider rules (top of Respiratory, between Respiratory & Cardiovascular)
    { x1: 54, y1: 594, x2: 552, y2: 595.2, isRule: true, isFilled: true, fillHex: '#84A948' },
    { x1: 54, y1: 506, x2: 552, y2: 507.2, isRule: true, isFilled: true, fillHex: '#84A948' },
    // Stacked olive-green filled label boxes in column 0 only (~20% of page width)
    { x1: 54, y1: 508, x2: 176, y2: 594, isFilled: true, fillHex: '#DCE8BC' },
    { x1: 54, y1: 468, x2: 176, y2: 505, isFilled: true, fillHex: '#DCE8BC' },
  ];

  const visuals = classifyAndMergeVisualRegions({ page, rasterRects: [], vectorPrimitives });
  assert.equal(visuals.length, 1, 'expected a single unified table region');
  assert.equal(visuals[0].kind, 'table');
  assert.ok(
    visuals[0].rect.x2 >= 540,
    `expected full-width table region covering right column, got x2=${visuals[0].rect.x2}`
  );

  const blocks = buildReflowBlocksFromPositionedPage(page, [
    {
      id: 'p2214-table-0',
      pageNumber: 2214,
      kind: 'table',
      yFraction: (pageHeight - visuals[0].rect.y2) / pageHeight,
      width: Math.round(visuals[0].rect.x2 - visuals[0].rect.x1),
      height: Math.round(visuals[0].rect.y2 - visuals[0].rect.y1),
      dataUrl: 'data:image/jpeg;base64,AA==',
      pdfRect: visuals[0].rect,
      suppressText: true,
      hasRasterPhoto: false,
    },
  ]);

  const tableBlock = blocks.find((b) => b.kind === 'table');
  assert.ok(tableBlock?.tableData, 'expected native 2-column reflowed table');
  assert.equal(tableBlock.tableData.columnCount, 2);
  assert.equal(tableBlock.tableData.hasHeaderRow, false);
  assert.equal(tableBlock.tableData.rows.length, 2);
  assert.equal(tableBlock.tableData.rows[0][0].text, 'Respiratory');
  assert.ok(tableBlock.tableData.rows[0][1].text.includes('increased O2 consumption'));
  assert.ok(tableBlock.tableData.rows[0][1].text.includes('Consider CXR, room-air ABG'));
  assert.equal(tableBlock.tableData.rows[1][0].text, 'Cardiovascular');
  assert.ok(tableBlock.tableData.rows[1][1].text.includes('pulmonary hypertension'));

  // Right-column prose must NOT leak outside the table as an orphaned paragraph
  assert.equal(
    blocks.some((b) => b.kind === 'paragraph' && b.text.includes('morbidly obese patient')),
    false
  );
  // Preceding intro paragraph must remain untouched above the table
  assert.equal(
    blocks.some((b) => b.kind === 'paragraph' && b.text.includes('abdominoplasty')),
    true
  );
});

test('extractStructuredTableDataFromSpans keeps wrapped 2-line column-0 labels in the same row', () => {
  const spans = [
    { str: 'Incidence', x: 54, y: 740, width: 48, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Common in adults seeking body contouring after massive weight loss', x: 186, y: 740, width: 290, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    { str: 'Associated', x: 54, y: 716, width: 54, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Obesity; post-gastric bypass', x: 186, y: 716, width: 140, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    { str: 'conditions', x: 54, y: 704, width: 52, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
  ];

  const data = extractStructuredTableDataFromSpans(spans, { x1: 44, y1: 695, x2: 520, y2: 755 });
  assert.ok(data);
  assert.equal(data.rows.length, 2, 'wrapped col-0 label must not split into an orphan empty-right-cell row');
  assert.equal(data.rows[1][0].text, 'Associated conditions');
  assert.equal(data.rows[1][1].text, 'Obesity; post-gastric bypass');
});

test('extractStructuredTableDataFromSpans handles headerless wrapped col-0 continuation rows across page break', () => {
  const p2214Spans = [
    { str: 'Respiratory', x: 60, y: 580, width: 58, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'In the morbidly obese patient, findings include increased O2 consumption and CO2 production.', x: 186, y: 580, width: 350, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    { str: 'Cardiovascular', x: 60, y: 556, width: 70, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Increased CO and blood volume lead to LVH and chronic hypoxia.', x: 186, y: 556, width: 310, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
  ];
  const p2215Spans = [
    // Continuation of Cardiovascular from p. 2214 (empty col 0!)
    { str: 'failure, decreased exercise tolerance, and pulmonary hypertension.', x: 186, y: 740, width: 300, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    { str: 'Patients with LVH may have dysrhythmias.', x: 186, y: 728, width: 220, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    { str: 'Metabolic', x: 60, y: 704, width: 48, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Increased incidence of diabetes and hypercholesterolemia.', x: 186, y: 704, width: 260, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
    { str: 'Hematologic', x: 60, y: 682, width: 60, height: 9.5, fontSize: 9.5, fontName: 'Helvetica-Bold', isSans: true },
    { str: 'Polycythemia suggests chronic hypoxemia.', x: 186, y: 682, width: 210, height: 9.5, fontSize: 9.5, fontName: 'Helvetica' },
  ];

  const t1 = extractStructuredTableDataFromSpans(p2214Spans, { x1: 50, y1: 540, x2: 550, y2: 598 });
  const t2 = extractStructuredTableDataFromSpans(p2215Spans, { x1: 50, y1: 668, x2: 550, y2: 758 });
  assert.ok(t1 && t2);
  assert.equal(t2.rows.length, 3);
  assert.equal(t2.rows[0][0].text, '');
  assert.ok(t2.rows[0][1].text.includes('Patients with LVH'));
  assert.equal(t2.rows[1][0].text, 'Metabolic');
  assert.equal(t2.rows[2][0].text, 'Hematologic');
});




