import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPACT_LANDSCAPE_MAX_HEIGHT,
  computeViewportMetrics,
  PROSE_IME_PROPS,
} from './keyboardViewport.ts';

test('computeViewportMetrics detects compact phone landscape accurately', () => {
  const state = computeViewportMetrics({
    layoutWidth: 844,
    layoutHeight: 390,
    visualWidth: 844,
    visualHeight: 390,
    visualOffsetTop: 0,
    orientationType: 'landscape-primary',
    baselineHeight: 390,
    hasFocusedEditable: false,
  });

  assert.equal(state.isLandscape, true);
  assert.equal(state.isCompactLandscape, true);
  assert.equal(state.isKeyboardOpen, false);
  assert.equal(state.bottomInset, 0);
});

test('computeViewportMetrics does NOT misclassify portrait with open keyboard as landscape', () => {
  const state = computeViewportMetrics({
    layoutWidth: 390,
    layoutHeight: 500,
    visualWidth: 390,
    visualHeight: 320,
    visualOffsetTop: 0,
    orientationType: 'portrait-primary',
    baselineHeight: 844,
    hasFocusedEditable: true,
  });

  assert.equal(state.isLandscape, false);
  assert.equal(state.isCompactLandscape, false);
  assert.equal(state.isKeyboardOpen, true);
  assert.equal(state.bottomInset, 180);
});

test('computeViewportMetrics detects keyboard open in compact landscape when visualViewport shrinks', () => {
  const state = computeViewportMetrics({
    layoutWidth: 844,
    layoutHeight: 205,
    visualWidth: 844,
    visualHeight: 205,
    visualOffsetTop: 0,
    orientationType: 'landscape-primary',
    baselineHeight: 390,
    hasFocusedEditable: true,
  });

  assert.equal(state.isLandscape, true);
  assert.equal(state.isCompactLandscape, true);
  assert.equal(state.isKeyboardOpen, true);
  assert.equal(state.visualHeight, 205);
});

test('computeViewportMetrics keeps desktop and large tablets out of compact landscape mode', () => {
  const tablet = computeViewportMetrics({
    layoutWidth: 1024,
    layoutHeight: COMPACT_LANDSCAPE_MAX_HEIGHT + 160,
    visualWidth: 1024,
    visualHeight: COMPACT_LANDSCAPE_MAX_HEIGHT + 160,
    visualOffsetTop: 0,
    orientationType: 'landscape-primary',
    baselineHeight: COMPACT_LANDSCAPE_MAX_HEIGHT + 160,
    hasFocusedEditable: false,
  });

  assert.equal(tablet.isLandscape, true);
  assert.equal(tablet.isCompactLandscape, false);
});

test('PROSE_IME_PROPS enables autocorrect, spellcheck, and sentence capitalization', () => {
  assert.equal(PROSE_IME_PROPS.autoCorrect, 'on');
  assert.equal(PROSE_IME_PROPS.spellCheck, true);
  assert.equal(PROSE_IME_PROPS.autoCapitalize, 'sentences');
});
