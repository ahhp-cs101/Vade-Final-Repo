import { evaluateEinkTapZone } from './displayTheme';
import { clampPdfZoom } from './pdfZoom';

export type ReaderGestureMode = 'horizontal' | 'vertical' | 'reflow';

export interface SwipeEvaluationInput {
  deltaX: number;
  deltaY: number;
  durationMs: number;
  zoom: number;
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  mode?: ReaderGestureMode;
}

export type SwipeDirection = 'next' | 'prev' | null;

export type ReaderTapAction = 'prev' | 'next' | 'center' | 'ignore';

export const DOUBLE_TAP_WINDOW_MS = 250;
export const DOUBLE_TAP_MAX_SLOP_PX = 38;
export const SMART_ZOOM_TARGET = 1.75;

const MIN_DISTANCE_PX = 56;
const QUICK_FLICK_DISTANCE_PX = 40;
const QUICK_FLICK_VELOCITY = 0.35; // px/ms
const MAX_SWIPE_DURATION_MS = 700;
const HORIZONTAL_DOMINANCE_RATIO = 1.45;
const EDGE_TOLERANCE_PX = 6;

const CENTER_ZONE_MIN_X = 0.22;
const CENTER_ZONE_MAX_X = 0.78;
const CENTER_ZONE_MIN_Y = 0.14;
const CENTER_ZONE_MAX_Y = 0.86;

/**
 * Determines whether a single-finger horizontal drag should flip to the next or previous PDF page.
 * Strictly disabled in vertical scrolling and reflow modes so left/right drags only pan/scroll,
 * and protects zoomed-in horizontal panning in horizontal mode until hitting the page edge.
 */
export function evaluatePageSwipe(input: SwipeEvaluationInput): SwipeDirection {
  const {
    deltaX,
    deltaY,
    durationMs,
    zoom,
    scrollLeft,
    scrollWidth,
    clientWidth,
    mode = 'horizontal',
  } = input;

  if (mode === 'vertical' || mode === 'reflow') {
    return null;
  }

  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  if (durationMs <= 0 || durationMs > MAX_SWIPE_DURATION_MS) return null;
  if (absX <= absY * HORIZONTAL_DOMINANCE_RATIO) return null;

  const velocity = absX / Math.max(1, durationMs);
  const meetsThreshold =
    absX >= MIN_DISTANCE_PX ||
    (absX >= QUICK_FLICK_DISTANCE_PX && velocity >= QUICK_FLICK_VELOCITY);
  if (!meetsThreshold) return null;

  const direction: SwipeDirection = deltaX < 0 ? 'next' : 'prev';

  // When zoomed in and horizontal panning is possible, only flip pages once at the scroll boundary
  const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
  if (zoom > 1.02 && maxScrollLeft > EDGE_TOLERANCE_PX) {
    if (direction === 'next' && scrollLeft < maxScrollLeft - EDGE_TOLERANCE_PX) {
      return null;
    }
    if (direction === 'prev' && scrollLeft > EDGE_TOLERANCE_PX) {
      return null;
    }
  }

  return direction;
}

/**
 * Evaluates a single tap inside the reader viewport:
 * - On E-Ink devices with edge tap zones enabled: delegates to left/right/center E-Ink zones.
 * - On standard phones, tablets, and desktops: ONLY the center zone toggles chrome bars,
 *   keeping peripheral grips free from accidental bar toggles or page flips.
 */
export function evaluateReaderTapZone(params: {
  xFraction: number;
  yFraction: number;
  isEinkTapZonesEnabled: boolean;
  mode?: ReaderGestureMode;
}): ReaderTapAction {
  const { xFraction, yFraction, isEinkTapZonesEnabled, mode = 'horizontal' } = params;
  if (!Number.isFinite(xFraction) || !Number.isFinite(yFraction)) {
    return 'ignore';
  }
  if (isEinkTapZonesEnabled && mode === 'horizontal') {
    return evaluateEinkTapZone(xFraction, true);
  }
  if (
    xFraction >= CENTER_ZONE_MIN_X &&
    xFraction <= CENTER_ZONE_MAX_X &&
    yFraction >= CENTER_ZONE_MIN_Y &&
    yFraction <= CENTER_ZONE_MAX_Y
  ) {
    return 'center';
  }
  return 'ignore';
}

/**
 * Toggles between Fit Width (1.0x) and smart reading zoom (1.75x) on double-tap.
 */
export function computeSmartDoubleTapZoom(
  currentZoom: number,
  targetZoom = SMART_ZOOM_TARGET
): number {
  const clamped = clampPdfZoom(currentZoom);
  if (clamped > 1.05) {
    return 1.0;
  }
  return clampPdfZoom(targetZoom);
}

