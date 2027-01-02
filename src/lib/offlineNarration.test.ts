import test from 'node:test';
import assert from 'node:assert/strict';
import { VoiceTiming, timingForVoice } from './offlineNarration';
import { buildPageSpeechChunks, estimateContextPacingMultiplier, normalizeClinicalTextForSpeech as speak,
  planAndroidNarration } from './clinicalSpeechNormalizer';
import { buildWordTimingWindows, refineWordTimingWindowsWithEnvelope } from './neuralAudioTiming';
import { DEFAULT_SPEECH_PREFERENCES as prefs } from './speechPreferences';

test('buffer time grows with device cost and listening speed, ignoring cached replay', () => {
  const fast = new VoiceTiming(), slow = new VoiceTiming(), double = new VoiceTiming();
  fast.observe(150, 4000, 1, []);
  slow.observe(3100, 4000, 1, []);
  double.observe(3100, 4000, 2, []);
  assert.ok(fast.targetMs < slow.targetMs && slow.targetMs < double.targetMs);
  assert.ok(fast.targetMs >= 5000 && double.targetMs <= 17600);
  const target = slow.targetMs;
  slow.observe(3, 4000, 1, []);
  assert.equal(slow.targetMs, target);
});

test('voice profiles count recorded padding toward breaths and isolate soft voices', () => {
  const quiet = timingForVoice('voice-quiet');
  const bins = [0, 0, ...Array(16).fill(.12), 0, 0];
  quiet.observe(500, 1000, 1, bins);
  assert.equal(quiet.pauseCreditMs(bins, 1000, 1), 200);
  assert.equal(quiet.pauseCreditMs(bins, 1000, 2), 100);
  assert.equal(quiet.pauseCreditMs([], 1000, 1), 0);
  assert.ok(quiet.silenceThreshold < timingForVoice('voice-loud').silenceThreshold);
});

test('preserve unit case, subscript gas readings and exact compound doses', () => {
  assert.equal(speak('0.05mcg/kg/min IV q4–6h.'), '0.05 micrograms per kilogram per minute intravenous every 4 to 6 hours.');
  assert.equal(speak('PaO₂/FiO₂; K⁺ 4.2 mmol/L.'), 'P a O 2 to F i O 2 ratio; potassium 4.2 millimoles per liter.');
  assert.equal(speak('2 mIU/L, 5 MIU'), '2 milli-international units per liter, 5 MIU');
  assert.equal(speak('HbA1c=6.5%; eGFR<30 mL/min/1.73 m².'), 'hemoglobin A 1 C equals 6.5 percent; estimated G F R less than 30 milliliters per minute per 1.73 square meters.');
  assert.equal(speak('PEEP 5 cm H₂O; 10÷2; −2.5.'), 'PEEP 5 centimeters of water; 10 divided by 2; minus 2.5.');
  assert.equal(speak('PE: lungs clear. OR=1.2; ECG OR EKG.'), 'physical examination: lungs clear. odds ratio equals 1.2; E C G or E K G.');
  assert.equal(speak('SpO₂≥95%', {expandClinicalNotation:false}), 'SpO₂≥95%');
});

test('lecturer keeps definitions and warnings separate and respects Steady mode', () => {
  const words = 'Perfusion refers to blood flow. Do not exceed the dose. Check again.'.split(' ').map(text => ({text}));
  const chunks = buildPageSpeechChunks(1, words);
  const plan = planAndroidNarration(chunks, prefs);
  assert.deepEqual(plan.map(c => estimateContextPacingMultiplier(c)), [.92,.88,1]);
  assert.deepEqual(plan.map(c => c.pauseAfterMs), [310,410,undefined]);
  assert.equal(planAndroidNarration(chunks, {...prefs, naturalPauses:false, contextPacing:false}).length, 1);
});

test('read structured cells with their own column labels without changing original indices', () => {
  const words = ['Drug','Dose','Aspirin','75','mg','Example','0.5','mg'].map((text, i) => ({
    text, blockKind:'table' as const, blockId:'t',
    tableCell: i < 2 ? {row:-1} : i === 4 || i === 7 ? undefined :
      {row: i < 5 ? 0 : 1, label:i === 2 || i === 5 ? 'Drug' : 'Dose'},
  }));
  const rows = buildPageSpeechChunks(1, words);
  assert.deepEqual(rows.map(r => r.spokenText), ['Drug; Dose', 'Drug: Aspirin; Dose: 75 milligrams', 'Drug: Example; Dose: 0.5 milligrams']);
  assert.deepEqual(rows.flatMap(r => r.wordWeights.map(w => w.wordIndex)), words.map((_,i) => i));
  assert.equal(buildPageSpeechChunks(1, words, {tableFigureMode:'summary'}).length, 1);
  assert.equal(buildPageSpeechChunks(1, words, {tableFigureMode:'skip'}).length, 0);
});

test('Word Glow retains order for dense clips and falls back on silent audio', () => {
  const windows = buildWordTimingWindows(Array.from({length:250}, (_, wordIndex) => ({wordIndex,weight:1})));
  assert.deepEqual(refineWordTimingWindowsWithEnvelope(windows, Array(50).fill(0)), windows);
  const refined = refineWordTimingWindowsWithEnvelope(windows, [1,...Array(49).fill(0)]);
  assert.ok(refined.every((w, i) => w.startRatio < w.endRatio && (!i || w.startRatio === refined[i-1].endRatio)));
});
