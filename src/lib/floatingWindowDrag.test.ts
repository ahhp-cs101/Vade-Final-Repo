import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampFloatingPosition,
  computeAnchoredFloatingPosition,
} from './floatingWindowDrag';

test('clampFloatingPosition keeps dragged floating window within normal viewport bounds', () => {
  const viewport = {
    visualWidth: 400,
    visualHeight: 800,
    visualOffsetTop: 0,
  };

  assert.deepEqual(
    clampFloatingPosition({
      left: -40,
      top: -20,
      boxWidth: 320,
      boxHeight: 180,
      viewport,
      margin: 10,
      topClearance: 12,
      bottomClearance: 16,
    }),
    { left: 10, top: 12 }
  );

  assert.deepEqual(
    clampFloatingPosition({
      left: 350,
      top: 750,
      boxWidth: 320,
      boxHeight: 180,
      viewport,
      margin: 10,
      topClearance: 12,
      bottomClearance: 16,
    }),
    { left: 70, top: 604 }
  );
});

test('clampFloatingPosition respects soft-keyboard viewport offset and oversized cards', () => {
  const keyboardViewport = {
    visualWidth: 390,
    visualHeight: 360,
    visualOffsetTop: 24,
  };

  assert.deepEqual(
    clampFloatingPosition({
      left: 20,
      top: 300,
      boxWidth: 340,
      boxHeight: 220,
      viewport: keyboardViewport,
      margin: 10,
      topClearance: 8,
      bottomClearance: 8,
    }),
    { left: 20, top: 156 }
  );

  // Oversized window anchors cleanly to topClearance instead of going negative
  assert.deepEqual(
    clampFloatingPosition({
      left: 50,
      top: 400,
      boxWidth: 420,
      boxHeight: 500,
      viewport: keyboardViewport,
      margin: 10,
      topClearance: 8,
      bottomClearance: 8,
    }),
    { left: 10, top: 32 }
  );
});

test('computeAnchoredFloatingPosition places bar above selection when space permits and flips below near top', () => {
  const viewport = {
    visualWidth: 412,
    visualHeight: 880,
    visualOffsetTop: 0,
  };

  const above = computeAnchoredFloatingPosition({
    anchorRect: { left: 140, top: 360, bottom: 384, width: 120 },
    boxWidth: 320,
    boxHeight: 140,
    viewport,
    chromeVisible: true,
    wordPacerEnabled: false,
    isKeyboardOpen: false,
  });
  assert.ok(above !== null);
  assert.equal(above.left, 40);
  assert.equal(above.top, 208);

  // Near top bar: flips cleanly below selection
  const flippedBelow = computeAnchoredFloatingPosition({
    anchorRect: { left: 140, top: 80, bottom: 104, width: 120 },
    boxWidth: 320,
    boxHeight: 140,
    viewport,
    chromeVisible: true,
    wordPacerEnabled: false,
    isKeyboardOpen: false,
  });
  assert.ok(flippedBelow !== null);
  assert.equal(flippedBelow.top, 138);
});

test('computeAnchoredFloatingPosition clears word-pacer dock and returns null when off-screen', () => {
  const viewport = {
    visualWidth: 412,
    visualHeight: 800,
    visualOffsetTop: 20,
  };

  assert.equal(
    computeAnchoredFloatingPosition({
      anchorRect: null,
      boxWidth: 300,
      boxHeight: 120,
      viewport,
    }),
    null
  );

  assert.equal(
    computeAnchoredFloatingPosition({
      anchorRect: { left: 50, top: 900, bottom: 920, width: 100 },
      boxWidth: 300,
      boxHeight: 120,
      viewport,
    }),
    null
  );

  const nearBottomWithPacer = computeAnchoredFloatingPosition({
    anchorRect: { left: 100, top: 730, bottom: 750, width: 120 },
    boxWidth: 320,
    boxHeight: 140,
    viewport,
    chromeVisible: true,
    wordPacerEnabled: true,
    isKeyboardOpen: false,
  });
  assert.ok(nearBottomWithPacer !== null);
  // maxTop = 20 + 800 - 140 - 140 = 540
  assert.ok(nearBottomWithPacer.top <= 540);
});

test('floating window clamping respects Android status bar safeAreaTop above soft keyboard', () => {
  const viewportWithStatusBar = {
    visualWidth: 360,
    visualHeight: 340,
    visualOffsetTop: 0,
    safeAreaTop: 34,
  };

  const clampedOversized = clampFloatingPosition({
    left: 16,
    top: 0,
    boxWidth: 336,
    boxHeight: 360,
    viewport: viewportWithStatusBar,
    margin: 10,
    topClearance: 8,
    bottomClearance: 8,
  });
  assert.equal(clampedOversized.top, 42);

  const anchoredNearTop = computeAnchoredFloatingPosition({
    anchorRect: { left: 60, top: 20, bottom: 44, width: 120 },
    boxWidth: 320,
    boxHeight: 220,
    viewport: viewportWithStatusBar,
    isKeyboardOpen: true,
  });
  assert.ok(anchoredNearTop !== null);
  assert.ok(anchoredNearTop.top >= 42);
});
