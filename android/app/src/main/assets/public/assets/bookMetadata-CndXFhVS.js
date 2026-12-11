// src/lib/bookMetadata.ts
var SUSPICIOUS_TITLE_PATTERNS = [
	/^untitled\b/i,
	/^document\s*\d*$/i,
	/^microsoft\s+word\b/i,
	/^powerpoint\b/i,
	/^adobe\s+(acrobat|indesign|photoshop)\b/i,
	/^layout\s*\d*$/i,
	/^slide\s*\d*$/i,
	/^page\s*\d*$/i,
	/^book\s*\d*$/i,
	/^cover\s*\d*$/i,
	/^scan(?:ned)?[\s_-]*\d*$/i,
	/^img[\s_-]*\d+$/i,
	/\.(pdf|docx?|pptx?|indd|qxd|tex|rtf|epub|ps|eps)$/i,
	/^(?:c:|d:|\/users\/|\/var\/|\\\\)/i,
	/^[\d\s._-]+$/,
	/^[a-f0-9]{16,}$/i,
	/^97[89][-\s\d]{10,}$/,
	/^isbn[\s:-]*[\dxX-]+$/i,
	/^[a-z0-9]{1,3}$/i
];
/**
* Turns a raw PDF filename into a readable textbook title candidate.
*/
function cleanTextbookFileName(fileName) {
	return fileName.replace(/\.pdf$/i, "").replace(/\s*\((?:z-lib\.org|libgen(?:\.[a-z]+)?|pdfdrive|annas-archive[^)]*)\)\s*/gi, " ").replace(/\s*\[(?:z-lib\.org|libgen[^\]]*|pdfdrive)\]\s*/gi, " ").replace(/[_]+/g, " ").replace(/\s+-\s+/g, " — ").replace(new RegExp("(?<=\\w)-(?=\\w)", "g"), " ").replace(/\s+/g, " ").trim() || "Untitled Textbook";
}
/**
* Detects garbled, software-generated, or generic embedded PDF /Info titles
* (e.g., "Microsoft Word - chap1.docx", "Untitled", "9780323596046", "Layout 1").
*/
function isSuspiciousEmbeddedTitle(rawTitle, fileName) {
	if (!rawTitle) return true;
	const trimmed = rawTitle.trim();
	if (trimmed.length < 3) return true;
	for (const pattern of SUSPICIOUS_TITLE_PATTERNS) if (pattern.test(trimmed)) return true;
	const letters = (trimmed.match(/[a-zA-Z]/g) ?? []).length;
	if (letters < 3 || letters / trimmed.length < .35) return true;
	if ((trimmed.match(/_/g) ?? []).length >= 3 && !trimmed.includes(" ")) return true;
	if (fileName && trimmed.toLowerCase() === fileName.trim().toLowerCase()) return true;
	return false;
}
/**
* Chooses the cleanest starting title when importing a PDF:
* prefers the embedded PDF title only when it passes quality heuristics,
* otherwise falls back to the cleaned filename.
*/
function chooseBestInitialTitle(embeddedTitle, fileName) {
	const cleanedFile = cleanTextbookFileName(fileName);
	const suspicious = isSuspiciousEmbeddedTitle(embeddedTitle, fileName);
	if (embeddedTitle && embeddedTitle.trim() && !suspicious) return {
		title: embeddedTitle.trim(),
		usedFilenameFallback: false,
		titleLooksSuspicious: false
	};
	return {
		title: cleanedFile,
		usedFilenameFallback: true,
		titleLooksSuspicious: Boolean(embeddedTitle && embeddedTitle.trim())
	};
}
/**
* Extracts a realistic 4-digit publication/copyright year from opening PDF pages.
*/
function extractCopyrightYearFromText(text) {
	if (!text) return void 0;
	const maxYear = (/* @__PURE__ */ new Date()).getFullYear() + 1;
	const contextual = text.match(/(?:copyright|©|\(c\)|published(?:\s+in)?|first\s+published|edition[^.\n]{0,24})\D{0,18}((?:19[5-9]|20[0-3])\d)\b/i);
	if (contextual) {
		const y = Number(contextual[1]);
		if (y >= 1950 && y <= maxYear) return y;
	}
}
/**
* Extracts an edition label such as "10th ed." from a title or copyright text.
*/
function extractEditionFromText(text) {
	if (!text) return void 0;
	const match = text.match(/\b(\d{1,2}(?:st|nd|rd|th))\s+ed(?:ition|\.)?\b/i);
	if (match) return `${match[1].toLowerCase()} ed.`;
}
function normalizeIsbnInput(raw) {
	const cleaned = raw.replace(/[^0-9xX]/g, "").toUpperCase();
	if (cleaned.length === 13 && /^97[89]\d{10}$/.test(cleaned)) return cleaned;
	if (cleaned.length === 10 && /^\d{9}[\dX]$/.test(cleaned)) return cleaned;
}
function parseAuthorsInput(raw) {
	if (!raw.trim()) return [];
	const parts = raw.split(/[;\n]|,\s+(?=[A-Z])|,\s*(?=[^,]{2,})|\s+&\s+|\s+and\s+/i).map((part) => part.trim()).filter((part) => part.length > 0);
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const author of parts) {
		const key = author.toLowerCase();
		if (!seen.has(key)) {
			seen.add(key);
			out.push(author);
		}
	}
	return out.slice(0, 12);
}
function formatAuthorsInput(authors) {
	if (!authors || authors.length === 0) return "";
	return authors.join(", ");
}
function formatBookEditionContext(fields) {
	const authors = fields.authors?.filter(Boolean) ?? [];
	const bits = [
		authors.length > 2 ? `${authors[0]}, ${authors[1]} et al.` : authors.length > 0 ? authors.join(", ") : null,
		fields.edition?.trim() || null,
		fields.publisher?.trim() || null,
		fields.publishYear ? String(fields.publishYear) : null
	].filter((x) => Boolean(x));
	if (bits.length > 0) return bits.join(" · ");
	if (fields.isbn?.trim()) return `ISBN ${fields.isbn.trim()}`;
}
/**
* Formats a concise, unboxed bibliographic line for Library cards and Today's Read.
*/
function formatTextbookByline(book) {
	const info = book.bookInfo;
	if (!info) return null;
	return formatBookEditionContext({
		authors: info.authors,
		edition: info.edition,
		publisher: info.publisher,
		publishYear: info.publishYear
	}) || null;
}
function buildInitialBookDraft(book, embedded) {
	const info = book.bookInfo;
	const legacyProfile = book.aiProfile;
	const initialAuthors = info?.authors && info.authors.length > 0 ? info.authors : embedded?.author ? parseAuthorsInput(embedded.author) : [];
	const initialEdition = info?.edition || extractEditionFromText(book.title) || extractEditionFromText(embedded?.title ?? "") || "";
	const initialYear = info?.publishYear ?? embedded?.detectedYear;
	const initialIsbn = info?.isbn ?? embedded?.detectedIsbn ?? "";
	const rawOverview = info?.overview || legacyProfile?.overview || embedded?.subject?.trim() || "";
	const initialOverview = /^\d+\s+active\s+sections\s+across\s+\d+\s+pages\.?$/i.test(rawOverview.trim()) ? "" : rawOverview;
	const initialScope = info?.clinicalScope || legacyProfile?.clinicalScope || book.rotationTags?.[0] || "";
	return {
		title: book.title,
		authorsText: formatAuthorsInput(initialAuthors),
		edition: initialEdition,
		publisher: info?.publisher ?? "",
		publishYearText: initialYear ? String(initialYear) : "",
		isbn: initialIsbn,
		overview: initialOverview,
		clinicalScope: initialScope,
		rotationTags: [...book.rotationTags ?? []],
		sources: [...info?.sources ?? legacyProfile?.sources ?? []]
	};
}
function applyBookDraftToMeta(book, draft, now = Date.now()) {
	const cleanTitle = draft.title.trim() || cleanTextbookFileName(book.fileName);
	const authors = parseAuthorsInput(draft.authorsText);
	const edition = draft.edition.trim() || void 0;
	const publisher = draft.publisher.trim() || void 0;
	const yearParsed = Number(draft.publishYearText.trim());
	const maxYear = new Date(now).getFullYear() + 2;
	const publishYear = Number.isInteger(yearParsed) && yearParsed >= 1900 && yearParsed <= maxYear ? yearParsed : void 0;
	const rawIsbn = draft.isbn.trim();
	const isbn = normalizeIsbnInput(rawIsbn) || rawIsbn || void 0;
	const normalizedTags = [];
	const seenTags = /* @__PURE__ */ new Set();
	for (const tag of draft.rotationTags) {
		const clean = tag.replace(/\s+/g, " ").trim();
		if (clean && !seenTags.has(clean.toLowerCase())) {
			seenTags.add(clean.toLowerCase());
			normalizedTags.push(clean);
		}
	}
	const overview = draft.overview.trim();
	const clinicalScope = draft.clinicalScope.trim() || normalizedTags[0] || book.bookInfo?.clinicalScope || "Clinical Medical Reference";
	const editionContext = formatBookEditionContext({
		authors,
		edition,
		publisher,
		publishYear,
		isbn
	});
	const nextBookInfo = Boolean(authors.length > 0 || edition || publisher || publishYear || isbn || overview || book.bookInfo) ? {
		overview: overview || book.bookInfo?.overview || `${book.topics.filter((t) => !t.excluded && !t.isContainerNode).length} active sections across ${book.totalPages} pages.`,
		edition,
		editionContext,
		clinicalScope,
		authors: authors.length > 0 ? authors : void 0,
		publisher,
		publishYear,
		isbn,
		userEdited: true,
		suggestedRotationTags: normalizedTags.length > 0 ? normalizedTags : book.bookInfo?.suggestedRotationTags ?? [],
		sources: draft.sources,
		fetchedAt: now
	} : void 0;
	return {
		...book,
		title: cleanTitle,
		rotationTags: normalizedTags.length > 0 ? normalizedTags : void 0,
		bookInfo: nextBookInfo
	};
}
export { extractCopyrightYearFromText as a, cleanTextbookFileName as i, buildInitialBookDraft as n, formatTextbookByline as o, chooseBestInitialTitle as r, isSuspiciousEmbeddedTitle as s, applyBookDraftToMeta as t };
