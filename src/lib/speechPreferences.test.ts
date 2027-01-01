import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adjustSpeechRate,
  clampSpeechPitch,
  clampSpeechRate,
  formatSpeechRate,
  mergeCustomPronunciationLists,
  sanitizeSpeechPreferences,
  stepSpeechPitch,
  stepSpeechRate,
} from './speechPreferences.ts';
import {
  mergeVadeBackup,
  parseAndValidateVadeBackup,
  serializeLightweightSyncPackage,
  serializeVadeBackup,
  streamSerializeVadeBackupToSink,
  type VadeWorkspaceSnapshot,
} from './backupRestore.ts';
import {
  clearLastListeningPosition,
  exportPronunciationPackJson,
  formatSleepTimerLabel,
  importPronunciationPackJson,
  loadLastListeningPosition,
  saveLastListeningPosition,
} from './speechListeningExtras.ts';

test('speechPreferences clamps rates & pitch, steps cleanly, and deduplicates merged custom pronunciation rules', () => {
  assert.equal(clampSpeechRate(0.2), 0.6);
  assert.equal(clampSpeechRate(3.4), 2.2);
  assert.equal(adjustSpeechRate(1.0, 0.05), 1.05);
  assert.equal(adjustSpeechRate(1.05, 0.05), 1.1);
  assert.equal(adjustSpeechRate(0.6, -0.05), 0.6);
  assert.equal(adjustSpeechRate(2.2, 0.05), 2.2);
  assert.equal(formatSpeechRate(1.0), '1.0×');
  assert.equal(formatSpeechRate(1.2), '1.2×');
  assert.equal(formatSpeechRate(1.15), '1.15×');
  assert.equal(stepSpeechRate(1.0), 1.25);
  assert.equal(stepSpeechRate(2.0), 0.75);

  assert.equal(clampSpeechPitch(0.1), 0.7);
  assert.equal(clampSpeechPitch(2.8), 1.5);
  assert.equal(stepSpeechPitch(1.0), 1.1);
  assert.equal(stepSpeechPitch(1.4), 0.8);

  const sanitized = sanitizeSpeechPreferences({
    engineMode: 'offline-only', // legacy key safely ignored
    voiceProvider: 'neural',
    neuralVoice: 'Puck',
    cleanNarration: false,
    naturalPauses: false,
    tableFigureMode: 'skip',
    spotlightMode: false,
    wordHighlightStyle: 'underline',
    sentenceTrack: false,
    voiceId: 'en-gb-x-gbb-local',
    androidEnginePackage: 'com.google.android.tts',
    rate: 1.5,
    pitch: 1.25,
    dockMode: 'speech',
    customPronunciations: [
      { id: '1', pattern: 'ROTEM', spoken: 'row-tem', matchCase: true, wholeWord: true },
      { id: '2', pattern: '  ', spoken: 'empty' },
    ],
  });
  assert.equal(sanitized.voiceId, 'en-gb-x-gbb-local');
  assert.equal(sanitized.androidEnginePackage, 'com.google.android.tts');
  assert.equal(sanitized.voiceProvider, 'neural');
  assert.equal(sanitized.neuralVoice, 'Puck');
  assert.equal(sanitized.cleanNarration, false);
  assert.equal(sanitized.naturalPauses, false);
  assert.equal(sanitized.tableFigureMode, 'skip');
  assert.equal(sanitized.spotlightMode, false);
  assert.equal(sanitized.wordHighlightStyle, 'underline');
  assert.equal(sanitized.sentenceTrack, false);
  assert.equal(sanitized.rate, 1.5);
  assert.equal(sanitized.pitch, 1.25);
  assert.equal(sanitized.dockMode, 'speech');
  assert.equal(sanitized.customPronunciations.length, 1);

  const sanitizedEmpty = sanitizeSpeechPreferences({
    voiceId: '   ',
    androidEnginePackage: '',
    voiceProvider: 'unknown',
    neuralVoice: 'NonExistentVoice',
    tableFigureMode: 'invalid',
    wordHighlightStyle: 'neon',
    pitch: Number.NaN,
  });
  assert.equal(sanitizedEmpty.voiceId, null);
  assert.equal(sanitizedEmpty.androidEnginePackage, null);
  assert.equal(sanitizedEmpty.voiceProvider, 'device');
  assert.equal(sanitizedEmpty.neuralVoice, 'Kore');
  assert.equal(sanitizedEmpty.cleanNarration, true);
  assert.equal(sanitizedEmpty.naturalPauses, true);
  assert.equal(sanitizedEmpty.tableFigureMode, 'summary');
  assert.equal(sanitizedEmpty.spotlightMode, true);
  assert.equal(sanitizedEmpty.wordHighlightStyle, 'pill');
  assert.equal(sanitizedEmpty.sentenceTrack, true);
  assert.equal(sanitizedEmpty.pitch, 1.0);

  const merged = mergeCustomPronunciationLists(
    [{ id: 'old', pattern: 'ROTEM', spoken: 'old', matchCase: true, wholeWord: true }],
    [
      { id: 'new', pattern: 'ROTEM', spoken: 'row-tem new', matchCase: true, wholeWord: true },
      { id: 't2', pattern: 'TEG', spoken: 'tegg', matchCase: true, wholeWord: true },
    ]
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[0].spoken, 'row-tem new');
});

test('backup serialization, streaming serialization, and merge preserve speechCustomRules', async () => {
  const snapshot: VadeWorkspaceSnapshot = {
    books: [],
    annotations: [],
    cards: [],
    logs: [],
    speechCustomRules: [
      { id: 'r1', pattern: 'ROTEM', spoken: 'row-tem', matchCase: true, wholeWord: true },
    ],
  };

  const json = serializeVadeBackup(snapshot, 1_700_000_000_000);
  const parsed = parseAndValidateVadeBackup(json);
  assert.equal(parsed.speechCustomRules?.length, 1);
  assert.equal(parsed.speechCustomRules?.[0].pattern, 'ROTEM');

  const merged = mergeVadeBackup(
    snapshot,
    {
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      speechCustomRules: [
        { id: 'r2', pattern: 'POCUS', spoken: 'poh-kus', matchCase: true, wholeWord: true },
      ],
    },
    'merge'
  );
  assert.equal(merged.speechCustomRules?.length, 2);

  const chunks: Uint8Array[] = [];
  await streamSerializeVadeBackupToSink(snapshot, (chunk) => {
    chunks.push(chunk.slice());
  });
  const totalLen = chunks.reduce((sum, c) => sum + c.byteLength, 0);
  const combined = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    combined.set(c, pos);
    pos += c.byteLength;
  }
  const streamedParsed = parseAndValidateVadeBackup(new TextDecoder().decode(combined));
  assert.equal(streamedParsed.speechCustomRules?.[0].spoken, 'row-tem');

  const syncJson = serializeLightweightSyncPackage(snapshot, 1_700_000_000_001);
  const syncParsed = parseAndValidateVadeBackup(syncJson);
  assert.equal(syncParsed.speechCustomRules?.length, 1);
  assert.equal(syncParsed.speechCustomRules?.[0].pattern, 'ROTEM');
});

test('sanitizeSpeechPreferences handles offline synthesis mode, room tone, and lecturer toggles safely', () => {
  const parsed = sanitizeSpeechPreferences({
    offlineSynthesisMode: 'wav_ahead',
    multiSentenceGrouping: false,
    contextPacing: false,
    cueTones: true,
    tableRowNarration: false,
    smartRewindOnResume: false,
    ambientRoomTone: 'warm',
  });
  assert.equal(parsed.offlineSynthesisMode, 'wav_ahead');
  assert.equal(parsed.multiSentenceGrouping, false);
  assert.equal(parsed.contextPacing, false);
  assert.equal(parsed.cueTones, true);
  assert.equal(parsed.tableRowNarration, false);
  assert.equal(parsed.smartRewindOnResume, false);
  assert.equal(parsed.ambientRoomTone, 'warm');

  const fallback = sanitizeSpeechPreferences({
    offlineSynthesisMode: 'bogus',
    ambientRoomTone: 'loud',
  });
  assert.equal(fallback.offlineSynthesisMode, 'auto');
  assert.equal(fallback.ambientRoomTone, 'off');
  assert.equal(fallback.multiSentenceGrouping, true);
  assert.equal(fallback.contextPacing, true);
  assert.equal(fallback.cueTones, false);
  assert.equal(fallback.tableRowNarration, true);
  assert.equal(fallback.smartRewindOnResume, true);
});

test('speechListeningExtras persists resume position, formats sleep timer, and round-trips pronunciation packs', () => {
  const mem = new Map<string, string>();
  const store = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => { mem.set(k, v); },
    removeItem: (k: string) => { mem.delete(k); },
  };
  saveLastListeningPosition(
    { sourceKind: 'book', sourceId: 'miller-10', title: 'Miller', pageNumber: 42, chunkIndex: 3, wordIndex: 18 },
    store
  );
  const loaded = loadLastListeningPosition('miller-10', store);
  assert.equal(loaded?.pageNumber, 42);
  assert.equal(loaded?.chunkIndex, 3);
  assert.equal(loaded?.wordIndex, 18);
  assert.equal(loadLastListeningPosition('other', store), null);
  clearLastListeningPosition(store);
  assert.equal(loadLastListeningPosition(undefined, store), null);

  assert.equal(formatSleepTimerLabel(null, null), 'Off');
  assert.equal(formatSleepTimerLabel(null, 'chapter'), 'End of section');
  assert.equal(formatSleepTimerLabel(125, 15), '2:05');
  assert.equal(formatSleepTimerLabel(42, 15), '42s');

  const packJson = exportPronunciationPackJson([
    { id: '1', pattern: 'ROTEM', spoken: 'row-tem', matchCase: true, wholeWord: true },
  ]);
  const imported = importPronunciationPackJson(packJson);
  assert.equal(imported.length, 1);
  assert.equal(imported[0].pattern, 'ROTEM');
  assert.equal(imported[0].spoken, 'row-tem');
});

