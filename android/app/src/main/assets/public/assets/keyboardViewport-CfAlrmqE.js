import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react } from "./react-vendor-EPqYEHRJ.js";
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
	const safeAreaTop = Math.max(0, Math.round(input.safeAreaTop || 0));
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
		safeAreaTop,
		bottomInset: Math.max(0, Math.round(layoutHeight - (visualOffsetTop + visualHeight))),
		isLandscape,
		isCompactLandscape,
		isKeyboardOpen
	};
}
var cachedSafeAreaProbeEl = null;
function readSafeAreaTopPx() {
	if (typeof document === "undefined" || typeof window === "undefined") return 0;
	try {
		const varRaw = window.getComputedStyle(document.documentElement).getPropertyValue("--safe-area-inset-top").trim();
		const varPx = Number.parseFloat(varRaw);
		let envPx = 0;
		const body = document.body;
		if (body) {
			if (!cachedSafeAreaProbeEl || !cachedSafeAreaProbeEl.isConnected) {
				const probe = document.createElement("div");
				probe.setAttribute("aria-hidden", "true");
				probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:max(0px, env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px));";
				body.appendChild(probe);
				cachedSafeAreaProbeEl = probe;
			}
			envPx = Number.parseFloat(window.getComputedStyle(cachedSafeAreaProbeEl).paddingTop);
		}
		return Math.max(0, Math.round(Math.max(Number.isFinite(varPx) ? varPx : 0, Number.isFinite(envPx) ? envPx : 0)));
	} catch {
		return 0;
	}
}
function readWindowSnapshot(baselineRef) {
	if (typeof window === "undefined") return computeViewportMetrics({
		layoutWidth: 1024,
		layoutHeight: 768,
		visualWidth: 1024,
		visualHeight: 768,
		visualOffsetTop: 0,
		safeAreaTop: 0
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
		safeAreaTop: readSafeAreaTopPx(),
		orientationType,
		baselineHeight: baselineRef.height,
		hasFocusedEditable: isEditableTextElement(activeEl)
	});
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
				if (prev.layoutWidth === next.layoutWidth && prev.layoutHeight === next.layoutHeight && prev.visualWidth === next.visualWidth && prev.visualHeight === next.visualHeight && prev.visualOffsetTop === next.visualOffsetTop && prev.safeAreaTop === next.safeAreaTop && prev.bottomInset === next.bottomInset && prev.isLandscape === next.isLandscape && prev.isCompactLandscape === next.isCompactLandscape && prev.isKeyboardOpen === next.isKeyboardOpen) return prev;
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
export { useKeyboardViewport as n, PROSE_IME_PROPS as t };
