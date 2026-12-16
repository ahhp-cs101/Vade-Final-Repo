// src/lib/displayTheme.ts
var THEME_STORAGE_KEY = "vade_theme";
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
* enforces pure #000000/#FFFFFF high-contrast styling and zero animations/shadows.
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
export { getEinkHighlightStyle as a, isAnyEinkTheme as c, getDefaultReaderPaperMode as i, mapHardwareKeyToPageAction as l, evaluateEinkTapZone as n, getThemeHtmlClasses as o, getAppIconSrc as r, getThemeMetaColor as s, THEME_STORAGE_KEY as t, parseSavedDisplayTheme as u };
