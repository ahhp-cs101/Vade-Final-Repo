// src/lib/speechPreferences.ts
var SPEECH_PREFERENCES_STORAGE_KEY = "vade_speech_preferences_v1";
var MIN_SPEECH_RATE = .6;
var MAX_SPEECH_RATE = 2.2;
var SPEECH_RATE_FINE_STEP = .05;
var SPEECH_RATE_OPTIONS = [
	.75,
	1,
	1.25,
	1.5,
	1.75,
	2
];
var FINE_SPEECH_RATE_PRESETS = [
	.6,
	.8,
	1,
	1.2,
	1.4,
	1.6,
	1.8,
	2
];
var MIN_SPEECH_PITCH = .7;
var MAX_SPEECH_PITCH = 1.5;
var SPEECH_PITCH_OPTIONS = [
	.8,
	.9,
	1,
	1.1,
	1.25,
	1.4
];
var DEFAULT_SPEECH_PREFERENCES = {
	voiceId: null,
	androidEnginePackage: null,
	rate: 1,
	pitch: 1,
	autoAdvancePages: true,
	autoReadReviewCards: false,
	expandClinicalNotation: true,
	dockMode: "pacer",
	customPronunciations: []
};
function clampSpeechRate(rate) {
	if (!Number.isFinite(rate)) return DEFAULT_SPEECH_PREFERENCES.rate;
	return Math.round(Math.min(MAX_SPEECH_RATE, Math.max(MIN_SPEECH_RATE, rate)) * 100) / 100;
}
function clampSpeechPitch(pitch) {
	if (!Number.isFinite(pitch)) return DEFAULT_SPEECH_PREFERENCES.pitch;
	return Math.round(Math.min(MAX_SPEECH_PITCH, Math.max(MIN_SPEECH_PITCH, pitch)) * 100) / 100;
}
function adjustSpeechRate(currentRate, delta) {
	const raw = clampSpeechRate(currentRate) + delta;
	return clampSpeechRate(Math.round(raw * 20) / 20);
}
function formatSpeechRate(rate) {
	const safe = clampSpeechRate(rate);
	if (Math.abs(safe * 10 - Math.round(safe * 10)) < .005) return `${safe.toFixed(1)}×`;
	return `${safe.toFixed(2)}×`;
}
function sanitizeCustomPronunciationRules(raw) {
	if (!Array.isArray(raw)) return [];
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (let i = 0; i < raw.length && out.length < 250; i++) {
		const item = raw[i];
		if (!item || typeof item !== "object") continue;
		const rec = item;
		const pattern = typeof rec.pattern === "string" ? rec.pattern.trim().slice(0, 80) : "";
		const spoken = typeof rec.spoken === "string" ? rec.spoken.trim().slice(0, 160) : "";
		if (!pattern || !spoken) continue;
		const matchCase = typeof rec.matchCase === "boolean" ? rec.matchCase : true;
		const wholeWord = typeof rec.wholeWord === "boolean" ? rec.wholeWord : true;
		const dedupeKey = `${matchCase ? pattern : pattern.toLowerCase()}::${wholeWord ? "1" : "0"}`;
		if (seen.has(dedupeKey)) continue;
		seen.add(dedupeKey);
		const id = typeof rec.id === "string" && rec.id.trim().length > 0 ? rec.id.trim().slice(0, 64) : `pron_${i}_${pattern.slice(0, 12).replace(/[^a-zA-Z0-9]/g, "")}`;
		out.push({
			id,
			pattern,
			spoken,
			matchCase,
			wholeWord
		});
	}
	return out;
}
function sanitizeSpeechPreferences(raw) {
	if (!raw || typeof raw !== "object") return {
		...DEFAULT_SPEECH_PREFERENCES,
		customPronunciations: []
	};
	const obj = raw;
	const voiceId = typeof obj.voiceId === "string" && obj.voiceId.trim().length > 0 ? obj.voiceId.trim().slice(0, 200) : null;
	const androidEnginePackage = typeof obj.androidEnginePackage === "string" && obj.androidEnginePackage.trim().length > 0 ? obj.androidEnginePackage.trim().slice(0, 200) : null;
	const dockMode = obj.dockMode === "speech" ? "speech" : "pacer";
	return {
		voiceId,
		androidEnginePackage,
		rate: typeof obj.rate === "number" ? clampSpeechRate(obj.rate) : DEFAULT_SPEECH_PREFERENCES.rate,
		pitch: typeof obj.pitch === "number" ? clampSpeechPitch(obj.pitch) : DEFAULT_SPEECH_PREFERENCES.pitch,
		autoAdvancePages: typeof obj.autoAdvancePages === "boolean" ? obj.autoAdvancePages : DEFAULT_SPEECH_PREFERENCES.autoAdvancePages,
		autoReadReviewCards: typeof obj.autoReadReviewCards === "boolean" ? obj.autoReadReviewCards : DEFAULT_SPEECH_PREFERENCES.autoReadReviewCards,
		expandClinicalNotation: typeof obj.expandClinicalNotation === "boolean" ? obj.expandClinicalNotation : DEFAULT_SPEECH_PREFERENCES.expandClinicalNotation,
		dockMode,
		customPronunciations: sanitizeCustomPronunciationRules(obj.customPronunciations)
	};
}
function loadSpeechPreferences(storage) {
	try {
		const raw = (storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.getItem(SPEECH_PREFERENCES_STORAGE_KEY);
		if (!raw) return {
			...DEFAULT_SPEECH_PREFERENCES,
			customPronunciations: []
		};
		return sanitizeSpeechPreferences(JSON.parse(raw));
	} catch {
		return {
			...DEFAULT_SPEECH_PREFERENCES,
			customPronunciations: []
		};
	}
}
function saveSpeechPreferences(prefs, storage) {
	const sanitized = sanitizeSpeechPreferences(prefs);
	try {
		(storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.setItem(SPEECH_PREFERENCES_STORAGE_KEY, JSON.stringify(sanitized));
	} catch {}
	return sanitized;
}
function mergeCustomPronunciationLists(existing, incoming) {
	return sanitizeCustomPronunciationRules([...incoming, ...existing]);
}
export { SPEECH_PITCH_OPTIONS as a, adjustSpeechRate as c, loadSpeechPreferences as d, mergeCustomPronunciationLists as f, MIN_SPEECH_RATE as i, clampSpeechRate as l, saveSpeechPreferences as m, FINE_SPEECH_RATE_PRESETS as n, SPEECH_RATE_FINE_STEP as o, sanitizeCustomPronunciationRules as p, MAX_SPEECH_RATE as r, SPEECH_RATE_OPTIONS as s, DEFAULT_SPEECH_PREFERENCES as t, formatSpeechRate as u };
