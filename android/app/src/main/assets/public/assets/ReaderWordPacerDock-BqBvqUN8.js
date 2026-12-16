import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { At as GripHorizontal, B as Plus, Ht as Eye, T as SkipForward, V as Play, at as Lock, cn as ChevronsRight, dn as ChevronRight, et as Minus, fn as ChevronLeft, ln as ChevronsLeft, mn as Check, o as Volume2, ot as LockOpen, q as Pause, r as X, st as LoaderCircle, un as ChevronUp, w as SlidersHorizontal, wn as AudioLines, y as SunMedium } from "./ui-vendor-Bm-vUtlk.js";
import { t as useBackHandler } from "./backNavigation-ClvomH0w.js";
import { c as adjustSpeechRate, i as MIN_SPEECH_RATE, n as FINE_SPEECH_RATE_PRESETS, r as MAX_SPEECH_RATE, u as formatSpeechRate } from "./speechPreferences-Tyo4beRP.js";
// src/lib/pacerCursorStore.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Lightweight pub/sub store for the active Word Glow pacer cursor.
* Keeping high-frequency WPM ticks out of top-level React component state avoids
* re-rendering the entire reader shell and sibling pages 4-10x per second.
*/
function createPacerCursorStore(initialPage = 1) {
	let snapshot = {
		activePage: initialPage,
		wordIndex: null,
		focusNonce: 0
	};
	const listeners = /* @__PURE__ */ new Set();
	const emit = () => {
		for (const listener of listeners) listener();
	};
	return {
		getSnapshot: () => snapshot,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		setCursor: (activePage, wordIndex, bumpFocus = false) => {
			const nextFocusNonce = bumpFocus ? snapshot.focusNonce + 1 : snapshot.focusNonce;
			if (snapshot.activePage === activePage && snapshot.wordIndex === wordIndex && snapshot.focusNonce === nextFocusNonce) return;
			snapshot = {
				activePage,
				wordIndex,
				focusNonce: nextFocusNonce
			};
			emit();
		},
		setWordIndex: (wordIndex, bumpFocus = false) => {
			const nextFocusNonce = bumpFocus ? snapshot.focusNonce + 1 : snapshot.focusNonce;
			if (snapshot.wordIndex === wordIndex && snapshot.focusNonce === nextFocusNonce) return;
			snapshot = {
				activePage: snapshot.activePage,
				wordIndex,
				focusNonce: nextFocusNonce
			};
			emit();
		},
		bumpFocus: () => {
			snapshot = {
				...snapshot,
				focusNonce: snapshot.focusNonce + 1
			};
			emit();
		}
	};
}
/**
* Subscribes a single page overlay to the active Word Glow index on `pageNumber`.
* Non-active pages always snapshot `null`, so React skips re-rendering them during ticks.
*/
function usePacerPageWordIndex(store, pageNumber, enabled, fallbackWordIndex = null) {
	const subscribe = (0, import_react.useCallback)((onStoreChange) => {
		if (!store || !enabled || pageNumber === void 0) return () => {};
		return store.subscribe(onStoreChange);
	}, [
		store,
		enabled,
		pageNumber
	]);
	const getSnapshot = (0, import_react.useCallback)(() => {
		if (!enabled) return null;
		if (!store || pageNumber === void 0) return fallbackWordIndex;
		const snap = store.getSnapshot();
		return snap.activePage === pageNumber ? snap.wordIndex : null;
	}, [
		enabled,
		store,
		pageNumber,
		fallbackWordIndex
	]);
	return (0, import_react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
}
// src/lib/readingRuler.ts
var READING_RULER_STORAGE_KEY = "vade_reading_ruler_v1";
var DEFAULT_READING_RULER_CONFIG = {
	enabled: false,
	lines: 2,
	dimLevel: "soft",
	locked: false,
	centerYRatio: .42
};
var RULER_DIM_LABELS = {
	soft: "Soft",
	medium: "Medium",
	deep: "Deep"
};
var DIM_ORDER = [
	"soft",
	"medium",
	"deep"
];
var DIM_ALPHA_BY_MODE = {
	paper: {
		soft: .28,
		medium: .44,
		deep: .62
	},
	night: {
		soft: .36,
		medium: .54,
		deep: .72
	},
	eink: {
		soft: .14,
		medium: .24,
		deep: .36
	},
	"eink-dark": {
		soft: .26,
		medium: .42,
		deep: .58
	}
};
var MIN_WINDOW_HEIGHT_PX = 28;
var MAX_WINDOW_HEIGHT_PX = 220;
var WINDOW_BREATHING_PAD_PX = 10;
var BASE_PDF_LINE_PX = 25;
function clamp(value, min, max) {
	if (!Number.isFinite(value)) return min;
	if (max < min) return min;
	return Math.min(max, Math.max(min, value));
}
function cycleRulerDimLevel(current) {
	return DIM_ORDER[(DIM_ORDER.indexOf(current) + 1) % DIM_ORDER.length];
}
/**
* Computes the clear focus window height (px) calibrated to 1–3 lines of text
* in either Reflow typography mode or zoomed PDF page modes.
*/
function computeRulerWindowHeightPx(params) {
	const { lines, reflowMode, zoom, reflowMetrics } = params;
	if (reflowMode) {
		const fontSize = clamp(reflowMetrics?.fontSize ?? 17, 12, 32);
		const lineHeight = clamp(reflowMetrics?.lineHeight ?? 1.68, 1.15, 2.4);
		const raw = lines * fontSize * lineHeight + WINDOW_BREATHING_PAD_PX;
		return Math.round(clamp(raw, MIN_WINDOW_HEIGHT_PX, MAX_WINDOW_HEIGHT_PX));
	}
	const safeZoom = clamp(zoom, .55, 3);
	const raw = lines * BASE_PDF_LINE_PX * safeZoom + WINDOW_BREATHING_PAD_PX;
	return Math.round(clamp(raw, MIN_WINDOW_HEIGHT_PX, MAX_WINDOW_HEIGHT_PX));
}
/**
* Computes clamped pixel bounds for the clear focus window inside the active
* reader viewport, respecting top/bottom chrome safe insets.
*/
function computeRulerBounds(params) {
	const viewportHeight = Math.max(1, params.viewportHeight);
	const topInset = clamp(params.topInset ?? 0, 0, Math.max(0, viewportHeight - 40));
	const bottomInset = clamp(params.bottomInset ?? 0, 0, Math.max(0, viewportHeight - topInset - 40));
	const availableHeight = Math.max(MIN_WINDOW_HEIGHT_PX, viewportHeight - topInset - bottomInset);
	const effectiveWindowHeight = Math.round(clamp(params.windowHeight, MIN_WINDOW_HEIGHT_PX, Math.max(MIN_WINDOW_HEIGHT_PX, availableHeight - 8)));
	const rawCenterY = clamp(params.centerYRatio, 0, 1) * viewportHeight;
	const minTop = topInset;
	const maxTop = Math.max(minTop, viewportHeight - bottomInset - effectiveWindowHeight);
	const windowTop = Math.round(clamp(rawCenterY - effectiveWindowHeight / 2, minTop, maxTop));
	const windowBottom = windowTop + effectiveWindowHeight;
	const centerY = windowTop + effectiveWindowHeight / 2;
	const clampedRatio = clamp(centerY / viewportHeight, 0, 1);
	const spaceBelow = viewportHeight - bottomInset - windowBottom;
	const spaceAbove = windowTop - topInset;
	return {
		windowTop,
		windowHeight: effectiveWindowHeight,
		windowBottom,
		centerY,
		clampedRatio,
		handleSide: spaceBelow >= 54 || spaceBelow >= spaceAbove ? "below" : "above"
	};
}
/**
* Steps the normalized vertical center ratio by a pixel delta (e.g. keyboard nudge),
* returning a viewport-safe clamped ratio.
*/
function nudgeRulerCenterRatio(params) {
	const nextRatio = (computeRulerBounds({
		viewportHeight: params.viewportHeight,
		centerYRatio: params.currentRatio,
		windowHeight: params.windowHeight,
		topInset: params.topInset,
		bottomInset: params.bottomInset
	}).centerY + params.deltaPx) / Math.max(1, params.viewportHeight);
	return computeRulerBounds({
		viewportHeight: params.viewportHeight,
		centerYRatio: nextRatio,
		windowHeight: params.windowHeight,
		topInset: params.topInset,
		bottomInset: params.bottomInset
	}).clampedRatio;
}
/**
* Returns theme-matched curtain shading and hairline guide colors across
* Daylight, Night Call, E-Ink Light, and E-Ink Dark display modes.
*/
function getRulerThemePalette(paperMode, dimLevel) {
	const alpha = DIM_ALPHA_BY_MODE[paperMode]?.[dimLevel] ?? DIM_ALPHA_BY_MODE.paper.soft;
	if (paperMode === "eink") return {
		curtainBg: `rgba(0, 0, 0, ${alpha})`,
		guideLineColor: "#000000",
		guideLineHeightPx: 1.5,
		isEink: true
	};
	if (paperMode === "eink-dark") return {
		curtainBg: `rgba(0, 0, 0, ${alpha})`,
		guideLineColor: "#FFFFFF",
		guideLineHeightPx: 1.5,
		isEink: true
	};
	if (paperMode === "night") return {
		curtainBg: `rgba(4, 7, 11, ${alpha})`,
		guideLineColor: "rgba(77, 168, 151, 0.55)",
		guideLineHeightPx: 1,
		isEink: false
	};
	return {
		curtainBg: `rgba(15, 23, 32, ${alpha})`,
		guideLineColor: "rgba(30, 77, 69, 0.45)",
		guideLineHeightPx: 1,
		isEink: false
	};
}
function sanitizeReadingRulerConfig(raw) {
	if (!raw || typeof raw !== "object") return { ...DEFAULT_READING_RULER_CONFIG };
	const obj = raw;
	const lines = obj.lines === 1 || obj.lines === 2 || obj.lines === 3 ? obj.lines : DEFAULT_READING_RULER_CONFIG.lines;
	const dimLevel = obj.dimLevel === "soft" || obj.dimLevel === "medium" || obj.dimLevel === "deep" ? obj.dimLevel : DEFAULT_READING_RULER_CONFIG.dimLevel;
	const centerYRatio = typeof obj.centerYRatio === "number" && Number.isFinite(obj.centerYRatio) ? clamp(obj.centerYRatio, .08, .92) : DEFAULT_READING_RULER_CONFIG.centerYRatio;
	return {
		enabled: typeof obj.enabled === "boolean" ? obj.enabled : DEFAULT_READING_RULER_CONFIG.enabled,
		lines,
		dimLevel,
		locked: typeof obj.locked === "boolean" ? obj.locked : DEFAULT_READING_RULER_CONFIG.locked,
		centerYRatio
	};
}
function loadReadingRulerConfig(storage) {
	try {
		const raw = (storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.getItem(READING_RULER_STORAGE_KEY);
		if (!raw) return { ...DEFAULT_READING_RULER_CONFIG };
		return sanitizeReadingRulerConfig(JSON.parse(raw));
	} catch {
		return { ...DEFAULT_READING_RULER_CONFIG };
	}
}
function saveReadingRulerConfig(config, storage) {
	try {
		(storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.setItem(READING_RULER_STORAGE_KEY, JSON.stringify(sanitizeReadingRulerConfig(config)));
	} catch {}
}
// src/components/reader/ReaderFocusRuler.tsx
var import_jsx_runtime = require_jsx_runtime();
var DRAG_TAP_SLOP_PX = 5;
/**
* Viewport-anchored Reading Ruler / Focus Mask working seamlessly across
* Continuous Scroll PDF, Horizontal Page Flip PDF, and Text Reflow modes.
*
* Both dimming curtains and the clear focus band are strictly `pointer-events-none`
* with zero UI widgets inside the reading window so active text is never covered.
* The tucked drag clip and expandable quick controls ride cleanly outside the
* active lines inside the dimmed curtain (below by default, flipping above near
* the bottom dock).
*/
var ReaderFocusRuler = ({ config, paperMode, readerHandedness, reflowMode, zoom, reflowMetrics, topInset, bottomInset, onChangeConfig }) => {
	const overlayRef = (0, import_react.useRef)(null);
	const topCurtainRef = (0, import_react.useRef)(null);
	const bottomCurtainRef = (0, import_react.useRef)(null);
	const bandRef = (0, import_react.useRef)(null);
	const handleRailRef = (0, import_react.useRef)(null);
	const [viewportHeight, setViewportHeight] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerHeight : 800);
	const [controlsExpanded, setControlsExpanded] = (0, import_react.useState)(false);
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const dragLockedSideRef = (0, import_react.useRef)(null);
	const viewportHeightRef = (0, import_react.useRef)(viewportHeight);
	viewportHeightRef.current = viewportHeight;
	(0, import_react.useEffect)(() => {
		const node = overlayRef.current;
		if (!node) return;
		const measure = () => {
			const h = node.clientHeight;
			if (h > 0) setViewportHeight(h);
		};
		measure();
		if (typeof ResizeObserver === "undefined") {
			window.addEventListener("resize", measure);
			return () => window.removeEventListener("resize", measure);
		}
		const ro = new ResizeObserver(measure);
		ro.observe(node);
		return () => ro.disconnect();
	}, [config.enabled]);
	(0, import_react.useEffect)(() => {
		if (!config.enabled) setControlsExpanded(false);
	}, [config.enabled]);
	(0, import_react.useEffect)(() => {
		if (!controlsExpanded) return;
		const onPointerDownOutside = (e) => {
			const rail = handleRailRef.current;
			if (rail && e.target instanceof Node && !rail.contains(e.target)) setControlsExpanded(false);
		};
		window.addEventListener("pointerdown", onPointerDownOutside, { capture: true });
		return () => window.removeEventListener("pointerdown", onPointerDownOutside, { capture: true });
	}, [controlsExpanded]);
	const windowHeightPx = (0, import_react.useMemo)(() => computeRulerWindowHeightPx({
		lines: config.lines,
		reflowMode,
		zoom,
		reflowMetrics
	}), [
		config.lines,
		reflowMode,
		zoom,
		reflowMetrics
	]);
	const bounds = (0, import_react.useMemo)(() => computeRulerBounds({
		viewportHeight,
		centerYRatio: config.centerYRatio,
		windowHeight: windowHeightPx,
		topInset,
		bottomInset
	}), [
		viewportHeight,
		config.centerYRatio,
		windowHeightPx,
		topInset,
		bottomInset
	]);
	const palette = (0, import_react.useMemo)(() => getRulerThemePalette(paperMode, config.dimLevel), [paperMode, config.dimLevel]);
	const applyDirectTransforms = (0, import_react.useCallback)((nextWindowTop, nextWindowHeight, nextViewportHeight) => {
		const nextBottom = nextWindowTop + nextWindowHeight;
		if (topCurtainRef.current) topCurtainRef.current.style.transform = `translate3d(0, ${nextWindowTop - nextViewportHeight}px, 0)`;
		if (bottomCurtainRef.current) bottomCurtainRef.current.style.transform = `translate3d(0, ${nextBottom}px, 0)`;
		if (bandRef.current) bandRef.current.style.transform = `translate3d(0, ${nextWindowTop}px, 0)`;
	}, []);
	const handleGripPointerDown = (0, import_react.useCallback)((e) => {
		if (e.button !== 0 && e.pointerType === "mouse") return;
		e.stopPropagation();
		if (config.locked) {
			setControlsExpanded((open) => !open);
			return;
		}
		e.preventDefault();
		const target = e.currentTarget;
		const pointerId = e.pointerId;
		dragLockedSideRef.current = bounds.handleSide;
		try {
			target.setPointerCapture(pointerId);
		} catch {}
		const startClientY = e.clientY;
		const startCenterY = bounds.centerY;
		const curHeight = viewportHeightRef.current;
		const curWindowHeight = bounds.windowHeight;
		let latestClientY = startClientY;
		let moved = false;
		let rafId = null;
		let latestRatio = bounds.clampedRatio;
		const flushFrame = () => {
			rafId = null;
			const deltaY = latestClientY - startClientY;
			const candidateRatio = (startCenterY + deltaY) / Math.max(1, curHeight);
			const nextBounds = computeRulerBounds({
				viewportHeight: curHeight,
				centerYRatio: candidateRatio,
				windowHeight: curWindowHeight,
				topInset,
				bottomInset
			});
			latestRatio = nextBounds.clampedRatio;
			applyDirectTransforms(nextBounds.windowTop, nextBounds.windowHeight, curHeight);
		};
		const onPointerMove = (ev) => {
			if (ev.pointerId !== pointerId) return;
			ev.preventDefault();
			latestClientY = ev.clientY;
			if (!moved && Math.abs(ev.clientY - startClientY) > DRAG_TAP_SLOP_PX) {
				moved = true;
				setIsDragging(true);
				setControlsExpanded(false);
			}
			if (moved && rafId === null) rafId = window.requestAnimationFrame(flushFrame);
		};
		const finishDrag = (ev) => {
			if (ev.pointerId !== pointerId) return;
			if (rafId !== null) {
				window.cancelAnimationFrame(rafId);
				rafId = null;
			}
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerup", finishDrag);
			window.removeEventListener("pointercancel", finishDrag);
			try {
				if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
			} catch {}
			dragLockedSideRef.current = null;
			if (moved) {
				latestClientY = ev.clientY;
				flushFrame();
				setIsDragging(false);
				onChangeConfig((prev) => ({
					...prev,
					centerYRatio: latestRatio
				}));
			} else setControlsExpanded((open) => !open);
		};
		window.addEventListener("pointermove", onPointerMove, { passive: false });
		window.addEventListener("pointerup", finishDrag);
		window.addEventListener("pointercancel", finishDrag);
	}, [
		applyDirectTransforms,
		bottomInset,
		bounds.centerY,
		bounds.clampedRatio,
		bounds.handleSide,
		bounds.windowHeight,
		config.locked,
		onChangeConfig,
		topInset
	]);
	const handleGripKeyDown = (0, import_react.useCallback)((e) => {
		if (e.key === "Escape") {
			e.preventDefault();
			if (controlsExpanded) setControlsExpanded(false);
			else onChangeConfig((prev) => ({
				...prev,
				enabled: false
			}));
			return;
		}
		if (e.key === "l" || e.key === "L") {
			e.preventDefault();
			onChangeConfig((prev) => ({
				...prev,
				locked: !prev.locked
			}));
			return;
		}
		if (config.locked) return;
		if (e.key === "ArrowUp" || e.key === "ArrowDown") {
			e.preventDefault();
			const step = e.shiftKey ? 8 : Math.max(18, Math.round(bounds.windowHeight / config.lines));
			const deltaPx = e.key === "ArrowUp" ? -step : step;
			const nextRatio = nudgeRulerCenterRatio({
				currentRatio: config.centerYRatio,
				viewportHeight,
				deltaPx,
				windowHeight: bounds.windowHeight,
				topInset,
				bottomInset
			});
			onChangeConfig((prev) => ({
				...prev,
				centerYRatio: nextRatio
			}));
		}
	}, [
		bottomInset,
		bounds.windowHeight,
		config.centerYRatio,
		config.lines,
		config.locked,
		controlsExpanded,
		onChangeConfig,
		topInset,
		viewportHeight
	]);
	if (!config.enabled) return null;
	const isLeftHanded = readerHandedness === "left";
	const effectiveHandleSide = isDragging && dragLockedSideRef.current ? dragLockedSideRef.current : bounds.handleSide;
	const isAbove = effectiveHandleSide === "above";
	const isEink = palette.isEink;
	const isEinkDark = paperMode === "eink-dark";
	const isNight = paperMode === "night";
	const chromeCardClass = isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEink ? "bg-white text-black border-[1.5px] border-black" : isNight ? "vade-focus-ruler-card bg-[#14191F]/95 text-[#E6ECF2] border border-[#2B3744] shadow-lg backdrop-blur-md" : "vade-focus-ruler-card bg-white/95 text-slate-800 border border-slate-200/90 shadow-lg backdrop-blur-md";
	const clipFlushClass = isAbove ? "rounded-t-xl border-b-0" : "rounded-b-xl border-t-0";
	const activeChipClass = isEinkDark ? "bg-white text-black font-semibold" : isEink ? "bg-black text-white font-semibold" : isNight ? "vade-focus-ruler-chip-active bg-[#4DA897]/25 text-[#7CD0BF] font-semibold" : "vade-focus-ruler-chip-active bg-[#1E4D45]/12 text-[#1E4D45] font-semibold";
	const idleChipClass = isEinkDark ? "text-white hover:bg-white/15" : isEink ? "text-black hover:bg-black/10" : isNight ? "vade-focus-ruler-chip-idle text-slate-300 hover:bg-white/10" : "vade-focus-ruler-chip-idle text-slate-600 hover:bg-slate-100";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: overlayRef,
		"data-testid": "reader-focus-ruler",
		"data-paper-mode": paperMode,
		"data-ruler-lines": config.lines,
		"data-ruler-dim": config.dimLevel,
		"data-ruler-locked": config.locked ? "true" : "false",
		"data-ruler-handle-side": effectiveHandleSide,
		"aria-label": "Reading ruler focus mask",
		className: "pointer-events-none select-none absolute inset-0 z-[25] overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: topCurtainRef,
				"aria-hidden": "true",
				"data-testid": "reader-focus-ruler-top-curtain",
				className: "pointer-events-none absolute left-0 right-0 top-0 will-change-transform",
				style: {
					height: `${viewportHeight}px`,
					backgroundColor: palette.curtainBg,
					transform: `translate3d(0, ${bounds.windowTop - viewportHeight}px, 0)`
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: bottomCurtainRef,
				"aria-hidden": "true",
				"data-testid": "reader-focus-ruler-bottom-curtain",
				className: "pointer-events-none absolute left-0 right-0 top-0 will-change-transform",
				style: {
					height: `${viewportHeight}px`,
					backgroundColor: palette.curtainBg,
					transform: `translate3d(0, ${bounds.windowBottom}px, 0)`
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: bandRef,
				"data-testid": "reader-focus-ruler-window",
				className: "vade-focus-ruler-window pointer-events-none absolute left-0 right-0 top-0 will-change-transform",
				style: {
					height: `${bounds.windowHeight}px`,
					transform: `translate3d(0, ${bounds.windowTop}px, 0)`,
					borderTop: `${palette.guideLineHeightPx}px solid ${palette.guideLineColor}`,
					borderBottom: `${palette.guideLineHeightPx}px solid ${palette.guideLineColor}`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: handleRailRef,
					className: `pointer-events-none absolute left-0 right-0 flex gap-1.5 px-2 ${isAbove ? "bottom-full items-end" : "top-full items-start"} ${isLeftHanded ? "flex-row" : "flex-row-reverse"}`,
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "slider",
						"aria-orientation": "vertical",
						"aria-label": config.locked ? "Reading ruler locked. Press to open ruler controls." : "Drag to move reading ruler. Press to open ruler controls.",
						"aria-valuemin": 0,
						"aria-valuemax": 100,
						"aria-valuenow": Math.round(bounds.clampedRatio * 100),
						"data-testid": "reader-focus-ruler-handle",
						onPointerDown: handleGripPointerDown,
						onKeyDown: handleGripKeyDown,
						className: `pointer-events-auto min-h-[44px] min-w-[52px] flex justify-center touch-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--vade-accent-text)] eink:focus-visible:outline-black eink-dark:focus-visible:outline-white ${isAbove ? "items-end" : "items-start"} ${config.locked ? "cursor-pointer" : isDragging ? "cursor-grabbing" : "cursor-grab"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `inline-flex items-center justify-center gap-1 h-8 px-2.5 ${clipFlushClass} ${chromeCardClass} ${isDragging && !isEink ? "scale-105" : ""} ${isEink ? "" : "transition-transform duration-100"}`,
							children: [config.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripHorizontal, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-mono-num font-semibold leading-none",
								children: [config.lines, "L"]
							})]
						})
					}), controlsExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "toolbar",
						"aria-label": "Reading ruler quick controls",
						"data-testid": "reader-focus-ruler-controls",
						className: `pointer-events-auto inline-flex items-center gap-0.5 p-1 min-w-0 max-w-[calc(100%-64px)] overflow-x-auto ${clipFlushClass} ${chromeCardClass}`,
						children: [
							[
								1,
								2,
								3
							].map((lineCount) => {
								const active = config.lines === lineCount;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": active,
									"aria-label": `${lineCount} ${lineCount === 1 ? "line" : "lines"} focus window`,
									"data-testid": `ruler-lines-${lineCount}`,
									onClick: () => onChangeConfig((prev) => ({
										...prev,
										lines: lineCount
									})),
									className: `relative min-h-[34px] min-w-[34px] px-2.5 py-1 rounded-lg text-[11px] font-mono-num shrink-0 before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${active ? activeChipClass : idleChipClass}`,
									children: [lineCount, "L"]
								}, lineCount);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "w-px h-4 mx-0.5 bg-current opacity-20 shrink-0"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-label": `Dim strength ${RULER_DIM_LABELS[config.dimLevel]}. Tap to cycle.`,
								"data-testid": "ruler-dim-cycle",
								onClick: () => onChangeConfig((prev) => ({
									...prev,
									dimLevel: cycleRulerDimLevel(prev.dimLevel)
								})),
								className: `relative min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${idleChipClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SunMedium, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: RULER_DIM_LABELS[config.dimLevel] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": config.locked,
								"aria-label": config.locked ? "Unlock ruler position" : "Lock ruler position",
								"data-testid": "ruler-lock-toggle",
								onClick: () => onChangeConfig((prev) => ({
									...prev,
									locked: !prev.locked
								})),
								className: `relative min-h-[34px] min-w-[34px] rounded-lg inline-flex items-center justify-center shrink-0 before:content-[''] before:absolute before:-inset-1.5 ${config.locked ? activeChipClass : idleChipClass}`,
								children: config.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Turn off reading ruler",
								"data-testid": "ruler-close-btn",
								onClick: () => onChangeConfig((prev) => ({
									...prev,
									enabled: false
								})),
								className: `relative min-h-[34px] min-w-[34px] rounded-lg inline-flex items-center justify-center shrink-0 before:content-[''] before:absolute before:-inset-1.5 ${idleChipClass}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Open reading ruler controls",
						"data-testid": "reader-focus-ruler-expand",
						onClick: () => setControlsExpanded(true),
						className: "sr-only focus:not-sr-only pointer-events-auto min-h-[34px] min-w-[34px] rounded-lg inline-flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						})
					})]
				})
			})
		]
	});
};
// src/components/reader/ReaderWordPacerDock.tsx
var DESCENDING_SPEED_PRESETS = [...FINE_SPEECH_RATE_PRESETS].sort((a, b) => b - a);
/**
* Unified thumb-zone Follow & Listen Dock supporting silent Visual Pace (Follow) and
* Smart Medical Read Aloud (Listen) with upward vertical Mode and Speed menus plus
* dedicated word (< >) and sentence (<< >>) skip controls across all 4 themes.
*/
var ReaderWordPacerDock = ({ config, paperMode, isPlaying, chromeVisible, activePage, totalPages, activePageWordCount, hasScannedNoWords, dockMode, speechPrefs, speechStatus, onChangeDockMode, onToggleSpeechPlay, onSpeechStepPrevWord, onSpeechStepNextWord, onSpeechStepPrevSentence, onSpeechStepNextSentence, onSetSpeechRate, onOpenRuleComposer, onTogglePlay, onStepPrev, onStepNext, onStepPrevSentence, onStepNextSentence, onAdjustWpm, onCycleChunkSize, onSkipToNextReadablePage, onClose, contextLabel = "book", zClassName = "z-40" }) => {
	const [openMenu, setOpenMenu] = (0, import_react.useState)("none");
	const [speedMenuRightPx, setSpeedMenuRightPx] = (0, import_react.useState)(0);
	const dockWrapperRef = (0, import_react.useRef)(null);
	const speedBtnRef = (0, import_react.useRef)(null);
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isNight = paperMode === "night";
	const isSpeechMode = dockMode === "speech";
	const speechActive = speechStatus === "playing" || speechStatus === "loading";
	const closeMenus = (0, import_react.useCallback)(() => setOpenMenu("none"), []);
	useBackHandler(() => {
		if (openMenu !== "none") {
			setOpenMenu("none");
			return true;
		}
		return false;
	}, config.enabled && openMenu !== "none", { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!config.enabled) setOpenMenu("none");
	}, [config.enabled]);
	(0, import_react.useEffect)(() => {
		if (!isSpeechMode && openMenu === "speed") setOpenMenu("none");
	}, [isSpeechMode, openMenu]);
	(0, import_react.useEffect)(() => {
		if (openMenu === "none") return;
		const handleOutside = (e) => {
			const target = e.target;
			if (!target) return;
			if (dockWrapperRef.current?.contains(target)) return;
			setOpenMenu("none");
		};
		document.addEventListener("pointerdown", handleOutside);
		return () => document.removeEventListener("pointerdown", handleOutside);
	}, [openMenu]);
	const syncSpeedMenuAnchor = (0, import_react.useCallback)(() => {
		const wrapperEl = dockWrapperRef.current;
		const btnEl = speedBtnRef.current;
		if (!wrapperEl || !btnEl) return;
		const wrapperRect = wrapperEl.getBoundingClientRect();
		const btnRect = btnEl.getBoundingClientRect();
		const rawRight = Math.max(0, Math.round(wrapperRect.right - btnRect.right));
		const maxSafeRight = Math.max(0, Math.round(wrapperRect.width - 180));
		setSpeedMenuRightPx(Math.min(rawRight, maxSafeRight));
	}, []);
	(0, import_react.useEffect)(() => {
		if (openMenu !== "speed") return;
		syncSpeedMenuAnchor();
		window.addEventListener("resize", syncSpeedMenuAnchor);
		return () => window.removeEventListener("resize", syncSpeedMenuAnchor);
	}, [openMenu, syncSpeedMenuAnchor]);
	if (!config.enabled) return null;
	const surfaceClass = isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEinkLight ? "bg-white text-black border-[1.5px] border-black" : isNight ? "vade-pacer-dock-surface bg-[#14191F]/95 text-slate-100 border border-[#2B3540] shadow-xl backdrop-blur-md" : "vade-pacer-dock-surface bg-white/95 text-slate-900 border border-slate-200/90 shadow-xl backdrop-blur-md";
	const popoverSurfaceClass = isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEinkLight ? "bg-white text-black border-[1.5px] border-black" : isNight ? "vade-pacer-dock-popover bg-[#14191F]/98 text-slate-100 border border-[#2B3540] shadow-2xl backdrop-blur-md" : "vade-pacer-dock-popover bg-white/98 text-slate-900 border border-slate-200 shadow-2xl backdrop-blur-md";
	const ghostBtnClass = isEinkDark ? "text-white hover:bg-white/15 active:bg-white/25" : isEinkLight ? "text-black hover:bg-black/10 active:bg-black/15" : isNight ? "vade-pacer-dock-ghost text-slate-200 hover:bg-[#212A34] active:bg-[#28333F]" : "vade-pacer-dock-ghost text-slate-700 hover:bg-slate-100 active:bg-slate-200/80";
	const subtleBtnClass = isEinkDark ? "text-white border border-white/75 bg-black hover:bg-white/15" : isEinkLight ? "text-black border border-black/75 bg-white hover:bg-black/10" : isNight ? "vade-pacer-dock-subtle text-slate-200 border border-[#2B3540] bg-[#1B222B]/85 hover:bg-[#232C37]" : "vade-pacer-dock-subtle text-slate-700 border border-slate-200/90 bg-slate-50/90 hover:bg-slate-100";
	const segmentTrackClass = isEinkDark ? "border border-white/75 bg-black text-white" : isEinkLight ? "border border-black/75 bg-white text-black" : isNight ? "vade-pacer-dock-segment border border-[#2B3540] bg-[#1B222B]/85 text-slate-100" : "vade-pacer-dock-segment border border-slate-200/90 bg-slate-50/95 text-slate-800";
	const dividerClass = isEinkDark ? "bg-white/35" : isEinkLight ? "bg-black/25" : isNight ? "vade-pacer-dock-divider bg-[#2B3540]" : "vade-pacer-dock-divider bg-slate-200";
	const menuDivideClass = isEinkDark ? "divide-white/20 border-white/25" : isEinkLight ? "divide-black/15 border-black/20" : isNight ? "vade-pacer-dock-menu-divide divide-[#232C37] border-[#232C37]" : "vade-pacer-dock-menu-divide divide-slate-100 border-slate-200/80";
	const playBtnClass = isEinkDark ? "bg-white text-black border border-white" : isEinkLight ? "bg-black text-white border border-black" : isNight ? "vade-pacer-dock-primary bg-[#4DA897] text-[#0B0E11] hover:bg-[#5DBBA9]" : "vade-pacer-dock-primary bg-[#1E4D45] text-white hover:bg-[#173D37]";
	const activeRowClass = isEinkDark ? "bg-white text-black font-semibold" : isEinkLight ? "bg-black text-white font-semibold" : isNight ? "vade-pacer-dock-active-row bg-[#22323A] text-[#7CD0BF] font-semibold" : "vade-pacer-dock-active-row bg-[#1E4D45]/10 text-[#1E4D45] font-semibold";
	const triggerOpenClass = isEinkDark ? "bg-white text-black border-white" : isEinkLight ? "bg-black text-white border-black" : isNight ? "vade-pacer-dock-trigger-open bg-[#26323F] text-white border-[#4DA897]/60" : "vade-pacer-dock-trigger-open bg-[#1E4D45]/10 text-[#1E4D45] border-[#1E4D45]/40";
	const bottomOffsetClass = chromeVisible ? "bottom-[calc(64px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[max(0.75rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]";
	const chunkLabel = {
		1: "1W",
		2: "2W",
		3: "3W"
	};
	const atBookStart = activePage <= 1 && activePageWordCount === 0;
	const atBookEnd = activePage >= totalPages && activePageWordCount === 0;
	const formattedRate = formatSpeechRate(speechPrefs.rate);
	const canSlowDown = speechPrefs.rate > MIN_SPEECH_RATE + .005;
	const canSpeedUp = speechPrefs.rate < MAX_SPEECH_RATE - .005;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "region",
		"aria-label": isSpeechMode ? "Follow & Listen read aloud controls" : "Follow & Listen reading pacer controls",
		"data-testid": "reader-word-pacer-dock",
		"data-paper-mode": paperMode,
		onClick: (e) => e.stopPropagation(),
		className: `pointer-events-none fixed inset-x-2 sm:inset-x-4 ${bottomOffsetClass} ${zClassName} flex flex-col items-center gap-2`,
		children: [hasScannedNoWords && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-testid": "pacer-no-text-banner",
			className: `pointer-events-auto max-w-full inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${surfaceClass}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate",
				children: contextLabel === "note" ? "No readable text in this note" : `No selectable text on page ${activePage}`
			}), contextLabel !== "note" && activePage < totalPages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onSkipToNextReadablePage,
				className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${playBtnClass}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, {
					className: "w-3.5 h-3.5 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Skip to Text" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dockWrapperRef,
			className: "pointer-events-auto relative w-fit max-w-full",
			children: [
				openMenu === "mode" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "menu",
					"aria-label": "Follow or Listen mode",
					"data-testid": "pacer-mode-menu",
					className: `absolute bottom-[calc(100%+8px)] left-0 z-50 min-w-[176px] max-w-[calc(100vw-16px)] rounded-xl p-1.5 overflow-hidden ${popoverSurfaceClass} ${isEinkLight || isEinkDark ? "" : "vade-popover-in"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex flex-col divide-y ${menuDivideClass}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitemradio",
							"aria-checked": !isSpeechMode,
							"data-testid": "pacer-mode-visual-btn",
							onClick: () => {
								onChangeDockMode("pacer");
								closeMenus();
							},
							className: `min-h-[38px] w-full px-3.5 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left text-xs transition-colors whitespace-nowrap ${!isSpeechMode ? activeRowClass : ghostBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Follow (Visual)" })]
							}), !isSpeechMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitemradio",
							"aria-checked": isSpeechMode,
							"data-testid": "pacer-mode-speech-btn",
							onClick: () => {
								onChangeDockMode("speech");
								closeMenus();
							},
							className: `min-h-[38px] w-full px-3.5 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left text-xs transition-colors whitespace-nowrap ${isSpeechMode ? activeRowClass : ghostBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Listen (Voice)" })]
							}), isSpeechMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							})]
						})]
					})
				}),
				openMenu === "speed" && isSpeechMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "dialog",
					"aria-label": "Playback speed controls",
					"data-testid": "speech-rate-menu",
					style: { right: `${speedMenuRightPx}px` },
					className: `absolute bottom-[calc(100%+8px)] z-50 w-[178px] max-w-[calc(100vw-16px)] rounded-xl overflow-hidden flex flex-col ${popoverSurfaceClass} ${isEinkLight || isEinkDark ? "" : "vade-popover-in"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `p-1.5 border-b ${menuDivideClass} flex items-center justify-between gap-1`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": "speech-rate-fine-down",
								"aria-label": "Decrease speed by 0.05x",
								disabled: !canSlowDown,
								onClick: () => onSetSpeechRate(adjustSpeechRate(speechPrefs.rate, -.05)),
								className: `min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 ${ghostBtnClass}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center justify-center leading-none select-none px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"data-testid": "speech-rate-fine-value",
									className: "font-mono-num tabular-nums text-xs font-bold leading-none",
									children: formattedRate
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] opacity-65 mt-1 leading-none whitespace-nowrap",
									children: "±0.05× step"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": "speech-rate-fine-up",
								"aria-label": "Increase speed by 0.05x",
								disabled: !canSpeedUp,
								onClick: () => onSetSpeechRate(adjustSpeechRate(speechPrefs.rate, .05)),
								className: `min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 ${ghostBtnClass}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "radiogroup",
						"aria-label": "Speed presets",
						className: `max-h-[min(248px,calc(var(--vade-vv-height,100dvh)-160px))] overflow-y-auto overscroll-contain p-1.5 divide-y ${menuDivideClass}`,
						children: DESCENDING_SPEED_PRESETS.map((preset) => {
							const isSelected = Math.abs(speechPrefs.rate - preset) < .02;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "radio",
								"aria-checked": isSelected,
								"data-testid": `speech-rate-preset-${preset}`,
								onClick: () => {
									onSetSpeechRate(preset);
									closeMenus();
								},
								className: `min-h-[36px] w-full px-3.5 py-1.5 rounded-lg flex items-center justify-between gap-2 font-mono-num tabular-nums text-xs transition-colors whitespace-nowrap ${isSelected ? activeRowClass : ghostBtnClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatSpeechRate(preset) }), isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								})]
							}, preset);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `w-fit max-w-full overflow-x-auto vade-no-scrollbar flex items-center gap-0.5 sm:gap-1.5 px-1.5 py-1.5 sm:px-2 sm:py-1.5 rounded-xl ${surfaceClass} ${isEinkLight || isEinkDark ? "" : "vade-popover-in"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "pacer-mode-menu-btn",
							"aria-haspopup": "menu",
							"aria-expanded": openMenu === "mode",
							"aria-label": isSpeechMode ? "Mode: Listen (Read Aloud). Tap to switch mode" : "Mode: Follow (Visual Pace). Tap to switch mode",
							onClick: () => setOpenMenu((prev) => prev === "mode" ? "none" : "mode"),
							className: `h-9 min-h-[36px] min-w-[40px] px-2.5 py-1.5 flex items-center justify-center gap-1 rounded-lg transition-colors whitespace-nowrap shrink-0 ${openMenu === "mode" ? `border ${triggerOpenClass}` : subtleBtnClass}`,
							children: [isSpeechMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
								className: `w-3 h-3 opacity-70 transition-transform shrink-0 ${openMenu === "mode" ? "rotate-180" : ""}`,
								"aria-hidden": "true"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: `w-px h-5 mx-0.5 shrink-0 ${dividerClass}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-0 sm:gap-0.5 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-prev-sentence-btn" : "pacer-prev-sentence-btn",
									"aria-label": "Skip back one sentence",
									title: "Previous sentence",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepPrevSentence();
										else onStepPrevSentence();
									},
									disabled: atBookStart,
									className: `h-9 min-h-[36px] min-w-[32px] sm:min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsLeft, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-prev-word-btn" : "pacer-step-prev-btn",
									"aria-label": "Previous word",
									title: "Previous word",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepPrevWord();
										else onStepPrev();
									},
									disabled: atBookStart,
									className: `h-9 min-h-[36px] min-w-[32px] sm:min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}),
								isSpeechMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "speech-play-pause-btn",
									"aria-label": speechActive ? "Pause read aloud" : "Start read aloud",
									"aria-pressed": speechActive,
									onClick: () => {
										closeMenus();
										onToggleSpeechPlay();
									},
									className: `h-9 min-h-[36px] min-w-[40px] sm:min-w-[44px] mx-0.5 px-3 sm:px-3.5 py-1.5 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${playBtnClass}`,
									children: [speechStatus === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
										className: "w-4 h-4 animate-spin shrink-0",
										"aria-hidden": "true"
									}) : speechStatus === "playing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: speechStatus === "loading" ? "Loading" : speechStatus === "playing" ? "Pause" : "Listen"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "pacer-play-pause-btn",
									"aria-label": isPlaying ? "Pause word pacer" : "Play word pacer",
									"aria-pressed": isPlaying,
									onClick: () => {
										closeMenus();
										onTogglePlay();
									},
									className: `h-9 min-h-[36px] min-w-[40px] sm:min-w-[44px] mx-0.5 px-3 sm:px-3.5 py-1.5 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${playBtnClass}`,
									children: [isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: isPlaying ? "Pause" : "Read"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-next-word-btn" : "pacer-step-next-btn",
									"aria-label": "Next word",
									title: "Next word",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepNextWord();
										else onStepNext();
									},
									disabled: atBookEnd,
									className: `h-9 min-h-[36px] min-w-[32px] sm:min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-next-sentence-btn" : "pacer-next-sentence-btn",
									"aria-label": "Skip forward one sentence",
									title: "Next sentence",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepNextSentence();
										else onStepNextSentence();
									},
									disabled: atBookEnd,
									className: `h-9 min-h-[36px] min-w-[32px] sm:min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: `w-px h-5 mx-0.5 shrink-0 ${dividerClass}`
						}),
						isSpeechMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							ref: speedBtnRef,
							type: "button",
							"data-testid": "speech-rate-btn",
							"aria-haspopup": "dialog",
							"aria-expanded": openMenu === "speed",
							"aria-label": `Playback speed ${formattedRate}. Tap for speed menu`,
							onClick: () => setOpenMenu((prev) => prev === "speed" ? "none" : "speed"),
							className: `h-9 min-h-[36px] min-w-[44px] px-3 py-1.5 flex items-center justify-center gap-1 rounded-lg font-mono-num tabular-nums text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${openMenu === "speed" ? `border ${triggerOpenClass}` : subtleBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formattedRate }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
								className: `w-3 h-3 opacity-65 transition-transform shrink-0 ${openMenu === "speed" ? "rotate-180" : ""}`,
								"aria-hidden": "true"
							})]
						}), onOpenRuleComposer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "dock-add-speech-rule-btn",
							"aria-label": "Add pronunciation reading rule",
							title: "Add pronunciation rule",
							onClick: () => {
								closeMenus();
								onOpenRuleComposer();
							},
							className: `h-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors whitespace-nowrap shrink-0 ${subtleBtnClass}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							})
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `h-9 flex items-center rounded-lg overflow-hidden shrink-0 ${segmentTrackClass}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "pacer-wpm-down-btn",
									"aria-label": "Decrease reading speed",
									disabled: config.wpm <= 120,
									onClick: () => {
										closeMenus();
										onAdjustWpm(-25);
									},
									className: `h-full min-w-[28px] sm:min-w-[34px] px-1 flex items-center justify-center transition-colors disabled:opacity-30 shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "pacer-wpm-readout",
									className: "px-1 sm:px-2 flex flex-col items-center justify-center leading-none select-none shrink-0 min-w-[32px] sm:min-w-[40px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num tabular-nums text-[11px] sm:text-xs font-bold leading-none",
										children: config.wpm
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[8px] sm:text-[9px] font-medium uppercase tracking-wider opacity-65 leading-none mt-0.5",
										children: "WPM"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "pacer-wpm-up-btn",
									"aria-label": "Increase reading speed",
									disabled: config.wpm >= 600,
									onClick: () => {
										closeMenus();
										onAdjustWpm(25);
									},
									className: `h-full min-w-[28px] sm:min-w-[34px] px-1 flex items-center justify-center transition-colors disabled:opacity-30 shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "pacer-chunk-cycle-btn",
							"aria-label": `Words per step: ${config.chunkSize}. Tap to change`,
							onClick: () => {
								closeMenus();
								onCycleChunkSize();
							},
							className: `h-9 min-h-[36px] min-w-[38px] px-2.5 py-1.5 flex items-center justify-center rounded-lg font-mono-num tabular-nums text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${subtleBtnClass}`,
							children: chunkLabel[config.chunkSize]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "pacer-close-btn",
							"aria-label": "Turn off Follow & Listen dock",
							onClick: () => {
								closeMenus();
								onClose();
							},
							className: `h-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors shrink-0 ${ghostBtnClass}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						})
					]
				})
			]
		})]
	});
};
export { loadReadingRulerConfig as a, usePacerPageWordIndex as c, RULER_DIM_LABELS as i, ReaderFocusRuler as n, saveReadingRulerConfig as o, DEFAULT_READING_RULER_CONFIG as r, createPacerCursorStore as s, ReaderWordPacerDock as t };
