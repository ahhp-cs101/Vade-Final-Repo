// src/lib/ergonomicsPreferences.ts
var UI_TEXT_SCALE_KEY = "vade_ui_text_scale_v1";
var READER_HANDEDNESS_KEY = "vade_reader_handedness_v1";
var UI_TEXT_SCALE_OPTIONS = [
	{
		id: "standard",
		label: "Standard",
		percent: 100,
		description: "Balanced clinical density"
	},
	{
		id: "comfortable",
		label: "Comfortable",
		percent: 106,
		description: "Easier scanning on phones & E-Ink"
	},
	{
		id: "large",
		label: "Large",
		percent: 113,
		description: "High-legibility text & spacing"
	}
];
function normalizeUiTextScale(raw) {
	if (raw === "comfortable" || raw === "large" || raw === "standard") return raw;
	return "standard";
}
function normalizeReaderHandedness(raw) {
	if (raw === "left" || raw === "right") return raw;
	return "right";
}
function loadUiTextScale() {
	try {
		if (typeof window === "undefined" || !window.localStorage) return "standard";
		return normalizeUiTextScale(window.localStorage.getItem(UI_TEXT_SCALE_KEY));
	} catch {
		return "standard";
	}
}
function saveUiTextScale(scale) {
	try {
		if (typeof window === "undefined" || !window.localStorage) return;
		window.localStorage.setItem(UI_TEXT_SCALE_KEY, normalizeUiTextScale(scale));
	} catch {}
}
function applyUiTextScaleToDocument(scale) {
	if (typeof document === "undefined") return;
	const normalized = normalizeUiTextScale(scale);
	document.documentElement.dataset.uiScale = normalized;
}
function loadReaderHandedness() {
	try {
		if (typeof window === "undefined" || !window.localStorage) return "right";
		return normalizeReaderHandedness(window.localStorage.getItem(READER_HANDEDNESS_KEY));
	} catch {
		return "right";
	}
}
function saveReaderHandedness(handedness) {
	try {
		if (typeof window === "undefined" || !window.localStorage) return;
		window.localStorage.setItem(READER_HANDEDNESS_KEY, normalizeReaderHandedness(handedness));
	} catch {}
}
/**
* Maps a keyboard press during an active Spaced Recall session to an action.
* Returns null whenever typing in an input, using browser shortcuts, or when
* the key is not valid for the current reveal state.
*/
function resolveReviewShortcutAction(key, ctx) {
	if (ctx.isTypingInInput) return null;
	if (ctx.canUndo && (ctx.isUndoChord || !ctx.hasModifierKey && (key === "z" || key === "Z"))) return { type: "undo" };
	if (!ctx.hasActiveCard || ctx.hasModifierKey) return null;
	if (!ctx.revealed) {
		if (key === " " || key === "Enter") return { type: "reveal" };
		if ((key === "s" || key === "S") && ctx.hasSourcePage) return { type: "open_source" };
		return null;
	}
	switch (key) {
		case "1": return {
			type: "grade",
			rating: "again"
		};
		case "2": return {
			type: "grade",
			rating: "hard"
		};
		case "3": return {
			type: "grade",
			rating: "good"
		};
		case "4": return {
			type: "grade",
			rating: "easy"
		};
		case "s":
		case "S": return ctx.hasSourcePage ? { type: "open_source" } : null;
		default: return null;
	}
}
function isEditableEventTarget(target) {
	if (!target || typeof target !== "object") return false;
	const el = target;
	if (el.isContentEditable) return true;
	const tag = (el.tagName ?? "").toUpperCase();
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}
export { loadUiTextScale as a, saveUiTextScale as c, loadReaderHandedness as i, applyUiTextScaleToDocument as n, resolveReviewShortcutAction as o, isEditableEventTarget as r, saveReaderHandedness as s, UI_TEXT_SCALE_OPTIONS as t };
