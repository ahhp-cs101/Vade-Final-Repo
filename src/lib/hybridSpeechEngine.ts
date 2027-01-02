/**
 * On-Device Smart Medical Speech Engine.
 *
 * Coordinates:
 * - Native Android TextToSpeech (engine selection, installed device voices, pitch, speed, locale fallback)
 * - Web / PWA SpeechSynthesis (installed system voices, pitch, speed, locale fallback)
 * - Word-by-word progress emission for synced Word Glow highlighting
 * - OS Lock-Screen & Bluetooth MediaSession + Android foreground mediaPlayback lifecycle
 */

import type { BookAbbreviationEntry } from '../types/vade';
import { timingForVoice } from './offlineNarration';
import {
  estimateContextPacingMultiplier,
  multiTtsPacing,
  formatSpokenTextForOfflineLecturer,
  planAndroidNarration,
  isSentenceTerminalToken,
  normalizeClinicalTextForSpeech,
  resolveChunkWordIndexAtCharOffset,
  resolveChunkWordIndexAtProgress,
  sliceSpeechChunkFromWord,
  splitUtteranceAtNaturalBoundaries,
  type SpeechSentenceChunk,
} from './clinicalSpeechNormalizer';
import {
  isAndroidNativeTtsSupported,
  nativeStartMediaSession,
  nativeStartOrUpdateMediaSession,
  nativeStopMediaSession,
  nativeTtsClearWavCache,
  nativeTtsGetCapabilities,
  nativeTtsOpenSettings,
  nativeTtsPauseWav,
  nativeTtsPlayEarcon,
  nativeTtsPlaySilence,
  nativeTtsPlayWav,
  nativeTtsResumeWav,
  nativeTtsSeekWav,
  nativeTtsSetEngine,
  nativeTtsSetVolume,
  nativeTtsSetWavRate,
  nativeTtsSpeak,
  nativeTtsStop,
  nativeTtsStopWav,
  nativeTtsSynthesizeToFile,
  synthesizeKokoro,
  subscribeNativeTtsEvents,
} from './nativeTtsBridge';
import {
  clampSpeechPitch,
  clampSpeechRate,
  type SpeechPreferences,
} from './speechPreferences';
import {
  createRoomToneController,
  saveLastListeningPosition,
} from './speechListeningExtras';
import { fetchOrLoadNeuralTtsWav, prefetchNeuralTtsClip } from './neuralTtsClient';
import {
  buildWordTimingWindows,
  computeWavEnergyEnvelope,
  estimateWordSpokenWeight,
  refineWordTimingWindowsWithEnvelope,
  resolveWordIndexFromTimingWindows,
  type WordTimingWindow,
} from './neuralAudioTiming';
import { markdownSpeechParts } from './markdownEngine';
import {
  IDLE_GLOBAL_SPEECH_SNAPSHOT,
  getGlobalSpeechStateSnapshot,
  publishGlobalSpeechState,
  subscribeGlobalSpeechState,
  type GlobalSpeechStateSnapshot,
  type SpeechPlaybackStatus,
} from './globalSpeechState';

export {
  getGlobalSpeechStateSnapshot,
  subscribeGlobalSpeechState,
  type GlobalSpeechStateSnapshot,
  type SpeechPlaybackStatus,
};

export type SpeechEngineSource = 'device' | 'neural';

export interface SpeechMediaContext {
  title: string;
  subtitle: string;
}

export interface SpeechStatusSnapshot {
  androidMode?: 'Stream' | 'WAV-Ahead' | 'Kokoro';
  status: SpeechPlaybackStatus;
  source: SpeechEngineSource | null;
  pageNumber: number | null;
  chunkIndex: number;
  wordIndex: number | null;
  fallbackNotice?: string;
}

export interface SpeechUnavailableInfo {
  platform: 'android' | 'web';
  needsTtsSetup: boolean;
  reason?: string;
  message: string;
}

export interface PlayChunkSequenceCallbacks {
  onStatusChange?: (snap: SpeechStatusSnapshot) => void;
  onWordChange?: (pageNumber: number, wordIndex: number) => void;
  onChunkStart?: (chunk: SpeechSentenceChunk, source: SpeechEngineSource) => void;
  onSequenceComplete?: () => void;
  onSpeechUnavailable?: (info: SpeechUnavailableInfo) => void;
  onRequestPrevTrack?: () => void;
  onRequestNextTrack?: () => void;
}

export interface DeviceVoiceOption {
  id: string;
  name: string;
  locale: string;
  label: string;
  languageLabel: string;
  requiresNetwork: boolean;
}

export interface DeviceTtsEngineOption {
  name: string;
  label: string;
  isDefault: boolean;
}

export interface DeviceSpeechCapabilities {
  platform: 'android' | 'web';
  available: boolean;
  needsTtsSetup: boolean;
  errorReason?: string;
  enginePackage: string | null;
  engines: DeviceTtsEngineOption[];
  voices: DeviceVoiceOption[];
  activeVoiceId: string | null;
  activeLocale: string | null;
}

import {formatAndroidVoiceDisplayLabel,resolveWebSpeechVoiceAndLang} from './speechVoices';
export {resolveWebSpeechVoiceAndLang,type WebVoiceLike} from './speechVoices';

function listWebSpeechVoices(): DeviceVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  let raw: SpeechSynthesisVoice[] = [];
  try {
    raw = window.speechSynthesis.getVoices() ?? [];
  } catch {
    return [];
  }
  const seen = new Set<string>();
  const navLang = (typeof navigator !== 'undefined' ? navigator.language : 'en-US') || 'en-US';
  const navBase = navLang.toLowerCase().split('-')[0];

  const unique: SpeechSynthesisVoice[] = [];
  for (const v of raw) {
    if (!/^en(?:[-_]|$)/i.test(v.lang)) continue;
    const id = v.voiceURI || v.name;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    unique.push(v);
  }

  unique.sort((a, b) => {
    const aLang = (a.lang || '').toLowerCase();
    const bLang = (b.lang || '').toLowerCase();
    const aPrio = aLang.startsWith('en') ? 0 : aLang.startsWith(navBase) ? 1 : 2;
    const bPrio = bLang.startsWith('en') ? 0 : bLang.startsWith(navBase) ? 1 : 2;
    if (aPrio !== bPrio) return aPrio - bPrio;
    if (a.localService !== b.localService) return a.localService ? -1 : 1;
    const langCmp = aLang.localeCompare(bLang);
    if (langCmp !== 0) return langCmp;
    return a.name.localeCompare(b.name);
  });

  return unique.map((v) => ({
    id: v.voiceURI || v.name,
    name: v.name,
    locale: v.lang || 'default',
    label: v.lang ? `${v.name} (${v.lang})` : v.name,
    languageLabel: v.lang || 'System Default',
    requiresNetwork: !v.localService,
  }));
}

/**
 * Fetches installed speech engines (Android) and installed device voices (Android or Web).
 */
export async function getDeviceSpeechCapabilities(): Promise<DeviceSpeechCapabilities> {
  if (isAndroidNativeTtsSupported()) {
    const nativeCaps = await nativeTtsGetCapabilities();
    if (!nativeCaps) {
      return {
        platform: 'android',
        available: false,
        needsTtsSetup: true,
        errorReason: 'missing_engine',
        enginePackage: null,
        engines: [],
        voices: [],
        activeVoiceId: null,
        activeLocale: null,
      };
    }
    return {
      platform: 'android',
      available: nativeCaps.available,
      needsTtsSetup: nativeCaps.needsTtsSetup,
      errorReason: nativeCaps.errorReason,
      enginePackage: nativeCaps.enginePackage ?? nativeCaps.defaultEnginePackage ?? null,
      engines: nativeCaps.engines,
      voices: nativeCaps.voices.map((v) => ({
        id: v.id,
        name: v.name,
        locale: v.locale,
        label: formatAndroidVoiceDisplayLabel(v.name, v.languageLabel, v.locale),
        languageLabel: v.languageLabel || v.locale,
        requiresNetwork: v.requiresNetwork,
      })),
      activeVoiceId: nativeCaps.activeVoiceId ?? null,
      activeLocale: nativeCaps.activeLocale ?? null,
    };
  }

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const webVoices = listWebSpeechVoices();
  const navLang = typeof navigator !== 'undefined' ? navigator.language : 'en-US';
  const picked = resolveWebSpeechVoiceAndLang(webVoices.map((v) => ({
    voiceURI: v.id,
    name: v.name,
    lang: v.locale,
    localService: !v.requiresNetwork,
  })), null, navLang);

  return {
    platform: 'web',
    available: supported,
    needsTtsSetup: !supported,
    errorReason: supported ? undefined : 'speech_synthesis_unsupported',
    enginePackage: null,
    engines: [],
    voices: webVoices,
    activeVoiceId: picked.voice?.voiceURI ?? picked.voice?.name ?? null,
    activeLocale: picked.lang,
  };
}

/**
 * Switches Android's active TextToSpeech engine package and refreshes capabilities.
 */
export async function setAndroidSpeechEngine(
  enginePackage: string | null
): Promise<DeviceSpeechCapabilities | null> {
  if (!isAndroidNativeTtsSupported()) return null;
  const nativeCaps = await nativeTtsSetEngine(enginePackage);
  if (!nativeCaps) return null;
  return {
    platform: 'android',
    available: nativeCaps.available,
    needsTtsSetup: nativeCaps.needsTtsSetup,
    errorReason: nativeCaps.errorReason,
    enginePackage: nativeCaps.enginePackage ?? nativeCaps.defaultEnginePackage ?? null,
    engines: nativeCaps.engines,
    voices: nativeCaps.voices.map((v) => ({
      id: v.id,
      name: v.name,
      locale: v.locale,
      label: formatAndroidVoiceDisplayLabel(v.name, v.languageLabel, v.locale),
      languageLabel: v.languageLabel || v.locale,
      requiresNetwork: v.requiresNetwork,
    })),
    activeVoiceId: nativeCaps.activeVoiceId ?? null,
    activeLocale: nativeCaps.activeLocale ?? null,
  };
}

/**
 * Opens Android system Text-to-Speech settings so the user can install or select an engine/voice pack.
 */
export async function openAndroidTtsSettings(): Promise<boolean> {
  return nativeTtsOpenSettings();
}

export function subscribeDeviceVoicesChanged(onVoicesChanged: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return () => {};
  }
  const ss = window.speechSynthesis;
  const handler = () => onVoicesChanged();
  if (typeof ss.addEventListener === 'function') {
    ss.addEventListener('voiceschanged', handler);
    return () => {
      ss.removeEventListener('voiceschanged', handler);
    };
  }
  return () => {};
}

/**
 * Estimates device TTS utterance duration in milliseconds using expanded digit lengths,
 * spoken character density, punctuation pauses, playback speed, and adaptive voice rate scaling.
 */
export function estimateUtteranceDurationMs(
  text: string,
  rate: number,
  observedRateScale = 1.0
): number {
  const expanded = text.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (numStr) => {
    const clean = numStr.replace(/[.,]/g, '');
    if (numStr.includes('.')) return 'x'.repeat(Math.max(12, 7 + clean.length * 4));
    if (clean.length <= 1) return 'xxxx';
    if (clean.length === 2) return 'xxxxxxxxxx';
    if (clean.length === 3) return 'xxxxxxxxxxxxxx';
    return 'x'.repeat(Math.min(26, 8 + clean.length * 4));
  });
  const spokenChars = expanded.replace(/[\s,.;:!?،؛؟()[\]"'—–-]+/g, '').length;
  const clausePauses = (text.match(/[,;:،؛—–]/g) ?? []).length;
  const sentencePauses = (text.match(/[.!?؟]/g) ?? []).length;
  const baseMs = (spokenChars / 14.8) * 1000 + clausePauses * 135 + sentencePauses * 185;
  const safeRate = Math.max(0.5, Math.min(2.5, rate));
  const safeScale = Math.max(0.6, Math.min(1.65, observedRateScale));
  return Math.max(420, Math.round((baseMs / safeRate) * safeScale));
}

const NEURAL_OFFLINE_ENGINE_RE =
  /multitts|sherpa|piper|vits|onnx|kokoro|cosyvoice|f5tts|chattts|edge\.?tts/i;

/**
 * Identifies third-party offline neural Android TTS engines (such as MultiTTS,
 * Sherpa-ONNX, Piper, or VITS wrappers) where artificial pitch shifts can cause
 * metallic/phasey artifacts and punctuation + silence cues sound far more natural.
 */
export function isLikelyNeuralOfflineAndroidEngine(enginePackage?: string | null): boolean {
  if (!enginePackage) return false;
  return NEURAL_OFFLINE_ENGINE_RE.test(enginePackage);
}

/**
 * Builds normalized syllable/punctuation-weighted timing windows for a chunk so
 * device TTS engines that omit `onRangeStart` (common on third-party offline packs)
 * still keep the Word Glow pill aligned to spoken numbers, acronyms, and pauses.
 */
export function buildDeviceFallbackTimingWindows(
  chunk: SpeechSentenceChunk
): WordTimingWindow[] {
  if (chunk.wordTexts && chunk.wordTexts.length === chunk.wordWeights.length && chunk.wordTexts.length > 0) {
    return buildWordTimingWindows(
      chunk.wordWeights.map((w, idx) => ({
        wordIndex: w.wordIndex,
        weight: Math.max(0.15, estimateWordSpokenWeight(chunk.wordTexts![idx] ?? '')),
      }))
    );
  }
  return [];
}

// Sherpa reports sample counts per generated segment. Anchor sentences only
// when those splits match the reader; abbreviations can change segmentation.
export function kokoroTimingWindows(
  chunk: SpeechSentenceChunk, samples: number[] = [], envelope: number[] = [], silenceThreshold = .06
): WordTimingWindow[] {
  const ends: number[] = [];
  const words = chunk.wordTexts ?? [];
  words.forEach((word, i) => {
    if (i === words.length - 1 || isSentenceTerminalToken(word, words[i-1], words[i+1])) ends.push(i + 1);
  });
  const match = ends.length === samples.length && words.length === chunk.wordWeights.length &&
    samples.every(n => Number.isSafeInteger(n) && n > 0);
  const counts = match ? samples : [1];
  const total = counts.reduce((a, b) => a + b, 0);
  let offset = 0;
  return counts.flatMap((count, i) => {
    const start = offset / total;
    offset += count;
    const end = offset / total;
    const weights = match ? chunk.wordWeights.slice(ends[i-1] ?? 0, ends[i]) : chunk.wordWeights;
    // The reader's normalized weights include spoken units, numbers and custom pronunciations.
    const windows = refineWordTimingWindowsWithEnvelope(buildWordTimingWindows(weights),
      envelope.slice(Math.round(start * envelope.length), Math.round(end * envelope.length)), silenceThreshold);
    return windows.map(w => ({
      wordIndex: w.wordIndex,
      startRatio: start + w.startRatio * (end - start),
      endRatio: start + w.endRatio * (end - start),
    }));
  });
}

/**
 * Resolves the fallback Word Glow wordIndex for device TTS engines without live
 * word boundary events, preferring syllable/punctuation weights when available.
 */
export function resolveDeviceFallbackWordIndex(
  chunk: SpeechSentenceChunk,
  progressRatio: number,
  precomputedWindows?: ReadonlyArray<WordTimingWindow>
): number {
  const windows =
    precomputedWindows && precomputedWindows.length > 0
      ? precomputedWindows
      : buildDeviceFallbackTimingWindows(chunk);
  if (windows.length > 0) {
    const resolved = resolveWordIndexFromTimingWindows(windows, progressRatio);
    if (resolved !== null) return resolved;
  }
  return resolveChunkWordIndexAtProgress(chunk, progressRatio);
}

export interface SpeechLookaheadCache {
  getOrNormalize: (chunk: SpeechSentenceChunk) => string;
  prefetch: (chunk: SpeechSentenceChunk | undefined) => void;
  invalidate: () => void;
  size: () => number;
}

export function createSpeechNormalizationCache(
  getOptions: () => {
    expandClinicalNotation: boolean;
    cleanNarration?: boolean;
    customRules: SpeechPreferences['customPronunciations'];
    bookAbbreviations: ReadonlyArray<BookAbbreviationEntry>;
  },
  maxEntries = 8
): SpeechLookaheadCache {
  const entries = new Map<string, string>();
  const makeKey = (chunk: SpeechSentenceChunk) =>
    `${chunk.chunkIndex}:${chunk.displayText}`;

  const setBounded = (key: string, value: string) => {
    if (entries.has(key)) {
      entries.delete(key);
    }
    entries.set(key, value);
    while (entries.size > maxEntries) {
      const oldestKey = entries.keys().next().value;
      if (oldestKey === undefined) break;
      entries.delete(oldestKey);
    }
  };

  const getOrNormalize = (chunk: SpeechSentenceChunk): string => {
    const key = makeKey(chunk);
    const cached = entries.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const opts = getOptions();
    const normalized =
      normalizeClinicalTextForSpeech(chunk.displayText, {
        expandClinicalNotation: opts.expandClinicalNotation,
        cleanNarration: opts.cleanNarration,
        customRules: opts.customRules,
        bookAbbreviations: opts.bookAbbreviations,
      }) || chunk.spokenText;
    setBounded(key, normalized);
    return normalized;
  };

  const prefetch = (chunk: SpeechSentenceChunk | undefined) => {
    if (!chunk) return;
    const key = makeKey(chunk);
    if (entries.has(key)) return;
    getOrNormalize(chunk);
  };

  return {
    getOrNormalize,
    prefetch,
    invalidate: () => entries.clear(),
    size: () => entries.size,
  };
}

let activeSessionStopFn: (() => void) | null = null;
let activeSessionIdCounter = 0;
let activeGlobalOwnerId = 0;

export function stopAllActiveVadeSpeech(): void {
  activeGlobalOwnerId = 0;
  if (activeSessionStopFn) {
    const fn = activeSessionStopFn;
    activeSessionStopFn = null;
    fn();
  }
  publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
  void nativeTtsStop();
  void nativeStopMediaSession();
}

function updateBrowserMediaSession(
  meta: SpeechMediaContext | undefined,
  playbackState: 'playing' | 'paused' | 'none',
  handlers?: {
    onPlay?: () => void;
    onPause?: () => void;
    onPrev?: () => void;
    onNext?: () => void;
    onSeekBackward?: () => void;
    onSeekForward?: () => void;
    onStop?: () => void;
  }
): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    const ms = navigator.mediaSession;
    ms.playbackState = playbackState;
    if (meta && typeof MediaMetadata !== 'undefined') {
      ms.metadata = new MediaMetadata({
        title: meta.title || 'Vade Clinical Reader',
        artist: meta.subtitle || 'Smart Medical Voice',
        album: 'Vade Read Aloud',
      });
    }
    ms.setActionHandler('play', handlers?.onPlay ?? null);
    ms.setActionHandler('pause', handlers?.onPause ?? null);
    ms.setActionHandler('previoustrack', handlers?.onPrev ?? null);
    ms.setActionHandler('nexttrack', handlers?.onNext ?? null);
    ms.setActionHandler('seekbackward', handlers?.onSeekBackward ?? null);
    ms.setActionHandler('seekforward', handlers?.onSeekForward ?? null);
    ms.setActionHandler('stop', handlers?.onStop ?? null);
  } catch {
    // Ignore unsupported browser MediaSession action handlers
  }
}

export interface SpeechSessionHandle {
  pause: () => void;
  resume: () => void;
  stop: () => void;
  jumpToChunk: (chunkIndex: number) => void;
  jumpToWord: (wordIndex: number) => boolean;
  rewindSeconds: (seconds?: number) => void;
  updatePreferences: (
    nextPrefs: SpeechPreferences,
    nextBookAbbreviations?: ReadonlyArray<BookAbbreviationEntry>
  ) => void;
  updateMediaContext: (meta: SpeechMediaContext) => void;
  setSleepTimer?: (mode: number | 'chapter' | null) => void;
}

export type SleepTimerMode = number | 'chapter' | null;

let activeSleepTimerMode: SleepTimerMode = null;
let activeSleepTimerEndMs: number | null = null;
let activeSleepTimerTickId: ReturnType<typeof setInterval> | null = null;
let activeSleepTimerOnExpire: (() => void) | null = null;
const sleepTimerListeners = new Set<(state: { mode: SleepTimerMode; remainingSec: number | null }) => void>();

function emitSleepTimerState() {
  const remainingSec =
    typeof activeSleepTimerMode === 'number' && activeSleepTimerEndMs !== null
      ? Math.max(0, Math.ceil((activeSleepTimerEndMs - Date.now()) / 1000))
      : null;
  const payload = { mode: activeSleepTimerMode, remainingSec };
  for (const fn of sleepTimerListeners) {
    try {
      fn(payload);
    } catch {
      // Ignore listener errors
    }
  }
}

export function getActiveSpeechSleepTimerState(): { mode: SleepTimerMode; remainingSec: number | null } {
  const remainingSec =
    typeof activeSleepTimerMode === 'number' && activeSleepTimerEndMs !== null
      ? Math.max(0, Math.ceil((activeSleepTimerEndMs - Date.now()) / 1000))
      : null;
  return { mode: activeSleepTimerMode, remainingSec };
}

export function subscribeSpeechSleepTimer(
  listener: (state: { mode: SleepTimerMode; remainingSec: number | null }) => void
): () => void {
  sleepTimerListeners.add(listener);
  listener(getActiveSpeechSleepTimerState());
  return () => {
    sleepTimerListeners.delete(listener);
  };
}

export function setActiveSpeechSleepTimer(mode: SleepTimerMode): void {
  if (activeSleepTimerTickId !== null) {
    clearInterval(activeSleepTimerTickId);
    activeSleepTimerTickId = null;
  }
  activeSleepTimerMode = mode;
  if (typeof mode === 'number' && mode > 0) {
    activeSleepTimerEndMs = Date.now() + Math.round(mode * 60 * 1000);
    activeSleepTimerTickId = setInterval(() => {
      if (activeSleepTimerEndMs === null) return;
      const remMs = activeSleepTimerEndMs - Date.now();
      // Gentle 4-second fade-out before pausing on Android
      if (remMs <= 4000 && remMs > 0) {
        const vol = Math.max(0.12, remMs / 4000);
        void nativeTtsSetVolume(vol);
      }
      if (remMs <= 0) {
        const expireCb = activeSleepTimerOnExpire;
        setActiveSpeechSleepTimer(null);
        void nativeTtsSetVolume(1.0);
        expireCb?.();
        return;
      }
      emitSleepTimerState();
    }, 1000);
  } else {
    activeSleepTimerEndMs = null;
    void nativeTtsSetVolume(1.0);
  }
  emitSleepTimerState();
}

// MediaPlayer supports a minimum speed of 0.5. Leave room for contextual pacing.
function synthesisSpeed(prefs: SpeechPreferences) {
  return prefs.voiceProvider === 'kokoro' && prefs.kokoroFast
    ? Math.min(1.5, 2 * clampSpeechRate(prefs.rate * (prefs.contextPacing ? 0.88 : 1)))
    : 1;
}

const MULTI_TTS = 'org.nobody.multitts';
let readerEngine: string | null = null;
export function usesMultiTts(prefs: SpeechPreferences, engine = readerEngine) {
  return prefs.voiceProvider === 'device' && prefs.offlineSynthesisMode !== 'stream' &&
    (prefs.androidEnginePackage ?? engine) === MULTI_TTS;
}

export async function discoverReaderEngine() {
  const caps = await nativeTtsGetCapabilities();
  readerEngine = caps?.enginePackage ?? caps?.defaultEnginePackage ?? null;
  return caps?.available && readerEngine === MULTI_TTS;
}

let primeId = 0;
function primeMultiTts(text: string, prefs: SpeechPreferences) {
  return nativeTtsSynthesizeToFile({
    text, utteranceId: `vade_prime_${Date.now()}_${++primeId}`, lang: 'en',
    pitch: prefs.pitch, voiceId: prefs.voiceId, multiTts: true, cacheOnly: true,
  });
}

/** Prime the opening sentence without starting playback. */
export function prepareOfflineLead(chunk: SpeechSentenceChunk, prefs: SpeechPreferences,
  bookAbbreviations: readonly BookAbbreviationEntry[] = []) {
  if (!isAndroidNativeTtsSupported() || activeGlobalOwnerId) return;
  const multi = usesMultiTts(prefs) && prefs.multiTtsPrime;
  if (!multi && prefs.voiceProvider !== 'kokoro') return;
  const base = chunk.blockKind === 'table' || chunk.blockKind === 'figure' ? chunk.spokenText :
    createSpeechNormalizationCache(() => ({
      expandClinicalNotation: prefs.expandClinicalNotation, cleanNarration: prefs.cleanNarration,
      customRules: prefs.customPronunciations, bookAbbreviations,
    })).getOrNormalize(chunk);
  const text = formatSpokenTextForOfflineLecturer(base, {
    multiTts: multi,
    sectionNumber: chunk.sectionNumber,
    endsListItem: chunk.endsListItem,
    isHeading: chunk.isHeading, naturalPauses: prefs.naturalPauses, blockKind: chunk.blockKind,
  });
  if (text && text.length <= 180) {
    if (multi) void primeMultiTts(text, prefs);
    else void synthesizeKokoro(text, prefs.kokoroSpeaker, synthesisSpeed(prefs), true);
  }
}

/**
 * Starts a managed multi-chunk on-device speech playback session with word-index tracking,
 * live rate/pitch/voice/engine switching, and OS media session integration.
 */
export function startHybridSpeechSession(params: {
  chunks: ReadonlyArray<SpeechSentenceChunk>;
  singleParagraphPreview?: boolean;
  nextPageLead?: () => Promise<SpeechSentenceChunk | undefined>;
  startChunkIndex?: number;
  prefs: SpeechPreferences;
  bookAbbreviations?: ReadonlyArray<BookAbbreviationEntry>;
  mediaContext?: SpeechMediaContext;
  callbacks?: PlayChunkSequenceCallbacks;
}): SpeechSessionHandle {
  // Ensure only one speech session produces audio at a time
  stopAllActiveVadeSpeech();

  let currentPrefs = params.prefs;
  let currentBookAbbreviations: ReadonlyArray<BookAbbreviationEntry> =
    params.bookAbbreviations ?? [];
  let currentMedia: SpeechMediaContext = params.mediaContext ?? {
    title: 'Vade Clinical Reader',
    subtitle: 'Read Aloud',
  };
  const rawChunks = params.chunks;
  let resolvedAndroidEnginePkg: string | null = params.prefs.androidEnginePackage ?? null;
  const multiTtsDelivery = () => currentPrefs.voiceProvider === 'device' &&
    (currentPrefs.androidEnginePackage ?? resolvedAndroidEnginePkg) === MULTI_TTS;
  const planChunks = () => {
    if (!isAndroidNativeTtsSupported() || currentPrefs.voiceProvider === 'neural') return rawChunks;
    const multiTts = multiTtsDelivery();
    // Preview sentences have one timing unit each. Group them just like
    // reader prose while preserving masked clozes and paragraph boundaries.
    const input = multiTts && params.singleParagraphPreview
      ? rawChunks.map(c => ({ ...c, wordTexts: [c.displayText] })) : rawChunks;
    return planAndroidNarration(input, { ...currentPrefs, multiTts });
  };
  let chunks = planChunks();
  const callbacks = params.callbacks ?? {};

  let destroyed = false;
  let paused = false;
  let pausedForFocus = false;
  let pausedAtMs = 0;
  let currentIdx = Math.max(
    0,
    Math.min(
      Math.max(0, chunks.length - 1),
      chunks !== rawChunks && typeof params.startChunkIndex === 'number'
        ? Math.max(
            0,
            chunks.findIndex(
              (c) => c.endWordIndex >= (rawChunks[params.startChunkIndex!]?.startWordIndex ?? 0)
            )
          )
        : params.startChunkIndex ?? 0
    )
  );
  let loopGeneration = 0;
  let progressIntervalId: number | null = null;
  let activeChunkAbort: (() => void) | null = null;
  let activePauseAbort: (() => void) | null = null;
  let activeAudioEl: HTMLAudioElement | null = null;
  let activeWavState: {
    utteranceId: string;
    filePath: string;
    positionMs: number;
    durationMs: number;
    chunk: SpeechSentenceChunk;
    windows: WordTimingWindow[];
    effectiveRate: number;
  } | null = null;
  let wavModeUnsupported = false;
  const usingKokoro = () => currentPrefs.voiceProvider === 'kokoro';
  let lastSavedPosAt = 0;
  let lastMediaPosSyncAt = 0;
  let isDucked = false;
  let activeChunkStartedAtMs = 0;
  let nativeSessionStarted = false;
  let nativeUnsub: (() => void) | null = null;
  let lastWordIdx: number | null = null;
  let pausedWordIdx: number | null = null;
  const requestedStart = rawChunks[params.startChunkIndex ?? 0]?.startWordIndex;
  let pendingSliceWordIdx: number | null = requestedStart !== undefined &&
    requestedStart > chunks[currentIdx]?.startWordIndex ? requestedStart : null;
  let observedDeviceRateScale = 1.0;
  let notationDirty = false;
  let sessionForceDevice = false;
  let neuralFallbackNotice: string | undefined = undefined;
  const roomTone = createRoomToneController();
  const getActiveFallbackNotice = () => neuralFallbackNotice;

  const persistResumeSnapshot = (force = false) => {
    const chunk = chunks[currentIdx];
    if (!chunk || !currentMedia.title) return;
    const now = Date.now();
    if (!force && now - lastSavedPosAt < 2500) return;
    lastSavedPosAt = now;
    saveLastListeningPosition({
      sourceKind: /note/i.test(currentMedia.subtitle) ? 'note' : 'book',
      sourceId: currentMedia.title,
      title: currentMedia.title,
      pageNumber: chunk.pageNumber,
      chunkIndex: currentIdx,
      wordIndex: lastWordIdx ?? chunk.startWordIndex,
    });
  };

  const applyEffectiveVolume = () => {
    const target = isDucked ? 0.25 : 1.0;
    void nativeTtsSetVolume(target);
    roomTone.setDuckFactor(target);
    if (activeAudioEl) {
      activeAudioEl.volume = target;
    }
  };

  const shouldUseWavAheadMode = (): boolean => {
    if (usingKokoro()) return true;
    if (!isAndroidNativeTtsSupported() || wavModeUnsupported) return false;
    if (resolveEffectiveSource() !== 'device') return false;
    const mode = currentPrefs.offlineSynthesisMode ?? 'auto';
    if (mode === 'stream') return false;
    if (mode === 'wav_ahead') return true;
    return isNativeNeuralEngine();
  };

  const getChunkEffectiveRate = (chunk: SpeechSentenceChunk): number => {
    const mult = multiTtsDelivery() && currentPrefs.contextPacing
      ? multiTtsPacing(chunk) : estimateContextPacingMultiplier(chunk, currentPrefs.contextPacing);
    return clampSpeechRate(currentPrefs.rate * mult);
  };

  const maybePlayCueEarcon = (chunk: SpeechSentenceChunk) => {
    if (!currentPrefs.cueTones) return;
    if (chunk.blockKind === 'table' || chunk.blockKind === 'figure' || chunk.blockKind === 'callout') {
      void nativeTtsPlayEarcon(chunk.blockKind);
    }
  };

  activeSleepTimerOnExpire = () => {
    if (!destroyed && !paused) {
      pause();
    }
  };

  const isNativeNeuralEngine = () =>
    isLikelyNeuralOfflineAndroidEngine(
      currentPrefs.androidEnginePackage ?? resolvedAndroidEnginePkg
    );

  // Decide Auto only after Android has identified the system voice. A hung
  // engine must not block the streaming fallback indefinitely.
  let engineReady: Promise<void> | undefined;
  const discoverEngine = () => engineReady ??= new Promise<void>((resolve) => {
    let expired = false;
    const timer = setTimeout(() => { expired = true; resolve(); }, 1800);
    void nativeTtsGetCapabilities().then(caps => {
      if (!expired && !destroyed && !currentPrefs.androidEnginePackage) {
        resolvedAndroidEnginePkg = caps?.enginePackage ?? caps?.defaultEnginePackage ?? null;
        readerEngine = resolvedAndroidEnginePkg;
        if (multiTtsDelivery()) {
          const word = pendingSliceWordIdx ?? chunks[currentIdx]?.startWordIndex;
          chunks = planChunks();
          const idx = chunks.findIndex(c => c.endWordIndex >= word);
          if (idx >= 0) {
            currentIdx = idx;
            pendingSliceWordIdx = word > chunks[idx].startWordIndex ? word : null;
          }
        }
      }
    }).finally(() => {
      clearTimeout(timer);
      resolve();
    });
  });

  const resolveEffectiveSource = (): SpeechEngineSource =>
    !sessionForceDevice && currentPrefs.voiceProvider === 'neural' ? 'neural' : 'device';

  const getChunkSpokenText = (chunk: SpeechSentenceChunk): string => {
    if (chunk.blockKind === 'table' || chunk.blockKind === 'figure') {
      return chunk.spokenText;
    }
    return normalizationCache.getOrNormalize(chunk);
  };

  const sessionOwnerId = ++activeSessionIdCounter;
  activeGlobalOwnerId = sessionOwnerId;

  const normalizationCache = createSpeechNormalizationCache(() => ({
    expandClinicalNotation: currentPrefs.expandClinicalNotation,
    cleanNarration: currentPrefs.cleanNarration,
    customRules: currentPrefs.customPronunciations,
    bookAbbreviations: currentBookAbbreviations,
  }));

  const emitGlobalPlaybackSnapshot = (status: SpeechPlaybackStatus) => {
    if (destroyed || activeGlobalOwnerId !== sessionOwnerId) return;
    if (status === 'idle') {
      publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
      return;
    }
    const chunk = chunks[currentIdx];
    const hasNext =
      currentIdx + 1 < chunks.length || Boolean(callbacks.onRequestNextTrack);
    publishGlobalSpeechState({
      active: true,
      status,
      title: currentMedia.title || 'Vade Clinical Reader',
      subtitle: currentMedia.subtitle || 'Read Aloud',
      pageNumber: chunk?.pageNumber ?? null,
      canSkipNext: hasNext,
      togglePause: () => {
        if (paused) resume();
        else pause();
      },
      skipNext: () => {
        if (currentIdx + 1 < chunks.length) {
          jumpToChunk(currentIdx + 1);
        } else {
          callbacks.onRequestNextTrack?.();
        }
      },
      stop: () => destroySession(),
    });
  };

  const emitStatus = (
    status: SpeechPlaybackStatus,
    source: SpeechEngineSource | null,
    wordIndex: number | null,
    fallbackNotice?: string
  ) => {
    if (destroyed) return;
    const chunk = chunks[currentIdx];
    callbacks.onStatusChange?.({
      status,
      source,
      ...(source === 'device' && isAndroidNativeTtsSupported() && status === 'playing'
        ? { androidMode: usingKokoro() ? 'Kokoro' as const : activeWavState ? 'WAV-Ahead' as const : 'Stream' as const } : {}),
      pageNumber: chunk?.pageNumber ?? null,
      chunkIndex: currentIdx,
      wordIndex,
      fallbackNotice,
    });
  };

  const cleanupCurrentPlayback = () => {
    if (progressIntervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(progressIntervalId);
      progressIntervalId = null;
    }
    if (activePauseAbort) {
      const pauseFn = activePauseAbort;
      activePauseAbort = null;
      pauseFn();
    }
    if (activeChunkAbort) {
      const fn = activeChunkAbort;
      activeChunkAbort = null;
      fn();
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.src = '';
      } catch {
        // Ignore
      }
      activeAudioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    if (activeWavState) {
      activeWavState = null;
      void nativeTtsStopWav();
    }
    void nativeTtsStop();
  };

  const destroySession = () => {
    if (destroyed) return;
    persistResumeSnapshot(true);
    destroyed = true;
    roomTone.stop();
    if (activeSleepTimerOnExpire) {
      activeSleepTimerOnExpire = null;
    }
    normalizationCache.invalidate();
    cleanupCurrentPlayback();
    void nativeTtsClearWavCache();
    if (nativeUnsub) {
      nativeUnsub();
      nativeUnsub = null;
    }
    if (nativeSessionStarted) {
      nativeSessionStarted = false;
      void nativeStopMediaSession();
    }
    updateBrowserMediaSession(undefined, 'none');
    if (activeGlobalOwnerId === sessionOwnerId) {
      activeGlobalOwnerId = 0;
      publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
    }
    callbacks.onStatusChange?.({
      status: 'idle',
      source: null,
      pageNumber: null,
      chunkIndex: 0,
      wordIndex: null,
    });
  };

  activeSessionStopFn = destroySession;

  const syncMediaTransport = (isPlaying: boolean) => {
    updateBrowserMediaSession(
      currentMedia,
      isPlaying ? 'playing' : 'paused',
      {
        onPlay: () => resume(),
        onPause: () => pause(),
        onPrev: () => {
          if (currentIdx > 0) {
            jumpToChunk(currentIdx - 1);
          } else {
            callbacks.onRequestPrevTrack?.();
          }
        },
        onNext: () => {
          if (currentIdx + 1 < chunks.length) {
            jumpToChunk(currentIdx + 1);
          } else {
            callbacks.onRequestNextTrack?.();
          }
        },
        onSeekBackward: () => rewindSeconds(10),
        onSeekForward: () => {
          if (currentIdx + 1 < chunks.length) {
            jumpToChunk(currentIdx + 1);
          } else {
            callbacks.onRequestNextTrack?.();
          }
        },
        onStop: () => destroySession(),
      }
    );
    // Android already updated the notification and must retain its focus request.
    if (!pausedForFocus && isAndroidNativeTtsSupported()) {
      const positionMs = activeWavState ? Math.max(0, Math.round(activeWavState.positionMs)) : -1;
      const durationMs = activeWavState ? Math.max(0, Math.round(activeWavState.durationMs)) : -1;
      const speed = activeWavState?.effectiveRate ?? currentPrefs.rate;
      if (!nativeSessionStarted) {
        nativeSessionStarted = true;
        void nativeStartMediaSession({
          title: currentMedia.title,
          subtitle: currentMedia.subtitle,
          isPlaying,
          positionMs,
          durationMs,
          speed,
        });
      } else {
        void nativeStartOrUpdateMediaSession({
          title: currentMedia.title,
          subtitle: currentMedia.subtitle,
          isPlaying,
          positionMs,
          durationMs,
          speed,
        });
      }
    }
  };

  const buildAndroidUnavailableMessage = (reason?: string): string => {
    if (reason === 'missing_engine') {
      return 'No Android speech engine found. Open Android TTS settings to install or enable one.';
    }
    if (reason === 'missing_voice_data') {
      return 'No voice data installed for Android TTS. Open Android TTS settings to download a voice.';
    }
    return 'Android speech engine is not ready. Check Android TTS settings.';
  };

  const getChunkPitch = (chunk: SpeechSentenceChunk, isAndroidNative: boolean): number => {
    if (!currentPrefs.naturalPauses || !chunk.isHeading) return currentPrefs.pitch;
    // Skip synthetic pitch lift on offline neural engines (e.g. MultiTTS) to avoid metallic artifacts
    if (isAndroidNative && isNativeNeuralEngine()) return currentPrefs.pitch;
    return clampSpeechPitch(currentPrefs.pitch + 0.05);
  };

  const getAndroidSpokenText = (chunk: SpeechSentenceChunk): string => {
    const base = getChunkSpokenText(chunk);
    return formatSpokenTextForOfflineLecturer(base, {
      multiTts: multiTtsDelivery(),
      sectionNumber: chunk.sectionNumber,
      endsListItem: chunk.endsListItem,
      isHeading: chunk.isHeading,
      naturalPauses: currentPrefs.naturalPauses,
      blockKind: chunk.blockKind,
    });
  };

  const scaleNaturalPauseMs = (pauseMs: number | undefined): number => {
    if (!currentPrefs.naturalPauses || !pauseMs || pauseMs <= 0) return 0;
    return Math.min(
      520,
      Math.max(90, Math.round(pauseMs / Math.max(0.75, Math.min(1.5, currentPrefs.rate))))
    );
  };

  const runAndroidQueuedLoop = async (myGeneration: number): Promise<void> => {
    const startChunkIdx = currentIdx;
    const startSliceWord = pendingSliceWordIdx;
    pendingSliceWordIdx = null;

    if (startChunkIdx >= chunks.length) return;

    const MAX_QUEUED_SPEECH_ITEMS = 2; // Active utterance + up to 2 queued ahead for gapless synthesis
    type NativeQueueEntry =
      | {
          kind: 'speech';
          utteranceId: string;
          chunkIdx: number;
          chunk: SpeechSentenceChunk;
          spokenText: string;
          seg: { text: string; start: number; end: number };
          segIdx: number;
          multipleSegments: boolean;
          isFirstSegOfChunk: boolean;
          isLastSegOfChunk: boolean;
          fallbackWindows: WordTimingWindow[];
          estDurationMs: number;
          baseDurationAtCurrentRate: number;
          pitch: number;
          maxEmittedWordIdx: number;
        }
      | {
          kind: 'silence';
          utteranceId: string;
          chunkIdx: number;
          durationMs: number;
        };

    const queue: NativeQueueEntry[] = [];
    const byId = new Map<string, NativeQueueEntry>();
    let nextChunkToEnqueue = startChunkIdx;
    let firstChunkEnqueued = false;
    let hasSentFlush = false;
    let utteranceSeq = 0;
    let settled = false;
    let activeStartedAt = 0;
    let lastProgressAt = 0;
    let progressCount = 0;
    let hasReliableProgress = false;
    let activeWatchdogTimer: number | null = null;
    let startFallbackTimer: number | null = null;
    let unsubLocal: (() => void) | null = null;
    let resolveLoop: (() => void) | null = null;

    const clearTimers = () => {
      if (activeWatchdogTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(activeWatchdogTimer);
        activeWatchdogTimer = null;
      }
      if (startFallbackTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(startFallbackTimer);
        startFallbackTimer = null;
      }
      if (progressIntervalId !== null && typeof window !== 'undefined') {
        window.clearInterval(progressIntervalId);
        progressIntervalId = null;
      }
    };

    const finishLoop = () => {
      if (settled) return;
      settled = true;
      clearTimers();
      queue.length = 0;
      byId.clear();
      unsubLocal?.();
      unsubLocal = null;
      resolveLoop?.();
    };

    activeChunkAbort = finishLoop;

    const resolveEffectiveChunkForQueue = (idx: number, sliceWord: number | null): SpeechSentenceChunk => {
      const baseChunk = chunks[idx];
      const slicedOrBase =
        sliceWord !== null
          ? sliceSpeechChunkFromWord(baseChunk, sliceWord, {
              expandClinicalNotation: currentPrefs.expandClinicalNotation,
              cleanNarration: currentPrefs.cleanNarration,
              customRules: currentPrefs.customPronunciations,
              bookAbbreviations: currentBookAbbreviations,
            }) ?? baseChunk
          : baseChunk;
      return notationDirty &&
        slicedOrBase.displayText &&
        slicedOrBase.blockKind !== 'table' &&
        slicedOrBase.blockKind !== 'figure'
        ? {
            ...slicedOrBase,
            spokenText: normalizationCache.getOrNormalize(slicedOrBase),
          }
        : slicedOrBase;
    };

    const emitWordForEntry = (entry: Extract<NativeQueueEntry, { kind: 'speech' }>, wordIdx: number) => {
      const clampedIdx = entry.multipleSegments ? Math.max(entry.maxEmittedWordIdx, wordIdx) : wordIdx;
      if (clampedIdx > entry.maxEmittedWordIdx) {
        entry.maxEmittedWordIdx = clampedIdx;
      }
      if (clampedIdx !== lastWordIdx) {
        lastWordIdx = clampedIdx;
        callbacks.onWordChange?.(entry.chunk.pageNumber, clampedIdx);
        emitStatus('playing', 'device', clampedIdx);
      }
    };

    const armHeadEntry = () => {
      if (activeWatchdogTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(activeWatchdogTimer);
        activeWatchdogTimer = null;
      }
      if (startFallbackTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(startFallbackTimer);
        startFallbackTimer = null;
      }
      const head = queue[0];
      if (!head || settled || destroyed || paused || myGeneration !== loopGeneration) return;

      activeStartedAt = 0;
      lastProgressAt = 0;
      progressCount = 0;
      hasReliableProgress = false;

      if (head.kind === 'speech') {
        currentIdx = head.chunkIdx;
        activeChunkStartedAtMs = Date.now();
        if (head.isFirstSegOfChunk) {
          syncMediaTransport(true);
          lastWordIdx = head.chunk.startWordIndex;
          callbacks.onChunkStart?.(head.chunk, 'device');
          callbacks.onWordChange?.(head.chunk.pageNumber, head.chunk.startWordIndex);
          emitStatus('playing', 'device', head.chunk.startWordIndex, getActiveFallbackNotice());
          emitGlobalPlaybackSnapshot('playing');
        } else {
          const segStartWord = resolveChunkWordIndexAtCharOffset(
            head.chunk,
            head.seg.start,
            head.spokenText.length
          );
          emitWordForEntry(head, segStartWord);
        }
        if (typeof window !== 'undefined') {
          const headId = head.utteranceId;
          startFallbackTimer = window.setTimeout(() => {
            if (!settled && queue[0]?.utteranceId === headId && activeStartedAt === 0) {
              activeStartedAt = Date.now();
            }
          }, 140);
          activeWatchdogTimer = window.setTimeout(() => {
            if (!settled && queue[0]?.utteranceId === headId) {
              handleEntryDone(headId, true);
            }
          }, Math.max(8_000, Math.round(head.estDurationMs * 2.5)));
        }
      } else {
        if (typeof window !== 'undefined') {
          const silId = head.utteranceId;
          activeWatchdogTimer = window.setTimeout(() => {
            if (!settled && queue[0]?.utteranceId === silId) {
              handleEntryDone(silId, true);
            }
          }, Math.max(1_000, head.durationMs + 900));
        }
      }
    };

    const countQueuedSpeech = () => queue.reduce((n, item) => n + (item.kind === 'speech' ? 1 : 0), 0);

    const pumpQueue = () => {
      if (settled || destroyed || paused || myGeneration !== loopGeneration) return;

      while (nextChunkToEnqueue < chunks.length && countQueuedSpeech() <= MAX_QUEUED_SPEECH_ITEMS) {
        const idx = nextChunkToEnqueue;
        const sliceWord = !firstChunkEnqueued ? startSliceWord : null;
        firstChunkEnqueued = true;

        const effectiveChunk = resolveEffectiveChunkForQueue(idx, sliceWord);
        const androidText = getAndroidSpokenText(effectiveChunk);
        const effectiveRate = getChunkEffectiveRate(effectiveChunk);
        const effectivePitch = getChunkPitch(effectiveChunk, true);
        const segs = splitUtteranceAtNaturalBoundaries(androidText, 480);

        if (segs.length === 0) {
          nextChunkToEnqueue += 1;
          continue;
        }

        const fallbackWindows = buildDeviceFallbackTimingWindows(effectiveChunk);
        const multipleSegments = segs.length > 1;
        // Stop queuing further if pitch changes mid-queue (e.g. heading -> body on non-neural engine)
        // so Android never changes pitch while the previous utterance is still synthesizing.
        if (queue.length > 0) {
          const prevSpeech = [...queue].reverse().find((it) => it.kind === 'speech') as
            | Extract<NativeQueueEntry, { kind: 'speech' }>
            | undefined;
          if (prevSpeech && Math.abs(prevSpeech.pitch - effectivePitch) > 0.005) {
            break;
          }
        }

        // Pre-normalize the next upcoming chunk off the critical path
        const lookaheadChunk = chunks[idx + 1];
        if (lookaheadChunk) {
          queueMicrotask(() => {
            if (!destroyed && myGeneration === loopGeneration) {
              normalizationCache.prefetch(lookaheadChunk);
            }
          });
        }

        for (let s = 0; s < segs.length; s++) {
          const seg = segs[s];
          const uttId = `vade_utt_${Date.now()}_${idx}_${s}_${utteranceSeq++}`;
          const entry: Extract<NativeQueueEntry, { kind: 'speech' }> = {
            kind: 'speech',
            utteranceId: uttId,
            chunkIdx: idx,
            chunk: effectiveChunk,
            spokenText: androidText,
            seg,
            segIdx: s,
            multipleSegments,
            isFirstSegOfChunk: s === 0,
            isLastSegOfChunk: s === segs.length - 1,
            fallbackWindows,
            estDurationMs: estimateUtteranceDurationMs(
              seg.text,
              effectiveRate,
              observedDeviceRateScale
            ),
            baseDurationAtCurrentRate: estimateUtteranceDurationMs(seg.text, effectiveRate, 1.0),
            pitch: effectivePitch,
            maxEmittedWordIdx: effectiveChunk.startWordIndex,
          };
          const mode: 'flush' | 'add' = hasSentFlush ? 'add' : 'flush';
          hasSentFlush = true;
          queue.push(entry);
          byId.set(uttId, entry);

          void nativeTtsSpeak({
            utteranceId: uttId,
            text: seg.text,
            rate: effectiveRate,
            pitch: effectivePitch,
            voiceId: currentPrefs.voiceId,
            lang: 'en',
            enginePackage: currentPrefs.androidEnginePackage,
            queueMode: mode,
            title: currentMedia.title,
            subtitle: currentMedia.subtitle,
          }).then((speakResult) => {
            if (settled || destroyed || paused || myGeneration !== loopGeneration) return;
            if (!speakResult.started) {
              if (!speakResult.needsTtsSetup) {
                handleEntryDone(uttId, false);
                return;
              }
              callbacks.onSpeechUnavailable?.({
                platform: 'android',
                needsTtsSetup: Boolean(speakResult.needsTtsSetup),
                reason: speakResult.errorReason,
                message: buildAndroidUnavailableMessage(speakResult.errorReason),
              });
              finishLoop();
              destroySession();
              return;
            }
          });
        }

        // Queue native silence on Android's audio thread so screen-off breath pauses stay accurate
        const hasNextChunk = idx + 1 < chunks.length;
        const pauseMs = hasNextChunk ? scaleNaturalPauseMs(effectiveChunk.pauseAfterMs) : 0;
        if (pauseMs > 0) {
          const silId = `vade_sil_${Date.now()}_${idx}_${utteranceSeq++}`;
          const silEntry: NativeQueueEntry = {
            kind: 'silence',
            utteranceId: silId,
            chunkIdx: idx,
            durationMs: pauseMs,
          };
          queue.push(silEntry);
          byId.set(silId, silEntry);
          void nativeTtsPlaySilence({
            utteranceId: silId,
            durationMs: pauseMs,
            queueMode: 'add',
          }).then((ok) => {
            if (!ok && !settled) {
              // Older APKs without playSilence skip silence seamlessly without stalling queue
              handleEntryDone(silId, false);
            }
          });
        }

        nextChunkToEnqueue += 1;
      }
    };

    const handleEntryDone = (utteranceId: string, completed: boolean, error?: string) => {
      if (settled || destroyed || paused || myGeneration !== loopGeneration) return;
      const entry = byId.get(utteranceId);
      if (!entry) return;
      byId.delete(utteranceId);

      if (
        !completed &&
        (error === 'tts_init_failed' ||
          error === 'missing_engine' ||
          error === 'missing_voice_data' ||
          error === 'init_failed')
      ) {
        callbacks.onSpeechUnavailable?.({
          platform: 'android',
          needsTtsSetup: true,
          reason: error,
          message: buildAndroidUnavailableMessage(error),
        });
        finishLoop();
        destroySession();
        return;
      }

      const pos = queue.findIndex((item) => item.utteranceId === utteranceId);
      if (pos < 0) return;
      const wasHead = pos === 0;
      queue.splice(pos, 1);

      if (wasHead && entry.kind === 'speech' && completed && activeStartedAt > 0) {
        const actualMs = Date.now() - activeStartedAt;
        if (actualMs >= 650 && entry.baseDurationAtCurrentRate >= 650) {
          const measured = Math.max(0.65, Math.min(1.6, actualMs / entry.baseDurationAtCurrentRate));
          observedDeviceRateScale = observedDeviceRateScale * 0.65 + measured * 0.35;
        }
      }

      if (queue.length === 0 && nextChunkToEnqueue >= chunks.length) {
        currentIdx = chunks.length;
        finishLoop();
        return;
      }

      if (wasHead) {
        armHeadEntry();
      }
      pumpQueue();
    };

    await new Promise<void>((resolve) => {
      resolveLoop = resolve;

      void subscribeNativeTtsEvents({
        onProgress: (ev) => {
          if (settled || destroyed || paused || myGeneration !== loopGeneration) return;
          const head = queue[0];
          if (!head || head.kind !== 'speech' || head.utteranceId !== ev.utteranceId) return;
          const now = Date.now();
          if (activeStartedAt === 0) activeStartedAt = now;
          progressCount += 1;
          lastProgressAt = now;
          if (ev.startChar > 0 || progressCount >= 2) {
            hasReliableProgress = true;
          }
          const segSpan = Math.max(1, head.seg.end - head.seg.start);
          const localClamped = Math.max(0, Math.min(segSpan, ev.startChar));
          const globalChar = head.seg.start + localClamped;
          emitWordForEntry(
            head,
            resolveChunkWordIndexAtCharOffset(head.chunk, globalChar, head.spokenText.length)
          );
        },
        onDone: (ev) => {
          handleEntryDone(ev.utteranceId, ev.completed, ev.error);
        },
      }).then((unsub) => {
        unsubLocal = unsub;
        if (settled || destroyed || paused || myGeneration !== loopGeneration) {
          unsub();
          finishLoop();
          return;
        }
        pumpQueue();
        armHeadEntry();

        if (typeof window !== 'undefined') {
          progressIntervalId = window.setInterval(() => {
            if (settled || destroyed || paused || myGeneration !== loopGeneration) return;
            const head = queue[0];
            if (!head || head.kind !== 'speech' || activeStartedAt === 0) return;
            const watchdogMs = Math.max(650, Math.round(900 / Math.max(0.5, currentPrefs.rate)));
            if (hasReliableProgress && Date.now() - lastProgressAt < watchdogMs) return;

            const elapsed = Math.max(0, Date.now() - activeStartedAt);
            const ratio = Math.min(0.96, elapsed / Math.max(250, head.estDurationMs));
            if (head.multipleSegments) {
              const approxChar = head.seg.start + (head.seg.end - head.seg.start) * ratio;
              emitWordForEntry(
                head,
                resolveChunkWordIndexAtCharOffset(head.chunk, approxChar, head.spokenText.length)
              );
              return;
            }
            emitWordForEntry(
              head,
              resolveDeviceFallbackWordIndex(head.chunk, ratio, head.fallbackWindows)
            );
          }, 70);
        }
      });
    });
  };

  const playDeviceVoiceChunk = (
    chunk: SpeechSentenceChunk,
    sessionRunToken: { cancelled: boolean }
  ): Promise<'completed' | 'cancelled' | 'unavailable'> => {
    const textToSpeak = getChunkSpokenText(chunk);
    // Split oversized chunks at sentence/clause boundaries first, preserving exact offsets.
    const effectiveSegments = splitUtteranceAtNaturalBoundaries(textToSpeak, 480);
    const multipleSegments = effectiveSegments.length > 1;
    const effectivePitch = getChunkPitch(chunk, false);
    const fallbackWindows = buildDeviceFallbackTimingWindows(chunk);
    const baseDurationAtCurrentRate = estimateUtteranceDurationMs(
      textToSpeak,
      currentPrefs.rate,
      1.0
    );
    const estDurationMs = estimateUtteranceDurationMs(
      textToSpeak,
      currentPrefs.rate,
      observedDeviceRateScale
    );
    activeChunkStartedAtMs = Date.now();

    const recordCompletedDuration = (startedAtMs: number) => {
      if (startedAtMs <= 0 || sessionRunToken.cancelled) return;
      const actualMs = Date.now() - startedAtMs;
      if (actualMs >= 650 && baseDurationAtCurrentRate >= 650) {
        const measured = Math.max(0.65, Math.min(1.6, actualMs / baseDurationAtCurrentRate));
        observedDeviceRateScale = observedDeviceRateScale * 0.65 + measured * 0.35;
      }
    };

    // 1. Native Android TextToSpeech offline engine
    if (isAndroidNativeTtsSupported()) {
      return new Promise((resolve) => {

        let speechStartedAt = 0;
        let segStartedAt = 0;
        let segEstDurationMs = Math.max(400, estDurationMs);
        let lastProgressAt = 0;
        let lastProgressChar = -1;
        let progressCount = 0;
        let hasReliableProgress = false;
        let settled = false;
        let startFallbackTimer: number | null = null;
        let segmentWatchdogTimer: number | null = null;
        let segmentAdvanceTimer: number | null = null;
        let unsubLocal: (() => void) | null = null;
        let segIdx = 0;
        let activeUttId = '';
        let activeSegFinished = false;
        let maxEmittedWordIdx = chunk.startWordIndex;

        const clearSegmentTimers = () => {
          if (segmentWatchdogTimer !== null && typeof window !== 'undefined') {
            window.clearTimeout(segmentWatchdogTimer);
            segmentWatchdogTimer = null;
          }
          if (segmentAdvanceTimer !== null && typeof window !== 'undefined') {
            window.clearTimeout(segmentAdvanceTimer);
            segmentAdvanceTimer = null;
          }
        };

        const emitWordProgress = (wordIdx: number) => {
          const clampedIdx = multipleSegments ? Math.max(maxEmittedWordIdx, wordIdx) : wordIdx;
          if (clampedIdx > maxEmittedWordIdx) {
            maxEmittedWordIdx = clampedIdx;
          }
          if (clampedIdx !== lastWordIdx) {
            lastWordIdx = clampedIdx;
            callbacks.onWordChange?.(chunk.pageNumber, clampedIdx);
            emitStatus('playing', 'device', clampedIdx);
          }
        };

        const finish = (res: 'completed' | 'cancelled' | 'unavailable') => {
          if (settled) return;
          settled = true;
          clearSegmentTimers();
          if (startFallbackTimer !== null && typeof window !== 'undefined') {
            window.clearTimeout(startFallbackTimer);
            startFallbackTimer = null;
          }
          if (progressIntervalId !== null && typeof window !== 'undefined') {
            window.clearInterval(progressIntervalId);
            progressIntervalId = null;
          }
          unsubLocal?.();
          unsubLocal = null;
          resolve(res);
        };

        activeChunkAbort = () => finish('cancelled');

        const advanceNativeSegment = () => {
          if (settled || sessionRunToken.cancelled) {
            finish('cancelled');
            return;
          }
          if (segIdx + 1 < effectiveSegments.length) {
            segIdx += 1;
            clearSegmentTimers();
            // Brief handoff avoids racing QUEUE_FLUSH/setVoice against finishing engine callbacks
            if (typeof window !== 'undefined') {
              segmentAdvanceTimer = window.setTimeout(() => {
                segmentAdvanceTimer = null;
                speakCurrentNativeSegment();
              }, 16);
            } else {
              speakCurrentNativeSegment();
            }
            return;
          }
          recordCompletedDuration(speechStartedAt);
          finish('completed');
        };

        const speakCurrentNativeSegment = () => {
          clearSegmentTimers();
          if (settled || sessionRunToken.cancelled) {
            finish('cancelled');
            return;
          }
          const seg = effectiveSegments[segIdx];
          if (!seg) {
            recordCompletedDuration(speechStartedAt);
            finish('completed');
            return;
          }
          activeSegFinished = false;
          hasReliableProgress = false;
          progressCount = 0;
          lastProgressAt = 0;
          segStartedAt = Date.now();
          segEstDurationMs = estimateUtteranceDurationMs(
            seg.text,
            currentPrefs.rate,
            observedDeviceRateScale
          );
          activeUttId = `vade_utt_${Date.now()}_${chunk.chunkIndex}_${segIdx}`;

          // Anchor cursor at the start of the active segment (never backwards in mixed text)
          if (multipleSegments) {
            const segStartWord = resolveChunkWordIndexAtCharOffset(
              chunk,
              seg.start,
              textToSpeak.length
            );
            emitWordProgress(segStartWord);
          }

          if (typeof window !== 'undefined') {
            const watchdogBase = 8_000;
            const myUttId = activeUttId;
            segmentWatchdogTimer = window.setTimeout(() => {
              if (settled || sessionRunToken.cancelled || activeSegFinished || activeUttId !== myUttId) {
                return;
              }
              activeSegFinished = true;
              advanceNativeSegment();
            }, Math.max(watchdogBase, Math.round(segEstDurationMs * 2.5)));
          }

          void nativeTtsSpeak({
            utteranceId: activeUttId,
            text: seg.text,
            rate: getChunkEffectiveRate(chunk),
            pitch: effectivePitch,
            voiceId: currentPrefs.voiceId,
            lang: 'en',
            enginePackage: currentPrefs.androidEnginePackage,
            title: currentMedia.title,
            subtitle: currentMedia.subtitle,
          }).then((speakResult) => {
            if (!speakResult.started && !settled) {
              if (!speakResult.needsTtsSetup && segIdx + 1 < effectiveSegments.length) {
                activeSegFinished = true;
                advanceNativeSegment();
                return;
              }
              callbacks.onSpeechUnavailable?.({
                platform: 'android',
                needsTtsSetup: Boolean(speakResult.needsTtsSetup),
                reason: speakResult.errorReason,
                message: buildAndroidUnavailableMessage(speakResult.errorReason),
              });
              finish('unavailable');
              return;
            }
            if (!settled && speechStartedAt === 0 && typeof window !== 'undefined') {
              startFallbackTimer = window.setTimeout(() => {
                if (!settled && !sessionRunToken.cancelled && speechStartedAt === 0) {
                  speechStartedAt = Date.now();
                }
              }, 140);
            }
          });
        };

        void subscribeNativeTtsEvents({
          onProgress: (ev) => {
            if (sessionRunToken.cancelled || ev.utteranceId !== activeUttId || settled || activeSegFinished) {
              return;
            }
            const seg = effectiveSegments[segIdx];
            if (!seg) return;
            const now = Date.now();
            if (speechStartedAt === 0) {
              speechStartedAt = now;
            }
            const segSpan = Math.max(1, seg.end - seg.start);
            const localClamped = Math.max(0, Math.min(segSpan, ev.startChar));
            const globalChar = seg.start + localClamped;
            if (globalChar > lastProgressChar) {
              lastProgressChar = globalChar;
            }
            progressCount += 1;
            lastProgressAt = now;
            if (ev.startChar > 0 || progressCount >= 2) {
              hasReliableProgress = true;
            }
            const wordIdx = resolveChunkWordIndexAtCharOffset(
              chunk,
              globalChar,
              textToSpeak.length
            );
            emitWordProgress(wordIdx);
          },
          onDone: (ev) => {
            if (ev.utteranceId !== activeUttId || activeSegFinished || settled) return;
            activeSegFinished = true;
            clearSegmentTimers();
            if (sessionRunToken.cancelled) {
              finish('cancelled');
              return;
            }
            if (
              !ev.completed &&
              (ev.error === 'tts_init_failed' ||
                ev.error === 'missing_engine' ||
                ev.error === 'missing_voice_data' ||
                ev.error === 'init_failed')
            ) {
              callbacks.onSpeechUnavailable?.({
                platform: 'android',
                needsTtsSetup: true,
                reason: ev.error,
                message: buildAndroidUnavailableMessage(ev.error),
              });
              finish('unavailable');
              return;
            }
            advanceNativeSegment();
          },
        }).then(async (unsub) => {
          unsubLocal = unsub;
          if (settled || sessionRunToken.cancelled) {
            unsub();
            return;
          }
          speakCurrentNativeSegment();
        });

        // Smooth timer fallback if device TTS engine omits onRangeStart or pauses callbacks
        if (typeof window !== 'undefined') {
          progressIntervalId = window.setInterval(() => {
            if (sessionRunToken.cancelled || settled || speechStartedAt === 0 || activeSegFinished) {
              return;
            }
            const watchdogMs = Math.max(650, Math.round(900 / Math.max(0.5, currentPrefs.rate)));
            if (hasReliableProgress && Date.now() - lastProgressAt < watchdogMs) {
              return;
            }
            if (multipleSegments) {
              const seg = effectiveSegments[segIdx];
              if (!seg) return;
              const segElapsed = Math.max(0, Date.now() - segStartedAt);
              const segRatio = Math.min(0.95, segElapsed / Math.max(250, segEstDurationMs));
              const approxChar = seg.start + (seg.end - seg.start) * segRatio;
              emitWordProgress(
                resolveChunkWordIndexAtCharOffset(chunk, approxChar, textToSpeak.length)
              );
              return;
            }
            const elapsed = Date.now() - speechStartedAt;
            const ratio = Math.min(0.96, elapsed / estDurationMs);
            emitWordProgress(resolveChunkWordIndexAtProgress(chunk, ratio));
          }, 70);
        }
      });
    }

    // 2. Web / PWA SpeechSynthesis
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        callbacks.onSpeechUnavailable?.({
          platform: 'web',
          needsTtsSetup: true,
          reason: 'speech_synthesis_unsupported',
          message: 'Speech synthesis is not supported by this browser.',
        });
        resolve('unavailable');
        return;
      }

      let availableVoices: SpeechSynthesisVoice[] = [];
      let navLang = 'en-US';
      try {
        availableVoices = window.speechSynthesis.getVoices?.() ?? [];
        navLang = typeof navigator !== 'undefined' ? navigator.language : 'en-US';
      } catch {
        // Use browser defaults when voice enumeration throws
      }

      let speechStartedAt = 0;
      let segStartedAt = 0;
      let segEstDurationMs = Math.max(400, estDurationMs);
      let boundaryCount = 0;
      let lastBoundaryChar = -1;
      let lastBoundaryAt = 0;
      let hasReliableBoundary = false;
      let settled = false;
      let speakDelayTimer: number | null = null;
      let startFallbackTimer: number | null = null;
      let segmentWatchdogTimer: number | null = null;
      let segmentAdvanceTimer: number | null = null;
      let maxEmittedWordIdx = chunk.startWordIndex;

      const emitWordProgress = (wordIdx: number) => {
        const clampedIdx = multipleSegments ? Math.max(maxEmittedWordIdx, wordIdx) : wordIdx;
        if (clampedIdx > maxEmittedWordIdx) {
          maxEmittedWordIdx = clampedIdx;
        }
        if (clampedIdx !== lastWordIdx) {
          lastWordIdx = clampedIdx;
          callbacks.onWordChange?.(chunk.pageNumber, clampedIdx);
          emitStatus('playing', 'device', clampedIdx);
        }
      };

      const clearSegmentTimers = () => {
        if (segmentWatchdogTimer !== null) {
          window.clearTimeout(segmentWatchdogTimer);
          segmentWatchdogTimer = null;
        }
        if (segmentAdvanceTimer !== null) {
          window.clearTimeout(segmentAdvanceTimer);
          segmentAdvanceTimer = null;
        }
      };

      const finish = (res: 'completed' | 'cancelled' | 'unavailable') => {
        if (settled) return;
        settled = true;
        clearSegmentTimers();
        if (speakDelayTimer !== null) {
          window.clearTimeout(speakDelayTimer);
          speakDelayTimer = null;
        }
        if (startFallbackTimer !== null) {
          window.clearTimeout(startFallbackTimer);
          startFallbackTimer = null;
        }
        if (progressIntervalId !== null) {
          window.clearInterval(progressIntervalId);
          progressIntervalId = null;
        }
        resolve(res);
      };

      activeChunkAbort = () => {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        finish('cancelled');
      };

      let segIdx = 0;

      const speakCurrentSegment = () => {
        clearSegmentTimers();
        if (sessionRunToken.cancelled || settled) return;
        const mySegIdx = segIdx;
        const seg = effectiveSegments[mySegIdx];
        if (!seg) {
          if (!sessionRunToken.cancelled) {
            recordCompletedDuration(speechStartedAt);
          }
          finish(sessionRunToken.cancelled ? 'cancelled' : 'completed');
          return;
        }


        hasReliableBoundary = false;
        boundaryCount = 0;
        lastBoundaryAt = 0;
        segStartedAt = Date.now();
        segEstDurationMs = estimateUtteranceDurationMs(
          seg.text,
          currentPrefs.rate,
          observedDeviceRateScale
        );

        if (multipleSegments) {
          emitWordProgress(
            resolveChunkWordIndexAtCharOffset(chunk, seg.start, textToSpeak.length)
          );
        }

        let segFinished = false;
        const advanceOrComplete = (wasError: boolean) => {
          if (segFinished || settled || segIdx !== mySegIdx) return;
          segFinished = true;
          clearSegmentTimers();
          if (sessionRunToken.cancelled) {
            finish('cancelled');
            return;
          }
          if (segIdx + 1 < effectiveSegments.length) {
            segIdx += 1;
            // Defer next segment slightly so Chromium/WebView releases the previous voice cleanly
            segmentAdvanceTimer = window.setTimeout(() => {
              segmentAdvanceTimer = null;
              speakCurrentSegment();
            }, 18);
            return;
          }
          if (!wasError) {
            recordCompletedDuration(speechStartedAt);
          }
          finish('completed');
        };

        const runAttempt = () => {
          clearSegmentTimers();
          if (segFinished || settled || sessionRunToken.cancelled || segIdx !== mySegIdx) return;
          const attempt = resolveWebSpeechVoiceAndLang(availableVoices,currentPrefs.voiceId,navLang);
          const utterance = new SpeechSynthesisUtterance(seg.text);
          utterance.rate = currentPrefs.rate;
          utterance.pitch = effectivePitch;
          if (attempt.voice) {
            utterance.voice = attempt.voice;
          }
          if (attempt.lang) {
            utterance.lang = attempt.lang;
          }

          let attemptSettled = false;
          const watchdogBase = 8_000;
          segmentWatchdogTimer = window.setTimeout(() => {
            if (attemptSettled || segFinished || settled || sessionRunToken.cancelled || segIdx !== mySegIdx) {
              return;
            }
            try {
              window.speechSynthesis.cancel();
            } catch {
              // Ignore
            }
            attemptSettled = true;
            advanceOrComplete(true);
          }, Math.max(watchdogBase, Math.round(segEstDurationMs * 2.5)));

          utterance.onstart = () => {
            if (attemptSettled || sessionRunToken.cancelled || settled || segIdx !== mySegIdx) return;
            segStartedAt = Date.now();
            if (speechStartedAt === 0) {
              speechStartedAt = segStartedAt;
            }
          };

          utterance.onboundary = (event) => {
            if (attemptSettled || sessionRunToken.cancelled || settled || segFinished || segIdx !== mySegIdx) {
              return;
            }
            // Many voices fire a single 'sentence' boundary at charIndex=0; ignore non-word boundaries
            if (event.name && event.name !== 'word') return;
            const localCharIdx = typeof event.charIndex === 'number' ? event.charIndex : 0;
            const segSpan = Math.max(1, seg.end - seg.start);
            const charIdx = seg.start + Math.max(0, Math.min(segSpan, localCharIdx));
            const now = Date.now();
            if (speechStartedAt === 0) {
              speechStartedAt = now;
            }
            if (charIdx > lastBoundaryChar) {
              lastBoundaryChar = charIdx;
            }
            boundaryCount += 1;
            lastBoundaryAt = now;
            if (localCharIdx > 0 || boundaryCount >= 2) {
              hasReliableBoundary = true;
            }
            emitWordProgress(resolveChunkWordIndexAtCharOffset(chunk, charIdx, textToSpeak.length));
          };

          utterance.onend = () => {
            if (attemptSettled || segFinished || settled || segIdx !== mySegIdx) return;
            attemptSettled = true;
            advanceOrComplete(false);
          };

          utterance.onerror = (event) => {
            if (attemptSettled || segFinished || settled || segIdx !== mySegIdx) return;
            const errCode = (event as { error?: string } | undefined)?.error ?? '';
            if (errCode === 'canceled' || errCode === 'interrupted') {
              attemptSettled = true;
              advanceOrComplete(true);
              return;
            }
            attemptSettled = true;
            advanceOrComplete(true);
          };

          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume?.();
            }
            window.speechSynthesis.speak(utterance);
          } catch {
            attemptSettled = true;
            advanceOrComplete(true);
          }
        };

        runAttempt();
      };

      progressIntervalId = window.setInterval(() => {
        if (sessionRunToken.cancelled || settled || speechStartedAt === 0) return;
        const watchdogMs = Math.max(650, Math.round(900 / Math.max(0.5, currentPrefs.rate)));
        if (hasReliableBoundary && Date.now() - lastBoundaryAt < watchdogMs) {
          return;
        }
        if (multipleSegments) {
          const seg = effectiveSegments[segIdx];
          if (!seg) return;
          const segElapsed = Math.max(0, Date.now() - segStartedAt);
          const segRatio = Math.min(0.95, segElapsed / Math.max(250, segEstDurationMs));
          const approxChar = seg.start + (seg.end - seg.start) * segRatio;
          emitWordProgress(resolveChunkWordIndexAtCharOffset(chunk, approxChar, textToSpeak.length));
          return;
        }
        const elapsed = Date.now() - speechStartedAt;
        const ratio = Math.min(0.96, elapsed / estDurationMs);
        emitWordProgress(resolveDeviceFallbackWordIndex(chunk, ratio, fallbackWindows));
      }, 70);

      const triggerSpeak = () => {
        if (sessionRunToken.cancelled || settled) return;
        startFallbackTimer = window.setTimeout(() => {
          if (!settled && !sessionRunToken.cancelled && speechStartedAt === 0) {
            speechStartedAt = Date.now();
          }
        }, 350);
        speakCurrentSegment();
      };

      // Avoid Chromium speechSynthesis.cancel() immediately followed by speak() dropping utterance
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        speakDelayTimer = window.setTimeout(triggerSpeak, 24);
      } else {
        triggerSpeak();
      }
    });
  };

  const playNeuralVoiceChunk = async (
    chunk: SpeechSentenceChunk,
    sessionRunToken: { cancelled: boolean }
  ): Promise<'completed' | 'cancelled' | 'fallback_device'> => {
    if (typeof Audio === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) {
      return 'fallback_device';
    }
    const textToSpeak = getChunkSpokenText(chunk);
    const abortController = new AbortController();
    let settled = false;
    let objectUrl: string | null = null;
    let localAudio: HTMLAudioElement | null = null;

    const cleanupAudio = () => {
      if (progressIntervalId !== null && typeof window !== 'undefined') {
        window.clearInterval(progressIntervalId);
        progressIntervalId = null;
      }
      if (localAudio) {
        try {
          localAudio.onended = null;
          localAudio.onerror = null;
          localAudio.pause();
          localAudio.src = '';
        } catch {
          // Ignore
        }
        if (activeAudioEl === localAudio) {
          activeAudioEl = null;
        }
        localAudio = null;
      }
      if (objectUrl) {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // Ignore
        }
        objectUrl = null;
      }
    };

    activeChunkAbort = () => {
      settled = true;
      sessionRunToken.cancelled = true;
      abortController.abort();
      cleanupAudio();
    };

    emitStatus('loading', 'neural', chunk.startWordIndex, neuralFallbackNotice);

    let clip;
    try {
      clip = await fetchOrLoadNeuralTtsWav({
        text: textToSpeak,
        voice: currentPrefs.neuralVoice,
        isHeading: chunk.isHeading === true,
        signal: abortController.signal,
      });
    } catch {
      if (settled || sessionRunToken.cancelled || destroyed) {
        cleanupAudio();
        return 'cancelled';
      }
      cleanupAudio();
      return 'fallback_device';
    }

    if (settled || sessionRunToken.cancelled || destroyed) {
      cleanupAudio();
      return 'cancelled';
    }

    return new Promise((resolve) => {
      const finish = (res: 'completed' | 'cancelled' | 'fallback_device') => {
        if (settled) return;
        settled = true;
        cleanupAudio();
        resolve(res);
      };

      activeChunkAbort = () => {
        sessionRunToken.cancelled = true;
        abortController.abort();
        finish('cancelled');
      };

      try {
        objectUrl = URL.createObjectURL(clip.blob);
        const audio = new Audio(objectUrl);
        localAudio = audio;
        activeAudioEl = audio;
        audio.playbackRate = clampSpeechRate(currentPrefs.rate);
        if ('preservesPitch' in audio) {
          (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
        }

        const estMs = estimateUtteranceDurationMs(textToSpeak, currentPrefs.rate, 1.0);
        activeChunkStartedAtMs = Date.now();
        emitStatus('playing', 'neural', lastWordIdx ?? chunk.startWordIndex, neuralFallbackNotice);

        // Compute clinical syllable + punctuation-pause word timing windows
        const displayWords = chunk.displayText.trim().split(/\s+/).filter(Boolean);
        let timingWindows: WordTimingWindow[] =
          chunk.wordWeights && chunk.wordWeights.length > 0
            ? buildWordTimingWindows(
                chunk.wordWeights.map((entry, idx) => {
                  const tok = displayWords[idx];
                  const weighted = tok ? estimateWordSpokenWeight(tok) : entry.weight;
                  return { wordIndex: entry.wordIndex, weight: weighted };
                })
              )
            : [];

        // Refine word boundaries asynchronously against actual 16-bit PCM WAV energy valleys
        if (timingWindows.length > 1 && typeof clip.blob.arrayBuffer === 'function') {
          void clip.blob
            .arrayBuffer()
            .then((buf) => {
              if (settled || sessionRunToken.cancelled) return;
              const decoded = computeWavEnergyEnvelope(new Uint8Array(buf), 20);
              if (decoded && decoded.envelope.length >= 8) {
                timingWindows = refineWordTimingWindowsWithEnvelope(
                  timingWindows,
                  decoded.envelope
                );
              }
            })
            .catch(() => {
              // Keep syllable-weighted fallback if blob decoding fails
            });
        }

        const syncAudioWords = () => {
          if (settled || sessionRunToken.cancelled || !localAudio) return;
          const dur = Number.isFinite(localAudio.duration) && localAudio.duration > 0
            ? localAudio.duration
            : estMs / 1000;
          const ratio = Math.max(0, Math.min(0.99, localAudio.currentTime / Math.max(0.15, dur)));
          const wordIdx =
            timingWindows.length > 0
              ? resolveWordIndexFromTimingWindows(timingWindows, ratio) ??
                resolveChunkWordIndexAtProgress(chunk, ratio)
              : resolveChunkWordIndexAtProgress(chunk, ratio);
          if (wordIdx !== lastWordIdx) {
            lastWordIdx = wordIdx;
            callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
            emitStatus('playing', 'neural', wordIdx, neuralFallbackNotice);
          }
        };

        if (typeof window !== 'undefined') {
          progressIntervalId = window.setInterval(syncAudioWords, 60);
        }

        audio.onended = () => {
          if (!settled && !sessionRunToken.cancelled) {
            lastWordIdx = chunk.endWordIndex;
            callbacks.onWordChange?.(chunk.pageNumber, chunk.endWordIndex);
            finish('completed');
          } else {
            finish('cancelled');
          }
        };

        audio.onerror = () => {
          finish(sessionRunToken.cancelled ? 'cancelled' : 'fallback_device');
        };

        const playResult = audio.play();
        if (playResult && typeof playResult.catch === 'function') {
          playResult.catch(() => {
            finish(sessionRunToken.cancelled ? 'cancelled' : 'fallback_device');
          });
        }
      } catch {
        finish('fallback_device');
      }
    });
  };

  const waitNaturalBreathPause = (pauseMs: number | undefined, generation: number, creditMs = 0): Promise<void> => {
    if (!currentPrefs.naturalPauses || !pauseMs || pauseMs <= 0) {
      return Promise.resolve();
    }
    const scaledMs = scaleNaturalPauseMs(pauseMs) - creditMs;
    if (scaledMs <= 0) return Promise.resolve();
    return new Promise((resolve) => {
      let timerId: number | null = null;
      const done = () => {
        if (timerId !== null && typeof window !== 'undefined') {
          window.clearTimeout(timerId);
          timerId = null;
        }
        if (activePauseAbort === done) {
          activePauseAbort = null;
        }
        resolve();
      };
      activePauseAbort = done;
      if (typeof window !== 'undefined') {
        timerId = window.setTimeout(done, scaledMs);
      } else {
        setTimeout(done, scaledMs);
      }
      if (destroyed || paused || generation !== loopGeneration) {
        done();
      }
    });
  };

  const runAndroidWavAheadLoop = async (myGeneration: number): Promise<boolean> => {
    const kokoro = usingKokoro();
    const multiTts = usesMultiTts(currentPrefs, resolvedAndroidEnginePkg);
    const timing = kokoro || multiTts ? timingForVoice(JSON.stringify([
      kokoro ? 'kokoro' : 'multitts', kokoro ? currentPrefs.kokoroSpeaker : currentPrefs.voiceId,
      synthesisSpeed(currentPrefs), currentPrefs.rate,
    ])) : undefined;
    const playbackRate = (chunk: SpeechSentenceChunk) => getChunkEffectiveRate(chunk) / synthesisSpeed(currentPrefs);
    type SynthCacheEntry = {
      ok: boolean;
      segmentSamples?: number[];
      error?: string;
      filePath?: string;
      durationMs?: number;
      envelope?: number[];
    };
    const synthCache = new Map<number, Promise<SynthCacheEntry>>();
    const ready = new Set<number>();
    let preparingPage = false;

    const getChunkForIdx = (idx: number, sliceWord: number | null): SpeechSentenceChunk => {
      const baseChunk = chunks[idx];
      const sliced =
        sliceWord !== null
          ? sliceSpeechChunkFromWord(baseChunk, sliceWord, {
              expandClinicalNotation: currentPrefs.expandClinicalNotation,
              cleanNarration: currentPrefs.cleanNarration,
              customRules: currentPrefs.customPronunciations,
              bookAbbreviations: currentBookAbbreviations,
            }) ?? baseChunk
          : baseChunk;
      return notationDirty &&
        sliced.displayText &&
        sliced.blockKind !== 'table' &&
        sliced.blockKind !== 'figure'
        ? { ...sliced, spokenText: normalizationCache.getOrNormalize(sliced) }
        : sliced;
    };

    const requestSynth = (
      idx: number,
      effectiveChunk: SpeechSentenceChunk
    ): Promise<SynthCacheEntry> => {
      const existing = synthCache.get(idx);
      if (existing) return existing;
      const text = getAndroidSpokenText(effectiveChunk);
      if (!text.trim()) {
        const empty: Promise<SynthCacheEntry> = Promise.resolve({ ok: false });
        synthCache.set(idx, empty);
        return empty;
      }
      const startedAt = Date.now();
      const synthesis = kokoro ? synthesizeKokoro(text, currentPrefs.kokoroSpeaker, synthesisSpeed(currentPrefs)) : nativeTtsSynthesizeToFile({
        multiTts,
        utteranceId: `vade_wav_${myGeneration}_${idx}_${Date.now()}`,
        text,
        pitch: getChunkPitch(effectiveChunk, true),
        voiceId: currentPrefs.voiceId,
        lang: 'en',
      }).then((res) => ({
        ok: res.ok && Boolean(res.filePath),
        filePath: res.filePath,
        durationMs: res.durationMs,
        envelope: res.envelope,
      }));
      // Some wrappers accept file synthesis but never signal completion.
      // Stop the stalled request before switching to queued speech.
      const p = new Promise<SynthCacheEntry>(resolve => {
        let expired = false;
        const timer = setTimeout(() => {
          expired = true;
          resolve({ ok: false });
        }, kokoro ? 90_000 : multiTts ? 8000 : 30_000);
        void synthesis.then(result => {
          clearTimeout(timer);
          if (expired || destroyed || myGeneration !== loopGeneration) {
            if (result.filePath) void nativeTtsClearWavCache(result.filePath);
          } else if (result.ok) {
            ready.add(idx);
            timing?.observe(Date.now() - startedAt, result.durationMs ?? 0,
              playbackRate(effectiveChunk), result.envelope ?? []);
          }
          resolve(result);
        });
      });
      synthCache.set(idx, p);
      return p;
    };

    while (!destroyed && !paused && myGeneration === loopGeneration && currentIdx < chunks.length) {
      const idx = currentIdx;
      const sliceWord = pendingSliceWordIdx;
      pendingSliceWordIdx = null;
      const effectiveChunk = getChunkForIdx(idx, sliceWord);
      if (sliceWord !== null) {
        synthCache.delete(idx);
      }

      if (!ready.has(idx)) {
        emitStatus('loading', 'device', effectiveChunk.startWordIndex, getActiveFallbackNotice());
      }
      const synth = await requestSynth(idx, effectiveChunk);
      ready.delete(idx);
      if (destroyed || paused || myGeneration !== loopGeneration) {
        return true;
      }
      if (!synth.ok || !synth.filePath) {
        if (kokoro) {
          stopKokoroWithError(synth.error);
          return true;
        }
        void nativeTtsStop();
        pendingSliceWordIdx = sliceWord;
        wavModeUnsupported = true;
        return false;
      }

      // Issue one synthesis at a time, limiting both clip count and text.
      const fillAhead = async () => {
        let chars = 0;
        let bufferedMs = 0;
        const limit = timing ? (synth.durationMs ? 7 : 4) : 1;
        for (let next = idx + 1; next <= chunks.length; next++) {
          if (destroyed || paused || myGeneration !== loopGeneration || currentIdx !== idx) break;
          const atLimit = next > idx + limit || chars >= 520 || (timing && bufferedMs >= timing.targetMs);
          // Once the final clip is ready, prioritize the next page if this
          // page ends mid-sentence. Keep each page's highlight indices local.
          if (atLimit && (next < chunks.length ||
              /[.!?؟]["')\]]*$/.test(chunks[chunks.length - 1].spokenText))) break;
          if (next >= chunks.length) {
            if ((kokoro || multiTts) && !preparingPage && params.nextPageLead && currentPrefs.autoAdvancePages) {
              preparingPage = true;
              const lead = await params.nextPageLead().catch(() => undefined);
              if (lead && !destroyed && !paused && myGeneration === loopGeneration &&
                  currentIdx < chunks.length && currentPrefs.autoAdvancePages) {
                if (multiTts) await primeMultiTts(getAndroidSpokenText(lead), currentPrefs);
                else await synthesizeKokoro(getAndroidSpokenText(lead),
                  currentPrefs.kokoroSpeaker, synthesisSpeed(currentPrefs), true);
              }
            }
            break;
          }
          const upcoming = getChunkForIdx(next, null);
          chars += upcoming.spokenText.length;
          const result = await requestSynth(next, upcoming);
          if (!result.ok) break;
          bufferedMs += (result.durationMs ?? 0) / playbackRate(upcoming);
        }
      };
      void fillAhead();

      maybePlayCueEarcon(effectiveChunk);
      const baseWindows = multiTts ? buildWordTimingWindows(effectiveChunk.wordWeights)
        : buildDeviceFallbackTimingWindows(effectiveChunk);
      const refinedWindows = kokoro
        ? kokoroTimingWindows(effectiveChunk, synth.segmentSamples, synth.envelope, timing?.silenceThreshold)
        : baseWindows.length > 0 && Array.isArray(synth.envelope) && synth.envelope.length >= 8
          ? refineWordTimingWindowsWithEnvelope(baseWindows, synth.envelope, timing?.silenceThreshold)
          : baseWindows;
      const effectiveRate = playbackRate(effectiveChunk);
      const uttId = `vade_play_${myGeneration}_${idx}_${Date.now()}`;

      activeWavState = {
        utteranceId: uttId,
        filePath: synth.filePath,
        positionMs: 0,
        durationMs: synth.durationMs ?? 0,
        chunk: effectiveChunk,
        windows: refinedWindows,
        effectiveRate,
      };
      activeChunkStartedAtMs = Date.now();
      lastWordIdx = effectiveChunk.startWordIndex;
      callbacks.onChunkStart?.(effectiveChunk, 'device');
      callbacks.onWordChange?.(effectiveChunk.pageNumber, effectiveChunk.startWordIndex);
      emitStatus('playing', 'device', effectiveChunk.startWordIndex, getActiveFallbackNotice());
      emitGlobalPlaybackSnapshot('playing');
      syncMediaTransport(true);
      persistResumeSnapshot(false);

      const completed = await new Promise<boolean>((resolve) => {
        let settled = false;
        let unsubLocal: (() => void) | null = null;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          unsubLocal?.();
          unsubLocal = null;
          resolve(ok);
        };
        activeChunkAbort = () => finish(false);

        void subscribeNativeTtsEvents({
          onWavProgress: (ev) => {
            if (settled || destroyed || paused || myGeneration !== loopGeneration) return;
            if (ev.utteranceId !== uttId || !activeWavState) return;
            activeWavState.positionMs = ev.positionMs;
            if (ev.durationMs > 0) activeWavState.durationMs = ev.durationMs;
            const ratio = Math.max(0, Math.min(0.999, ev.positionMs / Math.max(1, ev.durationMs || synth.durationMs || 1)));
            const wordIdx = resolveDeviceFallbackWordIndex(effectiveChunk, ratio, refinedWindows);
            if (wordIdx !== lastWordIdx) {
              lastWordIdx = wordIdx;
              callbacks.onWordChange?.(effectiveChunk.pageNumber, wordIdx);
              emitStatus('playing', 'device', wordIdx);
              persistResumeSnapshot(false);
            }
            if (Date.now() - lastMediaPosSyncAt > 1800) {
              lastMediaPosSyncAt = Date.now();
              syncMediaTransport(true);
            }
          },
          onWavDone: (ev) => {
            if (settled || ev.utteranceId !== uttId) return;
            if (!ev.completed) wavModeUnsupported = true;
            finish(Boolean(ev.completed));
          },
        }).then((unsub) => {
          if (settled) {
            unsub();
            return;
          }
          unsubLocal = unsub;
          void nativeTtsPlayWav({
            utteranceId: uttId,
            filePath: synth.filePath!,
            rate: effectiveRate,
          }).then((playRes) => {
            if (!settled && !playRes.started) {
              wavModeUnsupported = true;
              finish(false);
            }
          });
        });
      });

      const finishedPath = synth.filePath;
      if (activeWavState?.utteranceId === uttId) activeWavState = null;
      synthCache.delete(idx);
      void nativeTtsClearWavCache(finishedPath);

      if (wavModeUnsupported && !destroyed && !paused && myGeneration === loopGeneration) {
        if (kokoro) {
          stopKokoroWithError();
          return true;
        }
        pendingSliceWordIdx = sliceWord;
        return false;
      }
      if (destroyed || paused || myGeneration !== loopGeneration || !completed) {
        return true;
      }

      if (currentIdx + 1 < chunks.length) {
        const credit = timing?.pauseCreditMs(synth.envelope ?? [], synth.durationMs ?? 0, effectiveRate) ?? 0;
        await waitNaturalBreathPause(effectiveChunk.pauseAfterMs, myGeneration,
          effectiveChunk.endsListItem ? Math.min(credit, 120) : credit);
        if (destroyed || paused || myGeneration !== loopGeneration) {
          return true;
        }
      }
      currentIdx += 1;
    }

    return true;
  };

  // Never send a private Kokoro passage to another provider on failure.
  const stopKokoroWithError = (message?: string) => {
    destroySession();
    callbacks.onSpeechUnavailable?.({
      platform: isAndroidNativeTtsSupported() ? 'android' : 'web',
      needsTtsSetup: false,
      reason: 'kokoro_unavailable',
      message: message || 'Kokoro playback failed. Check the voice pack in Read aloud & speech.',
    });
  };

  const runChunkLoop = async () => {
    if (usingKokoro() && !isAndroidNativeTtsSupported()) {
      stopKokoroWithError('Kokoro requires Android. Choose another voice in Read aloud & speech.');
      return;
    }
    const myGeneration = ++loopGeneration;
    if (!paused && currentPrefs.ambientRoomTone !== 'off') {
      roomTone.start(currentPrefs.ambientRoomTone);
    }
    if (isAndroidNativeTtsSupported() && resolveEffectiveSource() === 'device') {
      if (!usingKokoro() && !resolvedAndroidEnginePkg) {
        await discoverEngine();
        if (destroyed || paused || myGeneration !== loopGeneration) return;
      }
      let handledByWav = false;
      if (shouldUseWavAheadMode()) {
        handledByWav = await runAndroidWavAheadLoop(myGeneration);
      }
      if (!handledByWav && !destroyed && !paused && myGeneration === loopGeneration) {
        await runAndroidQueuedLoop(myGeneration);
      }
      if (!destroyed && !paused && myGeneration === loopGeneration && currentIdx >= chunks.length) {
        roomTone.stop();
        if (activeGlobalOwnerId === sessionOwnerId) {
          activeGlobalOwnerId = 0;
          publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
        }
        if (activeSleepTimerMode === 'chapter') {
          setActiveSpeechSleepTimer(null);
          pause();
          return;
        }
        callbacks.onSequenceComplete?.();
      }
      return;
    }
    while (!destroyed && !paused && myGeneration === loopGeneration && currentIdx < chunks.length) {
      const baseChunk = chunks[currentIdx];
      const sliceFromWord = pendingSliceWordIdx;
      pendingSliceWordIdx = null;
      const slicedOrBase =
        sliceFromWord !== null
          ? sliceSpeechChunkFromWord(baseChunk, sliceFromWord, {
              expandClinicalNotation: currentPrefs.expandClinicalNotation,
              cleanNarration: currentPrefs.cleanNarration,
              customRules: currentPrefs.customPronunciations,
              bookAbbreviations: currentBookAbbreviations,
            }) ?? baseChunk
          : baseChunk;
      const effectiveChunk =
        notationDirty &&
        slicedOrBase.displayText &&
        slicedOrBase.blockKind !== 'table' &&
        slicedOrBase.blockKind !== 'figure'
          ? {
              ...slicedOrBase,
              spokenText: normalizationCache.getOrNormalize(slicedOrBase),
            }
          : slicedOrBase;

      const runToken = { cancelled: false };
      const prevIdx = currentIdx;
      let activeSource = resolveEffectiveSource();

      syncMediaTransport(true);
      lastWordIdx = effectiveChunk.startWordIndex;
      callbacks.onChunkStart?.(effectiveChunk, activeSource);
      callbacks.onWordChange?.(effectiveChunk.pageNumber, effectiveChunk.startWordIndex);
      emitStatus('playing', activeSource, effectiveChunk.startWordIndex, getActiveFallbackNotice());
      emitGlobalPlaybackSnapshot('playing');

      // Pre-normalize & pre-cache up to 2 upcoming chunks off the critical playback start path
      const nextChunk1 = chunks[prevIdx + 1];
      const nextChunk2 = chunks[prevIdx + 2];
      if (nextChunk1 || nextChunk2) {
        queueMicrotask(() => {
          if (destroyed || myGeneration !== loopGeneration) return;
          if (nextChunk1) normalizationCache.prefetch(nextChunk1);
          if (nextChunk2) normalizationCache.prefetch(nextChunk2);
          if (resolveEffectiveSource() === 'neural') {
            if (nextChunk1) {
              prefetchNeuralTtsClip({
                text: getChunkSpokenText(nextChunk1),
                voice: currentPrefs.neuralVoice,
                isHeading: nextChunk1.isHeading === true,
              });
            }
            if (nextChunk2) {
              prefetchNeuralTtsClip({
                text: getChunkSpokenText(nextChunk2),
                voice: currentPrefs.neuralVoice,
                isHeading: nextChunk2.isHeading === true,
              });
            }
          }
        });
      }

      let outcome: 'completed' | 'cancelled' | 'unavailable';
      if (activeSource === 'neural') {
        const neuralOutcome = await playNeuralVoiceChunk(effectiveChunk, runToken);
        if (neuralOutcome === 'fallback_device' && !destroyed && !paused && myGeneration === loopGeneration) {
          sessionForceDevice = true;
          neuralFallbackNotice = 'Neural voice offline — using on-device voice';
          activeSource = 'device';
          callbacks.onChunkStart?.(effectiveChunk, 'device');
          emitStatus('playing', 'device', lastWordIdx ?? effectiveChunk.startWordIndex, neuralFallbackNotice);
          outcome = await playDeviceVoiceChunk(effectiveChunk, runToken);
        } else if (neuralOutcome === 'fallback_device') {
          outcome = 'cancelled';
        } else {
          outcome = neuralOutcome;
        }
      } else {
        outcome = await playDeviceVoiceChunk(effectiveChunk, runToken);
      }

      if (outcome === 'unavailable') {
        destroySession();
        return;
      }

      if (destroyed || paused || myGeneration !== loopGeneration || outcome === 'cancelled') {
        break;
      }

      if (currentIdx === prevIdx) {
        const hasNextOnPage = currentIdx + 1 < chunks.length;
        if (hasNextOnPage) {
          await waitNaturalBreathPause(effectiveChunk.pauseAfterMs, myGeneration);
          if (destroyed || paused || myGeneration !== loopGeneration) {
            break;
          }
        }
        currentIdx += 1;
      }
    }

    if (!destroyed && !paused && myGeneration === loopGeneration && currentIdx >= chunks.length) {
      if (activeGlobalOwnerId === sessionOwnerId) {
        activeGlobalOwnerId = 0;
        publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
      }
      callbacks.onSequenceComplete?.();
    }
  };

  if (isAndroidNativeTtsSupported()) {
    void subscribeNativeTtsEvents({
      onMediaAction: ({ action }) => {
        if (destroyed) return;
        if (action === 'focusPause') {
          if (!paused) pause(true);
        } else if (action === 'focusResume') {
          if (pausedForFocus) resume();
        } else if (action === 'pause') pause();
        else if (action === 'play') resume();
        else if (action === 'stop') destroySession();
        else if (action === 'duck') {
          isDucked = true;
          applyEffectiveVolume();
        } else if (action === 'unduck') {
          isDucked = false;
          applyEffectiveVolume();
        } else if (action === 'prev') {
          if (currentIdx > 0) jumpToChunk(currentIdx - 1);
          else callbacks.onRequestPrevTrack?.();
        } else if (action === 'next') {
          if (currentIdx + 1 < chunks.length) jumpToChunk(currentIdx + 1);
          else callbacks.onRequestNextTrack?.();
        }
      },
    }).then((unsub) => {
      if (destroyed) unsub();
      else nativeUnsub = unsub;
    });
  }

  const pause = (forFocus = false) => {
    if (destroyed) return;
    if (paused) {
      if (pausedForFocus && !forFocus) {
        pausedForFocus = false;
        syncMediaTransport(false);
      }
      return;
    }
    pausedForFocus = forFocus;
    paused = true;
    pausedAtMs = Date.now();
    pausedWordIdx = lastWordIdx;
    persistResumeSnapshot(true);
    roomTone.stop();
    if (activeWavState) {
      void nativeTtsPauseWav();
    } else {
      cleanupCurrentPlayback();
    }
    syncMediaTransport(false);
    emitStatus('paused', resolveEffectiveSource(), lastWordIdx, neuralFallbackNotice);
    emitGlobalPlaybackSnapshot('paused');
  };

  const resume = () => {
    if (destroyed || !paused) return;
    pausedForFocus = false;
    const pausedDurationMs = pausedAtMs > 0 ? Date.now() - pausedAtMs : 0;
    paused = false;
    pausedAtMs = 0;
    const shouldSmartRewind = currentPrefs.smartRewindOnResume && pausedDurationMs >= 8000;
    if (currentPrefs.ambientRoomTone !== 'off') {
      roomTone.start(currentPrefs.ambientRoomTone);
    }
    if (activeWavState) {
      if (shouldSmartRewind) {
        const backMs = Math.max(0, activeWavState.positionMs - Math.round(1800 * activeWavState.effectiveRate));
        activeWavState.positionMs = backMs;
        void nativeTtsSeekWav(backMs);
      }
      void nativeTtsResumeWav();
      syncMediaTransport(true);
      emitStatus('playing', 'device', lastWordIdx, getActiveFallbackNotice());
      emitGlobalPlaybackSnapshot('playing');
      return;
    }
    if (shouldSmartRewind && activeChunkStartedAtMs > 0) {
      rewindSeconds(2);
      return;
    }
    pendingSliceWordIdx = pausedWordIdx;
    pausedWordIdx = null;
    syncMediaTransport(true);
    void runChunkLoop();
  };

  const jumpToChunk = (targetChunkIndex: number) => {
    if (destroyed || chunks.length === 0) return;
    currentIdx = Math.max(0, Math.min(chunks.length - 1, targetChunkIndex));
    pendingSliceWordIdx = null;
    pausedWordIdx = null;
    cleanupCurrentPlayback();
    if (paused) {
      paused = false;
      pausedForFocus = false;
    }
    void runChunkLoop();
  };

  const jumpToWord = (targetWordIndex: number): boolean => {
    if (destroyed || chunks.length === 0) return false;
    let targetChunkIdx = chunks.findIndex(
      (c) => targetWordIndex >= c.startWordIndex && targetWordIndex <= c.endWordIndex
    );
    if (targetChunkIdx < 0) {
      targetChunkIdx = chunks.findIndex((c) => c.endWordIndex >= targetWordIndex);
    }
    if (targetChunkIdx < 0) return false;

    const targetChunk = chunks[targetChunkIdx];
    currentIdx = targetChunkIdx;
    lastWordIdx = targetWordIndex;
    const activeSrc = resolveEffectiveSource();

    if (paused) {
      pausedWordIdx = targetWordIndex;
      pendingSliceWordIdx = targetWordIndex;
      callbacks.onChunkStart?.(targetChunk, activeSrc);
      callbacks.onWordChange?.(targetChunk.pageNumber, targetWordIndex);
      emitStatus('paused', activeSrc, targetWordIndex, neuralFallbackNotice);
      return true;
    }

    pausedWordIdx = null;
    pendingSliceWordIdx = targetWordIndex;
    cleanupCurrentPlayback();
    void runChunkLoop();
    return true;
  };

  const rewindSeconds = (seconds = 10) => {
    if (destroyed || chunks.length === 0) return;
    const safeSec = Math.max(2, Math.min(60, Number.isFinite(seconds) ? seconds : 10));

    // Fast sample-accurate seek when native WAV-ahead playback is active
    if (activeWavState && !paused) {
      const mediaDeltaMs = Math.round(safeSec * 1000 * activeWavState.effectiveRate);
      if (activeWavState.positionMs > mediaDeltaMs + 350) {
        const targetMs = Math.max(0, activeWavState.positionMs - mediaDeltaMs);
        activeWavState.positionMs = targetMs;
        void nativeTtsSeekWav(targetMs);
        const ratio = Math.max(0, Math.min(0.99, targetMs / Math.max(1, activeWavState.durationMs || 1)));
        const wordIdx = resolveDeviceFallbackWordIndex(activeWavState.chunk, ratio, activeWavState.windows);
        lastWordIdx = wordIdx;
        callbacks.onWordChange?.(activeWavState.chunk.pageNumber, wordIdx);
        emitStatus('playing', 'device', wordIdx, getActiveFallbackNotice());
        return;
      }
    }

    // If neural audio is actively loaded and we can scrub directly inside the active clip:
    if (activeAudioEl && !paused) {
      const rate = Math.max(0.5, currentPrefs.rate);
      const mediaDelta = safeSec * rate;
      if (activeAudioEl.currentTime > mediaDelta + 0.35) {
        activeAudioEl.currentTime = Math.max(0, activeAudioEl.currentTime - mediaDelta);
        const dur =
          Number.isFinite(activeAudioEl.duration) && activeAudioEl.duration > 0
            ? activeAudioEl.duration
            : 1;
        const ratio = Math.max(0, Math.min(0.99, activeAudioEl.currentTime / dur));
        const chunk = chunks[currentIdx];
        if (chunk) {
          const wordIdx = resolveChunkWordIndexAtProgress(chunk, ratio);
          lastWordIdx = wordIdx;
          callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
          emitStatus('playing', 'neural', wordIdx, neuralFallbackNotice);
        }
        return;
      }
    }

    const activeElapsedMs =
      activeChunkStartedAtMs > 0 ? Math.max(0, Date.now() - activeChunkStartedAtMs) : 0;

    // If rewinding within a very long active device chunk (>12s into current chunk), scrub back within chunk
    if (activeElapsedMs > safeSec * 1000 + 1800 && chunks[currentIdx]) {
      const curChunk = chunks[currentIdx];
      const curEstMs = estimateUtteranceDurationMs(
        getChunkSpokenText(curChunk),
        currentPrefs.rate,
        observedDeviceRateScale
      );
      const targetRatio = Math.max(
        0,
        Math.min(0.9, (activeElapsedMs - safeSec * 1000) / Math.max(1000, curEstMs))
      );
      const wordIdx = resolveChunkWordIndexAtProgress(curChunk, targetRatio);
      jumpToWord(wordIdx);
      return;
    }

    // If already right at the start of chunk 0 and a previous-page handler exists, hop back a page
    if (currentIdx === 0 && activeElapsedMs < 1400 && callbacks.onRequestPrevTrack) {
      callbacks.onRequestPrevTrack();
      return;
    }

    let remainingBackMs = Math.max(0, safeSec * 1000 - activeElapsedMs);
    let targetIdx = currentIdx;
    while (targetIdx > 0 && remainingBackMs > 0) {
      targetIdx -= 1;
      const candidate = chunks[targetIdx];
      const candidateMs =
        estimateUtteranceDurationMs(
          getChunkSpokenText(candidate),
          currentPrefs.rate,
          observedDeviceRateScale
        ) + (currentPrefs.naturalPauses ? candidate.pauseAfterMs ?? 0 : 0);
      remainingBackMs -= candidateMs;
    }
    jumpToChunk(targetIdx);
  };

  const updatePreferences = (
    nextPrefs: SpeechPreferences,
    nextBookAbbreviations?: ReadonlyArray<BookAbbreviationEntry>
  ) => {
    const prevPrefs = currentPrefs;
    const resolvedBookAbbrs = nextBookAbbreviations ?? currentBookAbbreviations;
    const rateChanged = Math.abs(nextPrefs.rate - prevPrefs.rate) > 0.001;
    const pitchChanged = Math.abs(nextPrefs.pitch - prevPrefs.pitch) > 0.001;
    const voiceChanged = nextPrefs.voiceId !== prevPrefs.voiceId;
    const engineChanged = nextPrefs.androidEnginePackage !== prevPrefs.androidEnginePackage;
    const naturalPausesChanged = nextPrefs.naturalPauses !== prevPrefs.naturalPauses;
    const deliveryChanged = isAndroidNativeTtsSupported() && (
      synthesisSpeed(nextPrefs) !== synthesisSpeed(prevPrefs) ||
      nextPrefs.contextPacing !== prevPrefs.contextPacing ||
      nextPrefs.multiSentenceGrouping !== prevPrefs.multiSentenceGrouping ||
      nextPrefs.offlineSynthesisMode !== prevPrefs.offlineSynthesisMode
    );
    const providerChanged =
      nextPrefs.voiceProvider !== prevPrefs.voiceProvider ||
      nextPrefs.kokoroSpeaker !== prevPrefs.kokoroSpeaker ||
      nextPrefs.neuralVoice !== prevPrefs.neuralVoice;
    const notationChanged =
      nextPrefs.expandClinicalNotation !== prevPrefs.expandClinicalNotation ||
      nextPrefs.cleanNarration !== prevPrefs.cleanNarration ||
      JSON.stringify(nextPrefs.customPronunciations) !==
        JSON.stringify(prevPrefs.customPronunciations) ||
      (nextBookAbbreviations !== undefined &&
        JSON.stringify(resolvedBookAbbrs) !== JSON.stringify(currentBookAbbreviations));

    if (engineChanged) {
      resolvedAndroidEnginePkg = nextPrefs.androidEnginePackage ?? null;
      engineReady = undefined;
    }
    if (engineChanged || providerChanged || nextPrefs.offlineSynthesisMode !== prevPrefs.offlineSynthesisMode) {
      wavModeUnsupported = false;
    }

    if (providerChanged) {
      sessionForceDevice = false;
      neuralFallbackNotice = undefined;
    }

    if (notationChanged) {
      notationDirty = true;
      normalizationCache.invalidate();
    }

    currentPrefs = nextPrefs;
    if (deliveryChanged || naturalPausesChanged || providerChanged || engineChanged) {
      const word = lastWordIdx ?? chunks[currentIdx]?.startWordIndex;
      chunks = planChunks();
      if (word !== undefined) {
        const idx = chunks.findIndex(chunk => chunk.endWordIndex >= word);
        if (idx >= 0) currentIdx = idx;
      }
      if (paused && activeWavState) {
        cleanupCurrentPlayback();
        pausedWordIdx = word ?? null;
      }
    }
    if (nextBookAbbreviations !== undefined) {
      currentBookAbbreviations = nextBookAbbreviations;
    }

    if (nextPrefs.ambientRoomTone !== prevPrefs.ambientRoomTone) {
      if (!paused && !destroyed) roomTone.setMode(nextPrefs.ambientRoomTone);
    }

    // Fast path: live speed change while native WAV-ahead MediaPlayer is playing requires zero re-synthesis
    if (
      activeWavState &&
      !destroyed &&
      !paused &&
      rateChanged &&
      !pitchChanged &&
      !voiceChanged &&
      !engineChanged &&
      !naturalPausesChanged &&
      !deliveryChanged &&
      !providerChanged &&
      !notationChanged
    ) {
      const nextRate = getChunkEffectiveRate(activeWavState.chunk) / synthesisSpeed(nextPrefs);
      activeWavState.effectiveRate = nextRate;
      void nativeTtsSetWavRate(nextRate);
      syncMediaTransport(true);
      return;
    }

    // Fast path: live speed change while HTMLAudioElement is playing neural WAV requires zero restart
    if (
      activeAudioEl &&
      !destroyed &&
      !paused &&
      rateChanged &&
      !pitchChanged &&
      !voiceChanged &&
      !engineChanged &&
      !naturalPausesChanged &&
      !deliveryChanged &&
      !providerChanged &&
      !notationChanged
    ) {
      activeAudioEl.playbackRate = clampSpeechRate(nextPrefs.rate);
      return;
    }

    const shouldRestartChunk =
      !destroyed &&
      !paused &&
      (rateChanged ||
        pitchChanged ||
        voiceChanged ||
        engineChanged ||
        naturalPausesChanged ||
        deliveryChanged ||
        providerChanged ||
        notationChanged);

    if (shouldRestartChunk) {
      const resumeWord = lastWordIdx ?? chunks[currentIdx]?.startWordIndex ?? null;
      cleanupCurrentPlayback();
      pendingSliceWordIdx = resumeWord;
      void runChunkLoop();
    }
  };

  const updateMediaContext = (meta: SpeechMediaContext) => {
    currentMedia = meta;
    if (!paused && !destroyed) {
      syncMediaTransport(true);
      emitGlobalPlaybackSnapshot('playing');
    } else if (!destroyed) {
      emitGlobalPlaybackSnapshot('paused');
    }
  };

  // Start immediately
  if (chunks.length === 0) {
    callbacks.onSequenceComplete?.();
  } else {
    void runChunkLoop();
  }

  return {
    pause: () => pause(),
    resume,
    stop: destroySession,
    jumpToChunk,
    jumpToWord,
    rewindSeconds,
    updatePreferences,
    updateMediaContext,
    setSleepTimer: setActiveSpeechSleepTimer,
  };
}

const MAX_PASSAGE_SEGMENT_CHARS = 240;

/**
 * Splits arbitrary clinical prose (including long bullet lists or tables without periods)
 * into sentence- or clause-bounded chunks within the TTS engine's length budget.
 */
export function splitTextIntoSpeechSegments(
  rawText: string,
  maxChars: number = MAX_PASSAGE_SEGMENT_CHARS
): string[] {
  const cleaned = rawText.replace(/\u00A0/g, ' ').replace(/\r?\n+/g, '\n').trim();
  if (!cleaned) return [];

  const paragraphLines = cleaned
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const sentenceUnits: string[] = [];
  for (const line of paragraphLines) {
    const tokens = line.split(/\s+/).filter(Boolean);
    let currentSentence: string[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      currentSentence.push(tok);
      const isEnd = isSentenceTerminalToken(
        tok,
        i > 0 ? tokens[i - 1] : undefined,
        i + 1 < tokens.length ? tokens[i + 1] : undefined
      );
      if (isEnd) {
        sentenceUnits.push(currentSentence.join(' '));
        currentSentence = [];
      }
    }
    if (currentSentence.length > 0) {
      sentenceUnits.push(currentSentence.join(' '));
    }
  }

  const out: string[] = [];
  for (const unit of sentenceUnits) {
    if (unit.length <= maxChars) {
      out.push(unit);
      continue;
    }
    const clauses = unit
      .split(/(?<=[,;:])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);
    let bucket = '';
    for (const clause of clauses) {
      if (clause.length > maxChars) {
        if (bucket) {
          out.push(bucket);
          bucket = '';
        }
        const words = clause.split(/\s+/);
        let wordBucket = '';
        for (const word of words) {
          if (!wordBucket) {
            wordBucket = word;
          } else if (wordBucket.length + 1 + word.length <= maxChars) {
            wordBucket += ` ${word}`;
          } else {
            out.push(wordBucket);
            wordBucket = word;
          }
        }
        if (wordBucket) out.push(wordBucket);
        continue;
      }
      if (!bucket) {
        bucket = clause;
      } else if (bucket.length + 1 + clause.length <= maxChars) {
        bucket += ` ${clause}`;
      } else {
        out.push(bucket);
        bucket = clause;
      }
    }
    if (bucket) out.push(bucket);
  }
  return out;
}

/**
 * Convenience helper for single-passage or flashcard read-aloud (`Listen` button).
 */
export function speakClinicalPassage(params: {
  text: string;
  pageNumber?: number;
  prefs: SpeechPreferences;
  bookAbbreviations?: ReadonlyArray<BookAbbreviationEntry>;
  maskCloze?: boolean;
  mediaContext?: SpeechMediaContext;
  onStatusChange?: (snap: SpeechStatusSnapshot) => void;
  onSpeechUnavailable?: (info: SpeechUnavailableInfo) => void;
  onComplete?: () => void;
}): SpeechSessionHandle {
  const parts = markdownSpeechParts(params.text);
  const rawSentences = parts.flatMap((part, index) => {
    const segments = splitTextIntoSpeechSegments(part.text);
    return segments.map((text, i) => ({
      text, blockId: part.listItem ? `item-${index}` : undefined,
      endsListItem: part.listItem && i === segments.length - 1,
    }));
  });

  const chunks: SpeechSentenceChunk[] = [];
  for (let i = 0; i < rawSentences.length; i++) {
    const { text: raw, blockId, endsListItem } = rawSentences[i];
    const spoken = normalizeClinicalTextForSpeech(raw, {
      expandClinicalNotation: params.prefs.expandClinicalNotation,
      customRules: params.prefs.customPronunciations,
      bookAbbreviations: params.bookAbbreviations,
      maskCloze: params.maskCloze,
    });
    if (!spoken) continue;
    const maskedRaw = params.maskCloze
      ? raw.replace(
          /\{\{c\d+::([^:}]+)(?:::([^}]+))?\}\}/gi,
          (_full, _ans, hint) => (hint ? `, blank (${String(hint).trim()}), ` : ', blank, ')
        )
      : raw.replace(/\{\{c\d+::([^:}]+)(?:::[^}]+)?\}\}/gi, '$1');
    chunks.push({
      chunkIndex: chunks.length,
      pageNumber: params.pageNumber ?? 1,
      displayText: maskedRaw,
      ...(blockId ? { blockId, blockKind: 'list-item' as const, endsListItem,
        pauseAfterMs: endsListItem && params.prefs.naturalPauses ? 480 : undefined } : {}),
      spokenText: spoken,
      startWordIndex: chunks.length,
      endWordIndex: chunks.length,
      wordWeights: [{ wordIndex: chunks.length, weight: Math.max(1, spoken.length) }],
    });
  }

  if (chunks.length === 0) {
    params.onComplete?.();
    return {
      pause: () => {},
      resume: () => {},
      stop: () => {},
      jumpToChunk: () => {},
      jumpToWord: () => false,
      rewindSeconds: () => {},
      updatePreferences: () => {},
      updateMediaContext: () => {},
    };
  }

  return startHybridSpeechSession({
    chunks,
    singleParagraphPreview: parts.length === 1 && !parts[0].listItem,
    prefs: params.prefs,
    bookAbbreviations: params.bookAbbreviations,
    mediaContext: params.mediaContext,
    callbacks: {
      onStatusChange: params.onStatusChange,
      onSpeechUnavailable: (info) => {
        params.onSpeechUnavailable?.(info);
        params.onComplete?.();
      },
      onSequenceComplete: () => {
        stopAllActiveVadeSpeech();
        params.onComplete?.();
      },
    },
  });
}
