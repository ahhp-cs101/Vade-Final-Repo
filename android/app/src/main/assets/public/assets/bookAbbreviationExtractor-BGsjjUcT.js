// src/lib/bookAbbreviationExtractor.ts
var ENGLISH_PROSE_STOP_WORDS = /* @__PURE__ */ new Set([
	"a",
	"an",
	"as",
	"at",
	"be",
	"by",
	"do",
	"go",
	"he",
	"i",
	"if",
	"in",
	"is",
	"it",
	"me",
	"my",
	"no",
	"of",
	"on",
	"or",
	"so",
	"to",
	"up",
	"us",
	"we",
	"the",
	"and",
	"for",
	"with",
	"from",
	"that",
	"this",
	"into",
	"over",
	"under",
	"about",
	"after",
	"before",
	"during",
	"between",
	"through",
	"without",
	"within",
	"are",
	"was",
	"were",
	"been",
	"being",
	"have",
	"has",
	"had",
	"not",
	"but",
	"you",
	"your",
	"our",
	"their",
	"all",
	"any",
	"can",
	"may",
	"will",
	"use",
	"used",
	"see",
	"also",
	"note",
	"notes",
	"page",
	"pages",
	"chapter",
	"table",
	"figure",
	"abbreviations",
	"abbreviation",
	"acronyms",
	"symbols",
	"glossary",
	"appendix",
	"contents",
	"index",
	"none",
	"other",
	"such",
	"more",
	"most",
	"one",
	"two",
	"three",
	"first",
	"second",
	"third",
	"new",
	"old",
	"every",
	"list",
	"printed",
	"published",
	"copyright",
	"dedication",
	"preface",
	"contributors",
	"acknowledgments",
	"references",
	"bibliography",
	"tip",
	"warning",
	"caution",
	"box",
	"key",
	"summary",
	"section",
	"part"
]);
var KNOWN_LOWERCASE_CLINICAL_TOKENS = /* @__PURE__ */ new Set([
	"mcg",
	"mg",
	"ng",
	"pg",
	"gm",
	"gms",
	"kg",
	"ml",
	"cc",
	"dl",
	"ul",
	"meq",
	"mmol",
	"umol",
	"mol",
	"iu",
	"mmhg",
	"cmh2o",
	"kpa",
	"torr",
	"min",
	"mins",
	"hr",
	"hrs",
	"sec",
	"wk",
	"wks",
	"mos",
	"yrs",
	"bpm",
	"bid",
	"tid",
	"qid",
	"qd",
	"qhs",
	"qam",
	"qpm",
	"qod",
	"prn",
	"po",
	"iv",
	"im",
	"sc",
	"sq",
	"sl",
	"io",
	"od",
	"os",
	"ou",
	"vs",
	"et al"
]);
var HEADING_OR_NOISE_RE = /^(?:list\s+of\s+)?(?:common(?:ly\s+used)?\s+|standard\s+|medical\s+|clinical\s+)?(?:abbreviations?|acronyms?|symbols(?:\s+(?:and|&)\s+abbreviations?)?|glossary|nomenclature|contents|table\s+of\s+contents|contributors|dedication|preface|copyright|index|references|bibliography)(?:\s*\([^)]{0,24}\))?[:.]?$/i;
var STANDALONE_ABBR_PAGE_HEADING_RE = /^(?:(?:appendix|section|chapter|part)\s+[a-z0-9]{1,4}\s*[:.\-–—]?\s*)?(?:list\s+of\s+|index\s+of\s+|key\s+to\s+|glossary\s+of\s+|explanation\s+of\s+)?(?:common(?:ly\s+used)?\s+|selected\s+|standard\s+|medical\s+|clinical\s+|principal\s+)?(?:abbreviations?|acronyms?|nomenclature|symbols\s+(?:and|&)\s+abbreviations?|abbreviations?\s+(?:and|&|,)\s+(?:acronyms?|symbols|definitions|nomenclature))(?:\s+(?:and|&)\s+(?:acronyms?|symbols|definitions))?(?:\s+used(?:\s+in\s+(?:this|the)\s+(?:book|text|manual|handbook|guide|volume))?|\s+list)?(?:\s*\((?:continued|cont\.?|cont'd)\))?[:.]?$/i;
var ANTI_GLOSSARY_PAGE_RE = /\b(?:list\s+of\s+contributors|table\s+of\s+contents|all\s+rights\s+reserved|library\s+of\s+congress|isbn[-\s:]*97[89]|first\s+published|printed\s+in\s+the\s+united|cambridge\s+university\s+press|shaftesbury\s+road|dedicate\s+this\s+book)\b/gi;
var TOC_OR_BIBLIO_EXPANSION_RE = /(?:\.\s*\.\s*\.|\s+(?:\d{1,4}|[ivxlcdm]{1,5})$|-\s*$|\s+(?:and|or|of|in|on|at|to|for|with|the|a|an)$|\b(?:printed in|first published|would like to|has been made|all rights reserved|university press|liberty plaza|shaftesbury|united kingdom|new york,\s*ny|cb2\s*8ea|school of medicine|medical center)\b)/i;
function escapeRegexLiteral(text) {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function createBookAbbreviationId(abbr, indexHint) {
	const slug = abbr.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 18);
	const rand = Math.random().toString(36).slice(2, 6);
	const idxPart = typeof indexHint === "number" ? `_${indexHint}` : "";
	return `abbr_${slug || "term"}${idxPart}_${Date.now().toString(36).slice(-4)}${rand}`;
}
/**
* Determines whether an abbreviation should enforce case-sensitive matching
* so normal English prose words ("or", "in", "at", "ms", "pe") are never expanded.
*/
function inferAbbreviationMatchCase(abbr) {
	const clean = abbr.trim();
	if (!clean) return true;
	if (clean.length <= 5) return true;
	if (/[A-Z]/.test(clean) && /[a-z]/.test(clean)) return true;
	if (clean === clean.toUpperCase() && /[A-Z]/.test(clean)) return true;
	return true;
}
function cleanAbbreviationToken(raw) {
	return raw.replace(/^[\s•·▪◦‣\-–—*]+/, "").replace(/[\s:–—-]+$/, "").replace(/\s+/g, " ").trim();
}
function cleanExpansionText(raw) {
	return raw.replace(/^[\s:–—=-]+/, "").replace(/\s*\([^)]{0,12}\)?\s*$/, (tail) => {
		return /^\s*\(\d{1,2}\)\s*$/.test(tail) ? "" : tail;
	}).replace(/[;,\s]+$/, "").replace(/\s+/g, " ").trim();
}
/**
* Strictly validates that a left-hand token actually looks like an abbreviation or
* clinical symbol—never a regular English Title-Case word ("Shaftesbury", "Every", "First", "I").
*/
function isLikelyAbbreviationToken(abbr, hasExplicitSeparator) {
	if (!abbr || abbr.length > 22) return false;
	if (/\d{4,}/.test(abbr)) return false;
	if (/^\d+(?:[.,-]\d+)*$/.test(abbr)) return false;
	if (!/[A-Za-zΑ-Ωα-ω]/.test(abbr)) return false;
	const cleanLower = abbr.toLowerCase().replace(/\.+$/, "");
	if (ENGLISH_PROSE_STOP_WORDS.has(cleanLower)) return false;
	if (abbr.endsWith("/") || abbr.startsWith("/")) return false;
	if (abbr.includes("/")) {
		const slashParts = abbr.split("/").filter(Boolean);
		if (slashParts.length < 2 || slashParts.some((p) => p.length > 6 || /^[A-Z][a-z]{3,}$/.test(p))) return false;
	}
	const words = abbr.split(/\s+/).filter(Boolean);
	if (words.length > 2) return false;
	if (words.length === 2 && !KNOWN_LOWERCASE_CLINICAL_TOKENS.has(abbr.toLowerCase())) {
		const second = words[1];
		if (/^[A-Z][a-z]{3,}$/.test(words[0])) return false;
		if (/^[A-Z][a-z]{2,}$/.test(words[0]) && /^[A-Z][a-z]{2,}$/.test(second)) return false;
		if (second.length > 5 && second === second.toLowerCase()) return false;
	}
	if (/^[ivxlcdm]+$/.test(abbr) && abbr.length >= 2) return false;
	if (/^[A-Z][a-z]{2,}$/.test(abbr)) return false;
	if (/(?:[A-Za-z]\.){2,}/.test(abbr) || /^[A-Za-z]{1,4}\.[A-Za-z]{1,4}\.?$/.test(abbr)) return true;
	if (/[Α-Ωα-ωµ]/.test(abbr)) return true;
	if (/[0-9/+]/.test(abbr) && /[A-Z]/.test(abbr)) return true;
	if (abbr.length >= 2 && /[A-Z]/.test(abbr.slice(1))) return true;
	if ((abbr.match(/[A-Z]/g) ?? []).length >= 2) return true;
	if (hasExplicitSeparator && /^[A-Z][a-z]$/.test(abbr)) return true;
	if (KNOWN_LOWERCASE_CLINICAL_TOKENS.has(cleanLower)) return true;
	return false;
}
function isValidAbbreviationCandidate(abbr, expansion, hasExplicitSeparator) {
	if (!abbr || !expansion) return false;
	if (expansion.length < 3 || expansion.length > 140) return false;
	if (HEADING_OR_NOISE_RE.test(abbr) || HEADING_OR_NOISE_RE.test(expansion)) return false;
	if (!/[A-Za-z]{2,}/.test(expansion)) return false;
	if (!isLikelyAbbreviationToken(abbr, hasExplicitSeparator)) return false;
	if (abbr.toLowerCase() === expansion.toLowerCase()) return false;
	if (/^[A-Z0-9]{1,4}$/.test(expansion)) return false;
	if (TOC_OR_BIBLIO_EXPANSION_RE.test(expansion)) return false;
	if (/^[•·▪◦‣*]/.test(expansion)) return false;
	if (/[{}*]|^(?:with|from|and|or|if|when|see|indicating)\b/i.test(expansion)) return false;
	if (/\(\s*see\s+/i.test(expansion)) return false;
	if ((expansion.match(/\(/g) ?? []).length !== (expansion.match(/\)/g) ?? []).length) return false;
	if (/^[A-Za-z0-9]+$/.test(abbr) && new RegExp(`\\b${escapeRegexLiteral(abbr)}\\b`).test(expansion)) return false;
	if (!hasExplicitSeparator) {
		if (expansion.split(/\s+/).length > 7 || expansion.length > 65) return false;
		if (/[;.]/.test(expansion)) return false;
	}
	return true;
}
/**
* Splits a wide multi-column line (e.g. "ABG    arterial blood gas      BP    blood pressure")
* into single `abbr   expansion` candidate segments.
*/
function splitWideColumnSegments(line) {
	const parts = line.split(/\s{6,}|\t{2,}/).map((p) => p.trim()).filter(Boolean);
	if (parts.length <= 1) return [line.trim()];
	const rebuilt = [];
	let i = 0;
	while (i < parts.length) {
		const cur = parts[i];
		const next = parts[i + 1];
		if (cur.length <= 22 && !/[.;!?]$/.test(cur) && !/\s{3,}|\t|[:=—–]/.test(cur) && cur.split(/\s+/).length <= 3 && Boolean(next) && next) {
			rebuilt.push(`${cur}   ${next}`);
			i += 2;
		} else {
			rebuilt.push(cur);
			i += 1;
		}
	}
	return rebuilt;
}
function normalizeHeadingCandidateLine(rawLine) {
	let line = rawLine.replace(/\s+/g, " ").trim();
	if (/^(?:[A-Z]\s+){4,}[A-Z](?:\s|$)/.test(line)) line = line.replace(new RegExp("(?<=\\b[A-Z])\\s+(?=[A-Z]\\b)", "g"), "");
	line = line.replace(/^(?:\d{1,4}|[ivxlcdm]{1,6})\s+/i, "").replace(/\s+(?:\d{1,4}|[ivxlcdm]{1,6})$/i, "").trim();
	return line;
}
/**
* Determines whether a PDF page actually represents a dedicated Abbreviations / Acronyms section
* rather than copyright, dedication, contributors, or a Table of Contents page.
*/
function isAbbreviationPageLikely(lines, options) {
	if (lines.length === 0) return false;
	if (options?.isUserSelectedPage) return true;
	const hasStandaloneHeader = lines.slice(0, 14).some((line) => STANDALONE_ABBR_PAGE_HEADING_RE.test(normalizeHeadingCandidateLine(line)));
	const parsed = parseAbbreviationLines(lines, "pdf_extracted");
	const antiMatches = lines.slice(0, 22).join(" ").match(ANTI_GLOSSARY_PAGE_RE) ?? [];
	if (!options?.isExplicitSection) {
		if (antiMatches.length >= 1 && !(hasStandaloneHeader && parsed.length >= 2)) return false;
	}
	if (!hasStandaloneHeader && !options?.isExplicitSection) {
		const sampleLines = lines.slice(0, 24);
		if (sampleLines.filter((l) => /\s+(?:\d{1,4}|[ivxlcdm]{1,5})$/.test(l.trim())).length >= Math.max(4, Math.floor(sampleLines.length * .45))) return false;
	}
	if (options?.isExplicitSection || hasStandaloneHeader) return true;
	if (options?.previousPageMatched) return parsed.length >= 5;
	return false;
}
/**
* Parses lines extracted from a textbook's "Abbreviations" / "List of Abbreviations" pages
* into normalized per-book TTS abbreviation entries.
*/
function parseAbbreviationLines(rawLines, source = "pdf_extracted") {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const rawLine of rawLines) {
		const trimmed = rawLine.replace(/\u00A0/g, " ").trim();
		if (!trimmed || trimmed.length < 5) continue;
		if (HEADING_OR_NOISE_RE.test(normalizeHeadingCandidateLine(trimmed))) continue;
		const segments = splitWideColumnSegments(trimmed);
		for (const seg of segments) {
			let abbrRaw = "";
			let expRaw = "";
			let hasExplicitSeparator = false;
			const delimMatch = seg.match(new RegExp("^([^\\t:–—=]{1,24}?)\\s*(?:[:=]|[—–]|(?<=\\S)\\s+-\\s+)\\s*(.+)$", ""));
			if (delimMatch) {
				abbrRaw = delimMatch[1];
				expRaw = delimMatch[2];
				hasExplicitSeparator = true;
			} else {
				const colMatch = seg.match(/^([^\t]{1,24}?)(?:\t+|\s{2,})(.+)$/);
				if (colMatch) {
					abbrRaw = colMatch[1];
					expRaw = colMatch[2];
					hasExplicitSeparator = true;
				} else {
					const tightMatch = seg.match(/^([A-Za-z0-9Α-Ωα-ωµ][A-Za-z0-9Α-Ωα-ωµ/+.-]{0,16})\s+([A-Za-z0-9Α-Ωα-ωµ][A-Za-z0-9Α-Ωα-ωµ ,/'()-]{2,})$/);
					if (tightMatch) {
						abbrRaw = tightMatch[1];
						expRaw = tightMatch[2];
						hasExplicitSeparator = false;
					}
				}
			}
			const abbr = cleanAbbreviationToken(abbrRaw);
			const expansion = cleanExpansionText(expRaw);
			if (!isValidAbbreviationCandidate(abbr, expansion, hasExplicitSeparator)) continue;
			const matchCase = inferAbbreviationMatchCase(abbr);
			const key = `${matchCase ? abbr : abbr.toLowerCase()}::1`;
			if (seen.has(key)) continue;
			seen.add(key);
			out.push({
				id: createBookAbbreviationId(abbr, out.length),
				abbr,
				expansion,
				matchCase,
				wholeWord: true,
				enabled: true,
				source
			});
		}
	}
	return out;
}
var ABBREVIATION_SECTION_TITLE_RE = /\b(?:abbreviations?|acronyms?|symbols\s+(?:and|&)\s+abbreviations?|nomenclature)\b/i;
/**
* Determines which PDF page numbers are most likely to hold a textbook's
* Abbreviation / Acronyms section (combining explicit Abbreviation topics with front & back matter).
*/
function resolveCandidateAbbreviationPages(book) {
	const total = Math.max(1, book.totalPages);
	const candidateSet = /* @__PURE__ */ new Set();
	let hasDedicatedAbbrSection = false;
	for (const topic of book.topics) if (ABBREVIATION_SECTION_TITLE_RE.test(topic.title)) {
		const isDedicated = topic.excluded || topic.startPage < book.coreStartPage || topic.endPage > book.coreEndPage || topic.pageCount >= 2 && STANDALONE_ABBR_PAGE_HEADING_RE.test(topic.title.trim());
		const start = Math.max(1, isDedicated ? topic.startPage : topic.startPage - 1);
		const end = Math.min(total, isDedicated ? Math.max(start, topic.endPage) : Math.max(topic.startPage + 2, topic.endPage + 2), start + 24);
		for (let p = start; p <= end; p++) candidateSet.add(p);
		if (isDedicated) hasDedicatedAbbrSection = true;
	}
	if (!hasDedicatedAbbrSection) {
		const frontLimit = Math.min(total, Math.max(36, Math.min(70, book.coreStartPage + 5)));
		for (let p = 1; p <= frontLimit; p++) candidateSet.add(p);
		if (total > frontLimit) {
			const backStart = Math.max(frontLimit + 1, total - 40);
			for (let p = backStart; p <= total; p++) candidateSet.add(p);
		}
	}
	return Array.from(candidateSet).sort((a, b) => a - b);
}
/**
* Parses a user-entered page specification (e.g. "9-12, 15") into sorted, bounded 1-based PDF page numbers.
*/
function parseAbbreviationPageRangeInput(rawInput, totalPages) {
	const clean = rawInput.trim();
	if (!clean) return [];
	const maxPage = Math.max(1, totalPages);
	const pages = /* @__PURE__ */ new Set();
	for (const part of clean.split(/[,\s;]+/).filter(Boolean)) {
		const rangeMatch = part.match(/^(\d{1,5})\s*[-–—]\s*(\d{1,5})$/);
		if (rangeMatch) {
			const a = Math.max(1, Math.min(maxPage, Number(rangeMatch[1])));
			const b = Math.max(1, Math.min(maxPage, Number(rangeMatch[2])));
			const start = Math.min(a, b);
			const end = Math.min(Math.max(a, b), start + 49);
			for (let p = start; p <= end; p++) pages.add(p);
			continue;
		}
		const singleMatch = part.match(/^(\d{1,5})$/);
		if (singleMatch) {
			const p = Number(singleMatch[1]);
			if (p >= 1 && p <= maxPage) pages.add(p);
		}
	}
	return Array.from(pages).sort((a, b) => a - b);
}
/**
* Merges newly extracted or imported abbreviations into a book's existing list
* without overwriting manual edits or toggled-off rules.
*/
function mergeBookAbbreviationEntries(existing, incoming, options) {
	const baseList = options?.replaceSource ? (existing ?? []).filter((item) => item.source !== options.replaceSource) : [...existing ?? []];
	const removedCount = (existing?.length ?? 0) - baseList.length;
	const out = [...baseList];
	const indexByKey = /* @__PURE__ */ new Map();
	const keyOf = (item) => `${item.matchCase ? item.abbr.trim() : item.abbr.trim().toLowerCase()}::${item.wholeWord ? "1" : "0"}`;
	out.forEach((item, idx) => {
		indexByKey.set(keyOf(item), idx);
	});
	let addedCount = 0;
	let updatedCount = 0;
	for (const inc of incoming) {
		const cleanAbbr = inc.abbr.trim();
		const cleanExp = inc.expansion.trim();
		if (!cleanAbbr || !cleanExp) continue;
		const k = keyOf(inc);
		const existingIdx = indexByKey.get(k);
		if (existingIdx === void 0) {
			indexByKey.set(k, out.length);
			out.push({
				...inc,
				abbr: cleanAbbr,
				expansion: cleanExp
			});
			addedCount++;
		} else if (options?.overwriteSameSource) {
			const prev = out[existingIdx];
			if (prev.source !== "manual" && prev.expansion !== cleanExp) {
				out[existingIdx] = {
					...prev,
					expansion: cleanExp,
					context: inc.context ?? prev.context,
					source: inc.source
				};
				updatedCount++;
			}
		}
	}
	return {
		merged: out,
		addedCount,
		updatedCount,
		removedCount
	};
}
export { parseAbbreviationLines as a, mergeBookAbbreviationEntries as i, inferAbbreviationMatchCase as n, parseAbbreviationPageRangeInput as o, isAbbreviationPageLikely as r, resolveCandidateAbbreviationPages as s, createBookAbbreviationId as t };
