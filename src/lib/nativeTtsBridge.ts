import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export type NativeSpeechMediaAction = 'play' | 'pause' | 'focusPause' | 'focusResume' | 'next' | 'prev' | 'stop' | 'duck' | 'unduck';

export interface NativeTtsEngineInfo {
  name: string;
  label: string;
  isDefault: boolean;
}

export interface NativeTtsVoiceInfo {
  id: string;
  name: string;
  locale: string;
  languageLabel: string;
  requiresNetwork: boolean;
  quality: number;
}

export interface NativeTtsCapabilities {
  available: boolean;
  needsTtsSetup: boolean;
  errorReason?: string;
  enginePackage?: string;
  defaultEnginePackage?: string;
  activeVoiceId?: string;
  activeLocale?: string;
  engines: NativeTtsEngineInfo[];
  voices: NativeTtsVoiceInfo[];
}

export type NativeTtsQueueMode = 'flush' | 'add';

export interface NativeTtsSpeakOptions {
  utteranceId: string;
  text: string;
  rate: number;
  pitch?: number;
  voiceId?: string | null;
  lang?: string | null;
  enginePackage?: string | null;
  queueMode?: NativeTtsQueueMode;
  title?: string;
  subtitle?: string;
}

export interface NativeTtsSilenceOptions {
  utteranceId: string;
  durationMs: number;
  queueMode?: NativeTtsQueueMode;
}

export interface NativeTtsSpeakResult {
  started: boolean;
  needsTtsSetup: boolean;
  errorReason?: string;
}

export interface NativeTtsMediaMetaOptions {
  title: string;
  subtitle: string;
  isPlaying: boolean;
  positionMs?: number;
  durationMs?: number;
  speed?: number;
}

export interface NativeTtsSynthesizeResult {
  ok: boolean;
  segmentSamples?: number[];
  filePath?: string;
  durationMs?: number;
  envelope?: number[];
  error?: string;
}

export type NativeTtsEarconKind = 'table' | 'figure' | 'callout';

export interface KokoroStatus {
  installed: boolean;
  busy: boolean;
  progress: number;
  unpackProgress: number;
  error?: string;
}

interface NativeTtsPluginInterface {
  kokoroPrepare(options: { speaker: number }): Promise<void>;
  kokoroPack(options: { action: 'status' | 'install' | 'cancel' | 'remove' }): Promise<KokoroStatus>;
  kokoroSynthesize(options: { text: string; speaker: number; speed: number; cacheOnly: boolean }): Promise<NativeTtsSynthesizeResult>;
  isAvailable(): Promise<{
    available: boolean;
    needsTtsSetup?: boolean;
    errorReason?: string;
    enginePackage?: string;
  }>;
  getCapabilities(): Promise<NativeTtsCapabilities>;
  setEngine(options: { enginePackage: string }): Promise<NativeTtsCapabilities>;
  openTtsSettings(): Promise<{ opened: boolean }>;
  speak(options: {
    utteranceId: string;
    text: string;
    rate: number;
    pitch?: number;
    voiceId?: string;
    lang?: string;
    enginePackage?: string;
    queueMode?: NativeTtsQueueMode;
    title?: string;
    subtitle?: string;
  }): Promise<{ started: boolean; needsTtsSetup?: boolean; errorReason?: string }>;
  playSilence(options: {
    utteranceId: string;
    durationMs: number;
    queueMode?: NativeTtsQueueMode;
  }): Promise<{ started: boolean }>;
  stop(): Promise<void>;
  synthesizeToFile(options: {
    multiTts?: boolean;
    cacheOnly?: boolean;
    utteranceId: string;
    text: string;
    pitch?: number;
    voiceId?: string;
    lang?: string;
  }): Promise<NativeTtsSynthesizeResult>;
  playWav(options: {
    utteranceId: string;
    filePath: string;
    rate: number;
    startPositionMs?: number;
  }): Promise<{ started: boolean; durationMs?: number }>;
  setWavRate(options: { rate: number }): Promise<{ applied: boolean }>;
  seekWav(options: { positionMs: number }): Promise<void>;
  pauseWav(): Promise<void>;
  resumeWav(): Promise<void>;
  stopWav(): Promise<void>;
  setVolume(options: { volume: number }): Promise<void>;
  clearWavCache(options?: { filePath?: string }): Promise<void>;
  playEarcon(options: { kind: NativeTtsEarconKind }): Promise<void>;
  startMediaSession(options: NativeTtsMediaMetaOptions): Promise<void>;
  updateMediaSession(options: NativeTtsMediaMetaOptions): Promise<void>;
  stopMediaSession(): Promise<void>;
  addListener(
    eventName: 'ttsProgress',
    listenerFunc: (event: { utteranceId: string; startChar: number; endChar: number }) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'ttsDone',
    listenerFunc: (event: { utteranceId: string; completed: boolean; error?: string }) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'wavProgress',
    listenerFunc: (event: { utteranceId: string; positionMs: number; durationMs: number }) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'wavDone',
    listenerFunc: (event: { utteranceId: string; completed: boolean; error?: string }) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'mediaAction',
    listenerFunc: (event: { action: NativeSpeechMediaAction }) => void
  ): Promise<PluginListenerHandle>;
}

const NativeTtsPlugin = registerPlugin<NativeTtsPluginInterface>('NativeTts');

export const kokoroPack = (action: 'status' | 'install' | 'cancel' | 'remove') =>
  NativeTtsPlugin.kokoroPack({ action });

export function prepareKokoro(speaker: number) {
  if (isAndroidNativeTtsSupported()) void NativeTtsPlugin.kokoroPrepare({ speaker }).catch(() => {});
}

export async function synthesizeKokoro(text: string, speaker: number, speed: number, cacheOnly = false): Promise<NativeTtsSynthesizeResult> {
  try {
    return await NativeTtsPlugin.kokoroSynthesize({ text, speaker, speed, cacheOnly });
  } catch {
    return { ok: false, error: 'Kokoro is unavailable in this build.' };
  }
}

export function isAndroidNativeTtsSupported(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function nativeTtsIsAvailable(): Promise<boolean> {
  if (!isAndroidNativeTtsSupported()) return false;
  try {
    const res = await NativeTtsPlugin.isAvailable();
    return Boolean(res?.available);
  } catch {
    return false;
  }
}

export async function nativeTtsGetCapabilities(): Promise<NativeTtsCapabilities | null> {
  if (!isAndroidNativeTtsSupported()) return null;
  try {
    const res = await NativeTtsPlugin.getCapabilities();
    return {
      available: Boolean(res?.available),
      needsTtsSetup: Boolean(res?.needsTtsSetup),
      errorReason: res?.errorReason,
      enginePackage: res?.enginePackage,
      defaultEnginePackage: res?.defaultEnginePackage,
      activeVoiceId: res?.activeVoiceId,
      activeLocale: res?.activeLocale,
      engines: Array.isArray(res?.engines) ? res.engines : [],
      voices: Array.isArray(res?.voices) ? res.voices : [],
    };
  } catch {
    return null;
  }
}

export async function nativeTtsSetEngine(
  enginePackage: string | null
): Promise<NativeTtsCapabilities | null> {
  if (!isAndroidNativeTtsSupported()) return null;
  try {
    const res = await NativeTtsPlugin.setEngine({
      enginePackage: enginePackage ?? '',
    });
    return {
      available: Boolean(res?.available),
      needsTtsSetup: Boolean(res?.needsTtsSetup),
      errorReason: res?.errorReason,
      enginePackage: res?.enginePackage,
      defaultEnginePackage: res?.defaultEnginePackage,
      activeVoiceId: res?.activeVoiceId,
      activeLocale: res?.activeLocale,
      engines: Array.isArray(res?.engines) ? res.engines : [],
      voices: Array.isArray(res?.voices) ? res.voices : [],
    };
  } catch {
    return null;
  }
}

export async function nativeTtsOpenSettings(): Promise<boolean> {
  if (!isAndroidNativeTtsSupported()) return false;
  try {
    const res = await NativeTtsPlugin.openTtsSettings();
    return Boolean(res?.opened);
  } catch {
    return false;
  }
}

export async function nativeTtsSpeak(
  options: NativeTtsSpeakOptions
): Promise<NativeTtsSpeakResult> {
  if (!isAndroidNativeTtsSupported()) {
    return { started: false, needsTtsSetup: false, errorReason: 'not_android' };
  }
  try {
    const payload: {
      utteranceId: string;
      text: string;
      rate: number;
      pitch?: number;
      voiceId?: string;
      lang?: string;
      enginePackage?: string;
      queueMode?: NativeTtsQueueMode;
      title?: string;
      subtitle?: string;
    } = {
      utteranceId: options.utteranceId,
      text: options.text,
      rate: options.rate,
      pitch: options.pitch,
      queueMode: options.queueMode ?? 'flush',
      title: options.title,
      subtitle: options.subtitle,
    };
    if (options.voiceId) {
      payload.voiceId = options.voiceId;
    }
    if (options.lang) {
      payload.lang = options.lang;
    }
    if (options.enginePackage !== undefined) {
      payload.enginePackage = options.enginePackage ?? '';
    }
    const res = await NativeTtsPlugin.speak(payload);
    return {
      started: Boolean(res?.started),
      needsTtsSetup: Boolean(res?.needsTtsSetup),
      errorReason: res?.errorReason,
    };
  } catch {
    return { started: false, needsTtsSetup: true, errorReason: 'bridge_error' };
  }
}

export async function nativeTtsPlaySilence(
  options: NativeTtsSilenceOptions
): Promise<boolean> {
  if (!isAndroidNativeTtsSupported()) return false;
  try {
    const res = await NativeTtsPlugin.playSilence({
      utteranceId: options.utteranceId,
      durationMs: Math.max(20, Math.min(2000, Math.round(options.durationMs))),
      queueMode: options.queueMode ?? 'add',
    });
    return Boolean(res?.started);
  } catch {
    return false;
  }
}

export async function nativeTtsStop(): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.stop();
  } catch {
    // Ignore cleanup errors
  }
}

export async function nativeStartOrUpdateMediaSession(
  options: NativeTtsMediaMetaOptions
): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.updateMediaSession(options);
  } catch {
    // Ignore when service is tearing down
  }
}

export async function nativeStartMediaSession(
  options: NativeTtsMediaMetaOptions
): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.startMediaSession(options);
  } catch {
    // Ignore when OEM blocks background start
  }
}

export async function nativeStopMediaSession(): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.stopMediaSession();
  } catch {
    // Ignore
  }
}

export async function nativeTtsSynthesizeToFile(options: {
  multiTts?: boolean;
  cacheOnly?: boolean;
  utteranceId: string;
  text: string;
  pitch?: number;
  voiceId?: string | null;
  lang?: string | null;
}): Promise<NativeTtsSynthesizeResult> {
  if (!isAndroidNativeTtsSupported()) return { ok: false, error: 'not_android' };
  try {
    const payload: Parameters<NativeTtsPluginInterface['synthesizeToFile']>[0] = {
      multiTts: options.multiTts,
      cacheOnly: options.cacheOnly,
      utteranceId: options.utteranceId,
      text: options.text,
      pitch: options.pitch,
    };
    if (options.voiceId) payload.voiceId = options.voiceId;
    if (options.lang) payload.lang = options.lang;
    const res = await NativeTtsPlugin.synthesizeToFile(payload);
    return {
      ok: Boolean(res?.ok),
      filePath: res?.filePath,
      durationMs: typeof res?.durationMs === 'number' ? res.durationMs : undefined,
      envelope: Array.isArray(res?.envelope) ? res.envelope : undefined,
      error: res?.error,
    };
  } catch {
    return { ok: false, error: 'bridge_error' };
  }
}

export async function nativeTtsPlayWav(options: {
  utteranceId: string;
  filePath: string;
  rate: number;
  startPositionMs?: number;
}): Promise<{ started: boolean; durationMs?: number }> {
  if (!isAndroidNativeTtsSupported()) return { started: false };
  try {
    const res = await NativeTtsPlugin.playWav(options);
    return {
      started: Boolean(res?.started),
      durationMs: typeof res?.durationMs === 'number' ? res.durationMs : undefined,
    };
  } catch {
    return { started: false };
  }
}

export async function nativeTtsSetWavRate(rate: number): Promise<boolean> {
  if (!isAndroidNativeTtsSupported()) return false;
  try {
    const res = await NativeTtsPlugin.setWavRate({ rate });
    return Boolean(res?.applied);
  } catch {
    return false;
  }
}

export async function nativeTtsSeekWav(positionMs: number): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.seekWav({ positionMs: Math.max(0, Math.round(positionMs)) });
  } catch {
    // Ignore
  }
}

export async function nativeTtsPauseWav(): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.pauseWav();
  } catch {
    // Ignore
  }
}

export async function nativeTtsResumeWav(): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.resumeWav();
  } catch {
    // Ignore
  }
}

export async function nativeTtsStopWav(): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.stopWav();
  } catch {
    // Ignore
  }
}

export async function nativeTtsSetVolume(volume: number): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.setVolume({ volume: Math.max(0.05, Math.min(1, volume)) });
  } catch {
    // Ignore
  }
}

export async function nativeTtsClearWavCache(filePath?: string): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.clearWavCache(filePath ? { filePath } : undefined);
  } catch {
    // Ignore
  }
}

export async function nativeTtsPlayEarcon(kind: NativeTtsEarconKind): Promise<void> {
  if (!isAndroidNativeTtsSupported()) return;
  try {
    await NativeTtsPlugin.playEarcon({ kind });
  } catch {
    // Ignore
  }
}

export async function subscribeNativeTtsEvents(handlers: {
  onProgress?: (event: { utteranceId: string; startChar: number; endChar: number }) => void;
  onDone?: (event: { utteranceId: string; completed: boolean; error?: string }) => void;
  onWavProgress?: (event: { utteranceId: string; positionMs: number; durationMs: number }) => void;
  onWavDone?: (event: { utteranceId: string; completed: boolean; error?: string }) => void;
  onMediaAction?: (event: { action: NativeSpeechMediaAction }) => void;
}): Promise<() => void> {
  if (!isAndroidNativeTtsSupported()) return () => {};
  const listeners: PluginListenerHandle[] = [];
  try {
    if (handlers.onProgress) {
      listeners.push(await NativeTtsPlugin.addListener('ttsProgress', handlers.onProgress));
    }
    if (handlers.onDone) {
      listeners.push(await NativeTtsPlugin.addListener('ttsDone', handlers.onDone));
    }
    if (handlers.onWavProgress) {
      listeners.push(await NativeTtsPlugin.addListener('wavProgress', handlers.onWavProgress));
    }
    if (handlers.onWavDone) {
      listeners.push(await NativeTtsPlugin.addListener('wavDone', handlers.onWavDone));
    }
    if (handlers.onMediaAction) {
      listeners.push(await NativeTtsPlugin.addListener('mediaAction', handlers.onMediaAction));
    }
  } catch {
    // Ignore on unsupported runtime
  }
  return () => {
    for (const h of listeners) {
      try {
        void h.remove();
      } catch {
        // Ignore
      }
    }
  };
}
