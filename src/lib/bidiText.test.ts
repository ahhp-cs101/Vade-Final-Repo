import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTextDirection,
  isRtlDominant,
  normalizeArabicDigits,
  normalizeArabicForSearch,
  normalizeArabicPresentationForms,
  orderRowSpansForReading,
  splitTextByBidiScript,
  splitTextByBidiScriptWithOffsets,
} from './bidiText';
import { normalizeSearchToken, tokenizeForSearchIndex } from './textTokenizer';
import { sanitizeFtsToken } from './nativeSqliteBackend';
import { resolveVoiceForBidiSegment } from './hybridSpeechEngine';
import {
  buildReflowBlocksFromPositionedPage,
  extractStructuredTableDataFromSpans,
  type PositionedSpan,
} from './pdfReflowEngine';
import { computeBionicSplit, isReadableWordToken } from './bionicReading';
import {
  buildPageSpeechChunks,
  normalizeClinicalTextForSpeech,
} from './clinicalSpeechNormalizer';
import { buildReadingOrderWords } from './pdfWordSelection';

test('Arabic normalization unifies presentation forms, diacritics, alef/ya/ta-marbuta variants, and digits', () => {
  // Arabic Presentation Form "م" + diacritics + variant alefs + ta marbuta + Arabic-Indic digits
  assert.equal(normalizeArabicPresentationForms('\uFEE3\uFEA4\uFEE4\uFEAA'), 'محمد');
  assert.equal(normalizeArabicDigits('جرعة ٢٥٠ ملغ أو ۵۰'), 'جرعة 250 ملغ أو 50');
  assert.equal(normalizeArabicForSearch('الإِنْعَاشُ القَلْبِيُّ'), 'الانعا' + 'ش القلبي');
  assert.equal(normalizeArabicForSearch('أحمد'), normalizeArabicForSearch('احمد'));
  assert.equal(normalizeArabicForSearch('العناية المركزة'), normalizeArabicForSearch('العنايه المركزه'));
});

test('isRtlDominant and getTextDirection distinguish Arabic, English, and bilingual lines', () => {
  assert.equal(isRtlDominant('Anaesthetic considerations for obesity'), false);
  assert.equal(getTextDirection('Anaesthetic considerations'), 'ltr');
  assert.equal(isRtlDominant('مضاعفات التخدير العام في مرضى السمنة'), true);
  assert.equal(getTextDirection('مضاعفات التخدير العام'), 'rtl');
  // Arabic-dominant bilingual line
  assert.equal(getTextDirection('يعطى دواء Propofol بجرعة 2 mg/kg وريدياً'), true ? 'rtl' : 'ltr');
  // English-dominant bilingual line with short Arabic gloss
  assert.equal(getTextDirection('Propofol (بروبوفول) is a rapid IV anesthetic induction agent'), 'ltr');
});

test('orderRowSpansForReading orders Arabic lines right-to-left while preserving embedded LTR runs', () => {
  // Visually left-to-right coordinates for: "يعطى" (right) + "2" "mg/kg" (middle LTR run) + "وريدياً" (left)
  const spans: PositionedSpan[] = [
    { str: 'وريدياً', x: 60, y: 700, width: 42, height: 10, fontSize: 10 },
    { str: '2', x: 140, y: 700, width: 8, height: 10, fontSize: 10 },
    { str: 'mg/kg', x: 152, y: 700, width: 32, height: 10, fontSize: 10 },
    { str: 'يعطى', x: 220, y: 700, width: 36, height: 10, fontSize: 10 },
  ];

  const ordered = orderRowSpansForReading(spans);
  assert.equal(ordered.isRtl, true);
  assert.deepEqual(
    ordered.spans.map((s) => s.str),
    ['يعطى', '2', 'mg/kg', 'وريدياً']
  );

  // Pure LTR stays strictly ascending x
  const ltrSpans: PositionedSpan[] = [
    { str: 'kg', x: 100, y: 700, width: 14, height: 10, fontSize: 10 },
    { str: 'Dose', x: 50, y: 700, width: 28, height: 10, fontSize: 10 },
  ];
  const ltrOrdered = orderRowSpansForReading(ltrSpans);
  assert.equal(ltrOrdered.isRtl, false);
  assert.deepEqual(
    ltrOrdered.spans.map((s) => s.str),
    ['Dose', 'kg']
  );
});

test('search tokenizer and FTS5 sanitizer index Arabic + English bilingual text cleanly', () => {
  const tokens = tokenizeForSearchIndex('التخديرُ العام في Anaesthesia مع دواء الإبينيفرين');
  assert.ok(tokens.includes(normalizeArabicForSearch('التخدير')));
  assert.ok(tokens.includes(normalizeArabicForSearch('العام')));
  assert.ok(tokens.includes(normalizeArabicForSearch('الابينيفرين')));
  assert.ok(tokens.includes('anesth') || tokens.includes('anesthesia'));
  // Stop words filtered out
  assert.equal(tokens.includes('في'), false);
  assert.equal(tokens.includes('مع'), false);

  assert.equal(normalizeSearchToken('التَّخْدِير'), normalizeSearchToken('التخدير'));
  assert.equal(sanitizeFtsToken('التخديرُ'), normalizeArabicForSearch('التخدير'));
  assert.equal(sanitizeFtsToken('Propofol-20'), 'propofol20');
});

test('bilingual TTS splitting and automatic Arabic/English voice selection work seamlessly', () => {
  assert.deepEqual(splitTextByBidiScript('Give propofol 2 mg/kg IV.'), [
    { text: 'Give propofol 2 mg/kg IV.', lang: 'en' },
  ]);
  assert.deepEqual(splitTextByBidiScript('يعطى دواء البروبوفول بجرعة مناسبة'), [
    { text: 'يعطى دواء البروبوفول بجرعة مناسبة', lang: 'ar' },
  ]);

  const mixed = splitTextByBidiScript('يعطى دواء Propofol بجرعة 2 mg/kg وريدياً');
  assert.deepEqual(mixed, [
    { text: 'يعطى دواء', lang: 'ar' },
    { text: 'Propofol', lang: 'en' },
    { text: 'بجرعة', lang: 'ar' },
    { text: '2 mg/kg', lang: 'en' },
    { text: 'وريدياً', lang: 'ar' },
  ]);

  const voices = [
    { name: 'English US', lang: 'en-US', voiceURI: 'en-us-1', localService: true },
    { name: 'Arabic SA', lang: 'ar-SA', voiceURI: 'ar-sa-1', localService: true },
  ];
  assert.equal(resolveVoiceForBidiSegment(voices, 'ar', 'en-us-1', 'en-US').voice?.voiceURI, 'ar-sa-1');
  assert.equal(resolveVoiceForBidiSegment(voices, 'en', 'en-us-1', 'en-US').voice?.voiceURI, 'en-us-1');
  assert.equal(resolveVoiceForBidiSegment([voices[0]], 'ar', 'en-us-1', 'en-US').lang, 'ar-SA');
});

test('PDF reflow marks Arabic blocks and Arabic tables as dir=rtl while keeping English blocks LTR', () => {
  const page = {
    pageNumber: 5,
    pageWidth: 595,
    pageHeight: 842,
    spans: [
      // Arabic line laid out visually across the page
      { str: 'الوريدي', x: 110, y: 740, width: 42, height: 11, fontSize: 11, fontName: 'Arial' },
      { str: 'Propofol', x: 162, y: 740, width: 46, height: 11, fontSize: 11, fontName: 'Arial' },
      { str: 'يستخدم عقار', x: 220, y: 740, width: 70, height: 11, fontSize: 11, fontName: 'Arial' },
      // English paragraph below
      { str: 'Indications include rapid sequence induction in hemodynamically stable adults.', x: 60, y: 690, width: 340, height: 11, fontSize: 11, fontName: 'Times-Roman' },
    ],
  };

  const blocks = buildReflowBlocksFromPositionedPage(page);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].dir, 'rtl');
  assert.equal(blocks[0].text, 'يستخدم عقار Propofol الوريدي');
  assert.equal(blocks[1].dir, undefined);

  const tableSpans: PositionedSpan[] = [
    { str: 'الدواء', x: 320, y: 600, width: 40, height: 10, fontSize: 10, fontName: 'Arial-Bold' },
    { str: 'الجرعة', x: 180, y: 600, width: 42, height: 10, fontSize: 10, fontName: 'Arial-Bold' },
    { str: 'بروبوفول', x: 320, y: 580, width: 48, height: 10, fontSize: 10, fontName: 'Arial' },
    { str: '2 mg/kg', x: 180, y: 580, width: 44, height: 10, fontSize: 10, fontName: 'Arial' },
    { str: 'كيتامين', x: 320, y: 560, width: 44, height: 10, fontSize: 10, fontName: 'Arial' },
    { str: '1.5 mg/kg', x: 180, y: 560, width: 48, height: 10, fontSize: 10, fontName: 'Arial' },
  ];
  const table = extractStructuredTableDataFromSpans(tableSpans, { x1: 150, y1: 545, x2: 390, y2: 615 });
  assert.ok(table);
  assert.equal(table.dir, 'rtl');
});

test('bilingual Arabic + English TTS keeps all Arabic words, normalizes presentation forms, and splits glued scripts', () => {
  // Arabic tokens must be recognized as readable words and never split mid-glyph by bionic reading
  assert.equal(isReadableWordToken('التخدير'), true);
  assert.equal(isReadableWordToken('بروبوفول'), true);
  const arSplit = computeBionicSplit('بروبوفول', 'strong');
  assert.equal(arSplit.isReadable, true);
  assert.equal(arSplit.segments.length, 1);
  assert.equal(arSplit.segments[0].prefix, '');
  assert.equal(arSplit.segments[0].suffix, 'بروبوفول');

  // PDF Arabic presentation forms must normalize to logical Unicode before speech
  assert.equal(normalizeClinicalTextForSpeech('\uFEE3\uFEA4\uFEE4\uFEAA'), 'محمد');

  // Glued mixed-script tokens without spaces must split across script boundaries
  const glued = splitTextByBidiScript('Propofol(بروبوفول)');
  assert.ok(glued.some((s) => s.lang === 'en' && s.text.includes('Propofol')));
  assert.ok(glued.some((s) => s.lang === 'ar' && s.text.includes('بروبوفول')));

  // buildPageSpeechChunks must preserve ALL Arabic AND English words and split on Arabic question mark
  const rawWords = [
    'ما',
    'هي',
    'جرعة',
    'Propofol؟',
    'يعطى',
    'دواء',
    'Propofol',
    'بجرعة',
    '2',
    'mg/kg',
    'وريدياً',
  ];
  const tokens = rawWords.map((text, idx) => ({
    index: idx,
    text,
    blockIndex: 0,
    top: 100,
    left: 50 + idx * 30,
    width: 24,
    height: 12,
    isHeaderOrFooter: false,
  }));
  const chunks = buildPageSpeechChunks(1, tokens);
  assert.ok(chunks.length >= 2, 'Arabic question mark ؟ should break the sentence into separate chunks');
  const joinedSpoken = chunks.map((c) => c.spokenText).join(' ');
  const joinedDisplay = chunks.map((c) => c.displayText).join(' ');
  for (const arWord of ['ما', 'هي', 'جرعة', 'يعطى', 'دواء', 'بجرعة', 'وريدياً']) {
    assert.ok(joinedSpoken.includes(arWord), `Expected Arabic word "${arWord}" to be preserved in spokenText`);
    assert.ok(joinedDisplay.includes(arWord), `Expected Arabic word "${arWord}" to be preserved in displayText`);
  }
  assert.ok(joinedSpoken.includes('Propofol'));
  assert.ok(joinedSpoken.includes('milligrams per kilogram'));
});

test('mixed RTL/LTR ordering keeps embedded phrases intact and TTS offsets stay exact without voice ping-pong', () => {
  // Neutral connectors ("-", ",", "/") bridging LTR tokens inside an RTL line must not reverse the English phrase
  const spans: PositionedSpan[] = [
    { str: 'وريدياً', x: 40, y: 700, width: 38, height: 10, fontSize: 10 },
    { str: 'Propofol', x: 96, y: 700, width: 42, height: 10, fontSize: 10 },
    { str: '-', x: 142, y: 700, width: 6, height: 10, fontSize: 10 },
    { str: '2', x: 152, y: 700, width: 8, height: 10, fontSize: 10 },
    { str: 'mg/kg', x: 164, y: 700, width: 30, height: 10, fontSize: 10 },
    { str: 'يعطى', x: 210, y: 700, width: 32, height: 10, fontSize: 10 },
  ];
  const ordered = orderRowSpansForReading(spans);
  assert.equal(ordered.isRtl, true);
  assert.deepEqual(
    ordered.spans.map((s) => s.str),
    ['يعطى', 'Propofol', '-', '2', 'mg/kg', 'وريدياً']
  );

  // Page View word reading order must follow RTL + embedded LTR runs (not raw left-to-right x1)
  const pdfWords = buildReadingOrderWords(
    [
      { str: 'وريدياً', x1: 40, y1: 690, x2: 78, y2: 702 },
      { str: 'Propofol', x1: 96, y1: 690, x2: 138, y2: 702 },
      { str: '2', x1: 146, y1: 690, x2: 154, y2: 702 },
      { str: 'mg/kg', x1: 160, y1: 690, x2: 192, y2: 702 },
      { str: 'يعطى', x1: 210, y1: 690, x2: 242, y2: 702 },
    ],
    595
  );
  assert.deepEqual(
    pdfWords.map((w) => w.text),
    ['يعطى', 'Propofol', '2', 'mg/kg', 'وريدياً']
  );

  // Exact-offset segmentation must stay monotonically increasing even with glued scripts
  const gluedSentence = 'يعطى Propofol(بروبوفول) أو Propofol بجرعة 2 mg/kg وريدياً';
  const offsetSegs = splitTextByBidiScriptWithOffsets(gluedSentence);
  assert.ok(offsetSegs.length >= 3);
  for (let i = 0; i < offsetSegs.length; i++) {
    const seg = offsetSegs[i];
    assert.ok(seg.start >= 0 && seg.end > seg.start && seg.end <= gluedSentence.length);
    if (i > 0) {
      assert.ok(seg.start >= offsetSegs[i - 1].end, 'Segment offsets must be strictly non-overlapping and monotonic');
    }
  }

  // If user selects an Arabic primary voice, English segments must still resolve an English voice
  const voices = [
    { name: 'English US', lang: 'en-US', voiceURI: 'en-us-1', localService: true },
    { name: 'Arabic SA', lang: 'ar-SA', voiceURI: 'ar-sa-1', localService: true },
  ];
  assert.equal(resolveVoiceForBidiSegment(voices, 'en', 'ar-sa-1', 'en-US').voice?.voiceURI, 'en-us-1');
  assert.equal(resolveVoiceForBidiSegment(voices, 'ar', 'ar-sa-1', 'en-US').voice?.voiceURI, 'ar-sa-1');
});

test('majority-Arabic mixed pages keep English-heavy lines, kerning pairs, tables, and highlights in RTL reading order', async () => {
  const { extractTextForPdfRects } = await import('./pdfTextExtract');

  // A wrapped line inside an Arabic paragraph where Latin chars outnumber Arabic chars
  const englishHeavyLine: PositionedSpan[] = [
    { str: 'مثبطات', x: 40, y: 700, width: 38, height: 10, fontSize: 10 },
    { str: 'Acetylcholinesterase', x: 90, y: 700, width: 108, height: 10, fontSize: 10 },
    { str: 'inhibitors', x: 204, y: 700, width: 48, height: 10, fontSize: 10 },
    { str: 'أو', x: 260, y: 700, width: 16, height: 10, fontSize: 10 },
  ];
  const withBaseRtl = orderRowSpansForReading(englishHeavyLine, { baseDir: 'rtl' });
  assert.equal(withBaseRtl.isRtl, true);
  assert.deepEqual(
    withBaseRtl.spans.map((s) => s.str),
    ['أو', 'Acetylcholinesterase', 'inhibitors', 'مثبطات']
  );

  // Pure-English lines stay strictly LTR even inside an RTL baseDir context
  const pureEnglish: PositionedSpan[] = [
    { str: 'inhibitors', x: 160, y: 680, width: 52, height: 10, fontSize: 10 },
    { str: 'Acetylcholinesterase', x: 40, y: 680, width: 112, height: 10, fontSize: 10 },
  ];
  const englishOrdered = orderRowSpansForReading(pureEnglish, { baseDir: 'rtl' });
  assert.equal(englishOrdered.isRtl, false);
  assert.deepEqual(
    englishOrdered.spans.map((s) => s.str),
    ['Acetylcholinesterase', 'inhibitors']
  );

  // Page View reading order on a majority-Arabic page must keep English-heavy line RTL
  // AND merge touching Arabic kerning fragments right-to-left without fusing Arabic+Latin
  const words = buildReadingOrderWords(
    [
      // Pure Arabic header line establishing majority-Arabic page context
      { str: 'التخدير العام وعلاج المضاعفات السريرية في غرفة العمليات الكبرى', x1: 80, y1: 760, x2: 380, y2: 772 },
      // English-heavy wrapped Arabic line (more Latin chars than Arabic chars)
      { str: 'مثبطات', x1: 40, y1: 720, x2: 78, y2: 732 },
      { str: 'Acetylcholinesterase', x1: 90, y1: 720, x2: 198, y2: 732 },
      { str: 'inhibitors', x1: 204, y1: 720, x2: 252, y2: 732 },
      { str: 'أو', x1: 260, y1: 720, x2: 276, y2: 732 },
      // Touching Arabic kerning pair (left="ير", right="تخد") -> logical "تخدير"
      { str: 'ير', x1: 100, y1: 690, x2: 114, y2: 702 },
      { str: 'تخد', x1: 114, y1: 690, x2: 136, y2: 702 },
      // Touching Latin+Arabic boundary must NOT fuse into one token
      { str: 'Propofol', x1: 40, y1: 660, x2: 80, y2: 672 },
      { str: 'يعطى', x1: 80, y1: 660, x2: 106, y2: 672 },
    ],
    595
  );
  const line720 = words.filter((w) => w.y1 === 720).map((w) => w.text);
  assert.deepEqual(line720, ['أو', 'Acetylcholinesterase', 'inhibitors', 'مثبطات']);
  const line690 = words.filter((w) => w.y1 === 690).map((w) => w.text);
  assert.deepEqual(line690, ['تخدير']);
  const line660 = words.filter((w) => w.y1 === 660).map((w) => w.text);
  assert.deepEqual(line660, ['يعطى', 'Propofol']);

  // Reflow preserves RTL reading order and embedded LTR inter-word spacing on majority-Arabic pages
  const reflowBlocks = buildReflowBlocksFromPositionedPage({
    pageNumber: 9,
    pageWidth: 595,
    pageHeight: 842,
    spans: [
      { str: 'التخدير العام وعلاج المضاعفات السريرية في المرضى البالغين', x: 100, y: 760, width: 320, height: 11, fontSize: 11, fontName: 'Arial' },
      { str: 'مثبطات', x: 40, y: 740, width: 38, height: 11, fontSize: 11, fontName: 'Arial' },
      { str: 'Acetylcholinesterase', x: 90, y: 740, width: 108, height: 11, fontSize: 11, fontName: 'Arial' },
      { str: 'inhibitors', x: 204, y: 740, width: 48, height: 11, fontSize: 11, fontName: 'Arial' },
      { str: 'أو', x: 260, y: 740, width: 16, height: 11, fontSize: 11, fontName: 'Arial' },
    ],
  });
  assert.ok(reflowBlocks.length >= 1);
  assert.ok(reflowBlocks.every((b) => b.dir === 'rtl'));
  assert.ok(reflowBlocks.some((b) => b.text.includes('أو Acetylcholinesterase inhibitors مثبطات')));

  // RTL table emits rightmost column first so <table dir="rtl"> and TTS both read right-to-left
  const tableSpans: PositionedSpan[] = [
    { str: 'الدواء', x: 320, y: 600, width: 40, height: 10, fontSize: 10, fontName: 'Arial-Bold' },
    { str: 'الجرعة', x: 180, y: 600, width: 42, height: 10, fontSize: 10, fontName: 'Arial-Bold' },
    { str: 'بروبوفول', x: 320, y: 580, width: 48, height: 10, fontSize: 10, fontName: 'Arial' },
    { str: '2 mg/kg', x: 180, y: 580, width: 44, height: 10, fontSize: 10, fontName: 'Arial' },
    { str: 'كيتامين', x: 320, y: 560, width: 44, height: 10, fontSize: 10, fontName: 'Arial' },
    { str: '1.5 mg/kg', x: 180, y: 560, width: 48, height: 10, fontSize: 10, fontName: 'Arial' },
  ];
  const rtlTable = extractStructuredTableDataFromSpans(tableSpans, { x1: 150, y1: 545, x2: 390, y2: 615 });
  assert.ok(rtlTable);
  assert.equal(rtlTable.dir, 'rtl');
  assert.deepEqual(
    rtlTable.headers.map((h) => h.text),
    ['الدواء', 'الجرعة']
  );
  assert.deepEqual(
    rtlTable.rows[0].map((c) => c.text),
    ['بروبوفول', '2 mg/kg']
  );

  // Highlight text extraction reads RTL mixed PDF items in logical right-to-left order
  const extracted = extractTextForPdfRects(
    [
      { str: 'وريدياً', x1: 40, y1: 700, x2: 78, y2: 712 },
      { str: 'Propofol', x1: 90, y1: 700, x2: 138, y2: 712 },
      { str: 'يعطى دواء', x1: 150, y1: 700, x2: 204, y2: 712 },
    ],
    [{ x1: 35, y1: 695, x2: 210, y2: 718 }]
  );
  assert.equal(extracted, 'يعطى دواء Propofol وريدياً');

  // End-to-end TTS chunks and BiDi segments preserve Arabic-first order
  const speechChunks = buildPageSpeechChunks(
    1,
    words
      .filter((w) => w.y1 === 720)
      .map((w, idx) => ({
        index: idx,
        text: w.text,
        blockIndex: 0,
        top: 100,
        left: w.x1,
        width: w.x2 - w.x1,
        height: w.y2 - w.y1,
        isHeaderOrFooter: false,
      }))
  );
  assert.equal(speechChunks.length, 1);
  const ttsSegs = splitTextByBidiScriptWithOffsets(speechChunks[0].spokenText);
  assert.deepEqual(
    ttsSegs.map((s) => ({ lang: s.lang, text: s.text })),
    [
      { lang: 'ar', text: 'أو' },
      { lang: 'en', text: 'Acetylcholinesterase inhibitors' },
      { lang: 'ar', text: 'مثبطات' },
    ]
  );
});

test('multi-word logical Arabic PDF.js spans, ellipsis separators, left-edge periods, and tanween near digits stay in logical RTL order', () => {
  // Multi-word logical Arabic PDF.js span must NOT reverse inside Page View
  const pageViewLine = buildReadingOrderWords(
    [
      { str: 'أيوة. أمال أنا بعرف إنها شغالة إزاي؟ من الـ', x1: 343.2, y1: 779.4, x2: 552.8, y2: 791 },
      { str: 'effect', x1: 307.8, y1: 779.4, x2: 339.8, y2: 791 },
      { str: 'بتاعها.', x1: 260, y1: 779.4, x2: 304, y2: 791 },
    ],
    595
  );
  assert.equal(
    pageViewLine.map((w) => w.text).join(' '),
    'أيوة. أمال أنا بعرف إنها شغالة إزاي؟ من الـ effect بتاعها.'
  );

  // Ellipsis ("...") between two English terms inside Arabic prose must preserve order
  const ellipsisWords = buildReadingOrderWords(
    [
      { str: 'خلي بالك إن منطقة الـ', x1: 412.5, y1: 520.4, x2: 534.8, y2: 532 },
      { str: 'SA node', x1: 360.9, y1: 520.4, x2: 409.1, y2: 532 },
      { str: '...', x1: 347.1, y1: 520.4, x2: 357.6, y2: 532 },
      { str: 'AV node', x1: 299.3, y1: 520.4, x2: 347.1, y2: 532 },
      { str: 'دي منطقة صغيرة', x1: 180, y1: 520.4, x2: 295.9, y2: 532 },
    ],
    595
  );
  assert.equal(
    ellipsisWords.map((w) => w.text).join(' '),
    'خلي بالك إن منطقة الـ SA node ... AV node دي منطقة صغيرة'
  );

  // Left-edge sentence-ending period on a wrapped LTR word inside an RTL document moves to the end
  const contLine = orderRowSpansForReading(
    [
      { str: 'wave', x: 505.4, y: 620, width: 29.4, height: 11, fontSize: 11 },
      { str: '.', x: 501.7, y: 620, width: 3.7, height: 11, fontSize: 11 },
    ],
    { baseDir: 'rtl' }
  );
  assert.deepEqual(
    contLine.spans.map((s) => s.str),
    ['wave', '.']
  );

  // Zero-width Arabic tanween must never attach onto an adjacent English number ("45")
  const tanweenLine = buildReadingOrderWords(
    [
      { str: 'ده الـ', x1: 527.9, y1: 753.4, x2: 552.7, y2: 765 },
      { str: 'axis of the P', x1: 453.9, y1: 753.4, x2: 524.6, y2: 765 },
      { str: ' ً', x1: 403.5, y1: 753.4, x2: 403.5, y2: 765 },
      { str: 'زاوية مثلا', x1: 404.1, y1: 753.4, x2: 450.5, y2: 765 },
      { str: 'positive 45', x1: 338.7, y1: 753.4, x2: 400.7, y2: 765 },
      { str: '، قصده بيها إن الـ', x1: 249.9, y1: 753.4, x2: 338.7, y2: 765 },
    ],
    595
  );
  assert.ok(!tanweenLine.some((w) => w.text.includes('45ً')), 'tanween must not attach to 45');
  assert.ok(tanweenLine.map((w) => w.text).join(' ').includes('positive 45'));
});
