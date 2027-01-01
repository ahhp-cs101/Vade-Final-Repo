import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as flush } from 'node:timers/promises';

test('Android transient pause retains focus; explicit pause cancels delayed resume', async t => {
  const updates: boolean[] = [];
  let speakCount = 0;
  let dispatch!: (event: { action: string }) => void;
  const methods = ['speak', 'stop', 'startMediaSession', 'updateMediaSession', 'stopMediaSession',
    'removeListener', 'clearWavCache', 'getCapabilities'].map(name => ({ name, rtype: 'promise' }));
  // Install a synthetic Android bridge before Capacitor registers the plugin.
  Object.assign(globalThis, {
    androidBridge: {},
    Capacitor: {
      PluginHeaders: [{ name: 'NativeTts', methods: [...methods, { name: 'addListener' }] }],
      nativeCallback(_: string, __: string, options: { eventName: string }, callback: typeof dispatch) {
        if (options.eventName === 'mediaAction') dispatch = callback;
        return options.eventName;
      },
      async nativePromise(_: string, method: string, options: { isPlaying: boolean }) {
        if (method === 'updateMediaSession') updates.push(options.isPlaying);
        if (method === 'speak') speakCount++;
        return { started: true };
      },
    },
  });
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'androidBridge');
    Reflect.deleteProperty(globalThis, 'Capacitor');
  });
  const { startHybridSpeechSession } = await import('./hybridSpeechEngine');
  const { buildPageSpeechChunks } = await import('./clinicalSpeechNormalizer');
  const { DEFAULT_SPEECH_PREFERENCES } = await import('./speechPreferences');
  const session = startHybridSpeechSession({
    chunks: buildPageSpeechChunks(1, [{ text: 'Airway.', isBodyContent: true }]),
    prefs: { ...DEFAULT_SPEECH_PREFERENCES, androidEnginePackage: 'com.google.android.tts' },
  });
  t.after(() => session.stop());
  await flush();
  assert.equal(speakCount, 1);
  dispatch({ action: 'focusPause' });
  await flush();
  assert.ok(!updates.includes(false));
  dispatch({ action: 'focusResume' });
  await flush();
  assert.equal(speakCount, 2);
  dispatch({ action: 'focusPause' });
  session.pause();
  await flush();
  assert.equal(updates.at(-1), false);
  dispatch({ action: 'focusResume' });
  await flush();
  assert.equal(speakCount, 2);
});
