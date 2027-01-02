/**
 * Persistent preferences and user-extensible Custom Pronunciation Dictionary
 * for Vade Smart Medical Text-to-Speech.
 */

export type WordGlowDockMode = 'pacer' | 'speech';
export type WordHighlightStyle = 'pill' | 'underline' | 'contrast';
export type SpeechVoiceProvider = 'device' | 'neural' | 'kokoro';

// Speaker indices in sherpa-onnx kokoro-int8-multi-lang-v1_0/voices.bin.
export const KOKORO_SPEAKERS = [
  { id: 16, label: 'Michael · US' },
  { id: 3, label: 'Heart · US' },
  { id: 2, label: 'Bella · US' },
  { id: 21, label: 'Emma · UK' },
  { id: 26, label: 'George · UK' },
] as const;
export type NeuralTtsVoice = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
export type SpeechTableFigureMode = 'read' | 'summary' | 'skip';
export type OfflineSynthesisMode = 'auto' | 'stream' | 'wav_ahead';
export type AmbientRoomToneMode = 'off' | 'subtle' | 'warm';

export interface CustomPronunciationRule {
  id: string;
  pattern: string;
  spoken: string;
  matchCase: boolean;
  wholeWord: boolean;
}

export interface SpeechPreferences {
  /** Selected installed voice identifier (voiceURI on Web, Voice.getName() on Android), or null for system/locale default. */
  voiceId: string | null;
  /** Selected Android TTS engine package name (e.g. com.google.android.tts), or null for system default engine. */
  androidEnginePackage: string | null;
  /** Kokoro uses Vade's private voice pack, independent of Android TTS. */
  voiceProvider: SpeechVoiceProvider;
  kokoroSpeaker: number;
  kokoroFast: boolean;
  multiTtsPrime: boolean;
  /** Studio neural voice persona when voiceProvider is 'neural'. */
  neuralVoice: NeuralTtsVoice;
  rate: number;
  pitch: number;
  autoAdvancePages: boolean;
  autoReadReviewCards: boolean;
  expandClinicalNotation: boolean;
  /** Skip inline numeric/author-year citations & (see Fig. X) clutter while keeping them visible on screen. */
  cleanNarration: boolean;
  /** Add natural breath pauses between headings, paragraphs, callout boxes, and list items + subtle heading lift. */
  naturalPauses: boolean;
  /** How TTS handles structured comparison tables & visual blocks during continuous read-aloud. */
  tableFigureMode: SpeechTableFigureMode;
  /** Dim inactive paragraphs while TTS / Follow dock is spotlighting the active block. */
  spotlightMode: boolean;
  /** Visual tracking cue for active Follow & Listen words. */
  wordHighlightStyle: WordHighlightStyle;
  /** Dual-layer focus: show a subtle background track across the current spoken sentence. */
  sentenceTrack: boolean;
  dockMode: WordGlowDockMode;
  /** Offline Android synthesis strategy: auto (WAV-ahead on neural packs), stream (QUEUE_ADD), or wav_ahead (MediaPlayer + envelope sync). */
  offlineSynthesisMode: OfflineSynthesisMode;
  /** Group consecutive short sentences from the same paragraph so neural engines deliver natural cross-sentence intonation. */
  multiSentenceGrouping: boolean;
  /** Gently slow dense dosing/numeric sentences and warning callouts while keeping prose brisk. */
  contextPacing: boolean;
  /** Play subtle soft cue chimes before Table, Figure, and Callout transitions. */
  cueTones: boolean;
  /** Read structured comparison tables as row-by-row "Column: value" pairs when tableFigureMode is 'read'. */
  tableRowNarration: boolean;
  /** Step back ~1.8s when resuming after a pause longer than 8s or after a phone call. */
  smartRewindOnResume: boolean;
  /** Optional low-volume filtered noise bed to mask silence drops between offline neural clips. */
  ambientRoomTone: AmbientRoomToneMode;
  customPronunciations: CustomPronunciationRule[];
}

export const NEURAL_VOICE_OPTIONS: ReadonlyArray<{
  id: NeuralTtsVoice;
  label: string;
  tone: string;
}> = [
  { id: 'Kore', label: 'Kore', tone: 'Clear, balanced clinical narrator' },
  { id: 'Puck', label: 'Puck', tone: 'Warm, engaging tutor' },
  { id: 'Charon', label: 'Charon', tone: 'Calm, deep documentary' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Crisp, focused briskness' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Soft, steady clarity' },
];

const NEURAL_VOICE_SET = new Set<NeuralTtsVoice>(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

export const SPEECH_PREFERENCES_STORAGE_KEY = 'vade_speech_preferences_v1';

export const MIN_SPEECH_RATE = 0.6;
export const MAX_SPEECH_RATE = 2.2;
export const SPEECH_RATE_FINE_STEP = 0.05;
export const SPEECH_RATE_OPTIONS: ReadonlyArray<number> = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
export const FINE_SPEECH_RATE_PRESETS: ReadonlyArray<number> = [
  0.6,
  0.8,
  1.0,
  1.2,
  1.4,
  1.6,
  1.8,
  2.0,
];

export const MIN_SPEECH_PITCH = 0.7;
export const MAX_SPEECH_PITCH = 1.5;
export const SPEECH_PITCH_OPTIONS: ReadonlyArray<number> = [0.8, 0.9, 1.0, 1.1, 1.25, 1.4];

export const DEFAULT_SPEECH_PREFERENCES: SpeechPreferences = {
  voiceId: null,
  androidEnginePackage: null,
  voiceProvider: 'device',
  kokoroSpeaker: 16,
  kokoroFast: true,
  multiTtsPrime: false,
  neuralVoice: 'Kore',
  rate: 1.0,
  pitch: 1.0,
  autoAdvancePages: true,
  autoReadReviewCards: false,
  expandClinicalNotation: true,
  cleanNarration: true,
  naturalPauses: true,
  tableFigureMode: 'summary',
  spotlightMode: true,
  wordHighlightStyle: 'pill',
  sentenceTrack: true,
  dockMode: 'pacer',
  offlineSynthesisMode: 'auto',
  multiSentenceGrouping: true,
  contextPacing: true,
  cueTones: false,
  tableRowNarration: true,
  smartRewindOnResume: true,
  ambientRoomTone: 'off',
  customPronunciations: [],
};

export function clampSpeechRate(rate: number): number {
  if (!Number.isFinite(rate)) return DEFAULT_SPEECH_PREFERENCES.rate;
  const clamped = Math.min(MAX_SPEECH_RATE, Math.max(MIN_SPEECH_RATE, rate));
  return Math.round(clamped * 100) / 100;
}

export function clampSpeechPitch(pitch: number): number {
  if (!Number.isFinite(pitch)) return DEFAULT_SPEECH_PREFERENCES.pitch;
  const clamped = Math.min(MAX_SPEECH_PITCH, Math.max(MIN_SPEECH_PITCH, pitch));
  return Math.round(clamped * 100) / 100;
}

export function adjustSpeechRate(currentRate: number, delta: number): number {
  const safe = clampSpeechRate(currentRate);
  const raw = safe + delta;
  const snapped = Math.round(raw * 20) / 20;
  return clampSpeechRate(snapped);
}

export function formatSpeechRate(rate: number): string {
  const safe = clampSpeechRate(rate);
  if (Math.abs(safe * 10 - Math.round(safe * 10)) < 0.005) {
    return `${safe.toFixed(1)}×`;
  }
  return `${safe.toFixed(2)}×`;
}

export function stepSpeechRate(currentRate: number): number {
  const safe = clampSpeechRate(currentRate);
  for (const opt of SPEECH_RATE_OPTIONS) {
    if (opt > safe + 0.04) return opt;
  }
  return SPEECH_RATE_OPTIONS[0];
}

export function stepSpeechPitch(currentPitch: number): number {
  const safe = clampSpeechPitch(currentPitch);
  for (const opt of SPEECH_PITCH_OPTIONS) {
    if (opt > safe + 0.04) return opt;
  }
  return SPEECH_PITCH_OPTIONS[0];
}

export function sanitizeCustomPronunciationRules(
  raw: unknown
): CustomPronunciationRule[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CustomPronunciationRule[] = [];

  for (let i = 0; i < raw.length && out.length < 250; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const pattern = typeof rec.pattern === 'string' ? rec.pattern.trim().slice(0, 80) : '';
    const spoken = typeof rec.spoken === 'string' ? rec.spoken.trim().slice(0, 160) : '';
    if (!pattern || !spoken) continue;

    const matchCase = typeof rec.matchCase === 'boolean' ? rec.matchCase : true;
    const wholeWord = typeof rec.wholeWord === 'boolean' ? rec.wholeWord : true;
    const dedupeKey = `${matchCase ? pattern : pattern.toLowerCase()}::${wholeWord ? '1' : '0'}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const id =
      typeof rec.id === 'string' && rec.id.trim().length > 0
        ? rec.id.trim().slice(0, 64)
        : `pron_${i}_${pattern.slice(0, 12).replace(/[^a-zA-Z0-9]/g, '')}`;

    out.push({
      id,
      pattern,
      spoken,
      matchCase,
      wholeWord,
    });
  }

  return out;
}

export function sanitizeSpeechPreferences(raw: unknown): SpeechPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SPEECH_PREFERENCES, customPronunciations: [] };
  }
  const obj = raw as Record<string, unknown>;
  const voiceId =
    typeof obj.voiceId === 'string' && obj.voiceId.trim().length > 0
      ? obj.voiceId.trim().slice(0, 200)
      : null;
  const androidEnginePackage =
    typeof obj.androidEnginePackage === 'string' && obj.androidEnginePackage.trim().length > 0
      ? obj.androidEnginePackage.trim().slice(0, 200)
      : null;
  const voiceProvider: SpeechVoiceProvider =
    obj.voiceProvider === 'neural' || obj.voiceProvider === 'kokoro' ? obj.voiceProvider : 'device';
  const rawNeuralVoice = typeof obj.neuralVoice === 'string' ? (obj.neuralVoice as NeuralTtsVoice) : 'Kore';
  const neuralVoice: NeuralTtsVoice = NEURAL_VOICE_SET.has(rawNeuralVoice)
    ? rawNeuralVoice
    : DEFAULT_SPEECH_PREFERENCES.neuralVoice;
  const tableFigureMode: SpeechTableFigureMode =
    obj.tableFigureMode === 'read' ||
    obj.tableFigureMode === 'summary' ||
    obj.tableFigureMode === 'skip'
      ? obj.tableFigureMode
      : DEFAULT_SPEECH_PREFERENCES.tableFigureMode;
  const dockMode: WordGlowDockMode =
    obj.dockMode === 'speech' ? 'speech' : 'pacer';
  const wordHighlightStyle: WordHighlightStyle =
    obj.wordHighlightStyle === 'pill' ||
    obj.wordHighlightStyle === 'underline' ||
    obj.wordHighlightStyle === 'contrast'
      ? obj.wordHighlightStyle
      : DEFAULT_SPEECH_PREFERENCES.wordHighlightStyle;

  const offlineSynthesisMode: OfflineSynthesisMode =
    obj.offlineSynthesisMode === 'stream' ||
    obj.offlineSynthesisMode === 'wav_ahead' ||
    obj.offlineSynthesisMode === 'auto'
      ? obj.offlineSynthesisMode
      : DEFAULT_SPEECH_PREFERENCES.offlineSynthesisMode;
  const ambientRoomTone: AmbientRoomToneMode =
    obj.ambientRoomTone === 'subtle' ||
    obj.ambientRoomTone === 'warm' ||
    obj.ambientRoomTone === 'off'
      ? obj.ambientRoomTone
      : DEFAULT_SPEECH_PREFERENCES.ambientRoomTone;

  return {
    voiceId,
    androidEnginePackage,
    voiceProvider,
    kokoroSpeaker: KOKORO_SPEAKERS.find(s => s.id === obj.kokoroSpeaker)?.id ?? DEFAULT_SPEECH_PREFERENCES.kokoroSpeaker,
    kokoroFast: obj.kokoroFast !== false,
    multiTtsPrime: obj.multiTtsPrime === true,
    neuralVoice,
    rate:
      typeof obj.rate === 'number'
        ? clampSpeechRate(obj.rate)
        : DEFAULT_SPEECH_PREFERENCES.rate,
    pitch:
      typeof obj.pitch === 'number'
        ? clampSpeechPitch(obj.pitch)
        : DEFAULT_SPEECH_PREFERENCES.pitch,
    autoAdvancePages:
      typeof obj.autoAdvancePages === 'boolean'
        ? obj.autoAdvancePages
        : DEFAULT_SPEECH_PREFERENCES.autoAdvancePages,
    autoReadReviewCards:
      typeof obj.autoReadReviewCards === 'boolean'
        ? obj.autoReadReviewCards
        : DEFAULT_SPEECH_PREFERENCES.autoReadReviewCards,
    expandClinicalNotation:
      typeof obj.expandClinicalNotation === 'boolean'
        ? obj.expandClinicalNotation
        : DEFAULT_SPEECH_PREFERENCES.expandClinicalNotation,
    cleanNarration:
      typeof obj.cleanNarration === 'boolean'
        ? obj.cleanNarration
        : DEFAULT_SPEECH_PREFERENCES.cleanNarration,
    naturalPauses:
      typeof obj.naturalPauses === 'boolean'
        ? obj.naturalPauses
        : DEFAULT_SPEECH_PREFERENCES.naturalPauses,
    tableFigureMode,
    spotlightMode:
      typeof obj.spotlightMode === 'boolean'
        ? obj.spotlightMode
        : DEFAULT_SPEECH_PREFERENCES.spotlightMode,
    wordHighlightStyle,
    sentenceTrack:
      typeof obj.sentenceTrack === 'boolean'
        ? obj.sentenceTrack
        : DEFAULT_SPEECH_PREFERENCES.sentenceTrack,
    dockMode,
    offlineSynthesisMode,
    multiSentenceGrouping:
      typeof obj.multiSentenceGrouping === 'boolean'
        ? obj.multiSentenceGrouping
        : DEFAULT_SPEECH_PREFERENCES.multiSentenceGrouping,
    contextPacing:
      typeof obj.contextPacing === 'boolean'
        ? obj.contextPacing
        : DEFAULT_SPEECH_PREFERENCES.contextPacing,
    cueTones:
      typeof obj.cueTones === 'boolean'
        ? obj.cueTones
        : DEFAULT_SPEECH_PREFERENCES.cueTones,
    tableRowNarration:
      typeof obj.tableRowNarration === 'boolean'
        ? obj.tableRowNarration
        : DEFAULT_SPEECH_PREFERENCES.tableRowNarration,
    smartRewindOnResume:
      typeof obj.smartRewindOnResume === 'boolean'
        ? obj.smartRewindOnResume
        : DEFAULT_SPEECH_PREFERENCES.smartRewindOnResume,
    ambientRoomTone,
    customPronunciations: sanitizeCustomPronunciationRules(obj.customPronunciations),
  };
}

export function loadSpeechPreferences(
  storage?: Pick<Storage, 'getItem'>
): SpeechPreferences {
  try {
    const store =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    const raw = store?.getItem(SPEECH_PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SPEECH_PREFERENCES, customPronunciations: [] };
    return sanitizeSpeechPreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SPEECH_PREFERENCES, customPronunciations: [] };
  }
}

export function saveSpeechPreferences(
  prefs: SpeechPreferences,
  storage?: Pick<Storage, 'setItem'>
): SpeechPreferences {
  const sanitized = sanitizeSpeechPreferences(prefs);
  try {
    const store =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    store?.setItem(SPEECH_PREFERENCES_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota / private mode failures
  }
  return sanitized;
}

export function mergeCustomPronunciationLists(
  existing: ReadonlyArray<CustomPronunciationRule>,
  incoming: ReadonlyArray<CustomPronunciationRule>
): CustomPronunciationRule[] {
  return sanitizeCustomPronunciationRules([...incoming, ...existing]);
}
