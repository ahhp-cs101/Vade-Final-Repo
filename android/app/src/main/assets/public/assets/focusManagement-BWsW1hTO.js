import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react } from "./react-vendor-CWbqSnoh.js";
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
export { useDialogFocus as t };
