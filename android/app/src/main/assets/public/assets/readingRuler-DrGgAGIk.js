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
export { cycleRulerDimLevel as a, nudgeRulerCenterRatio as c, computeRulerWindowHeightPx as i, saveReadingRulerConfig as l, RULER_DIM_LABELS as n, getRulerThemePalette as o, computeRulerBounds as r, loadReadingRulerConfig as s, DEFAULT_READING_RULER_CONFIG as t };
