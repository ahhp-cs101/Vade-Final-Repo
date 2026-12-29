import test from 'node:test';
import assert from 'node:assert/strict';
import { ocrLinesToPositionedPage, runScannedPageOcr } from './ocrEngine';
import { compareTextLayerWithOcr } from './ocrPreferences';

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

test('compareTextLayerWithOcr confirms matches, updates noisy layers, and protects against partial or mismatched OCR', () => {
  // Exact / Arabic-diacritic normalized match confirms the existing PDF text layer
  const exact = compareTextLayerWithOcr(
    'التخدير العام وإدارة مجرى الهواء في غرفة العمليات',
    'التَّخْدِير العام وادارة مجرى الهواء في غرفة العمليات'
  );
  assert.equal(exact.status, 'match');
  assert.equal(exact.shouldReplace, false);
  assert.ok(exact.similarity >= 0.92);

  // Full-coverage OCR with meaningful corrections safely replaces noisy text
  const improved = compareTextLayerWithOcr(
    'SA node AV node surface ECG depolarization ventricular complex QRS lead 2 positive 45',
    'SA node AV node surface ECG depolarization ventricular complex QRS lead 2 positive 45 axis upright vector'
  );
  assert.equal(improved.status, 'improved');
  assert.equal(improved.shouldReplace, true);

  // Low-text / image-only page is replaced whenever OCR extracts text
  const scanned = compareTextLayerWithOcr('12', 'Propofol 2 mg/kg IV induction dose');
  assert.equal(scanned.status, 'improved');
  assert.equal(scanned.shouldReplace, true);

  // Partial OCR (e.g. English-only ML Kit on a bilingual Arabic+English PDF) must NOT overwrite existing text
  const partial = compareTextLayerWithOcr(
    'يعطى دواء Propofol بجرعة مناسبة في غرفة العمليات الكبرى لتخدير المرضى البالغين',
    'Propofol'
  );
  assert.equal(partial.status, 'partial');
  assert.equal(partial.shouldReplace, false);

  // Unrelated garbage OCR of similar length must NOT overwrite a real text layer
  const mismatch = compareTextLayerWithOcr(
    'Anesthesia considerations for laparoscopic surgery include pneumoperitoneum effects on cardiac output and pulmonary compliance.',
    'Quantum mechanics explains discrete energy states inside atomic orbitals across thermodynamic equilibrium ensembles thoroughly.'
  );
  assert.equal(mismatch.status, 'mismatch');
  assert.equal(mismatch.shouldReplace, false);
});
