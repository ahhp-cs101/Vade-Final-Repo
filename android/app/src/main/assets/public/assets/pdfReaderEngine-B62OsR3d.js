import { i as getDocument, n as OPS, r as PDFDataRangeTransport, t as GlobalWorkerOptions } from "./pdfjs-vendor-CyAl2OoX.js";
import { f as isActiveStudyTopic, h as isUnlabeledNumericOrRomanTitle, i as buildTopicsFromOutline, p as isBareNumberedWrapperTitle, r as buildScannedFallbackTopics } from "./topicEngine-DOO-oYna.js";
import { A as withTimeout, S as extractTextForPositionedRects, T as normalizePdfTextLigatures, d as evaluateOutlineQuality, f as isPrintedTocPageCandidate, i as openMuPdfFromBytes, l as buildTopicsFromParsedToc, m as parsePrintedTocFromPositionedLines, n as buildReflowBlocksOffThread, o as runAnchorGuidedStructureExtraction, s as tryReadSourceBytesForMuPdf, t as analyzeVisualLayoutOffThread, u as detectPrintedPageOffset, v as shouldRunOcrOnPageText, y as recognizeScannedPdfPage } from "./reflowWorkerClient-ZePPRkBs.js";
import { t as cancelSafReadGroup, v as readPdfRangeFromNativeSaf } from "./nativeSafBridge-Cyzr51NX.js";
import { a as extractCopyrightYearFromText, i as cleanTextbookFileName, s as isSuspiciousEmbeddedTitle } from "./bookMetadata-CndXFhVS.js";
import { c as rawPdfRectToCanonical, l as rawPdfTextItemToCanonicalBox, o as rawPdfPointToCanonical, s as rawPdfQuadToCanonical } from "./pdfCoordinateTransform-Bvs0MCFC.js";
import { a as matchesPageTextQuery, c as normalizeSearchQuery, d as sharedPageTextLruCache, i as detectReferenceOrIndexPage, l as resolveTrailingFailedPages, n as buildPageTextEntryId, r as computeUnindexedPages, t as buildCleanIndexedPageTextFromSpans, u as searchPersistedBookPages } from "./searchIndexEngine-Cub6ymz7.js";
import { F as getIndexedPagesForBook, N as getIndexedPageTextStatsForBook, P as getIndexedPageVersionsForBook, et as savePageTextEntries, j as getIndexedPageEntry } from "./vadeStorage-BiyJNgSw.js";
import { a as computeSafeCanvasDpr } from "./pdfZoom-DqzX4K-s.js";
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
// src/lib/pdfRangeTransports.ts
if (typeof window !== "undefined") GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
var STREAM_THRESHOLD_BYTES = 4194304;
var MAX_SAF_CACHED_CHUNKS = 16;
var safCancelGroupSeq = 0;
function createSafCancelGroupId() {
	safCancelGroupSeq = (safCancelGroupSeq + 1) % 1e6;
	return `saf_${Date.now()}_${safCancelGroupSeq}`;
}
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
/**
* Destroys a PDF.js handle with a strict timeout so a stalled worker or aborted
* range transport can never deadlock recycling, retry loops, or `finally` blocks.
*/
async function safeDestroyPdfHandle(handle, timeoutMs = 4e3) {
	if (!handle) return;
	try {
		await withTimeout(Promise.resolve().then(() => handle.destroy()), timeoutMs, "PDF handle destroy timed out");
	} catch {}
}
async function safeCleanupPdfDoc(pdfDoc, timeoutMs = 3e3) {
	if (!pdfDoc || typeof pdfDoc.cleanup !== "function") return;
	try {
		await withTimeout(Promise.resolve().then(() => pdfDoc.cleanup()), timeoutMs, "PDF document cleanup timed out");
	} catch {}
}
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
		try {
			return {
				pdfDoc: await task.promise,
				destroy: () => task.destroy()
			};
		} catch (err) {
			await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2e3);
			throw err;
		}
	}
	const buffer = await blob.arrayBuffer();
	const task = getDocument({
		data: new Uint8Array(buffer),
		fontExtraProperties: true
	});
	try {
		return {
			pdfDoc: await task.promise,
			destroy: () => task.destroy()
		};
	} catch (err) {
		await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2e3);
		throw err;
	}
}
/**
* Custom PDF.js range transport backed directly by an Android SAF content:// URI
* via Capacitor's SafPdf native plugin. Supports cooperative cancel groups so
* aborting an index or abbreviation scan immediately frees queued SAF threads.
*/
var SafRangeTransport = class extends PDFDataRangeTransport {
	constructor(uri, fileSizeBytes, cancelGroup) {
		super(fileSizeBytes, null);
		this.closed = false;
		this.chunkCache = /* @__PURE__ */ new Map();
		this.inFlight = /* @__PURE__ */ new Map();
		this.uri = uri;
		this.cancelGroup = cancelGroup ?? createSafCancelGroupId();
	}
	abort() {
		if (!this.closed) {
			this.closed = true;
			this.chunkCache.clear();
			this.inFlight.clear();
			cancelSafReadGroup(this.cancelGroup);
		}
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
					return await withTimeout(readPdfRangeFromNativeSaf(this.uri, safeBegin, length, this.cancelGroup), 2e4, "Android SAF byte-range read timed out");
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
	const onAbort = () => {
		transport.abort();
	};
	if (options?.signal) {
		if (options.signal.aborted) transport.abort();
		else options.signal.addEventListener("abort", onAbort, { once: true });
	}
	const detachAbort = () => {
		options?.signal?.removeEventListener("abort", onAbort);
	};
	const task = getDocument({
		range: transport,
		rangeChunkSize: chunkSize,
		disableAutoFetch: true,
		disableStream: true,
		fontExtraProperties: true
	});
	try {
		return {
			pdfDoc: await task.promise,
			destroy: async () => {
				detachAbort();
				transport.abort();
				await task.destroy();
			}
		};
	} catch (err) {
		detachAbort();
		transport.abort();
		await safeDestroyPdfHandle({ destroy: () => task.destroy() }, 2e3);
		throw err;
	}
}
/**
* Opens a Blob or SAF PDF source with a strict timeout and destroys any late-resolving
* handle if the timeout wins so worker tasks and SAF transports never leak.
*/
async function openPdfSourceWithTimeout(source, timeoutMs, timeoutMessage, options) {
	let timedOut = false;
	const openPromise = (source instanceof Blob ? openPdfDocumentFromBlob(source) : openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes, options)).then((opened) => {
		if (timedOut) safeDestroyPdfHandle(opened, 2e3);
		return opened;
	});
	try {
		return await withTimeout(openPromise, timeoutMs, timeoutMessage);
	} catch (err) {
		timedOut = true;
		throw err;
	}
}
// src/lib/pdfAbbreviationScanner.ts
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
		try {
			page.cleanup();
		} catch {}
	}
}
/**
* Scans candidate pages (explicit Abbreviation topics or front/back matter) of an imported PDF
* offline and extracts normalized per-book abbreviation expansions for clinical TTS.
*/
async function extractBookAbbreviationsOffline(book, source, onProgress, customPages, options) {
	const signal = options?.signal;
	const openTimeoutMs = Math.max(1e3, options?.openTimeoutMs ?? 25e3);
	const pageTimeoutMs = Math.max(1e3, options?.pageTimeoutMs ?? 15e3);
	const enableOcr = Boolean(options?.enableOcr);
	const hasCustomPages = Boolean(customPages && customPages.length > 0);
	const candidatePages = hasCustomPages ? Array.from(new Set(customPages)).filter((p) => p >= 1 && p <= book.totalPages).sort((a, b) => a - b) : resolveCandidateAbbreviationPages(book);
	if (candidatePages.length === 0 || signal?.aborted) return {
		entries: [],
		scannedPages: [],
		matchedPages: [],
		textPageCount: 0,
		ocrPages: [],
		skippedPages: [],
		aborted: Boolean(signal?.aborted)
	};
	onProgress?.("Opening PDF for abbreviation scan...");
	let handle = null;
	try {
		handle = await openPdfSourceWithTimeout(source, openTimeoutMs, "Timed out opening PDF for abbreviation scan (file may be missing or locked)", {
			rangeChunkSize: 524288,
			signal
		});
		if (signal?.aborted) return {
			entries: [],
			scannedPages: [],
			matchedPages: [],
			textPageCount: 0,
			ocrPages: [],
			skippedPages: [],
			aborted: true
		};
		const pdfDoc = handle.pdfDoc;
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
		const ocrPages = [];
		const skippedPages = [];
		let textPageCount = 0;
		let prevLikelyPageNum = -1;
		let consecutiveFailures = 0;
		const runOcrFallback = async (pageNum) => {
			if (!enableOcr || signal?.aborted) return [];
			onProgress?.(`OCR scanning image page ${pageNum}...`);
			const lines = (options?.ocrPageFn ? await withTimeout(options.ocrPageFn(pdfDoc, pageNum), pageTimeoutMs, `Page ${pageNum} OCR timed out during abbreviation scan`) : (await withTimeout(recognizeScannedPdfPage({
				pdfDoc,
				bookId: book.id,
				pageNumber: pageNum,
				bookTitle: book.title,
				saveToIndex: true
			}), pageTimeoutMs, `Page ${pageNum} OCR timed out during abbreviation scan`)).text).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
			if (lines.length > 0) ocrPages.push(pageNum);
			return lines;
		};
		const scanSinglePage = async (pageNum, isExplicitSection, previousPageMatched, isUserSelectedPage) => {
			if (signal?.aborted || pageNum < 1 || pageNum > pdfDoc.numPages) return false;
			scannedPages.push(pageNum);
			let lines = [];
			try {
				lines = await withTimeout(extractColumnAwarePageLines(pdfDoc, pageNum), pageTimeoutMs, `Page ${pageNum} timed out during abbreviation scan`);
				consecutiveFailures = 0;
			} catch {
				skippedPages.push(pageNum);
				consecutiveFailures++;
				return false;
			}
			if (lines.length === 0 && enableOcr && !signal?.aborted) try {
				lines = await runOcrFallback(pageNum);
			} catch {}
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
		for (let i = 0; i < candidatePages.length; i++) {
			if (signal?.aborted) break;
			const pageNum = candidatePages[i];
			if (i === 0 || i % 2 === 0 || i === candidatePages.length - 1) onProgress?.(`Scanning page ${pageNum} (${i + 1}/${candidatePages.length})...`);
			const matched = await scanSinglePage(pageNum, explicitAbbrPageSet.has(pageNum), prevLikelyPageNum === pageNum - 1, hasCustomPages);
			if (consecutiveFailures >= 5) {
				onProgress?.("Stopped early after 5 consecutive unreadable or stalled pages.");
				break;
			}
			if (!signal?.aborted && !hasCustomPages && matched && !candidateSet.has(pageNum + 1)) for (let offset = 1; offset <= 12; offset++) {
				if (signal?.aborted || consecutiveFailures >= 5) break;
				const contPage = pageNum + offset;
				if (contPage > pdfDoc.numPages || candidateSet.has(contPage)) break;
				candidateSet.add(contPage);
				onProgress?.(`Scanning continuation page ${contPage}...`);
				const contMatched = await scanSinglePage(contPage, false, true, false);
				await new Promise((r) => setTimeout(r, 0));
				if (!contMatched) break;
			}
			await new Promise((r) => setTimeout(r, 0));
		}
		return {
			entries: parseAbbreviationLines(allLines, "pdf_extracted"),
			scannedPages,
			matchedPages,
			textPageCount,
			ocrPages,
			skippedPages,
			aborted: Boolean(signal?.aborted)
		};
	} finally {
		await safeDestroyPdfHandle(handle);
	}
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
async function safeSavePageTextEntries(entries, timeoutMs = 1e4) {
	if (entries.length === 0) return;
	try {
		await withTimeout(savePageTextEntries(entries), timeoutMs, "Timed out persisting page text batch");
	} catch {}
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
	const allTocLines = tocPages.flatMap((tp) => tp.lines);
	const parsedEntries = parsePrintedTocFromPositionedLines(allTocLines);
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
	const ocrScannedOnly = Boolean(options?.ocrScannedOnly);
	const enableOcr = Boolean(options?.enableOcr) || ocrScannedOnly;
	const ocrPages = [];
	const recycleHandleEveryPages = 350;
	const satisfiedSet = /* @__PURE__ */ new Set();
	if (!forceReindex) try {
		if (ocrScannedOnly) {
			const stats = await withTimeout(getIndexedPageTextStatsForBook(bookId, 24), 12e3, "Timed out reading existing index metadata");
			for (const pageNumber of stats.versions.keys()) if (!stats.lowTextPages.has(pageNumber)) satisfiedSet.add(pageNumber);
		} else {
			const versionMap = await withTimeout(getIndexedPageVersionsForBook(bookId), 12e3, "Timed out reading existing index metadata");
			for (const [pageNumber, indexVersion] of versionMap.entries()) if (upgradeLegacyOnly) {
				if (indexVersion >= 2) satisfiedSet.add(pageNumber);
			} else satisfiedSet.add(pageNumber);
		}
	} catch {}
	const skippedPages = [];
	const skippedPageReasons = {};
	const startedAtMs = Date.now();
	let newlyProcessed = 0;
	const openHandle = async () => openPdfSourceWithTimeout(source, 25e3, "Timed out opening PDF document (file may be missing or locked)", {
		rangeChunkSize: 524288,
		signal
	});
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
	const extractWithOptionalOcr = async (pdfDoc, pageNum) => {
		const base = await extractCleanPageTextForIndex(pdfDoc, pageNum);
		if (!shouldRunOcrOnPageText(base.text, enableOcr) || signal?.aborted) return base;
		try {
			const cleaned = (options?.ocrPageFn ? await options.ocrPageFn(pdfDoc, pageNum) : (await recognizeScannedPdfPage({
				pdfDoc,
				bookId,
				pageNumber: pageNum,
				saveToIndex: false
			})).text).trim();
			if (cleaned.length > base.text.trim().length) {
				ocrPages.push(pageNum);
				return {
					text: cleaned,
					isReferencePage: detectReferenceOrIndexPage(cleaned)
				};
			}
		} catch {}
		return base;
	};
	try {
		handle = await openHandle();
		totalPages = handle.pdfDoc.numPages;
		const pagesToProcess = computeUnindexedPages(totalPages, satisfiedSet);
		indexedCount = totalPages - pagesToProcess.length;
		reportProgress(indexedCount, totalPages);
		if (pagesToProcess.length === 0) return {
			indexedCount,
			totalPages,
			ocrPages,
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
				if (pendingBatch.length > 0) await safeSavePageTextEntries(pendingBatch);
				return {
					indexedCount,
					totalPages,
					ocrPages,
					skippedPages,
					aborted: true
				};
			}
			if (pagesSinceRecycle >= recycleHandleEveryPages && handle) {
				if (pendingBatch.length > 0) {
					await safeSavePageTextEntries(pendingBatch);
					pendingBatch = [];
					reportProgress(indexedCount, totalPages);
				}
				await safeDestroyPdfHandle(handle);
				handle = null;
				pagesSinceRecycle = 0;
				pagesSinceCleanup = 0;
				await new Promise((r) => setTimeout(r, 16));
				if (signal?.aborted) return {
					indexedCount,
					totalPages,
					ocrPages,
					skippedPages,
					aborted: true
				};
				handle = await openHandle();
			}
			const slice = pagesToProcess.slice(cursor, cursor + concurrency);
			const results = await Promise.all(slice.map(async (p) => {
				try {
					const { text, isReferencePage } = await withTimeout(extractWithOptionalOcr(handle.pdfDoc, p), pageTimeoutMs, `Page ${p} timed out after ${Math.round(pageTimeoutMs / 1e3)}s`);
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
					if (signal?.aborted) {
						if (pendingBatch.length > 0) await safeSavePageTextEntries(pendingBatch);
						return {
							indexedCount,
							totalPages,
							ocrPages,
							skippedPages,
							aborted: true
						};
					}
					if (pendingBatch.length > 0) {
						await safeSavePageTextEntries(pendingBatch);
						pendingBatch = [];
					}
					let recoveredHandle = false;
					try {
						if (handle) {
							await safeDestroyPdfHandle(handle);
							handle = null;
						}
						await new Promise((r) => setTimeout(r, 100));
						if (signal?.aborted) return {
							indexedCount,
							totalPages,
							ocrPages,
							skippedPages,
							aborted: true
						};
						handle = await openHandle();
						const probePage = res.pageNumber;
						const probe = await withTimeout(extractCleanPageTextForIndex(handle.pdfDoc, probePage), 2e4, `Page ${probePage} timed out on recovery`);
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
							ocrPages,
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
				await safeSavePageTextEntries(pendingBatch);
				pendingBatch = [];
				reportProgress(indexedCount, totalPages);
				if (pagesSinceCleanup >= 60 && handle) {
					pagesSinceCleanup = 0;
					await safeCleanupPdfDoc(handle.pdfDoc);
				}
				await new Promise((r) => setTimeout(r, 4));
			} else await new Promise((r) => setTimeout(r, 0));
		}
		if (pendingBatch.length > 0) {
			await safeSavePageTextEntries(pendingBatch);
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
					await safeDestroyPdfHandle(handle);
					handle = null;
				}
				await new Promise((r) => setTimeout(r, 50));
				if (signal?.aborted) return {
					indexedCount,
					totalPages,
					ocrPages,
					skippedPages,
					aborted: true
				};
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
					await safeSavePageTextEntries(recoveredBatch);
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
					await safeSavePageTextEntries(trailingPlaceholders);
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
			ocrPages,
			skippedPages,
			...Object.keys(skippedPageReasons).length > 0 ? { skippedPageReasons } : {},
			aborted: Boolean(signal?.aborted)
		};
	} catch (err) {
		const fatalError = err instanceof Error ? err.message : "Failed to open or index this PDF file.";
		return {
			indexedCount,
			totalPages,
			ocrPages,
			skippedPages,
			...Object.keys(skippedPageReasons).length > 0 ? { skippedPageReasons } : {},
			aborted: false,
			fatalError
		};
	} finally {
		await safeDestroyPdfHandle(handle);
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
		handle = await openPdfSourceWithTimeout(source, 2e4, "Timed out opening PDF for search");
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
			if (pageText === void 0) try {
				const { sample } = await withTimeout(extractPageSample(handle.pdfDoc, p), 12e3, `Page ${p} search read timed out`);
				pageText = sample.text;
				sharedPageTextLruCache.set(bookId, p, pageText);
			} catch {
				scannedCount++;
				await new Promise((r) => setTimeout(r, 0));
				continue;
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
				await safeSavePageTextEntries(pendingPersist);
				pendingPersist = [];
				options?.onProgress?.(Math.min(total, scannedCount), total);
				await new Promise((r) => setTimeout(r, 0));
			}
		}
		if (pendingPersist.length > 0) {
			await safeSavePageTextEntries(pendingPersist);
			options?.onProgress?.(Math.min(total, scannedCount), total);
		}
	} catch {} finally {
		await safeDestroyPdfHandle(handle);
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
		await safeDestroyPdfHandle(handle);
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
		blocks: totalTextWords >= 12 ? await buildReflowBlocksOffThread(positioned, [], options) : [],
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
		const shouldRenderFullPageFigure = positioned.spans.map((s) => s.str.trim()).filter(Boolean).join(" ").split(/\s+/).filter(Boolean).length < 12;
		const analyzed = await analyzeVisualLayoutOffThread({
			page: positioned,
			rasterRects,
			vectorPrimitives,
			skipVisualRegions: shouldRenderFullPageFigure
		});
		shadedBoxes = analyzed.shadedBoxes;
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
		}] : analyzed.visualRegions;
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
		blocks: await buildReflowBlocksOffThread(positioned, figures, {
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
export { pdfTopYToFraction as A, openPdfSourceWithTimeout as C, inferAbbreviationMatchCase as D, createBookAbbreviationId as E, projectPdfLinkRectToViewport as M, pushJumpHistory as N, mergeBookAbbreviationEntries as O, resolveNamedAction as P, openPdfDocumentFromSafUri as S, safeDestroyPdfHandle as T, extractBookAbbreviationsOffline as _, deepScanPdfStructure as a, SafRangeTransport as b, extractPdfPageReflowContent as c, indexBookFullTextOffline as d, persistPassivePageIndex as f, searchPdfBookTextPages as g, renderPdfPageRegionDataUrl as h, deepScanOpenPdfStructure as i, popJumpHistory as j, parseAbbreviationPageRangeInput as k, extractPdfPageReflowTextContent as l, readPageInternalLinks as m, analyzePdfStructure as n, detectOpenPdfPageOffsetQuick as o, readEmbeddedPdfAnnotations as p, convertOutlineTree as r, detectPdfPageOffsetQuick as s, analyzeOpenPdfStructure as t, findHeadingYFraction as u, extractColumnAwarePageLines as v, safeCleanupPdfDoc as w, openPdfDocumentFromBlob as x, BlobRangeTransport as y };
