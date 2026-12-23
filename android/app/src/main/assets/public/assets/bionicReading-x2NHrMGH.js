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
var READABLE_CHAR_RE = /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
var LEADING_PUNCT_RE = /^[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/;
var TRAILING_PUNCT_RE = /[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+$/;
var ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
var SENTENCE_END_RE = /[.!?؟]["'”’)\]]*$/;
var CLAUSE_END_RE = /[,;:،؛—–]["')\]]*$/;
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
		const fixLen = ARABIC_SCRIPT_RE.test(sub) ? 0 : computeFixationLength(sub.length, strength);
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
* True when `left` and `right` are adjacent halves of a single logical word
* (either styled/annotated split runs or a line-broken hyphenated wrap like `adminis-` + `tration`).
*/
function isSplitWordContinuation(left, right) {
	if (!left || !right) return false;
	if (!isPacerBodyWord(left) || !isPacerBodyWord(right)) return false;
	if (left.blockId && right.blockId && left.blockId !== right.blockId) return false;
	if (left.joinedWithNext) return true;
	const leftTrim = left.text.trim();
	const rightTrim = right.text.trim();
	return /[A-Za-z\u00DF-\u00FF]*[a-z\u00DF-\u00FF]{2,}[-\u00AD\u2010\u2011]$/.test(leftTrim) && /^[a-z\u00DF-\u00FF]/.test(rightTrim);
}
/**
* Resolves up to `chunkSize` logical readable body words starting at `startIndex`,
* keeping hyphen-wrapped or split-run word halves (`adminis-` + `tration`, `**adminis**tration`)
* grouped together so they always highlight as one unified word.
*/
function resolveReadableWordRange(tokens, startIndex, chunkSize) {
	if (tokens.length === 0) return [];
	const safeStart = Math.max(0, Math.min(tokens.length - 1, Math.round(startIndex)));
	if (tokens[safeStart].isBodyContent === false && isReadableWordToken(tokens[safeStart].text)) return [safeStart];
	let anchor = safeStart;
	while (anchor > 0 && isSplitWordContinuation(tokens[anchor - 1], tokens[anchor])) anchor -= 1;
	const out = [];
	let logicalCount = 0;
	let i = anchor;
	while (i < tokens.length && logicalCount < chunkSize) {
		if (!isPacerBodyWord(tokens[i])) {
			i += 1;
			continue;
		}
		out.push(i);
		logicalCount += 1;
		let cur = i;
		while (cur + 1 < tokens.length && isSplitWordContinuation(tokens[cur], tokens[cur + 1])) {
			cur += 1;
			out.push(cur);
		}
		i = cur + 1;
	}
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
	let head = Math.min(tokens.length, Math.max(0, currentStartIndex));
	while (head > 0 && head < tokens.length && isSplitWordContinuation(tokens[head - 1], tokens[head])) head -= 1;
	let earliest = -1;
	let collected = 0;
	let i = head - 1;
	while (i >= 0 && collected < chunkSize) {
		if (!isPacerBodyWord(tokens[i])) {
			i -= 1;
			continue;
		}
		let wordHead = i;
		while (wordHead > 0 && isSplitWordContinuation(tokens[wordHead - 1], tokens[wordHead])) wordHead -= 1;
		earliest = wordHead;
		collected += 1;
		i = wordHead - 1;
	}
	return earliest >= 0 ? earliest : null;
}
/**
* Resolves the starting index of the final body chunk on a page (used when stepping
* backward onto the previous page).
*/
function findLastReadableChunkStartIndex(tokens, chunkSize) {
	if (tokens.length === 0) return null;
	return findNextReadableWordIndex(tokens, tokens.length, -1, chunkSize);
}
var PACER_ABBREV_DOT_RE = /^(?:fig|figs|tab|eq|sec|ch|pp|p|no|nos|vol|ed|eds|approx|ref|refs|e\.g|i\.e|vs|etc|al|dr|mr|mrs|ms|prof|st|jr|sr|q\.d|b\.i\.d|t\.i\.d|q\.i\.d|p\.r\.n|q\.h|a\.m|p\.m)\.$/i;
function isPacerSentenceTerminal(token, prevToken) {
	const trimmed = token.text.trim();
	if (!SENTENCE_END_RE.test(trimmed)) return false;
	if (PACER_ABBREV_DOT_RE.test(trimmed)) return false;
	if (/^[A-Z]\.$/.test(trimmed)) return false;
	if (/^al\.$/i.test(trimmed) && prevToken && /^et$/i.test(prevToken.text.trim())) return false;
	return true;
}
/**
* Resolves all readable body word indices belonging to the active sentence around
* `activeWordIndex` so the Dual-Layer Sentence Track can render a soft context ribbon.
*/
function resolveSentenceWordRange(tokens, activeWordIndex) {
	if (tokens.length === 0 || activeWordIndex === null) return [];
	const safeIdx = Math.max(0, Math.min(tokens.length - 1, Math.round(activeWordIndex)));
	const anchorTok = tokens[safeIdx];
	if (!anchorTok || !isPacerBodyWord(anchorTok)) return [];
	const anchorBlockId = anchorTok.blockId;
	let start = safeIdx;
	for (let i = safeIdx - 1; i >= 0; i--) {
		const t = tokens[i];
		if (!isPacerBodyWord(t)) continue;
		if (anchorBlockId && t.blockId && t.blockId !== anchorBlockId) break;
		if (isPacerSentenceTerminal(t, i > 0 ? tokens[i - 1] : void 0)) break;
		start = i;
		if (safeIdx - start >= 36) break;
	}
	let end = safeIdx;
	for (let i = safeIdx; i < tokens.length; i++) {
		const t = tokens[i];
		if (!isPacerBodyWord(t)) continue;
		if (anchorBlockId && t.blockId && t.blockId !== anchorBlockId) break;
		end = i;
		if (isPacerSentenceTerminal(t, i > 0 ? tokens[i - 1] : void 0)) {
			while (end + 1 < tokens.length && isSplitWordContinuation(tokens[end], tokens[end + 1])) end += 1;
			break;
		}
		if (end - start >= 55) break;
	}
	const indices = [];
	for (let i = start; i <= end; i++) if (isPacerBodyWord(tokens[i])) indices.push(i);
	return indices;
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
		const prev = i > 0 ? tokens[i - 1] : void 0;
		if (isPacerSentenceTerminal(tokens[i], prev)) expectStart = true;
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
		for (const raw of wordsChunk) if (raw.replace(/[^A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, "").length >= 10) longWordBonus += .16;
		multiplier += Math.min(.45, longWordBonus);
		const lastWord = wordsChunk[wordsChunk.length - 1].trim();
		if (SENTENCE_END_RE.test(lastWord)) multiplier += .65;
		else if (CLAUSE_END_RE.test(lastWord)) multiplier += .28;
	}
	return Math.max(45, Math.round(wordMs * multiplier));
}
/**
* Returns theme-accurate active tracking visual specs across Daylight, Night Call,
* E-Ink Light, and E-Ink Dark for the 3 selectable Follow & Listen highlight styles:
* - `pill`: calm borderless soft marker tint (thin crisp outline on E-Ink)
* - `underline`: unobtrusive gliding rounded bar below the word
* - `contrast`: high-contrast focus badge
*/
function getWordGlowThemeSpec(paperMode, highlightStyle = "pill") {
	const isEink = paperMode === "eink" || paperMode === "eink-dark";
	const sentenceFillRgba = paperMode === "eink" ? "rgba(0, 0, 0, 0.055)" : paperMode === "eink-dark" ? "rgba(255, 255, 255, 0.085)" : paperMode === "night" ? "rgba(94, 234, 212, 0.07)" : "rgba(13, 148, 136, 0.068)";
	if (paperMode === "eink") {
		if (highlightStyle === "underline") return {
			style: highlightStyle,
			fillRgba: "transparent",
			strokeColor: "#000000",
			strokeWidthPx: 0,
			underlineColor: "#000000",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "normal",
			shadowCss: "none",
			isEink: true
		};
		if (highlightStyle === "contrast") return {
			style: highlightStyle,
			fillRgba: "rgba(0, 0, 0, 0.16)",
			strokeColor: "#000000",
			strokeWidthPx: 2,
			underlineColor: "#000000",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "normal",
			shadowCss: "none",
			isEink: true
		};
		return {
			style: "pill",
			fillRgba: "rgba(0, 0, 0, 0.12)",
			strokeColor: "#000000",
			strokeWidthPx: 1.5,
			underlineColor: "#000000",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "normal",
			shadowCss: "none",
			isEink: true
		};
	}
	if (paperMode === "eink-dark") {
		if (highlightStyle === "underline") return {
			style: highlightStyle,
			fillRgba: "transparent",
			strokeColor: "#FFFFFF",
			strokeWidthPx: 0,
			underlineColor: "#FFFFFF",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "normal",
			shadowCss: "none",
			isEink: true
		};
		if (highlightStyle === "contrast") return {
			style: highlightStyle,
			fillRgba: "rgba(255, 255, 255, 0.24)",
			strokeColor: "#FFFFFF",
			strokeWidthPx: 2,
			underlineColor: "#FFFFFF",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "normal",
			shadowCss: "none",
			isEink: true
		};
		return {
			style: "pill",
			fillRgba: "rgba(255, 255, 255, 0.20)",
			strokeColor: "#FFFFFF",
			strokeWidthPx: 1.5,
			underlineColor: "#FFFFFF",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "normal",
			shadowCss: "none",
			isEink: true
		};
	}
	if (paperMode === "night") {
		if (highlightStyle === "underline") return {
			style: highlightStyle,
			fillRgba: "transparent",
			strokeColor: "#5EEAD4",
			strokeWidthPx: 0,
			underlineColor: "#5EEAD4",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "normal",
			shadowCss: "none",
			isEink: false
		};
		if (highlightStyle === "contrast") return {
			style: highlightStyle,
			fillRgba: "rgba(94, 234, 212, 0.28)",
			strokeColor: "#5EEAD4",
			strokeWidthPx: 1.75,
			underlineColor: "#5EEAD4",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "screen",
			shadowCss: "none",
			isEink: false
		};
		return {
			style: "pill",
			fillRgba: "rgba(94, 234, 212, 0.20)",
			strokeColor: "transparent",
			strokeWidthPx: 0,
			underlineColor: "#5EEAD4",
			underlineHeightPx: 3,
			sentenceFillRgba,
			blendMode: "screen",
			shadowCss: "none",
			isEink: false
		};
	}
	if (highlightStyle === "underline") return {
		style: highlightStyle,
		fillRgba: "transparent",
		strokeColor: "#0F766E",
		strokeWidthPx: 0,
		underlineColor: "#0F766E",
		underlineHeightPx: 3,
		sentenceFillRgba,
		blendMode: "normal",
		shadowCss: "none",
		isEink
	};
	if (highlightStyle === "contrast") return {
		style: highlightStyle,
		fillRgba: "rgba(15, 118, 110, 0.24)",
		strokeColor: "#0F766E",
		strokeWidthPx: 1.75,
		underlineColor: "#0F766E",
		underlineHeightPx: 3,
		sentenceFillRgba,
		blendMode: "multiply",
		shadowCss: "none",
		isEink
	};
	return {
		style: "pill",
		fillRgba: "rgba(13, 148, 136, 0.18)",
		strokeColor: "transparent",
		strokeWidthPx: 0,
		underlineColor: "#0F766E",
		underlineHeightPx: 3,
		sentenceFillRgba,
		blendMode: "multiply",
		shadowCss: "none",
		isEink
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
export { resolveReadableWordRange as _, computePacerChunkDwellMs as a, saveWordPacerConfig as b, findLastReadableChunkStartIndex as c, findNextSentenceStartWordIndex as d, getPdfBionicThemeSpec as f, loadWordPacerConfig as g, loadBionicConfig as h, computeBionicSplit as i, findLastSentenceStartWordIndex as l, isPacerBodyWord as m, buildPdfBionicSvgRectPath as n, computePdfWordsBionicGeometry as o, getWordGlowThemeSpec as p, clampPacerWpm as r, findFirstReadableWordIndex as s, BIONIC_STRENGTH_LABELS as t, findNextReadableWordIndex as u, resolveSentenceWordRange as v, splitTextIntoWordTokens as x, saveBionicConfig as y };
