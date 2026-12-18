import {
  resolveChunkWordIndexAtProgress,
  type SpeechSentenceChunk,
} from './clinicalSpeechNormalizer';

export interface WavEnergyEnvelope {
  durationSec: number;
  frameDurationSec: number;
  /** Cumulative normalized spoken progress [0..1] at the end of each frame. */
  cumulativeSpeechProgress: Float32Array;
  speechStartSec: number;
  speechEndSec: number;
}

export interface AudioWeightedWordSlot {
  wordIndex: number;
  startTimeRatio: number;
  endTimeRatio: number;
}

const FRAME_DURATION_SEC = 0.02; // 20ms RMS analysis windows
const SILENCE_RUN_MIN_FRAMES = 5; // >= 100ms low-energy gap counts as breath/padding pause

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
  let out = '';
  for (let i = 0; i < length && offset + i < bytes.length; i++) {
    out += String.fromCharCode(bytes[offset + i]);
  }
  return out;
}

/**
 * Parses a standard PCM/IEEE-float WAV buffer synchronously (no AudioContext required)
 * and extracts a monotonic cumulative speech-activity curve for tight word highlighting.
 */
export function analyzeWavRmsEnvelope(bytes: Uint8Array): WavEnergyEnvelope | null {
  if (!bytes || bytes.length < 44) return null;
  if (readAscii(bytes, 0, 4) !== 'RIFF' || readAscii(bytes, 8, 4) !== 'WAVE') {
    return null;
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let audioFormat = 0;
  let numChannels = 0;
  let sampleRate = 0;
  let bitsPerSample = 0;
  let dataOffset = -1;
  let dataSize = 0;

  let pos = 12;
  while (pos + 8 <= bytes.length) {
    const chunkId = readAscii(bytes, pos, 4);
    const chunkSize = view.getUint32(pos + 4, true);
    const payloadOffset = pos + 8;

    if (chunkId === 'fmt ' && payloadOffset + 16 <= bytes.length) {
      audioFormat = view.getUint16(payloadOffset, true);
      numChannels = view.getUint16(payloadOffset + 2, true);
      sampleRate = view.getUint32(payloadOffset + 4, true);
      bitsPerSample = view.getUint16(payloadOffset + 14, true);
    } else if (chunkId === 'data') {
      dataOffset = payloadOffset;
      dataSize = Math.min(chunkSize, Math.max(0, bytes.length - payloadOffset));
      break;
    }

    const paddedSize = chunkSize + (chunkSize % 2);
    if (paddedSize <= 0 && chunkSize === 0 && payloadOffset >= bytes.length) break;
    pos = payloadOffset + paddedSize;
  }

  if (
    dataOffset < 0 ||
    dataSize <= 0 ||
    sampleRate < 4000 ||
    numChannels < 1 ||
    (audioFormat !== 1 && audioFormat !== 3) ||
    (bitsPerSample !== 8 && bitsPerSample !== 16 && bitsPerSample !== 24 && bitsPerSample !== 32)
  ) {
    return null;
  }

  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = bytesPerSample * numChannels;
  const totalSamples = Math.floor(dataSize / blockAlign);
  if (totalSamples < Math.floor(sampleRate * 0.04)) return null;

  const durationSec = totalSamples / sampleRate;
  const samplesPerFrame = Math.max(1, Math.round(sampleRate * FRAME_DURATION_SEC));
  const frameCount = Math.max(1, Math.ceil(totalSamples / samplesPerFrame));
  const rms = new Float32Array(frameCount);

  const readSampleNormalized = (bytePos: number): number => {
    if (bitsPerSample === 16) {
      return view.getInt16(bytePos, true) / 32768;
    }
    if (bitsPerSample === 8) {
      return (bytes[bytePos] - 128) / 128;
    }
    if (bitsPerSample === 24) {
      const b0 = bytes[bytePos];
      const b1 = bytes[bytePos + 1];
      const b2 = bytes[bytePos + 2];
      let val = b0 | (b1 << 8) | (b2 << 16);
      if (val & 0x800000) val -= 0x1000000;
      return val / 8388608;
    }
    // 32-bit
    if (audioFormat === 3) {
      const f = view.getFloat32(bytePos, true);
      return Number.isFinite(f) ? Math.max(-1, Math.min(1, f)) : 0;
    }
    return view.getInt32(bytePos, true) / 2147483648;
  };

  let maxRms = 0;
  for (let f = 0; f < frameCount; f++) {
    const startSample = f * samplesPerFrame;
    const endSample = Math.min(totalSamples, startSample + samplesPerFrame);
    const count = Math.max(1, endSample - startSample);
    let sumSq = 0;
    for (let s = startSample; s < endSample; s++) {
      let mono = 0;
      const sampleBase = dataOffset + s * blockAlign;
      for (let c = 0; c < numChannels; c++) {
        mono += readSampleNormalized(sampleBase + c * bytesPerSample);
      }
      mono /= numChannels;
      sumSq += mono * mono;
    }
    const val = Math.sqrt(sumSq / count);
    rms[f] = val;
    if (val > maxRms) maxRms = val;
  }

  if (maxRms <= 1e-4) {
    return null;
  }

  // Smooth slightly across immediate neighbors so short unvoiced consonants don't look like silence gaps
  const smoothed = new Float32Array(frameCount);
  for (let f = 0; f < frameCount; f++) {
    const prev = f > 0 ? rms[f - 1] : rms[f];
    const next = f + 1 < frameCount ? rms[f + 1] : rms[f];
    smoothed[f] = 0.2 * prev + 0.6 * rms[f] + 0.2 * next;
  }

  // Estimate noise floor from lower 15th percentile of frames
  const sortedRms = Array.from(smoothed).sort((a, b) => a - b);
  const p15 = sortedRms[Math.floor(sortedRms.length * 0.15)] ?? 0;
  const activeThreshold = Math.max(maxRms * 0.05, p15 * 2.1, 0.0025);

  const isActive = new Uint8Array(frameCount);
  for (let f = 0; f < frameCount; f++) {
    isActive[f] = smoothed[f] >= activeThreshold ? 1 : 0;
  }

  // Identify true silence spans (leading, trailing, or >= SILENCE_RUN_MIN_FRAMES internal pauses)
  const isSilenceFrame = new Uint8Array(frameCount);
  let f = 0;
  while (f < frameCount) {
    if (isActive[f] === 1) {
      f++;
      continue;
    }
    let end = f;
    while (end < frameCount && isActive[end] === 0) {
      end++;
    }
    const runLen = end - f;
    const isLeading = f === 0;
    const isTrailing = end === frameCount;
    if (isLeading || isTrailing || runLen >= SILENCE_RUN_MIN_FRAMES) {
      for (let k = f; k < end; k++) {
        isSilenceFrame[k] = 1;
      }
    }
    f = end;
  }

  let firstActiveFrame = 0;
  while (firstActiveFrame < frameCount && isSilenceFrame[firstActiveFrame] === 1) {
    firstActiveFrame++;
  }
  let lastActiveFrame = frameCount - 1;
  while (lastActiveFrame > firstActiveFrame && isSilenceFrame[lastActiveFrame] === 1) {
    lastActiveFrame--;
  }

  if (firstActiveFrame >= frameCount || isSilenceFrame[firstActiveFrame] === 1) {
    return null;
  }

  // Weight active speech frames mostly evenly with a modest RMS emphasis so stressed syllables/pauses track naturally
  const weights = new Float32Array(frameCount);
  let totalWeight = 0;
  for (let idx = 0; idx < frameCount; idx++) {
    if (isSilenceFrame[idx] === 1) {
      weights[idx] = 0;
    } else {
      const rel = Math.min(1, smoothed[idx] / maxRms);
      const w = 0.72 + 0.28 * rel;
      weights[idx] = w;
      totalWeight += w;
    }
  }

  if (totalWeight <= 0) {
    return null;
  }

  const cumulativeSpeechProgress = new Float32Array(frameCount);
  let acc = 0;
  for (let idx = 0; idx < frameCount; idx++) {
    acc += weights[idx];
    cumulativeSpeechProgress[idx] = Math.min(1, acc / totalWeight);
  }

  return {
    durationSec,
    frameDurationSec: FRAME_DURATION_SEC,
    cumulativeSpeechProgress,
    speechStartSec: firstActiveFrame * FRAME_DURATION_SEC,
    speechEndSec: Math.min(durationSec, (lastActiveFrame + 1) * FRAME_DURATION_SEC),
  };
}

/**
 * Samples monotonic spoken-activity progress [0..1] for an audio playback time ratio [0..1].
 */
export function sampleWavSpeechProgressAtRatio(
  envelope: WavEnergyEnvelope,
  timeRatio: number
): number {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(timeRatio) ? timeRatio : 0));
  const cum = envelope.cumulativeSpeechProgress;
  const n = cum.length;
  if (n === 0) return clamped;

  const exactPos = clamped * n;
  if (exactPos <= 0) return 0;
  if (exactPos >= n) return 1;

  const frameIdx = Math.min(n - 1, Math.floor(exactPos));
  const frac = exactPos - frameIdx;
  const prevCum = frameIdx > 0 ? cum[frameIdx - 1] : 0;
  const curCum = cum[frameIdx];
  return Math.max(0, Math.min(1, prevCum + (curCum - prevCum) * frac));
}

/**
 * Maps current neural audio playback ratio [0..1] through the analyzed WAV speech envelope
 * so silent padding and inter-clause pauses do not drag the word pacer ahead of speech.
 */
export function resolveChunkWordIndexWithEnvelope(
  chunk: SpeechSentenceChunk,
  timeRatio: number,
  envelope: WavEnergyEnvelope | null
): number {
  const mappedProgress = envelope
    ? sampleWavSpeechProgressAtRatio(envelope, timeRatio)
    : timeRatio;
  return resolveChunkWordIndexAtProgress(chunk, mappedProgress);
}

/**
 * Builds an explicit per-word time-ratio timeline [startTimeRatio..endTimeRatio] across the audio clip.
 */
export function computeAudioWeightedWordTimeline(
  chunk: SpeechSentenceChunk,
  envelope: WavEnergyEnvelope | null
): AudioWeightedWordSlot[] {
  const weights = chunk.wordWeights;
  if (weights.length === 0) return [];
  const totalWordWeight = weights.reduce((sum, w) => sum + Math.max(0.01, w.weight), 0);
  if (totalWordWeight <= 0) return [];

  const findTimeRatioForSpeechProgress = (targetProgress: number): number => {
    if (!envelope || envelope.cumulativeSpeechProgress.length === 0) {
      return Math.max(0, Math.min(1, targetProgress));
    }
    const cum = envelope.cumulativeSpeechProgress;
    const n = cum.length;
    if (targetProgress <= 0) return envelope.speechStartSec / Math.max(0.01, envelope.durationSec);
    if (targetProgress >= 1) return envelope.speechEndSec / Math.max(0.01, envelope.durationSec);
    for (let i = 0; i < n; i++) {
      if (cum[i] >= targetProgress) {
        const prev = i > 0 ? cum[i - 1] : 0;
        const span = cum[i] - prev;
        const sub = span > 1e-6 ? (targetProgress - prev) / span : 1;
        return Math.max(0, Math.min(1, (i + sub) / n));
      }
    }
    return 1;
  };

  const slots: AudioWeightedWordSlot[] = [];
  let accWord = 0;
  let prevEndTimeRatio = 0;
  for (let i = 0; i < weights.length; i++) {
    accWord += Math.max(0.01, weights[i].weight);
    const targetProgress = i === weights.length - 1 ? 1 : accWord / totalWordWeight;
    const endTimeRatio =
      i === weights.length - 1
        ? Math.max(prevEndTimeRatio, findTimeRatioForSpeechProgress(1))
        : findTimeRatioForSpeechProgress(targetProgress);
    slots.push({
      wordIndex: weights[i].wordIndex,
      startTimeRatio: prevEndTimeRatio,
      endTimeRatio,
    });
    prevEndTimeRatio = endTimeRatio;
  }
  return slots;
}
