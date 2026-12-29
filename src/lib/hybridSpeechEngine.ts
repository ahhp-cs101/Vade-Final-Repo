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
import { splitTextByBidiScriptWithOffsets } from './bidiText';
import {
  isSentenceTerminalToken,
  normalizeClinicalTextForSpeech,
  resolveChunkWordIndexAtCharOffset,
  resolveChunkWordIndexAtProgress,
  sliceSpeechChunkFromWord,
  type SpeechSentenceChunk,
} from './clinicalSpeechNormalizer';
import {
  isAndroidNativeTtsSupported,
  nativeStartMediaSession,
  nativeStartOrUpdateMediaSession,
  nativeStopMediaSession,
  nativeTtsGetCapabilities,
  nativeTtsOpenSettings,
  nativeTtsSetEngine,
  nativeTtsSpeak,
  nativeTtsStop,
  subscribeNativeTtsEvents,
} from './nativeTtsBridge';
import {
  clampSpeechPitch,
  clampSpeechRate,
  type SpeechPreferences,
} from './speechPreferences';
import { fetchOrLoadNeuralTtsWav, prefetchNeuralTtsClip } from './neuralTtsClient';
import {
  buildWordTimingWindows,
  computeWavEnergyEnvelope,
  estimateWordSpokenWeight,
  refineWordTimingWindowsWithEnvelope,
  resolveWordIndexFromTimingWindows,
  type WordTimingWindow,
} from './neuralAudioTiming';
import { stripMarkdownForSpeech } from './markdownEngine';

export type SpeechEngineSource = 'device' | 'neural';
export type SpeechPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused';

export interface SpeechMediaContext {
  title: string;
  subtitle: string;
}

export interface SpeechStatusSnapshot {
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

export interface WebVoiceLike {
  voiceURI?: string;
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

function formatAndroidVoiceDisplayLabel(name: string, languageLabel: string, locale: string): string {
  const cleanLoc = locale || languageLabel || '';
  const suffix = cleanLoc ? ` (${cleanLoc})` : '';
  // Turn cryptic Google TTS names like "en-us-x-sfg-local" into readable tags while preserving uniqueness
  const cleanName = name
    .replace(/-local$/i, '')
    .replace(/-network$/i, ' · Online');
  if (cleanLoc && cleanName.toLowerCase().startsWith(cleanLoc.toLowerCase())) {
    return `${languageLabel || cleanLoc} · ${cleanName}`;
  }
  return `${cleanName}${suffix}`;
}

/**
 * Resolves the best Web SpeechSynthesis voice & BCP-47 language tag, falling back beyond US English
 * to device default locale, other English variants, or any installed voice.
 */
export function resolveWebSpeechVoiceAndLang<T extends WebVoiceLike>(
  voices: ReadonlyArray<T>,
  preferredVoiceId: string | null | undefined,
  navigatorLang?: string | null
): { voice: T | null; lang: string } {
  const cleanNavLang = (navigatorLang ?? '').trim();

  if (preferredVoiceId) {
    const exact = voices.find(
      (v) => (v.voiceURI && v.voiceURI === preferredVoiceId) || v.name === preferredVoiceId
    );
    if (exact) {
      return { voice: exact, lang: exact.lang || cleanNavLang || 'en-US' };
    }
  }

  if (voices.length === 0) {
    return { voice: null, lang: cleanNavLang || 'en-US' };
  }

  const candidates: string[] = [];
  if (cleanNavLang && /^en(?:-|$)/i.test(cleanNavLang)) {
    candidates.push(cleanNavLang);
  }
  candidates.push('en-US', 'en-GB', 'en-AU', 'en-CA', 'en-IN', 'en');
  if (cleanNavLang && !/^en(?:-|$)/i.test(cleanNavLang)) {
    candidates.push(cleanNavLang);
  }

  // Sort offline/local voices ahead of remote voices within same match tier
  const localFirst = [...voices].sort((a, b) => {
    const aLocal = a.localService !== false ? 0 : 1;
    const bLocal = b.localService !== false ? 0 : 1;
    if (aLocal !== bLocal) return aLocal - bLocal;
    if (a.default !== b.default) return a.default ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  for (const tag of candidates) {
    const lowerTag = tag.toLowerCase();
    const base = lowerTag.split('-')[0];
    const exactMatch = localFirst.find((v) => (v.lang ?? '').toLowerCase() === lowerTag);
    if (exactMatch) {
      return { voice: exactMatch, lang: exactMatch.lang || tag };
    }
    const prefixMatch = localFirst.find((v) => {
      const vl = (v.lang ?? '').toLowerCase();
      return vl === base || vl.startsWith(`${base}-`) || vl.startsWith(`${base}_`);
    });
    if (prefixMatch) {
      return { voice: prefixMatch, lang: prefixMatch.lang || tag };
    }
  }

  const defVoice = localFirst.find((v) => v.default) ?? localFirst[0];
  return {
    voice: defVoice ?? null,
    lang: defVoice?.lang || cleanNavLang || 'en-US',
  };
}

const ARABIC_LANG_TAG_RE = /^ar(?:a|b)?(?:-|_| |$)/i;
const ARABIC_VOICE_NAME_RE =
  /(?:\barabic\b|العربية|\bmajed\b|\bmaged\b|\btarik\b|\blaila\b|\bzeina\b|\bhoda\b|\bnaayf\b|\bshakir\b|\bsalma\b|\bzariyah\b|\bhamed\b)/i;
const MULTILINGUAL_VOICE_NAME_RE = /\bmulti[- ]?lingual\b/i;

function isArabicVoice<T extends WebVoiceLike>(voice: T | null | undefined): boolean {
  if (!voice) return false;
  const lang = (voice.lang ?? '').trim();
  if (ARABIC_LANG_TAG_RE.test(lang)) return true;
  // Some browsers/WebViews omit or use non-standard lang tags for Arabic voices
  if ((!lang || /^und$/i.test(lang)) && ARABIC_VOICE_NAME_RE.test(voice.name ?? '')) {
    return true;
  }
  return false;
}

/**
 * Returns installed Arabic voices ordered with an exact preferred Arabic voice first,
 * followed by offline/local Arabic voices, then remote/online Arabic voices.
 */
export function listArabicVoiceCandidates<T extends WebVoiceLike>(
  voices: ReadonlyArray<T>,
  preferredVoiceId: string | null | undefined
): T[] {
  const exactPreferred = preferredVoiceId
    ? voices.find(
        (v) => (v.voiceURI && v.voiceURI === preferredVoiceId) || v.name === preferredVoiceId
      )
    : undefined;
  const arVoices = voices.filter((v) => isArabicVoice(v));
  arVoices.sort((a, b) => {
    const aPref = exactPreferred && a === exactPreferred ? 0 : 1;
    const bPref = exactPreferred && b === exactPreferred ? 0 : 1;
    if (aPref !== bPref) return aPref - bPref;
    const aLocal = a.localService !== false ? 0 : 1;
    const bLocal = b.localService !== false ? 0 : 1;
    if (aLocal !== bLocal) return aLocal - bLocal;
    return a.name.localeCompare(b.name);
  });
  return arVoices;
}

/**
 * Resolves the best voice for an Arabic or English segment inside a bilingual passage.
 * If the segment is Arabic and the user's preferred voice is non-Arabic, automatically
 * selects an installed local-first Arabic (`ar-*`) voice when available.
 */
export function resolveVoiceForBidiSegment<T extends WebVoiceLike>(
  voices: ReadonlyArray<T>,
  segmentLang: 'ar' | 'en',
  preferredVoiceId: string | null | undefined,
  navigatorLang?: string | null
): { voice: T | null; lang: string } {
  if (segmentLang === 'ar') {
    const arVoice = listArabicVoiceCandidates(voices, preferredVoiceId)[0];
    if (arVoice) {
      return { voice: arVoice, lang: arVoice.lang || 'ar-SA' };
    }
    return { voice: null, lang: 'ar-SA' };
  }

  if (preferredVoiceId) {
    const exact = voices.find(
      (v) => (v.voiceURI && v.voiceURI === preferredVoiceId) || v.name === preferredVoiceId
    );
    if (isArabicVoice(exact)) {
      return resolveWebSpeechVoiceAndLang(voices, undefined, navigatorLang);
    }
  }
  return resolveWebSpeechVoiceAndLang(voices, preferredVoiceId, navigatorLang);
}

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

export interface GlobalSpeechStateSnapshot {
  active: boolean;
  status: SpeechPlaybackStatus;
  title: string;
  subtitle: string;
  pageNumber: number | null;
  canSkipNext: boolean;
  togglePause: () => void;
  skipNext: () => void;
  stop: () => void;
}

const noopTransport = () => {};

const IDLE_GLOBAL_SPEECH_SNAPSHOT: GlobalSpeechStateSnapshot = {
  active: false,
  status: 'idle',
  title: '',
  subtitle: '',
  pageNumber: null,
  canSkipNext: false,
  togglePause: noopTransport,
  skipNext: noopTransport,
  stop: noopTransport,
};

let globalSpeechSnapshot: GlobalSpeechStateSnapshot = IDLE_GLOBAL_SPEECH_SNAPSHOT;
const globalSpeechListeners = new Set<(snap: GlobalSpeechStateSnapshot) => void>();

function publishGlobalSpeechState(next: GlobalSpeechStateSnapshot): void {
  globalSpeechSnapshot = next;
  for (const listener of globalSpeechListeners) {
    try {
      listener(next);
    } catch {
      // Ignore listener errors
    }
  }
}

export function getGlobalSpeechStateSnapshot(): GlobalSpeechStateSnapshot {
  return globalSpeechSnapshot;
}

export function subscribeGlobalSpeechState(
  listener: (snap: GlobalSpeechStateSnapshot) => void
): () => void {
  globalSpeechListeners.add(listener);
  listener(globalSpeechSnapshot);
  return () => {
    globalSpeechListeners.delete(listener);
  };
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
}

/**
 * Starts a managed multi-chunk on-device speech playback session with word-index tracking,
 * live rate/pitch/voice/engine switching, and OS media session integration.
 */
export function startHybridSpeechSession(params: {
  chunks: ReadonlyArray<SpeechSentenceChunk>;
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
  const chunks = params.chunks;
  const callbacks = params.callbacks ?? {};

  let destroyed = false;
  let paused = false;
  let currentIdx = Math.max(0, Math.min(Math.max(0, chunks.length - 1), params.startChunkIndex ?? 0));
  let loopGeneration = 0;
  let progressIntervalId: number | null = null;
  let activeChunkAbort: (() => void) | null = null;
  let activePauseAbort: (() => void) | null = null;
  let activeAudioEl: HTMLAudioElement | null = null;
  let activeChunkStartedAtMs = 0;
  let nativeSessionStarted = false;
  let nativeUnsub: (() => void) | null = null;
  let lastWordIdx: number | null = null;
  let pausedWordIdx: number | null = null;
  let pendingSliceWordIdx: number | null = null;
  let observedDeviceRateScale = 1.0;
  let notationDirty = false;
  let sessionForceDevice = false;
  let neuralFallbackNotice: string | undefined = undefined;
  let arabicFallbackNotice: string | undefined = undefined;
  const failedArabicVoiceKeys = new Set<string>();
  const getActiveFallbackNotice = () => neuralFallbackNotice ?? arabicFallbackNotice;
  let androidBidiVoiceCache: {
    engineKey: string;
    preferredKey: string;
    arabicVoiceId: string | null;
    englishVoiceId: string | null;
  } | null = null;

  const resolveAndroidBidiVoices = async (): Promise<{
    arabicVoiceId: string | null;
    englishVoiceId: string | null;
  }> => {
    const engineKey = currentPrefs.androidEnginePackage ?? '__default__';
    const preferredKey = currentPrefs.voiceId ?? '__auto__';
    if (
      androidBidiVoiceCache &&
      androidBidiVoiceCache.engineKey === engineKey &&
      androidBidiVoiceCache.preferredKey === preferredKey
    ) {
      return {
        arabicVoiceId: androidBidiVoiceCache.arabicVoiceId,
        englishVoiceId: androidBidiVoiceCache.englishVoiceId,
      };
    }
    try {
      const caps = await nativeTtsGetCapabilities();
      const mappedVoices = caps
        ? caps.voices.map((v) => ({
            voiceURI: v.id,
            name: v.name,
            lang: v.locale,
            localService: !v.requiresNetwork,
          }))
        : [];
      const preferredEntry = currentPrefs.voiceId
        ? mappedVoices.find(
            (v) => v.voiceURI === currentPrefs.voiceId || v.name === currentPrefs.voiceId
          )
        : undefined;
      const preferredIsArabic = Boolean(
        preferredEntry && /^ar(?:-|_| |$)/i.test(preferredEntry.lang ?? '')
      );
      const arVoice =
        mappedVoices.length > 0
          ? resolveVoiceForBidiSegment(mappedVoices, 'ar', currentPrefs.voiceId, 'ar-SA').voice
          : null;
      const enVoice =
        mappedVoices.length > 0
          ? resolveVoiceForBidiSegment(
              mappedVoices,
              'en',
              preferredIsArabic ? undefined : currentPrefs.voiceId,
              'en-US'
            ).voice
          : null;
      const result = {
        arabicVoiceId: arVoice?.voiceURI ?? null,
        englishVoiceId: enVoice?.voiceURI ?? (preferredIsArabic ? null : currentPrefs.voiceId ?? null),
      };
      androidBidiVoiceCache = {
        engineKey,
        preferredKey,
        arabicVoiceId: result.arabicVoiceId,
        englishVoiceId: result.englishVoiceId,
      };
      return result;
    } catch {
      const fallback = {
        arabicVoiceId: null,
        englishVoiceId: currentPrefs.voiceId ?? null,
      };
      androidBidiVoiceCache = {
        engineKey,
        preferredKey,
        arabicVoiceId: fallback.arabicVoiceId,
        englishVoiceId: fallback.englishVoiceId,
      };
      return fallback;
    }
  };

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
    void nativeTtsStop();
  };

  const destroySession = () => {
    if (destroyed) return;
    destroyed = true;
    normalizationCache.invalidate();
    cleanupCurrentPlayback();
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
    if (isAndroidNativeTtsSupported()) {
      if (!nativeSessionStarted) {
        nativeSessionStarted = true;
        void nativeStartMediaSession({
          title: currentMedia.title,
          subtitle: currentMedia.subtitle,
          isPlaying,
        });
      } else {
        void nativeStartOrUpdateMediaSession({
          title: currentMedia.title,
          subtitle: currentMedia.subtitle,
          isPlaying,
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

  const playDeviceVoiceChunk = (
    chunk: SpeechSentenceChunk,
    sessionRunToken: { cancelled: boolean }
  ): Promise<'completed' | 'cancelled' | 'unavailable'> => {
    const textToSpeak = getChunkSpokenText(chunk);
    const effectivePitch =
      currentPrefs.naturalPauses && chunk.isHeading
        ? clampSpeechPitch(currentPrefs.pitch + 0.05)
        : currentPrefs.pitch;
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

    // 1. Native Android TextToSpeech offline engine (with bilingual Arabic/English voice switching)
    if (isAndroidNativeTtsSupported()) {
      return new Promise((resolve) => {
        const bidiSegments = splitTextByBidiScriptWithOffsets(textToSpeak);
        const effectiveSegments =
          bidiSegments.length > 0
            ? bidiSegments
            : [{ text: textToSpeak, lang: 'en' as const, start: 0, end: textToSpeak.length }];
        const isMultiLangChunk = effectiveSegments.length > 1;
        const hasArabicSeg = effectiveSegments.some((s) => s.lang === 'ar');
        const hasEnglishSeg = effectiveSegments.some((s) => s.lang === 'en');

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
        let androidArabicVoiceId: string | null = null;
        let androidEnglishVoiceId: string | null = currentPrefs.voiceId ?? null;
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
          const clampedIdx = isMultiLangChunk ? Math.max(maxEmittedWordIdx, wordIdx) : wordIdx;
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
          if (isMultiLangChunk && segIdx + 1 < effectiveSegments.length) {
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
          if (isMultiLangChunk) {
            const segStartWord = resolveChunkWordIndexAtCharOffset(
              chunk,
              seg.start,
              textToSpeak.length
            );
            emitWordProgress(segStartWord);
          }

          const segVoiceId =
            seg.lang === 'ar'
              ? androidArabicVoiceId ?? undefined
              : hasArabicSeg && hasEnglishSeg
                ? androidEnglishVoiceId ?? undefined
                : currentPrefs.voiceId;

          if (typeof window !== 'undefined') {
            const watchdogBase = seg.lang === 'ar' && !androidArabicVoiceId ? 4_000 : 8_000;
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
            rate: currentPrefs.rate,
            pitch: effectivePitch,
            voiceId: segVoiceId,
            lang: seg.lang,
            enginePackage: currentPrefs.androidEnginePackage,
            title: currentMedia.title,
            subtitle: currentMedia.subtitle,
          }).then((speakResult) => {
            if (!speakResult.started && !settled) {
              if (isMultiLangChunk && !speakResult.needsTtsSetup && segIdx + 1 < effectiveSegments.length) {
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
          if (hasArabicSeg) {
            const bidiVoices = await resolveAndroidBidiVoices();
            if (settled || sessionRunToken.cancelled) return;
            androidArabicVoiceId = bidiVoices.arabicVoiceId;
            androidEnglishVoiceId = bidiVoices.englishVoiceId;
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
            if (isMultiLangChunk) {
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

      const bidiSegments = splitTextByBidiScriptWithOffsets(textToSpeak);
      const isMultiLangChunk = bidiSegments.length > 1;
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
        const clampedIdx = isMultiLangChunk ? Math.max(maxEmittedWordIdx, wordIdx) : wordIdx;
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
      const effectiveSegments =
        bidiSegments.length > 0
          ? bidiSegments
          : [{ text: textToSpeak, lang: 'en' as const, start: 0, end: textToSpeak.length }];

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

        if (seg.lang === 'ar' && listArabicVoiceCandidates(availableVoices, currentPrefs.voiceId).length === 0) {
          try {
            const refreshed = window.speechSynthesis.getVoices?.() ?? [];
            if (refreshed.length > 0) availableVoices = refreshed;
          } catch {
            // Keep existing voice snapshot
          }
        }

        type SegmentVoiceAttempt = {
          key: string;
          voice: SpeechSynthesisVoice | null;
          lang: string;
          isArabicTarget: boolean;
        };

        const buildSegmentAttempts = (): SegmentVoiceAttempt[] => {
          if (seg.lang !== 'ar') {
            const picked = resolveVoiceForBidiSegment(
              availableVoices,
              seg.lang,
              currentPrefs.voiceId,
              navLang
            );
            return [
              {
                key: `en:${picked.voice?.voiceURI ?? picked.voice?.name ?? picked.lang}`,
                voice: picked.voice,
                lang: picked.lang,
                isArabicTarget: false,
              },
            ];
          }

          const attempts: SegmentVoiceAttempt[] = [];
          const seenKeys = new Set<string>();
          const pushAttempt = (attempt: SegmentVoiceAttempt) => {
            if (seenKeys.has(attempt.key) || failedArabicVoiceKeys.has(attempt.key)) return;
            seenKeys.add(attempt.key);
            attempts.push(attempt);
          };

          for (const arVoice of listArabicVoiceCandidates(availableVoices, currentPrefs.voiceId)) {
            pushAttempt({
              key: `voice:${arVoice.voiceURI || arVoice.name}`,
              voice: arVoice,
              lang: arVoice.lang || 'ar-SA',
              isArabicTarget: true,
            });
          }

          if (attempts.length === 0) {
            pushAttempt({ key: 'lang:ar-SA', voice: null, lang: 'ar-SA', isArabicTarget: true });
            pushAttempt({ key: 'lang:ar', voice: null, lang: 'ar', isArabicTarget: true });
          }

          const multilingualVoice = availableVoices.find((v) =>
            MULTILINGUAL_VOICE_NAME_RE.test(v.name ?? '')
          );
          if (multilingualVoice) {
            pushAttempt({
              key: `multi:${multilingualVoice.voiceURI || multilingualVoice.name}`,
              voice: multilingualVoice,
              lang: 'ar-SA',
              isArabicTarget: true,
            });
          }

          // Last resort: let the browser/OS default or preferred voice read without forcing an
          // unavailable 'ar-SA' tag (some engines auto-detect Arabic script when lang is omitted).
          const fallbackEn = resolveWebSpeechVoiceAndLang(
            availableVoices,
            currentPrefs.voiceId,
            navLang
          );
          pushAttempt({
            key: `default:${fallbackEn.voice?.voiceURI ?? fallbackEn.voice?.name ?? 'system'}`,
            voice: fallbackEn.voice,
            lang: fallbackEn.voice?.lang || '',
            isArabicTarget: false,
          });

          return attempts;
        };

        const attempts = buildSegmentAttempts();
        const arabicLetterCount =
          seg.lang === 'ar'
            ? (seg.text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) ?? []).length
            : 0;
        let attemptIdx = 0;

        hasReliableBoundary = false;
        boundaryCount = 0;
        lastBoundaryAt = 0;
        segStartedAt = Date.now();
        segEstDurationMs = estimateUtteranceDurationMs(
          seg.text,
          currentPrefs.rate,
          observedDeviceRateScale
        );

        if (isMultiLangChunk) {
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
          if (isMultiLangChunk && segIdx + 1 < effectiveSegments.length) {
            const nextSeg = effectiveSegments[segIdx + 1];
            const handoffMs = nextSeg && nextSeg.lang !== seg.lang ? 45 : 18;
            segIdx += 1;
            // Defer next segment slightly so Chromium/WebView releases the previous voice cleanly
            segmentAdvanceTimer = window.setTimeout(() => {
              segmentAdvanceTimer = null;
              speakCurrentSegment();
            }, handoffMs);
            return;
          }
          if (!wasError) {
            recordCompletedDuration(speechStartedAt);
          }
          finish('completed');
        };

        const notifyArabicVoiceFallback = () => {
          if (arabicFallbackNotice || seg.lang !== 'ar') return;
          arabicFallbackNotice =
            'No working Arabic voice found in this browser — install an Arabic system voice or switch to Neural Voice.';
          emitStatus('playing', 'device', lastWordIdx ?? chunk.startWordIndex, getActiveFallbackNotice());
        };

        const runAttempt = () => {
          clearSegmentTimers();
          if (segFinished || settled || sessionRunToken.cancelled || segIdx !== mySegIdx) return;
          const attempt = attempts[attemptIdx];
          if (!attempt) {
            if (seg.lang === 'ar') notifyArabicVoiceFallback();
            advanceOrComplete(true);
            return;
          }

          if (seg.lang === 'ar' && !attempt.isArabicTarget) {
            notifyArabicVoiceFallback();
          }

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
          let attemptStarted = false;
          const attemptStartedAt = Date.now();

          const retryNextArabicAttempt = (markFailed: boolean) => {
            if (attemptSettled || segFinished || settled || sessionRunToken.cancelled || segIdx !== mySegIdx) {
              return false;
            }
            attemptSettled = true;
            if (markFailed && attempt.isArabicTarget) {
              failedArabicVoiceKeys.add(attempt.key);
            }
            if (seg.lang === 'ar' && attemptIdx + 1 < attempts.length) {
              attemptIdx += 1;
              clearSegmentTimers();
              segmentAdvanceTimer = window.setTimeout(() => {
                segmentAdvanceTimer = null;
                runAttempt();
              }, 20);
              return true;
            }
            return false;
          };

          const watchdogBase = seg.lang === 'ar' && !attempt.voice ? 4_000 : 8_000;
          segmentWatchdogTimer = window.setTimeout(() => {
            if (attemptSettled || segFinished || settled || sessionRunToken.cancelled || segIdx !== mySegIdx) {
              return;
            }
            try {
              window.speechSynthesis.cancel();
            } catch {
              // Ignore
            }
            if (!retryNextArabicAttempt(true)) {
              advanceOrComplete(true);
            }
          }, Math.max(watchdogBase, Math.round(segEstDurationMs * 2.5)));

          utterance.onstart = () => {
            if (attemptSettled || sessionRunToken.cancelled || settled || segIdx !== mySegIdx) return;
            attemptStarted = true;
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
            attemptStarted = true;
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
            const elapsedMs = Date.now() - attemptStartedAt;
            // Chromium silently drops unsupported `lang: 'ar-SA'` utterances by firing onend
            // immediately without onstart. Detect that and try the next Arabic fallback.
            if (
              seg.lang === 'ar' &&
              attempt.isArabicTarget &&
              !attemptStarted &&
              arabicLetterCount >= 2 &&
              elapsedMs < 120 &&
              retryNextArabicAttempt(true)
            ) {
              return;
            }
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
            if (seg.lang === 'ar' && retryNextArabicAttempt(true)) {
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
            if (!retryNextArabicAttempt(true)) {
              advanceOrComplete(true);
            }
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
        if (isMultiLangChunk) {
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
        emitWordProgress(resolveChunkWordIndexAtProgress(chunk, ratio));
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

  const waitNaturalBreathPause = (pauseMs: number | undefined, generation: number): Promise<void> => {
    if (!currentPrefs.naturalPauses || !pauseMs || pauseMs <= 0) {
      return Promise.resolve();
    }
    const scaledMs = Math.min(
      520,
      Math.max(90, Math.round(pauseMs / Math.max(0.75, Math.min(1.5, currentPrefs.rate))))
    );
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

  const runChunkLoop = async () => {
    const myGeneration = ++loopGeneration;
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
        if (action === 'pause') pause();
        else if (action === 'play') resume();
        else if (action === 'stop') destroySession();
        else if (action === 'prev') {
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

  const pause = () => {
    if (destroyed || paused) return;
    paused = true;
    pausedWordIdx = lastWordIdx;
    cleanupCurrentPlayback();
    syncMediaTransport(false);
    emitStatus('paused', resolveEffectiveSource(), lastWordIdx, neuralFallbackNotice);
    emitGlobalPlaybackSnapshot('paused');
  };

  const resume = () => {
    if (destroyed || !paused) return;
    paused = false;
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
    if (engineChanged || voiceChanged) {
      androidBidiVoiceCache = null;
      failedArabicVoiceKeys.clear();
      arabicFallbackNotice = undefined;
    }
    const providerChanged =
      nextPrefs.voiceProvider !== prevPrefs.voiceProvider ||
      nextPrefs.neuralVoice !== prevPrefs.neuralVoice;
    const notationChanged =
      nextPrefs.expandClinicalNotation !== prevPrefs.expandClinicalNotation ||
      nextPrefs.cleanNarration !== prevPrefs.cleanNarration ||
      JSON.stringify(nextPrefs.customPronunciations) !==
        JSON.stringify(prevPrefs.customPronunciations) ||
      (nextBookAbbreviations !== undefined &&
        JSON.stringify(resolvedBookAbbrs) !== JSON.stringify(currentBookAbbreviations));

    if (providerChanged) {
      sessionForceDevice = false;
      neuralFallbackNotice = undefined;
    }

    if (notationChanged) {
      notationDirty = true;
      normalizationCache.invalidate();
    }

    currentPrefs = nextPrefs;
    if (nextBookAbbreviations !== undefined) {
      currentBookAbbreviations = nextBookAbbreviations;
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
    pause,
    resume,
    stop: destroySession,
    jumpToChunk,
    jumpToWord,
    rewindSeconds,
    updatePreferences,
    updateMediaContext,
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
  const speechReadyText = stripMarkdownForSpeech(params.text);
  const rawSentences = splitTextIntoSpeechSegments(speechReadyText);

  const chunks: SpeechSentenceChunk[] = [];
  for (let i = 0; i < rawSentences.length; i++) {
    const raw = rawSentences[i];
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
