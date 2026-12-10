import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import {
  MAX_TOC_NESTING_DEPTH,
  anchorGuidePrintedTocEntries,
  buildTopicTreeFromDraftRows,
  buildTopicsFromParsedToc,
  detectPrintedPageOffset,
  evaluateOutlineQuality,
  extractAnchorGuidedBodyHeadings,
  extractColumnOrderedLines,
  isPrintedTocPageCandidate,
  parsePlainTextToc,
  parsePrintedTocFromPositionedLines,
  type StructuredPageLayout,
} from './printedTocParser';
import {
  isBenignMuPdfWarning,
  openMuPdfFromBytes,
  runAnchorGuidedStructureExtraction,
} from './anchorGuidedMupdf';
import { isActiveStudyTopic } from './topicEngine';
import type { PageTextSample, TopicSection } from '../types/vade';

test('evaluateOutlineQuality rejects degenerate, bare-numeric, partial, or missing outlines', () => {
  const sparseTwo: TopicSection[] = [
    {
      id: 't1',
      bookId: 'b1',
      title: 'Cover',
      startPage: 1,
      endPage: 4,
      pageCount: 4,
      depth: 0,
      excluded: true,
      status: 'unread',
      readCount: 0,
    },
    {
      id: 't2',
      bookId: 'b1',
      title: 'Entire Book Body',
      startPage: 5,
      endPage: 450,
      pageCount: 446,
      depth: 0,
      excluded: false,
      status: 'unread',
      readCount: 0,
    },
  ];
  assert.equal(evaluateOutlineQuality(sparseTwo, 450).usable, false);

  const allSamePage: TopicSection[] = [1, 2, 3, 4].map((i) => ({
    id: `s_${i}`,
    bookId: 'b1',
    title: `Chapter ${i}`,
    startPage: 1,
    endPage: 1,
    pageCount: 1,
    depth: 0,
    excluded: false,
    status: 'unread',
    readCount: 0,
  }));
  assert.equal(evaluateOutlineQuality(allSamePage, 300).usable, false);

  // Bare numeric shells without real descriptive titles
  const bareNumbers: TopicSection[] = [1, 2, 3, 4, 5].map((i) => ({
    id: `bn_${i}`,
    bookId: 'b1',
    title: `${i}`,
    startPage: i * 10,
    endPage: i * 10 + 9,
    pageCount: 10,
    depth: 0,
    excluded: false,
    status: 'unread',
    readCount: 0,
  }));
  assert.equal(evaluateOutlineQuality(bareNumbers, 200).usable, false);

  // Partial outline that stops at page 60 out of 320 pages
  const partialOutline: TopicSection[] = [1, 2, 3, 4, 5, 6].map((i) => ({
    id: `p_${i}`,
    bookId: 'b1',
    title: `Chapter ${i}: Cardiology Topic`,
    startPage: i * 10,
    endPage: i === 6 ? 320 : i * 10 + 9,
    pageCount: i === 6 ? 261 : 10,
    depth: 0,
    excluded: false,
    status: 'unread',
    readCount: 0,
  }));
  assert.equal(evaluateOutlineQuality(partialOutline, 320).usable, false);

  const goodOutline: TopicSection[] = Array.from({ length: 8 }, (_, idx) => ({
    id: `g_${idx}`,
    bookId: 'b1',
    title: `Chapter ${idx + 1}: Clinical Topic`,
    startPage: idx * 20 + 10,
    endPage: idx * 20 + 29,
    pageCount: 20,
    depth: 0,
    excluded: false,
    status: 'unread',
    readCount: 0,
  }));
  assert.equal(evaluateOutlineQuality(goodOutline, 200).usable, true);
});

test('isPrintedTocPageCandidate detects front-matter Contents & continuation pages while rejecting Index pages', () => {
  const tocPage1: PageTextSample = {
    pageNumber: 5,
    text: [
      'Table of Contents',
      'Preface ............ iii',
      '1. Airway Management ............ 1',
      '2. Thoracic Anesthesia .......... 24',
      '3. Shock Resuscitation .......... 58',
    ].join('\n'),
    wordCount: 22,
  };
  assert.equal(isPrintedTocPageCandidate(tocPage1, 400), true);

  const tocContinuation: PageTextSample = {
    pageNumber: 6,
    text: [
      '4. Obstetric Anesthesia .......... 92',
      '5. Pediatric Resuscitation ....... 130',
      '6. Regional Blocks ............... 164',
    ].join('\n'),
    wordCount: 16,
  };
  assert.equal(
    isPrintedTocPageCandidate(tocContinuation, 400, { previousWasToc: true }),
    true
  );

  const backIndex: PageTextSample = {
    pageNumber: 390,
    text: 'Index\nAirway, 12, 18, 44\nPropofol, 22, 24, 99\nSugammadex, 35, 38, 110',
    wordCount: 18,
  };
  assert.equal(isPrintedTocPageCandidate(backIndex, 400), false);
});

test('extractColumnOrderedLines separates two-column printed Contents without horizontal row interleaving', () => {
  const layout: StructuredPageLayout = {
    pageNumber: 4,
    pageWidth: 600,
    pageHeight: 800,
    spans: [
      { text: 'TABLE OF CONTENTS', x0: 210, y0: 40, x1: 390, y1: 58, fontSize: 16, isBold: true },
      // Row 1 Left vs Right
      { text: '1. Anemia, Chronic', x0: 45, y0: 100, x1: 200, y1: 112, fontSize: 10, isBold: false },
      { text: '1', x0: 260, y0: 100, x1: 270, y1: 112, fontSize: 10, isBold: false },
      { text: '5. Anaphylaxis', x0: 325, y0: 100, x1: 450, y1: 112, fontSize: 10, isBold: false },
      { text: '42', x0: 540, y0: 100, x1: 556, y1: 112, fontSize: 10, isBold: false },
      // Row 2 Left vs Right
      { text: '2. Abruptio Placentae', x0: 45, y0: 120, x1: 200, y1: 132, fontSize: 10, isBold: false },
      { text: '12', x0: 256, y0: 120, x1: 270, y1: 132, fontSize: 10, isBold: false },
      { text: '6. Angina, Stable', x0: 325, y0: 120, x1: 450, y1: 132, fontSize: 10, isBold: false },
      { text: '55', x0: 540, y0: 120, x1: 556, y1: 132, fontSize: 10, isBold: false },
      // Row 3 Left vs Right
      { text: '3. Acidosis, Lactic', x0: 45, y0: 140, x1: 200, y1: 152, fontSize: 10, isBold: false },
      { text: '22', x0: 256, y0: 140, x1: 270, y1: 152, fontSize: 10, isBold: false },
      { text: '7. Asthma, Acute', x0: 325, y0: 140, x1: 450, y1: 152, fontSize: 10, isBold: false },
      { text: '68', x0: 540, y0: 140, x1: 556, y1: 152, fontSize: 10, isBold: false },
      // Row 4 Left vs Right
      { text: '4. Adrenal Crisis', x0: 45, y0: 160, x1: 200, y1: 172, fontSize: 10, isBold: false },
      { text: '31', x0: 256, y0: 160, x1: 270, y1: 172, fontSize: 10, isBold: false },
      { text: '8. Atrial Fibrillation', x0: 325, y0: 160, x1: 460, y1: 172, fontSize: 10, isBold: false },
      { text: '79', x0: 540, y0: 160, x1: 556, y1: 172, fontSize: 10, isBold: false },
    ],
  };

  const ordered = extractColumnOrderedLines(layout);
  assert.equal(ordered.columnCount, 2);

  const parsed = parsePrintedTocFromPositionedLines(ordered.lines);
  assert.equal(parsed.length, 8);
  assert.deepEqual(
    parsed.map((p) => [p.title, p.printedPage]),
    [
      ['1. Anemia, Chronic', 1],
      ['2. Abruptio Placentae', 12],
      ['3. Acidosis, Lactic', 22],
      ['4. Adrenal Crisis', 31],
      ['5. Anaphylaxis', 42],
      ['6. Angina, Stable', 55],
      ['7. Asthma, Acute', 68],
      ['8. Atrial Fibrillation', 79],
    ]
  );
});

test('parsePrintedTocFromPositionedLines + detectPrintedPageOffset handle leaders, links, and nested indentation', () => {
  const entries = parsePrintedTocFromPositionedLines([
    { text: 'Contents', x: 72 },
    { text: 'Preface ........ iii', x: 72 },
    { text: 'Part I: Core Foundations', x: 72 },
    { text: '1. Airway Management ........ 1', x: 92, targetPdfPage: 19 },
    { text: '1.1 Difficult Intubation .... 6', x: 112, targetPdfPage: 24 },
    { text: '2. Mechanical Ventilation .... 18', x: 92, targetPdfPage: 36 },
  ]);

  assert.equal(entries.length, 4);
  assert.equal(entries[0].title, 'Part I: Core Foundations');
  assert.equal(entries[0].depth, 0);
  assert.equal(entries[1].title, '1. Airway Management');
  assert.equal(entries[1].printedPage, 1);
  assert.equal(entries[1].depth, 1);

  // Signal 1: Page labels
  const labelOffset = detectPrintedPageOffset({
    entries,
    totalPages: 250,
    pageLabels: [...Array.from({ length: 18 }, (_, i) => `r${i}`), '1', '2', '3'],
  });
  assert.equal(labelOffset.printedPage1PdfPage, 19);
  assert.equal(labelOffset.pageOffset, 18);
  assert.equal(labelOffset.confidence, 'high');

  // Signal 2: Clickable links when page labels are absent
  const linkOffset = detectPrintedPageOffset({
    entries,
    totalPages: 250,
    pageLabels: null,
  });
  assert.equal(linkOffset.printedPage1PdfPage, 19);
  assert.equal(linkOffset.pageOffset, 18);
  assert.equal(linkOffset.confidence, 'high');

  // Convert into collapsible TopicSection tree
  const built = buildTopicsFromParsedToc('book_toc', entries, 250, linkOffset.pageOffset);
  const leaves = built.topics.filter(isActiveStudyTopic);
  const containers = built.topics.filter((t) => !t.excluded && Boolean(t.isContainerNode));
  assert.equal(containers.length, 2); // Part I & 1. Airway Management (which wraps 1.1)
  assert.equal(leaves.length, 2); // 1.1 Difficult Intubation & 2. Mechanical Ventilation
  assert.equal(leaves[0].startPage, 24);
  assert.equal(leaves[1].startPage, 36);
});

test('anchorGuidePrintedTocEntries locks offset via bold body headings and snaps local drift', async () => {
  const entries = parsePlainTextToc(
    [
      '1. Malignant Hyperthermia ........ 1',
      '2. Local Anesthetic Toxicity ..... 10',
      '3. Obstetric Hemorrhage .......... 20',
    ].join('\n')
  );

  // Real PDF starts Printed p.1 at PDF p. 11 (offset = 10), and Ch 3 shifted +1 to PDF p. 31
  const layouts = new Map<number, StructuredPageLayout>([
    [
      11,
      {
        pageNumber: 11,
        pageWidth: 600,
        pageHeight: 800,
        spans: [
          { text: 'Chapter 1', x0: 60, y0: 60, x1: 150, y1: 78, fontSize: 14, isBold: true },
          { text: 'Malignant Hyperthermia', x0: 60, y0: 84, x1: 310, y1: 106, fontSize: 18, isBold: true },
          { text: 'Body paragraph prose explaining clinical presentation.', x0: 60, y0: 140, x1: 420, y1: 152, fontSize: 10, isBold: false },
        ],
      },
    ],
    [
      20,
      {
        pageNumber: 20,
        pageWidth: 600,
        pageHeight: 800,
        spans: [
          { text: 'Chapter 2: Local Anesthetic Toxicity', x0: 60, y0: 70, x1: 340, y1: 90, fontSize: 16, isBold: true },
        ],
      },
    ],
    [
      31,
      {
        pageNumber: 31,
        pageWidth: 600,
        pageHeight: 800,
        spans: [
          { text: 'Chapter 3: Obstetric Hemorrhage', x0: 60, y0: 70, x1: 330, y1: 90, fontSize: 16, isBold: true },
        ],
      },
    ],
  ]);

  const guided = await anchorGuidePrintedTocEntries({
    entries,
    totalPages: 50,
    tocLastPdfPage: 4,
    initialOffsetDetection: {
      printedPage1PdfPage: 1,
      pageOffset: 0,
      confidence: 'low',
      sourceLabel: 'Default 1:1',
    },
    loadPageLayout: async (p) => layouts.get(p) ?? null,
  });

  assert.equal(guided.offsetDetection.pageOffset, 10);
  assert.equal(guided.offsetDetection.printedPage1PdfPage, 11);
  assert.equal(guided.offsetDetection.confidence, 'high');
  assert.equal(guided.verifiedAnchorCount, 3);
  // Ch 3 snapped cleanly from printed 20+10=30 to bold heading on PDF p. 31
  assert.equal(guided.entries[2].resolvedPdfPage, 31);
});

test('extractAnchorGuidedBodyHeadings discovers body-only chapter hierarchy and filters repeating running headers', async () => {
  const layouts = new Map<number, StructuredPageLayout>();
  for (let p = 1; p <= 12; p++) {
    const spans: StructuredPageLayout['spans'] = [
      // Repeating top running header on every page — must be suppressed!
      { text: 'CLINICAL ANESTHESIA HANDBOOK', x0: 60, y0: 25, x1: 280, y1: 36, fontSize: 9, isBold: true },
      { text: 'Standard prose body text covering physiology and monitoring across multiple lines.', x0: 60, y0: 220, x1: 500, y1: 234, fontSize: 10, isBold: false },
    ];
    if (p === 2) {
      spans.push({ text: 'SECTION I: AIRWAY AND VENTILATION', x0: 60, y0: 90, x1: 420, y1: 112, fontSize: 20, isBold: true });
    }
    if (p === 3) {
      spans.push({ text: 'Chapter 1', x0: 60, y0: 80, x1: 160, y1: 96, fontSize: 13, isBold: true });
      spans.push({ text: 'Preoperative Assessment', x0: 60, y0: 102, x1: 310, y1: 122, fontSize: 16, isBold: true });
    }
    if (p === 7) {
      spans.push({ text: 'Chapter 2', x0: 60, y0: 80, x1: 160, y1: 96, fontSize: 13, isBold: true });
      spans.push({ text: 'Rapid Sequence Induction', x0: 60, y0: 102, x1: 320, y1: 122, fontSize: 16, isBold: true });
    }
    layouts.set(p, { pageNumber: p, pageWidth: 600, pageHeight: 800, spans });
  }

  const res = await extractAnchorGuidedBodyHeadings({
    pageCount: 12,
    loadPageLayout: async (p) => layouts.get(p) ?? null,
  });

  assert.equal(res.headingCount, 3);
  assert.equal(res.outlineNodes.length, 1);
  assert.equal(res.outlineNodes[0].title, 'SECTION I: AIRWAY AND VENTILATION');
  assert.equal(res.outlineNodes[0].children.length, 2);
  assert.equal(res.outlineNodes[0].children[0].title, 'Chapter 1: Preoperative Assessment');
  assert.equal(res.outlineNodes[0].children[0].pageNumber, 3);
  assert.equal(res.outlineNodes[0].children[1].title, 'Chapter 2: Rapid Sequence Induction');
  assert.equal(res.outlineNodes[0].children[1].pageNumber, 7);
});

test('real MuPDF WASM end-to-end Anchor-Guided extraction parses two-column printed Contents + body offset', async () => {
  const pdf = await PDFDocument.create();
  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  // Page 1: Cover
  const cover = pdf.addPage([600, 800]);
  cover.drawText('CLINICAL REFERENCE', { x: 160, y: 500, size: 22, font: fontBold });

  // Page 2: Two-Column Printed Table of Contents (Printed p.1 -> PDF p.4, offset = 3)
  const tocPage = pdf.addPage([600, 800]);
  tocPage.drawText('TABLE OF CONTENTS', { x: 200, y: 740, size: 16, font: fontBold });
  // Left Column
  tocPage.drawText('1. Anemia, Chronic .......... 1', { x: 48, y: 680, size: 10, font: fontRegular });
  tocPage.drawText('2. Acidosis, Lactic ......... 2', { x: 48, y: 658, size: 10, font: fontRegular });
  tocPage.drawText('3. Acromegaly ............... 3', { x: 48, y: 636, size: 10, font: fontRegular });
  tocPage.drawText('4. Addison Disease .......... 4', { x: 48, y: 614, size: 10, font: fontRegular });
  // Right Column
  tocPage.drawText('5. Alcohol Abuse ............ 5', { x: 325, y: 680, size: 10, font: fontRegular });
  tocPage.drawText('6. Anaphylaxis .............. 6', { x: 325, y: 658, size: 10, font: fontRegular });
  tocPage.drawText('7. Angina, Stable ........... 7', { x: 325, y: 636, size: 10, font: fontRegular });
  tocPage.drawText('8. Asthma, Acute ............ 8', { x: 325, y: 614, size: 10, font: fontRegular });

  // Page 3: Preface
  const pref = pdf.addPage([600, 800]);
  pref.drawText('Preface', { x: 72, y: 720, size: 16, font: fontBold });

  // Pages 4..11: Body Chapters (Printed p.1..8 = PDF p.4..11, offset = 3)
  const titles = [
    '1. Anemia, Chronic',
    '2. Acidosis, Lactic',
    '3. Acromegaly',
    '4. Addison Disease',
    '5. Alcohol Abuse',
    '6. Anaphylaxis',
    '7. Angina, Stable',
    '8. Asthma, Acute',
  ];
  for (const t of titles) {
    const p = pdf.addPage([600, 800]);
    p.drawText(t, { x: 72, y: 720, size: 18, font: fontBold });
    p.drawText('Detailed pathophysiology and clinical management guidelines for acute care.', {
      x: 72,
      y: 680,
      size: 11,
      font: fontRegular,
    });
  }

  const bytes = await pdf.save();
  const muDoc = await openMuPdfFromBytes(bytes);
  try {
    const res = await runAnchorGuidedStructureExtraction({
      bookId: 'mupdf_sample',
      totalPages: muDoc.numPages,
      engineUsed: 'mupdf_wasm',
      loadPageLayout: async (p) => muDoc.loadStructuredPage(p),
    });

    assert.equal(res.engineUsed, 'mupdf_wasm');
    assert.equal(res.usedPrintedToc, true);
    assert.equal(res.tocColumnCount, 2);
    assert.equal(res.offsetDetection?.pageOffset, 3);
    assert.equal(res.offsetDetection?.printedPage1PdfPage, 4);
    const active = res.topics.filter(isActiveStudyTopic);
    assert.equal(active.length, 8);
    assert.equal(active[0].title, '1. Anemia, Chronic');
    assert.equal(active[0].startPage, 4);
    assert.equal(active[7].title, '8. Asthma, Acute');
    assert.equal(active[7].startPage, 11);
  } finally {
    muDoc.destroy();
  }
});

test('buildTopicTreeFromDraftRows builds collapsible parent-child hierarchy with exact user page bounds', () => {
  const { topics, coreStartPage, coreEndPage } = buildTopicTreeFromDraftRows(
    'draft_book',
    [
      { id: 'r1', title: 'Preface', startPage: 2, endPage: 6, depth: 0, excluded: false },
      { id: 'r2', title: 'Part I: Physiology', startPage: 15, endPage: 45, depth: 0, excluded: false },
      { id: 'r3', title: 'Respiratory Mechanics', startPage: 15, endPage: 28, depth: 1, excluded: false },
      { id: 'r4', title: 'Gas Exchange', startPage: 29, endPage: 45, depth: 1, excluded: false },
    ],
    100
  );

  assert.equal(topics[0].excluded, true); // Preface auto-quarantined
  const part = topics[1];
  assert.equal(part.isContainerNode, true);
  assert.equal(part.hasChildren, true);
  assert.equal(topics[2].parentId, part.id);
  assert.equal(topics[3].parentId, part.id);
  assert.equal(coreStartPage, 15);
  assert.equal(coreEndPage, 45);
});

test('printedTocParser preserves 4+ levels of nested TOC hierarchy beyond depth 2', () => {
  assert.ok(MAX_TOC_NESTING_DEPTH >= 5);

  const plain = parsePlainTextToc(
    [
      'Part I: Foundations ........ 1',
      '  Chapter 1: Monitoring ........ 1',
      '    1.1 Hemodynamics ........ 3',
      '      1.1.1 Arterial Line ........ 5',
      '        1.1.1.1 Radial Cannulation ........ 7',
    ].join('\n')
  );
  assert.equal(plain.length, 5);
  assert.deepEqual(
    plain.map((e) => e.depth),
    [0, 1, 2, 3, 4]
  );

  const positioned = parsePrintedTocFromPositionedLines([
    { text: 'Part I: Foundations ........ 1', x: 40 },
    { text: 'Chapter 1: Monitoring ........ 1', x: 60 },
    { text: '1.1 Hemodynamics ........ 3', x: 80 },
    { text: '1.1.1 Arterial Line ........ 5', x: 100 },
    { text: '1.1.1.1 Radial Cannulation ........ 7', x: 120 },
  ]);
  assert.deepEqual(
    positioned.map((e) => e.depth),
    [0, 1, 2, 3, 4]
  );

  const built = buildTopicTreeFromDraftRows(
    'deep_draft',
    positioned.map((p, idx) => ({
      id: `d_${idx}`,
      title: p.title,
      startPage: p.printedPage,
      endPage: idx === 4 ? 12 : p.printedPage + 1,
      depth: p.depth,
      excluded: false,
    })),
    50
  );
  assert.deepEqual(
    built.topics.map((t) => t.depth),
    [0, 1, 2, 3, 4]
  );
  assert.equal(built.topics[4].parentId, built.topics[3].id);
  assert.equal(built.topics[3].parentId, built.topics[2].id);
  assert.equal(built.topics[2].parentId, built.topics[1].id);
});

test('isBenignMuPdfWarning suppresses MuPDF bogus-font and repeated-warning stderr messages', () => {
  assert.equal(
    isBenignMuPdfWarning('warning: bogus font (MPDGOM+AdvOT2bda31c3.B) ascent/descent values (0 / -209)'),
    true
  );
  assert.equal(isBenignMuPdfWarning('warning: ... repeated 3 times...'), true);
  assert.equal(isBenignMuPdfWarning('... repeated 5 times...'), true);
  assert.equal(isBenignMuPdfWarning('bogus font (MMDGFP+AdvOT2bda31c3.B) ascent/descent values (0 / -209)'), true);
  assert.equal(isBenignMuPdfWarning('error: cannot open document'), false);
  assert.equal(isBenignMuPdfWarning(''), false);
});
