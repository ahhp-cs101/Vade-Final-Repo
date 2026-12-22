import { a as normalizeArabicPresentationForms, o as orderRowSpansForReading } from "./bidiText-BFFkHQ0W.js";
function buildPageTextEntryId(bookId, pageNumber) {
	return `${bookId}::${pageNumber}`;
}
/**
* Normalizes PDF ligatures, soft hyphens, zero-width spaces, and weird Unicode spaces
* so queries like "effect", "different", "flow", and "affinity" never miss indexed text.
*/
function normalizePdfIndexLigatures(raw) {
	if (!raw) return "";
	return normalizeArabicPresentationForms(raw).replace(/\uFB00/g, "ff").replace(/\uFB01/g, "fi").replace(/\uFB02/g, "fl").replace(/\uFB03/g, "ffi").replace(/\uFB04/g, "ffl").replace(/\uFB05/g, "st").replace(/\uFB06/g, "st").replace(/\u00AD/g, "").replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ");
}
/**
* De-hyphenates wrapped clinical terms across line breaks (e.g. "dantro-\nlene" -> "dantrolene",
* "hyper-\nthermia" -> "hyperthermia") while preserving real compound hyphenated terms when
* the right side starts with uppercase or a known standalone compound prefix.
*/
function normalizeIndexedPageText(rawText) {
	if (!rawText) return "";
	const rawLines = normalizePdfIndexLigatures(rawText).replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim());
	const outLines = [];
	for (let i = 0; i < rawLines.length; i++) {
		const line = rawLines[i];
		if (!line) continue;
		if (/^[.\u2024\u2026_\-–—\s]{6,}$/.test(line)) continue;
		if (outLines.length > 0) {
			const prev = outLines[outLines.length - 1];
			if (/[a-zA-Z]{2,}-$/.test(prev) && /^[a-z]{2,}/.test(line)) {
				outLines[outLines.length - 1] = prev.slice(0, -1) + line;
				continue;
			}
		}
		outLines.push(line);
	}
	return outLines.join("\n").trim();
}
function buildOrderedLinesFromSpans(spans) {
	if (spans.length === 0) return [];
	const sorted = [...spans].sort((a, b) => b.y - a.y || a.x - b.x);
	const rows = [];
	for (const sp of sorted) {
		const text = normalizePdfIndexLigatures(sp.str).trim();
		if (!text) continue;
		const h = Math.max(6, Math.min(120, Number.isFinite(sp.height) ? sp.height : 10));
		const tol = Math.max(3.5, h * .42);
		let target;
		const maxWindowGap = Math.max(tol, 52);
		for (let i = rows.length - 1; i >= 0; i--) {
			const r = rows[i];
			const dy = r.y - sp.y;
			if (dy > maxWindowGap) break;
			if (Math.abs(dy) <= Math.max(tol, r.h * .42)) {
				target = r;
				break;
			}
		}
		if (!target) {
			target = {
				y: sp.y,
				h,
				items: []
			};
			rows.push(target);
		}
		target.items.push({
			...sp,
			str: text,
			height: h
		});
	}
	rows.sort((a, b) => b.y - a.y);
	const lines = [];
	for (const row of rows) {
		const ordered = orderRowSpansForReading(row.items);
		const items = ordered.spans;
		let buf = "";
		let prevEdge = ordered.isRtl ? 1e400 : -1e400;
		for (const sp of items) {
			const effWidth = sp.width > 0 ? sp.width : sp.str.length * sp.height * .48;
			if (!buf) buf = sp.str;
			else {
				const gap = ordered.isRtl ? prevEdge - (sp.x + effWidth) : sp.x - prevEdge;
				const spaceThreshold = Math.max(1.2, sp.height * .14);
				const endsWithPunct = /[;:,.\])،؛؟]$/.test(buf) && /^[\p{L}\p{N}(]/u.test(sp.str);
				buf += (gap >= spaceThreshold || endsWithPunct && gap >= .4 ? " " : "") + sp.str;
			}
			prevEdge = ordered.isRtl ? Math.min(prevEdge, sp.x) : Math.max(prevEdge, sp.x + effWidth);
		}
		const trimmed = buf.replace(/[ \t]+/g, " ").trim();
		if (trimmed) lines.push(trimmed);
	}
	return lines;
}
/**
* Builds clean, normalized, reading-order page text from raw positioned PDF spans.
* Detects true 2-column pages via a clear central vertical gutter so left-column prose
* is indexed before right-column prose instead of scrambling words across columns.
*/
function buildCleanIndexedPageTextFromSpans(spans, pageWidth) {
	const valid = [];
	for (let i = 0; i < spans.length; i++) {
		const s = spans[i];
		if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.y)) continue;
		if (normalizePdfIndexLigatures(s.str).trim().length === 0) continue;
		valid.push({
			str: s.str,
			x: s.x,
			y: s.y,
			width: Number.isFinite(s.width) ? s.width : 0,
			height: Number.isFinite(s.height) && s.height > 0 ? s.height : 10
		});
	}
	if (valid.length === 0) return "";
	if (Number.isFinite(pageWidth) && pageWidth >= 260 && valid.length >= 14) {
		const mid = pageWidth * .5;
		const minLeftSpanEnd = pageWidth * .54;
		const maxRightSpanStart = pageWidth * .46;
		const yBuckets = /* @__PURE__ */ new Map();
		for (const sp of valid) {
			const bucket = Math.round(sp.y / 6) * 6;
			const right = sp.x + Math.max(sp.width, 4);
			const entry = yBuckets.get(bucket) ?? {
				hasLeft: false,
				hasRight: false,
				crossesCenter: false
			};
			if (sp.x < maxRightSpanStart && right > minLeftSpanEnd) entry.crossesCenter = true;
			else if (right <= mid + pageWidth * .025) entry.hasLeft = true;
			else if (sp.x >= mid - pageWidth * .025) entry.hasRight = true;
			yBuckets.set(bucket, entry);
		}
		let dualColRows = 0;
		let crossingRows = 0;
		for (const b of yBuckets.values()) if (b.crossesCenter) crossingRows++;
		else if (b.hasLeft && b.hasRight) dualColRows++;
		if (dualColRows >= 6 && dualColRows > crossingRows * 1.5) {
			const topFull = [];
			const leftCol = [];
			const rightCol = [];
			let maxY = -1e400;
			for (let i = 0; i < valid.length; i++) if (valid[i].y > maxY) maxY = valid[i].y;
			for (const sp of valid) {
				const right = sp.x + Math.max(sp.width, 4);
				if (sp.x < maxRightSpanStart && right > minLeftSpanEnd && sp.y >= maxY - 120) topFull.push(sp);
				else if (sp.x + Math.max(sp.width, 2) * .5 < mid) leftCol.push(sp);
				else rightCol.push(sp);
			}
			return normalizeIndexedPageText([
				...buildOrderedLinesFromSpans(topFull),
				...buildOrderedLinesFromSpans(leftCol),
				...buildOrderedLinesFromSpans(rightCol)
			].join("\n"));
		}
	}
	return normalizeIndexedPageText(buildOrderedLinesFromSpans(valid).join("\n"));
}
var STANDALONE_REF_HEADING_RX = /^(?:selected\s+|key\s+|recommended\s+)?(?:references|bibliography|suggested\s+readings?|further\s+readings?|works\s+cited)\s*:?\s*$/i;
var JOURNAL_CITATION_RX = /\b(?:19|20)\d{2}\s*[;:]\s*\d+(?:\s*\([^)]+\))?(?:\s*[:–-]\s*\d+)?/;
var PUBLISHER_BOOK_CITATION_RX = /(?:New York|Philadelphia|London|Cambridge|Oxford|Baltimore|Boston|Edinburgh|St\.?\s*Louis|Toronto|Chicago|Elsevier|Springer|McGraw[- ]?Hill|Lippincott|Williams\s*&\s*Wilkins|Churchill(?:\s+Livingstone)?|Saunders|Mosby|Wiley|Wolters\s+Kluwer)[^.\n]{0,90}[;:,]\s*(?:19|20)\d{2}\b/i;
var HYBRID_CLINICAL_BODY_RX = /\b(?:surgical\s+time|estimated\s+blood\s+loss|\bebl\b|mortality|morbidity|pain\s+score|age\s+range|postop(?:erative)?\s+care|an(?:a)?esthetic\s+considerations|patient\s+population(?:\s+characteristics)?|preoperative|intraoperative|postoperative|management\s+of\s+an(?:a)?esthesia|differential\s+diagnosis|physical\s+exam|pathophysiology|indications|contraindications|complications|dosage|mg\/kg|mcg\/kg)\b/i;
var NON_INDEX_TRAILING_WORD_RX = /\b(?:mg|mcg|ug|µg|ml|kg|min|hr|hrs|sec|mmhg|cmh2o|kpa|meq|mmol|iu|u|l|ph|pka|age|grade|stage|class|type|asa|mac|fio2|peep|spo2|etco2|map|hr|bp|cvp|table|fig|figure|box|chapter|section|part|step|dose|level|score|of|to|in|at|for|or|and|with|per|q|every|day|days|hours|weeks|months|years|times|approx|about|over|under|above|below|between|than|is|are|was|were|be|been|may|can|should|must|will)$/i;
function isCitationBlockText(blockText) {
	if (JOURNAL_CITATION_RX.test(blockText)) return true;
	if (PUBLISHER_BOOK_CITATION_RX.test(blockText)) return true;
	if (/\bdoi\s*:\s*10\./i.test(blockText)) return true;
	if (/\bet\s+al\./i.test(blockText) && /\b(?:19|20)\d{2}\b/.test(blockText)) return true;
	if (/\bIn:\s+[A-Z]/.test(blockText) && /\b(?:19|20)\d{2}\b/.test(blockText)) return true;
	if (/\bpp?\.\s*\d+\s*[–-]\s*\d+/.test(blockText) && /\b(?:19|20)\d{2}\b/.test(blockText)) return true;
	return false;
}
function isSubjectIndexEntryLine(line) {
	if (line.length < 5 || line.length > 78) return false;
	if (/[.!?]$/.test(line)) return false;
	if (/,\s*\d{1,4}(?:\s*[–-]\s*\d{1,4})?[ft]?(?:\s*,\s*\d{1,4}(?:\s*[–-]\s*\d{1,4})?[ft]?)+$/i.test(line) || /^[A-Za-z][A-Za-z0-9\s/-]{2,46},\s*\d{1,4}(?:\s*[–-]\s*\d{1,4})?[ft]?$/i.test(line)) return true;
	if (!/^[A-Za-z]/.test(line)) return false;
	const spaceMatch = line.match(/^([A-Za-z][A-Za-z0-9,'’()/&-]{1,56}(?:\s+[A-Za-z][A-Za-z0-9,'’()/&-]{0,28}){0,5})\s+(\d{1,4}(?:\s*[–-]\s*\d{1,4})?[ft]?(?:\s*,\s*\d{1,4}(?:\s*[–-]\s*\d{1,4})?[ft]?)*)$/i);
	if (!spaceMatch) return false;
	const prefix = spaceMatch[1].trim();
	const pagePart = spaceMatch[2].trim();
	if (prefix.length < 3 || /[=<>±%:]/.test(prefix)) return false;
	if (NON_INDEX_TRAILING_WORD_RX.test(prefix)) return false;
	if (/^(?:19|20)\d{2}$/.test(pagePart)) return false;
	if (/\b(?:is|are|was|were|should|must|causes?|reduces?|increases?|administered|recommended)\b/i.test(prefix)) return false;
	return true;
}
/**
* Heuristically identifies dense bibliography/references pages (both mid-book per-chapter
* reference tails with multi-line wrapped citations and back-of-book bibliographies) and
* subject index pages (both comma-separated and comma-free) while avoiding false positives
* on hybrid clinical/procedure pages that only have a short Suggested Readings tail.
*/
function detectReferenceOrIndexPage(text) {
	if (!text) return false;
	const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
	if (lines.length < 3) return false;
	const firstLines = lines.slice(0, 6).join(" ").toLowerCase();
	const refHeadingIdx = lines.findIndex((l) => STANDALONE_REF_HEADING_RX.test(l));
	const hasRefHeading = refHeadingIdx !== -1 || /\b(?:references|bibliography|further reading|suggested readings?|works cited|key readings?|selected readings?)\b/.test(firstLines);
	const hasIndexHeading = /^(?:subject\s+)?index\b|\bindex\s+\d+\s*$/.test(lines[0].toLowerCase()) || /\bsubject index\b/.test(firstLines);
	let numberedCitationBlocks = 0;
	let citationLineCount = 0;
	let indexEntryLineCount = 0;
	const countedAsCitationLine = /* @__PURE__ */ new Set();
	for (let i = 0; i < lines.length; i++) {
		if (!/^\d{1,3}\.\s+[A-Z]/.test(lines[i])) continue;
		let end = i + 1;
		while (end < lines.length && end - i < 5 && !/^\d{1,3}\.\s+[A-Z]/.test(lines[end]) && !STANDALONE_REF_HEADING_RX.test(lines[end])) end++;
		if (isCitationBlockText(lines.slice(i, end).join(" "))) {
			numberedCitationBlocks++;
			for (let k = i; k < end; k++) countedAsCitationLine.add(k);
			i = end - 1;
		}
	}
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (countedAsCitationLine.has(i)) citationLineCount++;
		else if (isCitationBlockText(line) || /(?:et\s+al\.|\b(?:19|20)\d{2}\s*[;:,]\s*\d+|^\d{1,3}\.\s+[A-Z][a-z]+(?:-[A-Z][a-z]+)?\s+[A-Z]{1,3}\b)/.test(line)) citationLineCount++;
		if (isSubjectIndexEntryLine(line)) indexEntryLineCount++;
	}
	const citationRatio = citationLineCount / lines.length;
	const indexRatio = indexEntryLineCount / lines.length;
	if (refHeadingIdx >= 4) {
		const preHeadingText = lines.slice(0, refHeadingIdx).join("\n");
		const preHeadingWords = preHeadingText.split(/\s+/).filter(Boolean).length;
		if ((preHeadingWords >= 55 || preHeadingWords >= 30 && HYBRID_CLINICAL_BODY_RX.test(preHeadingText)) && citationRatio < .45) return false;
	}
	if (numberedCitationBlocks >= 3) return true;
	if (lines.length < 5) return hasRefHeading && citationLineCount >= 2;
	if (hasRefHeading && (citationRatio >= .2 || numberedCitationBlocks >= 2)) return true;
	if (citationRatio >= .45 && citationLineCount >= 6) return true;
	if (hasIndexHeading && indexRatio >= .3) return true;
	if (indexRatio >= .4 && indexEntryLineCount >= 6) return true;
	return false;
}
function normalizeSearchQuery(query) {
	const normalized = normalizePdfIndexLigatures(query).replace(/\s+/g, " ").trim().toLowerCase();
	return {
		normalized,
		terms: normalized.split(" ").filter((t) => t.length >= 2)
	};
}
function matchesPageTextQuery(text, normalizedQuery, terms) {
	if (!text || normalizedQuery.length < 2) return false;
	const lower = normalizePdfIndexLigatures(text).toLowerCase();
	if (lower.includes(normalizedQuery)) return true;
	if (terms.length > 1 && terms.every((t) => lower.includes(t))) return true;
	return false;
}
/**
* Memory-bounded LRU cache for extracted PDF page text across all books.
* Enforces BOTH a maximum entry count AND a maximum total character budget
* so searching large libraries never balloons heap memory on Android tablets.
*/
var BoundedPageTextLruCache = class {
	constructor(maxEntries = 320, maxTotalChars = 16e5) {
		this.map = /* @__PURE__ */ new Map();
		this.totalChars = 0;
		this.maxEntries = Math.max(1, maxEntries);
		this.maxTotalChars = Math.max(256, maxTotalChars);
	}
	key(bookId, pageNumber) {
		return `${bookId}::${pageNumber}`;
	}
	get(bookId, pageNumber) {
		const k = this.key(bookId, pageNumber);
		const val = this.map.get(k);
		if (val === void 0) return void 0;
		this.map.delete(k);
		this.map.set(k, val);
		return val;
	}
	has(bookId, pageNumber) {
		return this.map.has(this.key(bookId, pageNumber));
	}
	set(bookId, pageNumber, text) {
		const k = this.key(bookId, pageNumber);
		const safeText = text.length > this.maxTotalChars ? text.slice(0, this.maxTotalChars) : text;
		const existing = this.map.get(k);
		if (existing !== void 0) {
			this.totalChars -= existing.length;
			this.map.delete(k);
		}
		this.map.set(k, safeText);
		this.totalChars += safeText.length;
		this.evictIfNeeded();
	}
	deleteBook(bookId) {
		const prefix = `${bookId}::`;
		for (const [k, v] of this.map.entries()) if (k.startsWith(prefix)) {
			this.totalChars -= v.length;
			this.map.delete(k);
		}
	}
	clear() {
		this.map.clear();
		this.totalChars = 0;
	}
	get size() {
		return this.map.size;
	}
	get charCount() {
		return this.totalChars;
	}
	evictIfNeeded() {
		while (this.map.size > this.maxEntries || this.totalChars > this.maxTotalChars && this.map.size > 1) {
			const oldestKey = this.map.keys().next().value;
			if (oldestKey === void 0) break;
			const oldestVal = this.map.get(oldestKey);
			this.map.delete(oldestKey);
			if (oldestVal !== void 0) this.totalChars -= oldestVal.length;
		}
	}
};
var sharedPageTextLruCache = new BoundedPageTextLruCache(320, 16e5);
/**
* Pure search over a collection of IndexedDB-persisted page text entries for a single book.
* Scans EVERY indexed page (no 180-page cap) in ascending page order.
*/
function searchPersistedBookPages(bookId, bookTitle, entries, query, maxHits = 25) {
	const { normalized, terms } = normalizeSearchQuery(query);
	if (normalized.length < 2 || entries.length === 0) return [];
	const sorted = [...entries].sort((a, b) => a.pageNumber - b.pageNumber);
	const hits = [];
	for (const entry of sorted) {
		if (hits.length >= maxHits) break;
		if (matchesPageTextQuery(entry.text, normalized, terms)) hits.push({
			bookId,
			bookTitle,
			pageNumber: entry.pageNumber,
			text: entry.text
		});
	}
	return hits;
}
/**
* Pure helper that determines which page numbers in [1..totalPages] are missing from the persistent index.
*/
function computeUnindexedPages(totalPages, indexedPageNumbers) {
	const missing = [];
	const safeTotal = Math.max(0, Math.floor(totalPages));
	for (let p = 1; p <= safeTotal; p++) if (!indexedPageNumbers.has(p)) missing.push(p);
	return missing;
}
/**
* Returns true when `pageNumber` is within the trailing 1–2 pages of a PDF
* (commonly a blank/corrupt EOF back cover that stalls indexing at e.g. 890/891 pp).
*/
function isTrailingBookPage(pageNumber, totalPages) {
	if (!Number.isFinite(pageNumber) || !Number.isFinite(totalPages) || totalPages < 2) return false;
	return pageNumber >= totalPages - 1 && pageNumber <= totalPages;
}
/**
* Creates a Clean v2 empty placeholder marker for an unextractable/blank trailing EOF page
* after retry so books reach 100% Clean v2 instead of staying permanently stuck on Partial v2.
*/
function createEmptyCleanV2PageEntry(bookId, pageNumber, nowMs = Date.now()) {
	return {
		id: buildPageTextEntryId(bookId, pageNumber),
		bookId,
		pageNumber,
		text: "",
		updatedAt: nowMs,
		indexVersion: 2
	};
}
/**
* Partitions retry-failed pages into:
*  - `trailingPlaceholders`: Clean v2 empty markers for failed trailing 1–2 EOF pages (totalPages-1..totalPages)
*  - `remainingSkippedPages`: genuine mid-book skipped pages that should still be reported to the user
*/
function resolveTrailingFailedPages(params) {
	const nowMs = params.nowMs ?? Date.now();
	const trailingPlaceholders = [];
	const remainingSkippedPages = [];
	const remainingSkippedReasons = {};
	for (const item of params.failedPages) if (isTrailingBookPage(item.pageNumber, params.totalPages)) trailingPlaceholders.push(createEmptyCleanV2PageEntry(params.bookId, item.pageNumber, nowMs));
	else {
		remainingSkippedPages.push(item.pageNumber);
		remainingSkippedReasons[item.pageNumber] = item.reason;
	}
	return {
		trailingPlaceholders,
		remainingSkippedPages,
		remainingSkippedReasons
	};
}
export { matchesPageTextQuery as a, normalizeSearchQuery as c, sharedPageTextLruCache as d, detectReferenceOrIndexPage as i, resolveTrailingFailedPages as l, buildPageTextEntryId as n, normalizeIndexedPageText as o, computeUnindexedPages as r, normalizePdfIndexLigatures as s, buildCleanIndexedPageTextFromSpans as t, searchPersistedBookPages as u };
