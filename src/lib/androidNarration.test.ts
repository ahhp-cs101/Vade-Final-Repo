import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as flush } from 'node:timers/promises';
import { buildPageSpeechChunks, estimateContextPacingMultiplier, formatSpokenTextForOfflineLecturer, planAndroidNarration } from './clinicalSpeechNormalizer';
import { DEFAULT_SPEECH_PREFERENCES as prefs, sanitizeSpeechPreferences } from './speechPreferences';

const chunks = buildPageSpeechChunks(1,
  'What changes? The pulse increases. However the pressure may fall.'.split(' ')
    .map(text => ({ text, isBodyContent: true, blockKind: 'paragraph' as const, blockId: 'p' })),
  { naturalPauses: true });

test('lecturer pauses survive paragraph grouping and preserve the original word locations', () => {
  const plan = planAndroidNarration(chunks, prefs);
  assert.deepEqual(plan.map(c => c.pauseAfterMs), [440, 260, undefined]);
  const steady = planAndroidNarration(chunks, { ...prefs, naturalPauses: false, contextPacing: false });
  assert.equal(steady.length, 1);
  assert.deepEqual(plan.flatMap(c => c.wordWeights), steady[0].wordWeights);
  assert.equal(formatSpokenTextForOfflineLecturer('However the range is 1–2 mg, not –3.5 mg.'), 'However, the range is 1–2 mg, not –3.5 mg.');
  assert.equal(formatSpokenTextForOfflineLecturer('In contrast with controls, rates fell.'), 'In contrast with controls, rates fell.');
});

test('a dose keeps its full range and a separate slower tempo between prose sentences', () => {
  const words = 'Compare the labels. The range is 0.5–1.5 mcg/kg/min IV. Check the units.'
    .split(' ').map(text => ({ text, isBodyContent: true }));
  const plan = planAndroidNarration(buildPageSpeechChunks(1, words, prefs), prefs);
  assert.deepEqual(plan.map(chunk => estimateContextPacingMultiplier(chunk)), [1, 0.88, 1]);
  assert.equal(formatSpokenTextForOfflineLecturer(plan[1].spokenText),
    'The range is 0.5 to 1.5 micrograms per kilogram per minute intravenous.');
});

test('Kokoro stores only supported speaker IDs and keeps the Android engine independent', () => {
  const restored = sanitizeSpeechPreferences({voiceProvider: 'kokoro', kokoroSpeaker: 26, androidEnginePackage: 'org.nobody.multitts'});
  assert.equal(restored.voiceProvider, 'kokoro');
  assert.equal(restored.androidEnginePackage, 'org.nobody.multitts');
  assert.equal(restored.kokoroSpeaker, 26);
  assert.equal(sanitizeSpeechPreferences({kokoroSpeaker: 999}).kokoroSpeaker, 16);
  assert.equal(sanitizeSpeechPreferences({}).voiceProvider, 'device');
});

test('Kokoro can start at a clause boundary without separating the dose or losing words', () => {
  const text = 'As oxygen demand rises during sustained exercise, the heart beats faster to supply the muscles. The label reads 0.5–1.5 mcg/kg/min IV.';
  const words = text.split(' ').map(text => ({text, isBodyContent:true}));
  const local = {...prefs, voiceProvider:'kokoro' as const};
  const plan = planAndroidNarration(buildPageSpeechChunks(1, words, local), local);
  assert.equal(plan[0].displayText, 'As oxygen demand rises during sustained exercise,');
  assert.equal(plan.map(c => c.displayText).join(' '), text);
  assert.match(plan.at(-1)!.spokenText, /0\.5 to 1\.5 micrograms per kilogram per minute intravenous/);
  assert.equal(buildPageSpeechChunks(1, words, prefs).length, 2);
});

test('Android dispatch, stream fallback and isolated Kokoro synthesis', async t => {
  type Payload = { text: string; rate: number; durationMs: number; queueMode: string; utteranceId: string; speaker: number; speed: number };
  let wavDone!: (event: { utteranceId: string; completed: boolean }) => void;
  const calls: { method: string; payload: Payload }[] = [];
  let resolveEngine!: (value: object) => void;
  const capabilities = new Promise(resolve => { resolveEngine = resolve; });
  let supportsFiles = true;
  const methods = ['speak', 'stop', 'startMediaSession', 'updateMediaSession', 'stopMediaSession',
    'removeListener', 'clearWavCache', 'getCapabilities', 'playWav', 'stopWav', 'playSilence',
    'synthesizeToFile', 'kokoroSynthesize'].map(name => ({ name, rtype: 'promise' }));
  Object.assign(globalThis, {
    androidBridge: {},
    Capacitor: {
      PluginHeaders: [{ name: 'NativeTts', methods: [...methods, { name: 'addListener' }] }],
      nativeCallback(_: string, __: string, options: { eventName: string }, callback: typeof wavDone) {
        if (options.eventName === 'wavDone') wavDone = callback;
        return 'listener';
      },
      async nativePromise(_: string, method: string, payload: Payload) {
        calls.push({ method, payload });
        if (method === 'getCapabilities') return capabilities;
        if (method === 'synthesizeToFile') return { ok: supportsFiles, filePath: 'sample.wav' };
        if (method === 'kokoroSynthesize') return { ok: supportsFiles, filePath: 'local.wav' };
        return { started: true };
      },
    },
  });
  const { startHybridSpeechSession, stopAllActiveVadeSpeech, kokoroTimingWindows } = await import('./hybridSpeechEngine');
  t.after(() => {
    stopAllActiveVadeSpeech();
    Reflect.deleteProperty(globalThis, 'androidBridge');
    Reflect.deleteProperty(globalThis, 'Capacitor');
  });
  const sent = (name: string) => calls.filter(c => c.method === name).map(c => c.payload);
  const first = startHybridSpeechSession({ chunks, prefs });
  await flush();
  assert.equal(sent('speak').length, 0);
  assert.equal(sent('synthesizeToFile').length, 0);
  resolveEngine({ available: true, defaultEnginePackage: 'org.nobody.multitts' });
  await flush();
  assert.deepEqual(sent('synthesizeToFile').map(p => p.text), ['What changes?', 'The pulse increases.']);
  assert.equal(sent('playWav')[0].rate, 0.93);
  wavDone({ utteranceId: sent('playWav')[0].utteranceId, completed: false });
  await flush();
  assert.equal(sent('speak')[0].text, 'What changes?');
  first.stop();
  calls.length = 0;
  supportsFiles = false;
  const fallback = startHybridSpeechSession({ chunks, prefs });
  await flush();
  assert.equal(sent('synthesizeToFile').length, 1);
  assert.equal(sent('speak')[0].rate, 0.93);
  assert.equal(sent('speak')[1].queueMode, 'add');
  assert.equal(sent('playSilence')[0].durationMs, 440);
  assert.equal(sent('speak')[1].rate, 1);
  fallback.stop();
  calls.length = 0;
  startHybridSpeechSession({ chunks, startChunkIndex: 1,
    prefs: { ...prefs, naturalPauses: false, contextPacing: false } });
  await flush();
  assert.equal(sent('speak')[0].text, 'The pulse increases. However the pressure may fall.');
  assert.equal(sent('playSilence').length, 0);
  stopAllActiveVadeSpeech();
  const merged = planAndroidNarration(chunks, {...prefs, contextPacing:false, naturalPauses:false})[0];
  const windows = kokoroTimingWindows(merged, [400, 100, 500]);
  assert.equal(windows[1].endRatio, 0.4);
  assert.equal(windows[4].endRatio, 0.5);
  assert.equal(kokoroTimingWindows(merged, [0]).length, merged.wordWeights.length);

  calls.length = 0;
  supportsFiles = true;
  const local = {...prefs, voiceProvider: 'kokoro' as const, kokoroSpeaker: 26, offlineSynthesisMode: 'stream' as const};
  const session = startHybridSpeechSession({chunks, prefs: local, nextPageLead: async () => ({
    ...chunks[0], pageNumber: 2, displayText: 'Next page.', spokenText: 'Next page.',
  })});
  await flush();
  assert.deepEqual(sent('kokoroSynthesize').map(p => [p.text,p.speaker]),
    [['What changes?',26],['The pulse increases.',26],['However, the pressure may fall.',26],['Next page.',26]]);
  assert.equal(sent('playWav').length, 1);
  assert.equal(sent('kokoroSynthesize')[0].speed, 1.5);
  assert.equal(sent('playWav')[0].rate, 0.93 / 1.5);
  session.stop();
  calls.length = 0;
  const loads: number[] = [];
  let pageReads = 0;
  const steady = startHybridSpeechSession({
    chunks, prefs: {...local, naturalPauses:false, multiSentenceGrouping:false, autoAdvancePages:false},
    nextPageLead: async () => { pageReads++; return undefined; },
    callbacks: {onStatusChange: event => { if (event.status === 'loading') loads.push(event.chunkIndex); }},
  });
  await flush();
  wavDone({utteranceId: sent('playWav')[0].utteranceId, completed:true});
  await flush();
  assert.equal(sent('playWav').length, 2);
  assert.deepEqual(loads,[0]);
  assert.equal(pageReads, 0);
  steady.stop();
  calls.length = 0;
  const long = startHybridSpeechSession({
    chunks: Array.from({length:12}, (_,i) => ({...chunks[0], chunkIndex:i, startWordIndex:i*2, endWordIndex:i*2+1})),
    prefs:local,
  });
  await flush();
  assert.equal(sent('kokoroSynthesize').length, 5);
  long.stop();
  calls.length = 0;
  const original = startHybridSpeechSession({chunks, prefs:{...local, kokoroFast:false}});
  await flush();
  assert.equal(sent('kokoroSynthesize')[0].speed, 1);
  assert.equal(sent('playWav')[0].rate, 0.93);
  original.stop();
  calls.length = 0;
  const slow = startHybridSpeechSession({chunks, prefs:{...local, rate:0.6}});
  await flush();
  assert.equal(sent('kokoroSynthesize')[0].speed, 1.2);
  assert.equal(sent('playWav')[0].rate, 0.5);
  slow.stop();
  supportsFiles = false;
  let failure = '';
  startHybridSpeechSession({chunks, prefs:local, callbacks:{onSpeechUnavailable: info => {failure = info.reason ?? ''}}});
  await flush();
  assert.equal(failure,'kokoro_unavailable');
  for (const method of ['speak','synthesizeToFile','getCapabilities']) assert.equal(sent(method).length, 0);
});
