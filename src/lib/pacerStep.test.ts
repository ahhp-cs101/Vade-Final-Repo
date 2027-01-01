import test from 'node:test';
import assert from 'node:assert/strict';
import { planPacerStep } from './pacerStep';

const words = ['Check', 'airway.', 'Give', 'oxygen', 'now.'].map(text => ({ text }));
const pages = new Map([[1, words], [2, words], [3, []]]);

test('word chunks and sentences use different start positions on the previous page', () => {
  const cursor = { activePage: 2, wordIndex: 0 };
  assert.deepEqual(planPacerStep(pages, cursor, 4, -1, 2), { kind:'page', page:1, index:3 });
  assert.deepEqual(planPacerStep(pages, cursor, 4, -1, 'sentence'), { kind:'page', page:1, index:2 });
  assert.deepEqual(planPacerStep(pages, cursor, 4, 1, 'sentence'), { kind:'word', page:2, index:2 });
});

test('a scanned page pauses playback while a missing page queues hydration', () => {
  const cursor = { activePage: 2, wordIndex: 4 };
  assert.deepEqual(planPacerStep(pages, cursor, 4, 1, 1), { kind:'page', page:3, index:null });
  assert.deepEqual(planPacerStep(pages, {activePage:3,wordIndex:null}, 4, 1, 1),
    { kind:'pending', page:4, edge:'first' });
  assert.equal(planPacerStep(pages, cursor, 2, 1, 1).kind, 'boundary');
  assert.equal(planPacerStep(pages, {activePage:1,wordIndex:0}, 4, -1, 1).kind, 'boundary');
});
