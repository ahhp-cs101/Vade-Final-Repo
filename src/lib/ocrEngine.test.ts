import test from 'node:test';
import assert from 'node:assert/strict';
import { ocrLinesToPositionedPage, runScannedPageOcr } from './ocrEngine';

test('runScannedPageOcr reports unavailable gracefully on non-native environments', async () => {
  const res = await runScannedPageOcr({ pageNumber: 4 });
  assert.equal(res.ok, false);
  assert.equal(res.provider, 'unavailable');
  assert.ok(res.message && res.message.length > 0);
});

test('ocrLinesToPositionedPage converts normalized top-left OCR boxes to PDF bottom-left spans', () => {
  const page = ocrLinesToPositionedPage(
    7,
    [
      { text: 'Normal saline 0.9%', x: 0.1, y: 0.1, width: 0.5, height: 0.025 },
      { text: 'Infuse at 100 mL/hr', x: 0.1, y: 0.14, width: 0.45, height: 0.025 },
    ],
    600,
    800
  );
  assert.equal(page.pageNumber, 7);
  assert.equal(page.spans.length, 2);
  assert.ok(page.spans[0].y > page.spans[1].y, 'PDF y axis increases upward');
  assert.equal(page.spans[0].x, 60);
});

test('runScannedPageOcr routes to unified Capacitor NativeOcr plugin and surfaces Arabic script status', async () => {
  const prevCap = (globalThis as Record<string, unknown>).Capacitor;
  const calls: Array<Record<string, unknown>> = [];
  (globalThis as Record<string, unknown>).Capacitor = {
    Plugins: {
      NativeOcr: {
        recognizePageText: async (params: Record<string, unknown>) => {
          calls.push(params);
          return {
            text: 'Sugammadex 16 mg/kg',
            arabicBundled: false,
            lines: [
              { text: 'Sugammadex 16 mg/kg', x: 0.1, y: 0.2, width: 0.5, height: 0.04, confidence: 0.96 },
            ],
          };
        },
      },
    },
  };

  try {
    const res = await runScannedPageOcr({
      pageNumber: 12,
      nativeSafUri: 'content://book/1',
      script: 'arabic',
    });
    assert.equal(res.ok, true);
    assert.equal(res.provider, 'android-mlkit');
    assert.equal(res.arabicBundled, false);
    assert.equal(res.lines.length, 1);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].script, 'arabic');
    assert.match(res.message ?? '', /Arabic/i);
  } finally {
    if (prevCap === undefined) {
      delete (globalThis as Record<string, unknown>).Capacitor;
    } else {
      (globalThis as Record<string, unknown>).Capacitor = prevCap;
    }
  }
});

