import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBlocksFromIndexedText,
  convertOcrBoxesToPositionedPage,
  resolveOcrRuntimeSupport,
  type OcrDetectedBox,
} from './scannedPageOcr';

test('convertOcrBoxesToPositionedPage maps top-left canvas boxes into sorted bottom-left PDF coordinates', () => {
  const boxes: OcrDetectedBox[] = [
    { text: 'Second line bottom.', x: 100, y: 180, width: 420, height: 24 },
    { text: '   ', x: 10, y: 10, width: 30, height: 12 },
    { text: 'First  line   top.', x: 100, y: 60, width: 400, height: 28 },
  ];

  const positioned = convertOcrBoxesToPositionedPage(boxes, 1000, 1200, 500, 600, 14);
  assert.equal(positioned.pageNumber, 14);
  assert.equal(positioned.pageWidth, 500);
  assert.equal(positioned.pageHeight, 600);
  assert.equal(positioned.spans.length, 2);

  // Top line has higher PDF Y than bottom line
  const top = positioned.spans[0];
  const bottom = positioned.spans[1];
  assert.equal(top.str, 'First line top.');
  assert.equal(bottom.str, 'Second line bottom.');
  assert.ok(top.y > bottom.y);
  assert.equal(top.x, 50);
  assert.equal(top.width, 200);
  assert.equal(top.height, 14);
  // yPdf = 600 - (60 + 28) * 0.5 = 556
  assert.equal(top.y, 556);
});

test('buildBlocksFromIndexedText splits multi-paragraph OCR text into clean reflow blocks', () => {
  const blocks = buildBlocksFromIndexedText(
    7,
    'Clinical Pearl\n\nAdminister dantrolene 2.5 mg/kg IV immediately upon recognition.\n\nRepeat every 5 minutes until hypercapnia resolves.'
  );
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].kind, 'heading');
  assert.equal(blocks[0].text, 'Clinical Pearl');
  assert.equal(blocks[1].kind, 'paragraph');
  assert.match(blocks[1].text, /dantrolene 2\.5 mg\/kg/i);
  assert.equal(blocks[2].kind, 'paragraph');
});

test('buildBlocksFromIndexedText normalizes Arabic presentation forms, splits on ؟, and tags RTL blocks', () => {
  const longQuestion =
    'ما هي الجرعة الأولية المناسبة لدواء الباراسيتامول عند الأطفال الذين يعانون من ارتفاع الحرارة الحاد في قسم الطوارئ السريرية مع مراعاة الوزن الفعلي للمريض وتكرار الجرعة كل ست ساعات حسب الاستجابة؟';
  const followUp =
    'الجرعة المعتادة هي 10 إلى 15 mg/kg كل 6 ساعات مع عدم تجاوز الحد الأقصى اليومي الآمن للحفاظ على سلامة الكبد.';
  const raw = `ملاحظة سريرية مهمة\n${longQuestion}\n${followUp}`;

  const blocks = buildBlocksFromIndexedText(21, raw);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].kind, 'heading');
  assert.equal(blocks[0].dir, 'rtl');
  assert.equal(blocks[1].kind, 'paragraph');
  assert.equal(blocks[1].dir, 'rtl');
  assert.ok(blocks[1].text.endsWith('؟'));
  assert.equal(blocks[2].dir, 'rtl');
  assert.match(blocks[2].text, /10 إلى 15 mg\/kg/);

  // Presentation forms (isolated/final glyph codes) normalize to logical Unicode Arabic
  const pfBlocks = buildBlocksFromIndexedText(22, 'ﺍﻟﺘﺸﺨﻴﺺ ﺍﻟﺴﺮﻳﺮﻱ\n\nﻋﻼﺝ ﺣﺎﻟﺔ الطوارئ 2 mg/kg.');
  assert.equal(pfBlocks[0].text, 'التشخيص السريري');
  assert.equal(pfBlocks[0].dir, 'rtl');
  assert.equal(pfBlocks[1].dir, 'rtl');
  assert.match(pfBlocks[1].text, /علاج حالة الطوارئ 2 mg\/kg/);
});

test('resolveOcrRuntimeSupport resolves native bridge and local offline OCR for English', () => {
  const prevWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const prevWorker = Object.getOwnPropertyDescriptor(globalThis, 'Worker');
  try {
    Object.defineProperty(globalThis, 'Worker', { configurable: true, value: function MockWorker() {} });
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        Capacitor: {
          isNativePlatform: () => true,
          Plugins: { NativeOcr: { recognizePageImageText: async () => ({}) } },
        },
      },
    });
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { language: 'en-US' } });
    assert.equal(resolveOcrRuntimeSupport('eng'), 'native-bridge');
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        Capacitor: {
          isNativePlatform: () => false,
          Plugins: { SafPdf: { recognizePageImageText: async () => ({}) } },
        },
      },
    });
    assert.equal(resolveOcrRuntimeSupport('eng'), 'local');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
    assert.equal(resolveOcrRuntimeSupport('eng'), 'local');
  } finally {
    if (prevWindow) Object.defineProperty(globalThis, 'window', prevWindow);
    else Reflect.deleteProperty(globalThis, 'window');
    if (prevNav) Object.defineProperty(globalThis, 'navigator', prevNav);
    else Reflect.deleteProperty(globalThis, 'navigator');
    if (prevWorker) Object.defineProperty(globalThis, 'Worker', prevWorker);
    else Reflect.deleteProperty(globalThis, 'Worker');
  }
});

