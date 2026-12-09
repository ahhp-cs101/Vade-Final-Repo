import { n as __exportAll } from "./rolldown-runtime-nwr4M8im.js";
import { i as getDocument, n as OPS, r as PDFDataRangeTransport, t as GlobalWorkerOptions } from "./pdfjs-vendor-CZpNmgI0.js";
import { a as buildTopicsFromOutline, i as buildTopicsFromHeadings, r as buildScannedFallbackTopics } from "./topicEngine-CNcTgj1X.js";
import { a as parseAbbreviationLines, r as isAbbreviationPageLikely, s as resolveCandidateAbbreviationPages } from "./bookAbbreviationExtractor-BGsjjUcT.js";
import { m as readPdfRangeFromNativeSaf } from "./nativeSafBridge-yTDSVMwr.js";
import { M as extractCopyrightYearFromText, P as isSuspiciousEmbeddedTitle, j as cleanTextbookFileName, w as withTimeout } from "./index-CwUbf9yT.js";
import { c as rawPdfRectToCanonical, l as rawPdfTextItemToCanonicalBox, o as rawPdfPointToCanonical, s as rawPdfQuadToCanonical } from "./pdfCoordinateTransform-Bvs0MCFC.js";
import { a as matchesPageTextQuery, c as resolveTrailingFailedPages, i as detectReferenceOrIndexPage, l as searchPersistedBookPages, n as buildPageTextEntryId, r as computeUnindexedPages, s as normalizeSearchQuery, t as buildCleanIndexedPageTextFromSpans, u as sharedPageTextLruCache } from "./searchIndexEngine-Trvq3N8d.js";
import { F as savePageTextEntries, S as getIndexedPagesForBook, b as getIndexedPageEntry } from "./vadeStorage-x_e7qZ09.js";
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
/**
* Expands Unicode typographic ligatures (ff, fi, fl, ffi, ffl, st) and non-breaking spaces
* commonly emitted by Cambridge, Elsevier, and LaTeX medical PDFs.
*/
function normalizePdfTextLigatures(raw) {
	if (!raw) return "";
	return raw.replace(/\uFB00/g, "ff").replace(/\uFB01/g, "fi").replace(/\uFB02/g, "fl").replace(/\uFB03/g, "ffi").replace(/\uFB04/g, "ffl").replace(/\uFB05/g, "st").replace(/\uFB06/g, "st").replace(/\u00A0/g, " ").replace(/\u00AD/g, "");
}
function getEffectiveSpanWidth(sp, textLen) {
	if (typeof sp.width === "number" && Number.isFinite(sp.width) && sp.width > 0) return sp.width;
	const len = textLen ?? normalizePdfTextLigatures(sp.str).trim().length;
	return Math.max(sp.fontSize * .35, len * sp.fontSize * .45);
}
function isFontBold(fontName) {
	return Boolean(fontName && /bold|black|heavy|demi|semibold|medi/i.test(fontName));
}
function isFontItalic(fontName) {
	return Boolean(fontName && /italic|oblique|slant/i.test(fontName));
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
		if (prev && Boolean(prev.bold) === Boolean(run.bold) && Boolean(prev.italic) === Boolean(run.italic)) prev.text += run.text;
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
			const isCellBreak = prevRight !== null && gap >= Math.max(18, sp.fontSize * 1.9);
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
* Detects borderless or minimal-rule multi-column clinical tables purely from positioned text spans.
* Carefully distinguishes structured tables (e.g. dosing regimens, lab reference grids) from
* ordinary 2-column textbook body prose.
*/
function detectTabularRegionsFromSpans(page) {
	const { pageWidth, pageHeight, spans } = page;
	if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 4) return [];
	const rows = groupSpansIntoRows(spans).filter((r) => {
		const yFrac = 1 - r.yAvg / pageHeight;
		return yFrac >= .055 && yFrac <= .945;
	});
	if (rows.length < 2) return [];
	const isLikelyTwoColumnProseRow = (row) => {
		if (row.cells.length !== 2) return false;
		const [c0, c1] = row.cells;
		const c0Words = c0.text.split(/\s+/).filter(Boolean).length;
		const c1Words = c1.text.split(/\s+/).filter(Boolean).length;
		const mid = pageWidth * .5;
		return c0.x1 < mid * .45 && c0.x2 > mid * .82 && c1.x1 > mid * .95 && c1.x2 > pageWidth * .8 && c0Words >= 6 && c1Words >= 6 && c0.text.length >= 36 && c1.text.length >= 36;
	};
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
		if (!firstRow || firstRow.cells.length < 2 || isLikelyTwoColumnProseRow(firstRow)) {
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
			if (cur.cells.length < 2 || isLikelyTwoColumnProseRow(cur)) break;
			const refCols = prev.cells.map((c) => c.x1);
			if (cur.cells.filter((c) => refCols.some((rx) => Math.abs(c.x1 - rx) <= 28)).length < 2 && cur.cells.length < 3) break;
			run.push(cur);
			j++;
		}
		const hasThreePlusCols = run.filter((r) => r.cells.length >= 3).length >= 2;
		const hasCompactValues = run.filter((r) => r.cells.some((c) => /\d|mg|mcg|mL|mmHg|cmH2O|%|>=|<=|IV|PO/i.test(c.text))).length >= 2;
		if (captionRow !== null && run.length >= 2 || run.length >= 3 && (hasThreePlusCols || hasCompactValues)) {
			if (!captionRow && startIdx > 0) {
				const prevRow = rows[startIdx - 1];
				const gapToCaption = prevRow.yAvg - firstRow.yAvg;
				if (gapToCaption >= 0 && gapToCaption <= 34 && TABLE_CAPTION_RE.test(prevRow.text)) captionRow = prevRow;
			}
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
/**
* Unifies raster embedded images, clustered vector diagrams/shaded tables, and
* text-detected borderless tables into clean, non-overlapping crop regions with captions.
*/
function classifyAndMergeVisualRegions(input) {
	const { page, rasterRects, vectorPrimitives } = input;
	const { pageWidth, pageHeight, spans } = page;
	if (pageWidth <= 0 || pageHeight <= 0) return [];
	const pageArea = Math.max(1, pageWidth * pageHeight);
	const rows = groupSpansIntoRows(spans);
	const usableVectors = vectorPrimitives.map((v) => ({
		...clampRect(v, pageWidth, pageHeight),
		isRule: v.isRule
	})).filter((v) => {
		const w = v.x2 - v.x1;
		const h = v.y2 - v.y1;
		if (w * h / pageArea >= .86) return false;
		const yCenterFrac = 1 - (v.y1 + v.y2) * .5 / pageHeight;
		if (h <= 3 && (yCenterFrac < .08 || yCenterFrac > .92)) return false;
		if (w < 8 && h < 8) return false;
		return true;
	});
	const clusters = [];
	for (const prim of usableVectors) {
		const touchingIndices = [];
		for (let idx = 0; idx < clusters.length; idx++) if (rectsOverlapOrNear(clusters[idx].rect, prim, 14)) touchingIndices.push(idx);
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
			suppressText: isTableCaption
		});
	}
	for (const cluster of clusters) {
		const { rect, shapeCount, ruleCount } = cluster;
		const w = rect.x2 - rect.x1;
		const h = rect.y2 - rect.y1;
		if (w < 68 || h < 46) continue;
		if (w * h / pageArea >= .86) continue;
		const insideRows = rows.filter((r) => r.xMax >= rect.x1 - 4 && r.xMin <= rect.x2 + 4 && r.yAvg >= rect.y1 - 4 && r.yAvg <= rect.y2 + 4);
		const multiColRows = insideRows.filter((r) => r.cells.length >= 2).length;
		const hasTableLabel = insideRows.some((r) => TABLE_CAPTION_RE.test(r.text)) || Boolean(findCaptionNearRect(rows, rect, "table") && TABLE_CAPTION_RE.test(findCaptionNearRect(rows, rect, "table")));
		const hasFigureLabel = insideRows.some((r) => FIGURE_CAPTION_RE.test(r.text)) || Boolean(findCaptionNearRect(rows, rect, "figure") && FIGURE_CAPTION_RE.test(findCaptionNearRect(rows, rect, "figure")));
		const isVectorTable = hasTableLabel || multiColRows >= 2 && (shapeCount >= 1 || ruleCount >= 2) || ruleCount >= 3 && insideRows.length >= 3;
		const isVectorDiagram = !isVectorTable && (hasFigureLabel || shapeCount >= 3 && h >= 72 || shapeCount + ruleCount >= 6 && h >= 72);
		if (isVectorTable) {
			const caption = findCaptionNearRect(rows, rect, "table");
			candidates.push({
				rect,
				kind: "table",
				caption,
				suppressText: true
			});
		} else if (isVectorDiagram) {
			const caption = findCaptionNearRect(rows, rect, "figure");
			candidates.push({
				rect,
				kind: "figure",
				caption,
				suppressText: true
			});
		}
	}
	const textTables = detectTabularRegionsFromSpans(page);
	for (const tbl of textTables) if (!candidates.some((c) => rectsOverlapOrNear(c.rect, tbl.rect, 8))) candidates.push({
		rect: tbl.rect,
		kind: "table",
		caption: tbl.caption ?? findCaptionNearRect(rows, tbl.rect, "table"),
		suppressText: true
	});
	const merged = [];
	for (const cand of candidates) {
		const existing = merged.find((m) => rectsOverlapOrNear(m.rect, cand.rect, 10));
		if (existing) {
			existing.rect = unionRects(existing.rect, cand.rect);
			if (cand.kind === "table") existing.kind = "table";
			if (cand.suppressText) existing.suppressText = true;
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
	})).sort((a, b) => b.rect.y2 - a.rect.y2).slice(0, 8);
}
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
		if (/[a-z]{2,}-$/.test(out) && /^[a-z]/.test(line)) out = `${out.slice(0, -1)}${line}`;
		else out = `${out} ${line}`;
	}
	return out.replace(/\s+/g, " ").trim();
}
function mergeLineRuns(lines) {
	const allRuns = [];
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (i > 0 && allRuns.length > 0) {
			const prevRun = allRuns[allRuns.length - 1];
			const nextText = line.runs[0]?.text ?? "";
			if (/[a-z]{2,}-$/.test(prevRun.text) && /^[a-z]/.test(nextText.trimStart())) prevRun.text = prevRun.text.slice(0, -1);
			else allRuns.push({ text: " " });
		}
		for (const r of line.runs) allRuns.push({ ...r });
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
	const isTinyScript = sp.fontSize <= lineBaseFont * .84 && Math.abs(sp.y - lineBaseY) >= 1.4 && trimmedClean.length <= 5;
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
function buildLinesFromSpans(spans, pageHeight, column, medianSpanFont) {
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
			const horizNear = m.xLeft >= cm.xLeft - 8 && m.xRight <= cm.xRight + 20;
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
		let totalChars = 0;
		let prevRight = null;
		const fontKeyCounts = /* @__PURE__ */ new Map();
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
			runs.push({
				text: piece,
				bold: bold || void 0,
				italic: italic || void 0
			});
			fullText += piece;
			maxFont = Math.max(maxFont, sp.fontSize);
			const trimmedLen = clean.trim().length;
			totalChars += trimmedLen;
			if (bold) boldChars += trimmedLen;
			if (italic) italicChars += trimmedLen;
			const fk = resolveSpanFontKey(sp);
			if (fk && sp.fontSize >= lineBaseFont * .85) fontKeyCounts.set(fk, (fontKeyCounts.get(fk) ?? 0) + trimmedLen);
			prevRight = sp.x + getEffectiveSpanWidth(sp, trimmedLen);
		}
		const trimmed = fullText.replace(/\s+/g, " ").trim();
		if (!trimmed) continue;
		if (DOTTED_LEADER_RE.test(trimmed)) continue;
		const xLeft = Math.min(...group.map((g) => g.x));
		const xRight = Math.max(...group.map((g) => g.x + getEffectiveSpanWidth(g)));
		const yFraction = pageHeight > 0 ? Math.max(0, Math.min(1, 1 - lineBaseY / pageHeight)) : 0;
		let dominantFontKey;
		let bestFkCount = 0;
		for (const [fk, count] of fontKeyCounts.entries()) if (count > bestFkCount) {
			bestFkCount = count;
			dominantFontKey = fk;
		}
		lines.push({
			yPdf: lineBaseY,
			yFraction,
			xLeft,
			xRight,
			fontSize: maxFont || 10,
			text: trimmed,
			runs: normalizeInlineRuns(runs),
			isBold: totalChars > 0 && boldChars / totalChars >= .65,
			isItalic: totalChars > 0 && italicChars / totalChars >= .65,
			dominantFontKey,
			column,
			spans: group
		});
	}
	return lines;
}
/**
* Gutter-based 2-column page layout detector.
* Groups spans into full-page horizontal rows first and verifies whether a genuine vertical
* whitespace gutter (>= 12-14pt) consistently separates left & right text clusters down the
* central band (42%-58% of page width). Completely immune to single-column publisher PDFs
* that fragment each line into narrow spans at ligatures (ff/fi), italics, or kerning shifts.
*/
function detectTwoColumnLayout(spans, pageWidth, pageHeight) {
	const defaultMid = pageWidth * .5;
	if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 12) return {
		isTwoColumn: false,
		gutterX: defaultMid
	};
	const rows = groupSpansIntoRows(spans).filter((r) => {
		const yFrac = 1 - r.yAvg / pageHeight;
		return yFrac >= .06 && yFrac <= .94;
	});
	if (rows.length < 6) return {
		isTwoColumn: false,
		gutterX: defaultMid
	};
	const minGutterWidth = Math.max(12, pageWidth * .022);
	const centerBandLeft = pageWidth * .42;
	const centerBandRight = pageWidth * .58;
	const gutterCenters = [];
	let gutterRowCount = 0;
	let crossingRowCount = 0;
	for (const row of rows) {
		if (row.xMax - row.xMin < pageWidth * .42) continue;
		if (row.text.split(/\s+/).filter(Boolean).length < 4) continue;
		const sorted = [...row.spans].sort((a, b) => a.x - b.x);
		let bestGutter = null;
		let runningRight = -1e400;
		let leftCharAccum = 0;
		const totalRowChars = sorted.reduce((sum, s) => sum + normalizePdfTextLigatures(s.str).trim().length, 0);
		for (let i = 0; i < sorted.length; i++) {
			const sp = sorted[i];
			const spTextLen = normalizePdfTextLigatures(sp.str).trim().length;
			const spRight = sp.x + getEffectiveSpanWidth(sp, spTextLen);
			if (i > 0 && runningRight > -1e400) {
				const gap = sp.x - runningRight;
				const gapMid = (runningRight + sp.x) * .5;
				if (gap >= minGutterWidth && gapMid >= centerBandLeft && gapMid <= centerBandRight && runningRight <= pageWidth * .56 && sp.x >= pageWidth * .44) {
					const rightChars = totalRowChars - leftCharAccum;
					if (leftCharAccum >= 10 && rightChars >= 10) {
						if (!bestGutter || gap > bestGutter.width) bestGutter = {
							mid: gapMid,
							width: gap,
							leftChars: leftCharAccum,
							rightChars
						};
					}
				}
			}
			leftCharAccum += spTextLen;
			runningRight = Math.max(runningRight, spRight);
		}
		if (bestGutter) {
			gutterRowCount++;
			gutterCenters.push(bestGutter.mid);
		} else if (row.xMin < pageWidth * .44 && row.xMax > pageWidth * .56) crossingRowCount++;
	}
	const evaluatedRows = gutterRowCount + crossingRowCount;
	if (gutterRowCount < 6 || evaluatedRows === 0) return {
		isTwoColumn: false,
		gutterX: defaultMid
	};
	const gutterShare = gutterRowCount / evaluatedRows;
	const crossingShare = crossingRowCount / evaluatedRows;
	const isTwoColumn = gutterShare >= .55 && crossingShare < .25;
	gutterCenters.sort((a, b) => a - b);
	return {
		isTwoColumn,
		gutterX: gutterCenters.length > 0 ? gutterCenters[Math.floor(gutterCenters.length * .5)] : defaultMid
	};
}
function buildOrderedLinesForPage(validSpans, pageWidth, pageHeight, options) {
	if (validSpans.length === 0) return [];
	const fullPageRows = groupSpansIntoRows(validSpans);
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
	const bodySpans = chromeSpans.size > 0 ? validSpans.filter((sp) => !chromeSpans.has(sp)) : validSpans;
	if (bodySpans.length === 0) return [];
	const medianSpanFont = computeMedianSpanFont(bodySpans);
	const layout = detectTwoColumnLayout(bodySpans, pageWidth, pageHeight);
	if (!layout.isTwoColumn) return buildLinesFromSpans(bodySpans, pageHeight, "full", medianSpanFont);
	const rows = groupSpansIntoRows(bodySpans);
	const minGutterWidth = Math.max(11, pageWidth * .018);
	const topFullSpans = [];
	const bottomFullSpans = [];
	const leftSpans = [];
	const rightSpans = [];
	const classified = [];
	for (const row of rows) {
		const sorted = [...row.spans].sort((a, b) => a.x - b.x);
		let hasGutterGap = false;
		let runRight = -1e400;
		for (let i = 0; i < sorted.length; i++) {
			const sp = sorted[i];
			const spRight = sp.x + getEffectiveSpanWidth(sp);
			if (i > 0) {
				if (sp.x - runRight >= minGutterWidth && runRight <= layout.gutterX + 12 && sp.x >= layout.gutterX - 12) {
					hasGutterGap = true;
					break;
				}
			}
			runRight = Math.max(runRight, spRight);
		}
		const crossesGutterWithoutGap = !hasGutterGap && row.xMin < layout.gutterX - pageWidth * .05 && row.xMax > layout.gutterX + pageWidth * .05;
		classified.push({
			kind: crossesGutterWithoutGap ? "full" : "split",
			yAvg: row.yAvg,
			spans: row.spans
		});
	}
	const splitRows = classified.filter((r) => r.kind === "split");
	const firstSplitY = splitRows.length > 0 ? Math.max(...splitRows.map((r) => r.yAvg)) : -1e400;
	for (const row of classified) if (row.kind === "full") {
		if (row.yAvg >= firstSplitY) topFullSpans.push(...row.spans);
		else bottomFullSpans.push(...row.spans);
	} else for (const sp of row.spans) if (sp.x + getEffectiveSpanWidth(sp) * .5 < layout.gutterX) leftSpans.push(sp);
	else rightSpans.push(sp);
	return [
		...buildLinesFromSpans(topFullSpans, pageHeight, "full", medianSpanFont),
		...buildLinesFromSpans(leftSpans, pageHeight, "left", medianSpanFont),
		...buildLinesFromSpans(rightSpans, pageHeight, "right", medianSpanFont),
		...buildLinesFromSpans(bottomFullSpans, pageHeight, "full", medianSpanFont)
	];
}
function isBulletOrNumberedList(text) {
	return /^(?:[•●▪▸◦\-–—]|\d{1,2}[.)]|[a-zA-Z][.)])\s+\S/.test(text);
}
function isCalloutPrefix(text) {
	return /^(?:key\s+points?|clinical\s+pearl|warning|caution|note|box\s+\d+|table\s+\d+|summary|pearls?)\b[:.\s-]/i.test(text);
}
/**
* Pure semantic PDF text & inline figure/table reflow engine.
* Converts positioned PDF text spans + extracted visual snapshots into clean,
* responsive, EPUB-like reading blocks in true 1-column or 2-column reading order,
* suppressing duplicated flattened prose inside cropped table/diagram regions.
*/
function buildReflowBlocksFromPositionedPage(page, figures = [], options) {
	const { pageNumber, pageWidth, pageHeight, spans } = page;
	const suppressedRects = figures.filter((f) => f.suppressText && f.pdfRect).map((f) => f.pdfRect);
	const orderedLines = buildOrderedLinesForPage(spans.filter((s) => {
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
	const bodyWidths = bodyLines.map((l) => l.xRight - l.xLeft).sort((a, b) => a - b);
	const typicalBodyWidth = bodyWidths.length > 0 ? bodyWidths[Math.floor(bodyWidths.length * .7)] : pageWidth * .65;
	const lineSteps = [];
	for (let i = 1; i < orderedLines.length; i++) {
		const a = orderedLines[i - 1];
		const b = orderedLines[i];
		if (a.column === b.column) {
			const step = a.yPdf - b.yPdf;
			if (step > 4 && step < medianFont * 2.4) lineSteps.push(step);
		}
	}
	lineSteps.sort((a, b) => a - b);
	const medianLineStep = lineSteps.length > 0 ? lineSteps[Math.floor(lineSteps.length * .5)] : medianFont * 1.25;
	const attachedCaptions = new Set(figures.map((f) => f.caption?.trim().toLowerCase()).filter((c) => Boolean(c && c.length >= 8)));
	const textBlocks = [];
	let paraBuffer = [];
	let blockSeq = 0;
	const flushParagraph = () => {
		if (paraBuffer.length === 0) return;
		const text = joinReflowLines(paraBuffer.map((l) => l.text));
		if (text && !attachedCaptions.has(text.trim().toLowerCase())) {
			const first = paraBuffer[0];
			const kind = isCalloutPrefix(text) ? "callout" : "paragraph";
			textBlocks.push({
				id: `p${pageNumber}-b${blockSeq++}`,
				pageNumber,
				kind,
				text,
				runs: mergeLineRuns(paraBuffer),
				yFraction: first.yFraction
			});
		}
		paraBuffer = [];
	};
	for (let i = 0; i < orderedLines.length; i++) {
		const line = orderedLines[i];
		if (attachedCaptions.has(line.text.trim().toLowerCase())) {
			flushParagraph();
			continue;
		}
		const ratio = line.fontSize / Math.max(6, medianFont);
		const prev = paraBuffer[paraBuffer.length - 1];
		const prevOrdered = i > 0 ? orderedLines[i - 1] : null;
		const nextOrdered = i + 1 < orderedLines.length ? orderedLines[i + 1] : null;
		const prevGap = prevOrdered && prevOrdered.column === line.column ? prevOrdered.yPdf - line.yPdf : 1e400;
		const lineWidth = line.xRight - line.xLeft;
		const wordCount = line.text.split(/\s+/).filter(Boolean).length;
		const hasDistinctSubheadingFont = Boolean(dominantBodyFontKey) && Boolean(line.dominantFontKey) && line.dominantFontKey !== dominantBodyFontKey && !line.isItalic;
		const precededByBreak = !prevOrdered || prevOrdered.column !== line.column || prevGap > medianLineStep * 1.18 || /[.?!:"”]$/.test(prevOrdered.text);
		const followedByBodyStart = Boolean(nextOrdered) && nextOrdered.column === line.column && nextOrdered.xRight - nextOrdered.xLeft >= typicalBodyWidth * .6 && /^[A-Z0-9(\[]/.test(nextOrdered.text);
		const looksLikeStandaloneSubheading = ratio >= .92 && ratio < 1.18 && line.text.length >= 3 && line.text.length <= 65 && wordCount <= 8 && lineWidth < typicalBodyWidth * .62 && /^[A-Z0-9]/.test(line.text) && !/[.,;:?!]$/.test(line.text) && precededByBreak && (hasDistinctSubheadingFont || followedByBodyStart);
		if (line.text.length <= 135 && !isBulletOrNumberedList(line.text) && (ratio >= 1.18 || line.isBold && ratio >= .95 && line.text.length <= 90 && !/[.;,]$/.test(line.text) || looksLikeStandaloneSubheading)) {
			flushParagraph();
			const headingLevel = ratio >= 1.48 ? 1 : ratio >= 1.18 ? 2 : 3;
			textBlocks.push({
				id: `p${pageNumber}-b${blockSeq++}`,
				pageNumber,
				kind: "heading",
				headingLevel,
				text: line.text,
				runs: line.runs,
				yFraction: line.yFraction
			});
			continue;
		}
		if (isBulletOrNumberedList(line.text)) {
			flushParagraph();
			const itemLines = [line];
			while (i + 1 < orderedLines.length) {
				const nxt = orderedLines[i + 1];
				const vGap = Math.abs(itemLines[itemLines.length - 1].yPdf - nxt.yPdf);
				const nxtRatio = nxt.fontSize / Math.max(6, medianFont);
				if (nxt.column === line.column && !isBulletOrNumberedList(nxt.text) && nxtRatio < 1.18 && vGap <= line.fontSize * 1.85 && nxt.xLeft >= line.xLeft - 8) {
					itemLines.push(nxt);
					i++;
				} else break;
			}
			textBlocks.push({
				id: `p${pageNumber}-b${blockSeq++}`,
				pageNumber,
				kind: "list-item",
				text: joinReflowLines(itemLines.map((l) => l.text)),
				runs: mergeLineRuns(itemLines),
				yFraction: line.yFraction
			});
			continue;
		}
		if (prev) {
			const vGap = Math.abs(prev.yPdf - line.yPdf);
			const colChanged = prev.column !== line.column;
			const largeGap = vGap > Math.max(prev.fontSize, line.fontSize) * 1.65;
			const indentBreak = line.xLeft - prev.xLeft > line.fontSize * .85 && /[.?!:"”]$/.test(prev.text);
			const prevShortLineEnded = prev.xRight - prev.xLeft < typicalBodyWidth * .72 && /[.?!:"”]$/.test(prev.text) && /^[A-Z0-9(\[]/.test(line.text);
			if (colChanged || largeGap || indentBreak || prevShortLineEnded) flushParagraph();
		}
		paraBuffer.push(line);
	}
	flushParagraph();
	if (figures.length === 0) return textBlocks;
	const figureBlocks = figures.map((fig, idx) => {
		const mediaKind = fig.kind === "table" ? "table" : "figure";
		return {
			id: `p${pageNumber}-${mediaKind}-${idx}`,
			pageNumber,
			kind: mediaKind,
			text: fig.caption || (mediaKind === "table" ? `Table on page ${pageNumber}` : `Figure on page ${pageNumber}`),
			yFraction: Math.max(0, Math.min(1, fig.yFraction)),
			figure: {
				...fig,
				kind: mediaKind
			}
		};
	});
	if (textBlocks.length === 0) return figureBlocks;
	const combined = [];
	const remainingFigs = [...figureBlocks].sort((a, b) => a.yFraction - b.yFraction);
	for (const tb of textBlocks) {
		while (remainingFigs.length > 0 && remainingFigs[0].yFraction <= tb.yFraction) combined.push(remainingFigs.shift());
		combined.push(tb);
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
	const orderedLines = buildOrderedLinesForPage(spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0), pageWidth, pageHeight);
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
* so Reading Mode renders inline marks while preserving bold/italic typography cleanly.
*/
function segmentRunsWithAnnotations(runs, annotations) {
	if (runs.length === 0) return [];
	const activeAnnots = annotations.filter((a) => (a.kind === "highlight" || a.kind === "underline" || a.kind === "note") && Boolean(a.selectedText && a.selectedText.trim().length >= 2));
	if (activeAnnots.length === 0) return runs.map((r) => ({
		text: r.text,
		bold: r.bold,
		italic: r.italic
	}));
	let fullText = "";
	const charBold = [];
	const charItalic = [];
	for (const r of runs) {
		if (!r.text) continue;
		for (let i = 0; i < r.text.length; i++) {
			fullText += r.text[i];
			charBold.push(Boolean(r.bold));
			charItalic.push(Boolean(r.italic));
		}
	}
	if (!fullText) return [];
	const lowerFull = fullText.toLowerCase();
	const { norm: normFull, toOrig } = normalizeAlphaNum(fullText);
	const charAnn = new Array(fullText.length);
	const annEndPos = /* @__PURE__ */ new Map();
	for (const ann of activeAnnots) {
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
		const ann = charAnn[i];
		const prev = segments[segments.length - 1];
		if (prev && Boolean(prev.bold) === Boolean(bold) && Boolean(prev.italic) === Boolean(italic) && prev.annotation?.id === ann?.id && !prev.showNoteIcon) prev.text += fullText[i];
		else segments.push({
			text: fullText[i],
			bold,
			italic,
			annotation: ann
		});
		if (ann && ann.noteText && ann.noteText.trim().length > 0 && annEndPos.get(ann.id) === i) segments[segments.length - 1].showNoteIcon = true;
	}
	return segments;
}
/**
* Extracts the exact sequence of visible Reflow word tokens matching `ReaderReflowView`
* so Read Aloud & Word Glow stay aligned even for prefetched or off-window Reflow pages.
*/
function extractReflowPageWordTokens(blocks) {
	const words = [];
	for (const block of blocks) {
		if ((block.kind === "figure" || block.kind === "table") && block.figure) continue;
		const fullText = (block.runs && block.runs.length > 0 ? block.runs : [{ text: block.text }]).map((r) => r.text).join("");
		if (!fullText) continue;
		const tokens = splitTextIntoWordTokens(fullText);
		for (const tok of tokens) if (!tok.isSpace) words.push({ text: tok.text });
	}
	return words;
}
// src/lib/pdfZoom.ts
var MIN_PDF_ZOOM = .75;
var PDF_ZOOM_STEP = .25;
/**
* Clamps a zoom factor cleanly into [0.75, 3.0] with 2-decimal precision.
*/
function clampPdfZoom(value) {
	if (!Number.isFinite(value)) return 1;
	return Math.round(Math.max(MIN_PDF_ZOOM, Math.min(3, value)) * 100) / 100;
}
/**
* Steps zoom in or out along predictable 25% clinical increments.
*/
function stepPdfZoom(current, direction) {
	const rawNext = current + (direction === "in" ? PDF_ZOOM_STEP : -.25);
	return clampPdfZoom(direction === "in" ? Math.ceil((rawNext - .001) / PDF_ZOOM_STEP) * PDF_ZOOM_STEP : Math.floor((rawNext + .001) / PDF_ZOOM_STEP) * PDF_ZOOM_STEP);
}
/**
* Computes both the target committed zoom factor and the relative CSS preview
* transform scale during a live 2-finger pinch gesture.
*/
function computePinchZoom(initialZoom, initialDistance, currentDistance) {
	const safeInitialZoom = clampPdfZoom(initialZoom);
	if (!Number.isFinite(initialDistance) || initialDistance <= 1 || !Number.isFinite(currentDistance) || currentDistance <= 0) return {
		targetZoom: safeInitialZoom,
		previewScale: 1
	};
	const targetZoom = clampPdfZoom(safeInitialZoom * (currentDistance / initialDistance));
	return {
		targetZoom,
		previewScale: targetZoom / safeInitialZoom
	};
}
/**
* Preserves the user's focal reading point inside the scroll container when zoom
* transitions from previousZoom to nextZoom.
*/
function computeFocalScrollPosition(params) {
	const { scrollLeft, scrollTop, focalX, focalY, previousZoom, nextZoom } = params;
	if (previousZoom <= 0 || nextZoom <= 0) return {
		scrollLeft: Math.max(0, scrollLeft),
		scrollTop: Math.max(0, scrollTop)
	};
	const scaleRatio = nextZoom / previousZoom;
	const contentFocalX = scrollLeft + focalX;
	const contentFocalY = scrollTop + focalY;
	return {
		scrollLeft: Math.max(0, Math.round(contentFocalX * scaleRatio - focalX)),
		scrollTop: Math.max(0, Math.round(contentFocalY * scaleRatio - focalY))
	};
}
/**
* Computes a safe canvas devicePixelRatio so 3x-DPI mobile screens and high zoom (up to 300%)
* never allocate huge 15–25 MB GPU textures per page on Android WebView.
* Clamps normal reading DPR to `Math.min(dpr, 2)` and active flipping/scrolling preview to `1.15`.
*/
function computeSafeCanvasDpr(viewportWidth, viewportHeight, devicePixelRatio, maxCanvasPixels = 8e6, options) {
	const ceiling = options?.preview ? 1.15 : options?.maxDpr ?? 2;
	const baseDpr = Math.max(1, Math.min(devicePixelRatio || 1, ceiling));
	const area = Math.max(1, viewportWidth * viewportHeight);
	const maxDprForBudget = Math.sqrt(maxCanvasPixels / area);
	return Math.max(1, Math.min(baseDpr, maxDprForBudget));
}
function formatZoomPercent(zoom) {
	return `${Math.round(clampPdfZoom(zoom) * 100)}%`;
}
// src/lib/pdfReaderEngine.ts
var pdfReaderEngine_exports = /* @__PURE__ */ __exportAll({
	analyzePdfStructure: () => analyzePdfStructure,
	deepScanPdfStructure: () => deepScanPdfStructure,
	indexBookFullTextOffline: () => indexBookFullTextOffline,
	searchPdfBookTextPages: () => searchPdfBookTextPages
});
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
			disableStream: true
		});
		return {
			pdfDoc: await task.promise,
			destroy: () => task.destroy()
		};
	}
	const buffer = await blob.arrayBuffer();
	const task = getDocument({ data: new Uint8Array(buffer) });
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
		disableStream: true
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
		if (typeof ref === "number") return ref + 1;
		if (ref && typeof ref === "object") return await pdfDoc.getPageIndex(ref) + 1;
		return null;
	} catch {
		return null;
	}
}
async function convertOutlineTree(pdfDoc, items) {
	const out = [];
	for (const item of items) {
		const pageNumber = await resolveOutlinePageNumber(pdfDoc, item.dest);
		const children = item.items && item.items.length > 0 ? await convertOutlineTree(pdfDoc, item.items) : [];
		const effectivePage = pageNumber ?? children[0]?.pageNumber ?? null;
		if (effectivePage !== null) out.push({
			title: item.title || "",
			pageNumber: effectivePage,
			children
		});
	}
	return out;
}
async function extractPageSample(pdfDoc, pageNumber) {
	const page = await pdfDoc.getPage(pageNumber);
	const content = await page.getTextContent();
	const lineMap = /* @__PURE__ */ new Map();
	for (const rawItem of content.items) {
		if (!("str" in rawItem)) continue;
		const str = rawItem.str.trim();
		if (!str) continue;
		const transform = rawItem.transform;
		const fontSize = Math.hypot(transform[0], transform[1]) || Math.abs(transform[3]) || 10;
		const yBucket = Math.round(transform[5] / 4) * 4;
		const existing = lineMap.get(yBucket);
		if (existing) {
			existing.texts.push(str);
			existing.maxFont = Math.max(existing.maxFont, fontSize);
		} else lineMap.set(yBucket, {
			texts: [str],
			maxFont: fontSize
		});
	}
	const orderedLines = Array.from(lineMap.entries()).sort((a, b) => b[0] - a[0]).map(([, val]) => ({
		text: val.texts.join(" ").replace(/\s+/g, " ").trim(),
		fontSize: val.maxFont
	})).filter((l) => l.text.length > 0);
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
* Analyzes an imported PDF textbook (from 10 MB to 500 MB) cleanly without
* freezing the UI or loading the entire file into RAM.
* Priority:
*  1. Real PDF Outline / Bookmark tree + targeted layout quarantine verification
*  2. Typography font-size heading detector (for bookmark-less PDFs)
*  3. Honest scanned-PDF fallback
*/
async function analyzePdfStructure(bookId, source, onProgress, fileNameHint = "") {
	onProgress?.("Opening PDF structure...");
	const { pdfDoc, destroy } = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
	try {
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
		if (rawOutline && rawOutline.length > 0) {
			const outlineNodes = await convertOutlineTree(pdfDoc, rawOutline);
			if (outlineNodes.length >= 2) {
				const pageSamples = /* @__PURE__ */ new Map();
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
				if (initialResult.topics.length > 0) {
					const coreSampleEnd = Math.min(totalPages, initialResult.coreEndPage, initialResult.coreStartPage + 3);
					const extraPages = /* @__PURE__ */ new Set();
					for (let p = initialResult.coreStartPage; p <= coreSampleEnd; p++) extraPages.add(p);
					const coreSpan = Math.max(1, initialResult.coreEndPage - initialResult.coreStartPage);
					extraPages.add(Math.min(totalPages, Math.round(initialResult.coreStartPage + coreSpan * .35)));
					extraPages.add(Math.min(totalPages, Math.round(initialResult.coreStartPage + coreSpan * .65)));
					for (const p of extraPages) if (!pageSamples.has(p)) try {
						const { sample } = await extractPageSample(pdfDoc, p);
						pageSamples.set(p, sample);
					} catch {}
					const embeddedMetadata = buildEmbeddedSummary(pageSamples);
					const sampledIndexEntries = buildSampledIndexEntries(pageSamples);
					return {
						totalPages,
						...initialResult,
						metadataTitle,
						embeddedMetadata,
						sampledIndexEntries
					};
				}
			}
		}
		onProgress?.("No bookmarks found — scanning typography for headings...");
		const maxScanPages = Math.min(totalPages, 140);
		const step = totalPages > maxScanPages ? Math.ceil(totalPages / maxScanPages) : 1;
		const pageSamples = /* @__PURE__ */ new Map();
		const allFontSizes = [];
		const scannedPages = [];
		for (let p = 1; p <= Math.min(totalPages, 6); p++) {
			const { sample, linesWithFontSize } = await extractPageSample(pdfDoc, p);
			pageSamples.set(p, sample);
			scannedPages.push({
				pageNumber: p,
				lines: linesWithFontSize
			});
			for (const l of linesWithFontSize) if (l.text.length >= 24) allFontSizes.push(l.fontSize);
		}
		for (let p = 1; p <= totalPages; p += step) {
			if (pageSamples.has(p)) continue;
			if (p % 15 === 1) onProgress?.(`Scanning headings (${Math.min(100, Math.round(p / totalPages * 100))}%)...`);
			const { sample, linesWithFontSize } = await extractPageSample(pdfDoc, p);
			pageSamples.set(p, sample);
			scannedPages.push({
				pageNumber: p,
				lines: linesWithFontSize
			});
			for (const l of linesWithFontSize) if (l.text.length >= 24) allFontSizes.push(l.fontSize);
		}
		const embeddedMetadata = buildEmbeddedSummary(pageSamples);
		const sampledIndexEntries = buildSampledIndexEntries(pageSamples);
		if (allFontSizes.length < 10) return {
			totalPages,
			...buildScannedFallbackTopics(bookId, totalPages, pageSamples),
			metadataTitle,
			embeddedMetadata,
			sampledIndexEntries
		};
		allFontSizes.sort((a, b) => a - b);
		const medianBodyFont = allFontSizes[Math.floor(allFontSizes.length * .5)] || 10;
		const candidates = [];
		for (const sp of scannedPages) for (const line of sp.lines.slice(0, 6)) {
			const ratio = line.fontSize / medianBodyFont;
			const looksLikeChapter = /^(chapter|section|unit)\s+\d+/i.test(line.text);
			if ((ratio >= 1.32 || looksLikeChapter) && line.text.length >= 4 && line.text.length <= 120) {
				candidates.push({
					title: line.text,
					pageNumber: sp.pageNumber,
					fontSizeRatio: ratio
				});
				break;
			}
		}
		return {
			totalPages,
			...buildTopicsFromHeadings(bookId, candidates, totalPages, pageSamples),
			metadataTitle,
			embeddedMetadata,
			sampledIndexEntries
		};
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
			spaceBefore: spaceBefore || void 0
		});
		pendingSpaceBefore = hasTrailingSpace;
		prevRawY = yNorm;
	}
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
/**
* Offline Deep Structure Scan: scans front pages for ISBN and representative body pages
* for typography/numbered chapter headings when a PDF lacks embedded bookmarks.
*/
async function deepScanPdfStructure(bookId, source, totalPages, onProgress) {
	let handle = null;
	try {
		onProgress?.("Scanning PDF structure for headings & ISBN…");
		handle = source instanceof Blob ? await openPdfDocumentFromBlob(source) : await openPdfDocumentFromSafUri(source.safUri, source.fileSizeBytes);
		const numPages = Math.max(1, handle.pdfDoc.numPages || totalPages);
		const frontLimit = Math.min(numPages, 10);
		let isbn;
		for (let p = 1; p <= frontLimit; p++) {
			const { sample } = await extractPageSample(handle.pdfDoc, p);
			if (!isbn) isbn = extractIsbnFromText(sample.text);
		}
		onProgress?.("Scanning typography headings…");
		const maxBodyScan = Math.min(numPages, 160);
		const step = numPages > maxBodyScan ? Math.ceil(numPages / maxBodyScan) : 1;
		const pageSamplesMap = /* @__PURE__ */ new Map();
		const allFontSizes = [];
		const scannedPages = [];
		for (let p = 1; p <= numPages; p += step) {
			if (p % 25 === 1) onProgress?.(`Scanning headings (${Math.min(100, Math.round(p / numPages * 100))}%)…`);
			const { sample, linesWithFontSize } = await extractPageSample(handle.pdfDoc, p);
			pageSamplesMap.set(p, sample);
			scannedPages.push({
				pageNumber: p,
				lines: linesWithFontSize
			});
			for (const l of linesWithFontSize) if (l.text.length >= 20) allFontSizes.push(l.fontSize);
		}
		allFontSizes.sort((a, b) => a - b);
		const medianBodyFont = allFontSizes[Math.floor(allFontSizes.length * .5)] || 10;
		const candidates = [];
		for (const sp of scannedPages) for (const line of sp.lines.slice(0, 8)) {
			const ratio = line.fontSize / medianBodyFont;
			const looksLikeChapter = /^(?:chapter|section|unit|part)\s+\d+/i.test(line.text);
			if ((ratio >= 1.24 || looksLikeChapter) && line.text.length >= 4 && line.text.length <= 125) {
				candidates.push({
					title: line.text,
					pageNumber: sp.pageNumber,
					fontSizeRatio: ratio
				});
				break;
			}
		}
		if (candidates.length >= 2) return {
			sections: buildTopicsFromHeadings(bookId, candidates, numPages, pageSamplesMap).topics.map((t) => ({
				title: t.title,
				chapterTitle: t.chapterTitle,
				startPage: t.startPage,
				endPage: t.endPage,
				excluded: t.excluded
			})),
			isbn,
			usedPrintedToc: false
		};
		return {
			sections: buildScannedFallbackTopics(bookId, numPages, pageSamplesMap).topics.map((t) => ({
				title: t.title,
				startPage: t.startPage,
				endPage: t.endPage,
				excluded: t.excluded
			})),
			isbn,
			usedPrintedToc: false
		};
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
/**
* Extracts semantic text blocks AND cropped inline figures, vector clinical diagrams,
* and high-clarity table snapshots from a PDF page for Reading Mode (Text Reflow).
*/
async function extractPdfPageReflowContent(pdfDoc, pageNumber, bookId, options) {
	const positioned = await extractPositionedPageInput(pdfDoc, pageNumber);
	const page = await pdfDoc.getPage(pageNumber);
	const baseViewport = page.getViewport({ scale: 1 });
	const figures = [];
	let hasScannedFallback = false;
	let embeddedAnnotations = [];
	if (bookId) try {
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
	try {
		const ops = await page.getOperatorList();
		const OPS$1 = OPS;
		const ctmStack = [];
		let ctm = [
			1,
			0,
			0,
			1,
			0,
			0
		];
		const rasterRects = [];
		const vectorPrimitives = [];
		for (let i = 0; i < ops.fnArray.length; i++) {
			const fn = ops.fnArray[i];
			const args = ops.argsArray[i];
			if (fn === OPS$1.save) ctmStack.push([...ctm]);
			else if (fn === OPS$1.restore) ctm = ctmStack.pop() ?? [
				1,
				0,
				0,
				1,
				0,
				0
			];
			else if (fn === OPS$1.transform && Array.isArray(args) && args.length >= 6) ctm = multiplyPdfMatrices(ctm, args);
			else if (fn === OPS$1.paintFormXObjectBegin) {
				ctmStack.push([...ctm]);
				if (Array.isArray(args?.[0]) && args[0].length >= 6) ctm = multiplyPdfMatrices(ctm, args[0]);
			} else if (fn === OPS$1.paintFormXObjectEnd) ctm = ctmStack.pop() ?? [
				1,
				0,
				0,
				1,
				0,
				0
			];
			else if (fn === OPS$1.paintImageXObject || fn === OPS$1.paintInlineImageXObject || fn === OPS$1.paintImageXObjectRepeat || fn === OPS$1.paintImageMaskXObject || fn === OPS$1.paintImageMaskXObjectGroup) {
				const rect = transformRectWithMatrix(ctm, 0, 0, 1, 1, baseViewport.width, baseViewport.height);
				if (rect.x2 - rect.x1 >= 48 && rect.y2 - rect.y1 >= 40) rasterRects.push(rect);
			} else if (fn === OPS$1.constructPath && Array.isArray(args)) {
				if ((typeof args[0] === "number" ? args[0] : null) === OPS$1.endPath) continue;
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
						const isRule = w >= 40 && h <= 3.5 || h >= 30 && w <= 3.5;
						if (isRule || w >= 14 && h >= 12) vectorPrimitives.push({
							...rect,
							isRule
						});
					}
				}
			}
		}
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
			suppressText: false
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
				caption: region.caption || (region.kind === "table" ? `Table · p. ${pageNumber}` : `Figure · p. ${pageNumber}`)
			});
		});
		else if (visualRegions.length > 0 && typeof document !== "undefined") {
			const desiredScale = shouldRenderFullPageFigure ? 1.45 : 1.85;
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
					if (sw < 36 || sh < 32) continue;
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
					const dataUrl = crop.toDataURL("image/jpeg", region.kind === "table" ? .91 : .88);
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
						caption: region.caption || (region.kind === "table" ? `Table · p. ${pageNumber}` : `Figure · p. ${pageNumber}`)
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
		blocks: buildReflowBlocksFromPositionedPage(positioned, figures, options),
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
export { pdfTopYToFraction as C, resolveNamedAction as D, pushJumpHistory as E, classifyPageMarginChromeLines as S, projectPdfLinkRectToViewport as T, stepPdfZoom as _, openPdfDocumentFromSafUri as a, matchSelectedTextToPdfRects as b, readEmbeddedPdfAnnotations as c, MIN_PDF_ZOOM as d, clampPdfZoom as f, formatZoomPercent as g, computeSafeCanvasDpr as h, openPdfDocumentFromBlob as i, readPageInternalLinks as l, computePinchZoom as m, extractPdfPageReflowContent as n, pdfReaderEngine_exports as o, computeFocalScrollPosition as p, findHeadingYFraction as r, persistPassivePageIndex as s, extractBookAbbreviationsOffline as t, renderPdfPageRegionDataUrl as u, extractReflowPageWordTokens as v, popJumpHistory as w, segmentRunsWithAnnotations as x, extractTextForPositionedRects as y };
