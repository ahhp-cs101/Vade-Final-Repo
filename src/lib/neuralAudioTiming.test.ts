import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeWavRmsEnvelope,
  computeAudioWeightedWordTimeline,
  resolveChunkWordIndexWithEnvelope,
  sampleWavSpeechProgressAtRatio,
} from './neuralAudioTiming';
import type { SpeechSentenceChunk } from './clinicalSpeechNormalizer';

function makePcm16MonoWav(samples: Int16Array, sampleRate = 16000): Uint8Array {
  const dataSize = samples.length * 2;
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
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(44 + i * 2, samples[i], true);
  }
  return new Uint8Array(buf);
}

function makeTestChunk(): SpeechSentenceChunk {
  return {
    chunkIndex: 0,
    pageNumber: 1,
    startWordIndex: 0,
    endWordIndex: 5,
    displayText: 'Propofol reduces ICP cleanly during induction',
    spokenText: 'Propofol reduces ICP cleanly during induction',
    wordWeights: [
      { wordIndex: 0, weight: 8, charWeight: 8 },
      { wordIndex: 1, weight: 7, charWeight: 7 },
      { wordIndex: 2, weight: 3, charWeight: 3 },
      { wordIndex: 3, weight: 7, charWeight: 7 },
      { wordIndex: 4, weight: 6, charWeight: 6 },
      { wordIndex: 5, weight: 9, charWeight: 9 },
    ],
  };
}

test('analyzeWavRmsEnvelope trims leading/trailing silence and pins inter-clause pause progress', () => {
  const sampleRate = 10000;
  // Total 2.0s = 20,000 samples:
  // 0.0-0.4s: silence
  // 0.4-0.9s: first speech burst
  // 0.9-1.2s: mid-sentence breath silence
  // 1.2-1.7s: second speech burst
  // 1.7-2.0s: trailing silence
  const samples = new Int16Array(20000);
  const fillSine = (startSec: number, endSec: number, amp: number) => {
    const start = Math.round(startSec * sampleRate);
    const end = Math.round(endSec * sampleRate);
    for (let i = start; i < end; i++) {
      samples[i] = Math.round(amp * Math.sin((2 * Math.PI * 220 * i) / sampleRate));
    }
  };
  fillSine(0.4, 0.9, 14000);
  fillSine(1.2, 1.7, 16000);

  const wav = makePcm16MonoWav(samples, sampleRate);
  const envelope = analyzeWavRmsEnvelope(wav);
  assert.ok(envelope);
  assert.ok(envelope.speechStartSec >= 0.34 && envelope.speechStartSec <= 0.44);
  assert.ok(envelope.speechEndSec >= 1.66 && envelope.speechEndSec <= 1.76);

  // During leading silence (t = 0.2s -> ratio 0.10), spoken progress stays ~0
  assert.equal(sampleWavSpeechProgressAtRatio(envelope, 0.1), 0);
  // At peak of pause (t = 1.05s -> ratio 0.525 vs 0.55), speech progress is paused ~0.48
  const pPauseStart = sampleWavSpeechProgressAtRatio(envelope, 0.48);
  const pPauseEnd = sampleWavSpeechProgressAtRatio(envelope, 0.57);
  assert.ok(Math.abs(pPauseEnd - pPauseStart) < 0.06);
  // During trailing silence (t = 1.9s -> ratio 0.95), speech is already complete
  assert.equal(sampleWavSpeechProgressAtRatio(envelope, 0.95), 1);

  const chunk = makeTestChunk();
  // Word 0 stays active throughout leading silence instead of rushing ahead
  assert.equal(resolveChunkWordIndexWithEnvelope(chunk, 0.15, envelope), 0);
  assert.equal(resolveChunkWordIndexWithEnvelope(chunk, 0.95, envelope), 5);

  const timeline = computeAudioWeightedWordTimeline(chunk, envelope);
  assert.equal(timeline.length, 6);
  assert.ok(timeline[0].endTimeRatio > 0.2, 'first word ends inside speech burst, not silence');
  assert.ok(timeline[5].endTimeRatio <= 0.9, 'final word completes before trailing silence');
});

test('analyzeWavRmsEnvelope returns null cleanly on invalid or empty audio buffers', () => {
  assert.equal(analyzeWavRmsEnvelope(new Uint8Array([1, 2, 3, 4])), null);
  const silentWav = makePcm16MonoWav(new Int16Array(8000), 16000);
  assert.equal(analyzeWavRmsEnvelope(silentWav), null);
  const chunk = makeTestChunk();
  // Falls back deterministically to uniform word weights when envelope is null
  assert.equal(resolveChunkWordIndexWithEnvelope(chunk, 0, null), 0);
  assert.equal(resolveChunkWordIndexWithEnvelope(chunk, 1, null), 5);
});
