const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/mupdf-B2FTOI9W.js","assets/mupdf-vendor-Cqf34nDm.js","assets/rolldown-runtime-C78Zp_UF.js"])))=>i.map(i=>d[i]);
import { i as getDocument, n as OPS, r as PDFDataRangeTransport, t as GlobalWorkerOptions } from "./pdfjs-vendor-Dv4_JyYU.js";
import { T as sanitizeOutlineTitle, a as classifyBoilerplateTitle, f as isActiveStudyTopic, h as isUnlabeledNumericOrRomanTitle, i as buildTopicsFromOutline, m as isFrontMatterRomanStubTitle, p as isBareNumberedWrapperTitle, r as buildScannedFallbackTopics } from "./topicEngine-DOO-oYna.js";
import { _ as readPdfRangeFromNativeSaf, g as readFullPdfBytesFromNativeSaf, o as isNativeAndroid } from "./nativeSafBridge-Bu-O9h3X.js";
import { B as __vitePreload } from "./mupdf-vendor-Cqf34nDm.js";
import { a as extractCopyrightYearFromText, i as cleanTextbookFileName, s as isSuspiciousEmbeddedTitle } from "./bookMetadata-CndXFhVS.js";
import { c as rawPdfRectToCanonical, l as rawPdfTextItemToCanonicalBox, o as rawPdfPointToCanonical, s as rawPdfQuadToCanonical } from "./pdfCoordinateTransform-Bvs0MCFC.js";
import { a as matchesPageTextQuery, c as resolveTrailingFailedPages, i as detectReferenceOrIndexPage, l as searchPersistedBookPages, n as buildPageTextEntryId, r as computeUnindexedPages, s as normalizeSearchQuery, t as buildCleanIndexedPageTextFromSpans, u as sharedPageTextLruCache } from "./searchIndexEngine-Trvq3N8d.js";
import { N as getIndexedPagesForBook, Q as savePageTextEntries, j as getIndexedPageEntry } from "./vadeStorage-DCEVdsW2.js";
import { a as computeSafeCanvasDpr, l as withTimeout } from "./pdfZoom-BGYPI_us.js";
import { b as splitTextIntoWordTokens } from "./bionicReading-BHPj6982.js";
// src/lib/pdfInternalLinks.ts
var ALLOWED_EXTERNAL_PROTOCOLS = /* @__PURE__ */ new Set([
	"https:",
	"http:",
	"mailto:"
]);
var NAMED_ACTION_MAP = {
	firstpage: "FirstPage",
	prevpage: "PrevPage",
	nextpage: "NextPage",
	lastpage: "LastPage",
	goback: "GoBack"
};
function clamp(value, min, max) {
	return Math.max(min, Math.min(max, value));
}
/**
* Converts a PDF top Y-coordinate (origin bottom-left) into a 0..0.94 vertical
* fraction from the top of the page. Returns undefined if coordinates are invalid.
*/
function pdfTopYToFraction(destTopPdfY, pagePdfHeight) {
	if (typeof destTopPdfY !== "number" || !Number.isFinite(destTopPdfY) || typeof pagePdfHeight !== "number" || !Number.isFinite(pagePdfHeight) || pagePdfHeight <= 0) return;
	const rawFraction = (pagePdfHeight - destTopPdfY) / pagePdfHeight;
	return Number(clamp(rawFraction, 0, .94).toFixed(4));
}
/**
* Parses an explicit PDF destination array (e.g. [pageRef, { name: 'XYZ' }, left, top, zoom])
* into a 1-based page number and optional vertical landing coordinate.
*/
async function parsePdfDestArray(destArray, resolvePageIndex, options) {
	if (!Array.isArray(destArray) || destArray.length === 0) return null;
	const targetRef = destArray[0];
	let zeroBasedIndex = null;
	if (typeof targetRef === "number" && Number.isInteger(targetRef) && targetRef >= 0) zeroBasedIndex = targetRef;
	else if (targetRef && typeof targetRef === "object") zeroBasedIndex = await resolvePageIndex(targetRef);
	if (zeroBasedIndex === null || !Number.isInteger(zeroBasedIndex) || zeroBasedIndex < 0) return null;
	const pageNumber = zeroBasedIndex + 1;
	if (typeof options?.totalPages === "number" && options.totalPages > 0 && pageNumber > options.totalPages) return null;
	const rawFit = destArray[1];
	const fitName = typeof rawFit === "string" ? rawFit.replace(/^\//, "") : rawFit && typeof rawFit === "object" && "name" in rawFit ? String(rawFit.name ?? "").replace(/^\//, "") : "";
	let destTopPdfY;
	if (fitName === "XYZ" && typeof destArray[3] === "number" && Number.isFinite(destArray[3])) destTopPdfY = destArray[3];
	else if ((fitName === "FitH" || fitName === "FitBH") && typeof destArray[2] === "number" && Number.isFinite(destArray[2])) destTopPdfY = destArray[2];
	else if (fitName === "FitR" && typeof destArray[5] === "number" && Number.isFinite(destArray[5])) destTopPdfY = destArray[5];
	let targetYFraction;
	if (destTopPdfY !== void 0 && options?.getPageHeight) {
		const height = await options.getPageHeight(pageNumber);
		targetYFraction = pdfTopYToFraction(destTopPdfY, height);
	}
	return {
		pageNumber,
		...destTopPdfY !== void 0 ? { destTopPdfY } : {},
		...targetYFraction !== void 0 ? { targetYFraction } : {}
	};
}
/**
* Validates and normalizes an external PDF URI annotation.
* Strictly allows only https:, http:, and mailto: schemes to block javascript:/data: injection.
*/
function sanitizeExternalLinkUrl(rawUrl) {
	if (typeof rawUrl !== "string") return null;
	const trimmed = rawUrl.trim();
	if (!trimmed) return null;
	try {
		const parsed = new URL(trimmed);
		if (!ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) return null;
		return parsed.href;
	} catch {
		return null;
	}
}
/**
* Normalizes supported ISO 32000 PDF Named navigation actions.
*/
function normalizeNamedAction(rawAction) {
	if (typeof rawAction !== "string") return null;
	return NAMED_ACTION_MAP[rawAction.trim().replace(/^\//, "").toLowerCase()] ?? null;
}
/**
* Resolves a PDF Named action into a concrete page target or jump-back instruction.
*/
function resolveNamedAction(action, currentPage, totalPages) {
	if (totalPages < 1) return null;
	const safeCurrent = clamp(Math.floor(currentPage), 1, totalPages);
	switch (action) {
		case "FirstPage": return {
			type: "page",
			pageNumber: 1
		};
		case "PrevPage": return {
			type: "page",
			pageNumber: Math.max(1, safeCurrent - 1)
		};
		case "NextPage": return {
			type: "page",
			pageNumber: Math.min(totalPages, safeCurrent + 1)
		};
		case "LastPage": return {
			type: "page",
			pageNumber: totalPages
		};
		case "GoBack": return { type: "back" };
		default: return null;
	}
}
/**
* Projects a PDF user-space link rectangle [x1, y1, x2, y2] (bottom-left origin)
* into CSS pixel coordinates (top-left origin) within the rendered page surface.
* Ensures tiny superscript links remain comfortably tappable without overflowing page bounds.
*/
function projectPdfLinkRectToViewport(rect, pdfWidth, pdfHeight, viewportWidth, viewportHeight, minHitSizePx = 12) {
	if (pdfWidth <= 0 || pdfHeight <= 0 || viewportWidth <= 0 || viewportHeight <= 0) return null;
	const [rx1, ry1, rx2, ry2] = rect;
	if (![
		rx1,
		ry1,
		rx2,
		ry2
	].every((n) => typeof n === "number" && Number.isFinite(n))) return null;
	const xMin = Math.min(rx1, rx2);
	const xMax = Math.max(rx1, rx2);
	const yMin = Math.min(ry1, ry2);
	const yMax = Math.max(ry1, ry2);
	const scaleX = viewportWidth / pdfWidth;
	const scaleY = viewportHeight / pdfHeight;
	let left = xMin * scaleX;
	let width = (xMax - xMin) * scaleX;
	let top = (pdfHeight - yMax) * scaleY;
	let height = (yMax - yMin) * scaleY;
	if (width <= .5 || height <= .5) return null;
	if (width < minHitSizePx) {
		const pad = (minHitSizePx - width) / 2;
		left -= pad;
		width = minHitSizePx;
	}
	if (height < minHitSizePx) {
		const pad = (minHitSizePx - height) / 2;
		top -= pad;
		height = minHitSizePx;
	}
	left = clamp(left, 0, Math.max(0, viewportWidth - 2));
	top = clamp(top, 0, Math.max(0, viewportHeight - 2));
	width = clamp(width, 2, viewportWidth - left);
	height = clamp(height, 2, viewportHeight - top);
	return {
		left: Number(left.toFixed(2)),
		top: Number(top.toFixed(2)),
		width: Number(width.toFixed(2)),
		height: Number(height.toFixed(2))
	};
}
/**
* Formats an accessible tooltip / aria-label for a PDF link annotation.
*/
function formatPdfLinkLabel(params) {
	if (params.kind === "internal" && typeof params.targetPage === "number") return `Jump to page ${params.targetPage}`;
	if (params.kind === "named_action" && params.namedAction) switch (params.namedAction) {
		case "FirstPage": return "Go to first page";
		case "PrevPage": return "Go to previous page";
		case "NextPage": return "Go to next page";
		case "LastPage": return "Go to last page";
		case "GoBack": return "Return to previous location";
	}
	if (params.kind === "external" && params.url) try {
		const host = new URL(params.url).hostname;
		return host ? `Open external link (${host})` : "Open external link";
	} catch {
		return "Open external link";
	}
	return "Follow link";
}
/**
* Pushes a reader location onto the jump-back history stack, deduplicating
* consecutive identical locations and capping history depth.
*/
function pushJumpHistory(stack, entry, maxDepth = 20) {
	const sanitized = {
		pageNumber: Math.max(1, Math.floor(entry.pageNumber)),
		scrollTop: Math.max(0, Math.round(entry.scrollTop)),
		scrollLeft: Math.max(0, Math.round(entry.scrollLeft)),
		...entry.fromLabel ? { fromLabel: entry.fromLabel } : {}
	};
	const top = stack[stack.length - 1];
	if (top && top.pageNumber === sanitized.pageNumber && Math.abs(top.scrollTop - sanitized.scrollTop) < 24) return stack;
	const next = [...stack, sanitized];
	return next.length > maxDepth ? next.slice(next.length - maxDepth) : next;
}
/**
* Pops the most recent origin entry from the jump-back history stack.
*/
function popJumpHistory(stack) {
	if (stack.length === 0) return {
		entry: null,
		nextStack: stack
	};
	return {
		entry: stack[stack.length - 1],
		nextStack: stack.slice(0, -1)
	};
}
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
// src/lib/printedTocParser.ts
var MAX_TOC_ENTRY_COUNT = 1200;
/**
* Evaluates whether an extracted embedded PDF outline actually gives usable
* section navigation, or is degenerate/partial (too few catch-all entries,
* bare numeric shells, page-0/page-1 traps, or incomplete coverage leaving large
* unsplit page gaps).
*/
function evaluateOutlineQuality(topics, totalPages) {
	const active = topics.filter(isActiveStudyTopic);
	if (active.length === 0) return {
		usable: false,
		reason: "No active sections found in embedded outline."
	};
	if (totalPages >= 60 && active.length <= 2) return {
		usable: false,
		reason: `Only ${active.length} active outline ${active.length === 1 ? "entry" : "entries"} across ${totalPages} pages.`
	};
	const bareNumericCount = active.filter((t) => /^(?:chapter|section|part|unit)?\s*[ivxlcdm\d]{1,4}\.?$/i.test(sanitizeOutlineTitle(t.title))).length;
	if (active.length >= 3 && bareNumericCount / active.length >= .4) return {
		usable: false,
		reason: "Embedded bookmarks use bare numbers without descriptive chapter titles."
	};
	if (totalPages >= 120 && active.length <= 5) {
		const avgSpan = active.reduce((sum, t) => sum + Math.max(1, t.pageCount), 0) / active.length;
		if (avgSpan > 35) return {
			usable: false,
			reason: `Outline averages ${Math.round(avgSpan)} pages per topic.`
		};
	}
	if (active.length >= 3) {
		const pageCounts = /* @__PURE__ */ new Map();
		let maxSamePage = 0;
		let stuckAtPageOne = 0;
		for (const t of active) {
			const next = (pageCounts.get(t.startPage) ?? 0) + 1;
			pageCounts.set(t.startPage, next);
			if (next > maxSamePage) maxSamePage = next;
			if (t.startPage <= 1) stuckAtPageOne += 1;
		}
		if (maxSamePage / active.length >= .65 || totalPages >= 50 && stuckAtPageOne / active.length >= .35) return {
			usable: false,
			reason: "Embedded bookmarks cluster on page 1 or point to duplicate targets."
		};
	}
	const maxSpan = active.reduce((m, t) => Math.max(m, t.pageCount), 0);
	if (totalPages >= 120 && active.length < 5 && maxSpan >= Math.max(100, totalPages * .6)) return {
		usable: false,
		reason: "Embedded bookmarks leave most of the textbook unsplit."
	};
	if (totalPages >= 120) {
		const maxStart = active.reduce((m, t) => Math.max(m, t.startPage), 1);
		if (maxStart < totalPages * .45 && totalPages - maxStart >= 75) return {
			usable: false,
			reason: `Embedded bookmarks stop around page ${maxStart} of ${totalPages}.`
		};
		if (maxSpan >= Math.max(120, totalPages * .48)) return {
			usable: false,
			reason: `Largest embedded section spans ${maxSpan} pages without subsections.`
		};
	}
	return { usable: true };
}
/**
* Splits a page of positioned layout spans into reading-order lines, automatically
* detecting 2-column or 3-column printed Contents grids via X-gutter analysis so
* left and right columns never interleave horizontally onto the same line.
*/
function extractColumnOrderedLines(layout) {
	const spans = layout.spans.filter((s) => s.text.trim().length > 0);
	if (spans.length === 0) return {
		columnCount: 1,
		lines: [],
		fullText: ""
	};
	const pageWidth = Math.max(200, layout.pageWidth || 612);
	const pageHeight = Math.max(200, layout.pageHeight || 792);
	const fonts = spans.map((s) => s.fontSize).filter((f) => f > 0).sort((a, b) => a - b);
	const medianFont = fonts[Math.floor(fonts.length * .5)] || 10;
	const lineTol = Math.max(3, medianFont * .45);
	const buildRows = (subset) => {
		const sorted = [...subset].sort((a, b) => {
			const ya = (a.y0 + a.y1) * .5;
			const yb = (b.y0 + b.y1) * .5;
			if (Math.abs(ya - yb) > lineTol) return ya - yb;
			return a.x0 - b.x0;
		});
		const rows = [];
		for (const sp of sorted) {
			const yc = (sp.y0 + sp.y1) * .5;
			const last = rows[rows.length - 1];
			if (last && Math.abs(yc - last.yCenter) <= lineTol) {
				last.spans.push(sp);
				last.y0 = Math.min(last.y0, sp.y0);
				last.y1 = Math.max(last.y1, sp.y1);
				last.yCenter = (last.y0 + last.y1) * .5;
			} else rows.push({
				yCenter: yc,
				y0: sp.y0,
				y1: sp.y1,
				spans: [sp]
			});
		}
		for (const r of rows) r.spans.sort((a, b) => a.x0 - b.x0);
		return rows;
	};
	const bodySpans = spans.filter((s) => s.y0 >= pageHeight * .08 && s.y1 <= pageHeight * .94);
	const bodyRows = buildRows(bodySpans.length >= 6 ? bodySpans : spans);
	const findBestGutter = (xMin, xMax) => {
		const startX = Math.max(xMin + (xMax - xMin) * .28, xMin + 40);
		const endX = Math.min(xMax - (xMax - xMin) * .28, xMax - 40);
		if (endX <= startX) return null;
		let tiedBestXs = [];
		let bestScore = 0;
		for (let cx = startX; cx <= endX; cx += 6) {
			let dualAlphaRows = 0;
			let crossingSpans = 0;
			let bridgeRows = 0;
			let orphanedNumberRows = 0;
			for (const r of bodyRows) {
				const scoped = r.spans.filter((s) => {
					const sc = (s.x0 + s.x1) * .5;
					return sc >= xMin && sc < xMax;
				});
				const left = scoped.filter((s) => (s.x0 + s.x1) * .5 < cx);
				const right = scoped.filter((s) => (s.x0 + s.x1) * .5 >= cx);
				if (left.length === 0 || right.length === 0) continue;
				for (const s of scoped) if (s.x0 < cx - 4 && s.x1 > cx + 4 && /[A-Za-z]{3,}/.test(s.text)) crossingSpans += 1;
				const leftMaxX = Math.max(...left.map((s) => s.x1));
				const gap = Math.min(...right.map((s) => s.x0)) - leftMaxX;
				const leftText = left.map((s) => s.text).join(" ");
				const rightText = right.map((s) => s.text).join(" ");
				const firstRight = right[0];
				if (right.length >= 2 && /^\d{1,4}\.?$/.test(firstRight.text.trim()) && right[1].x0 - firstRight.x1 >= 10) {
					orphanedNumberRows += 1;
					continue;
				}
				if (gap < 10 && /[A-Za-z]/.test(leftText) && /[A-Za-z]/.test(rightText)) bridgeRows += 1;
				if (gap >= 12 && /[A-Za-z]{2,}/.test(leftText) && /[A-Za-z]{2,}/.test(rightText)) dualAlphaRows += 1;
			}
			if (dualAlphaRows >= 4 && crossingSpans <= 1 && orphanedNumberRows === 0 && bridgeRows <= Math.floor(dualAlphaRows * .25)) {
				const score = dualAlphaRows * 4 - crossingSpans * 6 - bridgeRows * 4;
				if (score > bestScore) {
					bestScore = score;
					tiedBestXs = [cx];
				} else if (score === bestScore && score > 0) tiedBestXs.push(cx);
			}
		}
		if (tiedBestXs.length === 0 || bestScore < 12) return null;
		return {
			splitX: (tiedBestXs[0] + tiedBestXs[tiedBestXs.length - 1]) * .5,
			score: bestScore
		};
	};
	const splitBoundaries = [];
	const primaryGutter = findBestGutter(0, pageWidth);
	if (primaryGutter) {
		const leftSub = findBestGutter(0, primaryGutter.splitX);
		const rightSub = findBestGutter(primaryGutter.splitX, pageWidth);
		if (leftSub && leftSub.score >= 12 && !rightSub) splitBoundaries.push(leftSub.splitX, primaryGutter.splitX);
		else if (rightSub && rightSub.score >= 12 && !leftSub) splitBoundaries.push(primaryGutter.splitX, rightSub.splitX);
		else splitBoundaries.push(primaryGutter.splitX);
	}
	const columnCount = splitBoundaries.length + 1;
	const assignColumn = (xCenter) => {
		for (let i = 0; i < splitBoundaries.length; i++) if (xCenter < splitBoundaries[i]) return i;
		return splitBoundaries.length;
	};
	const headerBannerSpans = [];
	const columnBuckets = Array.from({ length: columnCount }, () => []);
	if (columnCount === 1) columnBuckets[0].push(...spans);
	else {
		const firstDualY = bodyRows.find((r) => {
			const left = r.spans.filter((s) => (s.x0 + s.x1) * .5 < splitBoundaries[0]);
			const right = r.spans.filter((s) => (s.x0 + s.x1) * .5 >= splitBoundaries[0]);
			return left.length > 0 && right.length > 0 && /[A-Za-z]{2,}/.test(left.map((s) => s.text).join(" ")) && /[A-Za-z]{2,}/.test(right.map((s) => s.text).join(" "));
		})?.y0 ?? pageHeight * .14;
		for (const sp of spans) if (sp.y1 <= firstDualY - 2) headerBannerSpans.push(sp);
		else columnBuckets[assignColumn((sp.x0 + sp.x1) * .5)].push(sp);
	}
	const pageLinks = layout.links ?? [];
	const rowsToPositionedLines = (rows, colIndex, colXMin, colXMax) => {
		const out = [];
		for (const row of rows) {
			let lineText = "";
			let prevX1 = null;
			let maxFont = 0;
			let boldWeightSum = 0;
			let totalChars = 0;
			for (const sp of row.spans) {
				const clean = sp.text.replace(/\s+/g, " ").trim();
				if (!clean) continue;
				if (prevX1 !== null) {
					const gap = sp.x0 - prevX1;
					lineText += gap >= Math.max(5, sp.fontSize * .65) ? "  " : " ";
				}
				lineText += clean;
				prevX1 = Math.max(prevX1 ?? sp.x1, sp.x1);
				maxFont = Math.max(maxFont, sp.fontSize);
				if (sp.isBold) boldWeightSum += clean.length;
				totalChars += clean.length;
			}
			const trimmed = lineText.trim();
			if (!trimmed) continue;
			const lineX0 = row.spans[0]?.x0 ?? colXMin;
			const lineX1 = row.spans[row.spans.length - 1]?.x1 ?? lineX0;
			const matchingLink = pageLinks.find((lnk) => {
				if (!(row.yCenter >= lnk.y0 - 6 && row.yCenter <= lnk.y1 + 6)) return false;
				const lnkCx = (lnk.x0 + lnk.x1) * .5;
				return lnkCx >= colXMin - 10 && lnkCx <= colXMax + 10 && lnk.x0 <= lineX1 + 24;
			});
			out.push({
				text: trimmed,
				x: Math.round(lineX0 * 10) / 10,
				y: Math.round(row.y0 * 10) / 10,
				fontSize: Math.round(maxFont * 10) / 10,
				isBold: totalChars > 0 && boldWeightSum / totalChars >= .45,
				columnIndex: colIndex,
				...matchingLink ? { targetPdfPage: matchingLink.targetPdfPage } : {}
			});
		}
		return out;
	};
	const orderedLines = [];
	if (headerBannerSpans.length > 0) orderedLines.push(...rowsToPositionedLines(buildRows(headerBannerSpans), 0, 0, pageWidth));
	for (let col = 0; col < columnCount; col++) {
		const xMin = col === 0 ? 0 : splitBoundaries[col - 1];
		const xMax = col < splitBoundaries.length ? splitBoundaries[col] : pageWidth;
		orderedLines.push(...rowsToPositionedLines(buildRows(columnBuckets[col]), col, xMin, xMax));
	}
	return {
		columnCount,
		lines: orderedLines,
		fullText: orderedLines.map((l) => l.text).join("\n")
	};
}
/**
* Heuristic check identifying front-matter pages that display a printed Table of Contents
* (including multi-column layouts and continuation pages without repeated headers).
*/
function isPrintedTocPageCandidate(sample, totalPages, options) {
	const frontCeiling = Math.min(totalPages, Math.max(44, Math.ceil(totalPages * .14)));
	if (sample.pageNumber < 1 || sample.pageNumber > frontCeiling) return false;
	const lines = sample.text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
	if (lines.length < 3) return false;
	const head = lines.slice(0, 8).join(" ");
	if (/\b(subject\s+|drug\s+|author\s+)?index\b/i.test(head) || lines.filter((l) => /,\s*\d{1,4}\s*,\s*\d{1,4}/.test(l)).length >= 3) return false;
	if (lines.filter((l) => /^\d{1,3}\.\s+[A-Z].*(?:19|20)\d{2}\s*[;:]/.test(l)).length >= 3) return false;
	const hasTocHeader = /\b(table\s+of\s+contents|brief\s+contents|detailed\s+contents|alphabetical\s+contents|topics\s+contents|contents)\b/i.test(head);
	const tocLineMatches = lines.filter((l) => /\.{2,}\s*\d{1,4}\s*$/.test(l) || /\s{2,}(?:pp?\.\s*)?\d{1,4}(?:\s*[–-]\s*\d{1,4})?\s*$/.test(l) || /\t\s*\d{1,4}\s*$/.test(l)).length;
	const trailingNumberLines = lines.filter((l) => /[A-Za-z].{2,}\s+\d{1,4}\s*$/.test(l)).length;
	const linkCount = options?.internalLinkCount ?? 0;
	if (hasTocHeader && (tocLineMatches >= 2 || trailingNumberLines >= 3 || linkCount >= 3)) return true;
	if (options?.previousWasToc && (tocLineMatches >= 3 || trailingNumberLines >= 4 || linkCount >= 4)) return true;
	return tocLineMatches >= 5 && tocLineMatches / lines.length >= .3 || trailingNumberLines >= 8 && trailingNumberLines / lines.length >= .45 && linkCount >= 4;
}
function cleanParsedTocTitle(raw) {
	return sanitizeOutlineTitle(raw).replace(/\.{2,}\s*$/, "").replace(/[\s·_…]+$/g, "").replace(/^[-•*]\s+/, "").trim();
}
function inferNumberedDepth(cleanTitle, baseDepth) {
	if (/^(?:part|section|unit|volume|module)\s+[ivxlcdm\d]+\b/i.test(cleanTitle)) return 0;
	if (/^chapter\s+\d+\b/i.test(cleanTitle)) return Math.min(1, baseDepth);
	const dottedMatch = cleanTitle.match(/^(\d{1,3}(?:\.\d{1,3})+)\b/);
	if (dottedMatch) {
		const dotCount = dottedMatch[1].split(".").length - 1;
		return Math.min(6, Math.max(baseDepth, dotCount));
	}
	return Math.min(6, baseDepth);
}
function parseSingleTocLineParts(line) {
	const trimmed = line.replace(/\u00A0/g, " ").trim();
	if (!trimmed || trimmed.length < 2) return null;
	const trailingArabic = trimmed.match(/^(.*?)(?:\.{2,}|[\s\t–—-]+)(?:pp?\.\s*)?(\d{1,4})(?:\s*[–-]\s*\d{1,4})?\s*$/i);
	if (trailingArabic) {
		const rawTitle = cleanParsedTocTitle(trailingArabic[1]);
		const pageNum = Number.parseInt(trailingArabic[2], 10);
		if (rawTitle.length >= 2 && /[A-Za-z]/.test(rawTitle) && Number.isFinite(pageNum) && pageNum >= 1 && pageNum <= 9999 && !(pageNum >= 1900 && pageNum <= 2099 && !/\.{2,}|\t|\s{2,}/.test(trimmed.slice(trailingArabic[1].length)))) return {
			titlePart: rawTitle,
			printedPage: pageNum,
			isRomanPage: false
		};
	}
	const leadingArabic = trimmed.match(/^(?:pp?\.\s*)?(\d{1,4})\s*(?:[|:\-–—\t]|\s{2,})\s*(.+)$/i);
	if (leadingArabic) {
		const pageNum = Number.parseInt(leadingArabic[1], 10);
		const rawTitle = cleanParsedTocTitle(leadingArabic[2]);
		if (rawTitle.length >= 3 && /[A-Za-z]/.test(rawTitle) && Number.isFinite(pageNum) && pageNum >= 1 && pageNum <= 9999 && (/^(?:pp?\.)/i.test(trimmed) || trimmed.includes("|"))) return {
			titlePart: rawTitle,
			printedPage: pageNum,
			isRomanPage: false
		};
	}
	const trailingRoman = trimmed.match(/^(.*?)(?:\.{2,}|\t|\s{2,})([ivxlcdm]{1,7})\s*$/i);
	if (trailingRoman) {
		const rawTitle = cleanParsedTocTitle(trailingRoman[1]);
		if (rawTitle.length >= 3 && /[A-Za-z]/.test(rawTitle)) return {
			titlePart: rawTitle,
			printedPage: null,
			isRomanPage: true
		};
	}
	return null;
}
/**
* Parses positioned text lines from one or more PDF printed Contents pages into structured
* TOC entries, supporting column-scoped X-indentation, bold/size container hierarchy,
* stacked chapter-number badges, multi-line wrapped headings, and clickable link targets.
*/
function parsePrintedTocFromPositionedLines(lines) {
	const entries = [];
	const leftMarginByCol = /* @__PURE__ */ new Map();
	const xsByCol = /* @__PURE__ */ new Map();
	for (const l of lines) {
		if (typeof l.x !== "number" || !Number.isFinite(l.x)) continue;
		const col = l.columnIndex ?? 0;
		const list = xsByCol.get(col);
		if (list) list.push(l.x);
		else xsByCol.set(col, [l.x]);
	}
	for (const [col, xs] of xsByCol.entries()) {
		xs.sort((a, b) => a - b);
		leftMarginByCol.set(col, xs[Math.floor(xs.length * .08)] ?? xs[0]);
	}
	const fontSizes = lines.map((l) => l.fontSize).filter((f) => typeof f === "number" && f > 0).sort((a, b) => a - b);
	const medianTocFont = fontSizes[Math.floor(fontSizes.length * .5)] || 10;
	let pendingHeading = "";
	let pendingTargetPage;
	let pendingWasNumberBadge = false;
	let pendingFontBoost = false;
	let currentContainerDepth = 0;
	for (const item of lines) {
		const raw = item.text.replace(/\r/g, "").trim();
		if (!raw) continue;
		if (/^(?:table\s+of\s+contents|brief\s+contents|detailed\s+contents|alphabetical\s+contents|contents)$/i.test(raw)) continue;
		if (/^[ivxlcdm]{1,6}$/i.test(raw)) continue;
		if (/^\d{1,3}\.?$/.test(raw)) {
			const val = Number.parseInt(raw, 10);
			if (val >= 1 && val <= 400) {
				pendingHeading = raw.replace(/\.$/, "") + ".";
				pendingTargetPage = item.targetPdfPage;
				pendingWasNumberBadge = true;
			}
			continue;
		}
		const parsed = parseSingleTocLineParts(raw);
		const col = item.columnIndex ?? 0;
		const colBaseX = leftMarginByCol.get(col) ?? null;
		const xIndent = colBaseX !== null && typeof item.x === "number" && Number.isFinite(item.x) ? Math.max(0, Math.round((item.x - colBaseX) / 12)) : 0;
		const isTypographicGroup = Boolean(item.isBold) || typeof item.fontSize === "number" && item.fontSize >= medianTocFont * 1.15;
		if (!parsed) {
			const cleanRaw = cleanParsedTocTitle(raw);
			if (cleanRaw.length >= 3 && cleanRaw.length <= 105 && !/[.!?]$/.test(cleanRaw)) {
				if (/^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+/i.test(cleanRaw)) {
					currentContainerDepth = 1;
					pendingHeading = cleanRaw;
					pendingTargetPage = item.targetPdfPage;
					pendingWasNumberBadge = false;
					pendingFontBoost = true;
				} else if (pendingWasNumberBadge && pendingHeading) {
					pendingHeading = `${pendingHeading} ${cleanRaw}`.trim();
					pendingTargetPage = pendingTargetPage ?? item.targetPdfPage;
					pendingWasNumberBadge = false;
				} else if (pendingHeading.length > 0 && pendingHeading.length < 85) {
					pendingHeading = `${pendingHeading} ${cleanRaw}`.trim();
					pendingTargetPage = pendingTargetPage ?? item.targetPdfPage;
					pendingFontBoost = pendingFontBoost || isTypographicGroup;
				} else {
					pendingHeading = cleanRaw;
					pendingTargetPage = item.targetPdfPage;
					pendingWasNumberBadge = false;
					pendingFontBoost = isTypographicGroup;
				}
			} else {
				pendingHeading = "";
				pendingTargetPage = void 0;
				pendingWasNumberBadge = false;
				pendingFontBoost = false;
			}
			continue;
		}
		if (parsed.isRomanPage || parsed.printedPage === null) {
			pendingHeading = "";
			pendingTargetPage = void 0;
			pendingWasNumberBadge = false;
			pendingFontBoost = false;
			continue;
		}
		let title = parsed.titlePart;
		const resolvedLink = item.targetPdfPage ?? pendingTargetPage;
		if (pendingHeading) {
			if (/^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+/i.test(pendingHeading) || pendingFontBoost && !pendingWasNumberBadge && pendingHeading.length >= 5 && !/^\d+\.$/.test(pendingHeading) && currentContainerDepth > 0) {
				entries.push({
					title: pendingHeading,
					printedPage: parsed.printedPage,
					depth: 0,
					resolvedPdfPage: resolvedLink
				});
				currentContainerDepth = 1;
			} else title = `${pendingHeading} ${title}`.trim();
			pendingHeading = "";
			pendingTargetPage = void 0;
			pendingWasNumberBadge = false;
			pendingFontBoost = false;
		}
		let baseDepth = Math.min(6, xIndent > 0 ? Math.min(6, xIndent) : currentContainerDepth);
		if (isTypographicGroup && xIndent === 0 && currentContainerDepth === 0) baseDepth = 0;
		else if (!isTypographicGroup && xIndent === 0 && currentContainerDepth === 0 && entries.some((e) => e.depth === 0)) {
			if (entries.slice(-4).some((e) => e.depth === 0) && /^\d{1,3}\.\d+/.test(title)) baseDepth = 1;
		}
		const depth = Math.min(6, inferNumberedDepth(title, baseDepth));
		const clampedDepth = entries.length > 0 ? Math.min(depth, entries[entries.length - 1].depth + 1) : 0;
		entries.push({
			title,
			printedPage: parsed.printedPage,
			depth: clampedDepth,
			...resolvedLink ? { resolvedPdfPage: resolvedLink } : {}
		});
		if (entries.length >= MAX_TOC_ENTRY_COUNT) break;
	}
	return entries;
}
/**
* Parses plain text pasted by the user (supports leading spaces/tabs indentation,
* markdown bullets, dotted leaders, tabbed columns, or trailing page numbers).
*/
function parsePlainTextToc(rawText) {
	const rawLines = rawText.split(/\r?\n/);
	const entries = [];
	let pendingHeading = "";
	let minIndent = null;
	const measureIndent = (line) => {
		let spaces = 0;
		for (const ch of line) if (ch === " ") spaces += 1;
		else if (ch === "	") spaces += 2;
		else break;
		return spaces;
	};
	for (const rawLine of rawLines) {
		if (!rawLine.trim()) continue;
		const trimmed = rawLine.trim();
		if (/^(?:table\s+of\s+contents|brief\s+contents|contents)$/i.test(trimmed)) continue;
		const indentSpaces = measureIndent(rawLine);
		if (minIndent === null || indentSpaces < minIndent) minIndent = indentSpaces;
		const relIndent = Math.floor(Math.max(0, indentSpaces - (minIndent ?? 0)) / 2);
		const parsed = parseSingleTocLineParts(trimmed);
		if (!parsed) {
			const cleanRaw = cleanParsedTocTitle(trimmed);
			if (cleanRaw.length >= 3 && cleanRaw.length <= 100) pendingHeading = pendingHeading ? `${pendingHeading} ${cleanRaw}` : cleanRaw;
			else pendingHeading = "";
			continue;
		}
		if (parsed.isRomanPage || parsed.printedPage === null) {
			pendingHeading = "";
			continue;
		}
		let title = parsed.titlePart;
		if (pendingHeading) {
			if (/^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+/i.test(pendingHeading)) entries.push({
				title: pendingHeading,
				printedPage: parsed.printedPage,
				depth: 0
			});
			else title = `${pendingHeading} ${title}`.trim();
			pendingHeading = "";
		}
		const inferred = inferNumberedDepth(title, Math.min(6, relIndent));
		const clampedDepth = entries.length > 0 ? Math.min(inferred, entries[entries.length - 1].depth + 1) : 0;
		entries.push({
			title,
			printedPage: parsed.printedPage,
			depth: clampedDepth
		});
		if (entries.length >= MAX_TOC_ENTRY_COUNT) break;
	}
	return entries;
}
function normalizeMatchWords(title) {
	return sanitizeOutlineTitle(title).toLowerCase().replace(/^(?:chapter|section|part|unit|\d+(?:\.\d+)*)\s*[.:–-]?\s*/i, "").replace(/[^a-z0-9\s]+/g, " ").split(/\s+/).filter((w) => w.length >= 4);
}
/**
* Auto-detects the mapping between printed book page 1 and 1-based PDF page index
* using three ordered offline signals:
*  1. Embedded PDF page labels (first Arabic "1" after front matter)
*  2. Clickable /Link annotations resolved from printed TOC lines
*  3. Title verification matching parsed chapter headings against sampled PDF pages
*/
function detectPrintedPageOffset(params) {
	const { entries, totalPages, pageLabels, pageSamples } = params;
	if (pageLabels && pageLabels.length > 0) {
		const scanLimit = Math.min(pageLabels.length, Math.max(80, Math.ceil(totalPages * .25)));
		let sawNonArabicFront = false;
		for (let i = 0; i < scanLimit; i++) {
			const label = (pageLabels[i] ?? "").trim();
			if (!label) continue;
			if (/^[ivxlcdm]+$/i.test(label) || /^cover|title|front/i.test(label)) {
				sawNonArabicFront = true;
				continue;
			}
			if (label === "1" && (i >= 1 || sawNonArabicFront)) {
				const pdfPage = i + 1;
				return {
					printedPage1PdfPage: pdfPage,
					pageOffset: pdfPage - 1,
					confidence: "high",
					sourceLabel: `Detected from PDF page labels (Printed p. 1 = PDF p. ${pdfPage})`
				};
			}
		}
	}
	const linkOffsets = /* @__PURE__ */ new Map();
	for (const entry of entries) if (typeof entry.resolvedPdfPage === "number" && entry.resolvedPdfPage >= entry.printedPage && entry.resolvedPdfPage <= totalPages) {
		const offset = entry.resolvedPdfPage - entry.printedPage;
		if (offset >= 0 && offset <= Math.min(120, Math.floor(totalPages * .45))) linkOffsets.set(offset, (linkOffsets.get(offset) ?? 0) + 1);
	}
	if (linkOffsets.size > 0) {
		let bestOffset = 0;
		let bestCount = 0;
		for (const [offset, count] of linkOffsets.entries()) if (count > bestCount) {
			bestOffset = offset;
			bestCount = count;
		}
		if (bestCount >= 2 || entries.length <= 4 && bestCount >= 1) {
			const pdfPage = bestOffset + 1;
			return {
				printedPage1PdfPage: pdfPage,
				pageOffset: bestOffset,
				confidence: "high",
				sourceLabel: `Aligned from TOC hyperlinks (Printed p. 1 = PDF p. ${pdfPage})`
			};
		}
	}
	if (pageSamples && pageSamples.size > 0 && entries.length > 0) {
		const probeEntries = entries.filter((e) => !classifyBoilerplateTitle(e.title) && normalizeMatchWords(e.title).length >= 1).slice(0, 6);
		if (probeEntries.length > 0) {
			const offsetScores = /* @__PURE__ */ new Map();
			for (const [pdfPage, sample] of pageSamples.entries()) {
				const headText = sample.text.split(/\r?\n/).slice(0, 10).join(" ").toLowerCase();
				if (!headText) continue;
				for (const probe of probeEntries) {
					const words = normalizeMatchWords(probe.title).slice(0, 4);
					if (words.length === 0) continue;
					const hits = words.filter((w) => headText.includes(w)).length;
					if (hits >= Math.min(2, words.length)) {
						const candidateOffset = pdfPage - probe.printedPage;
						if (candidateOffset >= 0 && candidateOffset <= 80) offsetScores.set(candidateOffset, (offsetScores.get(candidateOffset) ?? 0) + hits);
					}
				}
			}
			let bestOffset = -1;
			let bestScore = 0;
			for (const [offset, score] of offsetScores.entries()) if (score > bestScore) {
				bestOffset = offset;
				bestScore = score;
			}
			if (bestOffset >= 0 && bestScore >= 2) {
				const pdfPage = bestOffset + 1;
				return {
					printedPage1PdfPage: pdfPage,
					pageOffset: bestOffset,
					confidence: "medium",
					sourceLabel: `Matched chapter headings on PDF p. ${pdfPage} (Printed p. 1 = PDF p. ${pdfPage})`
				};
			}
		}
	}
	return {
		printedPage1PdfPage: 1,
		pageOffset: 0,
		confidence: "low",
		sourceLabel: "Default 1:1 alignment (adjust Printed p. 1 if front matter shifts pages)"
	};
}
/**
* Converts parsed TOC entries into a nested `RawOutlineNode[]` tree using the
* resolved PDF page offset (or explicit link destination when available), ready
* for `buildTopicsFromOutline`.
*/
function buildOutlineTreeFromParsedToc(entries, totalPages, pageOffset) {
	const roots = [];
	const stack = [];
	for (const entry of entries) {
		const rawPage = typeof entry.resolvedPdfPage === "number" ? entry.resolvedPdfPage : entry.printedPage + pageOffset;
		if (!Number.isFinite(rawPage)) continue;
		const clampedPage = Math.max(1, Math.min(totalPages, Math.round(rawPage)));
		const cleanTitle = sanitizeOutlineTitle(entry.title);
		if (!cleanTitle) continue;
		const node = {
			title: cleanTitle,
			pageNumber: clampedPage,
			children: []
		};
		while (stack.length > 0 && stack[stack.length - 1].depth >= entry.depth) stack.pop();
		if (stack.length === 0) roots.push(node);
		else stack[stack.length - 1].node.children.push(node);
		stack.push({
			depth: entry.depth,
			node
		});
	}
	return roots;
}
/**
* Converts user-edited or pasted draft rows directly into hierarchical `TopicSection[]`
* while preserving explicit start/end page bounds, depth nesting, and exclusion toggles.
*/
function buildTopicTreeFromDraftRows(bookId, rows, totalPages) {
	const maxPage = Math.max(1, totalPages);
	const sanitized = rows.map((row, idx) => {
		const title = sanitizeOutlineTitle(row.title);
		const startPage = Math.max(1, Math.min(maxPage, Math.round(row.startPage || 1)));
		const endPage = Math.max(startPage, Math.min(maxPage, Math.round(row.endPage || startPage)));
		const depth = Math.max(0, Math.min(6, Math.round(row.depth || 0)));
		return {
			originalId: row.id || `draft_${idx + 1}`,
			title,
			startPage,
			endPage,
			depth,
			excluded: Boolean(row.excluded)
		};
	}).filter((r) => r.title.length >= 1);
	if (sanitized.length === 0) return {
		topics: [],
		coreStartPage: 1,
		coreEndPage: maxPage
	};
	for (let i = 0; i < sanitized.length; i++) if (i === 0) sanitized[i].depth = 0;
	else sanitized[i].depth = Math.min(sanitized[i].depth, sanitized[i - 1].depth + 1);
	const topics = [];
	const stack = [];
	for (let i = 0; i < sanitized.length; i++) {
		const item = sanitized[i];
		while (stack.length > 0 && stack[stack.length - 1].depth >= item.depth) stack.pop();
		const parentEntry = stack.length > 0 ? topics[stack[stack.length - 1].index] : void 0;
		const breadcrumb = parentEntry ? [...parentEntry.contextBreadcrumb ?? [], parentEntry.title] : void 0;
		const boilerplateReason = classifyBoilerplateTitle(item.title) ?? (isFrontMatterRomanStubTitle(item.title, item.startPage, maxPage) ? "front_matter_title" : null);
		const excluded = item.excluded || Boolean(boilerplateReason);
		const quarantineReason = item.excluded ? "user_excluded" : boilerplateReason ?? void 0;
		const topic = {
			id: `${bookId}_ed_${i + 1}`,
			bookId,
			title: item.title,
			...parentEntry ? {
				parentId: parentEntry.id,
				chapterTitle: parentEntry.title
			} : {},
			...breadcrumb && breadcrumb.length > 0 ? { contextBreadcrumb: breadcrumb } : {},
			startPage: item.startPage,
			endPage: item.endPage,
			pageCount: Math.max(1, item.endPage - item.startPage + 1),
			depth: item.depth,
			excluded,
			...quarantineReason ? { quarantineReason } : {},
			status: "unread",
			readCount: 0
		};
		topics.push(topic);
		stack.push({
			depth: item.depth,
			index: topics.length - 1
		});
	}
	const childrenByParent = /* @__PURE__ */ new Map();
	for (const t of topics) if (t.parentId) {
		const list = childrenByParent.get(t.parentId);
		if (list) list.push(t);
		else childrenByParent.set(t.parentId, [t]);
	}
	for (let i = topics.length - 1; i >= 0; i--) {
		const t = topics[i];
		const children = childrenByParent.get(t.id);
		if (children && children.length > 0) {
			const maxChildEnd = Math.max(t.endPage, ...children.map((c) => c.endPage));
			const allExcluded = children.every((c) => c.excluded);
			topics[i] = {
				...t,
				endPage: maxChildEnd,
				pageCount: Math.max(1, maxChildEnd - t.startPage + 1),
				hasChildren: true,
				isContainerNode: true,
				excluded: allExcluded ? true : t.excluded,
				quarantineReason: allExcluded ? t.quarantineReason ?? children[0].quarantineReason ?? "user_excluded" : void 0
			};
		}
	}
	const active = topics.filter(isActiveStudyTopic);
	const nonExcluded = active.length > 0 ? active : topics.filter((t) => !t.excluded);
	return {
		topics,
		coreStartPage: nonExcluded.length > 0 ? Math.min(...nonExcluded.map((t) => t.startPage)) : 1,
		coreEndPage: nonExcluded.length > 0 ? Math.max(...nonExcluded.map((t) => t.endPage)) : maxPage
	};
}
/**
* Helper converting an array of `ParsedTocEntry` directly into full `TopicSection[]`
* with inferred `endPage` spans clamped to `totalPages`.
*/
function buildTopicsFromParsedToc(bookId, entries, totalPages, pageOffset, pageSamples) {
	const outlineNodes = buildOutlineTreeFromParsedToc(entries, totalPages, pageOffset);
	if (outlineNodes.length === 0) return {
		topics: [],
		coreStartPage: 1,
		coreEndPage: totalPages
	};
	const built = buildTopicsFromOutline(bookId, outlineNodes, totalPages, pageSamples);
	return {
		topics: built.topics,
		coreStartPage: built.coreStartPage,
		coreEndPage: built.coreEndPage
	};
}
/**
* Computes how strongly a candidate PDF page's prominent/upper typography matches
* a target chapter/section title (scoring bold or oversized heading spans higher
* than casual body-text mentions or back-matter index hits).
*/
function scoreHeadingMatchOnLayout(targetTitle, layout) {
	const words = normalizeMatchWords(targetTitle).slice(0, 5);
	if (words.length === 0) return 0;
	const fonts = layout.spans.map((s) => s.fontSize).filter((f) => f > 0).sort((a, b) => a - b);
	const medianFont = fonts[Math.floor(fonts.length * .5)] || 10;
	const pageHeight = Math.max(200, layout.pageHeight || 792);
	const ordered = extractColumnOrderedLines(layout);
	const topJoined = ordered.lines.slice(0, 4).map((l) => l.text).join(" ").toLowerCase();
	if (/\b(index|references|bibliography)\b/i.test(topJoined)) return 0;
	let bestLineScore = 0;
	for (const line of ordered.lines.slice(0, 18)) {
		const lineLower = line.text.toLowerCase();
		const hits = words.filter((w) => lineLower.includes(w)).length;
		if (hits === 0) continue;
		if (hits < (words.length === 1 ? 1 : Math.min(2, words.length))) continue;
		let score = hits * 2;
		const fontRatio = (line.fontSize || medianFont) / medianFont;
		if (line.isBold) score += 2;
		if (fontRatio >= 1.15) score += 2.5;
		if (fontRatio >= 1.35) score += 1.5;
		if (typeof line.y === "number" && line.y <= pageHeight * .48) score += 1.5;
		const numMatch = sanitizeOutlineTitle(targetTitle).match(/^(?:chapter\s+)?(\d{1,3})\b/i);
		if (numMatch) {
			const chNum = numMatch[1];
			const topWindow = ordered.lines.slice(0, 6).map((l) => l.text).join(" ");
			if (new RegExp(`\\b(?:chapter\\s+)?${chNum}\\b`, "i").test(topWindow)) score += 2;
		}
		if (score > bestLineScore) bestLineScore = score;
	}
	return bestLineScore;
}
/**
* Anchor-Guided Pass 2:
* Selects spread-out anchor entries from a parsed printed TOC, probes candidate pages in the
* actual PDF body using typography/bold-weight matching, locks onto the consensus
* `Printed p. 1 = PDF p. N` offset, and snaps minor ±2 page anchor drift.
*/
async function anchorGuidePrintedTocEntries(params) {
	const { entries, totalPages, tocLastPdfPage, initialOffsetDetection, loadPageLayout, onProgress, lockUserOffset = false } = params;
	const anchorCandidates = entries.map((entry, idx) => ({
		entry,
		idx
	})).filter(({ entry }) => !classifyBoilerplateTitle(entry.title) && entry.printedPage >= 1 && normalizeMatchWords(entry.title).length >= 1);
	if (anchorCandidates.length === 0 || totalPages < 4) return {
		entries: [...entries],
		offsetDetection: initialOffsetDetection,
		verifiedAnchorCount: 0
	};
	const selectedAnchors = [];
	const targetSampleCount = Math.min(8, anchorCandidates.length);
	for (let i = 0; i < targetSampleCount; i++) {
		const chosen = anchorCandidates[Math.floor(i * (anchorCandidates.length - 1) / Math.max(1, targetSampleCount - 1))];
		if (!selectedAnchors.some((a) => a.idx === chosen.idx)) selectedAnchors.push(chosen);
	}
	const layoutCache = /* @__PURE__ */ new Map();
	const getLayoutCached = async (p) => {
		if (p < 1 || p > totalPages) return null;
		if (layoutCache.has(p)) return layoutCache.get(p) ?? null;
		const loaded = await loadPageLayout(p);
		layoutCache.set(p, loaded);
		return loaded;
	};
	let lockedOffset = initialOffsetDetection.pageOffset;
	let bestConfidence = initialOffsetDetection.confidence;
	let sourceLabel = initialOffsetDetection.sourceLabel;
	if (!lockUserOffset && initialOffsetDetection.confidence !== "high") {
		onProgress?.("Anchor-verifying printed page numbers against chapter headings…");
		const probeAnchors = selectedAnchors.slice(0, 4);
		const minCandidateOffset = Math.max(0, tocLastPdfPage - probeAnchors[0].entry.printedPage);
		const maxCandidateOffset = Math.min(Math.max(48, tocLastPdfPage + 45), totalPages - 1);
		const offsetScoreMap = /* @__PURE__ */ new Map();
		for (const anchor of probeAnchors) for (let off = minCandidateOffset; off <= maxCandidateOffset; off++) {
			const candidatePdfPage = anchor.entry.printedPage + off;
			if (candidatePdfPage < 1 || candidatePdfPage > totalPages) continue;
			if (candidatePdfPage <= tocLastPdfPage && tocLastPdfPage > 3 && off > 0) continue;
			const layout = await getLayoutCached(candidatePdfPage);
			if (!layout) continue;
			const matchScore = scoreHeadingMatchOnLayout(anchor.entry.title, layout);
			if (matchScore >= 4) {
				const prev = offsetScoreMap.get(off) ?? {
					score: 0,
					hits: 0
				};
				offsetScoreMap.set(off, {
					score: prev.score + matchScore,
					hits: prev.hits + 1
				});
			}
		}
		if (offsetScoreMap.size === 0 && minCandidateOffset > 0) for (const anchor of probeAnchors.slice(0, 3)) {
			const layout = await getLayoutCached(anchor.entry.printedPage);
			if (!layout) continue;
			const matchScore = scoreHeadingMatchOnLayout(anchor.entry.title, layout);
			if (matchScore >= 4) {
				const prev = offsetScoreMap.get(0) ?? {
					score: 0,
					hits: 0
				};
				offsetScoreMap.set(0, {
					score: prev.score + matchScore,
					hits: prev.hits + 1
				});
			}
		}
		let bestOff = lockedOffset;
		let bestTotalScore = 0;
		let bestHits = 0;
		for (const [off, agg] of offsetScoreMap.entries()) {
			const weighted = agg.score + agg.hits * 3;
			if (weighted > bestTotalScore) {
				bestTotalScore = weighted;
				bestOff = off;
				bestHits = agg.hits;
			}
		}
		if (bestHits >= 2 || probeAnchors.length <= 2 && bestTotalScore >= 6) {
			lockedOffset = bestOff;
			bestConfidence = bestHits >= 2 ? "high" : "medium";
			const p1 = lockedOffset + 1;
			sourceLabel = `Anchor-verified against ${bestHits} body headings (Printed p. 1 = PDF p. ${p1})`;
		}
	}
	let verifiedAnchorCount = 0;
	const snappedByIdx = /* @__PURE__ */ new Map();
	for (const anchor of selectedAnchors) {
		const basePage = typeof anchor.entry.resolvedPdfPage === "number" ? anchor.entry.resolvedPdfPage : anchor.entry.printedPage + lockedOffset;
		let bestPage = null;
		let bestScore = 0;
		for (const delta of [
			0,
			-1,
			1,
			-2,
			2
		]) {
			const candidate = Math.round(basePage + delta);
			if (candidate < 1 || candidate > totalPages) continue;
			const layout = await getLayoutCached(candidate);
			if (!layout) continue;
			const sc = scoreHeadingMatchOnLayout(anchor.entry.title, layout);
			const prefScore = delta === 0 ? sc + .5 : sc;
			if (sc >= 4 && prefScore > bestScore) {
				bestScore = prefScore;
				bestPage = candidate;
			}
		}
		if (bestPage !== null) {
			verifiedAnchorCount += 1;
			if (bestPage !== Math.round(basePage)) snappedByIdx.set(anchor.idx, bestPage);
		}
	}
	const updatedEntries = entries.map((entry, idx) => {
		const snapped = snappedByIdx.get(idx);
		if (typeof snapped === "number") return {
			...entry,
			resolvedPdfPage: snapped
		};
		return entry;
	});
	const printedPage1PdfPage = Math.max(1, lockedOffset + 1);
	if (verifiedAnchorCount >= 2 && bestConfidence !== "high") {
		bestConfidence = "high";
		sourceLabel = lockUserOffset ? `User offset verified against ${verifiedAnchorCount} body headings (Printed p. 1 = PDF p. ${printedPage1PdfPage})` : `Anchor-verified against ${verifiedAnchorCount} body headings (Printed p. 1 = PDF p. ${printedPage1PdfPage})`;
	}
	return {
		entries: updatedEntries,
		offsetDetection: {
			printedPage1PdfPage,
			pageOffset: lockedOffset,
			confidence: bestConfidence,
			sourceLabel,
			verifiedAnchorCount
		},
		verifiedAnchorCount
	};
}
/**
* Anchor-Guided Pass 3:
* Full-book typography, bold-weight, and running-header-filtered heading discovery for
* textbooks with NO printed Table of Contents or when forced by the user.
*/
async function extractAnchorGuidedBodyHeadings(params) {
	const { pageCount, loadPageLayout, onProgress } = params;
	const totalPages = Math.max(1, pageCount);
	const pages = [];
	const bodyFontSamples = [];
	const topRepeatedCounts = /* @__PURE__ */ new Map();
	for (let p = 1; p <= totalPages; p++) {
		if (p === 1 || p % 40 === 0 || p === totalPages) {
			const pct = Math.min(100, Math.round(p / totalPages * 100));
			onProgress?.(`Scanning page ${p} of ${totalPages} for chapter headings (${pct}%)…`);
		}
		const layout = await loadPageLayout(p);
		if (!layout || layout.spans.length === 0) continue;
		const ordered = extractColumnOrderedLines(layout);
		const pageH = Math.max(200, layout.pageHeight || 792);
		const normalizedLines = [];
		for (const l of ordered.lines) {
			const clean = sanitizeOutlineTitle(l.text);
			if (!clean) continue;
			const fs = l.fontSize ?? 10;
			const yNorm = typeof l.y === "number" ? l.y / pageH : .5;
			if (clean.length >= 28 && yNorm >= .12 && yNorm <= .9) bodyFontSamples.push(fs);
			if (yNorm <= .55 && clean.length >= 2 && clean.length <= 130) normalizedLines.push({
				text: clean,
				fontSize: fs,
				isBold: Boolean(l.isBold),
				yNorm,
				x: l.x ?? 0
			});
		}
		for (const topLine of normalizedLines.filter((nl) => nl.yNorm <= .11).slice(0, 2)) {
			const headerKey = topLine.text.replace(/\d+/g, "#").toLowerCase().trim();
			if (headerKey.length >= 3) topRepeatedCounts.set(headerKey, (topRepeatedCounts.get(headerKey) ?? 0) + 1);
		}
		if (normalizedLines.length > 0) pages.push({
			pageNumber: p,
			lines: normalizedLines.slice(0, 12)
		});
	}
	if (pages.length === 0) return {
		outlineNodes: [],
		headingCount: 0
	};
	bodyFontSamples.sort((a, b) => a - b);
	const medianBodyFont = bodyFontSamples.length >= 10 ? bodyFontSamples[Math.floor(bodyFontSamples.length * .5)] : 10;
	const isRunningHeader = (text, yNorm) => {
		if (yNorm > .12) return false;
		const key = text.replace(/\d+/g, "#").toLowerCase().trim();
		return (topRepeatedCounts.get(key) ?? 0) >= Math.max(3, Math.floor(totalPages * .04));
	};
	const detected = [];
	for (const pg of pages) {
		const eligible = pg.lines.filter((l) => !isRunningHeader(l.text, l.yNorm) && (!isUnlabeledNumericOrRomanTitle(l.text) || /^(?:chapter|ch\.?|section|part|unit|module|appendix|volume)\s+[ivxlcdm\d]+[.:]?$/i.test(l.text)));
		if (eligible.length === 0) continue;
		for (let i = 0; i < Math.min(eligible.length, 6); i++) {
			const cur = eligible[i];
			const ratio = cur.fontSize / Math.max(6, medianBodyFont);
			const isExplicitSection = /^(?:part|section|unit|module|volume)\s+[ivxlcdm\d]+\b/i.test(cur.text);
			const isExplicitChapter = /^(?:chapter|ch\.?)\s+\d+\b/i.test(cur.text);
			const isNumberedHeading = /^\d{1,3}(?:\.\d{1,2})?\s+[A-Z]/.test(cur.text);
			if ((isExplicitChapter || isExplicitSection) && cur.text.length <= 24 && i + 1 < eligible.length) {
				const next = eligible[i + 1];
				if ((next.fontSize / Math.max(6, medianBodyFont) >= 1.15 || next.isBold) && next.text.length >= 3 && !/[.!?]$/.test(next.text)) {
					detected.push({
						title: `${cur.text}: ${next.text}`,
						pageNumber: pg.pageNumber,
						tierScore: isExplicitSection ? next.fontSize + 8 : next.fontSize + 2,
						isMajorPart: isExplicitSection
					});
					break;
				}
			}
			if ((isExplicitSection || isExplicitChapter || ratio >= 1.24 && cur.text.length >= 4 && cur.text.length <= 120 || cur.isBold && ratio >= 1.08 && cur.yNorm <= .35 && cur.text.length >= 4 && cur.text.length <= 95 && !/[.,;]$/.test(cur.text) || isNumberedHeading && (cur.isBold || ratio >= 1.12) && cur.yNorm <= .4) && !/[.!?]$/.test(cur.text)) {
				let fullTitle = cur.text;
				if (i + 1 < eligible.length) {
					const next = eligible[i + 1];
					if (Math.abs(next.fontSize - cur.fontSize) <= 1.2 && next.isBold === cur.isBold && next.yNorm - cur.yNorm <= .06 && next.text.length >= 3 && next.text.length <= 75 && !/[.!?]$/.test(next.text) && !/^\d{1,3}\s/.test(next.text)) fullTitle = `${fullTitle} ${next.text}`;
				}
				if (!isUnlabeledNumericOrRomanTitle(fullTitle) && !/^(?:figure|table|box|key\s+points?|summary|case\s+study)\s+\d+/i.test(fullTitle)) {
					detected.push({
						title: fullTitle,
						pageNumber: pg.pageNumber,
						tierScore: isExplicitSection ? cur.fontSize + 8 : cur.fontSize + (cur.isBold ? 1.5 : 0),
						isMajorPart: isExplicitSection
					});
					break;
				}
			}
		}
	}
	if (detected.length === 0) return {
		outlineNodes: [],
		headingCount: 0
	};
	const deduped = [];
	for (const h of detected) {
		const prev = deduped[deduped.length - 1];
		if (prev && prev.title.toLowerCase() === h.title.toLowerCase() && h.pageNumber - prev.pageNumber <= 3) continue;
		deduped.push(h);
	}
	const hasExplicitParts = deduped.some((d) => d.isMajorPart);
	const scores = deduped.map((d) => d.tierScore).sort((a, b) => b - a);
	const topTierFloor = scores[Math.min(scores.length - 1, Math.floor(scores.length * .18))] ?? scores[0];
	const minTier = scores[scores.length - 1] ?? 10;
	const hasTierSpread = scores[0] - minTier >= 3.5;
	return {
		outlineNodes: buildOutlineTreeFromParsedToc(deduped.map((h) => {
			let depth = 0;
			if (hasExplicitParts) depth = h.isMajorPart ? 0 : 1;
			else if (hasTierSpread && h.tierScore < topTierFloor - 1.2) depth = 1;
			return {
				title: h.title,
				printedPage: h.pageNumber,
				resolvedPdfPage: h.pageNumber,
				depth
			};
		}), totalPages, 0),
		headingCount: deduped.length
	};
}
var mupdfModulePromise = null;
/**
* Identifies non-fatal MuPDF C font/spec diagnostic warnings (e.g., medical PDFs
* with subset font descriptors whose ascent/descent metadata triggers repeated
* stderr warnings) so they do not spam browser `console.error`.
*/
function isBenignMuPdfWarning(message) {
	if (typeof message !== "string") return false;
	const trimmed = message.trim();
	if (!trimmed) return false;
	return /^warning:\s*/i.test(trimmed) || /\bbogus font\b/i.test(trimmed) || /^\.{3}\s*repeated\s+\d+\s+times/i.test(trimmed);
}
/**
* Lazily loads MuPDF WASM once on demand and configures the browser/Android WebView
* WASM path (`/mupdf-wasm.wasm`) without modifying Node unit-test resolution.
*/
async function loadMuPdfModule() {
	if (!mupdfModulePromise) mupdfModulePromise = (async () => {
		const g = globalThis;
		const isBrowserLike = typeof window !== "undefined" || typeof self !== "undefined" && typeof process === "undefined";
		const existing = g.$libmupdf_wasm_Module;
		const prevPrintErr = existing?.printErr;
		g.$libmupdf_wasm_Module = {
			...existing,
			...isBrowserLike && !existing?.locateFile ? { locateFile: (file) => file.endsWith(".wasm") ? "/mupdf-wasm.wasm" : file } : {},
			printErr: (message) => {
				if (isBenignMuPdfWarning(message)) return;
				if (prevPrintErr) prevPrintErr(message);
				else console.error(message);
			}
		};
		const mod = await __vitePreload(() => import("./mupdf-B2FTOI9W.js"), __vite__mapDeps([0,1,2]));
		try {
			mod.setLog?.({
				warning: () => {},
				error: (message) => {
					if (isBenignMuPdfWarning(message)) return;
					console.error("[MuPDF]", message);
				}
			});
		} catch {}
		return mod;
	})();
	return mupdfModulePromise;
}
/**
* Opens raw PDF bytes inside MuPDF WASM and exposes column/font/link-aware page layouts
* with strict C-pointer cleanup on every page access and close.
*/
async function openMuPdfFromBytes(bytes) {
	const doc = (await loadMuPdfModule()).Document.openDocument(bytes, "application/pdf");
	const numPages = Math.max(1, doc.countPages());
	return {
		numPages,
		getPageLabel(pdfPageNumber) {
			const idx = pdfPageNumber - 1;
			if (idx < 0 || idx >= numPages) return null;
			const page = doc.loadPage(idx);
			try {
				const label = page.getLabel();
				return label ? label.trim() : null;
			} catch {
				return null;
			} finally {
				page.destroy();
			}
		},
		loadStructuredPage(pdfPageNumber) {
			const idx = pdfPageNumber - 1;
			if (idx < 0 || idx >= numPages) return null;
			const page = doc.loadPage(idx);
			try {
				const bounds = page.getBounds();
				const pageWidth = Math.max(1, (bounds[2] ?? 612) - (bounds[0] ?? 0));
				const pageHeight = Math.max(1, (bounds[3] ?? 792) - (bounds[1] ?? 0));
				const originX = bounds[0] ?? 0;
				const originY = bounds[1] ?? 0;
				const stext = page.toStructuredText("preserve-whitespace");
				let parsed = {};
				try {
					parsed = JSON.parse(stext.asJSON(1));
				} finally {
					stext.destroy();
				}
				const spans = [];
				for (const block of parsed.blocks ?? []) {
					if (block.type !== "text" || !block.lines) continue;
					for (const line of block.lines) {
						const text = (line.text ?? "").replace(/\r/g, "");
						if (!text.trim()) continue;
						const bx = (line.bbox?.x ?? line.x ?? 0) - originX;
						const by = (line.bbox?.y ?? 0) - originY;
						const bw = Math.max(1, line.bbox?.w ?? text.length * 4);
						const bh = Math.max(1, line.bbox?.h ?? line.font?.size ?? 10);
						const fontSize = Math.max(4, line.font?.size ?? bh * .85);
						const fontName = line.font?.name ?? "";
						const isBold = line.font?.weight === "bold" || /bold|black|heavy|demi|semibold/i.test(fontName);
						const isItalic = line.font?.style === "italic" || /italic|oblique/i.test(fontName);
						spans.push({
							text,
							x0: bx,
							y0: by,
							x1: bx + bw,
							y1: by + bh,
							fontSize,
							isBold,
							isItalic
						});
					}
				}
				const links = [];
				const rawLinks = page.getLinks();
				for (const lnk of rawLinks) try {
					if (!lnk.isExternal()) {
						const targetIdx = doc.resolveLink(lnk);
						if (targetIdx >= 0 && targetIdx < numPages) {
							const rect = lnk.getBounds();
							links.push({
								x0: rect[0] - originX,
								y0: rect[1] - originY,
								x1: rect[2] - originX,
								y1: rect[3] - originY,
								targetPdfPage: targetIdx + 1
							});
						}
					}
				} catch {} finally {
					lnk.destroy();
				}
				return {
					pageNumber: pdfPageNumber,
					pageWidth,
					pageHeight,
					spans,
					links
				};
			} finally {
				page.destroy();
			}
		},
		destroy() {
			try {
				doc.destroy();
			} catch {}
		}
	};
}
/**
* Loads raw PDF bytes safely for MuPDF WASM if source size is within mobile RAM bounds.
* Returns `null` cleanly for huge (> 120 MB) textbooks or when SAF file read is declined.
*/
async function tryReadSourceBytesForMuPdf(source, onProgress) {
	if (source instanceof Blob) {
		if (source.size <= 0 || source.size > 0x7800000) return null;
		onProgress?.("Preparing PDF for Anchor-Guided MuPDF scan…");
		return new Uint8Array(await source.arrayBuffer());
	}
	if (!source.safUri || source.fileSizeBytes <= 0 || source.fileSizeBytes > 0x7800000) return null;
	if (!isNativeAndroid()) return null;
	onProgress?.("Streaming PDF into offline MuPDF engine…");
	return readFullPdfBytesFromNativeSaf(source.safUri, source.fileSizeBytes, (pct) => {
		if (pct % 20 === 0 || pct >= 99) onProgress?.(`Loading PDF for MuPDF scan (${pct}%)…`);
	});
}
function extractIsbnFromPageText(text) {
	const m = text.match(/\b(?:ISBN(?:-1[03])?:?\s*)((?:97[89][-\s]?)?\d[-\d\s]{8,16}[\dXx])\b/i);
	if (!m) return void 0;
	const digits = m[1].replace(/[-\s]/g, "").toUpperCase();
	return digits.length === 10 || digits.length === 13 ? digits : void 0;
}
/**
* Executes the full Anchor-Guided TOC pipeline over any `StructuredPageLayout` provider
* (backed either by offline MuPDF WASM or byte-range streamed fallback):
*   Pass 1: Column-aware multi-column / single-column printed Contents extraction
*   Pass 2: Consensus body-anchor offset locking & ±2 page snap verification
*   Pass 3: Full-book typography + bold-weight + running-header-filtered body heading scan
*/
async function runAnchorGuidedStructureExtraction(params) {
	const { bookId, totalPages, engineUsed, loadPageLayout, getPageLabels, onProgress, options } = params;
	const numPages = Math.max(1, totalPages);
	const pageSamplesMap = /* @__PURE__ */ new Map();
	const layoutCache = /* @__PURE__ */ new Map();
	const loadLayoutCached = async (p) => {
		if (p < 1 || p > numPages) return null;
		if (layoutCache.has(p)) return layoutCache.get(p) ?? null;
		const layout = await loadPageLayout(p);
		layoutCache.set(p, layout);
		if (layout && !pageSamplesMap.has(p)) {
			const ordered = extractColumnOrderedLines(layout);
			pageSamplesMap.set(p, {
				pageNumber: p,
				text: ordered.fullText,
				wordCount: ordered.fullText.split(/\s+/).filter(Boolean).length
			});
		}
		return layout;
	};
	let isbn;
	const frontProbeLimit = Math.min(numPages, 10);
	for (let p = 1; p <= frontProbeLimit; p++) {
		await loadLayoutCached(p);
		const s = pageSamplesMap.get(p);
		if (s && !isbn) isbn = extractIsbnFromPageText(s.text);
	}
	if (!options?.forceBodyHeadingsOnly) {
		const defaultFrontLimit = Math.min(numPages, Math.max(44, Math.ceil(numPages * .14)));
		const scanStart = Math.max(1, Math.min(numPages, options?.tocStartPage ?? 1));
		const scanEnd = Math.max(scanStart, Math.min(numPages, options?.tocEndPage ?? defaultFrontLimit));
		const explicitUserRange = options?.tocStartPage !== void 0 || options?.tocEndPage !== void 0;
		onProgress?.(`${engineUsed === "mupdf_wasm" ? "MuPDF" : "Stream"} scanning pages ${scanStart}–${scanEnd} for Contents…`);
		const clusters = [];
		let currentCluster = null;
		for (let p = scanStart; p <= scanEnd; p++) {
			const layout = await loadLayoutCached(p);
			if (!layout) continue;
			const ordered = extractColumnOrderedLines(layout);
			const sample = pageSamplesMap.get(p) ?? {
				pageNumber: p,
				text: ordered.fullText,
				wordCount: ordered.fullText.split(/\s+/).filter(Boolean).length
			};
			const internalLinkCount = layout.links?.length ?? 0;
			if (explicitUserRange ? ordered.lines.length >= 2 : isPrintedTocPageCandidate(sample, numPages, {
				previousWasToc: Boolean(currentCluster),
				internalLinkCount
			})) {
				if (!currentCluster) currentCluster = {
					startPage: p,
					endPage: p,
					maxColumns: ordered.columnCount,
					lines: [...ordered.lines],
					nonTocGap: 0
				};
				else {
					currentCluster.endPage = p;
					currentCluster.maxColumns = Math.max(currentCluster.maxColumns, ordered.columnCount);
					currentCluster.lines.push(...ordered.lines);
					currentCluster.nonTocGap = 0;
				}
			} else if (currentCluster) {
				currentCluster.nonTocGap += 1;
				if (currentCluster.nonTocGap >= 2) {
					clusters.push({
						startPage: currentCluster.startPage,
						endPage: currentCluster.endPage,
						maxColumns: currentCluster.maxColumns,
						lines: currentCluster.lines
					});
					currentCluster = null;
				}
			}
		}
		if (currentCluster) clusters.push({
			startPage: currentCluster.startPage,
			endPage: currentCluster.endPage,
			maxColumns: currentCluster.maxColumns,
			lines: currentCluster.lines
		});
		if (clusters.length > 0) {
			let bestCluster = clusters[0];
			let bestParsed = parsePrintedTocFromPositionedLines(bestCluster.lines);
			for (let i = 1; i < clusters.length; i++) {
				const candidateParsed = parsePrintedTocFromPositionedLines(clusters[i].lines);
				if (candidateParsed.length > bestParsed.length) {
					bestCluster = clusters[i];
					bestParsed = candidateParsed;
				}
			}
			const minRequired = explicitUserRange ? 2 : 3;
			if (bestParsed.length >= minRequired) {
				const pageLabels = getPageLabels ? await getPageLabels() : null;
				const lockUserOffset = typeof options?.printedPage1PdfPageOverride === "number" && options.printedPage1PdfPageOverride >= 1 && options.printedPage1PdfPageOverride <= numPages;
				let initialOffset;
				if (lockUserOffset) {
					const p1 = Math.round(options.printedPage1PdfPageOverride);
					initialOffset = {
						printedPage1PdfPage: p1,
						pageOffset: p1 - 1,
						confidence: "high",
						sourceLabel: `User alignment (Printed p. 1 = PDF p. ${p1})`
					};
				} else initialOffset = detectPrintedPageOffset({
					entries: bestParsed,
					totalPages: numPages,
					pageLabels,
					pageSamples: pageSamplesMap
				});
				const anchored = await anchorGuidePrintedTocEntries({
					entries: bestParsed,
					totalPages: numPages,
					tocLastPdfPage: bestCluster.endPage,
					initialOffsetDetection: initialOffset,
					loadPageLayout: loadLayoutCached,
					onProgress,
					lockUserOffset
				});
				const built = buildTopicsFromParsedToc(bookId, anchored.entries, numPages, anchored.offsetDetection.pageOffset, pageSamplesMap);
				if (built.topics.filter(isActiveStudyTopic).length >= 2) return {
					topics: built.topics,
					coreStartPage: built.coreStartPage,
					coreEndPage: built.coreEndPage,
					sections: built.topics.map((t) => ({
						title: t.title,
						chapterTitle: t.chapterTitle,
						startPage: t.startPage,
						endPage: t.endPage,
						excluded: t.excluded
					})),
					isbn,
					usedPrintedToc: true,
					offsetDetection: anchored.offsetDetection,
					tocPageRange: [bestCluster.startPage, bestCluster.endPage],
					engineUsed,
					strategy: "printed_toc",
					tocColumnCount: bestCluster.maxColumns,
					verifiedAnchorCount: anchored.verifiedAnchorCount,
					replacedEmbeddedOutline: true
				};
			}
		}
	}
	onProgress?.(`${engineUsed === "mupdf_wasm" ? "MuPDF" : "Stream"} scanning textbook pages for bold & display chapter headings…`);
	const bodyHeadings = await extractAnchorGuidedBodyHeadings({
		pageCount: numPages,
		loadPageLayout: loadLayoutCached,
		onProgress
	});
	if (bodyHeadings.outlineNodes.length >= 2) {
		const built = buildTopicsFromOutline(bookId, bodyHeadings.outlineNodes, numPages, pageSamplesMap);
		if (built.topics.filter(isActiveStudyTopic).length >= 2) return {
			topics: built.topics,
			coreStartPage: built.coreStartPage,
			coreEndPage: built.coreEndPage,
			sections: built.topics.map((t) => ({
				title: t.title,
				chapterTitle: t.chapterTitle,
				startPage: t.startPage,
				endPage: t.endPage,
				excluded: t.excluded
			})),
			isbn,
			usedPrintedToc: false,
			engineUsed,
			strategy: "body_headings",
			replacedEmbeddedOutline: true
		};
	}
	const fallback = buildScannedFallbackTopics(bookId, numPages, pageSamplesMap);
	return {
		topics: fallback.topics,
		coreStartPage: fallback.coreStartPage,
		coreEndPage: fallback.coreEndPage,
		sections: fallback.topics.map((t) => ({
			title: t.title,
			startPage: t.startPage,
			endPage: t.endPage,
			excluded: t.excluded
		})),
		isbn,
		usedPrintedToc: false,
		engineUsed,
		strategy: "scanned_fallback"
	};
}
// src/lib/pdfMarginChrome.ts
var DOTTED_DIVIDER_RE = /^[.\-_·•—–=\s]{4,}$/;
var BARE_PAGE_NUM_RE = /^\d{1,5}$/;
var LABELED_PAGE_NUM_RE = /^(?:page|pg\.?|p\.?)\s*\d{1,5}(?:\s*(?:of|\/)\s*\d{1,5})?$/i;
var ROMAN_PAGE_NUM_RE = /^[ivxlcdm]{1,7}$/i;
var DECORATED_PAGE_NUM_RE = /^[-–—|•·[\]()\s]*\d{1,5}[-–—|•·[\]()\s]*$/;
var WATERMARK_RE = /©|\bcopyright\b|\ball rights reserved\b|\bdownloaded\s+(?:from|for|by)\b|\bprinted\s+(?:from|for|by)\b|\blicensed\s+to\b|\bpersonal use only\b|\bsingle user\b|\bclinicalkey\b|\baccessmedicine\b|\bovid\b|\bwolters kluwer\b|\belsevier\b|\bmcgraw[\s-]*hill\b|\blippincott\b|\bspringer\b|\buptodate\b|^\s*(?:isbn|issn|doi)\b[:\s]/i;
var URL_RE = /https?:\/\/\S+/i;
var RUNNING_LABEL_PREFIX_RE = /^(?:chapter|section|part|unit|appendix|module)\s+(?:\d+|[ivxlcdm]+)\b/i;
var FLANKING_PAGE_NUM_RE = /(?:^\d{1,5}\s+\S)|(?:\S\s+\d{1,5}$)/;
var BODY_NUM_FALSE_POSITIVE_RE = /\b(?:mg|mcg|ug|ml|kg|mmhg|cmh2o|meq|iu|hours?|hrs?|days?|minutes?|mins?|seconds?|years?|patients?|table|figure|fig\.?)\s+\d+$/i;
var TITLE_STOPWORDS = /* @__PURE__ */ new Set([
	"the",
	"and",
	"for",
	"from",
	"with",
	"edition",
	"textbook",
	"handbook",
	"clinical",
	"guide",
	"manual",
	"volume",
	"vol",
	"part",
	"chapter",
	"section",
	"page",
	"pages",
	"press",
	"medical",
	"medicine"
]);
function extractSignificantTokens(raw) {
	if (!raw) return [];
	const clean = raw.toLowerCase().replace(/['’]s\b/g, "").replace(/[^a-z0-9\s]/g, " ");
	const out = [];
	for (const part of clean.split(/\s+/)) if (part.length >= 3 && !TITLE_STOPWORDS.has(part) && !/^\d+$/.test(part)) out.push(part);
	return Array.from(new Set(out));
}
function lineMatchesTitleTokens(lineText, titleTokens) {
	if (titleTokens.length === 0) return false;
	const lineTokens = new Set(extractSignificantTokens(lineText));
	if (lineTokens.size === 0) return false;
	let hits = 0;
	for (const tk of titleTokens) if (lineTokens.has(tk)) hits++;
	if (titleTokens.length === 1) return hits >= 1 && lineTokens.size <= 6;
	if (titleTokens.length === 2) return hits >= 2 || hits >= 1 && lineTokens.size <= 4;
	return hits >= 2 || hits / titleTokens.length >= .5;
}
/**
* Classifies top/bottom PDF margin chrome lines (running book/chapter titles,
* headers, footers, bare/labeled page numbers, copyright/download watermarks)
* while safeguarding genuine body prose and larger in-page section headings.
*
* Expects PDF user-space coordinates (bottom-left origin, higher Y = higher on page).
* Returns a Set containing the 0-based indices into `lines` flagged as chrome.
*/
function classifyPageMarginChromeLines(lines, context) {
	const chromeIndices = /* @__PURE__ */ new Set();
	if (lines.length === 0) return chromeIndices;
	let maxY2 = 0;
	for (const line of lines) if (line.y2 > maxY2) maxY2 = line.y2;
	const pageHeight = context?.pageHeight && context.pageHeight > 100 ? context.pageHeight : Math.max(792, maxY2 + 36);
	const meta = lines.map((line, idx) => {
		const midY = (line.y1 + line.y2) * .5;
		return {
			idx,
			midY,
			yFraction: Math.max(0, Math.min(1, 1 - midY / pageHeight)),
			font: Math.max(4, line.fontSize ?? Math.max(4, line.y2 - line.y1)),
			text: line.text.replace(/\s+/g, " ").trim()
		};
	});
	for (const m of meta) if (m.text && DOTTED_DIVIDER_RE.test(m.text)) chromeIndices.add(m.idx);
	const topToBottom = [...meta].sort((a, b) => b.midY - a.midY);
	const interiorBody = topToBottom.filter((m) => m.yFraction >= .105 && m.yFraction <= .895 && m.text.length >= 16);
	const fontPool = interiorBody.length > 0 ? interiorBody : topToBottom.filter((m) => m.text.length >= 16);
	const fontSamples = (fontPool.length > 0 ? fontPool : topToBottom).map((m) => m.font).sort((a, b) => a - b);
	const medianBodyFont = fontSamples.length > 0 ? fontSamples[Math.floor(fontSamples.length * .5)] : 10.5;
	const lineSteps = [];
	for (let i = 1; i < interiorBody.length; i++) {
		const step = interiorBody[i - 1].midY - interiorBody[i].midY;
		if (step > 4 && step < medianBodyFont * 2.6) lineSteps.push(step);
	}
	lineSteps.sort((a, b) => a - b);
	const medianLineStep = lineSteps.length > 0 ? lineSteps[Math.floor(lineSteps.length * .5)] : medianBodyFont * 1.35;
	const bookTokens = extractSignificantTokens(context?.bookTitle);
	const topicTokens = extractSignificantTokens(context?.topicTitle);
	const isEdgeChromeCandidate = (m, edge, inwardGap) => {
		const text = m.text;
		if (!text) return false;
		if (chromeIndices.has(m.idx)) return true;
		const yf = m.yFraction;
		if (!(edge === "top" ? yf <= .115 : yf >= .885)) return false;
		if (text.length <= 160 && WATERMARK_RE.test(text)) return true;
		if ((edge === "top" ? yf <= .095 : yf >= .905) && text.length <= 120 && URL_RE.test(text)) return true;
		if (!(edge === "top" ? yf <= .095 : yf >= .905)) return false;
		if (BARE_PAGE_NUM_RE.test(text) || LABELED_PAGE_NUM_RE.test(text) || DECORATED_PAGE_NUM_RE.test(text)) return true;
		if ((edge === "top" ? yf <= .088 : yf >= .912) && ROMAN_PAGE_NUM_RE.test(text)) return true;
		if (m.font >= medianBodyFont * 1.16) return false;
		if (/[,;\-]$/.test(text) || /^[a-z]/.test(text)) return false;
		if ((edge === "top" ? yf <= .092 : yf >= .908) && text.length <= 100 && m.font <= medianBodyFont * 1.12 && FLANKING_PAGE_NUM_RE.test(text) && !/^\d{1,2}\.\s+[A-Z]/.test(text) && !BODY_NUM_FALSE_POSITIVE_RE.test(text)) return true;
		if (!(edge === "top" ? yf <= .088 : yf >= .912)) return false;
		if (text.length <= 105 && m.font <= medianBodyFont * 1.08) {
			if (lineMatchesTitleTokens(text, bookTokens) || lineMatchesTitleTokens(text, topicTokens)) return true;
			if (RUNNING_LABEL_PREFIX_RE.test(text) && ((edge === "top" ? yf <= .075 : yf >= .925) || inwardGap >= medianLineStep * 1.18)) return true;
		}
		if (text.length <= 90 && m.font <= medianBodyFont * .92 && ((edge === "top" ? yf <= .062 : yf >= .938) || inwardGap >= medianLineStep * 1.12)) return true;
		const isOuterMargin = edge === "top" ? yf <= .062 : yf >= .938;
		const isIsolatedFromBody = interiorBody.length === 0 || inwardGap >= medianLineStep * 1.24;
		if (isOuterMargin && isIsolatedFromBody && text.length <= 72 && m.font <= medianBodyFont * 1.05 && !/[.?!]$/.test(text)) return true;
		return false;
	};
	for (let i = 0; i < topToBottom.length; i++) {
		const cur = topToBottom[i];
		if (cur.yFraction > .115) break;
		const next = i + 1 < topToBottom.length ? topToBottom[i + 1] : null;
		if (isEdgeChromeCandidate(cur, "top", next ? cur.midY - next.midY : Number.POSITIVE_INFINITY)) chromeIndices.add(cur.idx);
		else break;
	}
	for (let i = topToBottom.length - 1; i >= 0; i--) {
		const cur = topToBottom[i];
		if (cur.yFraction < .885) break;
		const prev = i - 1 >= 0 ? topToBottom[i - 1] : null;
		if (isEdgeChromeCandidate(cur, "bottom", prev ? prev.midY - cur.midY : Number.POSITIVE_INFINITY)) chromeIndices.add(cur.idx);
		else break;
	}
	return chromeIndices;
}
// src/lib/pdfReflowEngine.ts
var TABLE_CAPTION_RE = /^\s*(?:table|tab\.?|box)\s+\d+(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
var FIGURE_CAPTION_RE = /^\s*(?:figure|fig\.?|algorithm|diagram|flowchart|chart|scheme|ecg|graph)\s+\d*(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
var DOTTED_LEADER_RE = /^[.\u00B7\u2022…_\-–—\s'`,:;]{6,}$/;
var BULLET_OR_LIST_MARKER_RE = /^([•●▪▸◦❖■◆\-–—]|\(\d{1,2}\)|\d{1,2}[.)]|\([a-zA-Z]\)|[a-z][.)]|[A-Z]\)|[A-Z]\.(?!\S))\s+(\S.*)$/;
/**
* Expands Unicode typographic ligatures (ff, fi, fl, ffi, ffl, st), PDF PUA bullet glyphs,
* Unicode hyphens (\u2010, \u2011), and non-breaking spaces commonly emitted by medical PDFs.
*/
function normalizePdfTextLigatures(raw) {
	if (!raw) return "";
	return raw.replace(/\uFB00/g, "ff").replace(/\uFB01/g, "fi").replace(/\uFB02/g, "fl").replace(/\uFB03/g, "ffi").replace(/\uFB04/g, "ffl").replace(/\uFB05/g, "st").replace(/\uFB06/g, "st").replace(/[\uF0B7\u25CF\u2219]/g, "•").replace(/\uF0A7/g, "▪").replace(/[\uF0D8\u2023]/g, "▸").replace(/\u25E6/g, "◦").replace(/[\u2010\u2011]/g, "-").replace(/\u00A0/g, " ").replace(/\u00AD/g, "");
}
function getEffectiveSpanWidth(sp, textLen) {
	if (typeof sp.width === "number" && Number.isFinite(sp.width) && sp.width > 0) return sp.width;
	const len = textLen ?? normalizePdfTextLigatures(sp.str).trim().length;
	return Math.max(sp.fontSize * .35, len * sp.fontSize * .45);
}
function isFontBold(fontName) {
	return Boolean(fontName && /(?:bold|black|heavy|demi|semibold|extrabold|ultrabold|-bd\b|-medi\b|medium|\.b(?:i)?\b|cmbx)/i.test(fontName));
}
function isFontItalic(fontName) {
	return Boolean(fontName && /(?:italic|oblique|slant|-it\b|-obl\b|ital|\.i\b|\.bi\b|cmti)/i.test(fontName));
}
function isFontSans(sp) {
	if (typeof sp.isSans === "boolean") return sp.isSans;
	if (!sp.fontName) return false;
	if (/sans-serif|helvetica|arial|myriad|calibri|frutiger|univers|futura|inter|roboto|segoe|tahoma|verdana|gothic|gill|optima|trebuchet|avenir|proxima|lato|open\s*sans|source\s*sans/i.test(sp.fontName)) return true;
	return false;
}
function isNeutralBodyColor(hex) {
	if (!hex) return true;
	const clean = hex.replace("#", "");
	if (clean.length !== 6) return true;
	const r = parseInt(clean.slice(0, 2), 16);
	const g = parseInt(clean.slice(2, 4), 16);
	const b = parseInt(clean.slice(4, 6), 16);
	if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return true;
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	if (max - min < 22 && (max < 95 || min > 235)) return true;
	return false;
}
function resolveSpanFontKey(sp) {
	if (sp.fontKey && sp.fontKey.trim()) return sp.fontKey.trim();
	if (!sp.fontName) return void 0;
	return sp.fontName.trim().split(/\s+/)[0] || void 0;
}
function normalizeInlineRuns(runs) {
	const merged = [];
	for (const run of runs) {
		if (!run.text) continue;
		const prev = merged[merged.length - 1];
		if (prev && Boolean(prev.bold) === Boolean(run.bold) && Boolean(prev.italic) === Boolean(run.italic) && Boolean(prev.sup) === Boolean(run.sup) && Boolean(prev.sub) === Boolean(run.sub) && Boolean(prev.sans) === Boolean(run.sans) && (prev.colorHex ?? "") === (run.colorHex ?? "")) prev.text += run.text;
		else merged.push({ ...run });
	}
	return merged;
}
function clampRect(r, pageWidth, pageHeight) {
	const x1 = Math.max(0, Math.min(pageWidth, Math.min(r.x1, r.x2)));
	const x2 = Math.max(0, Math.min(pageWidth, Math.max(r.x1, r.x2)));
	return {
		x1,
		y1: Math.max(0, Math.min(pageHeight, Math.min(r.y1, r.y2))),
		x2,
		y2: Math.max(0, Math.min(pageHeight, Math.max(r.y1, r.y2)))
	};
}
function rectsOverlapOrNear(a, b, pad) {
	return a.x1 <= b.x2 + pad && a.x2 >= b.x1 - pad && a.y1 <= b.y2 + pad && a.y2 >= b.y1 - pad;
}
function unionRects(a, b) {
	return {
		x1: Math.min(a.x1, b.x1),
		y1: Math.min(a.y1, b.y1),
		x2: Math.max(a.x2, b.x2),
		y2: Math.max(a.y2, b.y2)
	};
}
function spanCenterInRect(sp, rect, margin = 2) {
	const w = Math.max(sp.width, sp.str.trim().length * sp.fontSize * .42);
	const cx = sp.x + w * .5;
	const cy = sp.y + sp.fontSize * .35;
	return cx >= rect.x1 - margin && cx <= rect.x2 + margin && cy >= rect.y1 - margin && cy <= rect.y2 + margin;
}
function rectCenterInRect(inner, outer, margin = 2) {
	const cx = (inner.x1 + inner.x2) * .5;
	const cy = (inner.y1 + inner.y2) * .5;
	return cx >= outer.x1 - margin && cx <= outer.x2 + margin && cy >= outer.y1 - margin && cy <= outer.y2 + margin;
}
function filterOuterEdgeVerticalChrome(spans, pageWidth) {
	if (pageWidth <= 0 || spans.length === 0) return spans;
	return spans.filter((sp) => {
		const clean = normalizePdfTextLigatures(sp.str).trim();
		if (!clean) return false;
		const cx = sp.x + getEffectiveSpanWidth(sp, clean.length) * .5;
		const inSideMargin = cx <= pageWidth * .055 || cx >= pageWidth * .945;
		if (sp.isVerticalMargin && (cx <= pageWidth * .085 || cx >= pageWidth * .915)) return false;
		if (inSideMargin && clean.length <= 20 && (/^\d{1,4}$/.test(clean) || /^[A-Z\s]{3,20}$/.test(clean))) return false;
		return true;
	});
}
function groupSpansIntoRows(spans) {
	const valid = spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0);
	if (valid.length === 0) return [];
	const sorted = [...valid].sort((a, b) => b.y - a.y || a.x - b.x);
	const rawGroups = [];
	for (const sp of sorted) {
		const last = rawGroups[rawGroups.length - 1];
		const tol = Math.max(3.2, sp.fontSize * .45);
		if (last && Math.abs(last[0].y - sp.y) <= tol) last.push(sp);
		else rawGroups.push([sp]);
	}
	const rows = [];
	for (const group of rawGroups) {
		group.sort((a, b) => a.x - b.x);
		const cells = [];
		let fullText = "";
		let maxFont = 0;
		let prevRight = null;
		for (const sp of group) {
			const clean = normalizePdfTextLigatures(sp.str).replace(/\s+/g, " ").trim();
			if (!clean) continue;
			const estW = getEffectiveSpanWidth(sp, clean.length);
			const spRight = sp.x + estW;
			maxFont = Math.max(maxFont, sp.fontSize);
			const gap = prevRight !== null ? sp.x - prevRight : 0;
			const isCellBreak = prevRight !== null && gap >= Math.max(15, sp.fontSize * 1.65);
			if (cells.length === 0 || isCellBreak) cells.push({
				x1: sp.x,
				x2: spRight,
				text: clean
			});
			else {
				const cur = cells[cells.length - 1];
				cur.text = Boolean(sp.spaceBefore) || gap > Math.max(1, sp.fontSize * .12) ? `${cur.text} ${clean}` : `${cur.text}${clean}`;
				cur.x2 = Math.max(cur.x2, spRight);
			}
			if (fullText) {
				const needSpace = Boolean(sp.spaceBefore) || gap > Math.max(1, sp.fontSize * .12);
				fullText += needSpace ? ` ${clean}` : clean;
			} else fullText = clean;
			prevRight = spRight;
		}
		if (cells.length === 0) continue;
		const yAvg = group.reduce((sum, g) => sum + g.y, 0) / group.length;
		const yMin = Math.min(...group.map((g) => g.y - g.fontSize * .25));
		const yMax = Math.max(...group.map((g) => g.y + g.fontSize * .95));
		rows.push({
			yAvg,
			yMin,
			yMax,
			xMin: cells[0].x1,
			xMax: cells[cells.length - 1].x2,
			maxFont: maxFont || 10,
			text: fullText.replace(/\s+/g, " ").trim(),
			spans: group,
			cells
		});
	}
	return rows;
}
/**
* Multi-column textbook layout detector (supports 1, 2, 3, or 4 columns).
* Inspects horizontal gaps across body rows to locate persistent vertical gutters anywhere
* across 15%–85% of page width, immune to single-column ligature/kerning span splits.
*/
function detectMultiColumnLayout(spans, pageWidth, pageHeight) {
	const defaultMid = pageWidth * .5;
	if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 10) return {
		columnCount: 1,
		gutters: [],
		isTwoColumn: false,
		gutterX: defaultMid
	};
	const rows = groupSpansIntoRows(filterOuterEdgeVerticalChrome(spans, pageWidth)).filter((r) => {
		const yFrac = 1 - r.yAvg / pageHeight;
		return yFrac >= .055 && yFrac <= .945;
	});
	if (rows.length < 5) return {
		columnCount: 1,
		gutters: [],
		isTwoColumn: false,
		gutterX: defaultMid
	};
	const minGutterWidth = Math.max(10.5, pageWidth * .016);
	const minGutterX = pageWidth * .16;
	const maxGutterX = pageWidth * .84;
	const gapSamples = [];
	for (let rIdx = 0; rIdx < rows.length; rIdx++) {
		const row = rows[rIdx];
		if (row.xMax - row.xMin < pageWidth * .35) continue;
		if (row.text.split(/\s+/).filter(Boolean).length < 3) continue;
		const sorted = [...row.spans].sort((a, b) => a.x - b.x);
		let runningRight = -1e400;
		let leftChars = 0;
		const totalChars = sorted.reduce((sum, s) => sum + normalizePdfTextLigatures(s.str).trim().length, 0);
		for (let i = 0; i < sorted.length; i++) {
			const sp = sorted[i];
			const spLen = normalizePdfTextLigatures(sp.str).trim().length;
			const spRight = sp.x + getEffectiveSpanWidth(sp, spLen);
			if (i > 0 && runningRight > -1e400) {
				const gap = sp.x - runningRight;
				const gapMid = (runningRight + sp.x) * .5;
				const rightChars = totalChars - leftChars;
				if (gap >= minGutterWidth && gapMid >= minGutterX && gapMid <= maxGutterX && leftChars >= 4 && rightChars >= 4) gapSamples.push({
					mid: gapMid,
					rowIdx: rIdx
				});
			}
			leftChars += spLen;
			runningRight = Math.max(runningRight, spRight);
		}
	}
	if (gapSamples.length < 4) return {
		columnCount: 1,
		gutters: [],
		isTwoColumn: false,
		gutterX: defaultMid
	};
	const clusterTol = Math.max(18, pageWidth * .032);
	const sortedGaps = [...gapSamples].sort((a, b) => a.mid - b.mid);
	const clusters = [];
	for (const g of sortedGaps) {
		const last = clusters[clusters.length - 1];
		if (last && Math.abs(g.mid - last.center) <= clusterTol) {
			last.mids.push(g.mid);
			last.rowIndices.add(g.rowIdx);
			const sortedMids = [...last.mids].sort((a, b) => a - b);
			last.center = sortedMids[Math.floor(sortedMids.length * .5)];
		} else clusters.push({
			mids: [g.mid],
			rowIndices: /* @__PURE__ */ new Set([g.rowIdx]),
			center: g.mid
		});
	}
	const minColumnSpacing = pageWidth * .16;
	const strongGutters = [];
	const sortedBySupport = [...clusters].sort((a, b) => b.rowIndices.size - a.rowIndices.size);
	for (const cl of sortedBySupport) {
		if (cl.rowIndices.size < 4) continue;
		if (strongGutters.some((g) => Math.abs(g.x - cl.center) < minColumnSpacing)) continue;
		const gx = cl.center;
		let gutterHits = 0;
		let crossings = 0;
		for (let rIdx = 0; rIdx < rows.length; rIdx++) {
			const row = rows[rIdx];
			if (row.xMin >= gx - 8 || row.xMax <= gx + 8) continue;
			const sorted = [...row.spans].sort((a, b) => a.x - b.x);
			let hasGapAtGx = false;
			let runRight = -1e400;
			for (let i = 0; i < sorted.length; i++) {
				const sp = sorted[i];
				const spRight = sp.x + getEffectiveSpanWidth(sp);
				if (i > 0) {
					if (sp.x - runRight >= minGutterWidth * .85 && runRight <= gx + 14 && sp.x >= gx - 14) {
						hasGapAtGx = true;
						break;
					}
				}
				runRight = Math.max(runRight, spRight);
			}
			if (hasGapAtGx) gutterHits++;
			else crossings++;
		}
		const totalCrossable = gutterHits + crossings;
		if (totalCrossable > 0 && gutterHits >= 4 && gutterHits / totalCrossable >= .48 && crossings / totalCrossable < .34) strongGutters.push({
			x: gx,
			support: gutterHits,
			crossing: crossings
		});
	}
	if (strongGutters.length === 0) return {
		columnCount: 1,
		gutters: [],
		isTwoColumn: false,
		gutterX: defaultMid
	};
	const gutters = strongGutters.slice(0, 3).map((g) => g.x).sort((a, b) => a - b);
	const wideBodyRows = rows.filter((r) => r.xMax - r.xMin >= pageWidth * .45);
	if (wideBodyRows.length >= 6) {
		if (wideBodyRows.filter((row) => {
			const sorted = [...row.spans].sort((a, b) => a.x - b.x);
			let runRight = -1e400;
			for (let i = 0; i < sorted.length; i++) {
				const sp = sorted[i];
				const spRight = sp.x + getEffectiveSpanWidth(sp);
				if (i > 0) {
					if (sp.x - runRight >= minGutterWidth * .85 && gutters.some((gx) => runRight <= gx + 14 && sp.x >= gx - 14)) return true;
				}
				runRight = Math.max(runRight, spRight);
			}
			return false;
		}).length / wideBodyRows.length < .42) return {
			columnCount: 1,
			gutters: [],
			isTwoColumn: false,
			gutterX: defaultMid
		};
	}
	return {
		columnCount: gutters.length + 1,
		gutters,
		isTwoColumn: gutters.length === 1,
		gutterX: gutters[0] ?? defaultMid
	};
}
function rowLooksLikeMultiColumnProse(row, pageWidth, gutters) {
	if (row.cells.length < 2) return false;
	if (row.cells.length === 2) {
		const [c0, c1] = row.cells;
		const c0Words = c0.text.split(/\s+/).filter(Boolean).length;
		const c1Words = c1.text.split(/\s+/).filter(Boolean).length;
		const mid = pageWidth * .5;
		if (c0.x1 < mid * .48 && c0.x2 > mid * .78 && c1.x1 > mid * .92 && c1.x2 > pageWidth * .76 && c0Words >= 5 && c1Words >= 5 && c0.text.length >= 28 && c1.text.length >= 28) return true;
	}
	if (row.cells.filter((c) => BULLET_OR_LIST_MARKER_RE.test(c.text)).length >= 1 && row.cells.some((c) => c.text.length >= 26)) return true;
	const wordCounts = row.cells.map((c) => c.text.split(/\s+/).filter(Boolean).length);
	if (row.cells.filter((c, idx) => wordCounts[idx] >= 5 && c.text.length >= 26).length >= 2) {
		if (gutters.length >= 1) return true;
		if (wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length >= 5.5) return true;
	}
	return false;
}
/**
* Detects borderless or minimal-rule multi-column clinical tables purely from positioned text spans.
* Carefully distinguishes structured tables (e.g. dosing regimens, lab reference grids) from
* 2-column and 3-column textbook prose (e.g. Essence of Anesthesia Practice).
*/
function detectTabularRegionsFromSpans(page) {
	const { pageWidth, pageHeight, spans } = page;
	if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 4) return [];
	const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth);
	const layout = detectMultiColumnLayout(cleanSpans, pageWidth, pageHeight);
	const rows = groupSpansIntoRows(cleanSpans).filter((r) => {
		const yFrac = 1 - r.yAvg / pageHeight;
		return yFrac >= .055 && yFrac <= .945;
	});
	if (rows.length < 2) return [];
	const results = [];
	let i = 0;
	while (i < rows.length) {
		let captionRow = null;
		let startIdx = i;
		if (TABLE_CAPTION_RE.test(rows[i].text) && i + 1 < rows.length) {
			captionRow = rows[i];
			startIdx = i + 1;
		}
		const firstRow = rows[startIdx];
		if (!firstRow || firstRow.cells.length < 2 || !captionRow && rowLooksLikeMultiColumnProse(firstRow, pageWidth, layout.gutters)) {
			i++;
			continue;
		}
		const run = [firstRow];
		let j = startIdx + 1;
		while (j < rows.length) {
			const prev = run[run.length - 1];
			const cur = rows[j];
			const vGap = prev.yAvg - cur.yAvg;
			if (vGap < 0 || vGap > Math.max(36, prev.maxFont * 3.4)) break;
			if (cur.cells.length < 2 || !captionRow && rowLooksLikeMultiColumnProse(cur, pageWidth, layout.gutters)) break;
			const refCols = prev.cells.map((c) => c.x1);
			if (cur.cells.filter((c) => refCols.some((rx) => Math.abs(c.x1 - rx) <= 28)).length < 2 && cur.cells.length < 3) break;
			run.push(cur);
			j++;
		}
		if (!captionRow && startIdx > 0) {
			const prevRow = rows[startIdx - 1];
			const gapToCaption = prevRow.yAvg - firstRow.yAvg;
			if (gapToCaption >= 0 && gapToCaption <= 34 && TABLE_CAPTION_RE.test(prevRow.text)) captionRow = prevRow;
		}
		const allRunCells = run.flatMap((r) => r.cells);
		const totalCellWords = allRunCells.reduce((sum, c) => sum + c.text.split(/\s+/).filter(Boolean).length, 0);
		const avgWordsPerCell = allRunCells.length > 0 ? totalCellWords / allRunCells.length : 0;
		const bulletRowCount = run.filter((r) => r.cells.some((c) => BULLET_OR_LIST_MARKER_RE.test(c.text))).length;
		const hasThreePlusCols = run.filter((r) => r.cells.length >= 3).length >= 2;
		const compactValueRows = run.filter((r) => r.cells.some((c) => c.text.length <= 28 && /\d|mg|mcg|mL|mmHg|cmH2O|%|>=|<=|\bIV\b|\bPO\b/i.test(c.text))).length;
		if (!(!captionRow && (bulletRowCount >= 1 || avgWordsPerCell > 4.4 || layout.gutters.length >= 1 && compactValueRows < Math.ceil(run.length * .55))) && (captionRow !== null && run.length >= 2 || run.length >= 3 && (hasThreePlusCols || compactValueRows >= 2))) {
			const includedRows = captionRow ? [captionRow, ...run] : run;
			const clamped = clampRect({
				x1: Math.min(...includedRows.map((r) => r.xMin)) - 8,
				x2: Math.max(...includedRows.map((r) => r.xMax)) + 8,
				y1: Math.min(...includedRows.map((r) => r.yMin)) - 6,
				y2: Math.max(...includedRows.map((r) => r.yMax)) + 6
			}, pageWidth, pageHeight);
			if (clamped.x2 - clamped.x1 >= 120 && clamped.y2 - clamped.y1 >= 34) results.push({
				rect: clamped,
				caption: captionRow?.text
			});
			i = j;
		} else i++;
	}
	return results;
}
function findCaptionNearRect(rows, rect, preferredKind) {
	const insideRows = rows.filter((r) => r.xMax >= rect.x1 - 8 && r.xMin <= rect.x2 + 8 && r.yAvg >= rect.y1 - 4 && r.yAvg <= rect.y2 + 6);
	const adjacentRows = rows.filter((r) => r.xMax >= rect.x1 - 12 && r.xMin <= rect.x2 + 12 && (r.yAvg > rect.y2 && r.yAvg <= rect.y2 + 30 || r.yAvg < rect.y1 && r.yAvg >= rect.y1 - 30));
	const candidates = [...insideRows, ...adjacentRows];
	const primaryRe = preferredKind === "table" ? TABLE_CAPTION_RE : FIGURE_CAPTION_RE;
	const secondaryRe = preferredKind === "table" ? FIGURE_CAPTION_RE : TABLE_CAPTION_RE;
	const primaryMatch = candidates.find((r) => primaryRe.test(r.text));
	if (primaryMatch) return primaryMatch.text;
	const secondaryMatch = candidates.find((r) => secondaryRe.test(r.text));
	if (secondaryMatch) return secondaryMatch.text;
}
function buildStyledInlineRunsForChunk(chunkSpans, lineBaseFont, lineBaseY) {
	const sorted = [...chunkSpans].sort((a, b) => a.x - b.x);
	const runs = [];
	let fullText = "";
	let prevRight = null;
	let boldChars = 0;
	let sansChars = 0;
	let totalChars = 0;
	for (const sp of sorted) {
		const clean = normalizePdfTextLigatures(sp.str).replace(/\s+/g, " ");
		if (!clean.trim()) continue;
		const piece = shouldInsertSpaceBetweenSpans(fullText, clean, sp, prevRight, lineBaseFont, lineBaseY) ? ` ${clean.trimStart()}` : clean;
		const bold = isFontBold(sp.fontName);
		const italic = isFontItalic(sp.fontName);
		const sans = isFontSans(sp);
		const colorHex = !isNeutralBodyColor(sp.colorHex) ? sp.colorHex : void 0;
		const trimmedClean = clean.trim();
		const isTinyScript = sp.fontSize <= lineBaseFont * .84 && trimmedClean.length <= 8;
		const sup = isTinyScript && sp.y - lineBaseY >= 1.35;
		const sub = isTinyScript && !sup && lineBaseY - sp.y >= 1.1;
		runs.push({
			text: piece,
			bold: bold || void 0,
			italic: italic || void 0,
			sup: sup || void 0,
			sub: sub || void 0,
			sans: sans || void 0,
			colorHex
		});
		fullText += piece;
		totalChars += trimmedClean.length;
		if (bold) boldChars += trimmedClean.length;
		if (sans) sansChars += trimmedClean.length;
		prevRight = sp.x + getEffectiveSpanWidth(sp, trimmedClean.length);
	}
	const trimmed = fullText.replace(/\s+/g, " ").trim();
	const normalizedRuns = normalizeInlineRuns(runs.map((r, idx) => idx === 0 ? {
		...r,
		text: r.text.trimStart()
	} : r));
	if (normalizedRuns.length > 0) normalizedRuns[normalizedRuns.length - 1].text = normalizedRuns[normalizedRuns.length - 1].text.trimEnd();
	const hasNumericUnit = /\d/.test(trimmed) && /(?:\d|mg|mcg|mL|L|mmHg|cmH2O|%|ms|min|hr|h\b|kg|IV|PO|IM|SC)/i.test(trimmed);
	return {
		text: trimmed,
		runs: normalizedRuns.filter((r) => r.text.length > 0),
		isBold: totalChars > 0 && boldChars / totalChars >= .6,
		isSans: totalChars > 0 && sansChars / totalChars >= .6,
		hasNumericUnit
	};
}
/**
* Extracts a clean structured ReflowTableData grid from positioned spans inside a table bounding rect.
* Returns null for photographic/unstructured/overly complex tables so they safely fall back to image crops.
*/
function extractStructuredTableDataFromSpans(spans, rect, caption) {
	const insideSpans = spans.filter((sp) => normalizePdfTextLigatures(sp.str).trim().length > 0 && spanCenterInRect(sp, rect, 4));
	if (insideSpans.length < 4) return null;
	const sorted = [...insideSpans].sort((a, b) => b.y - a.y || a.x - b.x);
	const rawRowGroups = [];
	for (const sp of sorted) {
		const last = rawRowGroups[rawRowGroups.length - 1];
		const tol = Math.max(3.2, sp.fontSize * .45);
		if (last && Math.abs(last[0].y - sp.y) <= tol) last.push(sp);
		else rawRowGroups.push([sp]);
	}
	const normalizedCaption = caption ? normalizePdfTextLigatures(caption).replace(/\s+/g, " ").trim().toLowerCase() : "";
	let resolvedCaption = caption;
	const filteredRowGroups = [];
	for (const group of rawRowGroups) {
		group.sort((a, b) => a.x - b.x);
		const rowText = group.map((s) => normalizePdfTextLigatures(s.str).trim()).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
		if (!rowText || DOTTED_LEADER_RE.test(rowText)) continue;
		if (normalizedCaption && rowText.toLowerCase() === normalizedCaption) continue;
		if (filteredRowGroups.length === 0 && TABLE_CAPTION_RE.test(rowText)) {
			resolvedCaption = resolvedCaption || rowText;
			continue;
		}
		filteredRowGroups.push(group);
	}
	if (filteredRowGroups.length < 2) return null;
	const rawRows = [];
	const allFontSamples = insideSpans.map((s) => s.fontSize).sort((a, b) => a - b);
	const medianFont = allFontSamples[Math.floor(allFontSamples.length * .5)] || 9.5;
	for (const group of filteredRowGroups) {
		const primary = group.filter((g) => g.fontSize >= medianFont * .8);
		const baseSource = primary.length > 0 ? primary : group;
		const lineBaseY = baseSource.reduce((s, g) => s + g.y, 0) / baseSource.length;
		const lineBaseFont = Math.max(...baseSource.map((g) => g.fontSize));
		const maxFont = Math.max(...group.map((g) => g.fontSize));
		const chunkSpansList = [];
		let prevRight = null;
		for (const sp of group) {
			const clean = normalizePdfTextLigatures(sp.str).trim();
			if (!clean) continue;
			const w = getEffectiveSpanWidth(sp, clean.length);
			const gap = prevRight !== null ? sp.x - prevRight : 0;
			const isCellGap = prevRight !== null && gap >= Math.max(10.5, lineBaseFont * 1.15);
			if (chunkSpansList.length === 0 || isCellGap) chunkSpansList.push([sp]);
			else chunkSpansList[chunkSpansList.length - 1].push(sp);
			prevRight = Math.max(prevRight ?? -1e400, sp.x + w);
		}
		const chunks = [];
		for (const cSpans of chunkSpansList) {
			const styled = buildStyledInlineRunsForChunk(cSpans, lineBaseFont, lineBaseY);
			if (!styled.text) continue;
			chunks.push({
				x1: Math.min(...cSpans.map((s) => s.x)),
				x2: Math.max(...cSpans.map((s) => s.x + getEffectiveSpanWidth(s))),
				spans: cSpans,
				...styled
			});
		}
		if (chunks.length > 0) rawRows.push({
			yAvg: lineBaseY,
			maxFont,
			chunks
		});
	}
	if (rawRows.length < 2) return null;
	const anchorTol = Math.max(18, medianFont * 1.8);
	const allStarts = rawRows.flatMap((r) => r.chunks.map((c) => c.x1)).sort((a, b) => a - b);
	const anchorClusters = [];
	for (const x of allStarts) {
		const last = anchorClusters[anchorClusters.length - 1];
		if (last && Math.abs(x - last[0]) <= anchorTol) last.push(x);
		else anchorClusters.push([x]);
	}
	const multiRowClusters = anchorClusters.filter((c) => c.length >= 2);
	const colAnchors = (rawRows.length >= 3 && multiRowClusters.length >= 2 ? anchorClusters.filter((c) => {
		if (c.length >= 2) return true;
		const xAvg = c[0];
		const minMulti = multiRowClusters[0][0];
		const maxMulti = multiRowClusters[multiRowClusters.length - 1][0];
		return xAvg < minMulti - anchorTol || xAvg > maxMulti + anchorTol;
	}) : anchorClusters).map((c) => c.reduce((s, v) => s + v, 0) / c.length);
	if (colAnchors.length < 2 || colAnchors.length > 7) return null;
	const colCount = colAnchors.length;
	const colRightBounds = colAnchors.map((a, idx) => idx + 1 < colAnchors.length ? colAnchors[idx + 1] - 6 : a + 120);
	for (const r of rawRows) if (r.chunks.length >= colCount) r.chunks.forEach((chunk, idx) => {
		if (idx < colCount) colRightBounds[idx] = Math.max(colRightBounds[idx], chunk.x2);
	});
	const colCenters = colAnchors.map((left, idx) => {
		return (left + (idx + 1 < colCount ? colAnchors[idx + 1] - 6 : Math.max(left + 40, colRightBounds[idx]))) * .5;
	});
	const findStartCol = (chunk) => {
		let bestIdx = 0;
		let bestDist = 1e400;
		for (let c = 0; c < colCount; c++) {
			const d = Math.abs(chunk.x1 - colAnchors[c]);
			if (d < bestDist) {
				bestDist = d;
				bestIdx = c;
			}
		}
		return bestIdx;
	};
	const mappedRows = [];
	for (const r of rawRows) {
		const slots = new Array(colCount).fill(null);
		const coveredByColSpan = new Array(colCount).fill(false);
		const sortedChunks = [...r.chunks].sort((a, b) => a.x1 - b.x1);
		for (let cIdx = 0; cIdx < sortedChunks.length; cIdx++) {
			const chunk = sortedChunks[cIdx];
			const nextChunk = sortedChunks[cIdx + 1];
			let startCol = findStartCol(chunk);
			const chunkMid = (chunk.x1 + chunk.x2) * .5;
			if (chunk.x1 > colAnchors[startCol] + anchorTol && startCol + 1 < colCount) {
				for (let k = startCol; k < colCount; k++) if (chunk.x1 <= colCenters[k] + 10) {
					startCol = k;
					break;
				}
			}
			if (slots[startCol] !== null || coveredByColSpan[startCol]) return null;
			const nextOccupiedCol = nextChunk ? findStartCol(nextChunk) : colCount;
			let endCol = startCol;
			for (let k = startCol + 1; k < nextOccupiedCol; k++) {
				const reachesCol = chunk.x2 >= colAnchors[k] + 8;
				const centeredOverSpan = chunk.x1 <= colCenters[startCol] + 14 && chunkMid >= colAnchors[k] - 12 && sortedChunks.length < colCount;
				if (reachesCol || centeredOverSpan) endCol = k;
				else break;
			}
			const colSpan = endCol - startCol + 1;
			slots[startCol] = {
				chunk,
				startCol,
				colSpan
			};
			for (let k = startCol + 1; k <= endCol; k++) coveredByColSpan[k] = true;
		}
		const placedList = slots.filter((s) => Boolean(s));
		const singleColCount = placedList.filter((s) => s.colSpan === 1).length;
		const prevRow = mappedRows[mappedRows.length - 1];
		const vGap = prevRow ? prevRow.yAvg - r.yAvg : 1e400;
		if (prevRow && mappedRows.length >= 2 && placedList.length === 1 && singleColCount === 1 && vGap > 0 && vGap <= r.maxFont * 1.65 && !slots[0]) {
			const targetCol = placedList[0].startCol;
			const existing = prevRow.slots[targetCol];
			const cont = placedList[0].chunk;
			if (existing && existing.colSpan === 1) {
				existing.chunk.text = joinReflowLines([existing.chunk.text, cont.text]);
				existing.chunk.runs = normalizeInlineRuns([
					...existing.chunk.runs,
					{ text: " " },
					...cont.runs
				]);
				existing.chunk.isBold = existing.chunk.isBold && cont.isBold;
				existing.chunk.hasNumericUnit = existing.chunk.hasNumericUnit || cont.hasNumericUnit;
				continue;
			}
		}
		const boldPlaced = placedList.filter((p) => p.chunk.isBold || p.chunk.isSans).length;
		mappedRows.push({
			slots,
			coveredByColSpan,
			yAvg: r.yAvg,
			maxFont: r.maxFont,
			isBoldDominant: placedList.length > 0 && boldPlaced >= Math.ceil(placedList.length * .7)
		});
	}
	if (mappedRows.length < 2) return null;
	if (mappedRows.filter((r) => {
		return r.slots.reduce((sum, s) => sum + (s ? s.colSpan : 0), 0) >= 2;
	}).length < Math.ceil(mappedRows.length * .6)) return null;
	if (mappedRows.some((r) => r.slots.some((s) => s && s.chunk.text.length > 220))) return null;
	const toTableCell = (chunk, isHeader, opts) => {
		if (!chunk) return {
			text: "",
			runs: [],
			isHeader,
			align: "left"
		};
		const isRightAligned = !isHeader && !(opts?.colSpan && opts.colSpan > 1) && chunk.text.length <= 16 && /^[<>≤≥±~]?\s*\d+(?:[.,–\-/]\d+)?(?:\s*(?:%|mg|mcg|g|kg|mL|L|mmHg|cmH2O|ms|min|s|h|hr|IU|U))?$/i.test(chunk.text);
		const colSpan = opts?.colSpan && opts.colSpan > 1 ? opts.colSpan : void 0;
		const rowSpan = opts?.rowSpan && opts.rowSpan > 1 ? opts.rowSpan : void 0;
		return {
			text: chunk.text,
			runs: chunk.runs,
			isHeader,
			align: colSpan && (isHeader || opts?.centerIfSpanned) ? "center" : isRightAligned ? "right" : "left",
			...colSpan ? { colSpan } : void 0,
			...rowSpan ? { rowSpan } : void 0
		};
	};
	const firstPlaced = mappedRows[0].slots.filter((s) => Boolean(s));
	const bodyChunksAfter0 = mappedRows.slice(1).flatMap((r) => r.slots.filter((s) => Boolean(s)).map((s) => s.chunk));
	const firstNumericCount = firstPlaced.filter((s) => s.chunk.hasNumericUnit).length;
	const bodyNumericCount = bodyChunksAfter0.filter((c) => c.hasNumericUnit).length;
	const firstConcise = firstPlaced.every((s) => s.chunk.text.split(/\s+/).length <= 5);
	const firstHasSpans = firstPlaced.some((s) => s.colSpan > 1);
	const hasSingleOrMultiHeader = mappedRows.length >= 2 && (firstPlaced.length >= 2 || firstHasSpans) && (mappedRows[0].isBoldDominant && bodyChunksAfter0.some((c) => !c.isBold) || firstNumericCount === 0 && bodyNumericCount > 0 && firstConcise || Boolean(resolvedCaption) && firstNumericCount === 0 && firstConcise || firstHasSpans && firstNumericCount === 0);
	let headerRowCount = hasSingleOrMultiHeader ? 1 : 0;
	if (hasSingleOrMultiHeader && mappedRows.length >= 3) {
		mappedRows[0];
		const row1 = mappedRows[1];
		const row1Placed = row1.slots.filter((s) => Boolean(s));
		const row1Numeric = row1Placed.filter((s) => s.chunk.hasNumericUnit).length;
		const row1Concise = row1Placed.length >= 1 && row1Placed.every((s) => s.chunk.text.split(/\s+/).length <= 4);
		const row1FillsSubColsUnderGroup = firstPlaced.some((s) => s.colSpan > 1) && row1Placed.some((s) => firstPlaced.some((g) => g.colSpan > 1 && s.startCol >= g.startCol && s.startCol < g.startCol + g.colSpan));
		if (row1Numeric === 0 && row1Concise && (row1.isBoldDominant || row1FillsSubColsUnderGroup) && mappedRows.length >= 3) headerRowCount = 2;
	}
	const headerRows = [];
	if (headerRowCount === 1) {
		const r0 = mappedRows[0];
		const rowCells = [];
		for (let c = 0; c < colCount; c++) {
			if (r0.coveredByColSpan[c]) continue;
			const cell = r0.slots[c];
			rowCells.push(toTableCell(cell?.chunk ?? null, true, { colSpan: cell?.colSpan }));
		}
		headerRows.push(rowCells);
	} else if (headerRowCount === 2) {
		const r0 = mappedRows[0];
		const r1 = mappedRows[1];
		const row0Out = [];
		const row1Out = [];
		const skippedRow1Cols = /* @__PURE__ */ new Set();
		for (let c = 0; c < colCount; c++) {
			if (r0.coveredByColSpan[c]) continue;
			const cell0 = r0.slots[c];
			if (cell0 && cell0.colSpan === 1 && !r1.slots[c] && !r1.coveredByColSpan[c]) {
				row0Out.push(toTableCell(cell0.chunk, true, { rowSpan: 2 }));
				skippedRow1Cols.add(c);
			} else row0Out.push(toTableCell(cell0?.chunk ?? null, true, { colSpan: cell0?.colSpan }));
		}
		for (let c = 0; c < colCount; c++) {
			if (skippedRow1Cols.has(c) || r1.coveredByColSpan[c]) continue;
			const cell1 = r1.slots[c];
			row1Out.push(toTableCell(cell1?.chunk ?? null, true, { colSpan: cell1?.colSpan }));
		}
		headerRows.push(row0Out);
		if (row1Out.length > 0) headerRows.push(row1Out);
	}
	const leafHeaders = headerRowCount > 0 ? mappedRows[headerRowCount - 1].slots.map((s, c) => toTableCell(s?.chunk ?? mappedRows[0].slots[c]?.chunk ?? null, true)) : [];
	const dataRowSlice = mappedRows.slice(headerRowCount);
	if (dataRowSlice.length === 0) return null;
	const col0PopulatedCount = dataRowSlice.filter((r) => Boolean(r.slots[0])).length;
	const allowCol0RowSpan = dataRowSlice.length >= 2 && col0PopulatedCount >= 1 && col0PopulatedCount < dataRowSlice.length && col0PopulatedCount / dataRowSlice.length >= .25;
	const col0RowSpans = new Array(dataRowSlice.length).fill(1);
	const col0Skipped = new Array(dataRowSlice.length).fill(false);
	if (allowCol0RowSpan) {
		let r = 0;
		while (r < dataRowSlice.length) {
			const anchorSlot = dataRowSlice[r].slots[0];
			if (anchorSlot && anchorSlot.colSpan === 1) {
				let spanEnd = r;
				while (spanEnd + 1 < dataRowSlice.length && !dataRowSlice[spanEnd + 1].slots[0] && !dataRowSlice[spanEnd + 1].coveredByColSpan[0] && dataRowSlice[spanEnd + 1].slots.slice(1).some(Boolean)) spanEnd++;
				if (spanEnd > r) {
					col0RowSpans[r] = spanEnd - r + 1;
					for (let k = r + 1; k <= spanEnd; k++) col0Skipped[k] = true;
				}
				r = spanEnd + 1;
			} else r++;
		}
	}
	const rows = dataRowSlice.map((r, rIdx) => {
		const outCells = [];
		for (let c = 0; c < colCount; c++) {
			if (r.coveredByColSpan[c]) continue;
			if (c === 0 && col0Skipped[rIdx]) continue;
			const cell = r.slots[c];
			const rowSpan = c === 0 ? col0RowSpans[rIdx] : 1;
			outCells.push(toTableCell(cell?.chunk ?? null, false, {
				colSpan: cell?.colSpan,
				rowSpan,
				centerIfSpanned: Boolean(cell && cell.colSpan >= colCount)
			}));
		}
		return outCells;
	});
	return {
		caption: resolvedCaption,
		headers: leafHeaders,
		...headerRows.length > 0 ? { headerRows } : void 0,
		rows,
		hasHeaderRow: headerRowCount > 0,
		columnCount: colCount
	};
}
/**
* Identifies shaded textbook heading banners (e.g. orange/blue/teal section header bars)
* and multi-paragraph shaded clinical callout boxes from filled vector rectangles.
*/
function extractShadedBoxesFromVectors(input) {
	const { page, vectorPrimitives } = input;
	const { pageWidth, pageHeight, spans } = page;
	if (pageWidth <= 0 || pageHeight <= 0 || vectorPrimitives.length === 0) return [];
	const pageArea = Math.max(1, pageWidth * pageHeight);
	const rows = groupSpansIntoRows(filterOuterEdgeVerticalChrome(spans, pageWidth));
	const candidates = [];
	for (const prim of vectorPrimitives) {
		if (prim.isRule || prim.isBulletDot || !prim.isFilled && !prim.isStroked) continue;
		const rect = clampRect(prim, pageWidth, pageHeight);
		const w = rect.x2 - rect.x1;
		const h = rect.y2 - rect.y1;
		if (w < 44 || h < 10) continue;
		if (w < pageWidth * .08 && h > pageHeight * .25 && (rect.x1 > pageWidth * .88 || rect.x2 < pageWidth * .12)) continue;
		if (w * h / pageArea >= .72) continue;
		const insideRows = rows.filter((r) => r.xMax >= rect.x1 - 4 && r.xMin <= rect.x2 + 4 && r.yAvg >= rect.y1 - 3 && r.yAvg <= rect.y2 + 3);
		if (insideRows.length === 0) continue;
		const avgCells = insideRows.reduce((s, r) => s + r.cells.length, 0) / insideRows.length;
		const boxCoversFullBannerRow = w >= Math.max(1, insideRows[0].xMax - insideRows[0].xMin) * .6;
		const accentHex = prim.fillHex || prim.strokeHex;
		if (insideRows.length === 1 && h <= 34 && insideRows[0].text.length <= 85 && avgCells <= 1.5 && boxCoversFullBannerRow && (prim.isFilled || prim.isStroked && w >= 60)) candidates.push({
			...rect,
			kind: "heading-banner",
			fillHex: accentHex
		});
		else if (insideRows.length >= (prim.isFilled ? 1 : 2) && h >= 34 && w >= (prim.isFilled ? 44 : 110) && avgCells <= 1.55 && !insideRows.some((r) => TABLE_CAPTION_RE.test(r.text) || FIGURE_CAPTION_RE.test(r.text))) candidates.push({
			...rect,
			kind: "callout-box",
			fillHex: accentHex
		});
	}
	const calloutBoxes = candidates.filter((b) => b.kind === "callout-box");
	const consumedBannerIndices = /* @__PURE__ */ new Set();
	for (let i = 0; i < candidates.length; i++) {
		const banner = candidates[i];
		if (banner.kind !== "heading-banner") continue;
		const bw = banner.x2 - banner.x1;
		const bh = banner.y2 - banner.y1;
		const bcx = (banner.x1 + banner.x2) * .5;
		if (bh > 26 || bw > pageWidth * .45) continue;
		const hostCallout = calloutBoxes.find((cb) => bcx >= cb.x1 - 8 && bcx <= cb.x2 + 8 && banner.y1 >= cb.y2 - 24 && banner.y1 <= cb.y2 + 8 && banner.y2 >= cb.y2 - 8);
		if (hostCallout) {
			hostCallout.y2 = Math.max(hostCallout.y2, banner.y2);
			if (!hostCallout.fillHex && banner.fillHex) hostCallout.fillHex = banner.fillHex;
			consumedBannerIndices.add(i);
		}
	}
	const mergedOut = candidates.filter((_, idx) => !consumedBannerIndices.has(idx));
	return [...mergedOut.filter((b) => b.kind === "callout-box"), ...mergedOut.filter((b) => b.kind === "heading-banner")];
}
/**
* Unifies raster embedded images, clustered vector diagrams/shaded tables, and
* text-detected borderless tables into clean, non-overlapping crop regions with captions,
* while safeguarding multi-column prose and shaded heading banners from false table crops.
*/
function classifyAndMergeVisualRegions(input) {
	const { page, rasterRects, vectorPrimitives } = input;
	const { pageWidth, pageHeight, spans } = page;
	if (pageWidth <= 0 || pageHeight <= 0) return [];
	const pageArea = Math.max(1, pageWidth * pageHeight);
	const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth);
	const rows = groupSpansIntoRows(cleanSpans);
	const layout = detectMultiColumnLayout(cleanSpans, pageWidth, pageHeight);
	const shadedBoxes = extractShadedBoxesFromVectors({
		page,
		vectorPrimitives
	});
	const usableVectors = vectorPrimitives.filter((v) => !v.isBulletDot).map((v) => ({
		...clampRect(v, pageWidth, pageHeight),
		isRule: v.isRule,
		isFilled: v.isFilled,
		isStroked: v.isStroked
	})).filter((v) => {
		const w = v.x2 - v.x1;
		const h = v.y2 - v.y1;
		if (w * h / pageArea >= .84) return false;
		const yCenterFrac = 1 - (v.y1 + v.y2) * .5 / pageHeight;
		if (h <= 3.5 && (yCenterFrac < .08 || yCenterFrac > .92)) return false;
		if (v.isRule && h <= 3.5 && w >= pageWidth * .45) return false;
		if (v.isRule && h <= 3.5 && w < 38) return false;
		if (w <= pageWidth * .085 && h >= pageHeight * .18 && (v.x1 >= pageWidth * .88 || v.x2 <= pageWidth * .12)) return false;
		if (w < 8 && h < 8) return false;
		if (!v.isRule && h <= 34) {
			const inside = rows.filter((r) => r.xMax >= v.x1 - 4 && r.xMin <= v.x2 + 4 && r.yAvg >= v.y1 - 3 && r.yAvg <= v.y2 + 3);
			if (inside.length <= 1 && (inside.length === 0 || inside[0].cells.length === 1 && inside[0].text.length <= 85 && !TABLE_CAPTION_RE.test(inside[0].text) && !FIGURE_CAPTION_RE.test(inside[0].text))) return false;
		}
		return true;
	});
	const clusters = [];
	for (const prim of usableVectors) {
		const pad = prim.isRule ? 6 : 10;
		const touchingIndices = [];
		for (let idx = 0; idx < clusters.length; idx++) if (rectsOverlapOrNear(clusters[idx].rect, prim, pad)) touchingIndices.push(idx);
		if (touchingIndices.length === 0) clusters.push({
			rect: {
				x1: prim.x1,
				y1: prim.y1,
				x2: prim.x2,
				y2: prim.y2
			},
			shapeCount: prim.isRule ? 0 : 1,
			ruleCount: prim.isRule ? 1 : 0
		});
		else {
			const primary = clusters[touchingIndices[0]];
			primary.rect = unionRects(primary.rect, prim);
			primary.shapeCount += prim.isRule ? 0 : 1;
			primary.ruleCount += prim.isRule ? 1 : 0;
			for (let k = touchingIndices.length - 1; k >= 1; k--) {
				const other = clusters[touchingIndices[k]];
				primary.rect = unionRects(primary.rect, other.rect);
				primary.shapeCount += other.shapeCount;
				primary.ruleCount += other.ruleCount;
				clusters.splice(touchingIndices[k], 1);
			}
		}
	}
	const candidates = [];
	const mergedRasters = [];
	for (const raw of rasterRects) {
		const r = clampRect(raw, pageWidth, pageHeight);
		const w = r.x2 - r.x1;
		const h = r.y2 - r.y1;
		if (w < 48 || h < 40) continue;
		if (w * h / pageArea >= .88) continue;
		if (w <= pageWidth * .08 && h >= pageHeight * .25 && (r.x1 >= pageWidth * .88 || r.x2 <= pageWidth * .12)) continue;
		const existing = mergedRasters.find((m) => rectsOverlapOrNear(m, r, 12));
		if (existing) Object.assign(existing, unionRects(existing, r));
		else mergedRasters.push(r);
	}
	for (const r of mergedRasters) {
		const caption = findCaptionNearRect(rows, r, "figure");
		const isTableCaption = Boolean(caption && TABLE_CAPTION_RE.test(caption));
		candidates.push({
			rect: r,
			kind: isTableCaption ? "table" : "figure",
			caption,
			suppressText: isTableCaption,
			hasRasterPhoto: !isTableCaption
		});
	}
	for (const cluster of clusters) {
		const { rect, shapeCount, ruleCount } = cluster;
		const w = rect.x2 - rect.x1;
		const h = rect.y2 - rect.y1;
		if (w < 68 || h < 46) continue;
		if (w * h / pageArea >= .84) continue;
		const insideRows = rows.filter((r) => r.xMax >= rect.x1 - 4 && r.xMin <= rect.x2 + 4 && r.yAvg >= rect.y1 - 4 && r.yAvg <= rect.y2 + 4);
		const multiColRows = insideRows.filter((r) => r.cells.length >= 2).length;
		const proseLikeRows = insideRows.filter((r) => rowLooksLikeMultiColumnProse(r, pageWidth, layout.gutters)).length;
		const nearTableCap = findCaptionNearRect(rows, rect, "table");
		const hasTableLabel = insideRows.some((r) => TABLE_CAPTION_RE.test(r.text)) || Boolean(nearTableCap && TABLE_CAPTION_RE.test(nearTableCap));
		const nearFigCap = findCaptionNearRect(rows, rect, "figure");
		const hasFigureLabel = insideRows.some((r) => FIGURE_CAPTION_RE.test(r.text)) || Boolean(nearFigCap && FIGURE_CAPTION_RE.test(nearFigCap));
		if (shadedBoxes.some((sb) => sb.kind === "callout-box" && rectsOverlapOrNear(sb, rect, 6) && Math.abs(sb.x2 - sb.x1 - w) <= 24 && Math.abs(sb.y2 - sb.y1 - h) <= 30) && !hasTableLabel && !hasFigureLabel && multiColRows < 2 && shapeCount <= 3 && ruleCount <= 2) continue;
		const isProseFalsePositive = !hasTableLabel && !hasFigureLabel && (proseLikeRows >= 2 || layout.gutters.length >= 1 && w >= pageWidth * .65 && ruleCount < 3);
		const isVectorTable = !isProseFalsePositive && (hasTableLabel || multiColRows >= 2 && (shapeCount >= 2 || ruleCount >= 2) || ruleCount >= 3 && insideRows.length >= 3);
		const isVectorDiagram = !isVectorTable && !isProseFalsePositive && (hasFigureLabel || shapeCount >= 3 && h >= 72 || shapeCount + ruleCount >= 6 && h >= 72);
		if (isVectorTable) candidates.push({
			rect,
			kind: "table",
			caption: nearTableCap,
			suppressText: true,
			hasRasterPhoto: false
		});
		else if (isVectorDiagram) candidates.push({
			rect,
			kind: "figure",
			caption: nearFigCap,
			suppressText: true,
			hasRasterPhoto: false
		});
	}
	const textTables = detectTabularRegionsFromSpans(page);
	for (const tbl of textTables) if (!candidates.some((c) => rectsOverlapOrNear(c.rect, tbl.rect, 8))) candidates.push({
		rect: tbl.rect,
		kind: "table",
		caption: tbl.caption ?? findCaptionNearRect(rows, tbl.rect, "table"),
		suppressText: true,
		hasRasterPhoto: false
	});
	const equationRegions = detectEquationRegionsFromSpans(page, vectorPrimitives, candidates.map((c) => c.rect));
	for (const eq of equationRegions) if (!candidates.some((c) => rectsOverlapOrNear(c.rect, eq.rect, 6))) candidates.push({
		rect: eq.rect,
		kind: "figure",
		caption: eq.caption,
		suppressText: true,
		hasRasterPhoto: false,
		isEquation: true
	});
	const merged = [];
	for (const cand of candidates) {
		const existing = merged.find((m) => rectsOverlapOrNear(m.rect, cand.rect, 10));
		if (existing) {
			existing.rect = unionRects(existing.rect, cand.rect);
			if (cand.kind === "table") existing.kind = "table";
			if (cand.suppressText) existing.suppressText = true;
			if (cand.hasRasterPhoto) existing.hasRasterPhoto = true;
			if (cand.isEquation && existing.kind !== "table") existing.isEquation = true;
			if (!existing.caption && cand.caption) existing.caption = cand.caption;
		} else merged.push({
			...cand,
			rect: { ...cand.rect }
		});
	}
	return merged.map((m) => ({
		...m,
		rect: clampRect({
			x1: m.rect.x1 - 5,
			y1: m.rect.y1 - 5,
			x2: m.rect.x2 + 5,
			y2: m.rect.y2 + 5
		}, pageWidth, pageHeight)
	})).sort((a, b) => b.rect.y2 - a.rect.y2).slice(0, 10);
}
var STRICT_MATH_OP_RE = /[≈≠≤≥±×÷∑∫√→⇌∂∆∇]/;
var GREEK_MATH_RE = /[ΔαβγδεθλμνπρστφχψωΣΠΩ]/;
var EQ_NUMBER_RE = /(?:\(\d+(?:[.\-]\d+)?\)|\[(?:Eq\.?|Equation)\s*\d+(?:[.\-]\d+)?\])$/i;
/**
* Detects multi-line stacked fractions and physiological/pharmacokinetic display equations
* (e.g., Alveolar Gas, Fick, Starling, Henderson-Hasselbalch) so they render as crisp
* high-DPI equation snapshots instead of scrambled linear text.
*/
function detectEquationRegionsFromSpans(page, vectorPrimitives = [], excludedRects = []) {
	const { pageWidth, pageHeight, spans } = page;
	if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 2) return [];
	const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth).filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0 && !excludedRects.some((ex) => spanCenterInRect(s, ex, 4)));
	if (cleanSpans.length === 0) return [];
	const bodySpans = cleanSpans.filter((s) => {
		const yFrac = 1 - s.y / pageHeight;
		return yFrac >= .055 && yFrac <= .945;
	});
	if (bodySpans.length === 0) return [];
	const regions = [];
	const containerBoxes = vectorPrimitives.filter((v) => !v.isRule && !v.isBulletDot && (v.isFilled || v.isStroked) && v.x2 - v.x1 >= 40 && v.y2 - v.y1 >= 14);
	const fractionBars = vectorPrimitives.filter((v) => {
		const w = v.x2 - v.x1;
		const h = v.y2 - v.y1;
		const midY = (v.y1 + v.y2) * .5;
		const yFrac = 1 - midY / pageHeight;
		if (!v.isRule || h > 3.5 || w < 14 || w > pageWidth * .44 || yFrac < .06 || yFrac > .94 || excludedRects.some((ex) => rectsOverlapOrNear(ex, v, 4))) return false;
		return !containerBoxes.some((box) => v.x2 >= box.x1 - 8 && v.x1 <= box.x2 + 8 && (Math.abs(midY - box.y2) <= 8 || Math.abs(midY - box.y1) <= 8));
	});
	for (const bar of fractionBars) {
		const barMidY = (bar.y1 + bar.y2) * .5;
		const numerSpans = bodySpans.filter((sp) => {
			const spW = getEffectiveSpanWidth(sp);
			const spCenterX = sp.x + spW * .5;
			return sp.y >= barMidY + .5 && sp.y <= barMidY + 24 && spCenterX >= bar.x1 - 4 && spCenterX <= bar.x2 + 4;
		});
		const denomSpans = bodySpans.filter((sp) => {
			const spW = getEffectiveSpanWidth(sp);
			const spCenterX = sp.x + spW * .5;
			return sp.y <= barMidY - .5 && sp.y >= barMidY - 24 && spCenterX >= bar.x1 - 4 && spCenterX <= bar.x2 + 4;
		});
		if (numerSpans.length === 0 || denomSpans.length === 0) continue;
		const numerXMin = Math.min(...numerSpans.map((s) => s.x));
		const numerXMax = Math.max(...numerSpans.map((s) => s.x + getEffectiveSpanWidth(s)));
		const denomXMin = Math.min(...denomSpans.map((s) => s.x));
		const denomXMax = Math.max(...denomSpans.map((s) => s.x + getEffectiveSpanWidth(s)));
		if (numerXMin < bar.x1 - 24 || numerXMax > bar.x2 + 28 || denomXMin < bar.x1 - 24 || denomXMax > bar.x2 + 28) continue;
		const numerText = numerSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(" ").trim();
		const denomText = denomSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(" ").trim();
		if (numerText.length > 48 || denomText.length > 48 || /[.;!?]/.test(numerText) || /[.;!?]/.test(denomText)) continue;
		const numerWords = numerText.split(/\s+/).filter((w) => /^[a-z]{4,}$/i.test(w)).length;
		const denomWords = denomText.split(/\s+/).filter((w) => /^[a-z]{4,}$/i.test(w)).length;
		if (numerWords > 3 || denomWords > 3) continue;
		const minBandY = Math.min(...denomSpans.map((s) => s.y)) - 6;
		const maxBandY = Math.max(...numerSpans.map((s) => s.y + Math.max(8, s.fontSize))) + 6;
		const bandSpans = bodySpans.filter((sp) => {
			if (sp.y < minBandY || sp.y > maxBandY) return false;
			return sp.x + getEffectiveSpanWidth(sp) >= bar.x1 - pageWidth * .42 && sp.x <= bar.x2 + pageWidth * .42;
		});
		const bandText = bandSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(" ");
		if (BULLET_OR_LIST_MARKER_RE.test(bandText)) continue;
		if (/[.;!?]\s+[A-Z]/.test(bandText)) continue;
		const wordSeq = bandText.split(/\s+/).filter((w) => /^[a-z]{4,}[.,;:]?$/i.test(w));
		if (wordSeq.length > 8 || wordSeq.length > 6 && !STRICT_MATH_OP_RE.test(bandText)) continue;
		const eqRect = clampRect({
			x1: Math.min(bar.x1, ...bandSpans.map((s) => s.x)) - 6,
			x2: Math.max(bar.x2, ...bandSpans.map((s) => s.x + getEffectiveSpanWidth(s))) + 6,
			y1: Math.min(bar.y1, ...bandSpans.map((s) => s.y - Math.max(2, s.fontSize * .25))) - 4,
			y2: Math.max(bar.y2, ...bandSpans.map((s) => s.y + Math.max(8, s.fontSize))) + 4
		}, pageWidth, pageHeight);
		const eqNumMatch = bandText.match(EQ_NUMBER_RE);
		regions.push({
			rect: eqRect,
			caption: eqNumMatch ? `Equation ${eqNumMatch[0]}` : void 0
		});
	}
	const rows = groupSpansIntoRows(bodySpans);
	for (let i = 0; i < rows.length; i++) {
		const row = rows[i];
		if (regions.some((r) => rectsOverlapOrNear(r.rect, {
			x1: row.xMin,
			y1: row.yMin,
			x2: row.xMax,
			y2: row.yMax
		}, 4))) continue;
		const text = row.text.trim();
		if (!text || text.length > 96 || BULLET_OR_LIST_MARKER_RE.test(text)) continue;
		if (/^[A-Za-z\s]{2,20}:\s+\S/.test(text)) continue;
		if (/[.;!?]\s+[A-Z]/.test(text)) continue;
		const opMatches = (text.match(/[=≈≠≤≥±×÷∑∫√→⇌+\-*/]/g) ?? []).length;
		const hasEquals = /[=≈≠≤≥⇌]/.test(text);
		const hasStrictMath = STRICT_MATH_OP_RE.test(text) || GREEK_MATH_RE.test(text);
		const hasArithmeticOp = /[+*/×÷∑∫√]/.test(text);
		const plainWordCount = text.split(/\s+/).filter((w) => /^[a-z]{4,}[.,;:]?$/i.test(w)).length;
		if (/^[A-Z][a-z]{3,}(?:\s+[A-Za-z-]+){0,2}\s*[=≈]\s*[a-z]/.test(text) && plainWordCount >= 3) continue;
		const hasEqNum = EQ_NUMBER_RE.test(text);
		const nextRow = i + 1 < rows.length ? rows[i + 1] : null;
		const prevRow = i > 0 ? rows[i - 1] : null;
		const vGapPrev = prevRow ? prevRow.yAvg - row.yAvg : 1e400;
		const vGapNext = nextRow ? row.yAvg - nextRow.yAvg : 1e400;
		const isVerticallyIsolated = vGapPrev >= Math.max(11, row.maxFont * 1.15) || vGapNext >= Math.max(11, row.maxFont * 1.15);
		if (!(hasEquals && (hasStrictMath || hasArithmeticOp) && opMatches >= 2 && plainWordCount <= 5 && (hasEqNum || isVerticallyIsolated || row.xMax - row.xMin <= pageWidth * .68 && /[\[\]()/]/.test(text)))) continue;
		const includedRows = [row];
		if (prevRow && prevRow.yAvg - row.yAvg > 0 && prevRow.yAvg - row.yAvg <= 15 && prevRow.text.length <= 36 && prevRow.xMax >= row.xMin && prevRow.xMin <= row.xMax && !/[.?!]$/.test(prevRow.text)) includedRows.unshift(prevRow);
		if (nextRow && row.yAvg - nextRow.yAvg > 0 && row.yAvg - nextRow.yAvg <= 15 && nextRow.text.length <= 36 && nextRow.xMax >= row.xMin && nextRow.xMin <= row.xMax && !/[.?!]$/.test(nextRow.text)) {
			includedRows.push(nextRow);
			i++;
		}
		const eqRect = clampRect({
			x1: Math.min(...includedRows.map((r) => r.xMin)) - 6,
			x2: Math.max(...includedRows.map((r) => r.xMax)) + 6,
			y1: Math.min(...includedRows.map((r) => r.yMin)) - 5,
			y2: Math.max(...includedRows.map((r) => r.yMax)) + 5
		}, pageWidth, pageHeight);
		const eqNumMatch = text.match(EQ_NUMBER_RE);
		regions.push({
			rect: eqRect,
			caption: eqNumMatch ? `Equation ${eqNumMatch[0]}` : void 0
		});
	}
	const merged = [];
	for (const r of regions) {
		const existing = merged.find((m) => rectsOverlapOrNear(m.rect, r.rect, 6));
		if (existing) {
			existing.rect = unionRects(existing.rect, r.rect);
			if (!existing.caption && r.caption) existing.caption = r.caption;
		} else merged.push({
			rect: { ...r.rect },
			caption: r.caption
		});
	}
	return merged;
}
var TRAILING_HYPHEN_WORD_RE = /[a-z\u00DF-\u00FF]{2,}[-\u2010\u2011]\s*$/;
var CONTINUATION_LOWER_RE = /^[a-z\u00DF-\u00FF]/;
/**
* Joins wrapped lines into flowing prose while repairing end-of-line hyphenation
* (e.g. "hyper-\ntension" -> "hypertension", preserving explicit compound words like "beta-blocker").
*/
function joinReflowLines(lines) {
	let out = "";
	for (const raw of lines) {
		const line = raw.replace(/\s+/g, " ").trim();
		if (!line) continue;
		if (!out) {
			out = line;
			continue;
		}
		if (TRAILING_HYPHEN_WORD_RE.test(out) && CONTINUATION_LOWER_RE.test(line)) out = `${out.replace(/[-\u2010\u2011]\s*$/, "")}${line}`;
		else out = `${out} ${line}`;
	}
	return out.replace(/\s+/g, " ").trim();
}
function mergeLineRuns(lines) {
	const allRuns = [];
	for (let i = 0; i < lines.length; i++) {
		const lineRuns = lines[i].runs.map((r) => ({ ...r }));
		while (lineRuns.length > 0 && !lineRuns[0].text.trim()) lineRuns.shift();
		if (lineRuns.length === 0) continue;
		if (i > 0 && allRuns.length > 0) {
			while (allRuns.length > 0 && !allRuns[allRuns.length - 1].text.trim()) allRuns.pop();
			const prevRun = allRuns[allRuns.length - 1];
			const nextFirstRun = lineRuns[0];
			if (prevRun && nextFirstRun && TRAILING_HYPHEN_WORD_RE.test(prevRun.text) && CONTINUATION_LOWER_RE.test(nextFirstRun.text.trimStart())) {
				prevRun.text = prevRun.text.replace(/[-\u2010\u2011]\s*$/, "");
				nextFirstRun.text = nextFirstRun.text.trimStart();
			} else allRuns.push({ text: " " });
		}
		for (const r of lineRuns) allRuns.push(r);
	}
	return normalizeInlineRuns(allRuns);
}
function computeMedianSpanFont(spans) {
	const sizes = spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length >= 3).map((s) => s.fontSize).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
	return sizes.length > 0 ? sizes[Math.floor(sizes.length * .5)] : 10;
}
function shouldInsertSpaceBetweenSpans(fullText, clean, sp, prevRight, lineBaseFont, lineBaseY) {
	if (prevRight === null || !fullText || fullText.endsWith(" ") || clean.startsWith(" ")) return false;
	const trimmedClean = clean.trimStart();
	if (!trimmedClean) return false;
	const isTinyScript = sp.fontSize <= lineBaseFont * .84 && Math.abs(sp.y - lineBaseY) >= 1.2 && trimmedClean.length <= 6;
	const gap = sp.x - prevRight;
	if (isTinyScript && gap < sp.fontSize * .55) return false;
	if (sp.spaceBefore) return true;
	if (gap > Math.max(1, sp.fontSize * .12)) return true;
	const prevChar = fullText[fullText.length - 1];
	const nextChar = trimmedClean[0];
	if (prevChar === ";" || prevChar === ":" || prevChar === ")") {
		if (/[A-Za-z0-9(\[]/.test(nextChar) && gap > -2.5) return true;
	}
	if (prevChar === ",") {
		const prevPrevChar = fullText.length >= 2 ? fullText[fullText.length - 2] : "";
		if (!(/\d/.test(prevPrevChar) && /\d/.test(nextChar)) && /[A-Za-z0-9(\[]/.test(nextChar) && gap > -2.5) return true;
	}
	return false;
}
function buildLinesFromSpans(spans, pageHeight, column, columnIndex, bandIndex, medianSpanFont) {
	if (spans.length === 0) return [];
	const baseFontRef = medianSpanFont ?? computeMedianSpanFont(spans);
	const sorted = [...spans].sort((a, b) => b.y - a.y || a.x - b.x);
	const rawGroups = [];
	for (const sp of sorted) {
		const lastGroup = rawGroups[rawGroups.length - 1];
		const groupBaseY = lastGroup && lastGroup.length > 0 ? lastGroup.reduce((sum, g) => sum + g.y, 0) / lastGroup.length : 0;
		const groupMaxFont = lastGroup && lastGroup.length > 0 ? Math.max(...lastGroup.map((g) => g.fontSize)) : sp.fontSize;
		const tolerance = Math.max(3.2, Math.max(sp.fontSize, groupMaxFont) * .42);
		if (lastGroup && Math.abs(groupBaseY - sp.y) <= tolerance) lastGroup.push(sp);
		else rawGroups.push([sp]);
	}
	const mergedGroups = [];
	const consumed = /* @__PURE__ */ new Set();
	const groupMetrics = rawGroups.map((g) => {
		return {
			text: g.map((s) => normalizePdfTextLigatures(s.str).trim()).join("").trim(),
			maxFont: Math.max(...g.map((s) => s.fontSize)),
			avgY: g.reduce((sum, s) => sum + s.y, 0) / g.length,
			xLeft: Math.min(...g.map((s) => s.x)),
			xRight: Math.max(...g.map((s) => s.x + getEffectiveSpanWidth(s)))
		};
	});
	for (let idx = 0; idx < rawGroups.length; idx++) {
		const m = groupMetrics[idx];
		if (!(m.maxFont <= baseFontRef * .84 && m.text.length > 0 && m.text.length <= 8)) continue;
		let bestTarget = -1;
		let bestDist = 1e400;
		const maxVerticalOffset = Math.max(7.5, baseFontRef * .72);
		for (const candidate of [idx - 1, idx + 1]) {
			if (candidate < 0 || candidate >= rawGroups.length || consumed.has(candidate)) continue;
			const cm = groupMetrics[candidate];
			if (cm.maxFont <= baseFontRef * .84 && cm.text.length <= 8) continue;
			const dist = Math.abs(cm.avgY - m.avgY);
			const horizNear = m.xLeft >= cm.xLeft - 8 && m.xRight <= cm.xRight + 24;
			if (dist <= maxVerticalOffset && horizNear && dist < bestDist) {
				bestDist = dist;
				bestTarget = candidate;
			}
		}
		if (bestTarget !== -1) {
			rawGroups[bestTarget].push(...rawGroups[idx]);
			consumed.add(idx);
		}
	}
	for (let idx = 0; idx < rawGroups.length; idx++) if (!consumed.has(idx)) mergedGroups.push(rawGroups[idx]);
	const lines = [];
	for (const group of mergedGroups) {
		group.sort((a, b) => a.x - b.x);
		const runs = [];
		let fullText = "";
		let maxFont = 0;
		let boldChars = 0;
		let italicChars = 0;
		let sansChars = 0;
		let totalChars = 0;
		let prevRight = null;
		const fontKeyCounts = /* @__PURE__ */ new Map();
		const colorCounts = /* @__PURE__ */ new Map();
		const primarySpans = group.filter((g) => g.fontSize >= baseFontRef * .84);
		const baselineSource = primarySpans.length > 0 ? primarySpans : group;
		const lineBaseY = baselineSource.reduce((sum, g) => sum + g.y, 0) / baselineSource.length;
		const lineBaseFont = Math.max(...baselineSource.map((g) => g.fontSize));
		for (const sp of group) {
			const clean = normalizePdfTextLigatures(sp.str).replace(/\s+/g, " ");
			if (!clean.trim()) continue;
			const piece = shouldInsertSpaceBetweenSpans(fullText, clean, sp, prevRight, lineBaseFont, lineBaseY) ? ` ${clean.trimStart()}` : clean;
			const bold = isFontBold(sp.fontName);
			const italic = isFontItalic(sp.fontName);
			const sans = isFontSans(sp);
			const colorHex = !isNeutralBodyColor(sp.colorHex) ? sp.colorHex : void 0;
			const trimmedClean = clean.trim();
			const isTinyScript = sp.fontSize <= lineBaseFont * .84 && trimmedClean.length <= 8;
			const sup = isTinyScript && sp.y - lineBaseY >= 1.35;
			const sub = isTinyScript && !sup && lineBaseY - sp.y >= 1.1;
			runs.push({
				text: piece,
				bold: bold || void 0,
				italic: italic || void 0,
				sup: sup || void 0,
				sub: sub || void 0,
				sans: sans || void 0,
				colorHex
			});
			fullText += piece;
			maxFont = Math.max(maxFont, sp.fontSize);
			const trimmedLen = trimmedClean.length;
			totalChars += trimmedLen;
			if (bold) boldChars += trimmedLen;
			if (italic) italicChars += trimmedLen;
			if (sans) sansChars += trimmedLen;
			if (colorHex) colorCounts.set(colorHex, (colorCounts.get(colorHex) ?? 0) + trimmedLen);
			const fk = resolveSpanFontKey(sp);
			if (fk && sp.fontSize >= lineBaseFont * .85) fontKeyCounts.set(fk, (fontKeyCounts.get(fk) ?? 0) + trimmedLen);
			prevRight = sp.x + getEffectiveSpanWidth(sp, trimmedLen);
		}
		const trimmed = fullText.replace(/\s+/g, " ").trim();
		if (!trimmed) continue;
		if (DOTTED_LEADER_RE.test(trimmed)) continue;
		while (runs.length > 0 && !runs[runs.length - 1].text.trim()) runs.pop();
		if (runs.length > 0) {
			runs[0].text = runs[0].text.replace(/^\s+/, "");
			runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/\s+$/, "");
		}
		const xLeft = Math.min(...group.map((g) => g.x));
		const xRight = Math.max(...group.map((g) => g.x + getEffectiveSpanWidth(g)));
		const yFraction = pageHeight > 0 ? Math.max(0, Math.min(1, 1 - lineBaseY / pageHeight)) : 0;
		let dominantFontKey;
		let bestFkCount = 0;
		for (const [fk, count] of fontKeyCounts.entries()) if (count > bestFkCount) {
			bestFkCount = count;
			dominantFontKey = fk;
		}
		let dominantColorHex;
		let bestColorCount = 0;
		for (const [hex, count] of colorCounts.entries()) if (count > bestColorCount) {
			bestColorCount = count;
			dominantColorHex = hex;
		}
		lines.push({
			yPdf: lineBaseY,
			yFraction,
			xLeft,
			xRight,
			fontSize: maxFont || 10,
			text: trimmed,
			runs: normalizeInlineRuns(runs),
			isBold: totalChars > 0 && boldChars / totalChars >= .6,
			isItalic: totalChars > 0 && italicChars / totalChars >= .6,
			isSans: totalChars > 0 && sansChars / totalChars >= .6,
			dominantColorHex,
			dominantFontKey,
			column,
			columnIndex,
			bandIndex,
			spans: group
		});
	}
	return lines;
}
function buildOrderedLinesForPage(validSpans, pageWidth, pageHeight, options) {
	if (validSpans.length === 0) return {
		lines: [],
		gutters: []
	};
	const sideCleanSpans = filterOuterEdgeVerticalChrome(validSpans, pageWidth);
	const fullPageRows = groupSpansIntoRows(sideCleanSpans);
	const chromeRowIndices = classifyPageMarginChromeLines(fullPageRows.map((row) => ({
		y1: row.yMin,
		y2: row.yMax,
		text: row.text,
		fontSize: row.maxFont
	})), {
		pageHeight,
		bookTitle: options?.bookTitle,
		topicTitle: options?.topicTitle
	});
	const chromeSpans = /* @__PURE__ */ new Set();
	for (const rowIdx of chromeRowIndices) {
		const row = fullPageRows[rowIdx];
		if (!row) continue;
		for (const sp of row.spans) chromeSpans.add(sp);
	}
	const bodySpans = chromeSpans.size > 0 ? sideCleanSpans.filter((sp) => !chromeSpans.has(sp)) : sideCleanSpans;
	if (bodySpans.length === 0) return {
		lines: [],
		gutters: []
	};
	const medianSpanFont = computeMedianSpanFont(bodySpans);
	const layout = detectMultiColumnLayout(bodySpans, pageWidth, pageHeight);
	if (layout.gutters.length === 0) return {
		lines: buildLinesFromSpans(bodySpans, pageHeight, "full", -1, 0, medianSpanFont),
		gutters: []
	};
	const rows = groupSpansIntoRows(bodySpans);
	const minGutterWidth = Math.max(10, pageWidth * .016);
	const classified = [];
	for (const row of rows) {
		const sorted = [...row.spans].sort((a, b) => a.x - b.x);
		let crossesAnyGutterWithoutGap = false;
		for (const gx of layout.gutters) if (row.xMin < gx - pageWidth * .045 && row.xMax > gx + pageWidth * .045) {
			let hasGapAtGx = false;
			let runRight = -1e400;
			for (let i = 0; i < sorted.length; i++) {
				const sp = sorted[i];
				const spRight = sp.x + getEffectiveSpanWidth(sp);
				if (i > 0) {
					if (sp.x - runRight >= minGutterWidth && runRight <= gx + 14 && sp.x >= gx - 14) {
						hasGapAtGx = true;
						break;
					}
				}
				runRight = Math.max(runRight, spRight);
			}
			if (!hasGapAtGx) {
				crossesAnyGutterWithoutGap = true;
				break;
			}
		}
		classified.push({
			kind: crossesAnyGutterWithoutGap ? "full" : "split",
			spans: row.spans
		});
	}
	const resultLines = [];
	let bandIndex = 0;
	let idx = 0;
	while (idx < classified.length) if (classified[idx].kind === "full") {
		const fullSpans = [];
		while (idx < classified.length && classified[idx].kind === "full") {
			fullSpans.push(...classified[idx].spans);
			idx++;
		}
		resultLines.push(...buildLinesFromSpans(fullSpans, pageHeight, "full", -1, bandIndex++, medianSpanFont));
	} else {
		const colBuckets = Array.from({ length: layout.gutters.length + 1 }, () => []);
		while (idx < classified.length && classified[idx].kind === "split") {
			for (const sp of classified[idx].spans) {
				const cx = sp.x + getEffectiveSpanWidth(sp) * .5;
				let colIdx = layout.gutters.length;
				for (let g = 0; g < layout.gutters.length; g++) if (cx < layout.gutters[g]) {
					colIdx = g;
					break;
				}
				colBuckets[colIdx].push(sp);
			}
			idx++;
		}
		const thisBand = bandIndex++;
		for (let c = 0; c < colBuckets.length; c++) {
			if (colBuckets[c].length === 0) continue;
			const colTag = colBuckets.length === 2 ? c === 0 ? "left" : "right" : `col-${c}`;
			resultLines.push(...buildLinesFromSpans(colBuckets[c], pageHeight, colTag, c, thisBand, medianSpanFont));
		}
	}
	return {
		lines: resultLines,
		gutters: layout.gutters
	};
}
function isBulletOrNumberedList(text) {
	return BULLET_OR_LIST_MARKER_RE.test(text);
}
function splitListMarker(text) {
	const m = text.match(BULLET_OR_LIST_MARKER_RE);
	if (!m) return { bodyText: text };
	return {
		marker: m[1],
		bodyText: m[2]
	};
}
function classifyListMarkerGroup(marker) {
	if (!marker) return "bullet-primary";
	if (/^(?:[•●])$/.test(marker)) return "bullet-primary";
	if (/^(?:[◦▪▸\-–—])$/.test(marker)) return "bullet-sub";
	if (/^\(?\d{1,2}[.)]?$/.test(marker)) return "number";
	return "alpha";
}
var CLINICAL_KEY_VALUE_LABELS = /* @__PURE__ */ new Set([
	"dose",
	"dosing",
	"adult dose",
	"paediatric dose",
	"pediatric dose",
	"loading dose",
	"maintenance",
	"bolus",
	"infusion",
	"max dose",
	"route",
	"routes",
	"presentation",
	"preparation",
	"onset",
	"peak",
	"duration",
	"half-life",
	"t1/2",
	"clearance",
	"metabolism",
	"elimination",
	"excretion",
	"bioavailability",
	"vd",
	"protein binding",
	"pka",
	"moa",
	"mechanism",
	"actions",
	"effects",
	"se",
	"side effects",
	"adverse effects",
	"ci",
	"contraindications",
	"cautions",
	"precautions",
	"interactions",
	"indications",
	"uses",
	"antidote",
	"reversal",
	"monitoring",
	"target",
	"storage",
	"pregnancy",
	"breastfeeding",
	"renal",
	"hepatic"
]);
function isCalloutPrefix(text) {
	return /^(?:key\s+points?|clinical\s+pearl|warning|caution|note|box\s+\d+|table\s+\d+|summary|pearls?)\b[:.\s-]/i.test(text);
}
function matchClinicalKeyValueLine(line) {
	if (isCalloutPrefix(line.text) || isBulletOrNumberedList(line.text)) return null;
	const m = line.text.match(/^([A-Za-z][A-Za-z0-9/+\-\s]{0,20}):\s+(\S.*)$/);
	if (!m) return null;
	const label = m[1].trim();
	const value = m[2].trim();
	if (!label || !value) return null;
	const wordCount = label.split(/\s+/).length;
	if (wordCount > 3 || label.length > 22) return null;
	const lower = label.toLowerCase();
	if (CLINICAL_KEY_VALUE_LABELS.has(lower)) return {
		label,
		value
	};
	const firstRun = line.runs.find((r) => r.text.trim().length > 0);
	if (Boolean(firstRun && (firstRun.bold || firstRun.sans || firstRun.colorHex)) && wordCount <= 2 && label.length <= 18 && !/^(?:fig|figure|table|box|step|stage|phase|chapter|section)\b/i.test(lower)) return {
		label,
		value
	};
	return null;
}
function isAllCapsHeading(text) {
	if (text.length < 3 || text.length > 68) return false;
	const letters = text.replace(/[^A-Za-z]/g, "");
	if (letters.length < 3) return false;
	return letters === letters.toUpperCase() && !/[.;,]$/.test(text);
}
function findMatchingShadedBox(line, pageHeight, shadedBoxes) {
	if (!shadedBoxes || shadedBoxes.length === 0 || pageHeight <= 0) return void 0;
	const cx = (line.xLeft + line.xRight) * .5;
	const cy = line.yPdf;
	return shadedBoxes.find((box) => box.kind === "callout-box" && cx >= box.x1 - 4 && cx <= box.x2 + 4 && cy >= box.y1 - 4 && cy <= box.y2 + 8) ?? shadedBoxes.find((box) => cx >= box.x1 - 4 && cx <= box.x2 + 4 && cy >= box.y1 - 4 && cy <= box.y2 + 6);
}
function resolveColumnIndexForX(xMid, gutters) {
	if (gutters.length === 0) return -1;
	for (let i = 0; i < gutters.length; i++) if (xMid < gutters[i]) return i;
	return gutters.length;
}
/**
* Pure semantic PDF text & inline figure/table reflow engine.
* Converts positioned PDF text spans + extracted visual snapshots + shaded banners into clean,
* responsive, EPUB-like reading blocks in true 1-, 2-, or 3-column reading order,
* preserving textbook heading hierarchy, colors, superscripts/subscripts, and callouts.
*/
function buildReflowBlocksFromPositionedPage(page, figures = [], options) {
	const { pageNumber, pageWidth, pageHeight, spans } = page;
	const suppressedRects = figures.filter((f) => f.suppressText && f.pdfRect).map((f) => f.pdfRect);
	const enrichedFigures = figures.map((fig) => {
		if (fig.kind === "table" && fig.pdfRect && !fig.hasRasterPhoto) {
			const tableData = extractStructuredTableDataFromSpans(spans, fig.pdfRect, fig.caption);
			if (tableData) return {
				...fig,
				tableData
			};
		}
		return fig;
	});
	const detectedBorderlessTables = detectTabularRegionsFromSpans(page);
	for (let tIdx = 0; tIdx < detectedBorderlessTables.length; tIdx++) {
		const tbl = detectedBorderlessTables[tIdx];
		if (enrichedFigures.some((f) => f.pdfRect && rectsOverlapOrNear(f.pdfRect, tbl.rect, 10))) continue;
		const tableData = extractStructuredTableDataFromSpans(spans, tbl.rect, tbl.caption);
		if (!tableData) continue;
		suppressedRects.push(tbl.rect);
		const yFraction = pageHeight > 0 ? Math.max(0, Math.min(1, 1 - tbl.rect.y2 / pageHeight)) : 0;
		enrichedFigures.push({
			id: `p${pageNumber}-native-table-${tIdx}`,
			pageNumber,
			kind: "table",
			yFraction,
			width: Math.max(1, Math.round(tbl.rect.x2 - tbl.rect.x1)),
			height: Math.max(1, Math.round(tbl.rect.y2 - tbl.rect.y1)),
			dataUrl: "",
			caption: tableData.caption ?? tbl.caption,
			pdfRect: tbl.rect,
			suppressText: true,
			hasRasterPhoto: false,
			tableData
		});
	}
	const { lines: orderedLines, gutters } = buildOrderedLinesForPage(spans.filter((s) => {
		if (normalizePdfTextLigatures(s.str).trim().length === 0) return false;
		if (suppressedRects.length > 0 && suppressedRects.some((r) => spanCenterInRect(s, r))) return false;
		return true;
	}), pageWidth, pageHeight, options);
	const bodyLines = orderedLines.filter((l) => l.text.length >= 24);
	const bodyFontSamples = bodyLines.map((l) => l.fontSize).sort((a, b) => a - b);
	const medianFont = bodyFontSamples.length > 0 ? bodyFontSamples[Math.floor(bodyFontSamples.length * .5)] : 10.5;
	const bodyFontKeyFreq = /* @__PURE__ */ new Map();
	for (const bl of bodyLines) if (bl.dominantFontKey) bodyFontKeyFreq.set(bl.dominantFontKey, (bodyFontKeyFreq.get(bl.dominantFontKey) ?? 0) + bl.text.length);
	let dominantBodyFontKey;
	let maxBodyKeyWeight = 0;
	for (const [fk, weight] of bodyFontKeyFreq.entries()) if (weight > maxBodyKeyWeight) {
		maxBodyKeyWeight = weight;
		dominantBodyFontKey = fk;
	}
	let bodySansChars = 0;
	let bodyTotalChars = 0;
	for (const bl of bodyLines) {
		bodyTotalChars += bl.text.length;
		if (bl.isSans) bodySansChars += bl.text.length;
	}
	const bodyIsSans = bodyTotalChars > 0 && bodySansChars / bodyTotalChars >= .5;
	const bodyWidths = bodyLines.map((l) => l.xRight - l.xLeft).sort((a, b) => a - b);
	const typicalBodyWidth = bodyWidths.length > 0 ? bodyWidths[Math.floor(bodyWidths.length * .7)] : pageWidth * .65;
	const lineSteps = [];
	for (let i = 1; i < orderedLines.length; i++) {
		const a = orderedLines[i - 1];
		const b = orderedLines[i];
		if (a.column === b.column && a.bandIndex === b.bandIndex) {
			const step = a.yPdf - b.yPdf;
			if (step > 4 && step < medianFont * 2.4) lineSteps.push(step);
		}
	}
	lineSteps.sort((a, b) => a - b);
	const medianLineStep = lineSteps.length > 0 ? lineSteps[Math.floor(lineSteps.length * .5)] : medianFont * 1.25;
	const attachedCaptions = new Set(enrichedFigures.map((f) => f.caption?.trim().toLowerCase()).filter((c) => Boolean(c && c.length >= 8)));
	const shadedBoxes = options?.shadedBoxes ?? [];
	const shadedBoxGroupIds = /* @__PURE__ */ new Map();
	shadedBoxes.forEach((box, idx) => {
		shadedBoxGroupIds.set(box, `p${pageNumber}-callout-${idx}`);
	});
	const bulletDots = (options?.bulletDots ?? []).filter((dot) => {
		if (suppressedRects.some((r) => rectCenterInRect(dot, r, 4))) return false;
		return true;
	});
	if (bulletDots.length > 0 && orderedLines.length > 0) for (const dot of bulletDots) {
		const dotMidY = (dot.y1 + dot.y2) * .5;
		let bestLineIdx = -1;
		let bestScore = 1e400;
		for (let li = 0; li < orderedLines.length; li++) {
			const line = orderedLines[li];
			const dx = line.xLeft - dot.x2;
			if (dx < -2.5 || dx > 26) continue;
			const dy = Math.abs(dotMidY - (line.yPdf + line.fontSize * .35));
			if (dy > Math.max(6, line.fontSize * .72)) continue;
			if (isBulletOrNumberedList(line.text)) continue;
			if (findMatchingShadedBox(line, pageHeight, shadedBoxes)?.kind === "heading-banner") continue;
			const score = dy * 2 + Math.max(0, dx) * .25;
			if (score < bestScore) {
				bestScore = score;
				bestLineIdx = li;
			}
		}
		if (bestLineIdx !== -1) {
			const target = orderedLines[bestLineIdx];
			const dotColor = dot.fillHex && !isNeutralBodyColor(dot.fillHex) ? dot.fillHex : void 0;
			target.text = `• ${target.text}`;
			target.runs = normalizeInlineRuns([{
				text: "• ",
				sans: true,
				...dotColor ? { colorHex: dotColor } : void 0
			}, ...target.runs]);
		}
	}
	const classifyHeadingLine = (idx) => {
		const candidate = orderedLines[idx];
		if (!candidate) return null;
		if (attachedCaptions.has(candidate.text.trim().toLowerCase())) return null;
		const matchedBox = findMatchingShadedBox(candidate, pageHeight, shadedBoxes);
		const inBannerBox = matchedBox?.kind === "heading-banner";
		const ratio = candidate.fontSize / Math.max(6, medianFont);
		const prevOrdered = idx > 0 ? orderedLines[idx - 1] : null;
		const nextOrdered = idx + 1 < orderedLines.length ? orderedLines[idx + 1] : null;
		const prevGap = prevOrdered && prevOrdered.column === candidate.column && prevOrdered.bandIndex === candidate.bandIndex ? prevOrdered.yPdf - candidate.yPdf : 1e400;
		const lineWidth = candidate.xRight - candidate.xLeft;
		const wordCount = candidate.text.split(/\s+/).filter(Boolean).length;
		const hasDistinctSubheadingFont = Boolean(dominantBodyFontKey) && Boolean(candidate.dominantFontKey) && candidate.dominantFontKey !== dominantBodyFontKey && !candidate.isItalic || !bodyIsSans && candidate.isSans && !candidate.isItalic;
		const precededByBreak = !prevOrdered || prevOrdered.column !== candidate.column || prevOrdered.bandIndex !== candidate.bandIndex || prevGap > medianLineStep * 1.18 || /[.?!:"”]$/.test(prevOrdered.text) || prevOrdered.xLeft - candidate.xLeft >= 6;
		const nextIsListStart = Boolean(nextOrdered && isBulletOrNumberedList(nextOrdered.text));
		const followedByBodyStart = Boolean(nextOrdered) && nextOrdered.column === candidate.column && nextOrdered.bandIndex === candidate.bandIndex && (nextIsListStart || nextOrdered.xRight - nextOrdered.xLeft >= typicalBodyWidth * .45 && /^[A-Z0-9(•●▪▸◦\[]/.test(nextOrdered.text));
		const nextContinuesLowercase = Boolean(nextOrdered) && nextOrdered.column === candidate.column && nextOrdered.bandIndex === candidate.bandIndex && /^[a-z,;)]/.test(nextOrdered.text) && !nextOrdered.isBold;
		const prevContinuesMidSentence = Boolean(prevOrdered) && prevOrdered.column === candidate.column && prevOrdered.bandIndex === candidate.bandIndex && prevGap <= medianLineStep * 1.22 && !/[.?!:"”)]$/.test(prevOrdered.text) && !isBulletOrNumberedList(prevOrdered.text);
		const looksLikeBoldHeading = candidate.isBold && !/[.;,]$/.test(candidate.text) && !nextContinuesLowercase && (ratio >= .94 && candidate.text.length <= 92 && !(prevContinuesMidSentence && /^[a-z]/.test(candidate.text)) || ratio >= .8 && candidate.text.length >= 3 && candidate.text.length <= 84 && wordCount <= 10 && /^[A-Z0-9]/.test(candidate.text) && precededByBreak);
		const maxStandaloneWidth = hasDistinctSubheadingFont || candidate.isBold || nextIsListStart ? typicalBodyWidth * .86 : typicalBodyWidth * .65;
		const maxStandaloneWords = hasDistinctSubheadingFont || candidate.isBold || nextIsListStart ? 9 : 6;
		const looksLikeStandaloneSubheading = ratio >= .8 && ratio < 1.18 && candidate.text.length >= 3 && candidate.text.length <= 72 && wordCount <= maxStandaloneWords && lineWidth < maxStandaloneWidth && /^[A-Z0-9]/.test(candidate.text) && !/[.,;:?!]$/.test(candidate.text) && precededByBreak && !nextContinuesLowercase && (hasDistinctSubheadingFont || followedByBodyStart);
		const looksLikeColoredHeading = Boolean(candidate.dominantColorHex) && candidate.text.length <= 80 && wordCount <= 9 && !/[.;,]$/.test(candidate.text) && precededByBreak;
		const looksLikeKeyValue = Boolean(matchClinicalKeyValueLine(candidate));
		if (!(inBannerBox || !isBulletOrNumberedList(candidate.text) && !looksLikeKeyValue && candidate.text.length <= 135 && (ratio >= 1.18 || looksLikeBoldHeading || isAllCapsHeading(candidate.text) || looksLikeColoredHeading || looksLikeStandaloneSubheading))) return null;
		const headingLevel = ratio >= 1.44 || candidate.columnIndex === -1 && ratio >= 1.24 ? 1 : inBannerBox || ratio >= 1.16 || Boolean(candidate.dominantColorHex) ? 2 : 3;
		return {
			headingLevel,
			headingStyle: inBannerBox ? "banner" : headingLevel === 1 ? "underline" : isAllCapsHeading(candidate.text) ? "kicker" : "plain",
			accentColor: inBannerBox ? matchedBox?.fillHex : candidate.dominantColorHex,
			isSansHeading: candidate.isSans || inBannerBox || headingLevel <= 2
		};
	};
	const textBlocks = [];
	let paraBuffer = [];
	let paraCalloutBox;
	let blockSeq = 0;
	let listIndentStack = [];
	let lastListContextKey = "";
	const flushParagraph = () => {
		if (paraBuffer.length === 0) return;
		const text = joinReflowLines(paraBuffer.map((l) => l.text));
		if (text && !attachedCaptions.has(text.trim().toLowerCase())) {
			const first = paraBuffer[0];
			const hasBoxCallout = Boolean(paraCalloutBox && paraCalloutBox.kind === "callout-box");
			const kind = hasBoxCallout || isCalloutPrefix(text) ? "callout" : "paragraph";
			textBlocks.push({
				id: `p${pageNumber}-b${blockSeq++}`,
				pageNumber,
				kind,
				calloutGroupId: hasBoxCallout ? shadedBoxGroupIds.get(paraCalloutBox) : void 0,
				calloutColor: hasBoxCallout ? paraCalloutBox?.fillHex : void 0,
				columnIndex: first.columnIndex,
				text,
				runs: mergeLineRuns(paraBuffer),
				yFraction: first.yFraction
			});
		}
		paraBuffer = [];
		paraCalloutBox = void 0;
	};
	for (let i = 0; i < orderedLines.length; i++) {
		const line = orderedLines[i];
		if (attachedCaptions.has(line.text.trim().toLowerCase())) {
			flushParagraph();
			continue;
		}
		const matchedBox = findMatchingShadedBox(line, pageHeight, shadedBoxes);
		const inCalloutBox = matchedBox?.kind === "callout-box" ? matchedBox : void 0;
		const prev = paraBuffer[paraBuffer.length - 1];
		const headingMeta = classifyHeadingLine(i);
		if (headingMeta) {
			flushParagraph();
			listIndentStack = [];
			textBlocks.push({
				id: `p${pageNumber}-b${blockSeq++}`,
				pageNumber,
				kind: "heading",
				headingLevel: headingMeta.headingLevel,
				headingStyle: headingMeta.headingStyle,
				accentColor: headingMeta.accentColor,
				isSansHeading: headingMeta.isSansHeading,
				calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : void 0,
				calloutColor: inCalloutBox?.fillHex,
				columnIndex: line.columnIndex,
				text: line.text,
				runs: line.runs,
				yFraction: line.yFraction
			});
			continue;
		}
		const keyValueMatch = matchClinicalKeyValueLine(line);
		if (keyValueMatch) {
			flushParagraph();
			const ctxKey = `${line.column}:${line.bandIndex}`;
			if (lastListContextKey !== ctxKey) {
				listIndentStack = [];
				lastListContextKey = ctxKey;
			}
			const indentTol = Math.max(8, line.fontSize * .72);
			const kvLevel = listIndentStack.length >= 2 && line.xLeft >= listIndentStack[1].xLeft - 4 ? 2 : listIndentStack.length >= 1 && line.xLeft - listIndentStack[0].xLeft >= indentTol ? 1 : 0;
			const kvLines = [line];
			while (i + 1 < orderedLines.length) {
				const nxt = orderedLines[i + 1];
				const prevItem = kvLines[kvLines.length - 1];
				const vGap = Math.abs(prevItem.yPdf - nxt.yPdf);
				const nxtRatio = nxt.fontSize / Math.max(6, medianFont);
				const nxtBox = findMatchingShadedBox(nxt, pageHeight, shadedBoxes);
				const nxtCalloutBox = nxtBox?.kind === "callout-box" ? nxtBox : void 0;
				const nxtIsHeading = Boolean(classifyHeadingLine(i + 1));
				const paragraphGapAfterRow = /[.?!:"”)]$/.test(prevItem.text) && vGap > Math.max(line.fontSize * 1.45, medianLineStep * 1.32) && nxt.xLeft <= line.xLeft + 4 && /^[A-Z0-9(\[]/.test(nxt.text);
				if (nxt.column === line.column && nxt.bandIndex === line.bandIndex && nxtCalloutBox === inCalloutBox && nxtBox?.kind !== "heading-banner" && !isBulletOrNumberedList(nxt.text) && !matchClinicalKeyValueLine(nxt) && !isCalloutPrefix(nxt.text) && !nxtIsHeading && !paragraphGapAfterRow && nxtRatio < 1.18 && vGap <= line.fontSize * 1.85 && nxt.xLeft >= line.xLeft - 8) {
					kvLines.push(nxt);
					i++;
				} else break;
			}
			const joinedKvText = joinReflowLines(kvLines.map((l) => l.text));
			textBlocks.push({
				id: `p${pageNumber}-b${blockSeq++}`,
				pageNumber,
				kind: "list-item",
				listLevel: kvLevel,
				keyValueLabel: keyValueMatch.label,
				calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : void 0,
				calloutColor: inCalloutBox?.fillHex,
				columnIndex: line.columnIndex,
				text: joinedKvText,
				runs: mergeLineRuns(kvLines),
				yFraction: line.yFraction
			});
			continue;
		}
		if (isBulletOrNumberedList(line.text)) {
			flushParagraph();
			const ctxKey = `${line.column}:${line.bandIndex}`;
			if (lastListContextKey !== ctxKey) {
				listIndentStack = [];
				lastListContextKey = ctxKey;
			}
			const itemLines = [line];
			while (i + 1 < orderedLines.length) {
				const nxt = orderedLines[i + 1];
				const prevItem = itemLines[itemLines.length - 1];
				const vGap = Math.abs(prevItem.yPdf - nxt.yPdf);
				const nxtRatio = nxt.fontSize / Math.max(6, medianFont);
				const nxtBox = findMatchingShadedBox(nxt, pageHeight, shadedBoxes);
				const nxtCalloutBox = nxtBox?.kind === "callout-box" ? nxtBox : void 0;
				const nxtIsHeading = Boolean(classifyHeadingLine(i + 1));
				const paragraphGapAfterBullet = /[.?!:"”)]$/.test(prevItem.text) && vGap > Math.max(line.fontSize * 1.45, medianLineStep * 1.32) && nxt.xLeft <= line.xLeft + 4 && /^[A-Z0-9(\[]/.test(nxt.text);
				if (nxt.column === line.column && nxt.bandIndex === line.bandIndex && nxtCalloutBox === inCalloutBox && nxtBox?.kind !== "heading-banner" && !isBulletOrNumberedList(nxt.text) && !matchClinicalKeyValueLine(nxt) && !isCalloutPrefix(nxt.text) && !nxtIsHeading && !paragraphGapAfterBullet && nxtRatio < 1.18 && vGap <= line.fontSize * 1.85 && nxt.xLeft >= line.xLeft - 8) {
					itemLines.push(nxt);
					i++;
				} else break;
			}
			const joinedText = joinReflowLines(itemLines.map((l) => l.text));
			const { marker } = splitListMarker(joinedText);
			const markerGroup = classifyListMarkerGroup(marker);
			const indentTol = Math.max(7.5, line.fontSize * .68);
			let listLevel = 0;
			if (listIndentStack.length === 0) {
				listIndentStack.push({
					xLeft: line.xLeft,
					markerGroup
				});
				listLevel = 0;
			} else {
				const top = listIndentStack[listIndentStack.length - 1];
				const isFurtherIndented = line.xLeft - top.xLeft >= indentTol;
				const isSemanticSubUnderNumberOrPrimary = listIndentStack.length === 1 && (top.markerGroup === "number" && (markerGroup === "alpha" || markerGroup === "bullet-primary" || markerGroup === "bullet-sub") || top.markerGroup === "bullet-primary" && (markerGroup === "bullet-sub" || markerGroup === "alpha")) && line.xLeft >= top.xLeft + 3.5;
				if (isFurtherIndented || isSemanticSubUnderNumberOrPrimary) {
					if (listIndentStack.length < 3) listIndentStack.push({
						xLeft: line.xLeft,
						markerGroup
					});
					else listIndentStack[2] = {
						xLeft: line.xLeft,
						markerGroup
					};
					listLevel = Math.min(2, listIndentStack.length - 1);
				} else {
					let matchedIdx = -1;
					for (let s = listIndentStack.length - 1; s >= 0; s--) if (Math.abs(line.xLeft - listIndentStack[s].xLeft) < indentTol) {
						matchedIdx = s;
						break;
					}
					if (matchedIdx >= 0) {
						listIndentStack = listIndentStack.slice(0, matchedIdx + 1);
						listIndentStack[matchedIdx] = {
							xLeft: line.xLeft,
							markerGroup
						};
						listLevel = Math.min(2, matchedIdx);
					} else if (line.xLeft < listIndentStack[0].xLeft) {
						listIndentStack = [{
							xLeft: line.xLeft,
							markerGroup
						}];
						listLevel = 0;
					} else {
						listIndentStack = [{
							xLeft: line.xLeft,
							markerGroup
						}];
						listLevel = 0;
					}
				}
			}
			textBlocks.push({
				id: `p${pageNumber}-b${blockSeq++}`,
				pageNumber,
				kind: "list-item",
				listMarker: marker,
				listLevel,
				calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : void 0,
				calloutColor: inCalloutBox?.fillHex,
				columnIndex: line.columnIndex,
				text: joinedText,
				runs: mergeLineRuns(itemLines),
				yFraction: line.yFraction
			});
			continue;
		}
		if (paraBuffer.length === 0) listIndentStack = [];
		if (prev) {
			const vGap = Math.abs(prev.yPdf - line.yPdf);
			const colChanged = prev.column !== line.column || prev.bandIndex !== line.bandIndex;
			const boxChanged = paraCalloutBox !== inCalloutBox;
			const largeGap = vGap > Math.max(prev.fontSize, line.fontSize) * 1.65;
			const indentBreak = line.xLeft - prev.xLeft > line.fontSize * .85 && /[.?!:"”]$/.test(prev.text);
			const prevShortLineEnded = prev.xRight - prev.xLeft < typicalBodyWidth * .72 && /[.?!:"”]$/.test(prev.text) && /^[A-Z0-9(\[]/.test(line.text);
			const carriesAcrossColumn = colChanged && prev.bandIndex === line.bandIndex && !boxChanged && (/[a-z]{2,}-$/.test(prev.text) && /^[a-z]/.test(line.text) || !/[.?!:"”]$/.test(prev.text) && /^[a-z(,;]/.test(line.text));
			if (colChanged && !carriesAcrossColumn || boxChanged || largeGap || indentBreak || prevShortLineEnded) flushParagraph();
		}
		if (paraBuffer.length === 0) paraCalloutBox = inCalloutBox;
		paraBuffer.push(line);
	}
	flushParagraph();
	if (textBlocks.length > 0) {
		const firstText = textBlocks.find((b) => b.kind === "paragraph" || b.kind === "list-item");
		if (firstText && /^[a-z,;)]/.test(firstText.text)) firstText.startsMidSentence = true;
		for (let k = textBlocks.length - 1; k >= 0; k--) {
			const b = textBlocks[k];
			if (b.kind === "paragraph" || b.kind === "list-item") {
				if (/[a-zA-Z,;:\-–—]$/.test(b.text) && !/[.?!:"”)]$/.test(b.text)) {
					b.endsMidSentence = true;
					if (/[a-z]{2,}-$/.test(b.text)) b.endsWithHyphen = true;
				}
				break;
			}
		}
	}
	if (enrichedFigures.length === 0) return textBlocks;
	const figureBlocks = enrichedFigures.map((fig, idx) => {
		const blockKind = fig.kind === "table" ? "table" : "figure";
		const mediaKind = fig.kind === "table" ? "table" : fig.kind === "equation" ? "equation" : "figure";
		const isEquation = Boolean(fig.isEquation || fig.kind === "equation") && blockKind !== "table";
		let figCol = -1;
		if (fig.pdfRect && gutters.length > 0) {
			if (fig.pdfRect.x2 - fig.pdfRect.x1 < pageWidth * .58) figCol = resolveColumnIndexForX((fig.pdfRect.x1 + fig.pdfRect.x2) * .5, gutters);
		}
		const headerSourceRows = fig.tableData?.headerRows ?? (fig.tableData?.headers ? [fig.tableData.headers] : []);
		const tableText = fig.tableData ? [
			fig.tableData.caption,
			...fig.tableData.hasHeaderRow ? headerSourceRows.map((hr) => hr.map((c) => c.text).join(" | ")) : [],
			...fig.tableData.rows.map((r) => r.map((c) => c.text).join(" | "))
		].filter(Boolean).join("\n") : void 0;
		const hasImagePreview = Boolean(fig.dataUrl && fig.dataUrl.length > 0);
		return {
			id: `p${pageNumber}-${blockKind}-${idx}`,
			pageNumber,
			kind: blockKind,
			columnIndex: figCol,
			text: tableText || fig.caption || (blockKind === "table" ? `Table on page ${pageNumber}` : `Figure on page ${pageNumber}`),
			yFraction: Math.max(0, Math.min(1, fig.yFraction)),
			...fig.tableData ? { tableData: fig.tableData } : void 0,
			...hasImagePreview || !fig.tableData ? { figure: {
				id: fig.id,
				pageNumber: fig.pageNumber,
				kind: mediaKind,
				yFraction: fig.yFraction,
				width: fig.width,
				height: fig.height,
				dataUrl: fig.dataUrl,
				caption: fig.caption,
				pdfRect: fig.pdfRect,
				suppressText: fig.suppressText,
				hasRasterPhoto: fig.hasRasterPhoto,
				isEquation
			} } : void 0
		};
	});
	if (textBlocks.length === 0) return figureBlocks;
	const figHostCalloutGroupIds = /* @__PURE__ */ new Map();
	for (const fb of figureBlocks) {
		const fRect = fb.figure?.pdfRect;
		if (!fRect) continue;
		const hostBox = shadedBoxes.find((sb) => sb.kind === "callout-box" && rectCenterInRect(fRect, sb, 4));
		if (hostBox) {
			const gid = shadedBoxGroupIds.get(hostBox);
			if (gid) figHostCalloutGroupIds.set(fb, gid);
		}
	}
	const remainingFigs = [...figureBlocks].sort((a, b) => {
		const colA = a.columnIndex ?? -1;
		const colB = b.columnIndex ?? -1;
		if (colA !== colB) return colA - colB;
		return a.yFraction - b.yFraction;
	});
	const combined = [];
	const seenCalloutGroupIds = /* @__PURE__ */ new Set();
	let lastCalloutGroupId;
	for (const tb of textBlocks) {
		const tbCol = tb.columnIndex ?? -1;
		if (!Boolean(tb.calloutGroupId && tb.calloutGroupId === lastCalloutGroupId)) while (remainingFigs.length > 0) {
			const nextFig = remainingFigs[0];
			const hostGroupId = figHostCalloutGroupIds.get(nextFig);
			if (hostGroupId && tb.calloutGroupId === hostGroupId) break;
			const figCol = nextFig.columnIndex ?? -1;
			const hostCalloutCompleted = Boolean(hostGroupId && seenCalloutGroupIds.has(hostGroupId));
			if ((figCol === -1 || tbCol === -1 || figCol === tbCol) && (nextFig.yFraction <= tb.yFraction || hostCalloutCompleted) || figCol !== -1 && tbCol !== -1 && figCol < tbCol) combined.push(remainingFigs.shift());
			else break;
		}
		combined.push(tb);
		if (tb.calloutGroupId) seenCalloutGroupIds.add(tb.calloutGroupId);
		lastCalloutGroupId = tb.calloutGroupId;
	}
	while (remainingFigs.length > 0) combined.push(remainingFigs.shift());
	return combined;
}
function normalizeAlphaNum(text) {
	let norm = "";
	const toOrig = [];
	for (let i = 0; i < text.length; i++) {
		const ch = text[i].toLowerCase();
		if (/[a-z0-9]/.test(ch)) {
			norm += ch;
			toOrig.push(i);
		}
	}
	return {
		norm,
		toOrig
	};
}
/**
* Aligns a text selection made inside Reading Mode back to exact per-line PDF bounding boxes
* (`PdfRect[]` in bottom-left PDF user space), proportionally slicing partial start/end spans.
* Enables full two-way sync so Reading Mode highlights render accurately in Page View & Save PDF.
*/
function matchSelectedTextToPdfRects(page, selectedText, contextText) {
	const { pageWidth, pageHeight, spans } = page;
	if (pageWidth <= 0 || pageHeight <= 0 || spans.length === 0) return [];
	const { norm: normNeedle } = normalizeAlphaNum(normalizePdfTextLigatures(selectedText).trim());
	if (normNeedle.length < 2) return [];
	const { lines: orderedLines } = buildOrderedLinesForPage(spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0), pageWidth, pageHeight);
	if (orderedLines.length === 0) return [];
	let normStream = "";
	const normRefs = [];
	for (let lineIdx = 0; lineIdx < orderedLines.length; lineIdx++) {
		const sortedLineSpans = [...orderedLines[lineIdx].spans].sort((a, b) => a.x - b.x);
		for (const sp of sortedLineSpans) {
			const spText = normalizePdfTextLigatures(sp.str);
			const spanTextLen = Math.max(1, spText.length);
			for (let c = 0; c < spText.length; c++) {
				const ch = spText[c].toLowerCase();
				if (/[a-z0-9]/.test(ch)) {
					normStream += ch;
					normRefs.push({
						lineIdx,
						span: sp,
						charIdxInSpan: c,
						spanTextLen
					});
				}
			}
		}
	}
	if (normStream.length < normNeedle.length) return [];
	const matches = [];
	let searchFrom = 0;
	while (searchFrom <= normStream.length - normNeedle.length) {
		const idx = normStream.indexOf(normNeedle, searchFrom);
		if (idx === -1) break;
		matches.push(idx);
		searchFrom = idx + 1;
	}
	if (matches.length === 0) return [];
	let chosenIdx = matches[0];
	if (matches.length > 1 && contextText) {
		const { norm: normContext } = normalizeAlphaNum(normalizePdfTextLigatures(contextText));
		if (normContext.length >= normNeedle.length) {
			let bestScore = -1;
			for (const mIdx of matches) {
				const winStart = Math.max(0, mIdx - 60);
				const winEnd = Math.min(normStream.length, mIdx + normNeedle.length + 60);
				const windowStr = normStream.slice(winStart, winEnd);
				let score = 0;
				const step = Math.max(4, Math.floor(normContext.length / 10));
				for (let k = 0; k + 8 <= normContext.length; k += step) {
					const gram = normContext.slice(k, k + 8);
					if (windowStr.includes(gram)) score++;
				}
				if (score > bestScore) {
					bestScore = score;
					chosenIdx = mIdx;
				}
			}
		}
	}
	const matchedRefs = normRefs.slice(chosenIdx, chosenIdx + normNeedle.length);
	if (matchedRefs.length === 0) return [];
	const byLine = /* @__PURE__ */ new Map();
	for (const ref of matchedRefs) {
		let lineMap = byLine.get(ref.lineIdx);
		if (!lineMap) {
			lineMap = /* @__PURE__ */ new Map();
			byLine.set(ref.lineIdx, lineMap);
		}
		const existing = lineMap.get(ref.span);
		if (existing) {
			existing.minChar = Math.min(existing.minChar, ref.charIdxInSpan);
			existing.maxChar = Math.max(existing.maxChar, ref.charIdxInSpan);
		} else lineMap.set(ref.span, {
			minChar: ref.charIdxInSpan,
			maxChar: ref.charIdxInSpan,
			spanTextLen: ref.spanTextLen
		});
	}
	const rects = [];
	const sortedLineIndices = Array.from(byLine.keys()).sort((a, b) => a - b);
	for (const lineIdx of sortedLineIndices) {
		const spanMap = byLine.get(lineIdx);
		let x1 = 1e400;
		let x2 = -1e400;
		let y1 = 1e400;
		let y2 = -1e400;
		for (const [sp, range] of spanMap.entries()) {
			const spW = getEffectiveSpanWidth(sp, range.spanTextLen);
			const fracStart = Math.max(0, Math.min(1, range.minChar / range.spanTextLen));
			const fracEnd = Math.max(fracStart, Math.min(1, (range.maxChar + 1) / range.spanTextLen));
			const sx1 = sp.x + fracStart * spW;
			const sx2 = sp.x + fracEnd * spW;
			const sy1 = sp.y - sp.fontSize * .22;
			const sy2 = sp.y + sp.fontSize * .92;
			x1 = Math.min(x1, sx1);
			x2 = Math.max(x2, sx2);
			y1 = Math.min(y1, sy1);
			y2 = Math.max(y2, sy2);
		}
		if (Number.isFinite(x1) && Number.isFinite(x2) && x2 > x1) rects.push(clampRect({
			x1,
			y1,
			x2,
			y2
		}, pageWidth, pageHeight));
	}
	return rects;
}
/**
* Resolves the underlying text of rect-only annotations (such as pre-existing embedded PDF
* highlights or Page View drag highlights) from positioned spans so they display inline in Reading Mode.
*/
function extractTextForPositionedRects(page, rects) {
	if (!rects || rects.length === 0 || page.spans.length === 0) return "";
	const hitPieces = [];
	for (const sp of page.spans) {
		const text = normalizePdfTextLigatures(sp.str);
		if (!text.trim()) continue;
		const spW = getEffectiveSpanWidth(sp, text.length);
		const spX1 = sp.x;
		const spX2 = sp.x + spW;
		const spMidY = (sp.y - sp.fontSize * .2 + (sp.y + sp.fontSize * .9)) * .5;
		for (const rc of rects) {
			if (spMidY < rc.y1 - 2 || spMidY > rc.y2 + 2) continue;
			const ox1 = Math.max(spX1, rc.x1);
			const ox2 = Math.min(spX2, rc.x2);
			if (ox2 - ox1 <= Math.min(3, spW * .2)) continue;
			const fracStart = Math.max(0, Math.min(1, (ox1 - spX1) / Math.max(1, spW)));
			const fracEnd = Math.max(fracStart, Math.min(1, (ox2 - spX1) / Math.max(1, spW)));
			const cStart = Math.floor(fracStart * text.length);
			const cEnd = Math.ceil(fracEnd * text.length);
			const slice = text.slice(cStart, cEnd).trim();
			if (slice) {
				hitPieces.push({
					y: sp.y,
					x: ox1,
					text: slice
				});
				break;
			}
		}
	}
	if (hitPieces.length === 0) return "";
	hitPieces.sort((a, b) => Math.abs(a.y - b.y) > 4 ? b.y - a.y : a.x - b.x);
	return hitPieces.map((p) => p.text).join(" ").replace(/\s+/g, " ").trim();
}
/**
* Splits a block's styled inline runs against active page annotations (highlights, underlines, notes)
* so Reading Mode renders inline marks while preserving bold/italic/sup/sub/color typography cleanly.
* Uses optional block yFraction & PDF annotation rects to disambiguate short repeated phrases.
*/
function segmentRunsWithAnnotations(runs, annotations, options) {
	if (runs.length === 0) return [];
	const activeAnnots = annotations.filter((a) => (a.kind === "highlight" || a.kind === "underline" || a.kind === "note") && Boolean(a.selectedText && a.selectedText.trim().length >= 2));
	if (activeAnnots.length === 0) return runs.map((r) => ({
		text: r.text,
		bold: r.bold,
		italic: r.italic,
		sup: r.sup,
		sub: r.sub,
		sans: r.sans,
		colorHex: r.colorHex
	}));
	let fullText = "";
	const charBold = [];
	const charItalic = [];
	const charSup = [];
	const charSub = [];
	const charSans = [];
	const charColor = [];
	for (const r of runs) {
		if (!r.text) continue;
		for (let i = 0; i < r.text.length; i++) {
			fullText += r.text[i];
			charBold.push(Boolean(r.bold));
			charItalic.push(Boolean(r.italic));
			charSup.push(Boolean(r.sup));
			charSub.push(Boolean(r.sub));
			charSans.push(Boolean(r.sans));
			charColor.push(r.colorHex);
		}
	}
	if (!fullText) return [];
	const lowerFull = fullText.toLowerCase();
	const { norm: normFull, toOrig } = normalizeAlphaNum(fullText);
	const charAnn = new Array(fullText.length);
	const annEndPos = /* @__PURE__ */ new Map();
	for (const ann of activeAnnots) {
		if (options?.blockYFraction !== void 0 && options?.pageHeight && options.pageHeight > 0 && ann.rects && ann.rects.length > 0) {
			const minRectYFrac = Math.min(...ann.rects.map((rc) => Math.max(0, Math.min(1, 1 - rc.y2 / options.pageHeight))));
			const maxRectYFrac = Math.max(...ann.rects.map((rc) => Math.max(0, Math.min(1, 1 - rc.y1 / options.pageHeight))));
			if (options.blockYFraction < minRectYFrac - .16 || options.blockYFraction > maxRectYFrac + .16) continue;
		}
		const needleRaw = normalizePdfTextLigatures(ann.selectedText ?? "").replace(/\s+/g, " ").trim();
		if (needleRaw.length < 2) continue;
		let matchStart = -1;
		let matchEnd = -1;
		const exactIdx = lowerFull.indexOf(needleRaw.toLowerCase());
		if (exactIdx !== -1) {
			matchStart = exactIdx;
			matchEnd = exactIdx + needleRaw.length;
		} else {
			const { norm: normNeedle } = normalizeAlphaNum(needleRaw);
			if (normNeedle.length >= 2) {
				const normIdx = normFull.indexOf(normNeedle);
				if (normIdx !== -1) {
					matchStart = toOrig[normIdx];
					matchEnd = toOrig[normIdx + normNeedle.length - 1] + 1;
				} else if (normFull.length >= 12 && normNeedle.includes(normFull)) {
					matchStart = 0;
					matchEnd = fullText.length;
				}
			}
		}
		if (matchStart >= 0 && matchEnd > matchStart) {
			for (let pos = matchStart; pos < matchEnd && pos < fullText.length; pos++) charAnn[pos] = ann;
			annEndPos.set(ann.id, Math.min(fullText.length - 1, matchEnd - 1));
		}
	}
	const segments = [];
	for (let i = 0; i < fullText.length; i++) {
		const bold = charBold[i] || void 0;
		const italic = charItalic[i] || void 0;
		const sup = charSup[i] || void 0;
		const sub = charSub[i] || void 0;
		const sans = charSans[i] || void 0;
		const colorHex = charColor[i];
		const ann = charAnn[i];
		const prev = segments[segments.length - 1];
		if (prev && Boolean(prev.bold) === Boolean(bold) && Boolean(prev.italic) === Boolean(italic) && Boolean(prev.sup) === Boolean(sup) && Boolean(prev.sub) === Boolean(sub) && Boolean(prev.sans) === Boolean(sans) && (prev.colorHex ?? "") === (colorHex ?? "") && prev.annotation?.id === ann?.id && !prev.showNoteIcon) prev.text += fullText[i];
		else segments.push({
			text: fullText[i],
			bold,
			italic,
			sup,
			sub,
			sans,
			colorHex,
			annotation: ann
		});
		if (ann && ann.noteText && ann.noteText.trim().length > 0 && annEndPos.get(ann.id) === i) segments[segments.length - 1].showNoteIcon = true;
	}
	return segments;
}
/**
* Determines whether two adjacent pages in Reflow Mode can stitch a split paragraph
* into a single unbroken prose block across the page boundary.
*/
function canStitchCrossPageParagraphs(prevBlocks, nextBlocks, hasOpeningTopic = false) {
	if (hasOpeningTopic || !prevBlocks || !nextBlocks) return null;
	if (prevBlocks.length === 0 || nextBlocks.length === 0) return null;
	const tailBlock = prevBlocks[prevBlocks.length - 1];
	const headBlock = nextBlocks[0];
	if (tailBlock.kind !== "paragraph" || headBlock.kind !== "paragraph" || tailBlock.calloutGroupId || headBlock.calloutGroupId || !tailBlock.endsMidSentence || !headBlock.startsMidSentence) return null;
	return {
		tailBlock,
		headBlock,
		joinHyphenated: Boolean(tailBlock.endsWithHyphen && /^[a-z]/.test(headBlock.text.trimStart()))
	};
}
/**
* Extracts the exact sequence of visible Reflow word tokens matching `ReaderReflowView`
* so Read Aloud & Word Glow stay aligned even for prefetched or off-window Reflow pages.
*/
function extractReflowPageWordTokens(blocks) {
	const words = [];
	const pushRuns = (runs) => {
		for (const run of runs) {
			if (!run.text) continue;
			const tokens = splitTextIntoWordTokens(run.text);
			for (const tok of tokens) if (!tok.isSpace) words.push({ text: tok.text });
		}
	};
	for (const block of blocks) {
		if (block.kind === "figure") continue;
		if (block.kind === "table") {
			if (block.tableData) {
				if (block.tableData.hasHeaderRow) {
					const hdrRows = block.tableData.headerRows && block.tableData.headerRows.length > 0 ? block.tableData.headerRows : [block.tableData.headers];
					for (const hRow of hdrRows) for (const hCell of hRow) pushRuns(hCell.runs.length > 0 ? hCell.runs : [{ text: hCell.text }]);
				}
				for (const row of block.tableData.rows) for (const cell of row) pushRuns(cell.runs.length > 0 ? cell.runs : [{ text: cell.text }]);
			}
			continue;
		}
		pushRuns(block.runs && block.runs.length > 0 ? block.runs : [{ text: block.text }]);
	}
	return words;
}
// src/lib/pdfReaderEngine.ts
function extractIsbnFromText(text) {
	if (!text) return void 0;
	const m13 = text.match(/\b97[89][-\s]?(?:\d[-\s]?){9}\d\b/);
	if (m13) {
		const digits = m13[0].replace(/\D/g, "");
		if (digits.length === 13) return digits;
	}
	const m10 = text.match(/ISBN(?:-10)?[:\s]+((?:\d[-\s]?){9}[\dX])\b/i);
	if (m10) {
		const clean = m10[1].replace(/[-\s]/g, "").toUpperCase();
		if (clean.length === 10) return clean;
	}
}
if (typeof window !== "undefined") GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
var STREAM_THRESHOLD_BYTES = 4194304;
/**
* Custom PDF.js range transport backed directly by an IndexedDB/File Blob.
* Allows opening 400-500 MB medical textbooks while loading only a few megabytes
* into RAM (cross-reference table, outline tree, and active page).
*/
var BlobRangeTransport = class extends PDFDataRangeTransport {
	constructor(blob) {
		super(blob.size, null);
		this.closed = false;
		this.blob = blob;
	}
	abort() {
		this.closed = true;
		super.abort();
	}
	requestDataRange(begin, end) {
		const safeBegin = Math.max(0, begin);
		const safeEnd = Math.min(this.blob.size, end);
		this.blob.slice(safeBegin, safeEnd).arrayBuffer().then((buf) => {
			if (!this.closed) this.onDataRange(safeBegin, new Uint8Array(buf));
		}).catch(() => {
			if (!this.closed) this.abort();
		});
	}
};
async function openPdfDocumentFromBlob(blob) {
	if (blob.size > STREAM_THRESHOLD_BYTES) {
		const transport = new BlobRangeTransport(blob);
		const chunkSize = blob.size >= 52428800 ? 524288 : 262144;
		const task = getDocument({
			range: transport,
			rangeChunkSize: chunkSize,
			disableAutoFetch: true,
			disableStream: true,
			fontExtraProperties: true
		});
		return {
			pdfDoc: await task.promise,
			destroy: () => task.destroy()
		};
	}
	const buffer = await blob.arrayBuffer();
	const task = getDocument({
		data: new Uint8Array(buffer),
		fontExtraProperties: true
	});
	return {
		pdfDoc: await task.promise,
		destroy: () => task.destroy()
	};
}
/**
* Custom PDF.js range transport backed directly by an Android SAF content:// URI
* via Capacitor's SafPdf native plugin. Opens 250–500 MB textbooks directly from
* Android storage with bounded range-request chunking, in-flight deduplication,
* and a small LRU chunk cache (4–8 MB max) so XRef/catalog chunks are never
* redundantly Base64-decoded across the WebView bridge on page turns.
*/
var MAX_SAF_CACHED_CHUNKS = 16;
var SafRangeTransport = class extends PDFDataRangeTransport {
	constructor(uri, fileSizeBytes) {
		super(fileSizeBytes, null);
		this.closed = false;
		this.chunkCache = /* @__PURE__ */ new Map();
		this.inFlight = /* @__PURE__ */ new Map();
		this.uri = uri;
	}
	abort() {
		this.closed = true;
		this.chunkCache.clear();
		this.inFlight.clear();
		super.abort();
	}
	requestDataRange(begin, end) {
		const safeBegin = Math.max(0, begin);
		const length = Math.max(0, end - safeBegin);
		if (length === 0) {
			if (!this.closed) this.onDataRange(safeBegin, /* @__PURE__ */ new Uint8Array(0));
			return;
		}
		const cacheKey = `${safeBegin}:${length}`;
		const cached = this.chunkCache.get(cacheKey);
		if (cached) {
			this.chunkCache.delete(cacheKey);
			this.chunkCache.set(cacheKey, cached);
			if (!this.closed) this.onDataRange(safeBegin, cached.slice());
			return;
		}
		const readWithRetry = async () => {
			let lastErr;
			for (let attempt = 0; attempt < 2; attempt++) {
				if (this.closed) throw new Error("Transport closed");
				try {
					return await withTimeout(readPdfRangeFromNativeSaf(this.uri, safeBegin, length), 2e4, "Android SAF byte-range read timed out");
				} catch (err) {
					lastErr = err;
					if (this.closed || attempt === 1) break;
					await new Promise((r) => setTimeout(r, 150));
				}
			}
			throw lastErr;
		};
		let pending = this.inFlight.get(cacheKey);
		if (!pending) {
			pending = readWithRetry().finally(() => {
				this.inFlight.delete(cacheKey);
			});
			this.inFlight.set(cacheKey, pending);
		}
		pending.then((chunk) => {
			if (this.closed) return;
			if (!this.chunkCache.has(cacheKey) && chunk.byteLength > 0 && chunk.byteLength <= 1048576) {
				this.chunkCache.set(cacheKey, chunk);
				while (this.chunkCache.size > MAX_SAF_CACHED_CHUNKS) {
					const oldestKey = this.chunkCache.keys().next().value;
					if (oldestKey === void 0) break;
					this.chunkCache.delete(oldestKey);
				}
			}
			this.onDataRange(safeBegin, chunk.slice());
		}).catch(() => {
			if (!this.closed) this.abort();
		});
	}
};
async function openPdfDocumentFromSafUri(uri, fileSizeBytes, options) {
	const transport = new SafRangeTransport(uri, fileSizeBytes);
	const defaultChunkSize = fileSizeBytes >= 52428800 ? 524288 : 262144;
	const chunkSize = Math.max(131072, Math.min(1048576, options?.rangeChunkSize ?? defaultChunkSize));
	const task = getDocument({
		range: transport,
		rangeChunkSize: chunkSize,
		disableAutoFetch: true,
		disableStream: true,
		fontExtraProperties: true
	});
	return {
		pdfDoc: await task.promise,
		destroy: () => task.destroy()
	};
}
async function resolveOutlinePageNumber(pdfDoc, dest) {
	if (!dest) return null;
	try {
		const resolved = typeof dest === "string" ? await pdfDoc.getDestination(dest) : dest;
		if (!Array.isArray(resolved) || resolved.length === 0) return null;
		const ref = resolved[0];
		let pageNumber = null;
		if (typeof ref === "number") pageNumber = Math.trunc(ref) + 1;
		else if (ref && typeof ref === "object") {
			const idx = await pdfDoc.getPageIndex(ref);
			pageNumber = Math.trunc(idx) + 1;
		}
		if (pageNumber === null || !Number.isFinite(pageNumber) || pageNumber < 1 || pageNumber > pdfDoc.numPages) return null;
		return pageNumber;
	} catch {
		return null;
	}
}
async function convertOutlineTree(pdfDoc, items) {
	const out = [];
	for (const item of items) {
		const pageNumber = await resolveOutlinePageNumber(pdfDoc, item.dest);
		const children = item.items && item.items.length > 0 ? await convertOutlineTree(pdfDoc, item.items) : [];
		if (Boolean(item.dest) && pageNumber === null && children.length === 0) continue;
		const effectivePage = pageNumber ?? children[0]?.pageNumber ?? null;
		if (effectivePage !== null && Number.isFinite(effectivePage) && effectivePage >= 1 && effectivePage <= pdfDoc.numPages) out.push({
			title: item.title || "",
			pageNumber: effectivePage,
			children
		});
	}
	return out;
}
async function extractPageSample(pdfDoc, pageNumber) {
	const page = await pdfDoc.getPage(pageNumber);
	const baseViewport = page.getViewport({ scale: 1 });
	const content = await page.getTextContent();
	const lineMap = /* @__PURE__ */ new Map();
	for (const rawItem of content.items) {
		if (!("str" in rawItem)) continue;
		const str = rawItem.str.trim();
		if (!str) continue;
		const transform = rawItem.transform;
		const fontSize = Math.hypot(transform[0], transform[1]) || Math.abs(transform[3]) || 10;
		const canonicalBox = rawPdfTextItemToCanonicalBox(baseViewport, {
			str: rawItem.str,
			transform,
			width: "width" in rawItem ? rawItem.width : void 0,
			height: "height" in rawItem ? rawItem.height : void 0
		});
		const yBucket = Math.round(canonicalBox.y2 / 4) * 4;
		const existing = lineMap.get(yBucket);
		if (existing) {
			existing.parts.push({
				str,
				x: canonicalBox.x1
			});
			existing.maxFont = Math.max(existing.maxFont, fontSize);
		} else lineMap.set(yBucket, {
			parts: [{
				str,
				x: canonicalBox.x1
			}],
			maxFont: fontSize,
			canonicalTopY: canonicalBox.y2
		});
	}
	const orderedLines = Array.from(lineMap.entries()).sort((a, b) => b[0] - a[0]).map(([, val]) => {
		const sortedParts = val.parts.slice().sort((a, b) => a.x - b.x);
		return {
			text: sortedParts.map((p) => p.str).join(" ").replace(/\s+/g, " ").trim(),
			fontSize: val.maxFont,
			x: sortedParts[0]?.x ?? 0,
			y: val.canonicalTopY
		};
	}).filter((l) => l.text.length > 0);
	const fullText = orderedLines.map((l) => l.text).join("\n");
	const wordCount = fullText.split(/\s+/).filter(Boolean).length;
	page.cleanup();
	return {
		sample: {
			pageNumber,
			text: fullText,
			wordCount
		},
		linesWithFontSize: orderedLines
	};
}
/**
* Extracts MuPDF-compatible top-left `StructuredPageLayout` from an open PDF.js page
* (used for huge > 120 MB streamed SAF textbooks and open-reader deep scans).
*/
async function extractStructuredPageLayoutFromPdfJs(pdfDoc, pageNumber, includeLinks = true) {
	if (pageNumber < 1 || pageNumber > pdfDoc.numPages) return null;
	const page = await pdfDoc.getPage(pageNumber);
	try {
		const baseViewport = page.getViewport({ scale: 1 });
		const content = await page.getTextContent();
		const styles = content.styles ?? {};
		const spans = [];
		for (const rawItem of content.items) {
			if (!("str" in rawItem)) continue;
			const clean = rawItem.str.replace(/\r/g, "");
			if (!clean.trim()) continue;
			const transform = rawItem.transform;
			const fontSize = Math.hypot(transform[0], transform[1]) || Math.abs(transform[3]) || 10;
			const box = rawPdfTextItemToCanonicalBox(baseViewport, {
				str: rawItem.str,
				transform,
				width: "width" in rawItem ? rawItem.width : void 0,
				height: "height" in rawItem ? rawItem.height : void 0
			});
			const fontKey = "fontName" in rawItem && typeof rawItem.fontName === "string" ? rawItem.fontName : "";
			const styleFamily = styles[fontKey]?.fontFamily ?? "";
			let resolvedFontName = "";
			if (fontKey && page.commonObjs.has(fontKey)) try {
				resolvedFontName = page.commonObjs.get(fontKey)?.name ?? "";
			} catch {
				resolvedFontName = "";
			}
			const isBold = /bold|black|heavy|demi|semibold/i.test(`${fontKey} ${styleFamily} ${resolvedFontName}`);
			const isItalic = /italic|oblique/i.test(`${fontKey} ${styleFamily} ${resolvedFontName}`);
			spans.push({
				text: clean,
				x0: box.x1,
				y0: Math.max(0, baseViewport.height - box.y2),
				x1: box.x2,
				y1: Math.max(0, baseViewport.height - box.y1),
				fontSize,
				isBold,
				isItalic
			});
		}
		let links;
		if (includeLinks) try {
			links = (await readPageInternalLinks(pdfDoc, page, pageNumber)).filter((l) => l.kind === "internal" && typeof l.targetPage === "number").map((l) => ({
				x0: l.rect[0],
				y0: Math.max(0, baseViewport.height - l.rect[3]),
				x1: l.rect[2],
				y1: Math.max(0, baseViewport.height - l.rect[1]),
				targetPdfPage: l.targetPage
			}));
		} catch {
			links = void 0;
		}
		return {
			pageNumber,
			pageWidth: baseViewport.width,
			pageHeight: baseViewport.height,
			spans,
			links
		};
	} finally {
		page.cleanup();
	}
}
async function extractPrintedTocFromPdfDoc(pdfDoc, bookId, onProgress, options) {
	const numPages = pdfDoc.numPages;
	const samples = options?.pageSamples ?? /* @__PURE__ */ new Map();
	const defaultFrontLimit = Math.min(numPages, Math.max(32, Math.ceil(numPages * .1)));
	const scanStart = Math.max(1, Math.min(numPages, options?.tocStartPage ?? 1));
	const scanEnd = Math.max(scanStart, Math.min(numPages, options?.tocEndPage ?? defaultFrontLimit));
	const explicitUserRange = options?.tocStartPage !== void 0 || options?.tocEndPage !== void 0;
	const tocPages = [];
	let previousWasToc = false;
	let consecutiveNonTocAfterStart = 0;
	onProgress?.(`Checking pages ${scanStart}–${scanEnd} for printed Contents…`);
	for (let p = scanStart; p <= scanEnd; p++) {
		const { sample, linesWithFontSize } = await extractPageSample(pdfDoc, p);
		samples.set(p, sample);
		const page = await pdfDoc.getPage(p);
		let internalLinks = [];
		try {
			internalLinks = await readPageInternalLinks(pdfDoc, page, p);
		} catch {
			internalLinks = [];
		} finally {
			page.cleanup();
		}
		if (explicitUserRange ? linesWithFontSize.length >= 2 : isPrintedTocPageCandidate(sample, numPages, {
			previousWasToc,
			internalLinkCount: internalLinks.filter((l) => l.kind === "internal").length
		})) {
			previousWasToc = true;
			consecutiveNonTocAfterStart = 0;
			const internalTargets = internalLinks.filter((l) => l.kind === "internal" && typeof l.targetPage === "number");
			const positionedLines = linesWithFontSize.map((line) => {
				const lineY = line.y;
				const matchingLink = internalTargets.find((lnk) => lineY >= lnk.rect[1] - 8 && lineY <= lnk.rect[3] + 8);
				return {
					text: line.text,
					x: line.x,
					y: line.y,
					...matchingLink ? { targetPdfPage: matchingLink.targetPage } : {}
				};
			});
			tocPages.push({
				pageNumber: p,
				lines: positionedLines
			});
		} else if (previousWasToc) {
			consecutiveNonTocAfterStart += 1;
			if (consecutiveNonTocAfterStart >= 2) break;
		}
	}
	if (tocPages.length === 0) return null;
	const parsedEntries = parsePrintedTocFromPositionedLines(tocPages.flatMap((tp) => tp.lines));
	const minRequired = explicitUserRange ? 2 : 3;
	if (parsedEntries.length < minRequired) return null;
	let pageLabels = null;
	try {
		pageLabels = await pdfDoc.getPageLabels();
	} catch {
		pageLabels = null;
	}
	let offsetDetection;
	if (typeof options?.printedPage1PdfPageOverride === "number" && options.printedPage1PdfPageOverride >= 1 && options.printedPage1PdfPageOverride <= numPages) {
		const p1 = Math.round(options.printedPage1PdfPageOverride);
		offsetDetection = {
			printedPage1PdfPage: p1,
			pageOffset: p1 - 1,
			confidence: "high",
			sourceLabel: `User alignment (Printed p. 1 = PDF p. ${p1})`
		};
	} else {
		offsetDetection = detectPrintedPageOffset({
			entries: parsedEntries,
			totalPages: numPages,
			pageLabels,
			pageSamples: samples
		});
		if (offsetDetection.confidence === "low") {
			const firstBodyEntry = parsedEntries.find((e) => e.printedPage >= 1 && e.title.length >= 6);
			if (firstBodyEntry) {
				const lastTocPage = tocPages[tocPages.length - 1].pageNumber;
				const maxProbe = Math.min(numPages, lastTocPage + 36);
				const probePages = [];
				for (let p = Math.max(1, firstBodyEntry.printedPage); p <= Math.min(numPages, firstBodyEntry.printedPage + 35); p++) {
					if (p <= lastTocPage && lastTocPage > 4) continue;
					if (!samples.has(p) && p <= maxProbe + firstBodyEntry.printedPage) probePages.push(p);
					if (probePages.length >= 16) break;
				}
				for (const p of probePages) try {
					const { sample } = await extractPageSample(pdfDoc, p);
					samples.set(p, sample);
				} catch {}
				offsetDetection = detectPrintedPageOffset({
					entries: parsedEntries,
					totalPages: numPages,
					pageLabels,
					pageSamples: samples
				});
			}
		}
	}
	const built = buildTopicsFromParsedToc(bookId, parsedEntries, numPages, offsetDetection.pageOffset, samples);
	if (built.topics.filter(isActiveStudyTopic).length < 2) return null;
	return {
		topics: built.topics,
		coreStartPage: built.coreStartPage,
		coreEndPage: built.coreEndPage,
		offsetDetection,
		tocPageRange: [tocPages[0].pageNumber, tocPages[tocPages.length - 1].pageNumber],
		parsedEntries
	};
}
/**
* Quickly auto-detects `Printed p. 1 = PDF p. N` on an already-open PDFDocumentProxy
* using page labels, printed TOC links, and chapter heading probes.
*/
async function detectOpenPdfPageOffsetQuick(pdfDoc, sampleEntries = []) {
	const numPages = pdfDoc.numPages;
	let pageLabels = null;
	try {
		pageLabels = await pdfDoc.getPageLabels();
	} catch {
		pageLabels = null;
	}
	const initial = detectPrintedPageOffset({
		entries: sampleEntries,
		totalPages: numPages,
		pageLabels
	});
	if (initial.confidence === "high") return initial;
	const printedResult = await extractPrintedTocFromPdfDoc(pdfDoc, "probe");
	if (printedResult && printedResult.offsetDetection.confidence !== "low") return printedResult.offsetDetection;
	return initial;
}
/**
* Quickly auto-detects `Printed p. 1 = PDF p. N` from a stored PDF source.
*/
async function detectPdfPageOffsetQuick(source, sampleEntries = []) {
	const { pdfDoc, destroy } = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
	try {
		return await detectOpenPdfPageOffsetQuick(pdfDoc, sampleEntries);
	} finally {
		await destroy();
	}
}
async function tryEnrichBareOutlineWithPdfDoc(pdfDoc, bookId, outlineNodes, initialResult, totalPages, pageSamples, onProgress) {
	const bareTopics = initialResult.topics.filter(isActiveStudyTopic).filter((t) => isUnlabeledNumericOrRomanTitle(t.title) || !t.isContainerNode && isBareNumberedWrapperTitle(t.title));
	if (bareTopics.length === 0) return null;
	const pagesToSample = /* @__PURE__ */ new Set();
	for (const t of bareTopics) {
		if (!pageSamples.has(t.startPage)) pagesToSample.add(t.startPage);
		if (pagesToSample.size >= 400) break;
	}
	if (pagesToSample.size > 0) {
		onProgress?.(`Resolving titles for ${pagesToSample.size} numbered chapters…`);
		for (const p of pagesToSample) try {
			const { sample } = await extractPageSample(pdfDoc, p);
			pageSamples.set(p, sample);
		} catch {}
	}
	const enriched = buildTopicsFromOutline(bookId, outlineNodes, totalPages, pageSamples);
	return {
		result: enriched,
		usable: evaluateOutlineQuality(enriched.topics, totalPages).usable
	};
}
function computeCoreSamplePages(result, totalPages) {
	const coreSampleEnd = Math.min(totalPages, result.coreEndPage, result.coreStartPage + 3);
	const extraPages = /* @__PURE__ */ new Set();
	for (let p = result.coreStartPage; p <= coreSampleEnd; p++) extraPages.add(p);
	const coreSpan = Math.max(1, result.coreEndPage - result.coreStartPage);
	extraPages.add(Math.min(totalPages, Math.round(result.coreStartPage + coreSpan * .35)));
	extraPages.add(Math.min(totalPages, Math.round(result.coreStartPage + coreSpan * .65)));
	return extraPages;
}
/**
* Extracts outline / typography topic hierarchy from an already-open PDF.js document proxy.
* Shared by initial import (`analyzePdfStructure`), in-reader TOC detection, and deep scan.
*/
async function analyzeOpenPdfStructure(pdfDoc, bookId, onProgress, fileNameHint = "") {
	const totalPages = pdfDoc.numPages;
	let metadataTitle;
	let metadataAuthor;
	let metadataSubject;
	let metadataKeywords;
	try {
		const info = (await pdfDoc.getMetadata()).info;
		if (info && typeof info.Title === "string" && info.Title.trim().length > 0) metadataTitle = info.Title.trim();
		if (info && typeof info.Author === "string" && info.Author.trim().length > 0) metadataAuthor = info.Author.trim();
		if (info && typeof info.Subject === "string" && info.Subject.trim().length > 0) metadataSubject = info.Subject.trim();
		if (info && typeof info.Keywords === "string" && info.Keywords.trim().length > 0) {
			const kw = info.Keywords.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
			if (kw.length > 0) metadataKeywords = kw;
		}
	} catch {}
	const extractFrontHints = (samples) => {
		let detectedIsbn;
		let detectedYear;
		for (let p = 1; p <= Math.min(totalPages, 8); p++) {
			const s = samples.get(p);
			if (!s?.text) continue;
			if (!detectedIsbn) detectedIsbn = extractIsbnFromText(s.text);
			if (!detectedYear) detectedYear = extractCopyrightYearFromText(s.text);
			if (detectedIsbn && detectedYear) break;
		}
		return {
			detectedIsbn,
			detectedYear
		};
	};
	const buildEmbeddedSummary = (samples) => {
		const { detectedIsbn, detectedYear } = extractFrontHints(samples);
		return {
			title: metadataTitle,
			author: metadataAuthor,
			subject: metadataSubject,
			keywords: metadataKeywords,
			detectedIsbn,
			detectedYear,
			titleLooksSuspicious: isSuspiciousEmbeddedTitle(metadataTitle, fileNameHint),
			cleanedFileName: cleanTextbookFileName(fileNameHint || metadataTitle || "Untitled Textbook")
		};
	};
	const buildSampledIndexEntries = (samples) => {
		const now = Date.now();
		const entries = [];
		for (const s of samples.values()) {
			const cleanText = normalizePdfTextLigatures(s.text ?? "").trim();
			if (cleanText.length < 16) continue;
			sharedPageTextLruCache.set(bookId, s.pageNumber, cleanText);
			const isReferencePage = detectReferenceOrIndexPage(cleanText);
			entries.push({
				id: buildPageTextEntryId(bookId, s.pageNumber),
				bookId,
				pageNumber: s.pageNumber,
				text: cleanText,
				updatedAt: now,
				indexVersion: 2,
				...isReferencePage ? { isReferencePage: true } : {}
			});
		}
		entries.sort((a, b) => a.pageNumber - b.pageNumber);
		return entries;
	};
	onProgress?.("Inspecting embedded Table of Contents...");
	const rawOutline = await pdfDoc.getOutline();
	const pageSamples = /* @__PURE__ */ new Map();
	let rejectedOutlineNodes = null;
	let rejectedOutlineResult = null;
	if (rawOutline && rawOutline.length > 0) {
		const outlineNodes = await convertOutlineTree(pdfDoc, rawOutline);
		if (outlineNodes.length >= 1 && (outlineNodes.length >= 2 || outlineNodes[0].children.length >= 1)) {
			const pagesToCheck = /* @__PURE__ */ new Set();
			const frontLimit = Math.min(totalPages, Math.max(6, Math.ceil(totalPages * .08)));
			const backStart = Math.max(1, totalPages - Math.max(3, Math.ceil(totalPages * .06)));
			for (let p = 1; p <= frontLimit && pagesToCheck.size < 10; p++) pagesToCheck.add(p);
			for (let p = backStart; p <= totalPages && pagesToCheck.size < 18; p++) pagesToCheck.add(p);
			onProgress?.("Verifying front & back matter boundaries...");
			for (const p of pagesToCheck) {
				const { sample } = await extractPageSample(pdfDoc, p);
				pageSamples.set(p, sample);
			}
			const initialResult = buildTopicsFromOutline(bookId, outlineNodes, totalPages, pageSamples);
			if (evaluateOutlineQuality(initialResult.topics, totalPages).usable) {
				const extraPages = computeCoreSamplePages(initialResult, totalPages);
				for (const p of extraPages) if (!pageSamples.has(p)) try {
					const { sample } = await extractPageSample(pdfDoc, p);
					pageSamples.set(p, sample);
				} catch {}
				return {
					totalPages,
					...initialResult,
					metadataTitle,
					embeddedMetadata: buildEmbeddedSummary(pageSamples),
					sampledIndexEntries: buildSampledIndexEntries(pageSamples)
				};
			}
			rejectedOutlineNodes = outlineNodes;
			rejectedOutlineResult = initialResult;
		}
	}
	onProgress?.("Scanning printed Contents & chapter headings…");
	const anchorResult = await runAnchorGuidedStructureExtraction({
		bookId,
		totalPages,
		engineUsed: "streamed_fallback",
		loadPageLayout: (p) => extractStructuredPageLayoutFromPdfJs(pdfDoc, p, p <= Math.max(44, Math.ceil(totalPages * .14))),
		getPageLabels: async () => {
			try {
				return await pdfDoc.getPageLabels();
			} catch {
				return null;
			}
		},
		onProgress
	});
	const anchorActive = anchorResult.topics.filter(isActiveStudyTopic);
	if (anchorActive.length >= 2 && evaluateOutlineQuality(anchorResult.topics, totalPages).usable) return {
		totalPages,
		topics: anchorResult.topics,
		coreStartPage: anchorResult.coreStartPage,
		coreEndPage: anchorResult.coreEndPage,
		detectionMethod: anchorResult.usedPrintedToc ? "deep_scan" : "typography",
		metadataTitle,
		embeddedMetadata: buildEmbeddedSummary(pageSamples),
		sampledIndexEntries: buildSampledIndexEntries(pageSamples)
	};
	if (rejectedOutlineNodes && rejectedOutlineResult) {
		const enriched = await tryEnrichBareOutlineWithPdfDoc(pdfDoc, bookId, rejectedOutlineNodes, rejectedOutlineResult, totalPages, pageSamples, onProgress);
		if (enriched && enriched.usable) return {
			totalPages,
			...enriched.result,
			metadataTitle,
			embeddedMetadata: buildEmbeddedSummary(pageSamples),
			sampledIndexEntries: buildSampledIndexEntries(pageSamples)
		};
	}
	if (anchorActive.length >= 2) return {
		totalPages,
		topics: anchorResult.topics,
		coreStartPage: anchorResult.coreStartPage,
		coreEndPage: anchorResult.coreEndPage,
		detectionMethod: anchorResult.usedPrintedToc ? "deep_scan" : "typography",
		metadataTitle,
		embeddedMetadata: buildEmbeddedSummary(pageSamples),
		sampledIndexEntries: buildSampledIndexEntries(pageSamples)
	};
	return {
		totalPages,
		...buildScannedFallbackTopics(bookId, totalPages, pageSamples),
		metadataTitle,
		embeddedMetadata: buildEmbeddedSummary(pageSamples),
		sampledIndexEntries: buildSampledIndexEntries(pageSamples)
	};
}
/**
* Analyzes an imported PDF textbook (from 10 MB to 500 MB) cleanly without
* freezing the UI or loading the entire file into RAM.
* Priority:
*  1. Valid embedded PDF Outline / Bookmark tree verified via quality gate
*  2. Offline Anchor-Guided MuPDF WASM extraction (<= 120 MB) or streamed layout fallback
*  3. Honest scanned-PDF fallback
*/
async function analyzePdfStructure(bookId, source, onProgress, fileNameHint = "") {
	onProgress?.("Opening PDF structure...");
	const { pdfDoc, destroy } = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
	try {
		const analyzed = await analyzeOpenPdfStructure(pdfDoc, bookId, onProgress, fileNameHint);
		const activeCount = analyzed.topics.filter(isActiveStudyTopic).length;
		if ((analyzed.detectionMethod === "scanned_fallback" || activeCount < 3) && analyzed.totalPages >= 20) try {
			const bytes = await tryReadSourceBytesForMuPdf(source, onProgress);
			if (bytes) {
				const muDoc = await openMuPdfFromBytes(bytes);
				try {
					const muScan = await runAnchorGuidedStructureExtraction({
						bookId,
						totalPages: analyzed.totalPages,
						engineUsed: "mupdf_wasm",
						loadPageLayout: async (p) => muDoc.loadStructuredPage(p),
						getPageLabels: async () => Array.from({ length: Math.min(muDoc.numPages, 90) }, (_, idx) => muDoc.getPageLabel(idx + 1)),
						onProgress
					});
					if (muScan.topics.filter(isActiveStudyTopic).length > activeCount) return {
						...analyzed,
						topics: muScan.topics,
						coreStartPage: muScan.coreStartPage,
						coreEndPage: muScan.coreEndPage,
						detectionMethod: muScan.usedPrintedToc ? "deep_scan" : "typography"
					};
				} finally {
					muDoc.destroy();
				}
			}
		} catch {}
		return analyzed;
	} finally {
		await destroy();
	}
}
/**
* Locates the vertical fraction (0..1 from top) of a section title on its
* starting PDF page so mid-page clinical topics auto-scroll straight to the heading.
*/
async function findHeadingYFraction(page, topicTitle) {
	try {
		const cleanTarget = topicTitle.replace(/^\d+(\.\d+)*\.?\s*/, "").replace(/\s*\(Part\s+\d+\)\s*$/i, "").toLowerCase().trim();
		if (cleanTarget.length < 3) return null;
		const words = cleanTarget.split(/\s+/).filter((w) => w.length >= 3).slice(0, 5);
		if (words.length === 0) return null;
		const viewport = page.getViewport({ scale: 1 });
		const content = await page.getTextContent();
		let bestScore = 0;
		let bestTopFrac = null;
		for (const item of content.items) {
			if (!("str" in item)) continue;
			const trimmed = item.str.trim();
			if (trimmed.length < 3) continue;
			const lower = trimmed.toLowerCase();
			let score = 0;
			if (lower === cleanTarget) score = 100;
			else if (lower.startsWith(cleanTarget) || cleanTarget.startsWith(lower)) score = 80;
			else {
				const matchedWords = words.filter((w) => lower.includes(w)).length;
				if (matchedWords === 0) continue;
				score = matchedWords / words.length * 60;
			}
			if (trimmed.length <= cleanTarget.length + 24) score += 15;
			else if (trimmed.length > 90) score -= 25;
			const fontHeight = Math.hypot(item.transform[2], item.transform[3]) || Math.abs(item.transform[0]) || 12;
			score += Math.min(18, fontHeight * .8);
			const fracFromTop = 1 - (rawPdfTextItemToCanonicalBox(viewport, {
				str: item.str,
				transform: item.transform,
				width: "width" in item ? item.width : void 0,
				height: "height" in item ? item.height : void 0
			}).y2 + fontHeight * .25) / viewport.height;
			if (fracFromTop >= .02 && fracFromTop <= .92 && score > bestScore) {
				bestScore = score;
				bestTopFrac = Math.max(.01, fracFromTop);
			}
		}
		return bestScore >= 40 ? bestTopFrac : null;
	} catch {
		return null;
	}
}
function mapRgbToHighlightColor(c) {
	if (!c || c.length < 3) return "amber";
	const r = c[0] > 1 ? c[0] / 255 : c[0];
	const g = c[1] > 1 ? c[1] / 255 : c[1];
	const b = c[2] > 1 ? c[2] / 255 : c[2];
	const palette = [
		{
			key: "amber",
			rgb: [
				.97,
				.85,
				.3
			]
		},
		{
			key: "sage",
			rgb: [
				.49,
				.88,
				.71
			]
		},
		{
			key: "slate",
			rgb: [
				.49,
				.77,
				.97
			]
		},
		{
			key: "rose",
			rgb: [
				.99,
				.64,
				.69
			]
		},
		{
			key: "violet",
			rgb: [
				.77,
				.71,
				.99
			]
		},
		{
			key: "peach",
			rgb: [
				.99,
				.73,
				.45
			]
		}
	];
	let best = "amber";
	let bestDist = 1e400;
	for (const entry of palette) {
		const dr = r - entry.rgb[0];
		const dg = g - entry.rgb[1];
		const db = b - entry.rgb[2];
		const dist = dr * dr + dg * dg + db * db;
		if (dist < bestDist) {
			bestDist = dist;
			best = entry.key;
		}
	}
	return best;
}
/**
* Extracts pre-existing standard PDF /Highlight, /Underline, /Ink, and /Text annotations already
* embedded inside the user's PDF file (e.g., created in Xodo, Preview, or Adobe)
* so they appear visibly inside Vade without duplicating them.
*/
async function readEmbeddedPdfAnnotations(page, bookId, pageNumber) {
	try {
		const baseViewport = page.getViewport({ scale: 1 });
		const rawAnnots = await page.getAnnotations();
		const out = [];
		for (let i = 0; i < rawAnnots.length; i++) {
			const a = rawAnnots[i];
			if (a.subtype !== "Highlight" && a.subtype !== "Underline" && a.subtype !== "Ink" && a.subtype !== "Text") continue;
			const rects = [];
			if (a.quadPoints && a.quadPoints.length >= 8) for (let q = 0; q + 7 < a.quadPoints.length; q += 8) rects.push(rawPdfQuadToCanonical(baseViewport, a.quadPoints, q));
			else if (a.rect && a.rect.length === 4) rects.push(rawPdfRectToCanonical(baseViewport, a.rect));
			let strokes;
			if (a.subtype === "Ink" && Array.isArray(a.inkLists) && a.inkLists.length > 0) {
				strokes = a.inkLists.map((list) => {
					const pts = [];
					for (let k = 0; k + 1 < list.length; k += 2) pts.push(rawPdfPointToCanonical(baseViewport, Number(list[k]), Number(list[k + 1])));
					return pts;
				}).filter((s) => s.length >= 2);
				if (strokes.length === 0) continue;
			}
			if (rects.length === 0 && (!strokes || strokes.length === 0)) continue;
			const noteText = a.contentsObj?.str || a.contents || void 0;
			const kind = a.subtype === "Text" ? "note" : a.subtype === "Underline" ? "underline" : a.subtype === "Ink" ? "ink" : "highlight";
			out.push({
				id: `pdf_${bookId}_p${pageNumber}_${a.id ?? i}`,
				bookId,
				pageNumber,
				kind,
				color: mapRgbToHighlightColor(a.color),
				rects,
				strokes,
				strokeWidth: a.borderStyle?.width ?? (kind === "ink" ? 2 : void 0),
				noteText,
				createdAt: 0,
				syncedToPdf: true,
				source: "imported_pdf"
			});
		}
		return out;
	} catch {
		return [];
	}
}
/**
* Extracts clickable PDF /Link annotations (internal destinations, named actions, and
* safe external URLs) from a page. Uses per-call memoization for destination strings
* and page references so dense Table of Contents pages in 1,000+ page medical textbooks
* resolve without redundant worker round-trips.
*/
async function readPageInternalLinks(pdfDoc, page, pageNumber) {
	try {
		const baseViewport = page.getViewport({ scale: 1 });
		const rawAnnots = await page.getAnnotations({ intent: "display" });
		if (!Array.isArray(rawAnnots) || rawAnnots.length === 0) return [];
		const destStringCache = /* @__PURE__ */ new Map();
		const pageRefCache = /* @__PURE__ */ new Map();
		const totalPages = pdfDoc.numPages;
		const resolvePageIndex = async (ref) => {
			if (!ref || typeof ref !== "object") return null;
			const r = ref;
			const cacheKey = typeof r.num === "number" && typeof r.gen === "number" ? `${r.num}_${r.gen}` : null;
			if (cacheKey && pageRefCache.has(cacheKey)) return pageRefCache.get(cacheKey) ?? null;
			try {
				const idx = await pdfDoc.getPageIndex(ref);
				if (cacheKey) pageRefCache.set(cacheKey, idx);
				return idx;
			} catch {
				if (cacheKey) pageRefCache.set(cacheKey, null);
				return null;
			}
		};
		const links = [];
		for (let i = 0; i < rawAnnots.length; i++) {
			const a = rawAnnots[i];
			if (a.subtype !== "Link") continue;
			if (!Array.isArray(a.rect) || a.rect.length !== 4) continue;
			const rawLinkRect = [
				Number(a.rect[0]),
				Number(a.rect[1]),
				Number(a.rect[2]),
				Number(a.rect[3])
			];
			if (!rawLinkRect.every((n) => Number.isFinite(n))) continue;
			const canonicalLinkRect = rawPdfRectToCanonical(baseViewport, rawLinkRect);
			const rect = [
				canonicalLinkRect.x1,
				canonicalLinkRect.y1,
				canonicalLinkRect.x2,
				canonicalLinkRect.y2
			];
			if (Math.abs(rect[2] - rect[0]) < 1 || Math.abs(rect[3] - rect[1]) < 1) continue;
			const linkId = `link_p${pageNumber}_${a.id ?? i}`;
			if (a.dest !== void 0 && a.dest !== null) {
				let destArray = a.dest;
				if (typeof a.dest === "string") {
					if (destStringCache.has(a.dest)) destArray = destStringCache.get(a.dest);
					else {
						try {
							destArray = await pdfDoc.getDestination(a.dest);
						} catch {
							destArray = null;
						}
						destStringCache.set(a.dest, destArray);
					}
				}
				const parsed = await parsePdfDestArray(destArray, resolvePageIndex, { totalPages });
				if (parsed) {
					links.push({
						id: linkId,
						kind: "internal",
						rect,
						targetPage: parsed.pageNumber,
						destTopPdfY: parsed.destTopPdfY,
						targetYFraction: parsed.targetYFraction,
						label: formatPdfLinkLabel({
							kind: "internal",
							targetPage: parsed.pageNumber
						})
					});
					continue;
				}
			}
			const namedAction = normalizeNamedAction(a.action);
			if (namedAction) {
				links.push({
					id: linkId,
					kind: "named_action",
					rect,
					namedAction,
					label: formatPdfLinkLabel({
						kind: "named_action",
						namedAction
					})
				});
				continue;
			}
			const safeUrl = sanitizeExternalLinkUrl(a.url ?? a.unsafeUrl);
			if (safeUrl) links.push({
				id: linkId,
				kind: "external",
				rect,
				url: safeUrl,
				label: formatPdfLinkLabel({
					kind: "external",
					url: safeUrl
				})
			});
		}
		return links;
	} catch {
		return [];
	}
}
/**
* Extracts clean, ligature-normalized, de-hyphenated, column-ordered text for a single PDF page
* alongside a reference/subject-index flag for Indexing v2.
*/
async function extractCleanPageTextForIndex(pdfDoc, pageNumber) {
	const page = await pdfDoc.getPage(pageNumber);
	try {
		const viewport = page.getViewport({ scale: 1 });
		const originX = Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[0]) ? viewport.viewBox[0] : 0;
		const originY = Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[1]) ? viewport.viewBox[1] : 0;
		const content = await page.getTextContent();
		const spans = [];
		for (const rawItem of content.items) {
			if (!("str" in rawItem) || !rawItem.str) continue;
			const tr = rawItem.transform;
			const fontSize = Math.hypot(tr[0], tr[1]) || Math.abs(tr[3]) || 10;
			const width = typeof rawItem.width === "number" && Number.isFinite(rawItem.width) ? rawItem.width : 0;
			spans.push({
				str: rawItem.str,
				x: tr[4] - originX,
				y: tr[5] - originY,
				width,
				height: fontSize
			});
		}
		const text = buildCleanIndexedPageTextFromSpans(spans, viewport.width);
		return {
			text,
			isReferencePage: detectReferenceOrIndexPage(text)
		};
	} finally {
		page.cleanup();
	}
}
/**
* Passively persists a single already-viewed PDF page into IndexedDB as a clean v2 index entry
* without blocking rendering or duplicating existing v2 entries.
*/
async function persistPassivePageIndex(bookId, pdfDoc, pageNumber) {
	try {
		const hit = await getIndexedPageEntry(bookId, pageNumber);
		if (hit && (hit.indexVersion ?? 1) >= 2) return false;
		const { text, isReferencePage } = await extractCleanPageTextForIndex(pdfDoc, pageNumber);
		sharedPageTextLruCache.set(bookId, pageNumber, text);
		await savePageTextEntries([{
			id: buildPageTextEntryId(bookId, pageNumber),
			bookId,
			pageNumber,
			text,
			updatedAt: Date.now(),
			indexVersion: 2,
			...isReferencePage ? { isReferencePage: true } : {}
		}]);
		return true;
	} catch {
		return false;
	}
}
/**
* Incrementally extracts and persists clean v2 page text for EVERY page of a textbook into IndexedDB
* (no 180-page cap) with bounded concurrency, ligature/de-hyphenation/2-column normalization,
* pause/resume safety, and v1 -> v2 index upgrade support.
*/
async function indexBookFullTextOffline(bookId, source, options) {
	const signal = options?.signal;
	const isSafSource = !(source instanceof Blob);
	const batchSize = Math.max(6, options?.batchSize ?? 18);
	const defaultConcurrency = isSafSource ? 1 : 2;
	const concurrency = Math.max(1, Math.min(4, options?.concurrency ?? defaultConcurrency));
	const pageTimeoutMs = Math.max(5e3, options?.pageTimeoutMs ?? 2e4);
	const forceReindex = Boolean(options?.forceReindex);
	const upgradeLegacyOnly = Boolean(options?.upgradeLegacyOnly);
	const recycleHandleEveryPages = 350;
	let existingEntries = [];
	try {
		existingEntries = await getIndexedPagesForBook(bookId);
	} catch {
		existingEntries = [];
	}
	const satisfiedSet = /* @__PURE__ */ new Set();
	if (!forceReindex) for (const entry of existingEntries) if (upgradeLegacyOnly) {
		if ((entry.indexVersion ?? 1) >= 2) satisfiedSet.add(entry.pageNumber);
	} else satisfiedSet.add(entry.pageNumber);
	existingEntries = [];
	const skippedPages = [];
	const skippedPageReasons = {};
	const startedAtMs = Date.now();
	let newlyProcessed = 0;
	const openHandle = async () => withTimeout(source instanceof Blob ? openPdfDocumentFromBlob(source) : openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes, { rangeChunkSize: 524288 }), 25e3, "Timed out opening PDF document (file may be missing or locked)");
	const reportProgress = (indexedCount, totalPages) => {
		options?.onProgress?.(indexedCount, totalPages);
		if (options?.onDetailedProgress) {
			const elapsedSec = Math.max(.25, (Date.now() - startedAtMs) / 1e3);
			const pagesPerSec = newlyProcessed > 0 ? Math.round(newlyProcessed / elapsedSec * 10) / 10 : 0;
			const remaining = Math.max(0, totalPages - indexedCount);
			const etaSeconds = pagesPerSec > .2 ? Math.ceil(remaining / pagesPerSec) : null;
			options.onDetailedProgress({
				indexedCount,
				totalPages,
				skippedCount: skippedPages.length,
				pagesPerSec,
				etaSeconds
			});
		}
	};
	let handle = null;
	let totalPages = Math.max(satisfiedSet.size, 0);
	let indexedCount = satisfiedSet.size;
	try {
		handle = await openHandle();
		totalPages = handle.pdfDoc.numPages;
		const pagesToProcess = computeUnindexedPages(totalPages, satisfiedSet);
		indexedCount = totalPages - pagesToProcess.length;
		reportProgress(indexedCount, totalPages);
		if (pagesToProcess.length === 0) return {
			indexedCount,
			totalPages,
			skippedPages,
			aborted: false
		};
		let pendingBatch = [];
		let pagesSinceCleanup = 0;
		let pagesSinceRecycle = 0;
		let consecutiveFailures = 0;
		const retryQueue = [];
		for (let cursor = 0; cursor < pagesToProcess.length; cursor += concurrency) {
			if (signal?.aborted) {
				if (pendingBatch.length > 0) await savePageTextEntries(pendingBatch).catch(() => {});
				return {
					indexedCount,
					totalPages,
					skippedPages,
					aborted: true
				};
			}
			if (pagesSinceRecycle >= recycleHandleEveryPages && handle) {
				if (pendingBatch.length > 0) {
					await savePageTextEntries(pendingBatch).catch(() => {});
					pendingBatch = [];
					reportProgress(indexedCount, totalPages);
				}
				await handle.destroy().catch(() => {});
				handle = null;
				pagesSinceRecycle = 0;
				pagesSinceCleanup = 0;
				await new Promise((r) => setTimeout(r, 16));
				if (signal?.aborted) return {
					indexedCount,
					totalPages,
					skippedPages,
					aborted: true
				};
				handle = await openHandle();
			}
			const slice = pagesToProcess.slice(cursor, cursor + concurrency);
			const results = await Promise.all(slice.map(async (p) => {
				try {
					const { text, isReferencePage } = await withTimeout(extractCleanPageTextForIndex(handle.pdfDoc, p), pageTimeoutMs, `Page ${p} timed out after ${Math.round(pageTimeoutMs / 1e3)}s`);
					sharedPageTextLruCache.set(bookId, p, text);
					return {
						ok: true,
						pageNumber: p,
						text,
						isReferencePage
					};
				} catch (pageErr) {
					return {
						ok: false,
						pageNumber: p,
						error: pageErr
					};
				}
			}));
			for (const res of results) if (res.ok) {
				pendingBatch.push({
					id: buildPageTextEntryId(bookId, res.pageNumber),
					bookId,
					pageNumber: res.pageNumber,
					text: res.text,
					updatedAt: Date.now(),
					indexVersion: 2,
					...res.isReferencePage ? { isReferencePage: true } : {}
				});
				indexedCount++;
				newlyProcessed++;
				consecutiveFailures = 0;
			} else {
				const errReason = res.error instanceof Error && res.error.message ? res.error.message : "Page text extraction failed";
				consecutiveFailures++;
				newlyProcessed++;
				retryQueue.push({
					pageNumber: res.pageNumber,
					firstError: errReason
				});
				if (consecutiveFailures >= 5) {
					if (pendingBatch.length > 0) {
						await savePageTextEntries(pendingBatch).catch(() => {});
						pendingBatch = [];
					}
					let recoveredHandle = false;
					try {
						if (handle) {
							await handle.destroy().catch(() => {});
							handle = null;
						}
						await new Promise((r) => setTimeout(r, 100));
						handle = await openHandle();
						const probePage = res.pageNumber;
						const probe = await withTimeout(extractCleanPageTextForIndex(handle.pdfDoc, probePage), 25e3, `Page ${probePage} timed out on recovery`);
						const idxInRetry = retryQueue.findIndex((q) => q.pageNumber === probePage);
						if (idxInRetry >= 0) retryQueue.splice(idxInRetry, 1);
						pendingBatch.push({
							id: buildPageTextEntryId(bookId, probePage),
							bookId,
							pageNumber: probePage,
							text: probe.text,
							updatedAt: Date.now(),
							indexVersion: 2,
							...probe.isReferencePage ? { isReferencePage: true } : {}
						});
						indexedCount++;
						consecutiveFailures = 0;
						pagesSinceRecycle = 0;
						recoveredHandle = true;
					} catch {
						recoveredHandle = false;
					}
					if (!recoveredHandle) {
						for (const q of retryQueue) if (!skippedPages.includes(q.pageNumber)) {
							skippedPages.push(q.pageNumber);
							skippedPageReasons[q.pageNumber] = q.firstError;
						}
						return {
							indexedCount,
							totalPages,
							skippedPages,
							skippedPageReasons,
							aborted: false,
							fatalError: `Halted after 5 consecutive unreadable/stalled pages (${errReason}).`
						};
					}
				}
			}
			pagesSinceCleanup += slice.length;
			pagesSinceRecycle += slice.length;
			if (pendingBatch.length >= batchSize) {
				await savePageTextEntries(pendingBatch).catch(() => {});
				pendingBatch = [];
				reportProgress(indexedCount, totalPages);
				if (pagesSinceCleanup >= 60 && handle) {
					pagesSinceCleanup = 0;
					await handle.pdfDoc.cleanup().catch(() => {});
				}
				await new Promise((r) => setTimeout(r, 4));
			}
		}
		if (pendingBatch.length > 0) {
			await savePageTextEntries(pendingBatch).catch(() => {});
			pendingBatch = [];
			reportProgress(indexedCount, totalPages);
		}
		if (retryQueue.length > 0 && !signal?.aborted) {
			const toRetry = retryQueue.slice(0, 30);
			const overflowSkipped = retryQueue.slice(30);
			for (const q of overflowSkipped) {
				skippedPages.push(q.pageNumber);
				skippedPageReasons[q.pageNumber] = q.firstError;
			}
			try {
				if (handle) {
					await handle.destroy().catch(() => {});
					handle = null;
				}
				await new Promise((r) => setTimeout(r, 50));
				handle = await openHandle();
				const recoveredBatch = [];
				const failedAfterRetry = [];
				for (const item of toRetry) {
					if (signal?.aborted) break;
					try {
						const { text, isReferencePage } = await withTimeout(extractCleanPageTextForIndex(handle.pdfDoc, item.pageNumber), 25e3, `Page ${item.pageNumber} timed out on retry (25s)`);
						sharedPageTextLruCache.set(bookId, item.pageNumber, text);
						recoveredBatch.push({
							id: buildPageTextEntryId(bookId, item.pageNumber),
							bookId,
							pageNumber: item.pageNumber,
							text,
							updatedAt: Date.now(),
							indexVersion: 2,
							...isReferencePage ? { isReferencePage: true } : {}
						});
						indexedCount++;
					} catch (retryErr) {
						const reason = retryErr instanceof Error && retryErr.message ? retryErr.message : item.firstError;
						failedAfterRetry.push({
							pageNumber: item.pageNumber,
							reason
						});
					}
				}
				if (failedAfterRetry.length > 0 && !signal?.aborted) {
					const { trailingPlaceholders, remainingSkippedPages, remainingSkippedReasons } = resolveTrailingFailedPages({
						bookId,
						totalPages,
						failedPages: failedAfterRetry
					});
					for (const placeholder of trailingPlaceholders) {
						sharedPageTextLruCache.set(bookId, placeholder.pageNumber, "");
						recoveredBatch.push(placeholder);
						indexedCount++;
					}
					for (const pageNum of remainingSkippedPages) {
						skippedPages.push(pageNum);
						skippedPageReasons[pageNum] = remainingSkippedReasons[pageNum];
					}
				}
				if (recoveredBatch.length > 0) {
					await savePageTextEntries(recoveredBatch).catch(() => {});
					reportProgress(indexedCount, totalPages);
				}
			} catch {
				const { trailingPlaceholders, remainingSkippedPages, remainingSkippedReasons } = resolveTrailingFailedPages({
					bookId,
					totalPages,
					failedPages: toRetry.map((item) => ({
						pageNumber: item.pageNumber,
						reason: item.firstError
					}))
				});
				if (trailingPlaceholders.length > 0) {
					for (const placeholder of trailingPlaceholders) sharedPageTextLruCache.set(bookId, placeholder.pageNumber, "");
					indexedCount += trailingPlaceholders.length;
					await savePageTextEntries(trailingPlaceholders).catch(() => {});
					reportProgress(indexedCount, totalPages);
				}
				for (const pageNum of remainingSkippedPages) if (!skippedPages.includes(pageNum)) {
					skippedPages.push(pageNum);
					skippedPageReasons[pageNum] = remainingSkippedReasons[pageNum];
				}
			}
		}
		return {
			indexedCount,
			totalPages,
			skippedPages,
			...Object.keys(skippedPageReasons).length > 0 ? { skippedPageReasons } : {},
			aborted: Boolean(signal?.aborted)
		};
	} catch (err) {
		const fatalError = err instanceof Error ? err.message : "Failed to open or index this PDF file.";
		return {
			indexedCount,
			totalPages,
			skippedPages,
			...Object.keys(skippedPageReasons).length > 0 ? { skippedPageReasons } : {},
			aborted: false,
			fatalError
		};
	} finally {
		if (handle) await handle.destroy().catch(() => {});
	}
}
/**
* Full-book offline text search with ZERO 180-page cap and bounded LRU memory usage:
* 1. Immediately searches any pages already persisted in IndexedDB `page_text_index` (instant offline).
* 2. Streams any remaining unindexed pages across the ENTIRE textbook (1..totalPages),
*    caching them in the bounded LRU cache AND persisting them incrementally to IndexedDB
*    so subsequent searches are 100% instant.
*/
async function searchPdfBookTextPages(bookId, bookTitle, source, query, options) {
	const { normalized, terms } = normalizeSearchQuery(query);
	if (normalized.length < 2) return [];
	const signal = options?.signal;
	const maxHits = options?.maxHits ?? 20;
	const hits = [];
	const hitPages = /* @__PURE__ */ new Set();
	let persistedEntries = [];
	try {
		persistedEntries = await getIndexedPagesForBook(bookId);
	} catch {
		persistedEntries = [];
	}
	const indexedPageSet = new Set(persistedEntries.map((e) => e.pageNumber));
	if (persistedEntries.length > 0) {
		const persistedHits = searchPersistedBookPages(bookId, bookTitle, persistedEntries, query, maxHits);
		for (const hit of persistedHits) {
			if (signal?.aborted || hits.length >= maxHits) break;
			hits.push(hit);
			hitPages.add(hit.pageNumber);
			options?.onHit?.(hit);
		}
	}
	if (signal?.aborted || hits.length >= maxHits || !source) return hits;
	let handle = null;
	try {
		handle = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
		if (signal?.aborted) return hits;
		const total = handle.pdfDoc.numPages;
		const start = Math.max(1, Math.min(total, options?.startPage ?? 1));
		const end = Math.max(start, Math.min(total, options?.endPage ?? total));
		let pendingPersist = [];
		let scannedCount = indexedPageSet.size;
		for (let p = start; p <= end; p++) {
			if (signal?.aborted || hits.length >= maxHits) break;
			if (indexedPageSet.has(p)) continue;
			let pageText = sharedPageTextLruCache.get(bookId, p);
			if (pageText === void 0) {
				const { sample } = await extractPageSample(handle.pdfDoc, p);
				pageText = sample.text;
				sharedPageTextLruCache.set(bookId, p, pageText);
			}
			pendingPersist.push({
				id: buildPageTextEntryId(bookId, p),
				bookId,
				pageNumber: p,
				text: pageText,
				updatedAt: Date.now()
			});
			scannedCount++;
			if (pageText && !hitPages.has(p) && matchesPageTextQuery(pageText, normalized, terms)) {
				const hit = {
					bookId,
					bookTitle,
					pageNumber: p,
					text: pageText
				};
				hits.push(hit);
				hitPages.add(p);
				options?.onHit?.(hit);
			}
			if (pendingPersist.length >= 12) {
				await savePageTextEntries(pendingPersist).catch(() => {});
				pendingPersist = [];
				options?.onProgress?.(Math.min(total, scannedCount), total);
				await new Promise((r) => setTimeout(r, 0));
			}
		}
		if (pendingPersist.length > 0) {
			await savePageTextEntries(pendingPersist).catch(() => {});
			options?.onProgress?.(Math.min(total, scannedCount), total);
		}
	} catch {} finally {
		if (handle) await handle.destroy();
	}
	return hits;
}
function enrichPositionedSpansWithCommonObjs(page, spans) {
	const fontCache = /* @__PURE__ */ new Map();
	for (const sp of spans) {
		const fk = sp.fontKey;
		if (!fk) continue;
		let meta = fontCache.get(fk);
		if (meta === void 0) {
			let descriptor = "";
			let isSans;
			if (page.commonObjs.has(fk)) try {
				const obj = page.commonObjs.get(fk);
				const parts = [];
				if (obj?.name) parts.push(obj.name);
				if (obj?.cssFontInfo?.fontFamily) parts.push(obj.cssFontInfo.fontFamily);
				if (obj?.bold || obj?.black || obj?.cssFontInfo?.fontWeight && Number(obj.cssFontInfo.fontWeight) >= 600) parts.push("Bold");
				if (obj?.italic || obj?.cssFontInfo?.italicAngle && Number(obj.cssFontInfo.italicAngle) !== 0) parts.push("Italic");
				descriptor = parts.join(" ").trim();
				if (obj?.isSerifFont === false && !obj?.isMonospace) isSans = true;
				else if (obj?.fallbackName === "sans-serif") isSans = true;
				else if (obj?.isSerifFont === true || obj?.fallbackName === "serif") isSans = false;
			} catch {
				descriptor = "";
			}
			meta = {
				descriptor,
				isSans
			};
			fontCache.set(fk, meta);
		}
		if (meta.descriptor && !(sp.fontName ?? "").includes(meta.descriptor)) sp.fontName = `${sp.fontName ?? ""} ${meta.descriptor}`.trim();
		if (meta.isSans !== void 0) sp.isSans = meta.isSans;
		else if (sp.isSans === void 0 && sp.fontName && /sans-serif|helvetica|arial|myriad|calibri|frutiger|univers|futura|inter|roboto|segoe|tahoma|verdana|gothic|gill|optima|trebuchet|avenir|proxima|lato|open\s*sans|source\s*sans/i.test(sp.fontName)) sp.isSans = true;
	}
}
async function extractPositionedPageInput(pdfDoc, pageNumber) {
	const page = await pdfDoc.getPage(pageNumber);
	const viewport = page.getViewport({ scale: 1 });
	const originX = Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[0]) ? viewport.viewBox[0] : 0;
	const originY = Array.isArray(viewport.viewBox) && Number.isFinite(viewport.viewBox[1]) ? viewport.viewBox[1] : 0;
	const content = await page.getTextContent();
	const styles = content.styles ?? {};
	const spans = [];
	let pendingSpaceBefore = false;
	let prevRawY = null;
	for (const rawItem of content.items) {
		if (!("str" in rawItem)) continue;
		const rawStr = rawItem.str;
		if (typeof rawStr !== "string" || rawStr.length === 0) continue;
		const normalized = normalizePdfTextLigatures(rawStr);
		const tr = rawItem.transform;
		const yNorm = tr[5] - originY;
		const fontSize = Math.hypot(tr[0], tr[1]) || Math.abs(tr[3]) || 10;
		const isRotatedVertical = Math.abs(tr[1]) > Math.abs(tr[0]) * .5;
		if (!normalized.trim()) {
			if (prevRawY === null || Math.abs(prevRawY - yNorm) <= Math.max(4, fontSize * .6)) pendingSpaceBefore = true;
			continue;
		}
		const spaceBefore = prevRawY !== null && Math.abs(prevRawY - yNorm) <= Math.max(4, fontSize * .6) && pendingSpaceBefore || /^\s/.test(normalized);
		const hasTrailingSpace = /\s$/.test(normalized);
		const fontKey = "fontName" in rawItem && typeof rawItem.fontName === "string" ? rawItem.fontName : "";
		const fontFamily = styles[fontKey]?.fontFamily ?? "";
		spans.push({
			str: normalized,
			x: tr[4] - originX,
			y: yNorm,
			width: "width" in rawItem && typeof rawItem.width === "number" && rawItem.width > 0 ? rawItem.width : normalized.trim().length * fontSize * .48,
			height: "height" in rawItem && typeof rawItem.height === "number" && rawItem.height > 0 ? rawItem.height : fontSize,
			fontSize,
			fontName: `${fontKey} ${fontFamily}`.trim(),
			fontKey: fontKey || void 0,
			spaceBefore: spaceBefore || void 0,
			isSans: /sans-serif/i.test(fontFamily) ? true : void 0,
			isVerticalMargin: isRotatedVertical || void 0
		});
		pendingSpaceBefore = hasTrailingSpace;
		prevRawY = yNorm;
	}
	enrichPositionedSpansWithCommonObjs(page, spans);
	page.cleanup();
	return {
		pageNumber,
		pageWidth: viewport.width,
		pageHeight: viewport.height,
		spans,
		viewBoxOffsetX: originX || void 0,
		viewBoxOffsetY: originY || void 0
	};
}
function buildDeepScanFromTopics(params) {
	return {
		topics: params.topics,
		coreStartPage: params.coreStartPage,
		coreEndPage: params.coreEndPage,
		sections: params.topics.map((t) => ({
			title: t.title,
			chapterTitle: t.chapterTitle,
			startPage: t.startPage,
			endPage: t.endPage,
			excluded: t.excluded
		})),
		isbn: params.isbn,
		usedPrintedToc: params.usedPrintedToc,
		usedEmbeddedOutline: params.usedEmbeddedOutline,
		engineUsed: params.engineUsed,
		strategy: params.strategy,
		replacedEmbeddedOutline: params.replacedEmbeddedOutline
	};
}
/**
* Checks whether an open PDFDocumentProxy has a verified, quality-gated embedded PDF outline
* (including bare-number resolution if needed). Returns both any valid outline result and
* a flag indicating whether an existing broken embedded outline is being replaced.
*/
async function inspectOpenPdfOutlineForDeepScan(pdfDoc, bookId, numPages, onProgress) {
	const pageSamples = /* @__PURE__ */ new Map();
	let rawOutline = null;
	try {
		rawOutline = await pdfDoc.getOutline();
	} catch {
		rawOutline = null;
	}
	if (!rawOutline || rawOutline.length === 0) return {
		usableResult: null,
		rejectedOutlineNodes: null,
		rejectedOutlineResult: null,
		pageSamples,
		hasEmbeddedOutline: false
	};
	const outlineNodes = await convertOutlineTree(pdfDoc, rawOutline);
	if (!(outlineNodes.length >= 1 && (outlineNodes.length >= 2 || outlineNodes[0].children.length >= 1))) return {
		usableResult: null,
		rejectedOutlineNodes: null,
		rejectedOutlineResult: null,
		pageSamples,
		hasEmbeddedOutline: false
	};
	onProgress?.("Checking embedded PDF bookmarks…");
	const pagesToCheck = /* @__PURE__ */ new Set();
	const frontLimit = Math.min(numPages, Math.max(6, Math.ceil(numPages * .08)));
	const backStart = Math.max(1, numPages - Math.max(3, Math.ceil(numPages * .06)));
	for (let p = 1; p <= frontLimit && pagesToCheck.size < 10; p++) pagesToCheck.add(p);
	for (let p = backStart; p <= numPages && pagesToCheck.size < 18; p++) pagesToCheck.add(p);
	let isbn;
	for (const p of pagesToCheck) try {
		const { sample } = await extractPageSample(pdfDoc, p);
		pageSamples.set(p, sample);
		if (!isbn) isbn = extractIsbnFromText(sample.text);
	} catch {}
	const initial = buildTopicsFromOutline(bookId, outlineNodes, numPages, pageSamples);
	if (evaluateOutlineQuality(initial.topics, numPages).usable) return {
		usableResult: buildDeepScanFromTopics({
			topics: initial.topics,
			coreStartPage: initial.coreStartPage,
			coreEndPage: initial.coreEndPage,
			strategy: "embedded_outline",
			usedPrintedToc: false,
			usedEmbeddedOutline: true,
			isbn,
			engineUsed: "streamed_fallback"
		}),
		rejectedOutlineNodes: null,
		rejectedOutlineResult: null,
		pageSamples,
		hasEmbeddedOutline: true,
		isbn
	};
	return {
		usableResult: null,
		rejectedOutlineNodes: outlineNodes,
		rejectedOutlineResult: initial,
		pageSamples,
		hasEmbeddedOutline: true,
		isbn
	};
}
/**
* Unified proven TOC detector on an already-open PDFDocumentProxy:
*  1. Verified nested PDF bookmarks (unless overridden or quality-rejected)
*  2. Anchor-Guided Printed Contents + Body Heading discovery
*  3. Bare-numbered outline enrichment from target PDF pages (when Contents is scanned)
*  4. Honest scanned-PDF fallback
*/
async function deepScanOpenPdfStructure(pdfDoc, bookId, totalPages, onProgress, options) {
	const numPages = Math.max(1, pdfDoc.numPages || totalPages);
	const hasManualScanOverride = Boolean(options?.forceBodyHeadingsOnly || options?.ignoreEmbeddedOutline || options?.tocStartPage !== void 0 || options?.tocEndPage !== void 0 || typeof options?.printedPage1PdfPageOverride === "number" && options.printedPage1PdfPageOverride >= 1);
	let outlineCheck = null;
	if (!hasManualScanOverride) {
		outlineCheck = await inspectOpenPdfOutlineForDeepScan(pdfDoc, bookId, numPages, onProgress);
		if (outlineCheck.usableResult) return outlineCheck.usableResult;
	}
	const frontCeiling = Math.max(44, Math.ceil(numPages * .14));
	const anchorResult = await runAnchorGuidedStructureExtraction({
		bookId,
		totalPages: numPages,
		engineUsed: "streamed_fallback",
		loadPageLayout: (p) => extractStructuredPageLayoutFromPdfJs(pdfDoc, p, p <= frontCeiling || typeof options?.tocEndPage === "number" && p <= options.tocEndPage),
		getPageLabels: async () => {
			try {
				return await pdfDoc.getPageLabels();
			} catch {
				return null;
			}
		},
		onProgress,
		options
	});
	if (outlineCheck?.rejectedOutlineNodes && outlineCheck.rejectedOutlineResult && (anchorResult.topics.filter(isActiveStudyTopic).length < 2 || !evaluateOutlineQuality(anchorResult.topics, numPages).usable)) {
		const enriched = await tryEnrichBareOutlineWithPdfDoc(pdfDoc, bookId, outlineCheck.rejectedOutlineNodes, outlineCheck.rejectedOutlineResult, numPages, outlineCheck.pageSamples, onProgress);
		if (enriched && enriched.usable) return buildDeepScanFromTopics({
			topics: enriched.result.topics,
			coreStartPage: enriched.result.coreStartPage,
			coreEndPage: enriched.result.coreEndPage,
			strategy: "embedded_outline",
			usedPrintedToc: false,
			usedEmbeddedOutline: true,
			isbn: outlineCheck.isbn,
			engineUsed: "streamed_fallback"
		});
	}
	return {
		...anchorResult,
		replacedEmbeddedOutline: Boolean(anchorResult.replacedEmbeddedOutline && (outlineCheck?.hasEmbeddedOutline || options?.ignoreEmbeddedOutline))
	};
}
/**
* Unified proven TOC detector from a stored Blob / Android SAF URI:
*  1. Checks embedded PDF outline first (fast byte-range inspection, preserving full multi-level nesting)
*     unless overridden or quality-rejected (bare numbers, page-1 traps, partial trees).
*  2. Runs Anchor-Guided Printed Contents + Body Headings via MuPDF WASM (<= 120 MB)
*     or byte-range streamed fallback (> 120 MB).
*  3. Falls back to resolving bare-numbered outline titles from target PDF pages if Printed TOC is image-only.
*/
async function deepScanPdfStructure(bookId, source, totalPages, onProgress, options) {
	const hasManualScanOverride = Boolean(options?.forceBodyHeadingsOnly || options?.ignoreEmbeddedOutline || options?.tocStartPage !== void 0 || options?.tocEndPage !== void 0 || typeof options?.printedPage1PdfPageOverride === "number" && options.printedPage1PdfPageOverride >= 1);
	let handle = null;
	let outlineCheck = null;
	try {
		if (!hasManualScanOverride) {
			onProgress?.("Checking embedded PDF bookmarks…");
			handle = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
			outlineCheck = await inspectOpenPdfOutlineForDeepScan(handle.pdfDoc, bookId, Math.max(1, handle.pdfDoc.numPages || totalPages), onProgress);
			if (outlineCheck.usableResult) return outlineCheck.usableResult;
		}
		try {
			const bytes = await tryReadSourceBytesForMuPdf(source, onProgress);
			if (bytes) {
				onProgress?.("Running offline Anchor-Guided MuPDF scan…");
				const muDoc = await openMuPdfFromBytes(bytes);
				try {
					const numPages = Math.max(1, muDoc.numPages || totalPages);
					const muResult = await runAnchorGuidedStructureExtraction({
						bookId,
						totalPages: numPages,
						engineUsed: "mupdf_wasm",
						loadPageLayout: async (p) => muDoc.loadStructuredPage(p),
						getPageLabels: async () => Array.from({ length: Math.min(muDoc.numPages, 90) }, (_, idx) => muDoc.getPageLabel(idx + 1)),
						onProgress,
						options
					});
					if (outlineCheck?.rejectedOutlineNodes && outlineCheck.rejectedOutlineResult && (muResult.topics.filter(isActiveStudyTopic).length < 2 || !evaluateOutlineQuality(muResult.topics, numPages).usable)) {
						if (!handle) handle = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
						const enriched = await tryEnrichBareOutlineWithPdfDoc(handle.pdfDoc, bookId, outlineCheck.rejectedOutlineNodes, outlineCheck.rejectedOutlineResult, numPages, outlineCheck.pageSamples, onProgress);
						if (enriched && enriched.usable) return buildDeepScanFromTopics({
							topics: enriched.result.topics,
							coreStartPage: enriched.result.coreStartPage,
							coreEndPage: enriched.result.coreEndPage,
							strategy: "embedded_outline",
							usedPrintedToc: false,
							usedEmbeddedOutline: true,
							isbn: outlineCheck.isbn,
							engineUsed: "mupdf_wasm"
						});
					}
					return {
						...muResult,
						replacedEmbeddedOutline: Boolean(muResult.replacedEmbeddedOutline && (outlineCheck?.hasEmbeddedOutline || options?.ignoreEmbeddedOutline))
					};
				} finally {
					muDoc.destroy();
				}
			}
		} catch (err) {
			console.warn("[Vade] MuPDF WASM scan fell back to streamed range extractor:", err);
		}
		onProgress?.("Streaming PDF structure (large-file mode)…");
		if (!handle) handle = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
		return await deepScanOpenPdfStructure(handle.pdfDoc, bookId, totalPages, onProgress, options);
	} finally {
		if (handle) await handle.destroy();
	}
}
function multiplyPdfMatrices(m1, m2) {
	return [
		m1[0] * m2[0] + m1[2] * m2[1],
		m1[1] * m2[0] + m1[3] * m2[1],
		m1[0] * m2[2] + m1[2] * m2[3],
		m1[1] * m2[2] + m1[3] * m2[3],
		m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
		m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
	];
}
function applyMatrixToPoint(m, x, y) {
	return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}
function transformRectWithMatrix(ctm, x1, y1, x2, y2, pageWidth, pageHeight) {
	const p0 = applyMatrixToPoint(ctm, x1, y1);
	const p1 = applyMatrixToPoint(ctm, x2, y1);
	const p2 = applyMatrixToPoint(ctm, x2, y2);
	const p3 = applyMatrixToPoint(ctm, x1, y2);
	return {
		x1: Math.max(0, Math.min(pageWidth, Math.min(p0[0], p1[0], p2[0], p3[0]))),
		x2: Math.max(0, Math.min(pageWidth, Math.max(p0[0], p1[0], p2[0], p3[0]))),
		y1: Math.max(0, Math.min(pageHeight, Math.min(p0[1], p1[1], p2[1], p3[1]))),
		y2: Math.max(0, Math.min(pageHeight, Math.max(p0[1], p1[1], p2[1], p3[1])))
	};
}
function normalizeOperatorColorToHex(raw) {
	if (typeof raw === "string") {
		const trimmed = raw.trim();
		if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
		if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
			const r = trimmed[1];
			const g = trimmed[2];
			const b = trimmed[3];
			return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
		}
		const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
		if (rgbMatch) {
			const toHex = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
			return `#${toHex(Number(rgbMatch[1]))}${toHex(Number(rgbMatch[2]))}${toHex(Number(rgbMatch[3]))}`.toUpperCase();
		}
		return;
	}
	if (raw && typeof raw.length === "number") {
		const arr = raw;
		if (arr.length >= 3) {
			let r = Number(arr[0]);
			let g = Number(arr[1]);
			let b = Number(arr[2]);
			if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
				if (r <= 1 && g <= 1 && b <= 1) {
					r *= 255;
					g *= 255;
					b *= 255;
				}
				const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
				return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
			}
		}
	}
}
function isNearWhiteHex(hex) {
	if (!hex || hex.length !== 7) return false;
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	return r >= 246 && g >= 246 && b >= 246;
}
function isBoxPureWhiteHex(hex) {
	if (!hex || hex.length !== 7) return false;
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	return r >= 253 && g >= 253 && b >= 253;
}
/**
* Fast text-first Reflow pass (<15ms): extracts positioned text blocks & embedded highlights
* immediately without waiting for offscreen 1.85x visual diagram/table canvas crops.
*/
async function extractPdfPageReflowTextContent(pdfDoc, pageNumber, bookId, options) {
	const positioned = await extractPositionedPageInput(pdfDoc, pageNumber);
	let embeddedAnnotations = [];
	if (bookId) try {
		const page = await pdfDoc.getPage(pageNumber);
		const rawEmbedded = await readEmbeddedPdfAnnotations(page, bookId, pageNumber);
		const ox = positioned.viewBoxOffsetX ?? 0;
		const oy = positioned.viewBoxOffsetY ?? 0;
		embeddedAnnotations = rawEmbedded.map((ann) => {
			if (ann.selectedText?.trim() || ann.kind === "ink" || ann.rects.length === 0) return ann;
			const normRects = ox !== 0 || oy !== 0 ? ann.rects.map((r) => ({
				x1: r.x1 - ox,
				y1: r.y1 - oy,
				x2: r.x2 - ox,
				y2: r.y2 - oy
			})) : ann.rects;
			const resolved = extractTextForPositionedRects(positioned, normRects);
			return resolved ? {
				...ann,
				selectedText: resolved
			} : ann;
		});
		page.cleanup();
	} catch {
		embeddedAnnotations = [];
	}
	const totalTextWords = positioned.spans.map((s) => s.str.trim()).filter(Boolean).join(" ").split(/\s+/).filter(Boolean).length;
	return {
		pageNumber,
		blocks: totalTextWords >= 12 ? buildReflowBlocksFromPositionedPage(positioned, [], options) : [],
		positioned,
		embeddedAnnotations,
		totalTextWords
	};
}
/**
* Extracts semantic text blocks AND cropped inline figures, vector clinical diagrams,
* shaded heading/callout boxes, true PostScript font styles, text colors,
* and high-clarity table snapshots from a PDF page for Reading Mode (Text Reflow).
*/
async function extractPdfPageReflowContent(pdfDoc, pageNumber, bookId, options) {
	const positioned = options?.preExtracted?.positioned ? {
		...options.preExtracted.positioned,
		spans: options.preExtracted.positioned.spans.map((s) => ({ ...s }))
	} : await extractPositionedPageInput(pdfDoc, pageNumber);
	const page = await pdfDoc.getPage(pageNumber);
	const baseViewport = page.getViewport({ scale: 1 });
	const figures = [];
	let hasScannedFallback = false;
	let embeddedAnnotations = options?.preExtracted?.embeddedAnnotations ?? [];
	if (bookId && !options?.preExtracted) try {
		const rawEmbedded = await readEmbeddedPdfAnnotations(page, bookId, pageNumber);
		const ox = positioned.viewBoxOffsetX ?? 0;
		const oy = positioned.viewBoxOffsetY ?? 0;
		embeddedAnnotations = rawEmbedded.map((ann) => {
			if (ann.selectedText?.trim() || ann.kind === "ink" || ann.rects.length === 0) return ann;
			const normRects = ox !== 0 || oy !== 0 ? ann.rects.map((r) => ({
				x1: r.x1 - ox,
				y1: r.y1 - oy,
				x2: r.x2 - ox,
				y2: r.y2 - oy
			})) : ann.rects;
			const resolved = extractTextForPositionedRects(positioned, normRects);
			return resolved ? {
				...ann,
				selectedText: resolved
			} : ann;
		});
	} catch {
		embeddedAnnotations = [];
	}
	let shadedBoxes = [];
	const bulletDots = [];
	try {
		const ops = await page.getOperatorList();
		const OPS$1 = OPS;
		const stateStack = [];
		let ctm = [
			1,
			0,
			0,
			1,
			0,
			0
		];
		let fillHex = "#000000";
		let strokeHex = "#000000";
		let textMatrix = [
			1,
			0,
			0,
			1,
			0,
			0
		];
		let textLeading = 0;
		const rasterRects = [];
		const vectorPrimitives = [];
		const textColorPoints = [];
		const ox = positioned.viewBoxOffsetX ?? 0;
		const oy = positioned.viewBoxOffsetY ?? 0;
		for (let i = 0; i < ops.fnArray.length; i++) {
			const fn = ops.fnArray[i];
			const args = ops.argsArray[i];
			if (fn === OPS$1.save) stateStack.push({
				ctm: [...ctm],
				fillHex,
				strokeHex
			});
			else if (fn === OPS$1.restore) {
				const prev = stateStack.pop();
				if (prev) {
					ctm = prev.ctm;
					fillHex = prev.fillHex;
					strokeHex = prev.strokeHex;
				} else {
					ctm = [
						1,
						0,
						0,
						1,
						0,
						0
					];
					fillHex = "#000000";
					strokeHex = "#000000";
				}
			} else if (fn === OPS$1.transform && Array.isArray(args) && args.length >= 6) ctm = multiplyPdfMatrices(ctm, args);
			else if (fn === OPS$1.paintFormXObjectBegin) {
				stateStack.push({
					ctm: [...ctm],
					fillHex,
					strokeHex
				});
				if (Array.isArray(args?.[0]) && args[0].length >= 6) ctm = multiplyPdfMatrices(ctm, args[0]);
			} else if (fn === OPS$1.paintFormXObjectEnd) {
				const prev = stateStack.pop();
				if (prev) {
					ctm = prev.ctm;
					fillHex = prev.fillHex;
					strokeHex = prev.strokeHex;
				} else ctm = [
					1,
					0,
					0,
					1,
					0,
					0
				];
			} else if (fn === OPS$1.setFillRGBColor && Array.isArray(args)) fillHex = normalizeOperatorColorToHex(args.length === 1 ? args[0] : args) ?? fillHex;
			else if (fn === OPS$1.setFillGray && Array.isArray(args) && typeof args[0] === "number") {
				const h = Math.max(0, Math.min(255, Math.round(args[0] <= 1 ? args[0] * 255 : args[0]))).toString(16).padStart(2, "0").toUpperCase();
				fillHex = `#${h}${h}${h}`;
			} else if (fn === OPS$1.setFillCMYKColor && Array.isArray(args) && args.length >= 4) {
				const c = Number(args[0]);
				const m = Number(args[1]);
				const y = Number(args[2]);
				const k = Number(args[3]);
				if ([
					c,
					m,
					y,
					k
				].every(Number.isFinite)) fillHex = normalizeOperatorColorToHex([
					Math.round(255 * (1 - c) * (1 - k)),
					Math.round(255 * (1 - m) * (1 - k)),
					Math.round(255 * (1 - y) * (1 - k))
				]) ?? fillHex;
			} else if (fn === OPS$1.setFillTransparent) fillHex = void 0;
			else if (fn === OPS$1.setStrokeRGBColor && Array.isArray(args)) strokeHex = normalizeOperatorColorToHex(args.length === 1 ? args[0] : args) ?? strokeHex;
			else if (fn === OPS$1.setStrokeGray && Array.isArray(args) && typeof args[0] === "number") {
				const h = Math.max(0, Math.min(255, Math.round(args[0] <= 1 ? args[0] * 255 : args[0]))).toString(16).padStart(2, "0").toUpperCase();
				strokeHex = `#${h}${h}${h}`;
			} else if (fn === OPS$1.setStrokeCMYKColor && Array.isArray(args) && args.length >= 4) {
				const c = Number(args[0]);
				const m = Number(args[1]);
				const y = Number(args[2]);
				const k = Number(args[3]);
				if ([
					c,
					m,
					y,
					k
				].every(Number.isFinite)) strokeHex = normalizeOperatorColorToHex([
					Math.round(255 * (1 - c) * (1 - k)),
					Math.round(255 * (1 - m) * (1 - k)),
					Math.round(255 * (1 - y) * (1 - k))
				]) ?? strokeHex;
			} else if (fn === OPS$1.setStrokeTransparent) strokeHex = void 0;
			else if (fn === OPS$1.beginText) textMatrix = [
				1,
				0,
				0,
				1,
				0,
				0
			];
			else if (fn === OPS$1.setTextMatrix && Array.isArray(args) && args.length >= 6) textMatrix = args.slice(0, 6);
			else if (fn === OPS$1.moveText && Array.isArray(args) && args.length >= 2) textMatrix = multiplyPdfMatrices(textMatrix, [
				1,
				0,
				0,
				1,
				Number(args[0]) || 0,
				Number(args[1]) || 0
			]);
			else if (fn === OPS$1.setLeading && Array.isArray(args) && typeof args[0] === "number") textLeading = args[0];
			else if (fn === OPS$1.setLeadingMoveText && Array.isArray(args) && args.length >= 2) {
				textLeading = -(Number(args[1]) || 0);
				textMatrix = multiplyPdfMatrices(textMatrix, [
					1,
					0,
					0,
					1,
					Number(args[0]) || 0,
					Number(args[1]) || 0
				]);
			} else if (fn === OPS$1.showText || fn === OPS$1.showSpacedText || fn === OPS$1.nextLineShowText || fn === OPS$1.nextLineSetSpacingShowText) {
				if (fn === OPS$1.nextLineShowText || fn === OPS$1.nextLineSetSpacingShowText) textMatrix = multiplyPdfMatrices(textMatrix, [
					1,
					0,
					0,
					1,
					0,
					-textLeading
				]);
				if (fillHex && !isNearWhiteHex(fillHex)) {
					const combined = multiplyPdfMatrices(ctm, textMatrix);
					textColorPoints.push({
						x: combined[4] - ox,
						y: combined[5] - oy,
						colorHex: fillHex
					});
				}
			} else if (fn === OPS$1.paintImageXObject || fn === OPS$1.paintInlineImageXObject || fn === OPS$1.paintImageXObjectRepeat || fn === OPS$1.paintImageMaskXObject || fn === OPS$1.paintImageMaskXObjectGroup) {
				const rect = transformRectWithMatrix(ctm, 0, 0, 1, 1, baseViewport.width, baseViewport.height);
				if (rect.x2 - rect.x1 >= 48 && rect.y2 - rect.y1 >= 40) rasterRects.push(rect);
			} else if (fn === OPS$1.constructPath && Array.isArray(args)) {
				const paintOp = typeof args[0] === "number" ? args[0] : null;
				if (paintOp === OPS$1.endPath) continue;
				const isFilledOp = paintOp === OPS$1.fill || paintOp === OPS$1.eoFill || paintOp === OPS$1.fillStroke || paintOp === OPS$1.eoFillStroke || paintOp === OPS$1.closeFillStroke || paintOp === OPS$1.closeEOFillStroke;
				const isStrokedOp = paintOp === OPS$1.stroke || paintOp === OPS$1.closeStroke || paintOp === OPS$1.fillStroke || paintOp === OPS$1.eoFillStroke || paintOp === OPS$1.closeFillStroke || paintOp === OPS$1.closeEOFillStroke;
				const minMax = args[2];
				if (minMax && typeof minMax.length === "number" && minMax.length >= 4) {
					const lx1 = Number(minMax[0]);
					const ly1 = Number(minMax[1]);
					const lx2 = Number(minMax[2]);
					const ly2 = Number(minMax[3]);
					if (Number.isFinite(lx1) && Number.isFinite(ly1) && Number.isFinite(lx2) && Number.isFinite(ly2)) {
						const rect = transformRectWithMatrix(ctm, lx1, ly1, lx2, ly2, baseViewport.width, baseViewport.height);
						const w = rect.x2 - rect.x1;
						const h = rect.y2 - rect.y1;
						const isRule = w >= 14 && h <= 3.5 || h >= 30 && w <= 3.5;
						if (isFilledOp && w >= 2 && w <= 10.5 && h >= 2 && h <= 10.5 && Math.abs(w - h) <= 3.5 && Boolean(fillHex) && !isNearWhiteHex(fillHex)) bulletDots.push({
							...rect,
							fillHex
						});
						const validFill = isFilledOp && Boolean(fillHex) && !isBoxPureWhiteHex(fillHex);
						const validStroke = !isRule && isStrokedOp && w >= 40 && h >= 12 && Boolean(strokeHex) && !isNearWhiteHex(strokeHex);
						if (isRule || w >= 14 && h >= 10) vectorPrimitives.push({
							...rect,
							isRule,
							isFilled: validFill || void 0,
							fillHex: validFill ? fillHex : void 0,
							isStroked: validStroke || void 0,
							strokeHex: validStroke ? strokeHex : void 0
						});
					}
				}
			}
		}
		enrichPositionedSpansWithCommonObjs(page, positioned.spans);
		if (textColorPoints.length > 0) for (const sp of positioned.spans) {
			if (sp.colorHex) continue;
			let bestScore = 1e400;
			let bestColor;
			const maxPrecedingDx = Math.max(140, sp.width + 80);
			for (const pt of textColorPoints) {
				const dy = Math.abs(pt.y - sp.y);
				if (dy > 5.5) continue;
				const dxSigned = sp.x - pt.x;
				if (dxSigned < -28 || dxSigned > maxPrecedingDx) continue;
				const penalty = dxSigned < 0 ? Math.abs(dxSigned) * 3 : dxSigned;
				const score = dy * 8 + penalty;
				if (score < bestScore) {
					bestScore = score;
					bestColor = pt.colorHex;
				}
			}
			if (bestColor) sp.colorHex = bestColor;
		}
		shadedBoxes = extractShadedBoxesFromVectors({
			page: positioned,
			vectorPrimitives
		});
		const shouldRenderFullPageFigure = positioned.spans.map((s) => s.str.trim()).filter(Boolean).join(" ").split(/\s+/).filter(Boolean).length < 12;
		const visualRegions = shouldRenderFullPageFigure ? [{
			rect: {
				x1: 0,
				y1: 0,
				x2: baseViewport.width,
				y2: baseViewport.height
			},
			kind: "figure",
			caption: `Page ${pageNumber} (scanned figure / diagram)`,
			suppressText: false,
			hasRasterPhoto: false
		}] : classifyAndMergeVisualRegions({
			page: positioned,
			rasterRects,
			vectorPrimitives
		});
		if (visualRegions.length > 0 && options?.renderVisualCrops === false) visualRegions.forEach((region, idx) => {
			const yFraction = Math.max(0, Math.min(1, 1 - region.rect.y2 / Math.max(1, baseViewport.height)));
			figures.push({
				id: `p${pageNumber}-${region.kind}-${idx}`,
				pageNumber,
				kind: region.kind,
				yFraction,
				width: Math.max(1, Math.round(region.rect.x2 - region.rect.x1)),
				height: Math.max(1, Math.round(region.rect.y2 - region.rect.y1)),
				dataUrl: "",
				pdfRect: region.rect,
				suppressText: region.suppressText,
				hasRasterPhoto: region.hasRasterPhoto,
				isEquation: region.isEquation,
				caption: region.caption || (region.isEquation ? `Equation · p. ${pageNumber}` : region.kind === "table" ? `Table · p. ${pageNumber}` : `Figure · p. ${pageNumber}`)
			});
		});
		else if (visualRegions.length > 0 && typeof document !== "undefined") {
			const hasEquationRegion = visualRegions.some((r) => r.isEquation);
			const desiredScale = shouldRenderFullPageFigure ? 1.45 : hasEquationRegion ? 2.35 : 1.85;
			const safeScale = computeSafeCanvasDpr(baseViewport.width, baseViewport.height, desiredScale);
			const renderViewport = page.getViewport({ scale: safeScale });
			const offscreen = document.createElement("canvas");
			offscreen.width = Math.max(1, Math.floor(renderViewport.width));
			offscreen.height = Math.max(1, Math.floor(renderViewport.height));
			const ctx = offscreen.getContext("2d");
			if (ctx) try {
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(0, 0, offscreen.width, offscreen.height);
				await page.render({
					canvas: offscreen,
					canvasContext: ctx,
					viewport: renderViewport
				}).promise;
				const [ta, tb, tc, td, te, tf] = renderViewport.transform;
				const projectCorner = (x, y) => [ta * x + tc * y + te, tb * x + td * y + tf];
				for (let idx = 0; idx < visualRegions.length; idx++) {
					const region = visualRegions[idx];
					const r = region.rect;
					const corners = [
						projectCorner(r.x1, r.y1),
						projectCorner(r.x2, r.y1),
						projectCorner(r.x2, r.y2),
						projectCorner(r.x1, r.y2)
					];
					const minX = Math.min(...corners.map((p) => p[0]));
					const maxX = Math.max(...corners.map((p) => p[0]));
					const minY = Math.min(...corners.map((p) => p[1]));
					const maxY = Math.max(...corners.map((p) => p[1]));
					const sx = Math.max(0, Math.floor(minX));
					const sy = Math.max(0, Math.floor(minY));
					const sw = Math.min(offscreen.width - sx, Math.ceil(maxX - minX));
					const sh = Math.min(offscreen.height - sy, Math.ceil(maxY - minY));
					const minW = region.isEquation ? 24 : 36;
					const minH = region.isEquation ? 18 : 32;
					if (sw < minW || sh < minH) continue;
					const crop = document.createElement("canvas");
					crop.width = sw;
					crop.height = sh;
					const cropCtx = crop.getContext("2d");
					if (!cropCtx) {
						crop.width = 0;
						crop.height = 0;
						continue;
					}
					cropCtx.fillStyle = "#ffffff";
					cropCtx.fillRect(0, 0, sw, sh);
					cropCtx.drawImage(offscreen, sx, sy, sw, sh, 0, 0, sw, sh);
					const dataUrl = crop.toDataURL("image/jpeg", region.isEquation ? .94 : region.kind === "table" ? .91 : .88);
					crop.width = 0;
					crop.height = 0;
					const yFraction = Math.max(0, Math.min(1, 1 - r.y2 / Math.max(1, baseViewport.height)));
					figures.push({
						id: `p${pageNumber}-${region.kind}-${idx}`,
						pageNumber,
						kind: region.kind,
						yFraction,
						width: sw,
						height: sh,
						dataUrl,
						pdfRect: r,
						suppressText: region.suppressText,
						hasRasterPhoto: region.hasRasterPhoto,
						isEquation: region.isEquation,
						caption: region.caption || (region.isEquation ? `Equation · p. ${pageNumber}` : region.kind === "table" ? `Table · p. ${pageNumber}` : `Figure · p. ${pageNumber}`)
					});
				}
				if (shouldRenderFullPageFigure && figures.length > 0) hasScannedFallback = true;
			} finally {
				offscreen.width = 0;
				offscreen.height = 0;
			}
		}
	} catch {} finally {
		page.cleanup();
	}
	return {
		pageNumber,
		blocks: buildReflowBlocksFromPositionedPage(positioned, figures, {
			...options,
			shadedBoxes,
			bulletDots
		}),
		hasScannedFallback,
		positioned,
		embeddedAnnotations
	};
}
/**
* Renders either a specific cropped PDF region (for high-DPI lightbox zoom of tables/figures)
* or a full original PDF page (for per-page "Peek Page" preview inside Reading Mode).
*/
async function renderPdfPageRegionDataUrl(pdfDoc, pageNumber, options) {
	if (typeof document === "undefined") throw new Error("Canvas rendering requires a browser environment");
	const safePage = Math.max(1, Math.min(pdfDoc.numPages, pageNumber));
	const page = await pdfDoc.getPage(safePage);
	const offscreen = document.createElement("canvas");
	let crop = null;
	try {
		const baseViewport = page.getViewport({ scale: 1 });
		const targetScale = options?.desiredScale ?? (options?.pdfRect ? 2.75 : 2.05);
		const safeScale = computeSafeCanvasDpr(baseViewport.width, baseViewport.height, targetScale);
		const renderViewport = page.getViewport({ scale: safeScale });
		offscreen.width = Math.max(1, Math.floor(renderViewport.width));
		offscreen.height = Math.max(1, Math.floor(renderViewport.height));
		const ctx = offscreen.getContext("2d");
		if (!ctx) throw new Error("Could not initialize canvas rendering context");
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, offscreen.width, offscreen.height);
		await page.render({
			canvas: offscreen,
			canvasContext: ctx,
			viewport: renderViewport
		}).promise;
		if (!options?.pdfRect) return {
			dataUrl: offscreen.toDataURL("image/jpeg", .9),
			width: offscreen.width,
			height: offscreen.height
		};
		const r = options.pdfRect;
		const [ta, tb, tc, td, te, tf] = renderViewport.transform;
		const project = (x, y) => [ta * x + tc * y + te, tb * x + td * y + tf];
		const corners = [
			project(r.x1, r.y1),
			project(r.x2, r.y1),
			project(r.x2, r.y2),
			project(r.x1, r.y2)
		];
		const minX = Math.min(...corners.map((p) => p[0]));
		const maxX = Math.max(...corners.map((p) => p[0]));
		const minY = Math.min(...corners.map((p) => p[1]));
		const maxY = Math.max(...corners.map((p) => p[1]));
		const sx = Math.max(0, Math.floor(minX));
		const sy = Math.max(0, Math.floor(minY));
		const sw = Math.min(offscreen.width - sx, Math.ceil(maxX - minX));
		const sh = Math.min(offscreen.height - sy, Math.ceil(maxY - minY));
		if (sw < 16 || sh < 16) return {
			dataUrl: offscreen.toDataURL("image/jpeg", .9),
			width: offscreen.width,
			height: offscreen.height
		};
		crop = document.createElement("canvas");
		crop.width = sw;
		crop.height = sh;
		const cropCtx = crop.getContext("2d");
		if (!cropCtx) throw new Error("Could not initialize crop canvas context");
		cropCtx.fillStyle = "#ffffff";
		cropCtx.fillRect(0, 0, sw, sh);
		cropCtx.drawImage(offscreen, sx, sy, sw, sh, 0, 0, sw, sh);
		return {
			dataUrl: crop.toDataURL("image/jpeg", .92),
			width: sw,
			height: sh
		};
	} finally {
		offscreen.width = 0;
		offscreen.height = 0;
		if (crop) {
			crop.width = 0;
			crop.height = 0;
		}
		page.cleanup();
	}
}
var EXPLICIT_ABBR_TOPIC_RE = /\b(?:abbreviations?|acronyms?|symbols\s+(?:and|&)\s+abbreviations?|nomenclature)\b/i;
async function extractColumnAwarePageLines(pdfDoc, pageNumber) {
	const page = await pdfDoc.getPage(pageNumber);
	try {
		const content = await page.getTextContent();
		const tokens = [];
		let pendingSpaceOnSameY = null;
		let pendingY = null;
		for (const rawItem of content.items) {
			if (!("str" in rawItem)) continue;
			const rawNormalized = normalizePdfTextLigatures(rawItem.str).replace(/\u00A0/g, " ");
			const transform = rawItem.transform;
			const x = Number(transform[4] ?? 0);
			const y = Number(transform[5] ?? 0);
			const fontSize = Math.hypot(Number(transform[0] ?? 0), Number(transform[1] ?? 0)) || Math.abs(Number(transform[3] ?? 0)) || 10;
			const trimmed = rawNormalized.trim();
			if (!trimmed) {
				if (rawNormalized.length > 0) {
					pendingSpaceOnSameY = Math.max(pendingSpaceOnSameY ?? 0, rawNormalized.length);
					pendingY = y;
				}
				continue;
			}
			const leadingMatch = rawNormalized.match(/^\s+/);
			const trailingMatch = rawNormalized.match(/\s+$/);
			const samePendingRow = pendingY !== null && Math.abs(pendingY - y) <= Math.max(3, fontSize * .35);
			const leadingSpaces = Math.max(leadingMatch ? leadingMatch[0].length : 0, samePendingRow && pendingSpaceOnSameY ? pendingSpaceOnSameY : 0);
			const trailingSpaces = trailingMatch ? trailingMatch[0].length : 0;
			pendingSpaceOnSameY = null;
			pendingY = null;
			const width = typeof rawItem.width === "number" && rawItem.width > 0 ? rawItem.width : trimmed.length * Math.max(3, fontSize * .45);
			tokens.push({
				x,
				endX: x + width,
				y,
				fontSize,
				str: trimmed,
				leadingSpaces,
				trailingSpaces
			});
		}
		if (tokens.length === 0) return [];
		tokens.sort((a, b) => b.y - a.y || a.x - b.x);
		const rows = [];
		let currentRow = [];
		let anchorY = tokens[0].y;
		let anchorFontSize = tokens[0].fontSize;
		for (const token of tokens) {
			const tolerance = Math.max(2.5, Math.min(5, anchorFontSize * .32));
			if (currentRow.length === 0 || Math.abs(token.y - anchorY) <= tolerance) currentRow.push(token);
			else {
				rows.push(currentRow);
				currentRow = [token];
				anchorY = token.y;
				anchorFontSize = token.fontSize;
			}
		}
		if (currentRow.length > 0) rows.push(currentRow);
		const lines = [];
		for (const items of rows) {
			items.sort((a, b) => a.x - b.x);
			let line = "";
			let prevEndX = null;
			let prevFontSize = 10;
			let prevTrailingSpaces = 0;
			for (const item of items) {
				if (prevEndX === null) line = item.str;
				else {
					const gap = item.x - prevEndX;
					const kerningJoinThreshold = Math.max(.9, prevFontSize * .14);
					const tableGapThreshold = Math.max(6.2, prevFontSize * .62);
					const columnGapThreshold = Math.max(12, prevFontSize * 1.35);
					const explicitSpaceCount = Math.max(prevTrailingSpaces, item.leadingSpaces);
					if (gap > columnGapThreshold) line += "      " + item.str;
					else if (gap > tableGapThreshold || explicitSpaceCount >= 2) line += "   " + item.str;
					else if (explicitSpaceCount >= 1 || gap > kerningJoinThreshold) line += " " + item.str;
					else line += item.str;
				}
				prevEndX = Math.max(prevEndX ?? item.endX, item.endX);
				prevFontSize = item.fontSize;
				prevTrailingSpaces = item.trailingSpaces;
			}
			const cleaned = line.trim();
			if (cleaned) lines.push(cleaned);
		}
		return lines;
	} finally {
		page.cleanup();
	}
}
/**
* Scans candidate pages (explicit Abbreviation topics or front/back matter) of an imported PDF
* offline and extracts normalized per-book abbreviation expansions for clinical TTS.
*/
async function extractBookAbbreviationsOffline(book, source, onProgress, customPages) {
	const hasCustomPages = Boolean(customPages && customPages.length > 0);
	const candidatePages = hasCustomPages ? Array.from(new Set(customPages)).filter((p) => p >= 1 && p <= book.totalPages).sort((a, b) => a - b) : resolveCandidateAbbreviationPages(book);
	if (candidatePages.length === 0) return {
		entries: [],
		scannedPages: [],
		matchedPages: [],
		textPageCount: 0
	};
	onProgress?.("Opening PDF for abbreviation scan...");
	const { pdfDoc, destroy } = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
	const explicitAbbrPageSet = /* @__PURE__ */ new Set();
	for (const topic of book.topics) if (EXPLICIT_ABBR_TOPIC_RE.test(topic.title)) {
		const start = Math.max(1, topic.startPage - 1);
		const end = Math.min(book.totalPages, Math.max(topic.startPage + 2, topic.endPage + 2), start + 24);
		for (let p = start; p <= end; p++) explicitAbbrPageSet.add(p);
	}
	const candidateSet = new Set(candidatePages);
	const allLines = [];
	const scannedPages = [];
	const matchedPages = [];
	let textPageCount = 0;
	let prevLikelyPageNum = -1;
	const scanSinglePage = async (pageNum, isExplicitSection, previousPageMatched, isUserSelectedPage) => {
		if (pageNum < 1 || pageNum > pdfDoc.numPages) return false;
		scannedPages.push(pageNum);
		const lines = await extractColumnAwarePageLines(pdfDoc, pageNum);
		if (lines.length === 0) return false;
		textPageCount++;
		if (!isAbbreviationPageLikely(lines, {
			isExplicitSection,
			previousPageMatched,
			isUserSelectedPage
		})) return false;
		prevLikelyPageNum = pageNum;
		if (parseAbbreviationLines(lines, "pdf_extracted").length > 0) {
			matchedPages.push(pageNum);
			allLines.push(...lines);
		}
		return true;
	};
	try {
		for (let i = 0; i < candidatePages.length; i++) {
			const pageNum = candidatePages[i];
			if (i % 4 === 0) onProgress?.(`Scanning page ${pageNum} (${i + 1}/${candidatePages.length})...`);
			const matched = await scanSinglePage(pageNum, explicitAbbrPageSet.has(pageNum), prevLikelyPageNum === pageNum - 1, hasCustomPages);
			if (!hasCustomPages && matched && !candidateSet.has(pageNum + 1)) for (let offset = 1; offset <= 12; offset++) {
				const contPage = pageNum + offset;
				if (contPage > pdfDoc.numPages || candidateSet.has(contPage)) break;
				candidateSet.add(contPage);
				if (!await scanSinglePage(contPage, false, true, false)) break;
			}
		}
		return {
			entries: parseAbbreviationLines(allLines, "pdf_extracted"),
			scannedPages,
			matchedPages,
			textPageCount
		};
	} finally {
		await destroy();
	}
}
export { inferAbbreviationMatchCase as A, matchSelectedTextToPdfRects as C, buildTopicsFromParsedToc as D, buildTopicTreeFromDraftRows as E, projectPdfLinkRectToViewport as F, pushJumpHistory as I, resolveNamedAction as L, parseAbbreviationPageRangeInput as M, pdfTopYToFraction as N, parsePlainTextToc as O, popJumpHistory as P, extractTextForPositionedRects as S, classifyPageMarginChromeLines as T, readPageInternalLinks as _, deepScanPdfStructure as a, canStitchCrossPageParagraphs as b, extractBookAbbreviationsOffline as c, findHeadingYFraction as d, indexBookFullTextOffline as f, readEmbeddedPdfAnnotations as g, persistPassivePageIndex as h, deepScanOpenPdfStructure as i, mergeBookAbbreviationEntries as j, createBookAbbreviationId as k, extractPdfPageReflowContent as l, openPdfDocumentFromSafUri as m, analyzePdfStructure as n, detectOpenPdfPageOffsetQuick as o, openPdfDocumentFromBlob as p, convertOutlineTree as r, detectPdfPageOffsetQuick as s, analyzeOpenPdfStructure as t, extractPdfPageReflowTextContent as u, renderPdfPageRegionDataUrl as v, segmentRunsWithAnnotations as w, extractReflowPageWordTokens as x, searchPdfBookTextPages as y };
