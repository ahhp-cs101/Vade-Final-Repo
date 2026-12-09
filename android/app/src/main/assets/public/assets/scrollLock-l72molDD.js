import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { i as require_react } from "./react-vendor-tkdAD2fG.js";
// src/lib/focusManagement.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var FOCUSABLE_SELECTOR = [
	"a[href]",
	"button:not([disabled])",
	"input:not([disabled]):not([type=\"hidden\"])",
	"select:not([disabled])",
	"textarea:not([disabled])",
	"[tabindex]:not([tabindex=\"-1\"])"
].join(",");
function getFocusableElements(container) {
	if (!container) return [];
	const nodes = container.querySelectorAll(FOCUSABLE_SELECTOR);
	const result = [];
	for (const el of nodes) {
		if (el.getAttribute("aria-hidden") === "true") continue;
		if (el.closest("[aria-hidden=\"true\"]")) continue;
		result.push(el);
	}
	return result;
}
function findFirstFocusable(container) {
	return getFocusableElements(container)[0] ?? null;
}
/**
* Moves focus into a dialog when opened, traps Tab navigation inside true modal dialogs
* (`aria-modal="true"`), and restores focus to the trigger element when closed or unmounted.
*/
function useDialogFocus(open, options) {
	const previousFocusRef = (0, import_react.useRef)(null);
	const initialFocusRef = options?.initialFocusRef;
	const containerRef = options?.containerRef;
	(0, import_react.useEffect)(() => {
		if (!open || typeof document === "undefined") return;
		const active = document.activeElement;
		if (active instanceof HTMLElement && active !== document.body) previousFocusRef.current = active;
		const focusTimer = window.setTimeout(() => {
			const target = initialFocusRef?.current ?? findFirstFocusable(containerRef?.current ?? null);
			if (target && target.isConnected) try {
				target.focus({ preventScroll: true });
			} catch {
				target.focus();
			}
		}, 30);
		const onKeyDown = (e) => {
			if (e.key !== "Tab") return;
			const container = containerRef?.current;
			if (!container) return;
			if (!(container.getAttribute("aria-modal") === "true" ? container : container.closest("[aria-modal=\"true\"]"))) return;
			const focusables = getFocusableElements(container);
			if (focusables.length === 0) {
				e.preventDefault();
				return;
			}
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			const current = document.activeElement;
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
		document.addEventListener("keydown", onKeyDown);
		return () => {
			window.clearTimeout(focusTimer);
			document.removeEventListener("keydown", onKeyDown);
			const returnTarget = previousFocusRef.current;
			previousFocusRef.current = null;
			if (returnTarget && returnTarget !== document.body && returnTarget.isConnected) window.setTimeout(() => {
				if (returnTarget.isConnected) try {
					returnTarget.focus({ preventScroll: true });
				} catch {
					returnTarget.focus();
				}
			}, 0);
		};
	}, [
		open,
		initialFocusRef,
		containerRef
	]);
}
// src/lib/scrollLock.ts
var MODAL_CONTAINER_SELECTOR = "[role=\"dialog\"], [role=\"alertdialog\"], [data-vade-scroll-container=\"true\"]";
var lockCount = 0;
var lastTouchY = null;
var listenersAttached = false;
function isFormOrInteractiveTouchTarget(target) {
	if (!(target instanceof Element)) return false;
	if (target.closest("input[type=\"range\"], [role=\"slider\"], canvas, [data-allow-touch=\"true\"]")) return true;
	return false;
}
function findVerticalScrollableParent(target, boundary) {
	let node = target instanceof HTMLElement ? target : target.parentElement;
	while (node && node !== document.body && node !== document.documentElement) {
		if (boundary && !boundary.contains(node)) break;
		const overflowY = window.getComputedStyle(node).overflowY;
		if ((overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") && node.scrollHeight > node.clientHeight + 1) return node;
		if (node === boundary) break;
		node = node.parentElement;
	}
	return null;
}
function findHorizontalScrollableParent(target, boundary) {
	let node = target instanceof HTMLElement ? target : target.parentElement;
	while (node && node !== document.body && node !== document.documentElement) {
		if (boundary && !boundary.contains(node)) break;
		const overflowX = window.getComputedStyle(node).overflowX;
		if ((overflowX === "auto" || overflowX === "scroll" || overflowX === "overlay") && node.scrollWidth > node.clientWidth + 1) return node;
		if (node === boundary) break;
		node = node.parentElement;
	}
	return null;
}
function getActiveModalBoundary(target) {
	if (!(target instanceof Element)) return null;
	return target.closest(MODAL_CONTAINER_SELECTOR);
}
function handleTouchStart(e) {
	if (lockCount <= 0) return;
	if (e.touches.length === 1) lastTouchY = e.touches[0].clientY;
	else lastTouchY = null;
}
function handleTouchMove(e) {
	if (lockCount <= 0 || !e.cancelable) return;
	if (e.touches.length !== 1) return;
	const target = e.target;
	if (isFormOrInteractiveTouchTarget(target)) return;
	const modal = getActiveModalBoundary(target);
	if (!modal) {
		e.preventDefault();
		return;
	}
	const targetEl = target instanceof Element ? target : null;
	if (!targetEl) {
		e.preventDefault();
		return;
	}
	const scrollParent = findVerticalScrollableParent(targetEl, modal);
	if (!scrollParent) {
		if (!findHorizontalScrollableParent(targetEl, modal)) e.preventDefault();
		return;
	}
	const currentY = e.touches[0].clientY;
	const deltaY = currentY - (lastTouchY ?? currentY);
	lastTouchY = currentY;
	const atTop = scrollParent.scrollTop <= 0;
	const atBottom = scrollParent.scrollTop + scrollParent.clientHeight >= scrollParent.scrollHeight - 1;
	if (atTop && deltaY > 0 || atBottom && deltaY < 0) e.preventDefault();
}
function handleWheel(e) {
	if (lockCount <= 0 || !e.cancelable) return;
	const target = e.target;
	const modal = getActiveModalBoundary(target);
	if (!modal) {
		e.preventDefault();
		return;
	}
	const targetEl = target instanceof Element ? target : null;
	if (!targetEl) {
		e.preventDefault();
		return;
	}
	const scrollParent = findVerticalScrollableParent(targetEl, modal);
	if (!scrollParent) {
		if (!findHorizontalScrollableParent(targetEl, modal)) e.preventDefault();
		return;
	}
	const atTop = scrollParent.scrollTop <= 0;
	const atBottom = scrollParent.scrollTop + scrollParent.clientHeight >= scrollParent.scrollHeight - 1;
	if (atTop && e.deltaY < 0 || atBottom && e.deltaY > 0) e.preventDefault();
}
function attachGlobalListeners() {
	if (listenersAttached || typeof document === "undefined") return;
	listenersAttached = true;
	document.addEventListener("touchstart", handleTouchStart, {
		passive: true,
		capture: true
	});
	document.addEventListener("touchmove", handleTouchMove, {
		passive: false,
		capture: true
	});
	document.addEventListener("wheel", handleWheel, {
		passive: false,
		capture: true
	});
}
function detachGlobalListeners() {
	if (!listenersAttached || typeof document === "undefined") return;
	listenersAttached = false;
	lastTouchY = null;
	document.removeEventListener("touchstart", handleTouchStart, { capture: true });
	document.removeEventListener("touchmove", handleTouchMove, { capture: true });
	document.removeEventListener("wheel", handleWheel, { capture: true });
}
function acquireScrollLock() {
	if (typeof document === "undefined") return () => {};
	lockCount += 1;
	if (lockCount === 1) {
		document.documentElement.classList.add("vade-scroll-locked");
		document.body?.classList.add("vade-scroll-locked");
		attachGlobalListeners();
	}
	let released = false;
	return () => {
		if (released) return;
		released = true;
		lockCount = Math.max(0, lockCount - 1);
		if (lockCount === 0) {
			document.documentElement.classList.remove("vade-scroll-locked");
			document.body?.classList.remove("vade-scroll-locked");
			detachGlobalListeners();
		}
	};
}
/**
* Locks background viewport & underlying container scroll whenever `active` is true,
* while preserving normal scrolling inside `[role="dialog"]` / `[role="alertdialog"]`.
*/
function useScrollLock(active) {
	(0, import_react.useEffect)(() => {
		if (!active) return void 0;
		const release = acquireScrollLock();
		return () => release();
	}, [active]);
}
export { useDialogFocus as n, useScrollLock as t };
