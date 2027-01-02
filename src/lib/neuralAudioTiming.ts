/**
 * Audio-Weighted Word Timing & WAV Envelope Alignment for Neural TTS.
 *
 * Replaces uniform character-count word mapping with clinical-aware syllable
 * and punctuation-pause weights, plus optional RMS energy valley alignment
 * directly against synthesized PCM WAV buffers so Follow & Listen's gliding
 * highlight stays tightly synchronized with spoken emphasis.
 */

export interface SpeechWordWeightEntry {
  wordIndex: number;
  weight: number;
}

export interface WordTimingWindow {
  wordIndex: number;
  startRatio: number; // 0..1
  endRatio: number; // 0..1
}

/**
 * Estimates spoken syllable weight for an English/clinical word or numeric token.
 */
export function estimateWordSpokenWeight(rawToken: string): number {
  const token = rawToken.trim();
  if (!token) return 0.1;

  // Numbers / doses ("1.5", "200", "50/50") take longer to vocalize per glyph
  const digitGroups = token.match(/\d+/g);
  let digitWeight = 0;
  if (digitGroups) {
    for (const grp of digitGroups) {
      digitWeight += Math.max(1.2, grp.length * 0.95);
    }
  }

  // Strip punctuation for syllable approximation
  const letters = token.replace(/[^A-Za-z]/g, '');
  let syllableWeight = 0;
  if (letters.length > 0) {
    // Uppercase acronyms ("MAO", "COPD", "ECG") are often spelled letter-by-letter
    if (letters.length >= 2 && letters.length <= 5 && letters === letters.toUpperCase()) {
      syllableWeight = letters.length * 1.15;
    } else {
      const lower = letters.toLowerCase();
      const vowelClusters = lower.match(/[aeiouy]+/g) ?? [];
      let syllables = vowelClusters.length;
      if (lower.length > 3 && lower.endsWith('e') && !lower.endsWith('le')) {
        syllables = Math.max(1, syllables - 1);
      }
      syllables = Math.max(1, syllables);
      // Slight boost for consonant-heavy clinical stems
      syllableWeight = syllables * 1.0 + Math.min(2.2, letters.length * 0.16);
    }
  }

  // Add natural breath/pause weight after trailing punctuation
  let pauseBonus = 0;
  if (/[.!?]["')\]]*$/.test(token)) pauseBonus = 1.65;
  else if (/[;:]["')\]]*$/.test(token)) pauseBonus = 1.1;
  else if (/[,–—]["')\]]*$/.test(token)) pauseBonus = 0.72;
  else if (/[-/]$/.test(token)) pauseBonus = 0.15;

  return Math.max(0.35, digitWeight + syllableWeight + pauseBonus);
}

/**
 * Builds monotonic normalized `[startRatio, endRatio]` word windows from weighted entries.
 */
export function buildWordTimingWindows(
  wordWeights: ReadonlyArray<SpeechWordWeightEntry>
): WordTimingWindow[] {
  if (wordWeights.length === 0) return [];
  const safeWeights = wordWeights.map((w) => Math.max(0.05, Number.isFinite(w.weight) ? w.weight : 1));
  const total = safeWeights.reduce((sum, v) => sum + v, 0);
  if (total <= 0) {
    return wordWeights.map((w, i) => ({
      wordIndex: w.wordIndex,
      startRatio: i / wordWeights.length,
      endRatio: (i + 1) / wordWeights.length,
    }));
  }

  let acc = 0;
  return wordWeights.map((w, idx) => {
    const startRatio = acc / total;
    acc += safeWeights[idx];
    const endRatio = idx === wordWeights.length - 1 ? 1 : acc / total;
    return {
      wordIndex: w.wordIndex,
      startRatio,
      endRatio,
    };
  });
}

/**
 * Decodes a 16-bit PCM WAV buffer into a normalized RMS energy envelope (`0..1`)
 * without requiring Web Audio API (works identically in Node unit tests and browsers).
 */
export function computeWavEnergyEnvelope(
  wavBytes: Uint8Array,
  frameDurationMs = 20
): { envelope: number[]; durationSec: number } | null {
  if (!wavBytes || wavBytes.byteLength < 44) return null;
  const view = new DataView(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength);

  // Verify "RIFF" and "WAVE"
  const riff =
    String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  const wave =
    String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
  if (riff !== 'RIFF' || wave !== 'WAVE') return null;

  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  let offset = 12;
  while (offset + 8 <= view.byteLength) {
    const chunkId = String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3)
    );
    const chunkSize = view.getUint32(offset + 4, true);
    const bodyStart = offset + 8;

    if (chunkId === 'fmt ' && chunkSize >= 16 && bodyStart + 16 <= view.byteLength) {
      const audioFormat = view.getUint16(bodyStart, true);
      if (audioFormat !== 1) return null; // Only uncompressed PCM supported here
      numChannels = Math.max(1, view.getUint16(bodyStart + 2, true));
      sampleRate = Math.max(8000, view.getUint32(bodyStart + 4, true));
      bitsPerSample = view.getUint16(bodyStart + 14, true);
    } else if (chunkId === 'data') {
      dataOffset = bodyStart;
      dataSize = Math.min(chunkSize, view.byteLength - bodyStart);
      break;
    }

    offset = bodyStart + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0 || dataSize <= 0 || bitsPerSample !== 16) return null;

  const bytesPerFrame = numChannels * 2;
  const totalSamples = Math.floor(dataSize / bytesPerFrame);
  if (totalSamples < 80) return null;

  const samplesPerWindow = Math.max(16, Math.round((sampleRate * frameDurationMs) / 1000));
  const envelope: number[] = [];
  let maxRms = 0;

  for (let s = 0; s < totalSamples; s += samplesPerWindow) {
    const end = Math.min(totalSamples, s + samplesPerWindow);
    let sumSq = 0;
    let count = 0;
    for (let i = s; i < end; i++) {
      const bytePos = dataOffset + i * bytesPerFrame;
      if (bytePos + 2 > view.byteLength) break;
      const sample = view.getInt16(bytePos, true) / 32768;
      sumSq += sample * sample;
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    if (rms > maxRms) maxRms = rms;
    envelope.push(rms);
  }

  if (maxRms <= 1e-5) {
    return { envelope: envelope.map(() => 0), durationSec: totalSamples / sampleRate };
  }

  return {
    envelope: envelope.map((v) => v / maxRms),
    durationSec: totalSamples / sampleRate,
  };
}

/**
 * Refines base word timing windows by trimming leading/trailing silence and gently
 * snapping interior word boundaries toward nearby energy valleys in the WAV envelope.
 */
export function refineWordTimingWindowsWithEnvelope(
  baseWindows: ReadonlyArray<WordTimingWindow>,
  envelope: ReadonlyArray<number>,
  silenceThreshold = 0.06
): WordTimingWindow[] {
  if (baseWindows.length === 0 || envelope.length < 8 ||
      !envelope.some(x => x >= silenceThreshold) || envelope.some(x => !Number.isFinite(x))) {
    return baseWindows.map((w) => ({ ...w }));
  }

  let activeStartIdx = 0;
  while (activeStartIdx < envelope.length - 1 && envelope[activeStartIdx] < silenceThreshold) {
    activeStartIdx++;
  }
  let activeEndIdx = envelope.length - 1;
  while (activeEndIdx > activeStartIdx && envelope[activeEndIdx] < silenceThreshold) {
    activeEndIdx--;
  }

  const startFloor = Math.min(0.25, activeStartIdx / envelope.length);
  const endCeil = Math.max(startFloor + 0.25, (activeEndIdx + 1) / envelope.length);
  const span = Math.max(0.15, endCeil - startFloor);

  // Map raw boundaries into the active vocal span, then nudge gently toward nearby low-energy valleys
  const boundaries: number[] = [startFloor];
  const minSpan = Math.min(.005, span / (baseWindows.length * 2));
  for (let i = 0; i < baseWindows.length - 1; i++) {
    const rawRatio = startFloor + baseWindows[i].endRatio * span;
    const centerIdx = Math.round(rawRatio * (envelope.length - 1));
    const prevBound = boundaries[i];
    const searchRadius = Math.max(1, Math.min(5, Math.round(envelope.length * 0.025)));

    let bestIdx = centerIdx;
    let bestEnergy = envelope[centerIdx] ?? 1;
    const minIdx = Math.max(Math.ceil((prevBound + 0.01) * (envelope.length - 1)), centerIdx - searchRadius);
    const maxIdx = Math.min(envelope.length - 2, centerIdx + searchRadius);

    for (let j = minIdx; j <= maxIdx; j++) {
      // Small penalty for moving far from syllable estimate
      const driftPenalty = Math.abs(j - centerIdx) * 0.02;
      const score = envelope[j] + driftPenalty;
      if (score < bestEnergy) {
        bestEnergy = score;
        bestIdx = j;
      }
    }

    const latest = endCeil - minSpan * (baseWindows.length - i - 1);
    const snapped = Math.max(prevBound + minSpan, Math.min(latest, bestIdx / (envelope.length - 1)));
    boundaries.push(snapped);
  }
  boundaries.push(endCeil);

  return baseWindows.map((w, i) => ({
    wordIndex: w.wordIndex,
    startRatio: Math.max(0, Math.min(1, boundaries[i])),
    endRatio: Math.max(0, Math.min(1, boundaries[i + 1])),
  }));
}

/**
 * Resolves the active word index at a given normalized audio progress (`0..1`)
 * using binary search over monotonic timing windows.
 */
export function resolveWordIndexFromTimingWindows(
  windows: ReadonlyArray<WordTimingWindow>,
  ratio: number
): number | null {
  if (windows.length === 0) return null;
  const clamped = Math.max(0, Math.min(1, ratio));
  let lo = 0;
  let hi = windows.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (clamped < windows[mid].endRatio) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return windows[lo].wordIndex;
}
