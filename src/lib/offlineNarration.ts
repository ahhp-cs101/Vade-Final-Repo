/** Measured on this device. No speech text or audio is kept here. */
export class VoiceTiming {
  private renderRatio?: number;
  private leadingMs?: number;
  private threshold?: number;

  observe(renderMs: number, durationMs: number, playbackRate: number, envelope: number[]) {
    if (!(durationMs > 0 && playbackRate > 0)) return;
    // Ignore likely cache hits and isolated, very long stalls.
    if (renderMs >= 100 && renderMs < 30_000) {
      const ratio = Math.min(2, renderMs * playbackRate / durationMs);
      this.renderRatio = this.renderRatio === undefined ? ratio : this.renderRatio * .7 + ratio * .3;
    }
    const leading = quietEdgeMs(envelope, durationMs, false);
    if (leading !== undefined) {
      this.leadingMs = this.leadingMs === undefined ? leading : this.leadingMs * .75 + leading * .25;
      // Native energy bins are peak-normalized. Quiet voices with a few loud
      // peaks need a lower gate to retain softer syllables in Word Glow.
      const mean = envelope.reduce((sum, bin) => sum + bin, 0) / envelope.length;
      const gate = Math.min(.06, Math.max(.015, mean * .25));
      if (Number.isFinite(gate)) this.threshold = this.threshold === undefined ? gate : this.threshold * .75 + gate * .25;
    }
  }

  get silenceThreshold() { return this.threshold ?? .06; }

  // Time is measured in seconds the listener will hear at the requested speed.
  get targetMs() {
    return Math.round(5000 + 9000 * Math.min(1.4, this.renderRatio ?? .65));
  }

  pauseCreditMs(envelope: number[], durationMs: number, rate: number) {
    const tail = quietEdgeMs(envelope, durationMs, true);
    if (tail === undefined || rate <= 0) return 0;
    // Count quiet padding already in the files toward the requested breath.
    // Never remove samples: quiet consonants and clinical suffixes matter.
    return Math.min(350, Math.round((tail + (this.leadingMs ?? 0)) / rate));
  }
}

function quietEdgeMs(envelope: number[], durationMs: number, trailing: boolean) {
  if (envelope.length < 16 || !durationMs || !envelope.some(x => x > .1)) return;
  let count = 0;
  while (count < envelope.length / 4 &&
      envelope[trailing ? envelope.length - count - 1 : count] < .025) count++;
  return Math.min(300, count * durationMs / envelope.length);
}

const timings = new Map<string, VoiceTiming>();
export function timingForVoice(key: string) {
  let timing = timings.get(key);
  if (!timing) {
    if (timings.size >= 32) timings.delete(timings.keys().next().value!);
    timing = new VoiceTiming();
    timings.set(key, timing);
  }
  return timing;
}
