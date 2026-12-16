// src/lib/topicEngine.ts
/**
* Cleans outline/bookmark titles by stripping ASCII control characters and decoding
* byte-swapped UTF-16LE CJK-range mojibake sequences occasionally emitted by publisher PDFs.
*/
function sanitizeOutlineTitle(raw) {
	if (!raw) return "";
	const isSwappedAsciiUnit = (code) => {
		if ((code & 255) !== 0) return false;
		const hi = code >> 8;
		return hi >= 32 && hi <= 126;
	};
	let swappedCount = 0;
	let realCjkCount = 0;
	for (let i = 0; i < raw.length; i++) {
		const code = raw.charCodeAt(i);
		if (isSwappedAsciiUnit(code)) swappedCount += 1;
		else if (code >= 12288 && code <= 40959) realCjkCount += 1;
	}
	let decoded = raw;
	if (realCjkCount === 0 && (swappedCount >= 2 || swappedCount >= 1 && raw.includes("\0"))) {
		let buf = "";
		for (let i = 0; i < raw.length; i++) {
			const code = raw.charCodeAt(i);
			buf += isSwappedAsciiUnit(code) ? String.fromCharCode(code >> 8) : raw[i];
		}
		decoded = buf;
	}
	return decoded.replace(/\u0000/g, "").replace(/[\u0001-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}
function normalizeBoilerplateHeading(sanitized) {
	return sanitized.replace(/^(?:appendix\s+[a-z0-9]+|chapter\s+\d+|section\s+[ivxlcdm\d]+|\d{1,4})\s*[:.–-]\s*/i, "").replace(/\s+/g, " ").trim();
}
var FRONT_MATTER_TITLE_PATTERNS = [
	/^cover$/i,
	/half[\s-]?title/i,
	/^title(?:\s*page)?$/i,
	/copyright/i,
	/imprint/i,
	/dedication/i,
	/^(?:list\s+of\s+)?(?:contributors?|contributing\s+authors?)\b/i,
	/^founding\s+editors?\b/i,
	/editorial\s+(board|advisors?|committee)/i,
	/^preface/i,
	/^foreword/i,
	/^acknowledg(?:e)?ments?/i,
	/how\s+to\s+use\s+this/i,
	/about\s+the\s+(author|editor)/i,
	/\bcontents$/i,
	/^(table\s+of\s+)?contents?$/i,
	/^brief\s+contents?$/i,
	/^detailed\s+contents?$/i,
	/^list\s+of\s+(figures|tables|videos|boxes|abbreviations|contributors)/i,
	/^(common\s+)?abbreviations$/i,
	/expert\s*consult|ebook|inkling|access\s*code|bonus\s+content/i,
	/^blank\s*page$/i
];
var BACK_MATTER_TITLE_PATTERNS = [
	/^(selected\s+|key\s+)?references?$/i,
	/^bibliography$/i,
	/^(suggested|further|additional|recommended)\s+readings?$/i,
	/^resources$/i,
	/^(subject\s+|author\s+|drug\s+|general\s+)?index$/i,
	/^index\s+of\b/i,
	/^glossary$/i,
	/^colophon$/i,
	/^answers?\s+to\s+(review|self[- ]assessment|study)/i,
	/^credits?$/i,
	/^(online|web|digital)\s+resources?$/i,
	/^video\s+(contents?|library|list)$/i
];
var DIVIDER_TITLE_PATTERNS = [
	/^[A-Z]$/,
	/^[A-Z]\s*[–-]\s*[A-Z]$/,
	/^[A-Z]\s*[–-]\s*[A-Z]\s*:\s*[A-Z](?:\s*[–-]\s*[A-Z])?$/,
	/^drugs?\s*:\s*[A-Z](?:\s*[–-]\s*[A-Z])?$/i,
	/^section\s+[ivxlcdm\d]+$/i,
	/^part\s+[ivxlcdm\d]+$/i,
	/^volume\s+[ivxlcdm\d]+$/i,
	/^tabs?\s+index$/i
];
function isAlphaLetterDividerTitle(cleanTitle) {
	return /^[A-Z]$/.test(cleanTitle) || /^[A-Z]\s*[–-]\s*[A-Z]$/.test(cleanTitle) || /^[A-Z]\s*[–-]\s*[A-Z]\s*:\s*[A-Z](?:\s*[–-]\s*[A-Z])?$/.test(cleanTitle) || /^drugs?\s*:\s*[A-Z](?:\s*[–-]\s*[A-Z])?$/i.test(cleanTitle);
}
/**
* Classifies an outline/bookmark title to deterministically exclude front-matter,
* back-matter (including per-chapter References/Resources tails), and empty A-Z/part dividers.
* Strips leading numeric labels ("004 - Preface") and appendix prefixes ("Appendix M: Abbreviations")
* before matching universal patterns.
*/
function classifyBoilerplateTitle(rawTitle) {
	const sanitized = sanitizeOutlineTitle(rawTitle);
	if (!sanitized) return "front_matter_title";
	const title = normalizeBoilerplateHeading(sanitized);
	if (/^(table\s+of\s+)?contents?$/i.test(title) || /^(brief|detailed)\s+contents?$/i.test(title) || /\bcontents$/i.test(title)) return "front_matter_toc";
	if (/^(selected\s+|key\s+)?references?$/i.test(title) || /^bibliography$/i.test(title) || /^(suggested|further|additional|recommended)\s+readings?$/i.test(title) || /^resources$/i.test(title)) return "back_matter_references";
	if (/^(subject\s+|author\s+|drug\s+|general\s+)?index$/i.test(title) || /^index\s+of\b/i.test(title)) return "back_matter_index";
	for (const rx of FRONT_MATTER_TITLE_PATTERNS) if (rx.test(title)) return "front_matter_title";
	for (const rx of BACK_MATTER_TITLE_PATTERNS) if (rx.test(title)) return "back_matter_title";
	for (const rx of DIVIDER_TITLE_PATTERNS) if (rx.test(sanitized) || rx.test(title)) return "divider_or_wrapper";
	return null;
}
/**
* Returns true if a sparse (<18 word) single-page text sample looks like an
* all-caps or Section/Part splash divider (e.g. "SECTION I\nVENTILATION AND AIRWAY").
*/
function isSectionSplashPageSample(sample) {
	const text = sample.text.trim();
	if (!text) return false;
	const wordCount = sample.wordCount > 0 ? sample.wordCount : text.split(/\s+/).filter(Boolean).length;
	if (wordCount <= 0 || wordCount >= 18) return false;
	const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
	if (lines.length === 0 || lines.length > 6) return false;
	if (/^(?:section|part|unit|module|volume)\s+[ivxlcdm\d]+\b/i.test(lines[0])) return true;
	const letters = text.match(/[A-Za-z]/g) ?? [];
	if (letters.length < 4) return false;
	return letters.filter((ch) => ch >= "A" && ch <= "Z").length / letters.length >= .8 && !/[.!?]\s+[a-z]/.test(text);
}
/**
* Content-layout classifier for catching unbookmarked or mislabeled Preface,
* TOC, mid-book per-chapter Reference, Index, and section-splash divider pages
* using structural text signatures.
*/
function classifyPageLayout(sample, totalPages) {
	const text = sample.text.trim();
	const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
	if (lines.length === 0) return sample.pageNumber <= Math.max(3, Math.floor(totalPages * .08)) ? "front_matter_low_prose" : null;
	const head = lines.slice(0, 5).join(" ");
	const isFrontZone = sample.pageNumber <= Math.max(8, Math.ceil(totalPages * .14));
	const isBackZone = sample.pageNumber >= Math.max(2, Math.floor(totalPages * .78));
	if (isFrontZone && /\b(table of contents|contents|preface|foreword|contributors|contributing authors|acknowledg(?:e)?ments)\b/i.test(head)) return /\bcontents\b/i.test(head) ? "front_matter_toc" : "front_matter_title";
	if (isFrontZone && /\b(isbn|all rights reserved|library of congress|published by|elsevier|wolters kluwer|mcgraw-hill|copyright\s*©?)\b/i.test(text)) return "front_matter_title";
	if (isFrontZone && lines.length >= 4) {
		if (lines.filter((l) => /\.{3,}\s*\d+\s*$/.test(l) || /\s+\d{1,4}\s*$/.test(l)).length / lines.length >= .45) return "front_matter_toc";
	}
	const refHeadingAny = /\b(references|bibliography|suggested readings?|further readings?)\b/i.test(head) || lines.some((l) => /^(?:selected\s+|key\s+)?(?:references|bibliography|suggested\s+readings?|further\s+readings?)\s*$/i.test(l));
	const numberedJournalCitations = lines.filter((l) => /^\d{1,3}\.\s+[A-Z].*(?:19|20)\d{2}\s*[;:]/.test(l)).length;
	const citationLines = lines.filter((l) => /^\d{1,3}\.\s+[A-Z]/.test(l) || /\bet\s+al\.?\b/i.test(l) || /\b(19|20)\d{2}\s*[;:]\s*\d+/.test(l) || /\bdoi:\s*10\./i.test(l)).length;
	if (numberedJournalCitations >= 3) return "back_matter_references";
	if (refHeadingAny && citationLines >= 2 && citationLines / lines.length >= .25) return "back_matter_references";
	if (isBackZone && lines.length >= 5) {
		const indexHeading = /\b(subject\s+)?index\b/i.test(head);
		const indexLikeLines = lines.filter((l) => /,\s*\d{1,4}(\s*[–-]\s*\d{1,4})?[tfb]?(\s*,\s*\d{1,4}(\s*[–-]\s*\d{1,4})?[tfb]?)*\s*$/.test(l) || /\bsee\s+also\b/i.test(l)).length;
		if (indexHeading || indexLikeLines / lines.length >= .35) return "back_matter_index";
	}
	if (isBackZone && lines.length >= 4) {
		if (refHeadingAny || citationLines / lines.length >= .4) return "back_matter_references";
	}
	if (isSectionSplashPageSample(sample)) return "divider_or_wrapper";
	if (sample.pageNumber <= Math.max(3, Math.floor(totalPages * .06)) && sample.wordCount < 55) return "front_matter_low_prose";
	return null;
}
var ROMAN_NUMERAL_RX = /^(?=[ivxlcdm]+$)[ivxlcdm]{1,7}$/i;
function isActiveStudyTopic(topic) {
	return !topic.excluded && !topic.isContainerNode;
}
function isBareNumberedWrapperTitle(cleanTitle) {
	if (!cleanTitle) return false;
	return /^\d{1,4}\.?$/.test(cleanTitle) || /^(?:chapter|section|part|unit|module|appendix|volume)\s+[ivxlcdm\d]+[.:]?$/i.test(cleanTitle);
}
function isUnlabeledNumericOrRomanTitle(rawTitle) {
	const cleanTitle = sanitizeOutlineTitle(rawTitle).replace(/\.+$/, "").trim();
	if (!cleanTitle) return true;
	if (ROMAN_NUMERAL_RX.test(cleanTitle)) {
		if (cleanTitle.length === 1 && cleanTitle === cleanTitle.toUpperCase()) return false;
		return true;
	}
	return /^(?:(?:chapter|section|part|unit|module|appendix|volume)\s+)?[ivxlcdm\d]{1,4}[.:]?$/i.test(cleanTitle);
}
function extractProminentHeadingFromPageSample(sample, bareTitle) {
	if (!sample?.text) return null;
	const bareNormalized = bareTitle ? sanitizeOutlineTitle(bareTitle).toLowerCase().replace(/[.:]+$/, "").trim() : "";
	const lines = sample.text.split(/\r?\n/).map((l) => sanitizeOutlineTitle(l)).filter((l) => l.length > 0).slice(0, 12);
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (line.length < 3 || line.length > 100) continue;
		if (/^\d{1,4}[.:]?$/.test(line)) continue;
		if (ROMAN_NUMERAL_RX.test(line.replace(/\.+$/, ""))) continue;
		if (!/[A-Za-z]{2,}/.test(line)) continue;
		if (bareNormalized && line.toLowerCase().replace(/[.:]+$/, "").trim() === bareNormalized) continue;
		if (classifyBoilerplateTitle(line)) continue;
		if (/\b(?:copyright|all rights reserved|isbn|chapter\s+\d+\s+continued)\b/i.test(line)) continue;
		if (line.length > 68 && /[.!?]$/.test(line)) continue;
		if (/^(?:chapter|section|part|unit|module|appendix)\s+[ivxlcdm\d]+[.:]?$/i.test(line) && i + 1 < lines.length) {
			const next = lines[i + 1];
			if (next.length >= 3 && next.length <= 95 && /[A-Za-z]{2,}/.test(next) && !classifyBoilerplateTitle(next)) return next;
			continue;
		}
		return line;
	}
	return null;
}
function formatBareNumberedParentTitle(parentTitle, childTitle) {
	const cleanParent = sanitizeOutlineTitle(parentTitle).replace(/[.:]+$/, "").trim();
	const cleanChild = sanitizeOutlineTitle(childTitle);
	if (!cleanParent) return cleanChild;
	if (!cleanChild) return cleanParent;
	if (cleanChild.toLowerCase().startsWith(cleanParent.toLowerCase())) return cleanChild;
	return `${cleanParent} · ${cleanChild}`;
}
function isFrontMatterRomanStubTitle(cleanTitle, pageNumber, totalPages) {
	const normalized = cleanTitle.replace(/\.+$/, "").trim();
	if (!normalized || !ROMAN_NUMERAL_RX.test(normalized)) return false;
	if (normalized.length === 1 && normalized === normalized.toUpperCase()) return false;
	const frontLimit = Math.max(45, Math.ceil(totalPages * .18));
	return pageNumber >= 1 && pageNumber <= frontLimit;
}
function filterValidRawOutlineNodes(nodes, totalPages) {
	const out = [];
	for (const node of nodes) {
		const cleanTitle = sanitizeOutlineTitle(node.title);
		const validChildren = filterValidRawOutlineNodes(node.children ?? [], totalPages);
		if (!(Number.isFinite(node.pageNumber) && node.pageNumber >= 1 && node.pageNumber <= totalPages) || !cleanTitle) {
			if (validChildren.length > 0) out.push(...validChildren);
			continue;
		}
		out.push({
			title: cleanTitle,
			pageNumber: Math.round(node.pageNumber),
			children: validChildren
		});
	}
	return out;
}
function findFirstDescriptiveChildTitle(nodes) {
	for (const child of nodes) {
		const clean = sanitizeOutlineTitle(child.title);
		if (!clean) continue;
		const nested = findFirstDescriptiveChildTitle(child.children ?? []);
		if (!isBareNumberedWrapperTitle(clean)) return clean;
		if (nested) return nested;
		return clean;
	}
	return "";
}
function normalizePage(page, totalPages) {
	return Math.max(1, Math.min(totalPages, Math.round(page)));
}
/**
* Resolves a hierarchical PDF Outline tree into a collapsible study topic tree.
* Drops invalid page-0 outline links, enriches bare numbered parents with descriptive child labels,
* quarantines boilerplate/front-matter Roman stubs, and marks wrapper containers so leaf study counts
* remain accurate.
*/
function buildTopicsFromOutline(bookId, outlineNodes, totalPages, pageSamples = /* @__PURE__ */ new Map()) {
	const validRoots = filterValidRawOutlineNodes(outlineNodes, totalPages);
	const entries = [];
	let seq = 0;
	function walk(nodes, depth, parentEndPage, parentTempId, inheritedChapter, inheritedQuarantine, ancestorTrail = []) {
		const sorted = nodes.slice().sort((a, b) => a.pageNumber - b.pageNumber);
		for (let i = 0; i < sorted.length; i++) {
			const node = sorted[i];
			const nextSibling = sorted[i + 1];
			const startPage = normalizePage(node.pageNumber, totalPages);
			const rawEnd = nextSibling ? Math.max(startPage, normalizePage(nextSibling.pageNumber, totalPages) - (nextSibling.pageNumber > node.pageNumber ? 1 : 0)) : parentEndPage;
			const endPage = Math.max(startPage, Math.min(parentEndPage, rawEnd));
			const cleanTitle = sanitizeOutlineTitle(node.title);
			const hasChildren = node.children.length > 0;
			const isAlphaLetterWrapper = isAlphaLetterDividerTitle(cleanTitle);
			if (isAlphaLetterWrapper && hasChildren && !inheritedQuarantine) {
				walk(node.children, depth, endPage, parentTempId, inheritedChapter, void 0, ancestorTrail);
				continue;
			}
			let titleReason = inheritedQuarantine ?? classifyBoilerplateTitle(cleanTitle) ?? void 0;
			if (!inheritedQuarantine && hasChildren && !isAlphaLetterWrapper && titleReason === "divider_or_wrapper") titleReason = void 0;
			const hasDescriptiveChild = hasChildren && Boolean(findFirstDescriptiveChildTitle(node.children) && !isUnlabeledNumericOrRomanTitle(findFirstDescriptiveChildTitle(node.children)));
			if (!titleReason && isFrontMatterRomanStubTitle(cleanTitle, startPage, totalPages) && !hasDescriptiveChild) titleReason = "front_matter_title";
			const shouldEmitChildren = !titleReason && hasChildren;
			let displayTitle = cleanTitle;
			if (shouldEmitChildren && isBareNumberedWrapperTitle(cleanTitle)) {
				const descriptiveChild = findFirstDescriptiveChildTitle(node.children);
				if (descriptiveChild) displayTitle = formatBareNumberedParentTitle(cleanTitle, descriptiveChild);
			} else if (!shouldEmitChildren && !titleReason && isBareNumberedWrapperTitle(cleanTitle)) {
				const extracted = extractProminentHeadingFromPageSample(pageSamples.get(startPage), cleanTitle);
				if (extracted) displayTitle = formatBareNumberedParentTitle(cleanTitle, extracted);
			}
			const tempId = `node_${++seq}`;
			entries.push({
				tempId,
				parentTempId,
				title: displayTitle,
				chapterTitle: inheritedChapter,
				contextBreadcrumb: ancestorTrail.length > 0 ? ancestorTrail : void 0,
				startPage,
				endPage,
				depth,
				hasChildren: shouldEmitChildren,
				isContainerNode: shouldEmitChildren,
				quarantineReason: titleReason
			});
			if (shouldEmitChildren) walk(node.children, depth + 1, endPage, tempId, displayTitle, void 0, [...ancestorTrail, displayTitle]);
		}
	}
	walk(validRoots, 0, totalPages, void 0, void 0, void 0, []);
	const tempToId = /* @__PURE__ */ new Map();
	entries.forEach((entry, idx) => {
		tempToId.set(entry.tempId, `${bookId}_t_${idx + 1}`);
	});
	const topics = entries.map((entry, idx) => {
		const pageCount = Math.max(1, entry.endPage - entry.startPage + 1);
		let reason = entry.quarantineReason;
		if (!reason && !entry.isContainerNode) {
			const sample = pageSamples.get(entry.startPage);
			if (sample) {
				reason = classifyPageLayout(sample, totalPages) ?? void 0;
				if (!reason && pageCount === 1 && isSectionSplashPageSample(sample)) reason = "divider_or_wrapper";
			}
		}
		const id = `${bookId}_t_${idx + 1}`;
		const parentId = entry.parentTempId ? tempToId.get(entry.parentTempId) : void 0;
		return {
			id,
			bookId,
			title: entry.title,
			chapterTitle: entry.chapterTitle,
			...entry.contextBreadcrumb && entry.contextBreadcrumb.length > 0 ? { contextBreadcrumb: entry.contextBreadcrumb } : {},
			...parentId ? { parentId } : {},
			...entry.hasChildren ? { hasChildren: true } : {},
			...entry.isContainerNode ? { isContainerNode: true } : {},
			startPage: entry.startPage,
			endPage: entry.endPage,
			pageCount,
			depth: entry.depth,
			excluded: Boolean(reason),
			quarantineReason: reason,
			status: "unread",
			readCount: 0
		};
	});
	const childrenByParent = /* @__PURE__ */ new Map();
	for (const t of topics) if (t.parentId) {
		const list = childrenByParent.get(t.parentId);
		if (list) list.push(t);
		else childrenByParent.set(t.parentId, [t]);
	}
	for (let i = topics.length - 1; i >= 0; i--) {
		const t = topics[i];
		if (!t.isContainerNode) continue;
		const children = childrenByParent.get(t.id) ?? [];
		if (children.length > 0 && children.every((c) => c.excluded)) {
			t.excluded = true;
			t.quarantineReason = t.quarantineReason ?? children[0].quarantineReason ?? "front_matter_title";
		}
	}
	const active = topics.filter(isActiveStudyTopic);
	const nonExcluded = active.length > 0 ? active : topics.filter((t) => !t.excluded);
	return {
		topics,
		coreStartPage: nonExcluded.length > 0 ? Math.min(...nonExcluded.map((t) => t.startPage)) : 1,
		coreEndPage: nonExcluded.length > 0 ? Math.max(...nonExcluded.map((t) => t.endPage)) : totalPages,
		detectionMethod: "outline"
	};
}
/**
* Honest fallback for pure image-scanned PDFs that have neither bookmarks nor a text layer.
* Quarantines conservative front/back margins and creates clean, labeled reading blocks
* that the user can refine via the Core Page Range inspector.
*/
function buildScannedFallbackTopics(bookId, totalPages, pageSamples = /* @__PURE__ */ new Map()) {
	const frontEnd = totalPages >= 20 ? Math.min(12, Math.floor(totalPages * .05)) : 0;
	const backStart = totalPages >= 20 ? Math.max(frontEnd + 1, Math.ceil(totalPages * .92)) : totalPages + 1;
	const topics = [];
	let idx = 1;
	if (frontEnd >= 1) topics.push({
		id: `${bookId}_s_${idx++}`,
		bookId,
		title: `Front Matter (pp. 1–${frontEnd})`,
		startPage: 1,
		endPage: frontEnd,
		pageCount: frontEnd,
		depth: 0,
		excluded: true,
		quarantineReason: "front_matter_low_prose",
		status: "unread",
		readCount: 0
	});
	const chunkSize = totalPages > 120 ? 10 : Math.max(3, Math.min(8, Math.ceil(totalPages / 6)));
	const coreStart = frontEnd + 1;
	const coreEnd = Math.min(totalPages, backStart - 1);
	for (let p = coreStart; p <= coreEnd; p += chunkSize) {
		const end = Math.min(coreEnd, p + chunkSize - 1);
		const sample = pageSamples.get(p);
		const layoutReason = sample ? classifyPageLayout(sample, totalPages) : void 0;
		topics.push({
			id: `${bookId}_s_${idx++}`,
			bookId,
			title: `Reading Section · Pages ${p}–${end}`,
			startPage: p,
			endPage: end,
			pageCount: end - p + 1,
			depth: 0,
			excluded: Boolean(layoutReason),
			quarantineReason: layoutReason ?? void 0,
			status: "unread",
			readCount: 0
		});
	}
	if (backStart <= totalPages) topics.push({
		id: `${bookId}_s_${idx++}`,
		bookId,
		title: `Back Matter / Index (pp. ${backStart}–${totalPages})`,
		startPage: backStart,
		endPage: totalPages,
		pageCount: totalPages - backStart + 1,
		depth: 0,
		excluded: true,
		quarantineReason: "back_matter_index",
		status: "unread",
		readCount: 0
	});
	return {
		topics,
		coreStartPage: coreStart,
		coreEndPage: coreEnd,
		detectionMethod: "scanned_fallback"
	};
}
/**
* Applies a user-adjusted Core Page Range to a textbook, automatically excluding
* any topic outside [coreStartPage, coreEndPage].
*/
function applyCorePageRange(book, coreStartPage, coreEndPage) {
	const safeStart = Math.max(1, Math.min(book.totalPages, coreStartPage));
	const safeEnd = Math.max(safeStart, Math.min(book.totalPages, coreEndPage));
	const topics = book.topics.map((topic) => {
		if (topic.isContainerNode) return topic;
		if (topic.startPage < safeStart) return {
			...topic,
			excluded: true,
			quarantineReason: topic.quarantineReason ?? "front_matter_title"
		};
		if (topic.startPage > safeEnd) return {
			...topic,
			excluded: true,
			quarantineReason: topic.quarantineReason ?? "back_matter_index"
		};
		if (topic.quarantineReason === "user_excluded") return topic;
		return {
			...topic,
			excluded: false,
			quarantineReason: void 0
		};
	});
	const childrenByParent = /* @__PURE__ */ new Map();
	for (const t of topics) if (t.parentId) {
		const list = childrenByParent.get(t.parentId);
		if (list) list.push(t);
		else childrenByParent.set(t.parentId, [t]);
	}
	for (let i = topics.length - 1; i >= 0; i--) {
		const t = topics[i];
		if (!t.isContainerNode) continue;
		const children = childrenByParent.get(t.id) ?? [];
		if (children.length > 0) {
			const allExcluded = children.every((c) => c.excluded);
			topics[i] = allExcluded ? {
				...t,
				excluded: true,
				quarantineReason: t.quarantineReason ?? children[0].quarantineReason ?? "front_matter_title"
			} : {
				...t,
				excluded: false,
				quarantineReason: void 0
			};
		} else if (t.startPage < safeStart || t.startPage > safeEnd) topics[i] = {
			...t,
			excluded: true,
			quarantineReason: t.quarantineReason ?? (t.startPage < safeStart ? "front_matter_title" : "back_matter_index")
		};
	}
	return {
		...book,
		coreStartPage: safeStart,
		coreEndPage: safeEnd,
		topics
	};
}
function mergeDetectedSections(book, detected, detectionMethod, idPrefix) {
	const valid = detected.map((sec) => {
		const startPage = normalizePage(sec.startPage, book.totalPages);
		const endPage = Math.max(startPage, normalizePage(sec.endPage, book.totalPages));
		const cleanTitle = sanitizeOutlineTitle(sec.title);
		const titleQuarantine = classifyBoilerplateTitle(cleanTitle) ?? (isFrontMatterRomanStubTitle(cleanTitle, startPage, book.totalPages) ? "front_matter_title" : isUnlabeledNumericOrRomanTitle(cleanTitle) ? "front_matter_low_prose" : null);
		const excluded = Boolean(sec.excluded || titleQuarantine);
		return {
			title: cleanTitle,
			chapterTitle: sec.chapterTitle ? sanitizeOutlineTitle(sec.chapterTitle) || void 0 : void 0,
			startPage,
			endPage,
			excluded,
			quarantineReason: excluded ? titleQuarantine ?? (startPage <= Math.ceil(book.totalPages * .15) ? "front_matter_title" : "back_matter_title") : void 0
		};
	}).filter((s) => s.title.length >= 2).sort((a, b) => a.startPage - b.startPage);
	if (valid.length === 0) return book;
	const topics = valid.map((sec, idx) => {
		const prior = book.topics.find((old) => old.startPage === sec.startPage || old.title.toLowerCase() === sec.title.toLowerCase());
		return {
			id: `${book.id}_${idPrefix}_${idx + 1}`,
			bookId: book.id,
			title: sec.title,
			chapterTitle: sec.chapterTitle,
			...sec.chapterTitle ? { contextBreadcrumb: [sec.chapterTitle] } : prior?.contextBreadcrumb ? { contextBreadcrumb: prior.contextBreadcrumb } : {},
			startPage: sec.startPage,
			endPage: sec.endPage,
			pageCount: Math.max(1, sec.endPage - sec.startPage + 1),
			depth: 0,
			excluded: sec.excluded,
			quarantineReason: sec.quarantineReason,
			status: prior?.status ?? "unread",
			confidence: prior?.confidence,
			lastReadAt: prior?.lastReadAt,
			nextDueAt: prior?.nextDueAt,
			readCount: prior?.readCount ?? 0,
			rotationTags: prior?.rotationTags,
			passages: prior?.passages,
			subSections: prior?.subSections,
			medicalContext: prior?.medicalContext,
			clinicalDensityScore: prior?.clinicalDensityScore,
			aiBrief: prior?.aiBrief,
			localExcerpt: prior?.localExcerpt
		};
	});
	const active = topics.filter((t) => !t.excluded);
	const coreStartPage = active.length > 0 ? Math.min(...active.map((t) => t.startPage)) : 1;
	const coreEndPage = active.length > 0 ? Math.max(...active.map((t) => t.endPage)) : book.totalPages;
	return {
		...book,
		detectionMethod,
		coreStartPage,
		coreEndPage,
		topics
	};
}
/**
* Merges offline Deep Scan discovered sections (printed TOC + typography headings)
* into an existing textbook while preserving study progress, cached passages, and confidence.
*/
function mergeDeepScannedTopics(book, detected) {
	return mergeDetectedSections(book, detected, "deep_scan", "ds");
}
function normalizeTopicRefreshMatchKey(rawTitle) {
	return sanitizeOutlineTitle(rawTitle).toLowerCase().replace(/^(?:appendix\s+[a-z0-9]+|chapter\s+\d+|section\s+[ivxlcdm\d]+|part\s+[ivxlcdm\d]+|\d{1,4})\s*[·:.\-–—]\s*/i, "").replace(/[^a-z0-9]+/g, " ").trim();
}
/**
* Re-applies freshly parsed outline topics onto an existing textbook non-destructively:
* - Preserves topic IDs (preferring leaf study topics), completion status, confidence,
*   read counts, spaced-resurface timestamps, rotation tags, enrichment metadata, and user_excluded marks.
* - Remaps child parentId links safely when parent container IDs are preserved or regenerated.
*/
function mergeRefreshedOutlineTopics(book, freshTopics, detectionMethod, coreStartPage, coreEndPage) {
	if (freshTopics.length === 0) return book;
	const usedOldIds = /* @__PURE__ */ new Set();
	const matchedOldByFreshIndex = /* @__PURE__ */ new Map();
	const oldKeyCache = /* @__PURE__ */ new Map();
	const getOldKey = (old) => {
		let k = oldKeyCache.get(old.id);
		if (k === void 0) {
			k = normalizeTopicRefreshMatchKey(old.title);
			oldKeyCache.set(old.id, k);
		}
		return k;
	};
	const findMatchForFresh = (fresh, isContainerPass) => {
		const freshKey = normalizeTopicRefreshMatchKey(fresh.title);
		const freshLower = sanitizeOutlineTitle(fresh.title).toLowerCase();
		const candidates = book.topics.filter((old) => !usedOldIds.has(old.id));
		if (candidates.length === 0) return void 0;
		let match = candidates.find((old) => Boolean(old.isContainerNode) === isContainerPass && sanitizeOutlineTitle(old.title).toLowerCase() === freshLower && old.startPage === fresh.startPage);
		if (match) return match;
		if (freshKey.length >= 2) {
			match = candidates.find((old) => getOldKey(old) === freshKey && old.startPage === fresh.startPage);
			if (match) return match;
		}
		if (freshKey.length >= 3) {
			match = candidates.find((old) => getOldKey(old) === freshKey && Math.abs(old.startPage - fresh.startPage) <= 4);
			if (match) return match;
			match = candidates.find((old) => getOldKey(old) === freshKey);
			if (match) return match;
		}
		if (!isContainerPass && !fresh.excluded) {
			match = candidates.find((old) => !old.isContainerNode && old.startPage === fresh.startPage && (!old.excluded || old.quarantineReason === "user_excluded"));
			if (match) return match;
		}
	};
	freshTopics.forEach((fresh, idx) => {
		if (fresh.isContainerNode) return;
		const matched = findMatchForFresh(fresh, false);
		if (matched) {
			usedOldIds.add(matched.id);
			matchedOldByFreshIndex.set(idx, matched);
		}
	});
	freshTopics.forEach((fresh, idx) => {
		if (!fresh.isContainerNode) return;
		const matched = findMatchForFresh(fresh, true);
		if (matched) {
			usedOldIds.add(matched.id);
			matchedOldByFreshIndex.set(idx, matched);
		}
	});
	const idRemap = /* @__PURE__ */ new Map();
	const usedFinalIds = /* @__PURE__ */ new Set();
	const merged = freshTopics.map((fresh, idx) => {
		const prior = matchedOldByFreshIndex.get(idx);
		let finalId = prior?.id ?? fresh.id;
		if (usedFinalIds.has(finalId)) finalId = `${book.id}_ref_${idx + 1}`;
		usedFinalIds.add(finalId);
		idRemap.set(fresh.id, finalId);
		const preserveUserExclusion = prior?.quarantineReason === "user_excluded" && prior.excluded;
		return {
			...fresh,
			id: finalId,
			bookId: book.id,
			...preserveUserExclusion ? {
				excluded: true,
				quarantineReason: "user_excluded"
			} : {},
			status: prior?.status ?? fresh.status,
			confidence: prior?.confidence ?? fresh.confidence,
			lastReadAt: prior?.lastReadAt ?? fresh.lastReadAt,
			nextDueAt: prior?.nextDueAt ?? fresh.nextDueAt,
			readCount: prior?.readCount ?? fresh.readCount,
			rotationTags: prior?.rotationTags ?? fresh.rotationTags,
			localExcerpt: prior?.localExcerpt ?? fresh.localExcerpt,
			subject: prior?.subject ?? fresh.subject,
			summary: prior?.summary ?? fresh.summary,
			keyConcepts: prior?.keyConcepts ?? fresh.keyConcepts,
			subSections: prior?.subSections ?? fresh.subSections,
			passages: prior?.passages ?? fresh.passages,
			medicalContext: prior?.medicalContext ?? fresh.medicalContext,
			clinicalDensityScore: prior?.clinicalDensityScore ?? fresh.clinicalDensityScore,
			aimedPickReason: prior?.aimedPickReason ?? fresh.aimedPickReason,
			aiBrief: prior?.aiBrief ?? fresh.aiBrief,
			aiPriorityScore: prior?.aiPriorityScore ?? fresh.aiPriorityScore,
			aiPickReason: prior?.aiPickReason ?? fresh.aiPickReason
		};
	}).map((t) => t.parentId ? {
		...t,
		parentId: idRemap.get(t.parentId) ?? t.parentId
	} : t);
	const childrenByParent = /* @__PURE__ */ new Map();
	for (const t of merged) if (t.parentId) {
		const list = childrenByParent.get(t.parentId);
		if (list) list.push(t);
		else childrenByParent.set(t.parentId, [t]);
	}
	for (let i = merged.length - 1; i >= 0; i--) {
		const t = merged[i];
		if (!t.isContainerNode) continue;
		const children = childrenByParent.get(t.id) ?? [];
		if (children.length > 0 && children.every((c) => c.excluded)) merged[i] = {
			...t,
			excluded: true,
			quarantineReason: t.quarantineReason ?? children[0].quarantineReason ?? "front_matter_title"
		};
	}
	const active = merged.filter(isActiveStudyTopic);
	const fallbackNonExcluded = active.length > 0 ? active : merged.filter((t) => !t.excluded);
	const nextCoreStart = coreStartPage ?? (fallbackNonExcluded.length > 0 ? Math.min(...fallbackNonExcluded.map((t) => t.startPage)) : book.coreStartPage);
	const nextCoreEnd = coreEndPage ?? (fallbackNonExcluded.length > 0 ? Math.max(...fallbackNonExcluded.map((t) => t.endPage)) : book.coreEndPage);
	return {
		...book,
		detectionMethod,
		coreStartPage: nextCoreStart,
		coreEndPage: nextCoreEnd,
		topics: merged
	};
}
/**
* Schedules next topic resurfacing interval based on 3-tier clinical confidence.
*/
function scheduleTopicResurface(topic, confidence, nowMs = Date.now()) {
	const daysByConfidence = {
		shaky: 3,
		solid: 14,
		mastered: 45
	};
	const multiplier = Math.min(2.5, 1 + topic.readCount * .35);
	const intervalDays = Math.round(daysByConfidence[confidence] * multiplier);
	return {
		...topic,
		status: "completed",
		confidence,
		lastReadAt: nowMs,
		nextDueAt: nowMs + intervalDays * 24 * 60 * 60 * 1e3,
		readCount: topic.readCount + 1
	};
}
/**
* Resets a completed or partially read/in-progress topic cleanly back to unread.
*/
function markTopicUnread(topic) {
	return {
		...topic,
		status: "unread",
		confidence: void 0,
		lastReadAt: void 0,
		nextDueAt: void 0,
		readCount: 0
	};
}
/**
* Returns true when a topic is completed, in progress, or has tracked reading/page activity
* that can be reset back to unread.
*/
function hasTopicReadingActivity(topic, visitedPages) {
	const rawStatus = topic.status;
	if (rawStatus === "completed" || rawStatus === "in_progress") return true;
	if (topic.readCount > 0 || topic.lastReadAt !== void 0 || topic.nextDueAt !== void 0 || topic.confidence !== void 0) return true;
	if (!visitedPages || visitedPages.length === 0) return false;
	for (let i = 0; i < visitedPages.length; i++) {
		const p = visitedPages[i];
		if (p >= topic.startPage && p <= topic.endPage) return true;
		if (p > topic.endPage) break;
	}
	return false;
}
/**
* Marks a single topic unread inside a textbook and clears visited page marks inside its span
* (unless covered by another still-completed topic).
*/
function markTopicUnreadInBook(book, topicId) {
	const target = book.topics.find((t) => t.id === topicId);
	if (!target) return book;
	const targetIds = /* @__PURE__ */ new Set([topicId]);
	if (target.isContainerNode) {
		let added = true;
		while (added) {
			added = false;
			for (const t of book.topics) if (t.parentId && targetIds.has(t.parentId) && !targetIds.has(t.id)) {
				targetIds.add(t.id);
				added = true;
			}
		}
	}
	const updatedTopics = book.topics.map((t) => targetIds.has(t.id) ? markTopicUnread(t) : t);
	const otherCompleted = updatedTopics.filter((t) => !targetIds.has(t.id) && isActiveStudyTopic(t) && t.status === "completed");
	const nextVisited = (book.visitedPages ?? []).filter((p) => {
		if (p < target.startPage || p > target.endPage) return true;
		return otherCompleted.some((other) => p >= other.startPage && p <= other.endPage);
	});
	return {
		...book,
		topics: updatedTopics,
		visitedPages: nextVisited
	};
}
/**
* Marks every topic in a textbook unread and clears visited page markers cleanly.
*/
function markAllTopicsUnreadInBook(book) {
	return {
		...book,
		topics: book.topics.map((t) => markTopicUnread(t)),
		visitedPages: []
	};
}
/**
* Explicitly marks a topic completed or resets it back to unread when toggled by the user.
*/
function toggleTopicCompleted(topic, confidence = "solid", nowMs = Date.now()) {
	if (topic.status === "completed") return markTopicUnread(topic);
	return scheduleTopicResurface(topic, confidence, nowMs);
}
/**
* FSRS-inspired lightweight spaced repetition scheduling for built-in study cards.
*/
function scheduleFsrsCard(card, rating, nowMs = Date.now()) {
	const prevStability = Math.max(.5, card.stabilityDays || 1);
	let nextDifficulty = card.difficulty || 5;
	let nextStability = prevStability;
	let reps = card.reps;
	let lapses = card.lapses;
	let intervalMs;
	let intervalLabel;
	if (rating === "again") {
		lapses += 1;
		nextDifficulty = Math.min(10, nextDifficulty + 1.1);
		nextStability = Math.max(.4, prevStability * .35);
		intervalMs = 6e5;
		intervalLabel = "10 min";
	} else if (rating === "hard") {
		reps += 1;
		nextDifficulty = Math.min(10, nextDifficulty + .45);
		nextStability = Math.max(1, prevStability * 1.25);
		const days = Math.max(1, Math.round(nextStability));
		intervalMs = days * 24 * 60 * 60 * 1e3;
		intervalLabel = `${days}d`;
	} else if (rating === "good") {
		reps += 1;
		nextDifficulty = Math.max(1, nextDifficulty - .15);
		const factor = reps === 1 ? 2.5 : Math.max(1.5, 2.6 - nextDifficulty * .12);
		nextStability = Math.max(2, prevStability * factor);
		const days = Math.max(2, Math.round(nextStability));
		intervalMs = days * 24 * 60 * 60 * 1e3;
		intervalLabel = `${days}d`;
	} else {
		reps += 1;
		nextDifficulty = Math.max(1, nextDifficulty - .65);
		const factor = reps === 1 ? 4 : Math.max(2.1, 3.4 - nextDifficulty * .12);
		nextStability = Math.max(4, prevStability * factor);
		const days = Math.max(4, Math.round(nextStability));
		intervalMs = days * 24 * 60 * 60 * 1e3;
		intervalLabel = `${days}d`;
	}
	return {
		updated: {
			...card,
			stabilityDays: Number(nextStability.toFixed(2)),
			difficulty: Number(nextDifficulty.toFixed(2)),
			reps,
			lapses,
			lastReviewedAt: nowMs,
			dueAt: nowMs + intervalMs
		},
		intervalLabel
	};
}
function previewFsrsIntervals(card, nowMs = Date.now()) {
	return {
		again: scheduleFsrsCard(card, "again", nowMs).intervalLabel,
		hard: scheduleFsrsCard(card, "hard", nowMs).intervalLabel,
		good: scheduleFsrsCard(card, "good", nowMs).intervalLabel,
		easy: scheduleFsrsCard(card, "easy", nowMs).intervalLabel
	};
}
function formatQuarantineReason(reason) {
	switch (reason) {
		case "front_matter_title": return "Front matter (Title / Preface / Copyright)";
		case "front_matter_toc": return "Table of contents";
		case "front_matter_low_prose": return "Cover / sparse front page";
		case "back_matter_references": return "References / Bibliography";
		case "back_matter_index": return "Subject index";
		case "back_matter_title": return "Back matter / Glossary";
		case "divider_or_wrapper": return "Section or A–Z divider";
		case "user_excluded": return "Excluded by you";
		default: return "Excluded";
	}
}
function formatFileSize(bytes) {
	if (bytes < 1048576) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
	return `${(bytes / 1048576).toFixed(bytes >= 0x6400000 ? 0 : 1)} MB`;
}
/**
* Records a 1-based visited PDF page into a sorted, deduplicated list.
* Returns changed: false when the page is already recorded to avoid redundant writes.
*/
function recordVisitedPage(visitedPages, pageNumber) {
	const safePage = Math.floor(pageNumber);
	const current = visitedPages ?? [];
	if (!Number.isFinite(safePage) || safePage < 1) return {
		next: current,
		changed: false
	};
	let lo = 0;
	let hi = current.length - 1;
	while (lo <= hi) {
		const mid = lo + hi >> 1;
		const val = current[mid];
		if (val === safePage) return {
			next: current,
			changed: false
		};
		if (val < safePage) lo = mid + 1;
		else hi = mid - 1;
	}
	const next = current.slice();
	next.splice(lo, 0, safePage);
	return {
		next,
		changed: true
	};
}
/**
* Merges a batch of 1-based visited pages into a sorted, deduplicated list in one pass.
* Used when flushing buffered page flips after settling or closing the reader.
*/
function recordVisitedPagesBatch(visitedPages, pages) {
	const current = visitedPages ?? [];
	const existing = new Set(current);
	const additions = [];
	for (const raw of pages) {
		const safePage = Math.floor(raw);
		if (!Number.isFinite(safePage) || safePage < 1) continue;
		if (!existing.has(safePage)) {
			existing.add(safePage);
			additions.push(safePage);
		}
	}
	if (additions.length === 0) return {
		next: current,
		changed: false
	};
	return {
		next: [...current, ...additions].sort((a, b) => a - b),
		changed: true
	};
}
/**
* Computes reading status for a single textbook topic strictly from explicit user completion.
* Scrolling through PDF pages (`visitedPages`) does not mark a topic as read or completed.
*/
function computeTopicProgress(topic, _visitedPages) {
	const totalPages = Math.max(1, topic.endPage - topic.startPage + 1);
	if (topic.status === "completed") return {
		pagesRead: totalPages,
		totalPages,
		percent: 100,
		state: "completed"
	};
	return {
		pagesRead: 0,
		totalPages,
		percent: 0,
		state: "unread"
	};
}
/**
* Computes aggregate progress across all non-excluded study topics in a textbook.
*/
function computeBookProgress(book) {
	const activeTopics = book.topics.filter(isActiveStudyTopic);
	if (activeTopics.length === 0) return {
		completedCount: 0,
		totalTopics: 0,
		overallPercent: 0
	};
	let completedCount = 0;
	let sumPercent = 0;
	for (const topic of activeTopics) {
		const progress = computeTopicProgress(topic, book.visitedPages);
		if (progress.state === "completed") completedCount += 1;
		sumPercent += progress.percent;
	}
	return {
		completedCount,
		totalTopics: activeTopics.length,
		overallPercent: Math.round(sumPercent / activeTopics.length)
	};
}
var topicPageIndexCache = /* @__PURE__ */ new WeakMap();
function getTopicPageLookupIndex(topics) {
	const cached = topicPageIndexCache.get(topics);
	if (cached) return cached;
	const byId = /* @__PURE__ */ new Map();
	const activeWithOrder = [];
	for (let i = 0; i < topics.length; i++) {
		const t = topics[i];
		byId.set(t.id, t);
		if (isActiveStudyTopic(t)) activeWithOrder.push({
			topic: t,
			order: i
		});
	}
	activeWithOrder.sort((a, b) => a.topic.startPage !== b.topic.startPage ? a.topic.startPage - b.topic.startPage : a.order - b.order);
	const activeSorted = activeWithOrder.map((x) => x.topic);
	const prefixMaxEnd = new Array(activeSorted.length);
	let maxEnd = -1e400;
	for (let i = 0; i < activeSorted.length; i++) {
		if (activeSorted[i].endPage > maxEnd) maxEnd = activeSorted[i].endPage;
		prefixMaxEnd[i] = maxEnd;
	}
	const index = {
		byId,
		activeSorted,
		prefixMaxEnd
	};
	topicPageIndexCache.set(topics, index);
	return index;
}
/**
* Finds the active study topic covering `pageNumber` in O(log N) via a WeakMap-cached
* sorted startPage + prefix-max-endPage index (eliminating linear scans on 2,600+ topic books).
* If `preferredTopicId` is provided AND still covers `pageNumber` as an active study topic,
* it is preferred in O(1).
*/
function findTopicForPage(topics, pageNumber, preferredTopicId) {
	if (topics.length === 0) return void 0;
	const index = getTopicPageLookupIndex(topics);
	if (preferredTopicId) {
		const preferred = index.byId.get(preferredTopicId);
		if (preferred && isActiveStudyTopic(preferred) && pageNumber >= preferred.startPage && pageNumber <= preferred.endPage) return preferred;
	}
	const { activeSorted, prefixMaxEnd } = index;
	if (activeSorted.length === 0) return void 0;
	let lo = 0;
	let hi = activeSorted.length - 1;
	let rightMost = -1;
	while (lo <= hi) {
		const mid = lo + hi >> 1;
		if (activeSorted[mid].startPage <= pageNumber) {
			rightMost = mid;
			lo = mid + 1;
		} else hi = mid - 1;
	}
	if (rightMost < 0 || prefixMaxEnd[rightMost] < pageNumber) return;
	let best;
	for (let i = rightMost; i >= 0; i--) {
		if (prefixMaxEnd[i] < pageNumber) break;
		const candidate = activeSorted[i];
		if (pageNumber >= candidate.startPage && pageNumber <= candidate.endPage) best = candidate;
	}
	return best;
}
/**
* Resolves the active Spaced Recall queue, any soon-due learning card (within 60 min, e.g. 10-min "Again"),
* and an optional early-review override when the user chooses to practice an upcoming learning card early.
*/
function resolveReviewQueueState(cards, nowMs, earlyReviewCardId = null) {
	const dueCards = cards.filter((c) => c.dueAt <= nowMs).sort((a, b) => a.dueAt - b.dueAt);
	let nextUpcomingCard = null;
	let soonestFuture = 1e400;
	for (const c of cards) if (c.dueAt > nowMs && c.dueAt < soonestFuture) {
		soonestFuture = c.dueAt;
		nextUpcomingCard = c;
	}
	const deltaMs = soonestFuture - nowMs;
	const nextUpcomingMinutes = nextUpcomingCard && Number.isFinite(deltaMs) && deltaMs > 0 && deltaMs <= 36e5 ? Math.max(1, Math.ceil(deltaMs / 6e4)) : null;
	if (dueCards.length > 0) return {
		dueCards,
		nextUpcomingCard: nextUpcomingMinutes !== null ? nextUpcomingCard : null,
		nextUpcomingMinutes,
		activeCard: dueCards[0],
		isEarlyReview: false
	};
	const earlyCard = earlyReviewCardId && nextUpcomingMinutes !== null ? cards.find((c) => c.id === earlyReviewCardId && c.dueAt > nowMs) ?? null : null;
	return {
		dueCards,
		nextUpcomingCard: nextUpcomingMinutes !== null ? nextUpcomingCard : null,
		nextUpcomingMinutes,
		activeCard: earlyCard,
		isEarlyReview: Boolean(earlyCard)
	};
}
function seededShuffle(items, seed) {
	const out = items.slice();
	let s = (seed ^ 0x9e3779b9) >>> 0;
	for (let i = out.length - 1; i > 0; i--) {
		s = Math.imul(s, 1664525) + 0x3c6ef35f >>> 0;
		const j = s % (i + 1);
		const tmp = out[i];
		out[i] = out[j];
		out[j] = tmp;
	}
	return out;
}
function resolveScopedBooks(books, options) {
	const sortRecency = (list) => list.slice().sort((a, b) => (b.lastOpenedAt ?? b.addedAt) - (a.lastOpenedAt ?? a.addedAt));
	if (options?.bookId) return books.filter((b) => b.id === options.bookId);
	const scopeMode = options?.scopeMode;
	const bookIds = options?.bookIds ?? null;
	if (scopeMode === "single") {
		const firstId = bookIds?.[0];
		return firstId ? books.filter((b) => b.id === firstId) : [];
	}
	if (scopeMode === "multi") {
		if (!bookIds || bookIds.length === 0) return [];
		const allowed = new Set(bookIds);
		return sortRecency(books.filter((b) => allowed.has(b.id)));
	}
	if (bookIds && bookIds.length > 0 && scopeMode !== "all") {
		const allowed = new Set(bookIds);
		return sortRecency(books.filter((b) => allowed.has(b.id)));
	}
	return sortRecency(books);
}
function matchesTopicQuery(bookTitleLower, bookSubjectsLower, topic, queryTokens) {
	if (queryTokens.length === 0) return true;
	const haystack = [
		topic.title,
		topic.chapterTitle ?? "",
		topic.subject ?? "",
		topic.summary ?? "",
		topic.keyConcepts?.join(" ") ?? "",
		topic.subSections?.map((s) => s.title).join(" ") ?? "",
		topic.contextBreadcrumb?.join(" ") ?? "",
		bookTitleLower,
		bookSubjectsLower
	].join(" ").toLowerCase();
	return queryTokens.every((tok) => haystack.includes(tok));
}
/**
* Builds the browseable cross-textbook topic feed for the Explore home screen.
* Interleaves topics across textbooks round-robin so large 2,000+ topic books never
* drown out concise handbooks. Topic completion reflects explicit user marking only.
*/
function buildExploreTopicFeed(books, options) {
	const statusFilter = options?.status ?? "all";
	const rawQuery = (options?.query ?? "").trim().toLowerCase();
	const queryTokens = rawQuery ? rawQuery.split(/\s+/).filter(Boolean) : [];
	const shuffleSeed = options?.shuffleSeed ?? 0;
	const targetBooks = resolveScopedBooks(books, options);
	const countsByStatus = {
		all: 0,
		unread: 0,
		in_progress: 0,
		completed: 0
	};
	const bucketsByBook = [];
	let totalActiveTopics = 0;
	for (const book of targetBooks) {
		const bookBucket = [];
		const bookTitleLower = book.title.toLowerCase();
		const bookSubjectsLower = (book.subjects ?? []).join(" ").toLowerCase();
		for (const topic of book.topics) {
			if (!isActiveStudyTopic(topic)) continue;
			totalActiveTopics += 1;
			if (!matchesTopicQuery(bookTitleLower, bookSubjectsLower, topic, queryTokens)) continue;
			const span = Math.max(1, topic.pageCount || topic.endPage - topic.startPage + 1);
			const isCompleted = topic.status === "completed";
			const progressPct = isCompleted ? 100 : 0;
			const derivedStatus = isCompleted ? "completed" : "unread";
			const hasActivity = hasTopicReadingActivity(topic, book.visitedPages);
			countsByStatus.all += 1;
			countsByStatus[derivedStatus] += 1;
			if (statusFilter !== "all" && derivedStatus !== statusFilter) continue;
			bookBucket.push({
				book,
				topic,
				visitedInTopic: isCompleted ? span : 0,
				progressPct,
				derivedStatus,
				hasReadingActivity: hasActivity,
				resumePage: topic.startPage
			});
		}
		if (bookBucket.length > 0) bucketsByBook.push(bookBucket);
	}
	const items = [];
	if (shuffleSeed > 0) {
		const shuffledBuckets = bucketsByBook.map((bucket, idx) => seededShuffle(bucket, shuffleSeed + (idx + 1) * 7919));
		const maxLen = shuffledBuckets.reduce((m, b) => Math.max(m, b.length), 0);
		for (let i = 0; i < maxLen; i++) {
			const roundBuckets = seededShuffle(shuffledBuckets.filter((b) => i < b.length), shuffleSeed + i * 997 + 13);
			for (const bucket of roundBuckets) items.push(bucket[i]);
		}
	} else {
		const maxLen = bucketsByBook.reduce((m, b) => Math.max(m, b.length), 0);
		for (let i = 0; i < maxLen; i++) for (const bucket of bucketsByBook) if (i < bucket.length) items.push(bucket[i]);
	}
	return {
		items,
		totalActiveTopics,
		countsByStatus
	};
}
/**
* Picks a balanced set of random topics to read across:
* 1. A single chosen textbook (`scopeMode: 'single'`)
* 2. A multi-book subset (`scopeMode: 'multi'`)
* 3. The entire library (`scopeMode: 'all'`)
*
* Uses Two-Stage Stratified Book-Fair Round-Robin so a 2,000-topic reference textbook
* gets the exact same per-book suggestion quota as a 10-topic pocket manual and never
* hijacks the random recommendations.
*/
function pickBalancedRandomTopics(books, options) {
	const count = Math.max(1, options.count ?? 6);
	const seed = options.seed && options.seed > 0 ? options.seed : 1;
	const statusFilter = options.status ?? "all";
	const rawQuery = (options.query ?? "").trim().toLowerCase();
	const queryTokens = rawQuery ? rawQuery.split(/\s+/).filter(Boolean) : [];
	const excludeKeys = options.excludeTopicKeys ?? /* @__PURE__ */ new Set();
	const targetBooks = resolveScopedBooks(books, {
		scopeMode: options.scopeMode,
		bookIds: options.bookIds
	});
	const bookQueues = [];
	let totalMatchingPool = 0;
	targetBooks.forEach((book, bookIdx) => {
		const bookTitleLower = book.title.toLowerCase();
		const bookSubjectsLower = (book.subjects ?? []).join(" ").toLowerCase();
		const freshUnread = [];
		const freshOther = [];
		const fallbackItems = [];
		for (const topic of book.topics) {
			if (!isActiveStudyTopic(topic)) continue;
			if (!matchesTopicQuery(bookTitleLower, bookSubjectsLower, topic, queryTokens)) continue;
			const isCompleted = topic.status === "completed";
			const derivedStatus = isCompleted ? "completed" : "unread";
			if (statusFilter !== "all" && derivedStatus !== statusFilter) continue;
			const span = Math.max(1, topic.pageCount || topic.endPage - topic.startPage + 1);
			const item = {
				book,
				topic,
				visitedInTopic: isCompleted ? span : 0,
				progressPct: isCompleted ? 100 : 0,
				derivedStatus,
				hasReadingActivity: hasTopicReadingActivity(topic, book.visitedPages),
				resumePage: topic.startPage
			};
			totalMatchingPool += 1;
			const key = `${book.id}:${topic.id}`;
			if (excludeKeys.has(key)) fallbackItems.push(item);
			else if (!isCompleted) freshUnread.push(item);
			else freshOther.push(item);
		}
		const orderedQueue = [
			...seededShuffle(freshUnread, seed + (bookIdx + 1) * 7919),
			...seededShuffle(freshOther, seed + (bookIdx + 1) * 4219),
			...seededShuffle(fallbackItems, seed + (bookIdx + 1) * 1993)
		];
		if (orderedQueue.length > 0) bookQueues.push(orderedQueue);
	});
	if (bookQueues.length === 0) return {
		picks: [],
		contributingBookCount: 0,
		totalMatchingPool: 0
	};
	const picks = [];
	const cursors = new Array(bookQueues.length).fill(0);
	let round = 0;
	while (picks.length < count) {
		const activeIndices = [];
		for (let i = 0; i < bookQueues.length; i++) if (cursors[i] < bookQueues[i].length) activeIndices.push(i);
		if (activeIndices.length === 0) break;
		const roundOrder = seededShuffle(activeIndices, seed + round * 3571 + 101);
		for (const qIdx of roundOrder) {
			if (picks.length >= count) break;
			const item = bookQueues[qIdx][cursors[qIdx]];
			cursors[qIdx] += 1;
			picks.push(item);
		}
		round += 1;
	}
	return {
		picks,
		contributingBookCount: bookQueues.length,
		totalMatchingPool
	};
}
export { recordVisitedPagesBatch as C, scheduleTopicResurface as D, scheduleFsrsCard as E, toggleTopicCompleted as O, recordVisitedPage as S, sanitizeOutlineTitle as T, markTopicUnreadInBook as _, classifyBoilerplateTitle as a, pickBalancedRandomTopics as b, findTopicForPage as c, hasTopicReadingActivity as d, isActiveStudyTopic as f, markAllTopicsUnreadInBook as g, isUnlabeledNumericOrRomanTitle as h, buildTopicsFromOutline as i, formatFileSize as l, isFrontMatterRomanStubTitle as m, buildExploreTopicFeed as n, computeBookProgress as o, isBareNumberedWrapperTitle as p, buildScannedFallbackTopics as r, computeTopicProgress as s, applyCorePageRange as t, formatQuarantineReason as u, mergeDeepScannedTopics as v, resolveReviewQueueState as w, previewFsrsIntervals as x, mergeRefreshedOutlineTopics as y };
