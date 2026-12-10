import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react } from "./react-vendor-CWbqSnoh.js";
// src/lib/keyboardViewport.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Standard prose input attributes so Gboard, Samsung Keyboard, and SwiftKey
* provide inline autosuggestions, typo autocorrect, swipe typing, and capitalization.
*/
var PROSE_IME_PROPS = {
	autoCorrect: "on",
	spellCheck: true,
	autoCapitalize: "sentences"
};
function isEditableTextElement(el) {
	if (!el) return false;
	if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
	if (el instanceof HTMLInputElement) {
		if (el.readOnly || el.disabled) return false;
		return !(/* @__PURE__ */ new Set([
			"button",
			"checkbox",
			"color",
			"file",
			"hidden",
			"image",
			"radio",
			"range",
			"reset",
			"submit"
		])).has((el.type || "text").toLowerCase());
	}
	return el instanceof HTMLElement && el.isContentEditable;
}
function computeViewportMetrics(input) {
	const layoutWidth = Math.max(1, Math.round(input.layoutWidth));
	const layoutHeight = Math.max(1, Math.round(input.layoutHeight));
	const visualWidth = Math.max(1, Math.round(input.visualWidth || layoutWidth));
	const visualHeight = Math.max(1, Math.round(input.visualHeight || layoutHeight));
	const visualOffsetTop = Math.max(0, Math.round(input.visualOffsetTop || 0));
	const effectiveFullHeight = Math.max(layoutHeight, Math.round(input.baselineHeight || layoutHeight));
	let isLandscape;
	const orient = input.orientationType?.toLowerCase() ?? "";
	if (orient.startsWith("landscape")) isLandscape = true;
	else if (orient.startsWith("portrait")) isLandscape = false;
	else isLandscape = layoutWidth > effectiveFullHeight;
	const isCompactLandscape = isLandscape && effectiveFullHeight <= 520;
	const heightDelta = Math.max(0, effectiveFullHeight - visualHeight);
	const ratioShrink = effectiveFullHeight > 0 ? visualHeight / effectiveFullHeight : 1;
	const isKeyboardOpen = Boolean(input.hasFocusedEditable) && (heightDelta > 90 || isCompactLandscape && ratioShrink < .84 || ratioShrink < .74);
	return {
		layoutWidth,
		layoutHeight,
		visualWidth,
		visualHeight,
		visualOffsetTop,
		bottomInset: Math.max(0, Math.round(layoutHeight - (visualOffsetTop + visualHeight))),
		isLandscape,
		isCompactLandscape,
		isKeyboardOpen
	};
}
function readWindowSnapshot(baselineRef) {
	if (typeof window === "undefined") return computeViewportMetrics({
		layoutWidth: 1024,
		layoutHeight: 768,
		visualWidth: 1024,
		visualHeight: 768,
		visualOffsetTop: 0
	});
	const layoutWidth = window.innerWidth;
	const layoutHeight = window.innerHeight;
	const orientationType = window.screen?.orientation?.type;
	const orientLower = orientationType?.toLowerCase() ?? "";
	const orientLandscape = orientLower.startsWith("landscape") ? true : orientLower.startsWith("portrait") ? false : layoutWidth > layoutHeight;
	const widthChangedSignificantly = Math.abs(layoutWidth - baselineRef.width) > 96;
	const orientationFlipped = baselineRef.orientationLandscape !== null && baselineRef.orientationLandscape !== orientLandscape;
	if (widthChangedSignificantly || orientationFlipped || baselineRef.height === 0) {
		baselineRef.width = layoutWidth;
		baselineRef.orientationLandscape = orientLandscape;
		baselineRef.height = layoutHeight;
	} else if (layoutHeight > baselineRef.height) baselineRef.height = layoutHeight;
	const vv = window.visualViewport;
	const activeEl = typeof document !== "undefined" ? document.activeElement : null;
	return computeViewportMetrics({
		layoutWidth,
		layoutHeight,
		visualWidth: vv?.width ?? layoutWidth,
		visualHeight: vv?.height ?? layoutHeight,
		visualOffsetTop: vv?.offsetTop ?? 0,
		orientationType,
		baselineHeight: baselineRef.height,
		hasFocusedEditable: isEditableTextElement(activeEl)
	});
}
function applyRootViewportCssVars(state) {
	if (typeof document === "undefined") return;
	const root = document.documentElement;
	root.style.setProperty("--vade-vv-height", `${state.visualHeight}px`);
	root.style.setProperty("--vade-vv-offset-top", `${state.visualOffsetTop}px`);
	root.style.setProperty("--vade-vv-bottom-inset", `${state.bottomInset}px`);
	root.dataset.vadeKeyboard = state.isKeyboardOpen ? "open" : "closed";
	root.dataset.vadeCompactLandscape = state.isCompactLandscape ? "true" : "false";
}
/**
* Mounts once at the app root to keep CSS visual-viewport variables synced with
* Android soft-keyboard resizing and smoothly bring focused inputs into view.
*/
function useVisualViewportSync() {
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const baseline = {
			width: window.innerWidth,
			orientationLandscape: null,
			height: window.innerHeight
		};
		const sync = () => {
			applyRootViewportCssVars(readWindowSnapshot(baseline));
		};
		let focusScrollTimer = null;
		const handleFocusIn = (e) => {
			sync();
			const target = e.target;
			if (target instanceof HTMLElement && isEditableTextElement(target)) {
				if (focusScrollTimer !== null) window.clearTimeout(focusScrollTimer);
				focusScrollTimer = window.setTimeout(() => {
					sync();
					try {
						target.scrollIntoView({
							block: "nearest",
							inline: "nearest"
						});
					} catch {}
				}, 220);
			}
		};
		const handleFocusOut = () => {
			window.setTimeout(sync, 80);
		};
		sync();
		const vv = window.visualViewport;
		vv?.addEventListener("resize", sync);
		vv?.addEventListener("scroll", sync);
		window.addEventListener("resize", sync);
		window.addEventListener("orientationchange", sync);
		document.addEventListener("focusin", handleFocusIn, true);
		document.addEventListener("focusout", handleFocusOut, true);
		return () => {
			if (focusScrollTimer !== null) window.clearTimeout(focusScrollTimer);
			vv?.removeEventListener("resize", sync);
			vv?.removeEventListener("scroll", sync);
			window.removeEventListener("resize", sync);
			window.removeEventListener("orientationchange", sync);
			document.removeEventListener("focusin", handleFocusIn, true);
			document.removeEventListener("focusout", handleFocusOut, true);
		};
	}, []);
}
/**
* Reactive visual-viewport metrics for adapting floating bars, docked note composers,
* and two-column landscape sheets above the Android soft keyboard.
*/
function useKeyboardViewport() {
	const [baseline] = (0, import_react.useState)(() => ({
		width: typeof window !== "undefined" ? window.innerWidth : 1024,
		orientationLandscape: null,
		height: typeof window !== "undefined" ? window.innerHeight : 768
	}));
	const [state, setState] = (0, import_react.useState)(() => readWindowSnapshot(baseline));
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const sync = () => {
			const next = readWindowSnapshot(baseline);
			setState((prev) => {
				if (prev.layoutWidth === next.layoutWidth && prev.layoutHeight === next.layoutHeight && prev.visualWidth === next.visualWidth && prev.visualHeight === next.visualHeight && prev.visualOffsetTop === next.visualOffsetTop && prev.bottomInset === next.bottomInset && prev.isLandscape === next.isLandscape && prev.isCompactLandscape === next.isCompactLandscape && prev.isKeyboardOpen === next.isKeyboardOpen) return prev;
				return next;
			});
		};
		const handleFocusChange = () => {
			sync();
			window.setTimeout(sync, 200);
		};
		sync();
		const vv = window.visualViewport;
		vv?.addEventListener("resize", sync);
		vv?.addEventListener("scroll", sync);
		window.addEventListener("resize", sync);
		window.addEventListener("orientationchange", sync);
		document.addEventListener("focusin", handleFocusChange, true);
		document.addEventListener("focusout", handleFocusChange, true);
		return () => {
			vv?.removeEventListener("resize", sync);
			vv?.removeEventListener("scroll", sync);
			window.removeEventListener("resize", sync);
			window.removeEventListener("orientationchange", sync);
			document.removeEventListener("focusin", handleFocusChange, true);
			document.removeEventListener("focusout", handleFocusChange, true);
		};
	}, [baseline]);
	return state;
}
export { useKeyboardViewport as n, useVisualViewportSync as r, PROSE_IME_PROPS as t };
