// src/lib/noteAppearance.ts
var WORKSPACE_NOTE_APPEARANCE_KEY = "vade_workspace_note_appearance_v1";
var DEFAULT_NOTE_APPEARANCE = {
	fontPreset: "sans",
	fontSize: "standard",
	lineSpacing: "balanced",
	measure: "standard",
	cardStyle: "paper",
	accentTone: "theme"
};
var VALID_FONTS = /* @__PURE__ */ new Set([
	"sans",
	"serif",
	"mono"
]);
var VALID_SIZES = /* @__PURE__ */ new Set([
	"compact",
	"standard",
	"comfortable"
]);
var VALID_SPACINGS = /* @__PURE__ */ new Set([
	"tight",
	"balanced",
	"airy"
]);
var VALID_MEASURES = /* @__PURE__ */ new Set([
	"narrow",
	"standard",
	"wide"
]);
var VALID_CARD_STYLES = /* @__PURE__ */ new Set([
	"paper",
	"framed",
	"header_strip"
]);
var VALID_ACCENT_TONES = /* @__PURE__ */ new Set([
	"theme",
	"teal",
	"amber",
	"rose",
	"sky",
	"violet"
]);
function normalizeNoteAppearance(raw) {
	if (!raw) return { ...DEFAULT_NOTE_APPEARANCE };
	return {
		fontPreset: raw.fontPreset && VALID_FONTS.has(raw.fontPreset) ? raw.fontPreset : DEFAULT_NOTE_APPEARANCE.fontPreset,
		fontSize: raw.fontSize && VALID_SIZES.has(raw.fontSize) ? raw.fontSize : DEFAULT_NOTE_APPEARANCE.fontSize,
		lineSpacing: raw.lineSpacing && VALID_SPACINGS.has(raw.lineSpacing) ? raw.lineSpacing : DEFAULT_NOTE_APPEARANCE.lineSpacing,
		measure: raw.measure && VALID_MEASURES.has(raw.measure) ? raw.measure : DEFAULT_NOTE_APPEARANCE.measure,
		cardStyle: raw.cardStyle && VALID_CARD_STYLES.has(raw.cardStyle) ? raw.cardStyle : DEFAULT_NOTE_APPEARANCE.cardStyle,
		accentTone: raw.accentTone && VALID_ACCENT_TONES.has(raw.accentTone) ? raw.accentTone : DEFAULT_NOTE_APPEARANCE.accentTone
	};
}
function loadWorkspaceNoteAppearance() {
	try {
		if (typeof localStorage === "undefined") return { ...DEFAULT_NOTE_APPEARANCE };
		const raw = localStorage.getItem(WORKSPACE_NOTE_APPEARANCE_KEY);
		if (!raw) return { ...DEFAULT_NOTE_APPEARANCE };
		return normalizeNoteAppearance(JSON.parse(raw));
	} catch {
		return { ...DEFAULT_NOTE_APPEARANCE };
	}
}
function saveWorkspaceNoteAppearance(next) {
	const normalized = normalizeNoteAppearance(next);
	try {
		if (typeof localStorage !== "undefined") localStorage.setItem(WORKSPACE_NOTE_APPEARANCE_KEY, JSON.stringify(normalized));
	} catch {}
	return normalized;
}
function resolveEffectiveNoteAppearance(noteAppearance, workspaceDefault) {
	const base = workspaceDefault ? normalizeNoteAppearance(workspaceDefault) : loadWorkspaceNoteAppearance();
	if (!noteAppearance) return base;
	return normalizeNoteAppearance({
		...base,
		...noteAppearance
	});
}
var NOTE_FONT_OPTIONS = [
	{
		id: "sans",
		label: "Clinical Sans",
		previewText: "Aa"
	},
	{
		id: "serif",
		label: "Editorial Serif",
		previewText: "Aa"
	},
	{
		id: "mono",
		label: "Structured Mono",
		previewText: "Aa"
	}
];
var NOTE_SIZE_OPTIONS = [
	{
		id: "compact",
		label: "Compact",
		px: 13.5
	},
	{
		id: "standard",
		label: "Standard",
		px: 15
	},
	{
		id: "comfortable",
		label: "Large",
		px: 16.5
	}
];
var NOTE_SPACING_OPTIONS = [
	{
		id: "tight",
		label: "Snug",
		lineHeight: 1.48
	},
	{
		id: "balanced",
		label: "Balanced",
		lineHeight: 1.66
	},
	{
		id: "airy",
		label: "Airy",
		lineHeight: 1.85
	}
];
var NOTE_MEASURE_OPTIONS = [
	{
		id: "narrow",
		label: "Focused",
		maxWidthClass: "max-w-[56ch]"
	},
	{
		id: "standard",
		label: "Standard",
		maxWidthClass: "max-w-[70ch]"
	},
	{
		id: "wide",
		label: "Wide",
		maxWidthClass: "max-w-none"
	}
];
var NOTE_CARD_STYLE_OPTIONS = [
	{
		id: "paper",
		label: "Open Paper",
		desc: "Clean borderless reading flow"
	},
	{
		id: "framed",
		label: "Editorial Card",
		desc: "Hairline border with padded paper surface"
	},
	{
		id: "header_strip",
		label: "Accent Header",
		desc: "Tinted top strip & framed study card"
	}
];
var NOTE_ACCENT_TONES = [
	{
		id: "theme",
		label: "Theme",
		swatchClass: "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white",
		headerBandClass: "bg-[var(--vade-accent-soft)] border-b border-[var(--vade-accent-border)] text-[var(--vade-accent-text)] eink:bg-neutral-100 eink:border-black eink:text-black eink-dark:bg-neutral-900 eink-dark:border-white eink-dark:text-white",
		frameBorderClass: "border-[var(--vade-border)] eink:border-black eink-dark:border-white"
	},
	{
		id: "teal",
		label: "Clinical Teal",
		swatchClass: "bg-teal-600 dark:bg-teal-400 eink:bg-black eink-dark:bg-white",
		headerBandClass: "bg-teal-50/85 dark:bg-teal-950/35 border-b border-teal-200/80 dark:border-teal-800/55 text-teal-900 dark:text-teal-200 eink:bg-neutral-100 eink:border-black eink:text-black eink-dark:bg-neutral-900 eink-dark:border-white eink-dark:text-white",
		frameBorderClass: "border-teal-200/80 dark:border-teal-800/50 eink:border-black eink-dark:border-white"
	},
	{
		id: "amber",
		label: "Warm Amber",
		swatchClass: "bg-amber-500 dark:bg-amber-400 eink:bg-black eink-dark:bg-white",
		headerBandClass: "bg-amber-50/90 dark:bg-amber-950/35 border-b border-amber-200/85 dark:border-amber-800/55 text-amber-900 dark:text-amber-200 eink:bg-neutral-100 eink:border-black eink:text-black eink-dark:bg-neutral-900 eink-dark:border-white eink-dark:text-white",
		frameBorderClass: "border-amber-200/85 dark:border-amber-800/50 eink:border-black eink-dark:border-white"
	},
	{
		id: "rose",
		label: "Alert Rose",
		swatchClass: "bg-rose-500 dark:bg-rose-400 eink:bg-black eink-dark:bg-white",
		headerBandClass: "bg-rose-50/85 dark:bg-rose-950/35 border-b border-rose-200/85 dark:border-rose-800/55 text-rose-900 dark:text-rose-200 eink:bg-neutral-100 eink:border-black eink:text-black eink-dark:bg-neutral-900 eink-dark:border-white eink-dark:text-white",
		frameBorderClass: "border-rose-200/85 dark:border-rose-800/50 eink:border-black eink-dark:border-white"
	},
	{
		id: "sky",
		label: "Diagnostic Sky",
		swatchClass: "bg-sky-500 dark:bg-sky-400 eink:bg-black eink-dark:bg-white",
		headerBandClass: "bg-sky-50/85 dark:bg-sky-950/35 border-b border-sky-200/85 dark:border-sky-800/55 text-sky-900 dark:text-sky-200 eink:bg-neutral-100 eink:border-black eink:text-black eink-dark:bg-neutral-900 eink-dark:border-white eink-dark:text-white",
		frameBorderClass: "border-sky-200/85 dark:border-sky-800/50 eink:border-black eink-dark:border-white"
	},
	{
		id: "violet",
		label: "Scholar Violet",
		swatchClass: "bg-violet-500 dark:bg-violet-400 eink:bg-black eink-dark:bg-white",
		headerBandClass: "bg-violet-50/85 dark:bg-violet-950/35 border-b border-violet-200/85 dark:border-violet-800/55 text-violet-900 dark:text-violet-200 eink:bg-neutral-100 eink:border-black eink:text-black eink-dark:bg-neutral-900 eink-dark:border-white eink-dark:text-white",
		frameBorderClass: "border-violet-200/85 dark:border-violet-800/50 eink:border-black eink-dark:border-white"
	}
];
function getNoteStyledCanvasPresentation(appearance, compact = false) {
	const fontClass = appearance.fontPreset === "serif" ? "[font-family:var(--font-display)]" : appearance.fontPreset === "mono" ? "[font-family:var(--font-mono)]" : "[font-family:var(--font-sans)]";
	const basePx = NOTE_SIZE_OPTIONS.find((o) => o.id === appearance.fontSize)?.px ?? 15;
	const adjustedPx = compact ? Math.max(12, basePx - 1.5) : basePx;
	const lineHeight = NOTE_SPACING_OPTIONS.find((o) => o.id === appearance.lineSpacing)?.lineHeight ?? 1.66;
	const measureClass = NOTE_MEASURE_OPTIONS.find((o) => o.id === appearance.measure)?.maxWidthClass ?? "max-w-[70ch]";
	const toneMeta = NOTE_ACCENT_TONES.find((t) => t.id === appearance.accentTone) ?? NOTE_ACCENT_TONES[0];
	const isCardFramed = appearance.cardStyle === "framed" || appearance.cardStyle === "header_strip";
	const hasHeaderStrip = appearance.cardStyle === "header_strip";
	const cardFrameClass = isCardFramed ? `rounded-2xl border ${toneMeta.frameBorderClass} bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black overflow-hidden` : "";
	return {
		measureClass,
		fontClass,
		typographyStyle: {
			fontSize: `${adjustedPx}px`,
			lineHeight
		},
		isCardFramed,
		hasHeaderStrip,
		cardFrameClass,
		headerBandClass: toneMeta.headerBandClass
	};
}
var CALLOUT_VISUAL_PRESETS = [
	{
		id: "clinical",
		label: "Clinical Pearl",
		defaultHeading: "Clinical Pearl",
		shortDesc: "High-yield diagnostic or bedside rule",
		swatchClass: "bg-teal-500 dark:bg-teal-400",
		cardPreviewClass: "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
	},
	{
		id: "note",
		label: "Note",
		defaultHeading: "Clinical Note",
		shortDesc: "Neutral context or reference detail",
		swatchClass: "bg-slate-500 dark:bg-slate-400",
		cardPreviewClass: "border-slate-200/90 dark:border-[#293542] bg-slate-50/85 dark:bg-[#11171F]/85 eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
	},
	{
		id: "tip",
		label: "Bedside Tip",
		defaultHeading: "Bedside Tip",
		shortDesc: "Practical technique or heuristic",
		swatchClass: "bg-emerald-500 dark:bg-emerald-400",
		cardPreviewClass: "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
	},
	{
		id: "warning",
		label: "Safety Warning",
		defaultHeading: "Safety Warning",
		shortDesc: "Contraindication, toxicity, or hazard",
		swatchClass: "bg-amber-500 dark:bg-amber-400",
		cardPreviewClass: "border-amber-300/85 dark:border-amber-700/55 bg-amber-50/75 dark:bg-amber-950/25 eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-amber-900 dark:text-amber-300 eink:text-black eink-dark:text-white"
	},
	{
		id: "question",
		label: "Check Yourself",
		defaultHeading: "Check Yourself",
		shortDesc: "Active recall prompt or board question",
		swatchClass: "bg-amber-400 dark:bg-amber-300",
		cardPreviewClass: "border-amber-300/85 dark:border-amber-700/55 bg-amber-50/75 dark:bg-amber-950/25 eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-amber-900 dark:text-amber-300 eink:text-black eink-dark:text-white"
	},
	{
		id: "failure",
		label: "Common Pitfall",
		defaultHeading: "Common Pitfall",
		shortDesc: "Classic trap or management error",
		swatchClass: "bg-rose-500 dark:bg-rose-400",
		cardPreviewClass: "border-rose-300/85 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/25 eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-rose-800 dark:text-rose-300 eink:text-black eink-dark:text-white"
	},
	{
		id: "abstract",
		label: "Summary",
		defaultHeading: "Key Summary",
		shortDesc: "Concise TL;DR or core takeaway",
		swatchClass: "bg-cyan-500 dark:bg-cyan-400",
		cardPreviewClass: "border-cyan-300/80 dark:border-cyan-800/55 bg-cyan-50/70 dark:bg-cyan-950/25 eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-cyan-800 dark:text-cyan-300 eink:text-black eink-dark:text-white"
	},
	{
		id: "success",
		label: "Goal / Target",
		defaultHeading: "Clinical Target",
		shortDesc: "Goal endpoint or extubation criteria",
		swatchClass: "bg-emerald-600 dark:bg-emerald-400",
		cardPreviewClass: "border-emerald-300/80 dark:border-emerald-700/50 bg-emerald-50/75 dark:bg-emerald-950/25 eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-emerald-800 dark:text-emerald-300 eink:text-black eink-dark:text-white"
	},
	{
		id: "example",
		label: "Case / Example",
		defaultHeading: "Worked Example",
		shortDesc: "Bedside scenario or calculation step",
		swatchClass: "bg-violet-500 dark:bg-violet-400",
		cardPreviewClass: "border-violet-300/80 dark:border-violet-800/55 bg-violet-50/65 dark:bg-violet-950/25 eink:border-black eink:bg-white eink-dark:border-white eink-dark:bg-black",
		titleClass: "text-violet-800 dark:text-violet-300 eink:text-black eink-dark:text-white"
	}
];
function buildCalloutMarkdown(options) {
	const preset = CALLOUT_VISUAL_PRESETS.find((p) => p.id === options.calloutType) ?? CALLOUT_VISUAL_PRESETS[0];
	const foldMarker = options.fold === "open" ? "+" : options.fold === "closed" ? "-" : "";
	const cleanTitle = (options.title ?? "").trim() || preset.defaultHeading;
	const bodyLines = (options.body ?? "").split(/\r?\n/).map((line) => `> ${line}`);
	if (bodyLines.length === 0 || bodyLines.length === 1 && bodyLines[0] === "> ") bodyLines[0] = "> ";
	return [`> [!${preset.id}]${foldMarker} ${cleanTitle}`, ...bodyLines].join("\n");
}
export { NOTE_FONT_OPTIONS as a, NOTE_SPACING_OPTIONS as c, loadWorkspaceNoteAppearance as d, normalizeNoteAppearance as f, NOTE_CARD_STYLE_OPTIONS as i, buildCalloutMarkdown as l, saveWorkspaceNoteAppearance as m, DEFAULT_NOTE_APPEARANCE as n, NOTE_MEASURE_OPTIONS as o, resolveEffectiveNoteAppearance as p, NOTE_ACCENT_TONES as r, NOTE_SIZE_OPTIONS as s, CALLOUT_VISUAL_PRESETS as t, getNoteStyledCanvasPresentation as u };
