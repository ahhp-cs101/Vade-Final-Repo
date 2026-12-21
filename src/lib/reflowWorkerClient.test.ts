import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeVisualLayoutOffThread,
  buildReflowBlocksOffThread,
  terminateReflowWorker,
} from './reflowWorkerClient';

test('reflowWorkerClient falls back cleanly in Node and reconstructs reflow blocks', async () => {
  const page = {
    pageNumber: 1,
    pageWidth: 612,
    pageHeight: 792,
    spans: [
      {
        str: 'Airway Management',
        x: 72,
        y: 700,
        width: 180,
        height: 18,
        fontSize: 18,
        fontName: 'Helvetica-Bold',
        isBold: true,
        isItalic: false,
      },
      {
        str: 'Preoxygenation with 100% oxygen extends safe apnea time significantly.',
        x: 72,
        y: 660,
        width: 420,
        height: 11,
        fontSize: 11,
        fontName: 'Times-Roman',
        isBold: false,
        isItalic: false,
      },
    ],
  };

  const visual = await analyzeVisualLayoutOffThread({
    page,
    rasterRects: [],
    vectorPrimitives: [],
    skipVisualRegions: false,
  });
  assert.ok(Array.isArray(visual.shadedBoxes));
  assert.ok(Array.isArray(visual.visualRegions));

  const blocks = await buildReflowBlocksOffThread(page, []);
  assert.ok(blocks.length >= 2);
  assert.equal(blocks[0].kind, 'heading');
  assert.match(blocks[1].text, /Preoxygenation with 100% oxygen/);

  // Safe idempotent cleanup
  terminateReflowWorker();
});
