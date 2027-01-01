/**
 * Companion utilities for offline TTS reading & listening:
 * - Persistent last-listening resume position
 * - Filtered ambient room-tone generator (Web Audio brown/warm noise bed)
 * - Custom pronunciation dictionary JSON import/export
 * - Sleep timer formatting
 */

import {
  sanitizeCustomPronunciationRules,
  type AmbientRoomToneMode,
  type CustomPronunciationRule,
} from './speechPreferences';

export const LAST_LISTENING_POS_KEY = 'vade_last_listening_pos_v1';

export interface LastListeningPosition {
  sourceKind: 'book' | 'note';
  sourceId: string;
  title: string;
  pageNumber: number;
  chunkIndex: number;
  wordIndex: number | null;
  updatedAt: number;
}

export function saveLastListeningPosition(
  pos: Omit<LastListeningPosition, 'updatedAt'>,
  storage?: Pick<Storage, 'setItem'>
): LastListeningPosition | null {
  if (!pos.sourceId || !Number.isFinite(pos.pageNumber)) return null;
  const record: LastListeningPosition = {
    sourceKind: pos.sourceKind === 'note' ? 'note' : 'book',
    sourceId: pos.sourceId.slice(0, 160),
    title: (pos.title || '').slice(0, 200),
    pageNumber: Math.max(1, Math.round(pos.pageNumber)),
    chunkIndex: Math.max(0, Math.round(pos.chunkIndex)),
    wordIndex: typeof pos.wordIndex === 'number' && Number.isFinite(pos.wordIndex) ? Math.max(0, Math.round(pos.wordIndex)) : null,
    updatedAt: Date.now(),
  };
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    store?.setItem(LAST_LISTENING_POS_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
  return record;
}

export function loadLastListeningPosition(
  sourceId?: string,
  storage?: Pick<Storage, 'getItem'>
): LastListeningPosition | null {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    const raw = store?.getItem(LAST_LISTENING_POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastListeningPosition>;
    if (!parsed || typeof parsed.sourceId !== 'string' || typeof parsed.pageNumber !== 'number') {
      return null;
    }
    if (sourceId && parsed.sourceId !== sourceId) return null;
    return {
      sourceKind: parsed.sourceKind === 'note' ? 'note' : 'book',
      sourceId: parsed.sourceId,
      title: typeof parsed.title === 'string' ? parsed.title : '',
      pageNumber: Math.max(1, Math.round(parsed.pageNumber)),
      chunkIndex: typeof parsed.chunkIndex === 'number' ? Math.max(0, Math.round(parsed.chunkIndex)) : 0,
      wordIndex: typeof parsed.wordIndex === 'number' ? Math.max(0, Math.round(parsed.wordIndex)) : null,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearLastListeningPosition(storage?: Pick<Storage, 'removeItem'>): void {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    store?.removeItem(LAST_LISTENING_POS_KEY);
  } catch {
    // Ignore
  }
}

export function formatSleepTimerLabel(
  remainingSec: number | null,
  mode: number | 'chapter' | null
): string {
  if (mode === 'chapter') return 'End of section';
  if (remainingSec === null || remainingSec <= 0) return 'Off';
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  if (mins >= 1) return `${mins}:${String(secs).padStart(2, '0')}`;
  return `${secs}s`;
}

export function exportPronunciationPackJson(
  rules: ReadonlyArray<CustomPronunciationRule>,
  label = 'Vade Clinical Pronunciation Pack'
): string {
  return JSON.stringify(
    {
      format: 'vade-pronunciations-v1',
      label,
      exportedAt: new Date().toISOString(),
      rules: sanitizeCustomPronunciationRules(rules).map((r) => ({
        pattern: r.pattern,
        spoken: r.spoken,
        matchCase: r.matchCase,
        wholeWord: r.wholeWord,
      })),
    },
    null,
    2
  );
}

export function importPronunciationPackJson(rawJson: string): CustomPronunciationRule[] {
  const parsed = JSON.parse(rawJson) as unknown;
  if (Array.isArray(parsed)) {
    return sanitizeCustomPronunciationRules(parsed);
  }
  if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { rules?: unknown }).rules)) {
    return sanitizeCustomPronunciationRules((parsed as { rules: unknown[] }).rules);
  }
  return [];
}

export interface RoomToneController {
  start: (mode: AmbientRoomToneMode) => void;
  setMode: (mode: AmbientRoomToneMode) => void;
  setDuckFactor: (factor: number) => void;
  stop: () => void;
}

/**
 * Generates an ultra-low-volume filtered brown-noise bed via Web Audio API so tiny
 * silence gaps between offline neural TTS clips sound like a continuous studio room.
 * Safely no-ops in headless / Node / restricted environments.
 */
export function createRoomToneController(): RoomToneController {
  let ctx: AudioContext | null = null;
  let sourceNode: AudioBufferSourceNode | null = null;
  let gainNode: GainNode | null = null;
  let activeMode: AmbientRoomToneMode = 'off';
  let duckFactor = 1.0;

  const targetGainForMode = (mode: AmbientRoomToneMode): number => {
    if (mode === 'subtle') return 0.018;
    if (mode === 'warm') return 0.036;
    return 0;
  };

  const applyGain = (immediate = false) => {
    if (!ctx || !gainNode) return;
    const target = targetGainForMode(activeMode) * Math.max(0.1, Math.min(1, duckFactor));
    try {
      const now = ctx.currentTime;
      gainNode.gain.cancelScheduledValues(now);
      if (immediate) {
        gainNode.gain.setValueAtTime(target, now);
      } else {
        gainNode.gain.setTargetAtTime(target, now, 0.18);
      }
    } catch {
      // Ignore Web Audio state issues
    }
  };

  const stop = () => {
    activeMode = 'off';
    const src = sourceNode;
    const ac = ctx;
    sourceNode = null;
    gainNode = null;
    ctx = null;
    if (src) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore
      }
    }
    if (ac) {
      try {
        void ac.close();
      } catch {
        // Ignore
      }
    }
  };

  const start = (mode: AmbientRoomToneMode) => {
    activeMode = mode;
    if (mode === 'off') {
      stop();
      return;
    }
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (ctx && sourceNode && gainNode) {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      applyGain();
      return;
    }

    try {
      const ac = new AudioCtx();
      const bufferSeconds = 4;
      const sampleRate = ac.sampleRate || 22050;
      const length = Math.floor(sampleRate * bufferSeconds);
      const buffer = ac.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);

      // Gentle Brownian noise for warm low-frequency room floor
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = Math.max(-1, Math.min(1, lastOut * 3.0));
      }

      const src = ac.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = mode === 'warm' ? 420 : 280;

      const gain = ac.createGain();
      gain.gain.value = 0.0001;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start();

      ctx = ac;
      sourceNode = src;
      gainNode = gain;
      applyGain();
    } catch {
      stop();
    }
  };

  return {
    start,
    setMode: (mode) => start(mode),
    setDuckFactor: (factor) => {
      duckFactor = factor;
      applyGain();
    },
    stop,
  };
}
