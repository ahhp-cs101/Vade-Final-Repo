import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { X as Lock, Z as LockOpen, _ as SunMedium, b as SlidersHorizontal, gt as GripHorizontal, r as X } from "./ui-vendor-PWNKF627.js";
// src/lib/readingRuler.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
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
	const chromeCardClass = isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEink ? "bg-white text-black border-[1.5px] border-black" : isNight ? "bg-[#14191F]/95 text-[#E6ECF2] border border-[#2B3744] shadow-lg backdrop-blur-md" : "bg-white/95 text-slate-800 border border-slate-200/90 shadow-lg backdrop-blur-md";
	const clipFlushClass = isAbove ? "rounded-t-xl border-b-0" : "rounded-b-xl border-t-0";
	const activeChipClass = isEinkDark ? "bg-white text-black font-semibold" : isEink ? "bg-black text-white font-semibold" : isNight ? "bg-[#4DA897]/25 text-[#7CD0BF] font-semibold" : "bg-[#1E4D45]/12 text-[#1E4D45] font-semibold";
	const idleChipClass = isEinkDark ? "text-white hover:bg-white/15" : isEink ? "text-black hover:bg-black/10" : isNight ? "text-slate-300 hover:bg-white/10" : "text-slate-600 hover:bg-slate-100";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: overlayRef,
		"data-testid": "reader-focus-ruler",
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
				className: "pointer-events-none absolute left-0 right-0 top-0 will-change-transform",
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
						className: `pointer-events-auto min-h-[44px] min-w-[52px] flex justify-center touch-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E4D45] dark:focus-visible:outline-[#5EEAD4] ${isAbove ? "items-end" : "items-start"} ${config.locked ? "cursor-pointer" : isDragging ? "cursor-grabbing" : "cursor-grab"}`,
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
									className: `min-h-[40px] min-w-[38px] px-1.5 rounded-xl text-[11px] font-mono-num shrink-0 ${active ? activeChipClass : idleChipClass}`,
									children: [lineCount, "L"]
								}, lineCount);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "w-px h-5 mx-0.5 bg-current opacity-20 shrink-0"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-label": `Dim strength ${RULER_DIM_LABELS[config.dimLevel]}. Tap to cycle.`,
								"data-testid": "ruler-dim-cycle",
								onClick: () => onChangeConfig((prev) => ({
									...prev,
									dimLevel: cycleRulerDimLevel(prev.dimLevel)
								})),
								className: `min-h-[40px] px-2.5 rounded-xl inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 ${idleChipClass}`,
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
								className: `min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center shrink-0 ${config.locked ? activeChipClass : idleChipClass}`,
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
								className: `min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center shrink-0 ${idleChipClass}`,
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
						className: "sr-only focus:not-sr-only pointer-events-auto min-h-[38px] min-w-[38px] rounded-xl inline-flex items-center justify-center",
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
export { saveReadingRulerConfig as a, loadReadingRulerConfig as i, DEFAULT_READING_RULER_CONFIG as n, RULER_DIM_LABELS as r, ReaderFocusRuler as t };
