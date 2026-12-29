import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSpeechNormalizationCache,
  estimateUtteranceDurationMs,
  getGlobalSpeechStateSnapshot,
  listArabicVoiceCandidates,
  resolveWebSpeechVoiceAndLang,
  splitTextIntoSpeechSegments,
  startHybridSpeechSession,
  stopAllActiveVadeSpeech,
  subscribeGlobalSpeechState,
  type GlobalSpeechStateSnapshot,
  type WebVoiceLike,
} from './hybridSpeechEngine.ts';
import { buildPageSpeechChunks } from './clinicalSpeechNormalizer.ts';
import { DEFAULT_SPEECH_PREFERENCES } from './speechPreferences.ts';

test('resolveWebSpeechVoiceAndLang honors selected voice and falls back cleanly beyond US English', () => {
  const voices: WebVoiceLike[] = [
    { voiceURI: 'uri-es', name: 'Monica', lang: 'es-ES', localService: true },
    { voiceURI: 'uri-gb-net', name: 'Google UK Network', lang: 'en-GB', localService: false },
    { voiceURI: 'uri-gb-local', name: 'Daniel', lang: 'en-GB', localService: true },
  ];

  // 1. User-selected voice wins even if non-US
  const pickedExplicit = resolveWebSpeechVoiceAndLang(voices, 'uri-es', 'en-US');
  assert.equal(pickedExplicit.voice?.name, 'Monica');
  assert.equal(pickedExplicit.lang, 'es-ES');

  // 2. When US English is missing, falls back to local en-GB voice cleanly
  const pickedFallbackEnglish = resolveWebSpeechVoiceAndLang(voices, null, 'es-ES');
  assert.equal(pickedFallbackEnglish.voice?.name, 'Daniel');
  assert.equal(pickedFallbackEnglish.lang, 'en-GB');

  // 3. When only a non-English device locale voice is installed, selects it instead of failing
  const pickedDeviceOnly = resolveWebSpeechVoiceAndLang(
    [{ voiceURI: 'uri-es', name: 'Monica', lang: 'es-ES', localService: true }],
    null,
    'es-ES'
  );
  assert.equal(pickedDeviceOnly.voice?.name, 'Monica');
  assert.equal(pickedDeviceOnly.lang, 'es-ES');
});

test('estimateUtteranceDurationMs scales accurately with playback rate and spaced acronyms', () => {
  const text = 'Check S P O 2 and give 250 milligrams.';
  const d1 = estimateUtteranceDurationMs(text, 1.0);
  const d2 = estimateUtteranceDurationMs(text, 2.0);
  const dSlow = estimateUtteranceDurationMs(text, 0.75);

  assert.ok(Math.abs(d2 - d1 / 2) <= 20);
  assert.ok(dSlow > d1);
});

test('startHybridSpeechSession applies device voice & pitch, ignores sentence-only boundaries, and restarts on live speed/pitch changes', async () => {
  const spokenUtterances: Array<{ text: string; rate: number; pitch: number; voiceName?: string }> = [];
  let cancelCount = 0;

  const ukVoice = { voiceURI: 'uk-voice', name: 'Daniel', lang: 'en-GB', localService: true, default: false };
  const auVoice = { voiceURI: 'au-voice', name: 'Karen', lang: 'en-AU', localService: true, default: false };

  class MockUtterance {
    text: string;
    rate = 1;
    pitch = 1;
    lang = '';
    voice: WebVoiceLike | null = null;
    onstart: (() => void) | null = null;
    onboundary: ((ev: { name?: string; charIndex: number }) => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevUtt = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
  const prevNav = (globalThis as Record<string, unknown>).navigator;

  const mockWindow = {
    setInterval: globalThis.setInterval.bind(globalThis),
    clearInterval: globalThis.clearInterval.bind(globalThis),
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    location: { origin: 'https://localhost' },
    speechSynthesis: {
      speaking: false,
      pending: false,
      getVoices() {
        return [ukVoice, auVoice];
      },
      speak(utt: MockUtterance) {
        spokenUtterances.push({
          text: utt.text,
          rate: utt.rate,
          pitch: utt.pitch,
          voiceName: utt.voice?.name,
        });
        this.speaking = true;
        queueMicrotask(() => {
          utt.onstart?.();
          // Simulate browser firing bogus 'sentence' boundary at charIndex=0 first
          utt.onboundary?.({ name: 'sentence', charIndex: 0 });
          if (spokenUtterances.length === 1) {
            const targetOffset = utt.text.indexOf('sepsis');
            if (targetOffset > 0) {
              utt.onboundary?.({ name: 'word', charIndex: targetOffset });
            }
          }
        });
      },
      cancel() {
        cancelCount += 1;
        this.speaking = false;
        this.pending = false;
      },
    },
  };

  Object.defineProperty(globalThis, 'window', { value: mockWindow, configurable: true });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    value: MockUtterance,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: false, language: 'en-GB' },
    configurable: true,
  });

  try {
    const tokens = [
      { text: 'Administer', isBodyContent: true },
      { text: 'fluid', isBodyContent: true },
      { text: 'bolus', isBodyContent: true },
      { text: 'for', isBodyContent: true },
      { text: 'sepsis', isBodyContent: true },
      { text: 'shock.', isBodyContent: true },
    ];
    const chunks = buildPageSpeechChunks(1, tokens);
    const seenWords: number[] = [];

    const session = startHybridSpeechSession({
      chunks,
      prefs: {
        ...DEFAULT_SPEECH_PREFERENCES,
        voiceId: 'au-voice',
        rate: 1.0,
        pitch: 1.1,
      },
      callbacks: {
        onWordChange: (_pg, idx) => {
          seenWords.push(idx);
        },
      },
    });

    await new Promise((r) => setTimeout(r, 35));
    assert.ok(seenWords.includes(4), `expected word index 4 in ${JSON.stringify(seenWords)}`);
    assert.equal(spokenUtterances[0].voiceName, 'Karen');
    assert.equal(spokenUtterances[0].pitch, 1.1);

    // Updating speed & pitch mid-sentence immediately re-speaks sliced remaining words
    session.updatePreferences({
      ...DEFAULT_SPEECH_PREFERENCES,
      voiceId: 'uk-voice',
      rate: 1.75,
      pitch: 0.9,
    });

    await new Promise((r) => setTimeout(r, 45));
    assert.ok(cancelCount >= 1);
    assert.equal(spokenUtterances.length, 2);
    assert.equal(spokenUtterances[1].rate, 1.75);
    assert.equal(spokenUtterances[1].pitch, 0.9);
    assert.equal(spokenUtterances[1].voiceName, 'Daniel');
    assert.match(spokenUtterances[1].text, /^sepsis shock\.$/);

    // Seeking to a single target word speaks immediately from that word
    const jumped = session.jumpToWord(2);
    assert.equal(jumped, true);
    await new Promise((r) => setTimeout(r, 35));
    assert.equal(spokenUtterances.length, 3);
    assert.match(spokenUtterances[2].text, /^bolus for sepsis shock\.$/);

    session.stop();
  } finally {
    stopAllActiveVadeSpeech();
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      Object.defineProperty(globalThis, 'window', { value: prevWindow, configurable: true });
    }
    if (prevUtt === undefined) {
      delete (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
    } else {
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
        value: prevUtt,
        configurable: true,
      });
    }
    if (prevNav !== undefined) {
      Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
    }
  }
});

test('splitTextIntoSpeechSegments subdivides oversized unpunctuated checklists within 240-char TTS chunks', () => {
  const longList = Array.from(
    { length: 24 },
    (_, i) => `medication dose step ${i + 1} milligrams IV`
  ).join(', ');
  assert.ok(longList.length > 600);

  const segments = splitTextIntoSpeechSegments(longList, 240);
  assert.ok(segments.length >= 3);
  for (const seg of segments) {
    assert.ok(seg.length <= 240, `Segment exceeded max 240 chars: ${seg.length}`);
  }
  assert.match(segments.join(' '), /medication dose step 1 .* medication dose step 24/);
});

test('createSpeechNormalizationCache prefetches upcoming chunks, bounds memory, and invalidates on option updates', () => {
  let expand = true;
  const cache = createSpeechNormalizationCache(
    () => ({
      expandClinicalNotation: expand,
      customRules: [],
      bookAbbreviations: [],
    }),
    2
  );

  const chunks = buildPageSpeechChunks(1, [
    { text: 'Give', isBodyContent: true },
    { text: '5', isBodyContent: true },
    { text: 'mg', isBodyContent: true },
    { text: 'IV.', isBodyContent: true },
    { text: 'Check', isBodyContent: true },
    { text: 'BP.', isBodyContent: true },
    { text: 'Repeat', isBodyContent: true },
    { text: 'q4h.', isBodyContent: true },
  ]);

  assert.ok(chunks.length >= 3);
  cache.prefetch(chunks[1]);
  assert.equal(cache.size(), 1);
  const firstHit = cache.getOrNormalize(chunks[1]);
  assert.ok(firstHit.length > 0);

  cache.getOrNormalize(chunks[0]);
  cache.getOrNormalize(chunks[2]);
  assert.equal(cache.size(), 2);

  expand = false;
  cache.invalidate();
  assert.equal(cache.size(), 0);
});

test('subscribeGlobalSpeechState broadcasts playing, paused, skip, and stop transitions cleanly', async () => {
  class MockUtterance {
    text: string;
    rate = 1;
    pitch = 1;
    lang = '';
    voice: WebVoiceLike | null = null;
    onstart: (() => void) | null = null;
    onboundary: ((ev: { name?: string; charIndex: number }) => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevUtt = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
  const prevNav = (globalThis as Record<string, unknown>).navigator;

  const mockWindow = {
    setInterval: globalThis.setInterval.bind(globalThis),
    clearInterval: globalThis.clearInterval.bind(globalThis),
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    location: { origin: 'https://localhost' },
    speechSynthesis: {
      speaking: false,
      pending: false,
      getVoices: () => [],
      speak: (utt: MockUtterance) => {
        queueMicrotask(() => utt.onstart?.());
      },
      cancel: () => {},
    },
  };

  Object.defineProperty(globalThis, 'window', { value: mockWindow, configurable: true });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    value: MockUtterance,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: false, language: 'en-US' },
    configurable: true,
  });

  const observed: GlobalSpeechStateSnapshot[] = [];
  const unsub = subscribeGlobalSpeechState((snap) => observed.push(snap));

  try {
    const chunks = buildPageSpeechChunks(12, [
      { text: 'First', isBodyContent: true },
      { text: 'sentence.', isBodyContent: true },
      { text: 'Second', isBodyContent: true },
      { text: 'sentence.', isBodyContent: true },
    ]);

    const session = startHybridSpeechSession({
      chunks,
      prefs: DEFAULT_SPEECH_PREFERENCES,
      mediaContext: { title: 'Miller Anesthesia', subtitle: 'Airway' },
    });

    await new Promise((r) => setTimeout(r, 20));
    let latest = getGlobalSpeechStateSnapshot();
    assert.equal(latest.active, true);
    assert.equal(latest.status, 'playing');
    assert.equal(latest.title, 'Miller Anesthesia');
    assert.equal(latest.pageNumber, 12);
    assert.equal(latest.canSkipNext, true);

    latest.togglePause();
    latest = getGlobalSpeechStateSnapshot();
    assert.equal(latest.active, true);
    assert.equal(latest.status, 'paused');

    latest.togglePause();
    await new Promise((r) => setTimeout(r, 20));
    latest = getGlobalSpeechStateSnapshot();
    assert.equal(latest.status, 'playing');

    session.stop();
    latest = getGlobalSpeechStateSnapshot();
    assert.equal(latest.active, false);
    assert.equal(latest.status, 'idle');
    assert.ok(observed.some((s) => s.status === 'paused'));
  } finally {
    unsub();
    stopAllActiveVadeSpeech();
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      Object.defineProperty(globalThis, 'window', { value: prevWindow, configurable: true });
    }
    if (prevUtt === undefined) {
      delete (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
    } else {
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
        value: prevUtt,
        configurable: true,
      });
    }
    if (prevNav !== undefined) {
      Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
    }
  }
});

test('startHybridSpeechSession applies heading pitch lift, supports rewindSeconds(10), and registers MediaSession seekbackward', async () => {
  const utterances: Array<{ text: string; pitch: number; rate: number }> = [];
  const actionHandlers = new Map<string, (details?: { seekOffset?: number }) => void>();

  class MockUtterance {
    text: string;
    rate = 1;
    pitch = 1;
    lang = '';
    voice: WebVoiceLike | null = null;
    onstart: (() => void) | null = null;
    onboundary: ((ev: { name?: string; charIndex: number }) => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevUtt = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
  const prevNav = (globalThis as Record<string, unknown>).navigator;

  const mockWindow = {
    setInterval: globalThis.setInterval.bind(globalThis),
    clearInterval: globalThis.clearInterval.bind(globalThis),
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    location: { origin: 'https://localhost' },
    speechSynthesis: {
      speaking: false,
      pending: false,
      getVoices: () => [],
      speak: (utt: MockUtterance) => {
        utterances.push({ text: utt.text, pitch: utt.pitch, rate: utt.rate });
        queueMicrotask(() => utt.onstart?.());
      },
      cancel: () => {},
    },
  };

  Object.defineProperty(globalThis, 'window', { value: mockWindow, configurable: true });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    value: MockUtterance,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'navigator', {
    value: {
      onLine: false,
      language: 'en-US',
      mediaSession: {
        metadata: null,
        playbackState: 'none',
        setActionHandler: (action: string, handler: ((d?: { seekOffset?: number }) => void) | null) => {
          if (handler) actionHandlers.set(action, handler);
          else actionHandlers.delete(action);
        },
      },
    },
    configurable: true,
  });
  if (!(globalThis as Record<string, unknown>).MediaMetadata) {
    Object.defineProperty(globalThis, 'MediaMetadata', {
      value: class MediaMetadata {
        init: Record<string, unknown>;
        constructor(init: Record<string, unknown>) {
          this.init = init;
        }
      },
      configurable: true,
    });
  }

  try {
    const tokens = [
      { text: 'Shock', isBodyContent: true, blockId: 'h1', blockKind: 'heading' as const },
      { text: 'Management', isBodyContent: true, blockId: 'h1', blockKind: 'heading' as const },
      { text: 'Administer', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
      { text: 'balanced', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
      { text: 'crystalloids', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
      { text: 'early.', isBodyContent: true, blockId: 'p1', blockKind: 'paragraph' as const },
    ];
    const chunks = buildPageSpeechChunks(1, tokens, { naturalPauses: true });
    assert.equal(chunks.length, 2);

    const session = startHybridSpeechSession({
      chunks,
      startChunkIndex: 0,
      prefs: {
        ...DEFAULT_SPEECH_PREFERENCES,
        naturalPauses: true,
        pitch: 1.0,
      },
    });

    await new Promise((r) => setTimeout(r, 25));
    assert.equal(utterances[0].text, 'Shock Management');
    assert.equal(Math.round(utterances[0].pitch * 100) / 100, 1.05);
    assert.equal(typeof actionHandlers.get('seekbackward'), 'function');

    // Jump to chunk 1, then trigger rewindSeconds(10) -> walks back to chunk 0
    session.jumpToChunk(1);
    await new Promise((r) => setTimeout(r, 25));
    assert.match(utterances[1].text, /Administer balanced crystalloids early/);
    assert.equal(utterances[1].pitch, 1.0);

    session.rewindSeconds(10);
    await new Promise((r) => setTimeout(r, 35));
    assert.equal(utterances[utterances.length - 1].text, 'Shock Management');

    session.stop();
  } finally {
    stopAllActiveVadeSpeech();
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      Object.defineProperty(globalThis, 'window', { value: prevWindow, configurable: true });
    }
    if (prevUtt === undefined) {
      delete (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
    } else {
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
        value: prevUtt,
        configurable: true,
      });
    }
    if (prevNav !== undefined) {
      Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
    }
  }
});

test('startHybridSpeechSession uses Neural TTS with Audio Memory caching and falls back to Device TTS when server returns 503', async () => {
  let fetchCount = 0;
  let shouldFailServer = false;
  const deviceTexts: string[] = [];
  const fallbackNotices: string[] = [];

  class MockAudio {
    src = '';
    playbackRate = 1;
    preservesPitch = true;
    currentTime = 0;
    duration = 1.2;
    paused = true;
    onloadedmetadata: (() => void) | null = null;
    onplay: (() => void) | null = null;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    pause() {
      this.paused = true;
    }
    play() {
      this.paused = false;
      queueMicrotask(() => {
        this.onloadedmetadata?.();
        this.onplay?.();
        setTimeout(() => {
          if (!this.paused) this.onended?.();
        }, 12);
      });
      return Promise.resolve();
    }
  }

  class MockUtterance {
    text: string;
    rate = 1;
    pitch = 1;
    lang = '';
    voice: WebVoiceLike | null = null;
    onstart: (() => void) | null = null;
    onboundary: ((ev: { name?: string; charIndex: number }) => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevUtt = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
  const prevNav = (globalThis as Record<string, unknown>).navigator;
  const prevAudio = (globalThis as Record<string, unknown>).Audio;
  const prevFetch = (globalThis as Record<string, unknown>).fetch;
  const prevCreateUrl = URL.createObjectURL;
  const prevRevokeUrl = URL.revokeObjectURL;

  const sampleWavBase64 = Buffer.from('RIFFtestWAVpayload').toString('base64');

  Object.defineProperty(globalThis, 'window', {
    value: {
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
      location: { origin: 'https://localhost' },
      speechSynthesis: {
        speaking: false,
        pending: false,
        getVoices: () => [],
        speak: (utt: MockUtterance) => {
          deviceTexts.push(utt.text);
          queueMicrotask(() => {
            utt.onstart?.();
            utt.onend?.();
          });
        },
        cancel: () => {},
      },
    },
    configurable: true,
  });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    value: MockUtterance,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'Audio', { value: MockAudio, configurable: true });
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: true, language: 'en-US' },
    configurable: true,
  });
  URL.createObjectURL = () => 'blob:mock-tts-wav';
  URL.revokeObjectURL = () => {};
  Object.defineProperty(globalThis, 'fetch', {
    value: async () => {
      fetchCount += 1;
      if (shouldFailServer) {
        return {
          ok: false,
          status: 503,
          json: async () => ({ error: 'Offline test' }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ audioBase64: sampleWavBase64, mimeType: 'audio/wav' }),
      };
    },
    configurable: true,
  });

  try {
    const chunks = buildPageSpeechChunks(1, [
      { text: 'Unique', isBodyContent: true },
      { text: 'neural', isBodyContent: true },
      { text: 'test', isBodyContent: true },
      { text: 'phrase.', isBodyContent: true },
    ]);

    const sources: Array<string | null> = [];
    const s1 = startHybridSpeechSession({
      chunks,
      prefs: {
        ...DEFAULT_SPEECH_PREFERENCES,
        voiceProvider: 'neural',
        neuralVoice: 'Kore',
        naturalPauses: false,
      },
      callbacks: {
        onStatusChange: (snap) => {
          sources.push(snap.source);
        },
      },
    });
    await new Promise((r) => setTimeout(r, 45));
    assert.equal(fetchCount, 1);
    assert.ok(sources.includes('neural'));
    s1.stop();

    // Repeat identical phrase -> served from Audio Memory cache without a second fetch
    const s2 = startHybridSpeechSession({
      chunks,
      prefs: {
        ...DEFAULT_SPEECH_PREFERENCES,
        voiceProvider: 'neural',
        neuralVoice: 'Kore',
        naturalPauses: false,
      },
    });
    await new Promise((r) => setTimeout(r, 45));
    assert.equal(fetchCount, 1);
    s2.stop();

    // Uncached phrase when server fails -> seamless Device TTS fallback
    shouldFailServer = true;
    const uncached = buildPageSpeechChunks(2, [
      { text: 'Fallback', isBodyContent: true },
      { text: 'clinical', isBodyContent: true },
      { text: 'sentence.', isBodyContent: true },
    ]);
    const s3 = startHybridSpeechSession({
      chunks: uncached,
      prefs: {
        ...DEFAULT_SPEECH_PREFERENCES,
        voiceProvider: 'neural',
        neuralVoice: 'Kore',
        naturalPauses: false,
      },
      callbacks: {
        onStatusChange: (snap) => {
          if (snap.fallbackNotice) fallbackNotices.push(snap.fallbackNotice);
        },
      },
    });
    await new Promise((r) => setTimeout(r, 45));
    assert.ok(deviceTexts.some((t) => t.includes('Fallback clinical sentence')));
    assert.ok(fallbackNotices.some((n) => n.toLowerCase().includes('on-device')));
    s3.stop();
  } finally {
    stopAllActiveVadeSpeech();
    URL.createObjectURL = prevCreateUrl;
    URL.revokeObjectURL = prevRevokeUrl;
    Object.defineProperty(globalThis, 'fetch', { value: prevFetch, configurable: true });
    if (prevAudio === undefined) delete (globalThis as Record<string, unknown>).Audio;
    else Object.defineProperty(globalThis, 'Audio', { value: prevAudio, configurable: true });
    if (prevWindow === undefined) delete (globalThis as Record<string, unknown>).window;
    else Object.defineProperty(globalThis, 'window', { value: prevWindow, configurable: true });
    if (prevUtt === undefined) {
      delete (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
    } else {
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
        value: prevUtt,
        configurable: true,
      });
    }
    if (prevNav !== undefined) {
      Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
    }
  }
});

test('listArabicVoiceCandidates and Web Speech retry/fallback prevent silently dropping Arabic segments', async () => {
  const candidates = listArabicVoiceCandidates(
    [
      { voiceURI: 'en-1', name: 'English US', lang: 'en-US', localService: true },
      { voiceURI: 'ar-remote', name: 'Google Arabic', lang: 'ar-XA', localService: false },
      { voiceURI: 'ar-local-eg', name: 'Salma', lang: 'ar_EG', localService: true },
      { voiceURI: 'ar-local-ara', name: 'Hoda', lang: 'ara', localService: true },
      { voiceURI: 'ar-unnamed-lang', name: 'Majed Arabic', lang: '', localService: true },
    ],
    'ar-remote'
  );
  assert.deepEqual(
    candidates.map((v) => v.voiceURI),
    ['ar-remote', 'ar-local-ara', 'ar-unnamed-lang', 'ar-local-eg']
  );

  class MockUtterance {
    text: string;
    rate = 1;
    pitch = 1;
    lang = '';
    voice: WebVoiceLike | null = null;
    onstart: (() => void) | null = null;
    onboundary: ((ev: { name?: string; charIndex: number }) => void) | null = null;
    onend: (() => void) | null = null;
    onerror: ((ev?: { error?: string }) => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevUtt = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
  const prevNav = (globalThis as Record<string, unknown>).navigator;

  const spokenAttempts: Array<{ text: string; lang: string; voiceURI?: string }> = [];
  let mockVoices: WebVoiceLike[] = [];
  let handleSpeak: (utt: MockUtterance) => void = () => {};

  Object.defineProperty(globalThis, 'window', {
    value: {
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
      location: { origin: 'https://localhost' },
      speechSynthesis: {
        speaking: false,
        pending: false,
        paused: false,
        getVoices: () => mockVoices,
        speak: (utt: MockUtterance) => {
          spokenAttempts.push({ text: utt.text, lang: utt.lang, voiceURI: utt.voice?.voiceURI });
          handleSpeak(utt);
        },
        cancel: () => {},
        resume: () => {},
      },
    },
    configurable: true,
  });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    value: MockUtterance,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: false, language: 'en-US' },
    configurable: true,
  });

  try {
    // 1. First Arabic voice errors with synthesis-failed -> retries second Arabic voice with no fallback notice
    mockVoices = [
      { voiceURI: 'en-us', name: 'English US', lang: 'en-US', localService: true },
      { voiceURI: 'ar-bad', name: 'Bad Arabic', lang: 'ar-SA', localService: true },
      { voiceURI: 'ar-good', name: 'Good Arabic', lang: 'ar-EG', localService: false },
    ];
    handleSpeak = (utt) => {
      if (utt.voice?.voiceURI === 'ar-bad') {
        queueMicrotask(() => utt.onerror?.({ error: 'synthesis-failed' }));
        return;
      }
      queueMicrotask(() => {
        utt.onstart?.();
        utt.onend?.();
      });
    };

    const retryNotices: string[] = [];
    const retryChunks = buildPageSpeechChunks(1, [
      { text: 'يبقى', isBodyContent: true },
      { text: 'aVR', isBodyContent: true },
      { text: 'مقلوبة', isBodyContent: true },
    ]);
    const s1 = startHybridSpeechSession({
      chunks: retryChunks,
      prefs: { ...DEFAULT_SPEECH_PREFERENCES, voiceProvider: 'device', naturalPauses: false },
      callbacks: {
        onStatusChange: (snap) => {
          if (snap.fallbackNotice) retryNotices.push(snap.fallbackNotice);
        },
      },
    });
    await new Promise((r) => setTimeout(r, 260));
    s1.stop();

    assert.ok(
      spokenAttempts.some((a) => a.voiceURI === 'ar-bad' && a.text === 'يبقى'),
      'should attempt first Arabic voice'
    );
    assert.ok(
      spokenAttempts.some((a) => a.voiceURI === 'ar-good' && a.text === 'يبقى'),
      'should retry with second installed Arabic voice after failure'
    );
    assert.ok(
      spokenAttempts.some((a) => a.voiceURI === 'en-us' && a.text === 'aVR'),
      'should still speak English segment with English voice'
    );
    assert.equal(retryNotices.length, 0, 'should not emit missing-Arabic notice when backup Arabic voice works');

    // 2. No Arabic voice installed + Chrome silently drops lang='ar-SA' (onend with no onstart)
    //    -> tries 'ar', falls back to default voice without forcing 'ar-SA', emits one-time notice
    spokenAttempts.length = 0;
    mockVoices = [{ voiceURI: 'en-us', name: 'English US', lang: 'en-US', localService: true }];
    handleSpeak = (utt) => {
      if (utt.lang === 'ar-SA' || utt.lang === 'ar') {
        // Simulate silent drop in Chromium: onend fires immediately without onstart
        queueMicrotask(() => utt.onend?.());
        return;
      }
      queueMicrotask(() => {
        utt.onstart?.();
        utt.onend?.();
      });
    };

    const missingNotices: string[] = [];
    const arOnlyChunks = buildPageSpeechChunks(1, [
      { text: 'أيوة.', isBodyContent: true },
      { text: 'تمام؟', isBodyContent: true },
    ]);
    const s2 = startHybridSpeechSession({
      chunks: arOnlyChunks,
      prefs: { ...DEFAULT_SPEECH_PREFERENCES, voiceProvider: 'device', naturalPauses: false },
      callbacks: {
        onStatusChange: (snap) => {
          if (snap.fallbackNotice) missingNotices.push(snap.fallbackNotice);
        },
      },
    });
    await new Promise((r) => setTimeout(r, 260));
    s2.stop();

    assert.ok(spokenAttempts.some((a) => a.lang === 'ar-SA' && !a.voiceURI));
    assert.ok(spokenAttempts.some((a) => a.lang === 'ar' && !a.voiceURI));
    assert.ok(
      spokenAttempts.some((a) => a.voiceURI === 'en-us' && a.text === 'أيوة.'),
      'should fall back to default voice rather than silently skipping Arabic'
    );
    assert.ok(
      missingNotices.some((n) => n.toLowerCase().includes('no working arabic voice')),
      `expected Arabic fallback notice, got ${JSON.stringify(missingNotices)}`
    );
  } finally {
    stopAllActiveVadeSpeech();
    if (prevWindow === undefined) delete (globalThis as Record<string, unknown>).window;
    else Object.defineProperty(globalThis, 'window', { value: prevWindow, configurable: true });
    if (prevUtt === undefined) {
      delete (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
    } else {
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
        value: prevUtt,
        configurable: true,
      });
    }
    if (prevNav !== undefined) {
      Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
    }
  }
});

