import { useEffect, useState } from 'react';

export const COMPACT_LANDSCAPE_MAX_HEIGHT = 520;

export interface ViewportMetricsInput {
  layoutWidth: number;
  layoutHeight: number;
  visualWidth: number;
  visualHeight: number;
  visualOffsetTop: number;
  safeAreaTop?: number;
  orientationType?: string;
  baselineHeight?: number;
  hasFocusedEditable?: boolean;
}

export interface KeyboardViewportState {
  layoutWidth: number;
  layoutHeight: number;
  visualWidth: number;
  visualHeight: number;
  visualOffsetTop: number;
  safeAreaTop: number;
  bottomInset: number;
  isLandscape: boolean;
  isCompactLandscape: boolean;
  isKeyboardOpen: boolean;
}

/**
 * Standard prose input attributes so Gboard, Samsung Keyboard, and SwiftKey
 * provide inline autosuggestions, typo autocorrect, swipe typing, and capitalization.
 */
export const PROSE_IME_PROPS = {
  autoCorrect: 'on',
  spellCheck: true,
  autoCapitalize: 'sentences',
} as const;

export function isEditableTextElement(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) {
    return !el.readOnly && !el.disabled;
  }
  if (el instanceof HTMLInputElement) {
    if (el.readOnly || el.disabled) return false;
    const nonTextTypes = new Set([
      'button',
      'checkbox',
      'color',
      'file',
      'hidden',
      'image',
      'radio',
      'range',
      'reset',
      'submit',
    ]);
    return !nonTextTypes.has((el.type || 'text').toLowerCase());
  }
  return el instanceof HTMLElement && el.isContentEditable;
}

export function computeViewportMetrics(
  input: ViewportMetricsInput
): KeyboardViewportState {
  const layoutWidth = Math.max(1, Math.round(input.layoutWidth));
  const layoutHeight = Math.max(1, Math.round(input.layoutHeight));
  const visualWidth = Math.max(1, Math.round(input.visualWidth || layoutWidth));
  const visualHeight = Math.max(1, Math.round(input.visualHeight || layoutHeight));
  const visualOffsetTop = Math.max(0, Math.round(input.visualOffsetTop || 0));
  const safeAreaTop = Math.max(0, Math.round(input.safeAreaTop || 0));
  const effectiveFullHeight = Math.max(
    layoutHeight,
    Math.round(input.baselineHeight || layoutHeight)
  );

  // Determine physical orientation reliably even when a portrait keyboard shrinks visualHeight
  let isLandscape: boolean;
  const orient = input.orientationType?.toLowerCase() ?? '';
  if (orient.startsWith('landscape')) {
    isLandscape = true;
  } else if (orient.startsWith('portrait')) {
    isLandscape = false;
  } else {
    isLandscape = layoutWidth > effectiveFullHeight;
  }

  const isCompactLandscape =
    isLandscape && effectiveFullHeight <= COMPACT_LANDSCAPE_MAX_HEIGHT;

  const heightDelta = Math.max(0, effectiveFullHeight - visualHeight);
  const ratioShrink = effectiveFullHeight > 0 ? visualHeight / effectiveFullHeight : 1;
  const hasFocusedEditable = Boolean(input.hasFocusedEditable);

  const isKeyboardOpen =
    hasFocusedEditable &&
    (heightDelta > 90 || (isCompactLandscape && ratioShrink < 0.84) || ratioShrink < 0.74);

  const bottomInset = Math.max(
    0,
    Math.round(layoutHeight - (visualOffsetTop + visualHeight))
  );

  return {
    layoutWidth,
    layoutHeight,
    visualWidth,
    visualHeight,
    visualOffsetTop,
    safeAreaTop,
    bottomInset,
    isLandscape,
    isCompactLandscape,
    isKeyboardOpen,
  };
}

let cachedSafeAreaProbeEl: HTMLDivElement | null = null;

function readSafeAreaTopPx(): number {
  if (typeof document === 'undefined' || typeof window === 'undefined') return 0;
  try {
    const rootStyle = window.getComputedStyle(document.documentElement);
    const varRaw = rootStyle.getPropertyValue('--safe-area-inset-top').trim();
    const varPx = Number.parseFloat(varRaw);

    let envPx = 0;
    const body = document.body;
    if (body) {
      if (!cachedSafeAreaProbeEl || !cachedSafeAreaProbeEl.isConnected) {
        const probe = document.createElement('div');
        probe.setAttribute('aria-hidden', 'true');
        probe.style.cssText =
          'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:max(0px, env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px));';
        body.appendChild(probe);
        cachedSafeAreaProbeEl = probe;
      }
      envPx = Number.parseFloat(
        window.getComputedStyle(cachedSafeAreaProbeEl).paddingTop
      );
    }

    const best = Math.max(
      Number.isFinite(varPx) ? varPx : 0,
      Number.isFinite(envPx) ? envPx : 0
    );
    return Math.max(0, Math.round(best));
  } catch {
    return 0;
  }
}

function readWindowSnapshot(baselineRef: {
  width: number;
  orientationLandscape: boolean | null;
  height: number;
}): KeyboardViewportState {
  if (typeof window === 'undefined') {
    return computeViewportMetrics({
      layoutWidth: 1024,
      layoutHeight: 768,
      visualWidth: 1024,
      visualHeight: 768,
      visualOffsetTop: 0,
      safeAreaTop: 0,
    });
  }

  const layoutWidth = window.innerWidth;
  const layoutHeight = window.innerHeight;
  const orientationType = window.screen?.orientation?.type;
  const orientLower = orientationType?.toLowerCase() ?? '';
  const orientLandscape = orientLower.startsWith('landscape')
    ? true
    : orientLower.startsWith('portrait')
    ? false
    : layoutWidth > layoutHeight;

  const widthChangedSignificantly = Math.abs(layoutWidth - baselineRef.width) > 96;
  const orientationFlipped =
    baselineRef.orientationLandscape !== null &&
    baselineRef.orientationLandscape !== orientLandscape;

  if (widthChangedSignificantly || orientationFlipped || baselineRef.height === 0) {
    baselineRef.width = layoutWidth;
    baselineRef.orientationLandscape = orientLandscape;
    baselineRef.height = layoutHeight;
  } else if (layoutHeight > baselineRef.height) {
    baselineRef.height = layoutHeight;
  }

  const vv = window.visualViewport;
  const activeEl = typeof document !== 'undefined' ? document.activeElement : null;

  return computeViewportMetrics({
    layoutWidth,
    layoutHeight,
    visualWidth: vv?.width ?? layoutWidth,
    visualHeight: vv?.height ?? layoutHeight,
    visualOffsetTop: vv?.offsetTop ?? 0,
    safeAreaTop: readSafeAreaTopPx(),
    orientationType,
    baselineHeight: baselineRef.height,
    hasFocusedEditable: isEditableTextElement(activeEl),
  });
}

function applyRootViewportCssVars(state: KeyboardViewportState): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--vade-vv-height', `${state.visualHeight}px`);
  root.style.setProperty('--vade-vv-offset-top', `${state.visualOffsetTop}px`);
  root.style.setProperty('--vade-vv-bottom-inset', `${state.bottomInset}px`);
  root.dataset.vadeKeyboard = state.isKeyboardOpen ? 'open' : 'closed';
  root.dataset.vadeCompactLandscape = state.isCompactLandscape ? 'true' : 'false';
}

/**
 * Mounts once at the app root to keep CSS visual-viewport variables synced with
 * Android soft-keyboard resizing and smoothly bring focused inputs into view.
 */
export function useVisualViewportSync(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const baseline = {
      width: window.innerWidth,
      orientationLandscape: null as boolean | null,
      height: window.innerHeight,
    };

    const sync = () => {
      const next = readWindowSnapshot(baseline);
      applyRootViewportCssVars(next);
    };

    let focusScrollTimer: number | null = null;
    const handleFocusIn = (e: FocusEvent) => {
      sync();
      const target = e.target;
      if (target instanceof HTMLElement && isEditableTextElement(target)) {
        if (focusScrollTimer !== null) window.clearTimeout(focusScrollTimer);
        focusScrollTimer = window.setTimeout(() => {
          sync();
          try {
            target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          } catch {
            // Ignore scrollIntoView failures on detached nodes
          }
        }, 220);
      }
    };

    const handleFocusOut = () => {
      window.setTimeout(sync, 80);
    };

    sync();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', sync);
    vv?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('focusout', handleFocusOut, true);

    return () => {
      if (focusScrollTimer !== null) window.clearTimeout(focusScrollTimer);
      vv?.removeEventListener('resize', sync);
      vv?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('focusout', handleFocusOut, true);
    };
  }, []);
}

/**
 * Reactive visual-viewport metrics for adapting floating bars, docked note composers,
 * and two-column landscape sheets above the Android soft keyboard.
 */
export function useKeyboardViewport(): KeyboardViewportState {
  const [baseline] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    orientationLandscape: null as boolean | null,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  const [state, setState] = useState<KeyboardViewportState>(() =>
    readWindowSnapshot(baseline)
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => {
      const next = readWindowSnapshot(baseline);
      setState((prev) => {
        if (
          prev.layoutWidth === next.layoutWidth &&
          prev.layoutHeight === next.layoutHeight &&
          prev.visualWidth === next.visualWidth &&
          prev.visualHeight === next.visualHeight &&
          prev.visualOffsetTop === next.visualOffsetTop &&
          prev.safeAreaTop === next.safeAreaTop &&
          prev.bottomInset === next.bottomInset &&
          prev.isLandscape === next.isLandscape &&
          prev.isCompactLandscape === next.isCompactLandscape &&
          prev.isKeyboardOpen === next.isKeyboardOpen
        ) {
          return prev;
        }
        return next;
      });
    };

    const handleFocusChange = () => {
      sync();
      window.setTimeout(sync, 200);
    };

    sync();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', sync);
    vv?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    document.addEventListener('focusin', handleFocusChange, true);
    document.addEventListener('focusout', handleFocusChange, true);

    return () => {
      vv?.removeEventListener('resize', sync);
      vv?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      document.removeEventListener('focusin', handleFocusChange, true);
      document.removeEventListener('focusout', handleFocusChange, true);
    };
  }, [baseline]);

  return state;
}
