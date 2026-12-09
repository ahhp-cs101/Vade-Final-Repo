import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-tkdAD2fG.js";
import { C as ShieldCheck, Mt as Check, ht as Download, o as Upload, r as X, u as TriangleAlert, ut as FileCode2, vt as Copy, y as Sparkles } from "./ui-vendor-BIg7IpWZ.js";
import { i as mergeBookAbbreviationEntries, n as inferAbbreviationMatchCase, t as createBookAbbreviationId } from "./bookAbbreviationExtractor-BGsjjUcT.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { a as isNativeAndroid, s as openNativeChunkedWriteSession } from "./nativeSafBridge-yTDSVMwr.js";
import { I as useKeyboardViewport, R as useBackHandler } from "./index-CwUbf9yT.js";
import { n as useDialogFocus, t as useScrollLock } from "./scrollLock-l72molDD.js";
// src/lib/bookEnrichment.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var ENRICHMENT_SCHEMA_ID = "vade-book-enrichment/v1";
var FORBIDDEN_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function cleanStr(val, maxLen) {
	if (typeof val !== "string") return void 0;
	const cleaned = val.replace(/\s+/g, " ").trim();
	if (!cleaned) return void 0;
	return cleaned.slice(0, maxLen);
}
function cleanStrList(val, maxItems, maxItemLen) {
	if (!Array.isArray(val)) return void 0;
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const item of val) {
		const s = cleanStr(item, maxItemLen);
		if (!s) continue;
		const key = s.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(s);
		if (out.length >= maxItems) break;
	}
	return out;
}
function toPositiveInt(val) {
	if (typeof val === "number" && Number.isFinite(val)) {
		const rounded = Math.round(val);
		return rounded >= 1 ? rounded : null;
	}
	if (typeof val === "string" && /^\d+$/.test(val.trim())) {
		const n = Number.parseInt(val.trim(), 10);
		return n >= 1 ? n : null;
	}
	return null;
}
function normalizeTitleKey(title) {
	return title.toLowerCase().replace(/^(?:chapter|section|part|unit)\s+\d+(?:\.\d+)*[:.\-\s]*/i, "").replace(/[^a-z0-9]+/g, " ").trim();
}
function looksLikeRangePlaceholderBook(book) {
	if (book.detectionMethod === "scanned_fallback") return true;
	const active = book.topics.filter((t) => !t.excluded);
	if (active.length === 0) return true;
	if (active.length <= 2 && active.every((t) => /^(?:part\s+\d+|pages?\s+\d+|section\s+\d+)/i.test(t.title.trim()))) return true;
	return false;
}
function buildCompactBookSnapshot(book) {
	const trimmedTopics = book.topics.slice(0, 180).map((t) => ({
		existingTopicId: t.id,
		title: t.title,
		...t.chapterTitle ? { chapterTitle: t.chapterTitle } : {},
		startPage: t.startPage,
		endPage: t.endPage,
		excluded: t.excluded,
		...t.subject ? { subject: t.subject } : {}
	}));
	return {
		title: book.title,
		fileName: book.fileName,
		totalPages: book.totalPages,
		detectionMethod: book.detectionMethod,
		coreStartPage: book.coreStartPage,
		coreEndPage: book.coreEndPage,
		...book.bookInfo?.authors?.length ? { authors: book.bookInfo.authors } : {},
		...book.bookInfo?.edition ? { edition: book.bookInfo.edition } : {},
		...book.bookInfo?.publisher ? { publisher: book.bookInfo.publisher } : {},
		...book.bookInfo?.publishYear ? { publishYear: book.bookInfo.publishYear } : {},
		...book.bookInfo?.isbn ? { isbn: book.bookInfo.isbn } : {},
		...book.subjects?.length ? { subjects: book.subjects } : {},
		...book.rotationTags?.length ? { rotationTags: book.rotationTags } : {},
		existingTopicCount: book.topics.length,
		topicsOmittedFromSnapshot: Math.max(0, book.topics.length - trimmedTopics.length),
		existingTopics: trimmedTopics
	};
}
/**
* Generates a self-contained prompt + JSON schema + current Vade book snapshot
* for external LLMs (Gemini, ChatGPT, Claude) in either Full PDF or TOC + Online Lookup mode.
*/
function buildLlmEnrichmentPrompt(book, mode) {
	const snapshotJson = JSON.stringify(buildCompactBookSnapshot(book), null, 2);
	const isFallback = looksLikeRangePlaceholderBook(book);
	return [
		"You are building a structured study & text-to-speech (TTS) enrichment JSON file for my offline clinical textbook reader app (Vade).",
		"",
		mode === "full_pdf" ? [
			"INPUT MODE: FULL PDF ATTACHED",
			"- I have attached the textbook PDF directly in this chat.",
			"- Read its Table of Contents, Abbreviations / Acronyms section (front or back matter), and chapter structure.",
			"- Because PDF page counts often differ from printed book page numbers, set pageMapping.pageNumberType to \"pdf\" and return 1-based PDF page numbers in topics and subtopics.",
			"- Also record pageMapping.printedPage1PdfPage (which PDF page corresponds to printed page 1 of the core text, or null if not applicable)."
		].join("\n") : [
			"INPUT MODE: TOC & ABBREVIATIONS PAGES + ONLINE BOOK LOOKUP (LARGE OR SCANNED TEXTBOOK)",
			"- The full PDF may be too large or scanned. I am attaching screenshots/pages of the Table of Contents and Abbreviations section (plus the textbook metadata below).",
			"- Look up the exact textbook title, authors, edition, and ISBN online to understand its full structure, clinical subjects, chapters, and key concepts.",
			"- If your topic page numbers come from the printed Table of Contents, set pageMapping.pageNumberType to \"printed\" and report printedPage1PdfPage (if known from attached pages, otherwise null so I can align the offset inside Vade).",
			isFallback ? "- Note: Vade currently only has a fallback/range-based outline for this PDF, so please supply a complete chapter and topic outline with nested subtopics." : "- Match and enrich Vade’s existingTopics using existingTopicId wherever possible, adding any missing chapters or subtopics."
		].join("\n"),
		"",
		"STRICT OUTPUT & CLINICAL TTS RULES:",
		"1. Output ONLY valid raw JSON matching the schema below (no markdown commentary outside the JSON).",
		"2. \"schema\" MUST be exact: \"vade-book-enrichment/v1\".",
		"3. ABBREVIATIONS FOR TTS: Extract every abbreviation from the book’s Abbreviations / Glossary pages AND specialty-specific symbols in the text.",
		"   - \"expansion\" MUST be the FULL SPOKEN EXPANSION in natural English words (for example: \"BP\" -> \"blood pressure\", \"q.d.\" -> \"once daily\", \"FEV1\" -> \"forced expiratory volume in one second\", \"HbA1c\" -> \"hemoglobin A one C\").",
		"   - NEVER leave another abbreviation or numeric symbol shorthand inside \"expansion\".",
		"   - Set \"matchCase\": true for short/uppercase symbols (like \"PE\", \"MS\", \"OR\", \"AT\", \"IN\") so normal prose words are not altered.",
		"4. TOPICS & HIERARCHY:",
		"   - When a topic matches an entry in existingTopics below, copy its exact \"existingTopicId\" so my reading progress, flashcards, and notes stay linked.",
		"   - Mark front matter (Title page, Preface, Contents, Contributors, Abbreviations list) and back matter (Index, References, Answers) with \"excluded\": true.",
		"   - Assign a clear academic/clinical \"subject\", concise 1-2 sentence \"summary\", 3-6 \"keyConcepts\", and nested \"subtopics\" where helpful.",
		"   - Ensure startPage >= 1 and endPage >= startPage for every topic and subtopic.",
		"",
		"REQUIRED JSON SCHEMA:",
		`{
  "schema": "${ENRICHMENT_SCHEMA_ID}",
  "book": {
    "title": "Textbook Full Title",
    "authors": ["Author Name"],
    "edition": "Edition string",
    "publisher": "Publisher",
    "publishYear": 2024,
    "isbn": "978...",
    "overview": "2-3 sentence overview of how this book is structured and used clinically.",
    "clinicalScope": "Core specialties, audience level, and diagnostic/management focus.",
    "subjects": ["Internal Medicine", "Cardiology", "Critical Care"],
    "rotationTags": ["Internal Medicine", "Emergency Medicine"]
  },
  "pageMapping": {
    "pageNumberType": "${mode === "full_pdf" ? "pdf" : "printed"}",
    "printedPage1PdfPage": ${mode === "full_pdf" ? "15" : "null"},
    "notes": "Optional short note about front-matter Roman numerals or edition differences."
  },
  "abbreviations": [
    {
      "abbr": "BP",
      "expansion": "blood pressure",
      "matchCase": true,
      "wholeWord": true,
      "context": "Vital signs"
    }
  ],
  "topics": [
    {
      "existingTopicId": "copy exact id from existingTopics when enriching, or omit for new topics",
      "title": "Topic or Chapter Title",
      "chapterTitle": "Parent Chapter Name",
      "startPage": 1,
      "endPage": 12,
      "excluded": false,
      "subject": "Cardiology",
      "summary": "1-2 sentence clinical summary of what this topic teaches.",
      "keyConcepts": ["diagnostic criteria", "first-line therapy", "red flags"],
      "rotationTags": ["Internal Medicine"],
      "subtopics": [
        {
          "title": "Subtopic heading",
          "startPage": 3,
          "endPage": 6
        }
      ]
    }
  ]
}`,
		"",
		"CURRENT VADE BOOK SNAPSHOT (may differ from other printings/PDFs):",
		snapshotJson
	].join("\n");
}
/**
* Safely extracts the JSON object string from raw LLM output (handles ```json fences and prose).
*/
function extractJsonObjectText(raw) {
	const trimmed = raw.trim();
	if (!trimmed) return "";
	const fenceMatch = trimmed.match(/```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```/i);
	if (fenceMatch && fenceMatch[1]?.trim().startsWith("{")) return fenceMatch[1].trim();
	const firstBrace = trimmed.indexOf("{");
	if (firstBrace === -1) return trimmed;
	let depth = 0;
	let inString = false;
	let escaped = false;
	for (let i = firstBrace; i < trimmed.length; i++) {
		const ch = trimmed[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === "\"") inString = false;
			continue;
		}
		if (ch === "\"") inString = true;
		else if (ch === "{") depth += 1;
		else if (ch === "}") {
			depth -= 1;
			if (depth === 0) return trimmed.slice(firstBrace, i + 1);
		}
	}
	return trimmed.slice(firstBrace);
}
function containsUnsafePrototypeKey(obj) {
	if (!obj || typeof obj !== "object") return false;
	if (Array.isArray(obj)) return obj.some((item) => containsUnsafePrototypeKey(item));
	const rec = obj;
	for (const key of Object.getOwnPropertyNames(rec)) {
		if (FORBIDDEN_KEYS.has(key)) return true;
		if (containsUnsafePrototypeKey(rec[key])) return true;
	}
	return false;
}
function parseAndValidateEnrichmentPayload(rawInput) {
	const jsonText = extractJsonObjectText(rawInput);
	if (!jsonText) return {
		ok: false,
		error: "Paste or upload the JSON generated by the LLM first."
	};
	let parsed;
	try {
		parsed = JSON.parse(jsonText);
	} catch (err) {
		return {
			ok: false,
			error: `Could not parse JSON: ${err instanceof Error ? err.message : "Invalid JSON syntax"}`
		};
	}
	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {
		ok: false,
		error: "Enrichment JSON must be a single JSON object."
	};
	if (containsUnsafePrototypeKey(parsed)) return {
		ok: false,
		error: "Rejected JSON containing unsafe prototype keys."
	};
	const root = parsed;
	if (typeof root.schemaVersion === "number" && root.libraryMeta && root.books) return {
		ok: false,
		error: "This looks like a full Vade backup file, not a single-book enrichment template."
	};
	const rawSchema = cleanStr(root.schema, 64);
	if (rawSchema !== "vade-book-enrichment/v1" && rawSchema !== "vade-book-enrichment/1") return {
		ok: false,
		error: `Expected "schema": "${ENRICHMENT_SCHEMA_ID}"${rawSchema ? `, got "${rawSchema}"` : ""}.`
	};
	const warnings = [];
	const rawBook = root.book && typeof root.book === "object" && !Array.isArray(root.book) ? root.book : {};
	const publishYearRaw = toPositiveInt(rawBook.publishYear);
	const publishYear = publishYearRaw && publishYearRaw >= 1800 && publishYearRaw <= 2100 ? publishYearRaw : void 0;
	const bookBlock = {
		title: cleanStr(rawBook.title, 220),
		authors: cleanStrList(rawBook.authors, 16, 120),
		edition: cleanStr(rawBook.edition, 80),
		publisher: cleanStr(rawBook.publisher, 140),
		publishYear,
		isbn: cleanStr(rawBook.isbn, 32),
		overview: cleanStr(rawBook.overview, 1400),
		clinicalScope: cleanStr(rawBook.clinicalScope, 900),
		subjects: cleanStrList(rawBook.subjects, 24, 80),
		rotationTags: cleanStrList(rawBook.rotationTags, 20, 80)
	};
	const rawMap = root.pageMapping && typeof root.pageMapping === "object" && !Array.isArray(root.pageMapping) ? root.pageMapping : {};
	const pageNumberType = rawMap.pageNumberType === "printed" ? "printed" : "pdf";
	const printedPage1PdfPage = toPositiveInt(rawMap.printedPage1PdfPage);
	const pageNotes = cleanStr(rawMap.notes, 320);
	const rawAbbrs = Array.isArray(root.abbreviations) ? root.abbreviations : [];
	const abbreviations = [];
	const seenAbbrKeys = /* @__PURE__ */ new Set();
	for (const item of rawAbbrs) {
		if (!item || typeof item !== "object" || Array.isArray(item)) continue;
		const rec = item;
		const abbr = cleanStr(rec.abbr, 32);
		const expansion = cleanStr(rec.expansion, 180);
		if (!abbr || !expansion) continue;
		if (abbr.toLowerCase() === expansion.toLowerCase()) continue;
		const matchCase = typeof rec.matchCase === "boolean" ? rec.matchCase : inferAbbreviationMatchCase(abbr);
		const wholeWord = typeof rec.wholeWord === "boolean" ? rec.wholeWord : true;
		const key = `${matchCase ? abbr : abbr.toLowerCase()}::${wholeWord ? "1" : "0"}`;
		if (seenAbbrKeys.has(key)) continue;
		seenAbbrKeys.add(key);
		abbreviations.push({
			abbr,
			expansion,
			matchCase,
			wholeWord,
			context: cleanStr(rec.context, 80)
		});
		if (abbreviations.length >= 2500) {
			warnings.push("Abbreviation list exceeded 2,500 items and was truncated.");
			break;
		}
	}
	const rawTopics = Array.isArray(root.topics) ? root.topics : [];
	const topics = [];
	for (const item of rawTopics) {
		if (!item || typeof item !== "object" || Array.isArray(item)) continue;
		const rec = item;
		const title = cleanStr(rec.title, 220);
		const startPage = toPositiveInt(rec.startPage);
		if (!title || startPage === null) continue;
		const endPageRaw = toPositiveInt(rec.endPage);
		const endPage = endPageRaw !== null && endPageRaw >= startPage ? endPageRaw : startPage;
		const rawSubtopics = Array.isArray(rec.subtopics) ? rec.subtopics : [];
		const subtopics = [];
		for (const sub of rawSubtopics) {
			if (!sub || typeof sub !== "object" || Array.isArray(sub)) continue;
			const srec = sub;
			const stitle = cleanStr(srec.title, 200);
			const sStart = toPositiveInt(srec.startPage);
			if (!stitle || sStart === null) continue;
			const sEndRaw = toPositiveInt(srec.endPage);
			const sEnd = sEndRaw !== null && sEndRaw >= sStart ? sEndRaw : sStart;
			subtopics.push({
				title: stitle,
				startPage: sStart,
				endPage: sEnd
			});
			if (subtopics.length >= 60) break;
		}
		topics.push({
			existingTopicId: cleanStr(rec.existingTopicId, 160),
			title,
			chapterTitle: cleanStr(rec.chapterTitle, 200),
			startPage,
			endPage,
			excluded: typeof rec.excluded === "boolean" ? rec.excluded : false,
			subject: cleanStr(rec.subject, 80),
			summary: cleanStr(rec.summary, 600),
			keyConcepts: cleanStrList(rec.keyConcepts, 14, 100),
			rotationTags: cleanStrList(rec.rotationTags, 10, 80),
			...subtopics.length > 0 ? { subtopics } : {}
		});
		if (topics.length >= 600) {
			warnings.push("Topics list exceeded 600 items and was truncated.");
			break;
		}
	}
	if (topics.length === 0 && abbreviations.length === 0 && !bookBlock.overview && !bookBlock.subjects?.length) return {
		ok: false,
		error: "The template contained no valid topics, abbreviations, or book metadata."
	};
	return {
		ok: true,
		payload: {
			schema: ENRICHMENT_SCHEMA_ID,
			book: bookBlock,
			pageMapping: {
				pageNumberType,
				printedPage1PdfPage,
				...pageNotes ? { notes: pageNotes } : {}
			},
			abbreviations,
			topics
		},
		warnings
	};
}
function suggestDefaultMergeMode(book, payload) {
	if (payload.topics.length >= 2 && looksLikeRangePlaceholderBook(book)) return "replace";
	return "enrich";
}
function computePageOffset(payload, overridePrintedPage1PdfPage) {
	const effectivePrinted1 = overridePrintedPage1PdfPage !== void 0 ? overridePrintedPage1PdfPage : payload.pageMapping.printedPage1PdfPage;
	if (payload.pageMapping.pageNumberType === "printed") {
		const validAnchor = typeof effectivePrinted1 === "number" && Number.isFinite(effectivePrinted1) && effectivePrinted1 >= 1 ? Math.round(effectivePrinted1) : null;
		return {
			pageNumberType: "printed",
			printedPage1PdfPage: validAnchor,
			pageOffset: validAnchor ? validAnchor - 1 : 0
		};
	}
	if (overridePrintedPage1PdfPage !== void 0 && overridePrintedPage1PdfPage !== null && overridePrintedPage1PdfPage !== payload.pageMapping.printedPage1PdfPage && overridePrintedPage1PdfPage >= 1) {
		const base = payload.pageMapping.printedPage1PdfPage ?? 1;
		return {
			pageNumberType: "pdf",
			printedPage1PdfPage: Math.round(overridePrintedPage1PdfPage),
			pageOffset: Math.round(overridePrintedPage1PdfPage) - base
		};
	}
	return {
		pageNumberType: "pdf",
		printedPage1PdfPage: effectivePrinted1 ?? null,
		pageOffset: 0
	};
}
function mapAndClampPageRange(rawStart, rawEnd, pageOffset, totalPages) {
	const maxPage = Math.max(1, totalPages);
	const shiftedStart = rawStart + pageOffset;
	const shiftedEnd = Math.max(shiftedStart, rawEnd + pageOffset);
	const startPage = Math.max(1, Math.min(maxPage, shiftedStart));
	const endPage = Math.max(startPage, Math.min(maxPage, shiftedEnd));
	return {
		startPage,
		endPage,
		wasClamped: startPage !== shiftedStart || endPage !== shiftedEnd
	};
}
function matchExistingTopic(incoming, existingTopics, usedIds, mappedStartPage) {
	if (incoming.existingTopicId) {
		const byId = existingTopics.find((t) => t.id === incoming.existingTopicId && !usedIds.has(t.id));
		if (byId) return byId;
	}
	const targetKey = normalizeTitleKey(incoming.title);
	if (!targetKey) return void 0;
	let best;
	let bestDist = Number.POSITIVE_INFINITY;
	for (const existing of existingTopics) {
		if (usedIds.has(existing.id)) continue;
		const existingKey = normalizeTitleKey(existing.title);
		if (existingKey === targetKey || targetKey.length >= 8 && (existingKey.includes(targetKey) || targetKey.includes(existingKey))) {
			const dist = Math.abs(existing.startPage - mappedStartPage);
			if (dist < bestDist) {
				best = existing;
				bestDist = dist;
			}
		}
	}
	return best;
}
function buildIncomingSubsections(topicId, subtopics, pageOffset, totalPages) {
	if (!subtopics || subtopics.length === 0) return void 0;
	return subtopics.map((sub, idx) => {
		const { startPage, endPage } = mapAndClampPageRange(sub.startPage, sub.endPage, pageOffset, totalPages);
		const span = Math.max(1, endPage - startPage + 1);
		return {
			id: `${topicId}__enr_sub_${idx}`,
			title: sub.title,
			startPage,
			endPage,
			yFraction: .08,
			estimatedMinutes: Math.max(2, Math.round(span * 2.5))
		};
	});
}
function buildIncomingAbbreviationEntries(inputs) {
	return inputs.map((item, idx) => ({
		id: createBookAbbreviationId(item.abbr, idx),
		abbr: item.abbr,
		expansion: item.expansion,
		matchCase: item.matchCase ?? inferAbbreviationMatchCase(item.abbr),
		wholeWord: item.wholeWord ?? true,
		enabled: true,
		source: "llm_import",
		...item.context ? { context: item.context } : {}
	}));
}
function computeEnrichmentPreview(book, payload, options) {
	const { pageNumberType, printedPage1PdfPage, pageOffset } = computePageOffset(payload, options.printedPage1PdfPage);
	const warnings = [];
	if (pageNumberType === "printed" && printedPage1PdfPage === null) warnings.push("Template uses printed page numbers without a Printed Page 1 anchor — set the PDF page of Printed Page 1 below if chapters need shifting.");
	const usedIds = /* @__PURE__ */ new Set();
	let matchedTopicCount = 0;
	let newTopicCount = 0;
	let excludedTopicCount = 0;
	let subtopicCount = 0;
	let clampedPageCount = 0;
	let firstActiveTopicSample;
	for (const incoming of payload.topics) {
		const mapped = mapAndClampPageRange(incoming.startPage, incoming.endPage, pageOffset, book.totalPages);
		if (mapped.wasClamped) clampedPageCount += 1;
		if (incoming.excluded) excludedTopicCount += 1;
		if (incoming.subtopics) subtopicCount += incoming.subtopics.length;
		if (!incoming.excluded && !firstActiveTopicSample) firstActiveTopicSample = {
			title: incoming.title,
			rawStartPage: incoming.startPage,
			mappedStartPage: mapped.startPage,
			mappedEndPage: mapped.endPage
		};
		const match = matchExistingTopic(incoming, book.topics, usedIds, mapped.startPage);
		if (match) {
			usedIds.add(match.id);
			matchedTopicCount += 1;
		} else newTopicCount += 1;
	}
	if (clampedPageCount > 0) warnings.push(`${clampedPageCount} topic page ${clampedPageCount === 1 ? "range fell" : "ranges fell"} outside 1–${book.totalPages} and was clamped to PDF bounds.`);
	const incomingAbbrs = buildIncomingAbbreviationEntries(payload.abbreviations);
	const abbrMerge = mergeBookAbbreviationEntries(book.abbreviations, incomingAbbrs, { overwriteSameSource: true });
	const subjects = Array.from(/* @__PURE__ */ new Set([...payload.book.subjects ?? [], ...payload.topics.map((t) => t.subject).filter((s) => Boolean(s))])).slice(0, 24);
	return {
		mergeMode: options.mergeMode,
		pageNumberType,
		printedPage1PdfPage,
		pageOffset,
		matchedTopicCount,
		newTopicCount,
		excludedTopicCount,
		subtopicCount,
		abbreviationAddedCount: abbrMerge.addedCount,
		abbreviationUpdatedCount: abbrMerge.updatedCount,
		totalIncomingAbbreviations: incomingAbbrs.length,
		subjects,
		firstActiveTopicSample,
		clampedPageCount,
		warnings
	};
}
function mergeUniqueStrings(existing, incoming, maxItems) {
	const combined = [];
	const seen = /* @__PURE__ */ new Set();
	for (const src of [existing ?? [], incoming ?? []]) for (const item of src) {
		const clean = item.trim();
		if (!clean) continue;
		const key = clean.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		combined.push(clean);
		if (combined.length >= maxItems) return combined;
	}
	return combined.length > 0 ? combined : void 0;
}
/**
* Applies a validated LLM enrichment template to a textbook while strictly preserving
* all reading progress (`status`, `confidence`, `lastReadAt`, `nextDueAt`, `readCount`),
* local excerpts, passages, bookmarks, and annotations.
*/
function applyBookEnrichment(book, payload, options) {
	const summary = computeEnrichmentPreview(book, payload, options);
	const { pageOffset, pageNumberType, printedPage1PdfPage } = summary;
	const now = Date.now();
	const usedExistingIds = /* @__PURE__ */ new Set();
	const matchedReplacements = /* @__PURE__ */ new Map();
	const createdTopics = [];
	const replacedOrderTopics = [];
	payload.topics.forEach((incoming, idx) => {
		const mapped = mapAndClampPageRange(incoming.startPage, incoming.endPage, pageOffset, book.totalPages);
		const match = matchExistingTopic(incoming, book.topics, usedExistingIds, mapped.startPage);
		if (match) {
			usedExistingIds.add(match.id);
			const subSections = buildIncomingSubsections(match.id, incoming.subtopics, pageOffset, book.totalPages);
			const useIncomingPages = options.mergeMode === "replace" || pageOffset !== 0 || match.pageCount === book.totalPages && mapped.endPage - mapped.startPage + 1 < book.totalPages;
			const startPage = useIncomingPages ? mapped.startPage : match.startPage;
			const endPage = useIncomingPages ? mapped.endPage : match.endPage;
			const mergedTopic = {
				...match,
				title: incoming.title || match.title,
				chapterTitle: incoming.chapterTitle ?? match.chapterTitle,
				startPage,
				endPage,
				pageCount: Math.max(1, endPage - startPage + 1),
				excluded: typeof incoming.excluded === "boolean" && options.mergeMode === "replace" ? incoming.excluded : match.excluded,
				subject: incoming.subject ?? match.subject,
				summary: incoming.summary ?? match.summary,
				keyConcepts: mergeUniqueStrings(match.keyConcepts, incoming.keyConcepts, 16),
				rotationTags: mergeUniqueStrings(match.rotationTags, incoming.rotationTags, 12),
				subSections: subSections ?? match.subSections
			};
			matchedReplacements.set(match.id, mergedTopic);
			replacedOrderTopics.push(mergedTopic);
			return;
		}
		const newId = `${book.id}__llm_topic_${idx}_${now.toString(36).slice(-4)}`;
		const newTopic = {
			id: newId,
			bookId: book.id,
			title: incoming.title,
			chapterTitle: incoming.chapterTitle,
			startPage: mapped.startPage,
			endPage: mapped.endPage,
			pageCount: Math.max(1, mapped.endPage - mapped.startPage + 1),
			depth: incoming.chapterTitle && incoming.chapterTitle !== incoming.title ? 1 : 0,
			excluded: Boolean(incoming.excluded),
			quarantineReason: incoming.excluded ? "user_excluded" : void 0,
			status: "unread",
			readCount: 0,
			subject: incoming.subject,
			summary: incoming.summary,
			keyConcepts: incoming.keyConcepts,
			rotationTags: incoming.rotationTags,
			subSections: buildIncomingSubsections(newId, incoming.subtopics, pageOffset, book.totalPages)
		};
		createdTopics.push(newTopic);
		replacedOrderTopics.push(newTopic);
	});
	let nextTopics;
	if (options.mergeMode === "replace" && replacedOrderTopics.length > 0) nextTopics = replacedOrderTopics;
	else nextTopics = [...book.topics.map((t) => matchedReplacements.get(t.id) ?? t), ...createdTopics].sort((a, b) => a.startPage - b.startPage || a.depth - b.depth);
	const activeTopics = nextTopics.filter((t) => !t.excluded);
	const nextCoreStart = activeTopics.length > 0 ? Math.min(...activeTopics.map((t) => t.startPage)) : book.coreStartPage;
	const nextCoreEnd = activeTopics.length > 0 ? Math.max(...activeTopics.map((t) => t.endPage)) : book.coreEndPage;
	const incomingAbbrs = buildIncomingAbbreviationEntries(payload.abbreviations);
	const { merged: mergedAbbrs } = mergeBookAbbreviationEntries(book.abbreviations, incomingAbbrs, { overwriteSameSource: true });
	const prevInfo = book.bookInfo;
	const hasBookInfoUpdate = Boolean(payload.book.overview || payload.book.clinicalScope || payload.book.authors?.length || payload.book.edition || payload.book.publisher || payload.book.publishYear || payload.book.isbn || payload.book.rotationTags?.length);
	let nextBookInfo = prevInfo;
	if (hasBookInfoUpdate) nextBookInfo = {
		overview: prevInfo?.userEdited && prevInfo.overview ? prevInfo.overview : payload.book.overview ?? prevInfo?.overview ?? "",
		clinicalScope: prevInfo?.userEdited && prevInfo.clinicalScope ? prevInfo.clinicalScope : payload.book.clinicalScope ?? prevInfo?.clinicalScope ?? "",
		edition: prevInfo?.userEdited && prevInfo.edition ? prevInfo.edition : payload.book.edition ?? prevInfo?.edition,
		editionContext: prevInfo?.editionContext,
		authors: prevInfo?.userEdited && prevInfo.authors?.length ? prevInfo.authors : payload.book.authors?.length ? payload.book.authors : prevInfo?.authors,
		publisher: prevInfo?.userEdited && prevInfo.publisher ? prevInfo.publisher : payload.book.publisher ?? prevInfo?.publisher,
		publishYear: prevInfo?.userEdited && prevInfo.publishYear ? prevInfo.publishYear : payload.book.publishYear ?? prevInfo?.publishYear,
		isbn: prevInfo?.userEdited && prevInfo.isbn ? prevInfo.isbn : payload.book.isbn ?? prevInfo?.isbn,
		userEdited: prevInfo?.userEdited,
		suggestedRotationTags: mergeUniqueStrings(prevInfo?.suggestedRotationTags, payload.book.rotationTags, 20) ?? [],
		sources: prevInfo?.sources ?? [],
		fetchedAt: now
	};
	const nextSubjects = mergeUniqueStrings(book.subjects, summary.subjects, 24);
	const nextRotationTags = mergeUniqueStrings(book.rotationTags, payload.book.rotationTags, 20);
	return {
		updatedBook: {
			...book,
			title: book.bookInfo?.userEdited || !payload.book.title || book.title.length > 4 ? book.title : payload.book.title,
			detectionMethod: options.mergeMode === "replace" && book.detectionMethod === "scanned_fallback" ? "ai_detected" : book.detectionMethod,
			coreStartPage: nextCoreStart,
			coreEndPage: nextCoreEnd,
			topics: nextTopics,
			subjects: nextSubjects,
			rotationTags: nextRotationTags,
			abbreviations: mergedAbbrs.length > 0 ? mergedAbbrs : book.abbreviations,
			bookInfo: nextBookInfo,
			enrichmentMeta: {
				schemaVersion: 1,
				importedAt: now,
				sourceLabel: options.sourceLabel ?? "External LLM Template",
				pageNumberType,
				printedPage1PdfPage: printedPage1PdfPage ?? void 0,
				mergeMode: options.mergeMode
			}
		},
		summary
	};
}
// src/components/BookEnrichmentModal.tsx
var import_jsx_runtime = require_jsx_runtime();
function slugifyFilePart(title) {
	return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "textbook";
}
var BookEnrichmentModal = ({ open, book, onUpdateBook, onNotify, onClose }) => {
	const modalRef = (0, import_react.useRef)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const [activeTab, setActiveTab] = (0, import_react.useState)("export");
	const [promptMode, setPromptMode] = (0, import_react.useState)("full_pdf");
	const [copiedPrompt, setCopiedPrompt] = (0, import_react.useState)(false);
	const [rawJsonInput, setRawJsonInput] = (0, import_react.useState)("");
	const [sourceLabel, setSourceLabel] = (0, import_react.useState)("External LLM Template");
	const [mergeMode, setMergeMode] = (0, import_react.useState)("enrich");
	const [mergeModeTouched, setMergeModeTouched] = (0, import_react.useState)(false);
	const [printedPage1Input, setPrintedPage1Input] = (0, import_react.useState)("");
	const [printedAnchorTouched, setPrintedAnchorTouched] = (0, import_react.useState)(false);
	const [downloadBusy, setDownloadBusy] = (0, import_react.useState)(false);
	useScrollLock(open && Boolean(book));
	useDialogFocus(open && Boolean(book), { containerRef: modalRef });
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open && book) {
			onClose();
			return true;
		}
		return false;
	}, open && Boolean(book), { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open || !book) return;
		setActiveTab("export");
		setPromptMode(book.detectionMethod === "scanned_fallback" || book.fileSizeBytes > 83886080 ? "toc_and_online" : "full_pdf");
		setCopiedPrompt(false);
		setRawJsonInput("");
		setSourceLabel("External LLM Template");
		setMergeMode("enrich");
		setMergeModeTouched(false);
		setPrintedPage1Input(book.coreStartPage > 1 ? String(book.coreStartPage) : "");
		setPrintedAnchorTouched(false);
	}, [open, book?.id]);
	const generatedPrompt = (0, import_react.useMemo)(() => {
		if (!book) return "";
		return buildLlmEnrichmentPrompt(book, promptMode);
	}, [book, promptMode]);
	const parsedResult = (0, import_react.useMemo)(() => {
		if (!rawJsonInput.trim()) return null;
		return parseAndValidateEnrichmentPayload(rawJsonInput);
	}, [rawJsonInput]);
	(0, import_react.useEffect)(() => {
		if (!book || !parsedResult || !parsedResult.ok) return;
		if (!mergeModeTouched) setMergeMode(suggestDefaultMergeMode(book, parsedResult.payload));
		if (!printedAnchorTouched) {
			const payloadAnchor = parsedResult.payload.pageMapping.printedPage1PdfPage;
			if (payloadAnchor && payloadAnchor >= 1) setPrintedPage1Input(String(payloadAnchor));
			else if (parsedResult.payload.pageMapping.pageNumberType === "printed") setPrintedPage1Input(book.coreStartPage > 1 ? String(book.coreStartPage) : "");
			else setPrintedPage1Input("");
		}
	}, [
		book,
		parsedResult,
		mergeModeTouched,
		printedAnchorTouched
	]);
	const effectivePrintedPage1PdfPage = (0, import_react.useMemo)(() => {
		const trimmed = printedPage1Input.trim();
		if (!trimmed) return null;
		const n = Number.parseInt(trimmed, 10);
		return Number.isFinite(n) && n >= 1 ? n : null;
	}, [printedPage1Input]);
	const previewSummary = (0, import_react.useMemo)(() => {
		if (!book || !parsedResult || !parsedResult.ok) return null;
		return computeEnrichmentPreview(book, parsedResult.payload, {
			mergeMode,
			printedPage1PdfPage: effectivePrintedPage1PdfPage
		});
	}, [
		book,
		parsedResult,
		mergeMode,
		effectivePrintedPage1PdfPage
	]);
	if (!open || !book) return null;
	const handleCopyPrompt = async () => {
		if (await copyTextWithFallback(generatedPrompt)) {
			setCopiedPrompt(true);
			window.setTimeout(() => setCopiedPrompt(false), 2200);
			onNotify?.({
				message: "Copied LLM enrichment prompt + book snapshot.",
				tone: "success"
			});
		} else onNotify?.({
			message: "Clipboard copy failed — try Download Prompt (.txt) instead.",
			tone: "warning"
		});
	};
	const handleDownloadPrompt = async () => {
		if (downloadBusy) return;
		setDownloadBusy(true);
		const fileName = `vade-llm-prompt-${slugifyFilePart(book.title)}.txt`;
		try {
			if (isNativeAndroid()) {
				const encoder = new TextEncoder();
				const session = await openNativeChunkedWriteSession();
				try {
					await session.write(encoder.encode(generatedPrompt));
					const saved = await session.commitAsDocument(fileName, "text/plain");
					onNotify?.({
						message: `Saved ${saved.fileName || fileName}.`,
						tone: "success"
					});
				} catch (err) {
					await session.abort();
					throw err;
				}
			} else {
				const blob = new Blob([generatedPrompt], { type: "text/plain;charset=utf-8" });
				const url = URL.createObjectURL(blob);
				const a = document.createElement("a");
				a.href = url;
				a.download = fileName;
				a.rel = "noopener";
				a.style.display = "none";
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				window.setTimeout(() => URL.revokeObjectURL(url), 1e4);
				onNotify?.({
					message: `Downloaded ${fileName}.`,
					tone: "success"
				});
			}
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Could not export prompt file.";
			onNotify?.({
				message: msg,
				tone: "error"
			});
		} finally {
			setDownloadBusy(false);
		}
	};
	const handleUploadTemplateFile = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		try {
			const text = await file.text();
			setRawJsonInput(text);
			setSourceLabel(file.name.slice(0, 64));
			setMergeModeTouched(false);
			setPrintedAnchorTouched(false);
			setActiveTab("import");
		} catch {
			onNotify?.({
				message: "Could not read the selected file.",
				tone: "error"
			});
		}
	};
	const handleApplyTemplate = () => {
		if (!parsedResult || !parsedResult.ok) return;
		const { updatedBook, summary } = applyBookEnrichment(book, parsedResult.payload, {
			mergeMode,
			printedPage1PdfPage: effectivePrintedPage1PdfPage,
			sourceLabel
		});
		onUpdateBook(updatedBook);
		const topicTotal = summary.matchedTopicCount + summary.newTopicCount;
		onNotify?.({
			message: `Enriched ${book.title}: ${topicTotal} topics, ${summary.abbreviationAddedCount} new TTS abbreviations.`,
			tone: "success"
		});
		onClose();
	};
	const modalContent = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "book-enrichment-title",
		"data-testid": "book-enrichment-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: modalRef,
			className: "w-full sm:max-w-2xl max-h-[92dvh] vade-vv-sheet-max-h sm:max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `${isCompactLandscape ? "px-4 py-2.5" : "px-5 py-3.5"} border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
							className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "book-enrichment-title",
								className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
								children: "AI Prompt & Template Enrichment"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: [
									book.title,
									" · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: book.totalPages
									}),
									" pp. ·",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: book.topics.length
									}),
									" outline entries"
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close AI enrichment dialog",
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 sm:px-5 pt-3 pb-2 border-b border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "tablist",
						"aria-label": "Enrichment workflow step",
						className: "grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": activeTab === "export",
							"data-testid": "enrichment-tab-export",
							onClick: () => setActiveTab("export"),
							className: `min-h-[42px] px-3 rounded-lg text-xs font-semibold transition-colors ${activeTab === "export" ? "bg-white dark:bg-[#1C232C] text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: "1. Export Prompt"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": activeTab === "import",
							"data-testid": "enrichment-tab-import",
							onClick: () => setActiveTab("import"),
							className: `min-h-[42px] px-3 rounded-lg text-xs font-semibold transition-colors ${activeTab === "import" ? "bg-white dark:bg-[#1C232C] text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: "2. Import JSON Template"
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-vade-scroll-container": "true",
					className: "min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4",
					children: activeTab === "export" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Choose how you will provide this textbook to Gemini or ChatGPT"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": promptMode === "full_pdf",
									"data-testid": "prompt-mode-full-pdf",
									onClick: () => setPromptMode("full_pdf"),
									className: `min-h-[56px] p-3 rounded-xl border text-left transition-colors ${promptMode === "full_pdf" ? "border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white hover:bg-slate-50 dark:hover:bg-[#192029]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `text-xs font-semibold ${promptMode === "full_pdf" ? "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
										children: "Uploading Full PDF"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `mt-0.5 text-[11px] ${promptMode === "full_pdf" ? "text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
										children: "Uses PDF 1-based page numbers directly alongside Vade’s current outline snapshot."
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": promptMode === "toc_and_online",
									"data-testid": "prompt-mode-toc-online",
									onClick: () => setPromptMode("toc_and_online"),
									className: `min-h-[56px] p-3 rounded-xl border text-left transition-colors ${promptMode === "toc_and_online" ? "border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white hover:bg-slate-50 dark:hover:bg-[#192029]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `text-xs font-semibold ${promptMode === "toc_and_online" ? "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
										children: "TOC + Abbreviations / Online Lookup"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `mt-0.5 text-[11px] ${promptMode === "toc_and_online" ? "text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
										children: "For massive or scanned PDFs: attach TOC/abbreviation pages and let the LLM look up the edition online."
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#1E252D] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
								children: "What this prompt includes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed",
								children: [
									"Exact book snapshot (",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: book.totalPages
									}),
									" PDF pp.,",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: Math.min(book.topics.length, 180)
									}),
									" outline entries with IDs), strict",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: ENRICHMENT_SCHEMA_ID
									}),
									" JSON specification, full-word TTS abbreviation rules, and page-mapping instructions."
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "enrichment-prompt-preview",
									className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Ready-to-paste prompt"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: [generatedPrompt.length.toLocaleString(), " chars"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "enrichment-prompt-preview",
								readOnly: true,
								value: generatedPrompt,
								rows: 8,
								autoCorrect: "off",
								autoCapitalize: "none",
								spellCheck: false,
								className: "w-full rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white focus:outline-hidden"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-end gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: downloadBusy,
								"data-testid": "download-enrichment-prompt-btn",
								onClick: handleDownloadPrompt,
								className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029] disabled:opacity-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: downloadBusy ? "Saving…" : "Download .txt" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "copy-enrichment-prompt-btn",
								onClick: handleCopyPrompt,
								className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
								children: [copiedPrompt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedPrompt ? "Copied!" : "Copy Prompt" })]
							})]
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "enrichment-json-input",
									className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Paste LLM JSON response or load `.json` / `.txt` file"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: fileInputRef,
										type: "file",
										accept: ".json,.txt,application/json,text/plain",
										onChange: handleUploadTemplateFile,
										className: "sr-only"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "upload-enrichment-file-btn",
										onClick: () => fileInputRef.current?.click(),
										className: "inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Load File" })]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "enrichment-json-input",
								"data-testid": "enrichment-json-textarea",
								value: rawJsonInput,
								onChange: (e) => setRawJsonInput(e.target.value),
								rows: 6,
								autoCorrect: "off",
								autoCapitalize: "none",
								spellCheck: false,
								placeholder: `Paste the JSON returned by Gemini or ChatGPT (starts with { "schema": "${ENRICHMENT_SCHEMA_ID}" ... }). Code fences are stripped automatically.`,
								className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black p-3 font-mono text-[11px] leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
							})]
						}),
						parsedResult && !parsedResult.ok && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "alert",
							className: "rounded-xl border border-rose-200 dark:border-rose-800/70 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-rose-50 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black p-3 flex items-start gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
								className: "w-4 h-4 text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white shrink-0 mt-0.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white",
								children: parsedResult.error
							})]
						}),
						parsedResult && parsedResult.ok && previewSummary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/25 dark:border-[#4DA897]/30 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3 flex items-start gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
										className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0 mt-0.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
											children: "Reading progress, highlights, bookmarks & flashcards stay intact"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300",
											children: [
												"Matched topics (",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: previewSummary.matchedTopicCount
												}),
												"), new topics (",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: previewSummary.newTopicCount
												}),
												"), subtopics (",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: previewSummary.subtopicCount
												}),
												"), and ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: previewSummary.abbreviationAddedCount
												}),
												" new TTS abbreviations."
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
											children: [
												"Page Alignment (",
												previewSummary.pageNumberType === "printed" ? "Printed Book Numbers" : "PDF Page Numbers",
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: previewSummary.pageNumberType === "printed" ? "Enter which PDF page corresponds to Printed Page 1 so chapters map cleanly." : "Optional: adjust Printed Page 1 anchor only if this PDF has shifted front-matter."
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "printed-page1-anchor",
												className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
												children: "Printed p.1 = PDF p."
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												id: "printed-page1-anchor",
												"data-testid": "printed-page1-anchor-input",
												type: "number",
												min: 1,
												max: book.totalPages,
												value: printedPage1Input,
												onChange: (e) => {
													setPrintedAnchorTouched(true);
													setPrintedPage1Input(e.target.value);
												},
												placeholder: "1",
												className: "w-20 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
											})]
										})]
									}), previewSummary.firstActiveTopicSample && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300",
										children: [
											"Preview shift:",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: previewSummary.firstActiveTopicSample.title
											}),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num",
												children: [
													"(template p. ",
													previewSummary.firstActiveTopicSample.rawStartPage,
													" → PDF pp.",
													" ",
													previewSummary.firstActiveTopicSample.mappedStartPage,
													"–",
													previewSummary.firstActiveTopicSample.mappedEndPage,
													")"
												]
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": mergeMode === "enrich",
										"data-testid": "merge-mode-enrich",
										onClick: () => {
											setMergeModeTouched(true);
											setMergeMode("enrich");
										},
										className: `min-h-[52px] p-3 rounded-xl border text-left transition-colors ${mergeMode === "enrich" ? "border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `text-xs font-semibold ${mergeMode === "enrich" ? "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
											children: "Enrich Existing Outline"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `mt-0.5 text-[11px] ${mergeMode === "enrich" ? "text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
											children: "Keeps all current Vade topics; attaches subjects, summaries, subtopics & abbreviations."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": mergeMode === "replace",
										"data-testid": "merge-mode-replace",
										onClick: () => {
											setMergeModeTouched(true);
											setMergeMode("replace");
										},
										className: `min-h-[52px] p-3 rounded-xl border text-left transition-colors ${mergeMode === "replace" ? "border-[#1E4D45] bg-[#1E4D45]/[0.06] dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `text-xs font-semibold ${mergeMode === "replace" ? "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
											children: "Replace Outline from Template"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `mt-0.5 text-[11px] ${mergeMode === "replace" ? "text-slate-600 dark:text-slate-300 eink:text-neutral-200 eink-dark:text-neutral-800" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
											children: "Ideal for scanned or range-based books; uses the LLM chapter map while preserving matching completion state."
										})]
									})]
								}),
								[...parsedResult.warnings, ...previewSummary.warnings].length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-xl border border-amber-200 dark:border-amber-800/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/70 dark:bg-amber-950/25 eink:bg-white eink-dark:bg-black p-3 space-y-1",
									children: [...parsedResult.warnings, ...previewSummary.warnings].map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-amber-800 dark:text-amber-200 eink:text-black eink-dark:text-white",
										children: ["• ", w]
									}, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-end gap-2 pt-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "apply-enrichment-btn",
										onClick: handleApplyTemplate,
										className: "inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCode2, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply Enrichment" })]
									})
								})
							]
						})
					] })
				})
			]
		})
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(modalContent, document.body) : modalContent;
};
export { BookEnrichmentModal };
