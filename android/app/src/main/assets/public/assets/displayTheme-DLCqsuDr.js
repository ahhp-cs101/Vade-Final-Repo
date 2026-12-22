// src/lib/displayTheme.ts
var THEME_STORAGE_KEY = "vade_theme";
var EINK_SMOOTH_MOTION_STORAGE_KEY = "vade_eink_smooth_motion";
var EINK_HARDWARE_UA_RE = /\b(boox|onyx|bigme|supernote|ratta|meebook|likebook|boyue|hisense|pocketbook|tolino|kobo|remarkable|dasung|inkpalm|moaan|ireader|hanvon|kindle|nook|ebook)\b/i;
/**
* Best-effort detection for dedicated Android/Linux E-Ink hardware readers.
* Standard LCD/OLED phones, tablets, and desktops return false.
*/
function isLikelyEinkHardware(userAgent) {
	const ua = userAgent !== void 0 ? userAgent : typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
	return EINK_HARDWARE_UA_RE.test(ua);
}
/**
* Resolves whether E-Ink modes should keep GPU-composited animations and smooth scrolling.
* Defaults to ON for standard LCD/OLED Android phones/tablets/desktops so UI stays fluid,
* and OFF on detected dedicated E-Ink hardware to prevent partial-refresh ghosting.
*/
function parseSavedEinkSmoothMotion(raw, userAgent) {
	if (raw === "true" || raw === "1") return true;
	if (raw === "false" || raw === "0") return false;
	return !isLikelyEinkHardware(userAgent);
}
function loadEinkSmoothMotion() {
	try {
		return parseSavedEinkSmoothMotion(typeof localStorage !== "undefined" ? localStorage.getItem(EINK_SMOOTH_MOTION_STORAGE_KEY) : null);
	} catch {
		return !isLikelyEinkHardware();
	}
}
function saveEinkSmoothMotion(enabled) {
	try {
		if (typeof localStorage !== "undefined") localStorage.setItem(EINK_SMOOTH_MOTION_STORAGE_KEY, enabled ? "true" : "false");
	} catch {}
}
/**
* True only when E-Ink mode is active AND strict zero-animation hardware mode is requested.
*/
function isStrictEinkMotion(theme, smoothMotion) {
	return isAnyEinkTheme(theme) && !smoothMotion;
}
/**
* Runtime DOM check for strict zero-animation E-Ink hardware mode (`html.eink-strict`).
*/
function isStrictEinkActiveInDom() {
	if (typeof document === "undefined") return false;
	return document.documentElement.classList.contains("eink-strict");
}
/**
* Safely parse persisted theme preference with graceful fallback to OS dark mode.
*/
function parseSavedDisplayTheme(raw, prefersDark) {
	if (raw === "light" || raw === "dark" || raw === "eink" || raw === "eink-dark") return raw;
	return prefersDark ? "dark" : "light";
}
/**
* Helper to check if a DisplayTheme or ReaderPaperMode is any E-Ink mode (Light or Dark).
*/
function isAnyEinkTheme(theme) {
	return theme === "eink" || theme === "eink-dark";
}
/**
* Computes HTML root classes so `.dark`, `.eink`, and `.eink-dark` behave deterministically.
* Note: `eink-dark` intentionally activates BOTH `.dark` and `.eink-dark` so all dark:*
* surface/text utilities apply universally without split-brain contrast, while `.eink-dark`
* enforces pure #000000/#FFFFFF high-contrast styling. Strict 0ms animation suppression is
* applied separately via `.eink-strict` so LCD/OLED devices remain silky smooth.
*/
function getThemeHtmlClasses(theme) {
	return {
		dark: theme === "dark" || theme === "eink-dark",
		eink: theme === "eink",
		einkDark: theme === "eink-dark"
	};
}
/**
* Browser / Android WebView status bar theme-color value for each display mode.
*/
function getThemeMetaColor(theme, md3MetaColor) {
	if (!isAnyEinkTheme(theme) && md3MetaColor) return md3MetaColor;
	switch (theme) {
		case "dark": return "#0B0E11";
		case "eink": return "#FFFFFF";
		case "eink-dark": return "#000000";
		default: return "#1E4D45";
	}
}
/**
* Resolves the custom Light / Dark app brand icon path for the active display mode.
*/
function getAppIconSrc(theme) {
	return theme === "dark" || theme === "eink-dark" ? "/vade-icon-dark.png" : "/vade-icon-light.png";
}
/**
* Maps global DisplayTheme to the initial PDF reader paper surface.
*/
function getDefaultReaderPaperMode(theme) {
	if (theme === "eink-dark") return "eink-dark";
	if (theme === "eink") return "eink";
	if (theme === "dark") return "night";
	return "paper";
}
/**
* Distinct 16-level grayscale shading steps calibrated for Carta E-Ink displays.
* - Light E-Ink uses `mix-blend-mode: multiply` over jet-black text on pure white paper.
* - Dark E-Ink uses `mix-blend-mode: screen` over crisp white text on pure black paper.
*/
function getEinkHighlightStyle(color, darkEink = false) {
	if (darkEink) switch (color) {
		case "amber": return {
			fill: "#4A4A4A",
			stroke: "#FFFFFF",
			opacity: .78,
			swatchBg: "#4A4A4A"
		};
		case "sage": return {
			fill: "#3E3E3E",
			stroke: "#E5E5E5",
			opacity: .78,
			swatchBg: "#3E3E3E"
		};
		case "slate": return {
			fill: "#575757",
			stroke: "#FFFFFF",
			opacity: .74,
			swatchBg: "#575757"
		};
		case "rose": return {
			fill: "#636363",
			stroke: "#FFFFFF",
			opacity: .72,
			swatchBg: "#636363"
		};
		case "violet": return {
			fill: "#4F4F4F",
			stroke: "#E5E5E5",
			opacity: .75,
			swatchBg: "#4F4F4F"
		};
		default: return {
			fill: "#444444",
			stroke: "#D4D4D4",
			opacity: .76,
			swatchBg: "#444444"
		};
	}
	switch (color) {
		case "amber": return {
			fill: "#D4D4D4",
			stroke: "#000000",
			opacity: .72,
			swatchBg: "#D4D4D4"
		};
		case "sage": return {
			fill: "#C2C2C2",
			stroke: "#171717",
			opacity: .72,
			swatchBg: "#C2C2C2"
		};
		case "slate": return {
			fill: "#B5B5B5",
			stroke: "#000000",
			opacity: .68,
			swatchBg: "#B5B5B5"
		};
		case "rose": return {
			fill: "#A3A3A3",
			stroke: "#000000",
			opacity: .62,
			swatchBg: "#A3A3A3"
		};
		case "violet": return {
			fill: "#BDBDBD",
			stroke: "#171717",
			opacity: .66,
			swatchBg: "#BDBDBD"
		};
		default: return {
			fill: "#CCCCCC",
			stroke: "#262626",
			opacity: .7,
			swatchBg: "#CCCCCC"
		};
	}
}
/**
* Zero-swipe tap-zone hit-testing for Android E-Ink readers (Boox, Bigme, Supernote).
* Left 22% turns to previous page, right 22% turns to next page, center toggles chrome.
*/
function evaluateEinkTapZone(xFraction, enabled) {
	if (!enabled || !Number.isFinite(xFraction)) return "center";
	if (xFraction <= .22) return "prev";
	if (xFraction >= .78) return "next";
	return "center";
}
/**
* Maps standard keyboard and Android E-Ink hardware page-turn buttons
* (Volume Up/Down, PageUp/PageDown, Arrow keys, Space) to discrete page turns.
*/
function mapHardwareKeyToPageAction(key) {
	switch (key) {
		case "ArrowRight":
		case "PageDown":
		case "AudioVolumeDown":
		case "VolumeDown":
		case " ": return "next";
		case "ArrowLeft":
		case "PageUp":
		case "AudioVolumeUp":
		case "VolumeUp": return "prev";
		default: return null;
	}
}
export { getEinkHighlightStyle as a, isAnyEinkTheme as c, loadEinkSmoothMotion as d, mapHardwareKeyToPageAction as f, getDefaultReaderPaperMode as i, isStrictEinkActiveInDom as l, saveEinkSmoothMotion as m, evaluateEinkTapZone as n, getThemeHtmlClasses as o, parseSavedDisplayTheme as p, getAppIconSrc as r, getThemeMetaColor as s, THEME_STORAGE_KEY as t, isStrictEinkMotion as u };
