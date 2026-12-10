import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSmartDoubleTapZoom,
  evaluatePageSwipe,
  evaluateReaderTapZone,
} from './pdfSwipe';

test('evaluatePageSwipe detects clean left/right page flips at 100% zoom in horizontal mode', () => {
  assert.equal(
    evaluatePageSwipe({
      deltaX: -90,
      deltaY: 12,
      durationMs: 220,
      zoom: 1,
      scrollLeft: 0,
      scrollWidth: 366,
      clientWidth: 366,
      mode: 'horizontal',
    }),
    'next'
  );

  assert.equal(
    evaluatePageSwipe({
      deltaX: 85,
      deltaY: -15,
      durationMs: 240,
      zoom: 1,
      scrollLeft: 0,
      scrollWidth: 366,
      clientWidth: 366,
      mode: 'horizontal',
    }),
    'prev'
  );
});

test('evaluatePageSwipe strictly disables left/right page flips in vertical and reflow modes', () => {
  assert.equal(
    evaluatePageSwipe({
      deltaX: -140,
      deltaY: 4,
      durationMs: 180,
      zoom: 1,
      scrollLeft: 0,
      scrollWidth: 366,
      clientWidth: 366,
      mode: 'vertical',
    }),
    null
  );

  assert.equal(
    evaluatePageSwipe({
      deltaX: 140,
      deltaY: -6,
      durationMs: 180,
      zoom: 1,
      scrollLeft: 0,
      scrollWidth: 366,
      clientWidth: 366,
      mode: 'reflow',
    }),
    null
  );
});

test('evaluatePageSwipe ignores vertical scroll, tiny drags, and slow drags', () => {
  assert.equal(
    evaluatePageSwipe({
      deltaX: -70,
      deltaY: -80,
      durationMs: 200,
      zoom: 1,
      scrollLeft: 0,
      scrollWidth: 366,
      clientWidth: 366,
    }),
    null
  );

  assert.equal(
    evaluatePageSwipe({
      deltaX: -24,
      deltaY: 2,
      durationMs: 120,
      zoom: 1,
      scrollLeft: 0,
      scrollWidth: 366,
      clientWidth: 366,
    }),
    null
  );

  assert.equal(
    evaluatePageSwipe({
      deltaX: -120,
      deltaY: 5,
      durationMs: 950,
      zoom: 1,
      scrollLeft: 0,
      scrollWidth: 366,
      clientWidth: 366,
    }),
    null
  );
});

test('evaluatePageSwipe preserves horizontal panning when zoomed in unless at scroll edge', () => {
  // Mid-pan at 200% zoom should not flip pages
  assert.equal(
    evaluatePageSwipe({
      deltaX: -100,
      deltaY: 5,
      durationMs: 180,
      zoom: 2,
      scrollLeft: 120,
      scrollWidth: 740,
      clientWidth: 370,
    }),
    null
  );

  // At right edge of 200% zoom, swipe left flips to next page
  assert.equal(
    evaluatePageSwipe({
      deltaX: -100,
      deltaY: 5,
      durationMs: 180,
      zoom: 2,
      scrollLeft: 368,
      scrollWidth: 740,
      clientWidth: 370,
    }),
    'next'
  );

  // At left edge of 200% zoom, swipe right flips to previous page
  assert.equal(
    evaluatePageSwipe({
      deltaX: 100,
      deltaY: 5,
      durationMs: 180,
      zoom: 2,
      scrollLeft: 0,
      scrollWidth: 740,
      clientWidth: 370,
    }),
    'prev'
  );
});

test('evaluateReaderTapZone restricts standard taps to center chrome toggle and preserves E-Ink edge zones', () => {
  assert.equal(
    evaluateReaderTapZone({ xFraction: 0.5, yFraction: 0.5, isEinkTapZonesEnabled: false }),
    'center'
  );
  assert.equal(
    evaluateReaderTapZone({ xFraction: 0.08, yFraction: 0.5, isEinkTapZonesEnabled: false }),
    'ignore'
  );
  assert.equal(
    evaluateReaderTapZone({ xFraction: 0.92, yFraction: 0.5, isEinkTapZonesEnabled: false }),
    'ignore'
  );
  assert.equal(
    evaluateReaderTapZone({ xFraction: 0.5, yFraction: 0.05, isEinkTapZonesEnabled: false }),
    'ignore'
  );
  assert.equal(
    evaluateReaderTapZone({ xFraction: 0.08, yFraction: 0.5, isEinkTapZonesEnabled: true, mode: 'horizontal' }),
    'prev'
  );
  assert.equal(
    evaluateReaderTapZone({ xFraction: 0.92, yFraction: 0.5, isEinkTapZonesEnabled: true, mode: 'horizontal' }),
    'next'
  );
  // Even on E-Ink, vertical mode never turns pages from edge taps
  assert.equal(
    evaluateReaderTapZone({ xFraction: 0.92, yFraction: 0.5, isEinkTapZonesEnabled: true, mode: 'vertical' }),
    'ignore'
  );
});

test('computeSmartDoubleTapZoom toggles cleanly between Fit Width (1.0x) and smart reading zoom (1.75x)', () => {
  assert.equal(computeSmartDoubleTapZoom(1.0), 1.75);
  assert.equal(computeSmartDoubleTapZoom(0.9), 1.75);
  assert.equal(computeSmartDoubleTapZoom(1.75), 1.0);
  assert.equal(computeSmartDoubleTapZoom(2.4), 1.0);
});

