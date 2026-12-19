import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWordTimingWindows,
  computeWavEnergyEnvelope,
  estimateWordSpokenWeight,
  refineWordTimingWindowsWithEnvelope,
  resolveWordIndexFromTimingWindows,
} from './neuralAudioTiming';

function createSyntheticPcmWav(sampleRate: number, segments: Array<{ durationSec: number; amp: number }>): Uint8Array {
  const sampleCounts = segments.map((s) => Math.round(sampleRate * s.durationSec));
  const totalSamples = sampleCounts.reduce((a, b) => a + b, 0);
  const dataSize = totalSamples * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);

  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let idx = 0;
  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    for (let i = 0; i < sampleCounts[s]; i++) {
      const val = Math.sin((2 * Math.PI * 220 * i) / sampleRate) * seg.amp;
      view.setInt16(44 + idx * 2, Math.round(val * 32000), true);
      idx++;
    }
  }
  return new Uint8Array(buf);
}

test('estimateWordSpokenWeight gives higher weight to clinical polysyllables, doses, and punctuation pauses', () => {
  assert.ok(estimateWordSpokenWeight('succinylcholine') > estimateWordSpokenWeight('is'));
  assert.ok(estimateWordSpokenWeight('100mg') > estimateWordSpokenWeight('a'));
  assert.ok(estimateWordSpokenWeight('dose.') > estimateWordSpokenWeight('dose'));
  assert.ok(estimateWordSpokenWeight('MAO') > estimateWordSpokenWeight('to'));
});

test('computeWavEnergyEnvelope and refineWordTimingWindowsWithEnvelope trim leading/trailing silence and keep windows monotonic', () => {
  const wav = createSyntheticPcmWav(16000, [
    { durationSec: 0.2, amp: 0 }, // leading silence
    { durationSec: 0.4, amp: 0.8 },
    { durationSec: 0.1, amp: 0.01 }, // valley between words
    { durationSec: 0.4, amp: 0.8 },
    { durationSec: 0.2, amp: 0 }, // trailing silence
  ]);

  const decoded = computeWavEnergyEnvelope(wav, 20);
  assert.ok(decoded !== null);
  assert.ok(decoded.durationSec > 1.25 && decoded.durationSec < 1.35);

  const base = buildWordTimingWindows([
    { wordIndex: 0, weight: estimateWordSpokenWeight('Administer') },
    { wordIndex: 1, weight: estimateWordSpokenWeight('propofol.') },
  ]);
  const refined = refineWordTimingWindowsWithEnvelope(base, decoded.envelope);
  assert.equal(refined.length, 2);
  assert.ok(refined[0].startRatio > 0.1, 'should trim leading silence');
  assert.ok(refined[1].endRatio < 0.92, 'should trim trailing silence');
  assert.ok(refined[0].endRatio <= refined[1].startRatio + 0.001);
  assert.equal(resolveWordIndexFromTimingWindows(refined, 0.05), 0);
  assert.equal(resolveWordIndexFromTimingWindows(refined, 0.7), 1);
});
