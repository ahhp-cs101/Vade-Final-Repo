// src/lib/bidiText.ts
/**
* Pure, DOM-free bidirectional (Arabic / Hebrew RTL + Latin LTR) text utilities
* shared by search tokenization, PDF reflow (Web Worker safe), TTS voice switching,
* and Anki/notes rendering.
*/
var RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
var RTL_CHAR_GLOBAL_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
var ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
var ARABIC_CHAR_GLOBAL_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
var LATIN_LETTER_GLOBAL_RE = /[A-Za-z\u00C0-\u024F]/g;
/** Arabic Presentation Forms-A and B (glyph-shaped characters emitted by many Arabic PDFs). */
var ARABIC_PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]+/g;
/** Arabic diacritics (tashkeel/harakat), Quranic marks, and superscript alef. */
var ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
/** Tatweel / kashida elongation character. */
var ARABIC_TATWEEL_RE = /\u0640/g;
/** Converts Arabic-Indic (٠-٩) and Extended Arabic-Indic (۰-۹) digits to ASCII 0-9. */
function normalizeArabicDigits(text) {
	if (!text) return "";
	return text.replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 1632)).replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 1776));
}
/**
* Converts Arabic Presentation Forms (often stored in PDFs as isolated/medial/final glyph codes)
* back into logical Unicode Arabic characters without altering Latin math symbols or superscripts.
*/
function normalizeArabicPresentationForms(text) {
	if (!text) return "";
	if (!/[\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)) return text;
	return text.replace(ARABIC_PRESENTATION_FORM_RE, (chunk) => chunk.normalize("NFKC"));
}
/**
* Normalizes Arabic text for search indexing and query matching:
* converts presentation forms, strips diacritics/tatweel, unifies alef/ya/ta-marbuta variants,
* and normalizes Arabic-Indic digits.
*/
function normalizeArabicForSearch(text) {
	if (!text) return "";
	return normalizeArabicDigits(normalizeArabicPresentationForms(text)).replace(ARABIC_DIACRITICS_RE, "").replace(ARABIC_TATWEEL_RE, "").replace(/[\u0622\u0623\u0625\u0671]/g, "ا").replace(/\u0649/g, "ي").replace(/\u0629/g, "ه").replace(/\u0624/g, "و").replace(/\u0626/g, "ي");
}
/** Returns true if the text contains any Arabic script character. */
function hasArabicScript(text) {
	return Boolean(text && ARABIC_CHAR_RE.test(text));
}
/**
* Returns true when RTL letters dominate (or meaningfully represent) the text so a block,
* table cell, or line should flow right-to-left.
*/
function isRtlDominant(text) {
	if (!text || !RTL_CHAR_RE.test(text)) return false;
	const rtlMatches = text.match(RTL_CHAR_GLOBAL_RE);
	const rtlCount = rtlMatches ? rtlMatches.length : 0;
	if (rtlCount === 0) return false;
	const latinMatches = text.match(LATIN_LETTER_GLOBAL_RE);
	const latinCount = latinMatches ? latinMatches.length : 0;
	if (latinCount === 0) return true;
	return rtlCount >= latinCount * .85;
}
/** Returns 'rtl' for RTL-dominant text, otherwise 'ltr'. */
function getTextDirection(text) {
	return isRtlDominant(text) ? "rtl" : "ltr";
}
var SPEAKABLE_CHAR_RE = /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
/**
* Splits mixed Arabic + English text into contiguous language runs AND preserves
* each segment's exact `[start, end)` character span within the original `text`
* so TTS word-progress highlighting never drifts or jumps backwards.
*/
function splitTextByBidiScriptWithOffsets(text) {
	if (!text) return [];
	const leadPad = text.length - text.trimStart().length;
	const trimmed = text.trim();
	if (!trimmed) return [];
	const trimEnd = leadPad + trimmed.length;
	const arabicMatches = trimmed.match(ARABIC_CHAR_GLOBAL_RE);
	if (!arabicMatches || arabicMatches.length === 0) return [{
		text: trimmed,
		lang: "en",
		start: leadPad,
		end: trimEnd
	}];
	const latinMatches = trimmed.match(LATIN_LETTER_GLOBAL_RE);
	if (!latinMatches || latinMatches.length === 0) return [{
		text: trimmed,
		lang: "ar",
		start: leadPad,
		end: trimEnd
	}];
	const rawSegments = [];
	const pushRawPiece = (piece, start, end) => {
		if (!piece || !piece.trim()) return;
		const arCount = (piece.match(ARABIC_CHAR_GLOBAL_RE) ?? []).length;
		const latCount = (piece.match(LATIN_LETTER_GLOBAL_RE) ?? []).length;
		const lang = arCount > 0 && arCount >= latCount ? "ar" : latCount > 0 ? "en" : "neutral";
		rawSegments.push({
			text: piece,
			lang,
			start,
			end
		});
	};
	const tokenRe = /\S+/g;
	const subRunRe = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+|[A-Za-z\u00C0-\u024F]+|[^\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFA-Za-z\u00C0-\u024F]+/g;
	let m;
	while ((m = tokenRe.exec(text)) !== null) {
		const token = m[0];
		const tokenStart = m.index;
		const arCount = (token.match(ARABIC_CHAR_GLOBAL_RE) ?? []).length;
		const latCount = (token.match(LATIN_LETTER_GLOBAL_RE) ?? []).length;
		if (arCount > 0 && latCount > 0) {
			subRunRe.lastIndex = 0;
			let sm;
			while ((sm = subRunRe.exec(token)) !== null) {
				const sub = sm[0];
				const subStart = tokenStart + sm.index;
				pushRawPiece(sub, subStart, subStart + sub.length);
			}
		} else pushRawPiece(token, tokenStart, tokenStart + token.length);
	}
	const defaultLang = isRtlDominant(trimmed) ? "ar" : "en";
	const merged = [];
	for (let i = 0; i < rawSegments.length; i++) {
		const seg = rawSegments[i];
		const clean = seg.text.trim();
		if (!clean) continue;
		let resolvedLang;
		if (seg.lang === "neutral") {
			const next = rawSegments[i + 1];
			const prev = merged[merged.length - 1];
			if (/\d/.test(clean) && next?.lang === "en") resolvedLang = "en";
			else if (prev) resolvedLang = prev.lang;
			else if (next && next.lang !== "neutral") resolvedLang = next.lang;
			else resolvedLang = defaultLang;
		} else resolvedLang = seg.lang;
		const prev = merged[merged.length - 1];
		if (prev && prev.lang === resolvedLang) {
			prev.text = `${prev.text} ${clean}`;
			prev.end = seg.end;
		} else merged.push({
			text: clean,
			lang: resolvedLang,
			start: seg.start,
			end: seg.end
		});
	}
	const speakable = [];
	for (const seg of merged) {
		if (!SPEAKABLE_CHAR_RE.test(seg.text)) {
			if (speakable.length > 0) speakable[speakable.length - 1].end = seg.end;
			continue;
		}
		speakable.push(seg);
	}
	return speakable;
}
/**
* Orders positioned spans inside a single horizontal PDF line in true reading order.
* Pure LTR lines sort ascending by `x`. RTL-dominant lines sort descending by `x`
* while keeping contiguous embedded LTR runs (English terms, drug doses, numbers) in LTR order.
*/
function orderRowSpansForReading(spans) {
	if (spans.length <= 1) {
		const onlyText = spans[0]?.str ?? "";
		return {
			spans: [...spans],
			isRtl: isRtlDominant(onlyText)
		};
	}
	if (!isRtlDominant(spans.map((s) => s.str).join(" "))) return {
		spans: [...spans].sort((a, b) => a.x - b.x),
		isRtl: false
	};
	const rtlSorted = [...spans].sort((a, b) => {
		const aW = typeof a.width === "number" && a.width > 0 ? a.width : 0;
		const bW = typeof b.width === "number" && b.width > 0 ? b.width : 0;
		const aRight = a.x + aW;
		return b.x + bW - aRight || b.x - a.x;
	});
	const isLtrToken = (sp) => {
		const s = sp.str.trim();
		if (!s || RTL_CHAR_RE.test(s)) return false;
		return /[A-Za-z0-9]/.test(s);
	};
	const isNeutralConnector = (sp) => {
		const s = sp.str.trim();
		if (!s || RTL_CHAR_RE.test(s)) return false;
		return !/[A-Za-z0-9]/.test(s) && /^[-–—,:;/.%+=<>≤≥±×÷()[\]°µμ]+$/.test(s);
	};
	const out = [];
	let i = 0;
	while (i < rtlSorted.length) {
		if (!isLtrToken(rtlSorted[i])) {
			out.push(rtlSorted[i]);
			i++;
			continue;
		}
		let j = i + 1;
		let lastLtrIdx = i;
		while (j < rtlSorted.length) {
			if (isLtrToken(rtlSorted[j])) {
				lastLtrIdx = j;
				j++;
				continue;
			}
			if (isNeutralConnector(rtlSorted[j])) {
				let k = j + 1;
				while (k < rtlSorted.length && isNeutralConnector(rtlSorted[k])) k++;
				if (k < rtlSorted.length && isLtrToken(rtlSorted[k])) {
					j = k + 1;
					lastLtrIdx = k;
					continue;
				}
			}
			break;
		}
		const endIdx = lastLtrIdx + 1;
		if (endIdx - i > 1) {
			const ltrRun = rtlSorted.slice(i, endIdx).sort((a, b) => a.x - b.x);
			out.push(...ltrRun);
		} else out.push(rtlSorted[i]);
		i = endIdx;
	}
	return {
		spans: out,
		isRtl: true
	};
}
export { normalizeArabicPresentationForms as a, normalizeArabicForSearch as i, hasArabicScript as n, orderRowSpansForReading as o, isRtlDominant as r, splitTextByBidiScriptWithOffsets as s, getTextDirection as t };
