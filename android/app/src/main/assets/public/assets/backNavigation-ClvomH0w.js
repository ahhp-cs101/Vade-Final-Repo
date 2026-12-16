import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react } from "./react-vendor-CWbqSnoh.js";
// src/lib/scrollLock.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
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
function getActiveScrollLockCount() {
	return lockCount;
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
// src/lib/backNavigation.ts
/**
* Pure LIFO back-navigation stack used to route Android hardware/gesture back events
* and desktop Escape presses to the topmost active menu, dialog, drawer, or screen.
*/
var BackNavigationStack = class {
	constructor() {
		this.entries = [];
		this.nextId = 1;
	}
	register(handler, options) {
		const id = this.nextId++;
		this.entries.push({
			id,
			handler,
			dismissOnEscape: Boolean(options?.dismissOnEscape)
		});
		return () => {
			this.entries = this.entries.filter((entry) => entry.id !== id);
		};
	}
	/**
	* Invokes registered handlers from most-recently-mounted to oldest until one returns true.
	* Returns true if the back event was consumed, false if the host OS should background the app.
	*/
	handleBack() {
		for (let i = this.entries.length - 1; i >= 0; i--) {
			const entry = this.entries[i];
			try {
				if (entry.handler()) return true;
			} catch {}
		}
		return false;
	}
	/**
	* Invokes only Escape-enabled handlers in LIFO order, stopping at the topmost consumer.
	*/
	handleEscape() {
		for (let i = this.entries.length - 1; i >= 0; i--) {
			const entry = this.entries[i];
			if (!entry.dismissOnEscape) continue;
			try {
				if (entry.handler()) return true;
			} catch {}
		}
		return false;
	}
	size() {
		return this.entries.length;
	}
	clear() {
		this.entries = [];
	}
};
var appBackStack = new BackNavigationStack();
if (typeof window !== "undefined") {
	window.__vadeHandleBack = () => appBackStack.handleBack();
	window.addEventListener("keydown", (e) => {
		if (e.key !== "Escape" || e.defaultPrevented) return;
		if (appBackStack.handleEscape()) e.preventDefault();
	});
}
/**
* Registers a back-gesture handler while `enabled` is true.
* Optionally also handles Escape in LIFO stack order when `dismissOnEscape` is true.
*/
function useBackHandler(handler, enabled = true, options) {
	const handlerRef = (0, import_react.useRef)(handler);
	handlerRef.current = handler;
	const dismissOnEscape = Boolean(options?.dismissOnEscape);
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		return appBackStack.register(() => handlerRef.current(), { dismissOnEscape });
	}, [enabled, dismissOnEscape]);
}
export { getActiveScrollLockCount as n, useScrollLock as r, useBackHandler as t };
