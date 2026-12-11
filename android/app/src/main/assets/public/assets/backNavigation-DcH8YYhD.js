import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react } from "./react-vendor-CWbqSnoh.js";
// src/lib/backNavigation.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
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
export { useBackHandler as t };
