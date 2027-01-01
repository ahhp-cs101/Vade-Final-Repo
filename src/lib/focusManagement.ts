import { useEffect, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const nodes = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
  const result: HTMLElement[] = [];
  for (const el of nodes) {
    if (el.tabIndex < 0 || el.matches(':disabled')) continue;
    if (el.getAttribute('aria-hidden') === 'true') continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    if (el.closest('[inert],[hidden]') || !el.getClientRects().length) continue;
    result.push(el);
  }
  return result;
}

export function findFirstFocusable(container: HTMLElement | null): HTMLElement | null {
  return getFocusableElements(container)[0] ?? null;
}

/**
 * Moves focus into a dialog when opened, traps Tab navigation inside true modal dialogs
 * (`aria-modal="true"`), and restores focus to the trigger element when closed or unmounted.
 */
export function useDialogFocus(
  open: boolean,
  options?: {
    initialFocusRef?: RefObject<HTMLElement | null>;
    containerRef?: RefObject<HTMLElement | null>;
  }
): void {
  const initialFocusRef = options?.initialFocusRef;
  const containerRef = options?.containerRef;

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    return manageFocus(containerRef,initialFocusRef);
  }, [open, initialFocusRef, containerRef]);
}

// React 19 calls the returned cleanup when a conditionally mounted sheet closes.
export function modalFocusRef(node: HTMLElement | null) {
  if (node) return manageFocus({current:node});
}

const layers = new Set<HTMLElement>();
function manageFocus(containerRef?:RefObject<HTMLElement|null>, initialFocusRef?:RefObject<HTMLElement|null>) {
    const host=containerRef?.current;
    if (host) layers.add(host);
    const isTop=()=> !host || Array.from(layers).at(-1)===host;

    const active = document.activeElement;

    const focusTimer = window.setTimeout(() => {
      if (!isTop() || host?.contains(document.activeElement)) return;
      const explicitTarget = initialFocusRef?.current;
      const target = explicitTarget ?? findFirstFocusable(containerRef?.current ?? null);
      if (target && target.isConnected) {
        try {
          target.focus({ preventScroll: true });
        } catch {
          target.focus();
        }
      }
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || e.defaultPrevented || !isTop()) return;
      const container = containerRef?.current;
      if (!container) return;
      const modalHost =
        container.getAttribute('aria-modal') === 'true'
          ? container
          : container.closest<HTMLElement>('[aria-modal="true"]');
      if (!modalHost) return;
      if (container.querySelector('[aria-modal="true"]')) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement as HTMLElement | null;

      if (!current || !container.contains(current)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }

      if (e.shiftKey) {
        if (current === first || focusables.length === 1) {
          e.preventDefault();
          last.focus();
        }
      } else if (current === last || focusables.length === 1) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      const restore=isTop();
      if (host) layers.delete(host);
      const returnTarget = active;
      if (restore && returnTarget instanceof HTMLElement && returnTarget !== document.body && returnTarget.isConnected) {
        window.setTimeout(() => {
          if (returnTarget.isConnected && (document.activeElement===document.body || host?.contains(document.activeElement))) {
            try {
              returnTarget.focus({ preventScroll: true });
            } catch {
              returnTarget.focus();
            }
          }
        }, 0);
      }
    };
}
