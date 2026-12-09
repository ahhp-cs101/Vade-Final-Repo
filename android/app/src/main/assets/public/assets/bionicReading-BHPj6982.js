// src/lib/bionicReading.ts
var BIONIC_READING_STORAGE_KEY = "vade_bionic_reading_v1";
var WORD_PACER_STORAGE_KEY = "vade_word_pacer_v1";
var BIONIC_STRENGTH_LABELS = {
	subtle: "Subtle",
	balanced: "Balanced",
	strong: "Strong"
};
var DEFAULT_BIONIC_CONFIG = {
	enabled: false,
	strength: "balanced",
	dimSuffix: true
};
var DEFAULT_WORD_PACER_CONFIG = {
	enabled: false,
	wpm: 260,
	chunkSize: 1,
	punctuationPauses: true
};
var READABLE_CHAR_RE = /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF]/;
var LEADING_PUNCT_RE = /^[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF]+/;
var TRAILING_PUNCT_RE = /[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF]+$/;
var SENTENCE_END_RE = /[.!?]["'”’)\]]*$/;
var CLAUSE_END_RE = /[,;:—–]["')\]]*$/;
function clampPacerWpm(wpm) {
	if (!Number.isFinite(wpm)) return 260;
	return Math.round(Math.min(600, Math.max(120, wpm)));
}
function sanitizeBionicConfig(raw) {
	if (!raw || typeof raw !== "object") return { ...DEFAULT_BIONIC_CONFIG };
	const obj = raw;
	const strength = obj.strength === "subtle" || obj.strength === "balanced" || obj.strength === "strong" ? obj.strength : DEFAULT_BIONIC_CONFIG.strength;
	return {
		enabled: typeof obj.enabled === "boolean" ? obj.enabled : DEFAULT_BIONIC_CONFIG.enabled,
		strength,
		dimSuffix: typeof obj.dimSuffix === "boolean" ? obj.dimSuffix : DEFAULT_BIONIC_CONFIG.dimSuffix
	};
}
function sanitizeWordPacerConfig(raw) {
	if (!raw || typeof raw !== "object") return { ...DEFAULT_WORD_PACER_CONFIG };
	const obj = raw;
	const chunkSize = obj.chunkSize === 1 || obj.chunkSize === 2 || obj.chunkSize === 3 ? obj.chunkSize : DEFAULT_WORD_PACER_CONFIG.chunkSize;
	const wpm = typeof obj.wpm === "number" ? clampPacerWpm(obj.wpm) : DEFAULT_WORD_PACER_CONFIG.wpm;
	return {
		enabled: typeof obj.enabled === "boolean" ? obj.enabled : DEFAULT_WORD_PACER_CONFIG.enabled,
		wpm,
		chunkSize,
		punctuationPauses: typeof obj.punctuationPauses === "boolean" ? obj.punctuationPauses : DEFAULT_WORD_PACER_CONFIG.punctuationPauses
	};
}
function loadBionicConfig(storage) {
	try {
		const raw = (storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.getItem(BIONIC_READING_STORAGE_KEY);
		if (!raw) return { ...DEFAULT_BIONIC_CONFIG };
		return sanitizeBionicConfig(JSON.parse(raw));
	} catch {
		return { ...DEFAULT_BIONIC_CONFIG };
	}
}
function saveBionicConfig(config, storage) {
	try {
		(storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.setItem(BIONIC_READING_STORAGE_KEY, JSON.stringify(sanitizeBionicConfig(config)));
	} catch {}
}
function loadWordPacerConfig(storage) {
	try {
		const raw = (storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.getItem(WORD_PACER_STORAGE_KEY);
		if (!raw) return { ...DEFAULT_WORD_PACER_CONFIG };
		return sanitizeWordPacerConfig(JSON.parse(raw));
	} catch {
		return { ...DEFAULT_WORD_PACER_CONFIG };
	}
}
function saveWordPacerConfig(config, storage) {
	try {
		(storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.setItem(WORD_PACER_STORAGE_KEY, JSON.stringify(sanitizeWordPacerConfig(config)));
	} catch {}
}
/**
* True when a non-whitespace token carries alphanumeric or Greek clinical text
* rather than standalone punctuation (e.g. "—", "•", "|").
*/
function isReadableWordToken(token) {
	return Boolean(token) && READABLE_CHAR_RE.test(token);
}
/**
* Deterministic Bionic fixation stem length tuned for clinical readability.
*/
function computeFixationLength(coreLength, strength) {
	if (coreLength <= 0) return 0;
	if (coreLength === 1) return strength === "subtle" ? 0 : 1;
	if (strength === "subtle") {
		if (coreLength <= 3) return 1;
		if (coreLength <= 6) return 2;
		if (coreLength <= 9) return 3;
		return Math.min(coreLength - 1, Math.max(3, Math.round(coreLength * .34)));
	}
	if (strength === "strong") {
		if (coreLength <= 2) return 1;
		if (coreLength === 3) return 2;
		if (coreLength <= 5) return 3;
		if (coreLength <= 7) return 4;
		return Math.min(coreLength - 1, Math.ceil(coreLength * .58));
	}
	if (coreLength <= 2) return 1;
	if (coreLength <= 4) return 2;
	if (coreLength <= 7) return 3;
	if (coreLength <= 9) return 4;
	return Math.min(coreLength - 1, Math.max(4, Math.round(coreLength * .45)));
}
/**
* Splits a single word token into leading punctuation, hyphen/slash-aware
* fixation prefix/suffix segments, and trailing punctuation.
*/
function computeBionicSplit(word, strength) {
	if (!word || !isReadableWordToken(word)) return {
		leading: word,
		segments: [],
		trailing: "",
		isReadable: false
	};
	const leadingMatch = word.match(LEADING_PUNCT_RE);
	const leading = leadingMatch ? leadingMatch[0] : "";
	const withoutLeading = leading ? word.slice(leading.length) : word;
	const trailingMatch = withoutLeading.match(TRAILING_PUNCT_RE);
	const trailing = trailingMatch ? trailingMatch[0] : "";
	const core = trailing ? withoutLeading.slice(0, withoutLeading.length - trailing.length) : withoutLeading;
	if (!core) return {
		leading: word,
		segments: [],
		trailing: "",
		isReadable: false
	};
	const parts = core.split(/([-–/])/);
	const segments = [];
	for (let i = 0; i < parts.length; i += 2) {
		const sub = parts[i] ?? "";
		const sep = parts[i + 1] ?? "";
		const fixLen = computeFixationLength(sub.length, strength);
		segments.push({
			prefix: sub.slice(0, fixLen),
			suffix: sub.slice(fixLen),
			sep
		});
	}
	return {
		leading,
		segments,
		trailing,
		isReadable: true
	};
}
/**
* Splits a text run cleanly into alternating whitespace and non-whitespace tokens
* while preserving exact character order.
*/
function splitTextIntoWordTokens(text) {
	if (!text) return [];
	const matches = text.match(/\S+|\s+/g);
	if (!matches) return [];
	return matches.map((part) => {
		const isSpace = /^\s+$/.test(part);
		return {
			text: part,
			isSpace,
			isReadable: !isSpace && isReadableWordToken(part)
		};
	});
}
/**
* True when a token represents genuine page body content rather than standalone
* punctuation or running margin chrome (headers, footers, page numbers, watermarks).
*/
function isPacerBodyWord(token) {
	return token.isBodyContent !== false && isReadableWordToken(token.text);
}
/**
* Finds the first readable body content word index on a page, or null if scanned / margin-only.
*/
function findFirstReadableWordIndex(tokens) {
	for (let i = 0; i < tokens.length; i++) if (isPacerBodyWord(tokens[i])) return i;
	return null;
}
/**
* Resolves up to `chunkSize` readable body words starting at `startIndex`.
* If `startIndex` explicitly targets a filtered margin word via manual tap override,
* returns `[safeStart]` so the user sees immediate visual glow feedback there.
*/
function resolveReadableWordRange(tokens, startIndex, chunkSize) {
	if (tokens.length === 0) return [];
	const safeStart = Math.max(0, Math.min(tokens.length - 1, Math.round(startIndex)));
	if (tokens[safeStart].isBodyContent === false && isReadableWordToken(tokens[safeStart].text)) return [safeStart];
	const out = [];
	for (let i = safeStart; i < tokens.length && out.length < chunkSize; i++) if (isPacerBodyWord(tokens[i])) out.push(i);
	return out;
}
/**
* Computes the next readable body chunk start index in forward (+1) or backward (-1)
* reading order, skipping non-readable punctuation and filtered margin chrome and
* returning `null` when crossing a page boundary.
*/
function findNextReadableWordIndex(tokens, currentStartIndex, direction, chunkSize) {
	if (tokens.length === 0) return null;
	if (direction === 1) {
		const clampedCur = Math.max(0, Math.min(tokens.length - 1, Math.round(currentStartIndex)));
		const curChunk = tokens[clampedCur]?.isBodyContent === false ? [clampedCur] : resolveReadableWordRange(tokens, clampedCur, chunkSize);
		const searchFrom = curChunk.length > 0 ? curChunk[curChunk.length - 1] + 1 : Math.max(0, clampedCur + 1);
		for (let i = searchFrom; i < tokens.length; i++) if (isPacerBodyWord(tokens[i])) return i;
		return null;
	}
	const clampedStart = Math.min(tokens.length, Math.max(0, currentStartIndex));
	const collected = [];
	for (let i = clampedStart - 1; i >= 0 && collected.length < chunkSize; i--) if (isPacerBodyWord(tokens[i])) collected.push(i);
	if (collected.length === 0) return null;
	return collected[collected.length - 1];
}
/**
* Resolves the starting index of the final body chunk on a page (used when stepping
* backward onto the previous page).
*/
function findLastReadableChunkStartIndex(tokens, chunkSize) {
	if (tokens.length === 0) return null;
	const collected = [];
	for (let i = tokens.length - 1; i >= 0 && collected.length < chunkSize; i--) if (isPacerBodyWord(tokens[i])) collected.push(i);
	if (collected.length === 0) return null;
	return collected[collected.length - 1];
}
function collectSentenceStartIndices(tokens) {
	const starts = [];
	let expectStart = true;
	for (let i = 0; i < tokens.length; i++) {
		if (!isPacerBodyWord(tokens[i])) continue;
		if (expectStart) {
			starts.push(i);
			expectStart = false;
		}
		if (SENTENCE_END_RE.test(tokens[i].text.trim())) expectStart = true;
	}
	return starts;
}
/**
* Finds the starting word index of the last sentence on a page, or null when empty.
*/
function findLastSentenceStartWordIndex(tokens) {
	const starts = collectSentenceStartIndices(tokens);
	return starts.length > 0 ? starts[starts.length - 1] : null;
}
/**
* Jumps forward (+1) or backward (-1) by one whole sentence boundary on a page,
* returning `null` when crossing past the first or final sentence on the page.
*/
function findNextSentenceStartWordIndex(tokens, currentWordIndex, direction) {
	const starts = collectSentenceStartIndices(tokens);
	if (starts.length === 0) return null;
	if (currentWordIndex === null) return direction === 1 ? starts[0] : starts[starts.length - 1];
	if (direction === 1) {
		for (let i = 0; i < starts.length; i++) if (starts[i] > currentWordIndex) return starts[i];
		return null;
	}
	let activeSentencePos = -1;
	for (let i = 0; i < starts.length; i++) if (starts[i] <= currentWordIndex) activeSentencePos = i;
	else break;
	if (activeSentencePos <= 0) return null;
	return starts[activeSentencePos - 1];
}
/**
* Computes natural adaptive dwell duration (ms) for an active chunk of words
* at the target WPM, giving subtle breathing room at clauses, sentence boundaries,
* and long pharmacological/clinical terms.
*/
function computePacerChunkDwellMs(wordsChunk, wpm, punctuationPauses) {
	const wordMs = 6e4 / clampPacerWpm(wpm);
	let multiplier = Math.max(1, wordsChunk.length);
	if (punctuationPauses && wordsChunk.length > 0) {
		let longWordBonus = 0;
		for (const raw of wordsChunk) if (raw.replace(/[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF]/g, "").length >= 10) longWordBonus += .16;
		multiplier += Math.min(.45, longWordBonus);
		const lastWord = wordsChunk[wordsChunk.length - 1].trim();
		if (SENTENCE_END_RE.test(lastWord)) multiplier += .65;
		else if (CLAUSE_END_RE.test(lastWord)) multiplier += .28;
	}
	return Math.max(45, Math.round(wordMs * multiplier));
}
/**
* Returns theme-accurate Word Glow visual styling across Daylight, Night Call,
* E-Ink Light, and E-Ink Dark (high-contrast border frame with zero blur on E-Ink).
*/
function getWordGlowThemeSpec(paperMode) {
	if (paperMode === "eink") return {
		fillRgba: "rgba(0, 0, 0, 0.12)",
		strokeColor: "#000000",
		strokeWidthPx: 2,
		shadowCss: "none",
		isEink: true
	};
	if (paperMode === "eink-dark") return {
		fillRgba: "rgba(255, 255, 255, 0.20)",
		strokeColor: "#FFFFFF",
		strokeWidthPx: 2,
		shadowCss: "none",
		isEink: true
	};
	if (paperMode === "night") return {
		fillRgba: "rgba(102, 191, 175, 0.28)",
		strokeColor: "rgba(124, 208, 191, 0.85)",
		strokeWidthPx: 1.5,
		shadowCss: "drop-shadow(0 0 8px rgba(102, 191, 175, 0.72)) drop-shadow(0 0 3px rgba(124, 208, 191, 0.5))",
		isEink: false
	};
	return {
		fillRgba: "rgba(77, 168, 151, 0.24)",
		strokeColor: "rgba(30, 77, 69, 0.72)",
		strokeWidthPx: 1.4,
		shadowCss: "drop-shadow(0 0 7px rgba(77, 168, 151, 0.62)) drop-shadow(0 0 2px rgba(30, 77, 69, 0.35))",
		isEink: false
	};
}
function estimateBionicCharWeight(ch) {
	if (ch === " " || ch === "\xA0") return .28;
	if (ch === "i" || ch === "l" || ch === "I" || ch === "." || ch === "," || ch === ":" || ch === ";" || ch === "'" || ch === "!" || ch === "|") return .3;
	if (ch === "f" || ch === "j" || ch === "r" || ch === "t" || ch === "(" || ch === ")" || ch === "[" || ch === "]" || ch === "-" || ch === "/") return .38;
	if (ch === "m" || ch === "w") return .8;
	if (ch === "M" || ch === "W" || ch === "—" || ch === "%") return .92;
	if (ch >= "A" && ch <= "Z") return .72;
	return .52;
}
/**
* Computes proportional PDF user-space bounding rectangles for Bionic word stems
* and optional softened word endings across every readable word on a PDF page.
* Exempt word indices (e.g. active Word Glow chunk) skip suffix softening so
* the illuminated phrase always stays at full crispness.
*/
function computePdfWordsBionicGeometry(words, strength, dimSuffix, exemptIndices) {
	if (words.length === 0) return {
		stemRects: [],
		suffixRects: []
	};
	const stemRects = [];
	const suffixRects = [];
	for (let wordIdx = 0; wordIdx < words.length; wordIdx++) {
		const w = words[wordIdx];
		if (w.isBodyContent === false) continue;
		const spanW = w.x2 - w.x1;
		const spanH = w.y2 - w.y1;
		if (!w.text || spanW <= .5 || spanH <= .5) continue;
		const split = computeBionicSplit(w.text, strength);
		if (!split.isReadable || split.segments.length === 0) continue;
		const totalLen = w.text.length;
		const cumWeights = new Float64Array(totalLen + 1);
		for (let i = 0; i < totalLen; i++) cumWeights[i + 1] = cumWeights[i] + estimateBionicCharWeight(w.text[i]);
		const totalWeight = cumWeights[totalLen] || 1;
		const isExempt = Boolean(exemptIndices?.has(wordIdx));
		let cursor = split.leading.length;
		for (const seg of split.segments) {
			if (seg.prefix.length > 0) {
				const nextCursor = cursor + seg.prefix.length;
				const rx1 = w.x1 + spanW * (cumWeights[cursor] / totalWeight);
				const rx2 = w.x1 + spanW * (cumWeights[nextCursor] / totalWeight);
				if (rx2 - rx1 > .4) stemRects.push({
					x1: rx1,
					y1: w.y1,
					x2: rx2,
					y2: w.y2,
					wordIndex: wordIdx
				});
				cursor = nextCursor;
			}
			if (seg.suffix.length > 0) {
				const nextCursor = cursor + seg.suffix.length;
				if (dimSuffix && !isExempt) {
					const rx1 = w.x1 + spanW * (cumWeights[cursor] / totalWeight);
					const rx2 = w.x1 + spanW * (cumWeights[nextCursor] / totalWeight);
					if (rx2 - rx1 > .4) suffixRects.push({
						x1: rx1,
						y1: w.y1,
						x2: rx2,
						y2: w.y2,
						wordIndex: wordIdx
					});
				}
				cursor = nextCursor;
			}
			if (seg.sep.length > 0) cursor += seg.sep.length;
		}
	}
	return {
		stemRects,
		suffixRects
	};
}
/**
* Serializes axis-aligned PDF bounding rects into a single SVG `<path d="..." />`
* string in viewport CSS pixels so hundreds of words render in one composited node.
*/
function buildPdfBionicSvgRectPath(rects, pageViewport, padX = .4, padY = .3) {
	if (rects.length === 0) return "";
	const { pdfHeight, scale } = pageViewport;
	const parts = [];
	for (let i = 0; i < rects.length; i++) {
		const r = rects[i];
		const x = r.x1 * scale - padX;
		const y = (pdfHeight - r.y2) * scale - padY;
		const w = Math.max(1, (r.x2 - r.x1) * scale + padX * 2);
		const h = Math.max(2, (r.y2 - r.y1) * scale + padY * 2);
		parts.push(`M${x.toFixed(1)},${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`);
	}
	return parts.join("");
}
/**
* Theme-accurate Bionic PDF rendering spec across all 4 display themes:
* Daylight (`paper`), Night Call (`night`), Light E-Ink (`eink`), and Dark E-Ink (`eink-dark`).
*/
function getPdfBionicThemeSpec(paperMode, strength) {
	const stemOffsetsCssPx = strength === "strong" ? [
		{
			dx: .62,
			dy: 0
		},
		{
			dx: .34,
			dy: .24
		},
		{
			dx: -.18,
			dy: 0
		}
	] : strength === "subtle" ? [{
		dx: .32,
		dy: 0
	}] : [{
		dx: .46,
		dy: 0
	}, {
		dx: -.14,
		dy: .16
	}];
	const stemAlpha = strength === "strong" ? .96 : strength === "subtle" ? .72 : .88;
	if (paperMode === "eink") return {
		suffixVeilRgba: "rgba(255, 255, 255, 0.34)",
		stemAlpha,
		stemOffsetsCssPx,
		blendMode: "darken",
		isEink: true
	};
	if (paperMode === "eink-dark") return {
		suffixVeilRgba: "rgba(0, 0, 0, 0.42)",
		stemAlpha,
		stemOffsetsCssPx,
		blendMode: "lighten",
		isEink: true
	};
	if (paperMode === "night") return {
		suffixVeilRgba: "rgba(28, 31, 34, 0.46)",
		stemAlpha,
		stemOffsetsCssPx,
		blendMode: "lighten",
		isEink: false
	};
	return {
		suffixVeilRgba: "rgba(255, 255, 255, 0.44)",
		stemAlpha,
		stemOffsetsCssPx,
		blendMode: "darken",
		isEink: false
	};
}
export { resolveReadableWordRange as _, computePacerChunkDwellMs as a, splitTextIntoWordTokens as b, findLastReadableChunkStartIndex as c, findNextSentenceStartWordIndex as d, getPdfBionicThemeSpec as f, loadWordPacerConfig as g, loadBionicConfig as h, computeBionicSplit as i, findLastSentenceStartWordIndex as l, isPacerBodyWord as m, buildPdfBionicSvgRectPath as n, computePdfWordsBionicGeometry as o, getWordGlowThemeSpec as p, clampPacerWpm as r, findFirstReadableWordIndex as s, BIONIC_STRENGTH_LABELS as t, findNextReadableWordIndex as u, saveBionicConfig as v, saveWordPacerConfig as y };
