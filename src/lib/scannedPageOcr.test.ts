import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBlocksFromIndexedText,
  convertOcrBoxesToPositionedPage,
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
