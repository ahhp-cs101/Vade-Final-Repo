import { i as normalizeArabicForSearch, n as hasArabicScript } from "./bidiText-BFFkHQ0W.js";
import { n as buildPageTextEntryId } from "./searchIndexEngine-bytkmBwh.js";
import { h as mergeTagsWithInlineContent } from "./studyNotesVault-hZbDwfho.js";
import { P as getIndexedPagesForBook, S as getAllIndexedPageCountsByBook, a as VADE_DB_NAME, i as STORE_PAGE_TEXT, mt as extractTagFilterFromQuery, n as STORE_INDEX_META, r as STORE_INVERTED_POSTINGS, t as STORE_CONCEPT_FACTS } from "./vadeStorage-DfRNnXYg.js";
import { i as registerPlugin } from "./dist-BsfMueFZ.js";
import { s as isNativeAndroid } from "./nativeSafBridge-Cyzr51NX.js";
import { n as normalizeSearchToken, r as tokenizeForSearchIndex, t as findFuzzyVocabMatches } from "./textTokenizer-9GBp8VT3.js";
// src/lib/globalSearch.ts
/**
* Extracts a clean excerpt centered around the first occurrence of any query term.
*/
function buildMatchSnippet(source, query, maxLen = 140) {
	const clean = source.replace(/\s+/g, " ").trim();
	if (clean.length <= maxLen) return clean;
	const lower = clean.toLowerCase();
	const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length >= 2);
	let matchIdx = lower.indexOf(query.toLowerCase().trim());
	if (matchIdx < 0) for (const term of terms) {
		const idx = lower.indexOf(term);
		if (idx >= 0) {
			matchIdx = idx;
			break;
		}
	}
	if (matchIdx < 0) return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
	const start = Math.max(0, matchIdx - Math.floor(maxLen * .32));
	const end = Math.min(clean.length, start + maxLen);
	const prefix = start > 0 ? "…" : "";
	const suffix = end < clean.length ? "…" : "";
	return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}
function scoreTextMatch(haystack, normalizedQuery, terms) {
	const lower = haystack.toLowerCase();
	if (!lower) return 0;
	if (lower.includes(normalizedQuery)) return lower.startsWith(normalizedQuery) ? 100 : 80;
	if (terms.length > 1 && terms.every((t) => lower.includes(t))) return 60;
	return 0;
}
function noteMatchesRequiredTags(note, requiredTags) {
	if (requiredTags.length === 0) return true;
	const noteTags = mergeTagsWithInlineContent(note.tags, note.content).map((t) => t.toLowerCase());
	if (noteTags.length === 0) return false;
	return requiredTags.every((req) => noteTags.some((t) => t === req || t.startsWith(req)));
}
/**
* Performs unified offline search across textbook topics, PDF highlights/notes,
* flashcards, and Study Notes (including `#tag` filtering).
*/
function searchWorkspace(params) {
	const { tags: requiredTags, textQuery } = extractTagFilterFromQuery(params.query);
	const normalized = textQuery.replace(/\s+/g, " ").trim().toLowerCase();
	const hasTagFilter = requiredTags.length > 0;
	if (!hasTagFilter && normalized.length < 2) return [];
	const terms = normalized ? normalized.split(" ").filter((t) => t.length >= 2) : [];
	const filter = params.filter ?? "all";
	const limit = params.limit ?? 60;
	const bookById = new Map(params.books.map((b) => [b.id, b]));
	const notebookById = new Map((params.studyNotebooks ?? []).map((nb) => [nb.id, nb]));
	const results = [];
	if (normalized.length >= 2 && (filter === "all" || filter === "textbooks")) {
		for (const book of params.books) {
			const bookSubjects = book.subjects?.join(" ") ?? "";
			for (const topic of book.topics) {
				if (topic.excluded || topic.isContainerNode) continue;
				const subTitles = topic.subSections?.map((s) => s.title).join(" ") ?? "";
				const concepts = topic.keyConcepts?.join(" ") ?? "";
				const score = scoreTextMatch([
					topic.title,
					topic.chapterTitle ?? "",
					topic.subject ?? "",
					topic.summary ?? "",
					concepts,
					subTitles,
					book.title,
					bookSubjects
				].filter(Boolean).join(" "), normalized, terms);
				if (score > 0) {
					const fallbackMeta = topic.subject ? `${topic.subject} · pp. ${topic.startPage}–${topic.endPage}` : topic.chapterTitle ? `${topic.chapterTitle} · pp. ${topic.startPage}–${topic.endPage}` : `Textbook section · pp. ${topic.startPage}–${topic.endPage}`;
					results.push({
						id: `topic_${book.id}_${topic.id}`,
						kind: "topic",
						bookId: book.id,
						bookTitle: book.title,
						pageNumber: topic.startPage,
						topicId: topic.id,
						title: topic.title,
						snippet: topic.summary ? `${topic.summary.slice(0, 115)}${topic.summary.length > 115 ? "…" : ""}` : fallbackMeta,
						score: score + 10
					});
				}
			}
		}
		for (const hit of params.pageTextHits ?? []) {
			const score = scoreTextMatch(hit.text, normalized, terms);
			if (score > 0) results.push({
				id: `page_${hit.bookId}_${hit.pageNumber}`,
				kind: "page_text",
				bookId: hit.bookId,
				bookTitle: hit.bookTitle,
				pageNumber: hit.pageNumber,
				title: `${hit.bookTitle} · p. ${hit.pageNumber}`,
				snippet: buildMatchSnippet(hit.text, normalized),
				score: score - 5
			});
		}
	}
	if (normalized.length >= 2 && (filter === "all" || filter === "annotations")) for (const ann of params.annotations) {
		const content = `${ann.selectedText ?? ""} ${ann.noteText ?? ""}`.trim();
		if (!content) continue;
		const score = scoreTextMatch(content, normalized, terms);
		if (score > 0) {
			const book = bookById.get(ann.bookId);
			results.push({
				id: `ann_${ann.id}`,
				kind: "annotation",
				bookId: ann.bookId,
				bookTitle: book?.title ?? "Textbook",
				pageNumber: ann.pageNumber,
				title: `Highlight · p. ${ann.pageNumber}`,
				snippet: buildMatchSnippet(content, normalized),
				score: score + 5,
				annotationId: ann.id
			});
		}
	}
	if (normalized.length >= 2 && (filter === "all" || filter === "cards")) for (const card of params.cards) {
		const score = scoreTextMatch(`${card.front} ${card.back} ${card.topicTitle} ${card.bookTitle}`, normalized, terms);
		if (score > 0) results.push({
			id: `card_${card.id}`,
			kind: "card",
			bookId: card.bookId,
			bookTitle: card.bookTitle,
			pageNumber: card.pageNumber,
			topicId: card.topicId,
			title: card.front,
			snippet: buildMatchSnippet(card.back, normalized),
			score: score + 8,
			cardId: card.id
		});
	}
	if (filter === "all" || filter === "notes") for (const note of params.studyNotes ?? []) {
		if (hasTagFilter && !noteMatchesRequiredTags(note, requiredTags)) continue;
		const notebook = note.notebookId ? notebookById.get(note.notebookId) : void 0;
		const tags = mergeTagsWithInlineContent(note.tags, note.content);
		const citationsText = note.bookCitations.map((c) => `${c.bookTitle} p.${c.pageNumber} ${c.topicTitle ?? ""}`).join(" ");
		let score = 0;
		if (normalized.length >= 2) {
			const titleScore = scoreTextMatch(note.title, normalized, terms);
			const bodyScore = scoreTextMatch([
				note.title,
				notebook?.name ?? "",
				tags.map((t) => `#${t}`).join(" "),
				citationsText,
				note.content
			].filter(Boolean).join(" "), normalized, terms);
			score = Math.max(titleScore > 0 ? titleScore + 18 : 0, bodyScore);
		} else if (hasTagFilter) score = 88;
		if (score > 0) {
			const metaLabel = notebook ? notebook.name : note.isDailyNote ? "Daily Study Log" : "Study Note";
			const snippetSource = note.content.trim() || tags.map((t) => `#${t}`).join(" ") || metaLabel;
			results.push({
				id: `study_note_${note.id}`,
				kind: "study_note",
				bookId: "__study_notes__",
				bookTitle: tags.length > 0 ? `${metaLabel} · ${tags.slice(0, 3).map((t) => `#${t}`).join(" ")}` : metaLabel,
				pageNumber: 1,
				title: note.title || "Untitled Note",
				snippet: buildMatchSnippet(snippetSource, normalized || requiredTags[0] || ""),
				score: score + (note.pinned ? 5 : 0) + (hasTagFilter ? 6 : 0),
				noteId: note.id
			});
		}
	}
	return results.sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber).slice(0, limit);
}
/**
* Finds Study Notes connected to a textbook topic via explicit textbook/page citations
* or direct title/keyword overlap (used inside ExploreView's RelatedBooksPanel).
*/
function findStudyNotesForTopic(params) {
	const { bookId, topic, notes, limit = 5 } = params;
	if (notes.length === 0) return [];
	const titleClean = topic.title.trim().toLowerCase();
	const titleWords = titleClean.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 4);
	const hits = [];
	for (const note of notes) {
		let bestScore = 0;
		let reason = "";
		for (const cite of note.bookCitations) {
			if (cite.bookId !== bookId) continue;
			if (cite.topicId && cite.topicId === topic.id) {
				if (100 > bestScore) {
					bestScore = 100;
					reason = `Cites p. ${cite.pageNumber} (${topic.title})`;
				}
			} else if (cite.pageNumber >= topic.startPage && cite.pageNumber <= topic.endPage) {
				if (92 > bestScore) {
					bestScore = 92;
					reason = `Cites p. ${cite.pageNumber} in this section`;
				}
			} else if (45 > bestScore) {
				bestScore = 45;
				reason = `Cites this textbook (p. ${cite.pageNumber})`;
			}
		}
		const titleLower = (note.title || "").toLowerCase();
		const bodyLower = (note.content || "").toLowerCase();
		if (titleClean.length >= 4) {
			if (titleLower.includes(titleClean)) {
				if (85 > bestScore) {
					bestScore = 85;
					reason = reason || "Note title matches topic";
				}
			} else if (bodyLower.includes(titleClean)) {
				if (70 > bestScore) {
					bestScore = 70;
					reason = reason || "Mentions topic in note";
				}
			} else if (titleWords.length >= 2 && titleWords.every((w) => titleLower.includes(w) || bodyLower.includes(w))) {
				if (55 > bestScore) {
					bestScore = 55;
					reason = reason || "Covers matching clinical terms";
				}
			}
		}
		if (bestScore >= 55) hits.push({
			note,
			reason,
			score: bestScore
		});
	}
	return hits.sort((a, b) => b.score - a.score || b.note.updatedAt - a.note.updatedAt).slice(0, limit);
}
function createEmptyIndexMeta() {
	return {
		id: "global",
		schemaVersion: 4,
		nextBookSlot: 1,
		totalDocs: 0,
		totalTokenLength: 0,
		books: {},
		vocabDf: {}
	};
}
function applyPageLengthsToBookMeta(meta, bookMeta, batchPageLengths, now = Date.now()) {
	if (!bookMeta.pageLengths) bookMeta.pageLengths = {};
	const pageLengths = bookMeta.pageLengths;
	const overwrittenPages = /* @__PURE__ */ new Set();
	let addedPages = 0;
	let deltaTokenLength = 0;
	for (const [pageNumber, docLength] of batchPageLengths.entries()) {
		const safeLen = Math.max(1, docLength);
		const prevLen = pageLengths[pageNumber];
		if (typeof prevLen === "number") {
			overwrittenPages.add(pageNumber);
			deltaTokenLength += safeLen - prevLen;
		} else {
			addedPages += 1;
			deltaTokenLength += safeLen;
		}
		pageLengths[pageNumber] = safeLen;
	}
	bookMeta.tokenizedPageCount = Math.max(0, bookMeta.tokenizedPageCount + addedPages);
	bookMeta.totalTokenLength = Math.max(0, bookMeta.totalTokenLength + deltaTokenLength);
	bookMeta.updatedAt = now;
	meta.totalDocs = Math.max(0, meta.totalDocs + addedPages);
	meta.totalTokenLength = Math.max(0, meta.totalTokenLength + deltaTokenLength);
	return {
		addedPages,
		overwrittenPages
	};
}
/**
* Tokenizes a single indexed page into term frequencies, heading tokens, and reference flag.
*/
function tokenizePageForInvertedIndex(entry) {
	const text = entry.text ?? "";
	const tokens = tokenizeForSearchIndex(text);
	const termFreqs = /* @__PURE__ */ new Map();
	for (let i = 0; i < tokens.length; i++) {
		const tok = tokens[i];
		termFreqs.set(tok, (termFreqs.get(tok) ?? 0) + 1);
	}
	const headingTokens = /* @__PURE__ */ new Set();
	const openingLines = text.split("\n").slice(0, 4);
	for (const line of openingLines) {
		const trimmed = line.trim();
		if (trimmed.length >= 3 && trimmed.length <= 95) for (const t of tokenizeForSearchIndex(trimmed)) headingTokens.add(t);
	}
	const flags = entry.isReferencePage ? 1 : 0;
	return {
		bookId: entry.bookId,
		pageNumber: entry.pageNumber,
		docLength: Math.max(1, tokens.length),
		termFreqs,
		headingTokens,
		flags
	};
}
function scorePostingsBM25(params) {
	const N = Math.max(1, params.totalDocs);
	const k1 = 1.2;
	const includeReferences = params.includeReferences ?? false;
	const limit = params.limit ?? 40;
	const accByDocKey = /* @__PURE__ */ new Map();
	for (const q of params.queryTokenWeights) {
		const postings = params.postingsByToken[q.token];
		if (!postings || postings.length === 0) continue;
		const df = postings.length;
		const idf = Math.log(1 + (N - df + .5) / (df + .5));
		for (let i = 0; i < postings.length; i++) {
			const [bookSlot, pageNumber, tf, flags] = postings[i];
			if (params.excludedBookSlot !== void 0 && bookSlot === params.excludedBookSlot) continue;
			if (params.allowedBookSlots && !params.allowedBookSlots.has(bookSlot)) continue;
			if (!includeReferences && (flags & 1) !== 0) continue;
			const docKey = bookSlot * 1e6 + pageNumber;
			let acc = accByDocKey.get(docKey);
			if (!acc) {
				acc = {
					bookSlot,
					pageNumber,
					score: 0,
					flags,
					matchedTerms: /* @__PURE__ */ new Set(),
					primaryMatches: 0
				};
				accByDocKey.set(docKey, acc);
			}
			const tfNorm = tf * 2.2 / (tf + k1);
			const headingBoost = (flags & 16) !== 0 ? 1.25 : 1;
			acc.score += idf * tfNorm * q.weight * headingBoost;
			acc.matchedTerms.add(q.token);
			if (q.isPrimary) acc.primaryMatches += 1;
			acc.flags |= flags;
		}
	}
	const primaryTokenCount = params.queryTokenWeights.filter((q) => q.isPrimary).length;
	const ranked = [];
	for (const acc of accByDocKey.values()) {
		let finalScore = acc.score;
		if (primaryTokenCount > 1 && acc.primaryMatches > 1) finalScore *= 1 + .28 * (acc.primaryMatches / primaryTokenCount);
		if ((acc.flags & 1) !== 0) finalScore *= .25;
		ranked.push({
			bookSlot: acc.bookSlot,
			pageNumber: acc.pageNumber,
			score: finalScore,
			matchedTerms: Array.from(acc.matchedTerms),
			flags: acc.flags
		});
	}
	ranked.sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber);
	return {
		ranked: ranked.slice(0, limit),
		totalMatchedDocs: ranked.length
	};
}
function buildBm25Snippet(pageText, matchedTerms, rawQuery, maxLen = 195) {
	const clean = pageText.replace(/\s+/g, " ").trim();
	if (!clean) return "";
	if (clean.length <= maxLen) return clean;
	const lower = clean.toLowerCase();
	const rawLower = rawQuery.trim().toLowerCase();
	let bestIdx = rawLower.length >= 3 ? lower.indexOf(rawLower) : -1;
	if (bestIdx < 0) for (const term of matchedTerms) {
		const idx = lower.indexOf(term.toLowerCase());
		if (idx >= 0) {
			bestIdx = idx;
			break;
		}
	}
	if (bestIdx < 0) return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
	const start = Math.max(0, bestIdx - Math.floor(maxLen * .32));
	const end = Math.min(clean.length, start + maxLen);
	const prefix = start > 0 ? "…" : "";
	const suffix = end < clean.length ? "…" : "";
	return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}
function buildAutocompleteSuggestions(prefix, vocabDf, limit = 7) {
	const clean = prefix.trim().toLowerCase();
	if (clean.length < 2) return [];
	const normPrefix = normalizeSearchToken(clean) || clean;
	const termHits = [];
	for (const [token, df] of Object.entries(vocabDf)) if (token.startsWith(normPrefix) && token.length >= 3) termHits.push({
		token,
		df
	});
	termHits.sort((a, b) => b.df - a.df);
	return termHits.slice(0, limit).map((hit) => ({
		label: hit.token,
		kind: "term",
		docCount: hit.df
	}));
}
function prepareBm25QueryPlan(query, vocabDf) {
	const primaryTokens = Array.from(new Set(tokenizeForSearchIndex(query)));
	const weightsMap = /* @__PURE__ */ new Map();
	const fuzzyCorrections = [];
	for (const tok of primaryTokens) {
		weightsMap.set(tok, {
			weight: 1,
			isPrimary: true
		});
		if (!vocabDf[tok] && tok.length >= 4) {
			const fuzzy = findFuzzyVocabMatches(tok, vocabDf, 2);
			if (fuzzy.length > 0) {
				fuzzyCorrections.push({
					original: tok,
					corrected: fuzzy[0]
				});
				for (let i = 0; i < fuzzy.length; i++) {
					const cand = fuzzy[i];
					if (!weightsMap.has(cand)) weightsMap.set(cand, {
						weight: i === 0 ? .78 : .55,
						isPrimary: true
					});
				}
			}
		}
	}
	return {
		queryTokenWeights: Array.from(weightsMap.entries()).map(([token, info]) => ({
			token,
			weight: info.weight,
			isPrimary: info.isPrimary
		})),
		fuzzyCorrections
	};
}
// src/lib/idbInvertedBackend.ts
/**
* Lightweight IndexedDB Inverted BM25 Full-Text Search Backend.
*
* Runs inside the dedicated Web Worker (off the main UI thread) or in-process as fallback.
* Reads only posting lists for query tokens and fetches only top-K matching pages—zero
* clinical fact extraction, zero ontology overhead.
*/
var BACKFILL_BATCH_SIZE = 120;
var IdbInvertedBackend = class {
	constructor(mode, onStatusChange) {
		this.dbPromise = null;
		this.metaCache = null;
		this.backfilling = false;
		this.backfillProcessedPages = 0;
		this.backfillTotalPages = 0;
		this.backendId = mode;
		this.onStatusChange = onStatusChange;
	}
	openDb() {
		if (this.dbPromise) return this.dbPromise;
		this.dbPromise = new Promise((resolve, reject) => {
			let settled = false;
			const timer = setTimeout(() => {
				if (settled) return;
				settled = true;
				this.dbPromise = null;
				reject(/* @__PURE__ */ new Error("Timed out opening Vade search index DB"));
			}, 12e3);
			const settleResolve = (db) => {
				if (settled) {
					db.close();
					return;
				}
				settled = true;
				clearTimeout(timer);
				resolve(db);
			};
			const settleReject = (err) => {
				if (settled) return;
				settled = true;
				clearTimeout(timer);
				this.dbPromise = null;
				reject(err);
			};
			const req = indexedDB.open(VADE_DB_NAME, 6);
			req.onupgradeneeded = () => {
				const db = req.result;
				if (!db.objectStoreNames.contains("pdf_blobs")) db.createObjectStore("pdf_blobs");
				if (!db.objectStoreNames.contains("books")) db.createObjectStore("books", { keyPath: "id" });
				if (!db.objectStoreNames.contains("annotations")) db.createObjectStore("annotations", { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
				if (!db.objectStoreNames.contains("cards")) db.createObjectStore("cards", { keyPath: "id" });
				if (!db.objectStoreNames.contains("logs")) db.createObjectStore("logs", { keyPath: "id" });
				if (!db.objectStoreNames.contains("card_images")) db.createObjectStore("card_images");
				if (!db.objectStoreNames.contains("page_text_index")) db.createObjectStore(STORE_PAGE_TEXT, { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
				if (!db.objectStoreNames.contains("inverted_postings")) db.createObjectStore(STORE_INVERTED_POSTINGS, { keyPath: "token" });
				if (!db.objectStoreNames.contains("index_meta")) db.createObjectStore(STORE_INDEX_META, { keyPath: "id" });
				if (!db.objectStoreNames.contains("concept_facts")) {
					const factStore = db.createObjectStore(STORE_CONCEPT_FACTS, { keyPath: "id" });
					factStore.createIndex("by_book", "bookId", { unique: false });
					factStore.createIndex("by_concept", "conceptIds", {
						unique: false,
						multiEntry: true
					});
				}
			};
			req.onsuccess = () => {
				const db = req.result;
				db.onversionchange = () => {
					db.close();
					this.dbPromise = null;
				};
				db.onclose = () => {
					this.dbPromise = null;
				};
				settleResolve(db);
			};
			req.onerror = () => {
				settleReject(req.error ?? /* @__PURE__ */ new Error("Failed to open Vade search index DB"));
			};
			req.onblocked = () => {
				settleReject(/* @__PURE__ */ new Error("Vade search index DB upgrade is blocked by another open tab"));
			};
		});
		return this.dbPromise;
	}
	async loadMeta() {
		if (this.metaCache) return this.metaCache;
		const db = await this.openDb();
		const loaded = await new Promise((resolve, reject) => {
			const req = db.transaction(STORE_INDEX_META, "readonly").objectStore(STORE_INDEX_META).get("global");
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => reject(req.error);
		});
		this.metaCache = loaded && loaded.schemaVersion === 4 ? loaded : createEmptyIndexMeta();
		return this.metaCache;
	}
	async saveMeta(meta) {
		this.metaCache = meta;
		const db = await this.openDb();
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_INDEX_META, "readwrite");
			tx.objectStore(STORE_INDEX_META).put(meta);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Failed saving inverted index metadata"));
		});
	}
	async emitStatus() {
		const status = await this.getStatus();
		this.onStatusChange?.(status);
		return status;
	}
	async getStatus() {
		const meta = await this.loadMeta();
		const booksEntries = Object.values(meta.books);
		const tokenizedPages = booksEntries.reduce((sum, b) => sum + b.tokenizedPageCount, 0);
		return {
			backend: this.backendId,
			ready: true,
			backfilling: this.backfilling,
			backfillProcessedPages: this.backfillProcessedPages,
			backfillTotalPages: this.backfillTotalPages,
			tokenizedPages,
			uniqueTerms: Object.keys(meta.vocabDf).length,
			indexedBooksCount: booksEntries.filter((b) => b.tokenizedPageCount > 0).length
		};
	}
	async indexPagesBatch(bookId, _bookTitle, entries) {
		if (entries.length === 0) return;
		const db = await this.openDb();
		const meta = await this.loadMeta();
		let bookMeta = meta.books[bookId];
		if (!bookMeta) {
			bookMeta = {
				bookId,
				slot: meta.nextBookSlot++,
				tokenizedPageCount: 0,
				totalTokenLength: 0,
				updatedAt: Date.now(),
				pageLengths: {}
			};
			meta.books[bookId] = bookMeta;
		}
		const bookSlot = bookMeta.slot;
		const dedupedByPage = /* @__PURE__ */ new Map();
		for (const entry of entries) {
			if (!entry || entry.pageNumber < 1) continue;
			dedupedByPage.set(entry.pageNumber, entry);
		}
		if (dedupedByPage.size === 0) return;
		const batchPostings = /* @__PURE__ */ new Map();
		const touchedPages = /* @__PURE__ */ new Set();
		const batchPageLengths = /* @__PURE__ */ new Map();
		for (const entry of dedupedByPage.values()) {
			touchedPages.add(entry.pageNumber);
			const out = tokenizePageForInvertedIndex(entry);
			batchPageLengths.set(entry.pageNumber, out.docLength);
			for (const [token, tf] of out.termFreqs.entries()) {
				const flags = out.flags | (out.headingTokens.has(token) ? 16 : 0);
				let list = batchPostings.get(token);
				if (!list) {
					list = [];
					batchPostings.set(token, list);
				}
				list.push([
					bookSlot,
					entry.pageNumber,
					tf,
					flags
				]);
			}
		}
		const tokensToUpdate = Array.from(batchPostings.keys());
		await new Promise((resolve, reject) => {
			const tx = db.transaction([STORE_INVERTED_POSTINGS, STORE_INDEX_META], "readwrite");
			const postStore = tx.objectStore(STORE_INVERTED_POSTINGS);
			const metaStore = tx.objectStore(STORE_INDEX_META);
			const commitMeta = () => {
				applyPageLengthsToBookMeta(meta, bookMeta, batchPageLengths);
				metaStore.put(meta);
			};
			let pending = tokensToUpdate.length;
			if (pending === 0) commitMeta();
			else for (const token of tokensToUpdate) {
				const req = postStore.get(token);
				req.onsuccess = () => {
					const existing = req.result?.postings ?? [];
					const incoming = batchPostings.get(token);
					const filtered = existing.filter((p) => !(p[0] === bookSlot && touchedPages.has(p[1])));
					for (const p of incoming) filtered.push(p);
					postStore.put({
						token,
						postings: filtered
					});
					meta.vocabDf[token] = filtered.length;
					pending -= 1;
					if (pending === 0) commitMeta();
				};
				req.onerror = () => {
					pending -= 1;
					if (pending === 0) commitMeta();
				};
			}
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Inverted batch write aborted"));
		});
		this.metaCache = meta;
	}
	async syncBackfill(books) {
		if (this.backfilling) return this.getStatus();
		const db = await this.openDb();
		const meta = await this.loadMeta();
		const titleById = new Map(books.map((b) => [b.id, b.title]));
		const rawCounts = await new Promise((resolve, reject) => {
			const counts = {};
			const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
			const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openKeyCursor();
			req.onsuccess = () => {
				const cursor = req.result;
				if (cursor) {
					const bid = String(cursor.key);
					counts[bid] = (counts[bid] ?? 0) + 1;
					cursor.continue();
				}
			};
			tx.oncomplete = () => resolve(counts);
			tx.onerror = () => reject(tx.error);
		});
		const booksToBackfill = [];
		let totalToProcess = 0;
		for (const [bookId, rawCount] of Object.entries(rawCounts)) {
			if (rawCount <= 0) continue;
			const bm = meta.books[bookId];
			if (!bm || bm.tokenizedPageCount < rawCount) {
				booksToBackfill.push({
					bookId,
					rawCount
				});
				totalToProcess += rawCount;
			}
		}
		if (booksToBackfill.length === 0) return this.emitStatus();
		this.backfilling = true;
		this.backfillProcessedPages = 0;
		this.backfillTotalPages = totalToProcess;
		await this.emitStatus();
		try {
			for (const { bookId } of booksToBackfill) {
				const bookTitle = titleById.get(bookId) ?? "Textbook";
				if (meta.books[bookId]?.tokenizedPageCount) await this.removeBook(bookId);
				let batch = [];
				let lastKey;
				let hasMore = true;
				while (hasMore) {
					const chunk = await this.readPageChunkForBook(bookId, lastKey, BACKFILL_BATCH_SIZE);
					batch = chunk.entries;
					lastKey = chunk.lastPrimaryKey;
					hasMore = chunk.hasMore;
					if (batch.length > 0) {
						await this.indexPagesBatch(bookId, bookTitle, batch);
						this.backfillProcessedPages += batch.length;
						await this.emitStatus();
						await new Promise((r) => setTimeout(r, 0));
					}
				}
			}
		} finally {
			this.backfilling = false;
			this.backfillProcessedPages = 0;
			this.backfillTotalPages = 0;
		}
		return this.emitStatus();
	}
	async readPageChunkForBook(bookId, afterPrimaryKey, limit) {
		const db = await this.openDb();
		return new Promise((resolve, reject) => {
			const entries = [];
			let lastPrimaryKey;
			let hasMore = false;
			let skipping = afterPrimaryKey !== void 0;
			const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
			const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openCursor(IDBKeyRange.only(bookId));
			req.onsuccess = () => {
				const cursor = req.result;
				if (!cursor) {
					resolve({
						entries,
						lastPrimaryKey,
						hasMore: false
					});
					return;
				}
				if (skipping) {
					if (afterPrimaryKey !== void 0 && indexedDB.cmp(cursor.primaryKey, afterPrimaryKey) === 0) skipping = false;
					cursor.continue();
					return;
				}
				if (entries.length >= limit) {
					hasMore = true;
					resolve({
						entries,
						lastPrimaryKey,
						hasMore
					});
					return;
				}
				entries.push(cursor.value);
				lastPrimaryKey = cursor.primaryKey;
				cursor.continue();
			};
			req.onerror = () => reject(req.error);
			tx.onerror = () => reject(tx.error);
		});
	}
	async removeBook(bookId) {
		const db = await this.openDb();
		const meta = await this.loadMeta();
		const bookMeta = meta.books[bookId];
		if (!bookMeta) {
			await this.emitStatus();
			return;
		}
		const slot = bookMeta.slot;
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_INVERTED_POSTINGS, "readwrite");
			const req = tx.objectStore(STORE_INVERTED_POSTINGS).openCursor();
			req.onsuccess = () => {
				const cursor = req.result;
				if (cursor) {
					const rec = cursor.value;
					const next = rec.postings.filter((p) => p[0] !== slot);
					if (next.length === 0) {
						cursor.delete();
						delete meta.vocabDf[rec.token];
					} else if (next.length !== rec.postings.length) {
						cursor.update({
							token: rec.token,
							postings: next
						});
						meta.vocabDf[rec.token] = next.length;
					}
					cursor.continue();
				}
			};
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
		meta.totalDocs = Math.max(0, meta.totalDocs - bookMeta.tokenizedPageCount);
		meta.totalTokenLength = Math.max(0, meta.totalTokenLength - bookMeta.totalTokenLength);
		delete meta.books[bookId];
		await this.saveMeta(meta);
		await this.emitStatus();
	}
	async clearAll() {
		const db = await this.openDb();
		await new Promise((resolve, reject) => {
			const stores = [STORE_INVERTED_POSTINGS, STORE_INDEX_META];
			if (db.objectStoreNames.contains("concept_facts")) stores.push(STORE_CONCEPT_FACTS);
			const tx = db.transaction(stores, "readwrite");
			tx.objectStore(STORE_INVERTED_POSTINGS).clear();
			tx.objectStore(STORE_INDEX_META).clear();
			if (db.objectStoreNames.contains("concept_facts")) tx.objectStore(STORE_CONCEPT_FACTS).clear();
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
		this.metaCache = createEmptyIndexMeta();
		await this.emitStatus();
	}
	async autocomplete(prefix, limit = 7) {
		return buildAutocompleteSuggestions(prefix, (await this.loadMeta()).vocabDf, limit);
	}
	async searchBM25(params) {
		const start = performance.now();
		const meta = await this.loadMeta();
		const plan = prepareBm25QueryPlan(params.query, meta.vocabDf);
		if (plan.queryTokenWeights.length === 0 || meta.totalDocs === 0) return {
			query: params.query,
			hits: [],
			totalMatchedDocs: 0,
			latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
			fuzzyCorrections: plan.fuzzyCorrections,
			backend: this.backendId
		};
		const db = await this.openDb();
		const postingsByToken = await new Promise((resolve, reject) => {
			const out = {};
			const tx = db.transaction(STORE_INVERTED_POSTINGS, "readonly");
			const store = tx.objectStore(STORE_INVERTED_POSTINGS);
			for (const q of plan.queryTokenWeights) {
				const req = store.get(q.token);
				req.onsuccess = () => {
					const rec = req.result;
					if (rec?.postings) out[q.token] = rec.postings;
				};
			}
			tx.oncomplete = () => resolve(out);
			tx.onerror = () => reject(tx.error);
		});
		const bookBySlot = /* @__PURE__ */ new Map();
		const titleById = new Map(params.books.map((b) => [b.id, b.title]));
		for (const [bookId, bm] of Object.entries(meta.books)) bookBySlot.set(bm.slot, {
			id: bookId,
			title: titleById.get(bookId) ?? bookId
		});
		let allowedBookSlots;
		if (params.scopeBookIds && params.scopeBookIds.length > 0) {
			allowedBookSlots = /* @__PURE__ */ new Set();
			for (const bid of params.scopeBookIds) {
				const slot = meta.books[bid]?.slot;
				if (slot !== void 0) allowedBookSlots.add(slot);
			}
		}
		const excludedBookSlot = params.excludeBookId ? meta.books[params.excludeBookId]?.slot : void 0;
		const { ranked, totalMatchedDocs } = scorePostingsBM25({
			queryTokenWeights: plan.queryTokenWeights,
			postingsByToken,
			totalDocs: meta.totalDocs,
			allowedBookSlots,
			excludedBookSlot,
			includeReferences: params.includeReferences ?? false,
			limit: params.limit ?? 30
		});
		const pageIdsToFetch = ranked.map((r) => {
			const book = bookBySlot.get(r.bookSlot);
			return buildPageTextEntryId(book?.id ?? "", r.pageNumber);
		});
		const pagesById = await new Promise((resolve, reject) => {
			const out = {};
			if (pageIdsToFetch.length === 0) {
				resolve(out);
				return;
			}
			const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
			const store = tx.objectStore(STORE_PAGE_TEXT);
			for (const id of pageIdsToFetch) {
				const req = store.get(id);
				req.onsuccess = () => {
					if (req.result) out[id] = req.result;
				};
			}
			tx.oncomplete = () => resolve(out);
			tx.onerror = () => reject(tx.error);
		});
		const hits = ranked.map((r) => {
			const book = bookBySlot.get(r.bookSlot) ?? {
				id: "unknown",
				title: "Textbook"
			};
			const pageId = buildPageTextEntryId(book.id, r.pageNumber);
			const page = pagesById[pageId];
			return {
				bookId: book.id,
				bookTitle: book.title,
				pageNumber: r.pageNumber,
				score: r.score,
				matchedTerms: r.matchedTerms,
				snippet: buildBm25Snippet(page?.text ?? "", r.matchedTerms, params.query),
				isReferencePage: (r.flags & 1) !== 0
			};
		});
		return {
			query: params.query,
			hits,
			totalMatchedDocs,
			latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
			fuzzyCorrections: plan.fuzzyCorrections,
			backend: this.backendId
		};
	}
};
// src/lib/nativeSearchBridge.ts
var NativeSearchPlugin = registerPlugin("NativeSearch");
var cachedAvailability = null;
var lastForegroundUpdateAt = 0;
var FOREGROUND_UPDATE_THROTTLE_MS = 450;
/**
* Probes once whether the native Android SQLite FTS5 Capacitor plugin is installed and ready.
* Returns `null` immediately on Web / Desktop / PWA or older Android APK builds.
*/
async function probeNativeSearchAvailability(forceRefresh = false) {
	if (!isNativeAndroid()) return null;
	if (!forceRefresh && cachedAvailability) return cachedAvailability;
	cachedAvailability = (async () => {
		try {
			const res = await NativeSearchPlugin.ping();
			if (res && res.available) return res;
			return null;
		} catch {
			return null;
		}
	})();
	return cachedAvailability;
}
async function startNativeForegroundIndexing(params) {
	if (!isNativeAndroid()) return false;
	try {
		lastForegroundUpdateAt = Date.now();
		const res = await NativeSearchPlugin.startForegroundIndexing(params);
		return Boolean(res?.started);
	} catch {
		return false;
	}
}
async function updateNativeForegroundIndexing(params, force = false) {
	if (!isNativeAndroid()) return;
	const now = Date.now();
	if (!force && now - lastForegroundUpdateAt < FOREGROUND_UPDATE_THROTTLE_MS) return;
	lastForegroundUpdateAt = now;
	try {
		await NativeSearchPlugin.updateForegroundIndexing(params);
	} catch {}
}
async function stopNativeForegroundIndexing() {
	if (!isNativeAndroid()) return;
	try {
		await NativeSearchPlugin.stopForegroundIndexing();
	} catch {}
}
/**
* Listens for the native Android notification "Stop" action button during foreground indexing.
*/
function subscribeNativeIndexingCancel(onCancel) {
	if (!isNativeAndroid() || typeof NativeSearchPlugin.addListener !== "function") return () => {};
	let disposed = false;
	let handle = null;
	NativeSearchPlugin.addListener("indexingCancelled", () => {
		if (!disposed) onCancel();
	}).then((h) => {
		if (disposed) h.remove();
		else handle = h;
	}).catch(() => {});
	return () => {
		disposed = true;
		if (handle) {
			handle.remove();
			handle = null;
		}
	};
}
// src/lib/nativeSqliteBackend.ts
/**
* Native Android SQLite FTS5 SearchBackendAdapter Implementation.
*
* Delivers C-level SQLite FTS5 BM25 queries (<5ms, near-zero WebView RAM) and screen-off
* foreground indexing with UK/US medical spelling normalization and typo recovery—
* without clinical fact extraction or Concept Dossier bloat.
*/
function sanitizeFtsToken(raw) {
	return (hasArabicScript(raw) ? normalizeArabicForSearch(raw) : raw).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").trim();
}
function buildFts5MatchQuery(primaryGroups, mode = "strict") {
	const cleanGroups = [];
	const allClean = /* @__PURE__ */ new Set();
	for (const group of primaryGroups) {
		const cleaned = Array.from(new Set(group.map(sanitizeFtsToken).filter((t) => t.length >= 2)));
		if (cleaned.length > 0) {
			cleanGroups.push(cleaned);
			for (const t of cleaned) allClean.add(t);
		}
	}
	if (mode === "relaxed" || cleanGroups.length === 0) return Array.from(allClean).slice(0, 14).map((t) => `"${t}"*`).join(" OR ");
	return cleanGroups.map((group) => {
		const exprs = group.slice(0, 3).map((t) => `"${t}"*`);
		return exprs.length === 1 ? exprs[0] : `(${exprs.join(" OR ")})`;
	}).join(" AND ");
}
function buildNativePageUpsertPayload(entries) {
	const pages = [];
	const vocabDeltaMap = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		const tokOut = tokenizePageForInvertedIndex(entry);
		const canonicalParts = [];
		for (const [token, tf] of tokOut.termFreqs.entries()) {
			vocabDeltaMap.set(token, (vocabDeltaMap.get(token) ?? 0) + 1);
			const safeToken = sanitizeFtsToken(token);
			if (safeToken.length < 2) continue;
			const repeats = Math.min(tf, 6);
			for (let r = 0; r < repeats; r++) canonicalParts.push(safeToken);
		}
		const headingParts = Array.from(tokOut.headingTokens).map(sanitizeFtsToken).filter((t) => t.length >= 2);
		pages.push({
			pageNumber: entry.pageNumber,
			rawText: entry.text,
			canonicalText: canonicalParts.join(" "),
			headingText: headingParts.join(" "),
			isReferencePage: (tokOut.flags & 1) !== 0,
			hasDose: false,
			hasThreshold: false,
			hasRedFlag: false,
			docLength: tokOut.docLength,
			vocabTermsText: Array.from(tokOut.termFreqs.keys()).join(" ")
		});
	}
	return {
		pages,
		vocabDeltas: Array.from(vocabDeltaMap.entries()).map(([term, delta]) => ({
			term,
			delta
		}))
	};
}
var DEFAULT_IDB_SOURCE = {
	getIdbCountsByBook: () => getAllIndexedPageCountsByBook(),
	getIdbPagesForBook: (bookId) => getIndexedPagesForBook(bookId)
};
var NativeSqliteBackend = class {
	constructor(options) {
		this.backendId = "native-sqlite-fts5";
		this.backfilling = false;
		this.backfillProcessed = 0;
		this.backfillTotal = 0;
		this.activeBackfillPromise = null;
		this.plugin = options?.plugin ?? NativeSearchPlugin;
		this.idbSource = options?.idbSource ?? DEFAULT_IDB_SOURCE;
		this.ftsModule = options?.ftsModule ?? "fts5";
		this.onStatus = options?.onStatus;
	}
	async emitStatus() {
		const status = await this.getStatus();
		this.onStatus?.(status);
		return status;
	}
	async getStatus() {
		const stats = await this.plugin.getStats();
		this.ftsModule = stats.ftsModule ?? this.ftsModule;
		return {
			backend: "native-sqlite-fts5",
			ftsModule: this.ftsModule,
			foregroundIndexingActive: Boolean(stats.foregroundIndexingActive),
			ready: !this.backfilling,
			backfilling: this.backfilling,
			backfillProcessedPages: this.backfillProcessed,
			backfillTotalPages: this.backfillTotal,
			tokenizedPages: stats.tokenizedPages,
			uniqueTerms: stats.uniqueTerms,
			indexedBooksCount: stats.indexedBooksCount
		};
	}
	async syncBackfill(books) {
		if (this.activeBackfillPromise) return this.activeBackfillPromise;
		this.activeBackfillPromise = (async () => {
			const [idbCounts, nativeStats] = await Promise.all([this.idbSource.getIdbCountsByBook(), this.plugin.getStats()]);
			const nativeCounts = nativeStats.bookCounts ?? {};
			const titleById = new Map(books.map((b) => [b.id, b.title]));
			const booksNeedingSync = [];
			for (const [bookId, idbCount] of Object.entries(idbCounts)) {
				if (idbCount <= 0) continue;
				const nativeCount = nativeCounts[bookId] ?? 0;
				if (nativeCount < idbCount) booksNeedingSync.push({
					bookId,
					title: titleById.get(bookId) ?? bookId,
					idbCount,
					nativeCount,
					deltaEstimate: Math.max(1, idbCount - nativeCount)
				});
			}
			if (booksNeedingSync.length === 0) return this.emitStatus();
			this.backfilling = true;
			this.backfillProcessed = 0;
			this.backfillTotal = booksNeedingSync.reduce((sum, b) => sum + b.deltaEstimate, 0);
			await this.emitStatus();
			const useForegroundService = this.backfillTotal >= 500;
			if (useForegroundService) await startNativeForegroundIndexing({
				title: "Syncing Search Index",
				subtitle: `0 / ${this.backfillTotal.toLocaleString()} pages synced`,
				processed: 0,
				total: this.backfillTotal
			});
			try {
				const BATCH_SIZE = 120;
				for (const item of booksNeedingSync) {
					let existingNativePages = null;
					if (item.nativeCount > 0 && typeof this.plugin.getBookPageNumbers === "function") try {
						const res = await this.plugin.getBookPageNumbers({ bookId: item.bookId });
						if (Array.isArray(res?.pageNumbers)) existingNativePages = new Set(res.pageNumbers);
					} catch {
						existingNativePages = null;
					}
					const allPages = await this.idbSource.getIdbPagesForBook(item.bookId);
					const pagesToSync = existingNativePages ? allPages.filter((p) => !existingNativePages.has(p.pageNumber)) : allPages;
					if (pagesToSync.length === 0) continue;
					if (pagesToSync.length !== item.deltaEstimate) this.backfillTotal = Math.max(this.backfillProcessed + pagesToSync.length, this.backfillTotal + (pagesToSync.length - item.deltaEstimate));
					for (let i = 0; i < pagesToSync.length; i += BATCH_SIZE) {
						const batch = pagesToSync.slice(i, i + BATCH_SIZE);
						await this.indexPagesBatch(item.bookId, item.title, batch);
						this.backfillProcessed += batch.length;
						await this.emitStatus();
						if (useForegroundService) await updateNativeForegroundIndexing({
							title: "Syncing Search Index",
							subtitle: `${item.title} · ${this.backfillProcessed.toLocaleString()} / ${this.backfillTotal.toLocaleString()} pp`,
							processed: this.backfillProcessed,
							total: this.backfillTotal
						});
						await new Promise((resolve) => setTimeout(resolve, 4));
					}
				}
			} finally {
				this.backfilling = false;
				if (useForegroundService) await stopNativeForegroundIndexing();
				this.activeBackfillPromise = null;
			}
			return this.emitStatus();
		})();
		return this.activeBackfillPromise;
	}
	async indexPagesBatch(bookId, bookTitle, entries) {
		if (entries.length === 0) return;
		const payload = buildNativePageUpsertPayload(entries);
		await this.plugin.upsertPagesBatch({
			bookId,
			bookTitle,
			pages: payload.pages,
			facts: [],
			vocabDeltas: payload.vocabDeltas
		});
	}
	async removeBook(bookId) {
		await this.plugin.removeBook({ bookId });
		await this.emitStatus();
	}
	async clearAll() {
		await this.plugin.clearAll();
		await this.emitStatus();
	}
	async searchBM25(params) {
		const start = performance.now();
		const primaryTokens = Array.from(new Set(tokenizeForSearchIndex(params.query)));
		const fuzzyCorrections = [];
		const primaryGroups = [];
		const matchedTermHints = [];
		for (const tok of primaryTokens) {
			const group = [tok];
			matchedTermHints.push(tok);
			if (tok.length >= 4) try {
				const candRes = await this.plugin.getFuzzyVocabCandidates({
					token: tok,
					maxLenDiff: 2,
					limit: 350
				});
				if (!candRes.hasExact && candRes.candidates.length > 0) {
					const vocabDf = {};
					for (const c of candRes.candidates) vocabDf[c.term] = c.df;
					const fuzzy = findFuzzyVocabMatches(tok, vocabDf, 2);
					if (fuzzy.length > 0) {
						fuzzyCorrections.push({
							original: tok,
							corrected: fuzzy[0]
						});
						for (const f of fuzzy) {
							if (!group.includes(f)) group.push(f);
							matchedTermHints.push(f);
						}
					}
				}
			} catch {}
			primaryGroups.push(group);
		}
		const strictFtsQuery = buildFts5MatchQuery(primaryGroups, "strict");
		const titleById = new Map(params.books.map((b) => [b.id, b.title]));
		const limit = params.limit ?? 35;
		let ftsRes = strictFtsQuery ? await this.plugin.searchFts({
			ftsQuery: strictFtsQuery,
			scopeBookIds: params.scopeBookIds,
			excludeBookId: params.excludeBookId,
			includeReferences: params.includeReferences ?? false,
			limit
		}) : {
			hits: [],
			totalMatchedDocs: 0,
			latencyMs: .1,
			ftsModule: this.ftsModule
		};
		if (ftsRes.hits.length === 0 && primaryGroups.length > 1) {
			const relaxedQuery = buildFts5MatchQuery(primaryGroups, "relaxed");
			if (relaxedQuery && relaxedQuery !== strictFtsQuery) ftsRes = await this.plugin.searchFts({
				ftsQuery: relaxedQuery,
				scopeBookIds: params.scopeBookIds,
				excludeBookId: params.excludeBookId,
				includeReferences: params.includeReferences ?? false,
				limit
			});
		}
		const snippetTerms = Array.from(new Set(matchedTermHints));
		const hits = ftsRes.hits.map((row) => ({
			bookId: row.bookId,
			bookTitle: titleById.get(row.bookId) ?? (row.bookTitle || "Textbook"),
			pageNumber: row.pageNumber,
			score: row.score,
			matchedTerms: snippetTerms.filter((t) => row.rawText.toLowerCase().includes(t)).slice(0, 6),
			snippet: buildBm25Snippet(row.rawText, snippetTerms, params.query),
			isReferencePage: row.isReferencePage
		}));
		return {
			query: params.query,
			hits,
			totalMatchedDocs: ftsRes.totalMatchedDocs,
			latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
			fuzzyCorrections,
			backend: "native-sqlite-fts5"
		};
	}
	async autocomplete(prefix, limit = 7) {
		const clean = prefix.trim().toLowerCase();
		if (clean.length < 2) return [];
		const normPrefix = normalizeSearchToken(clean) || clean;
		try {
			return ((await this.plugin.autocompleteTerms({
				prefix: sanitizeFtsToken(normPrefix),
				limit
			})).terms ?? []).slice(0, limit).map((item) => ({
				label: item.term,
				kind: "term",
				docCount: item.df
			}));
		} catch {
			return [];
		}
	}
};
// src/lib/intelligenceClient.ts
/**
* Hybrid Local Full-Text Search Client.
* Routes full-text search & autocomplete through:
*  1. Native Android SQLite FTS5 (`native-sqlite-fts5`)
*  2. Dedicated Search Web Worker (`worker-idb-bm25`)
*  3. In-process IndexedDB BM25 (`main-idb-bm25`) fallback
*/
var SearchEngineClient = class {
	constructor() {
		this.nativeBackend = null;
		this.worker = null;
		this.fallback = null;
		this.initPromise = null;
		this.nextId = 1;
		this.pending = /* @__PURE__ */ new Map();
		this.statusListeners = /* @__PURE__ */ new Set();
		this.lastStatus = null;
	}
	get backendId() {
		if (this.nativeBackend) return "native-sqlite-fts5";
		return this.worker ? "worker-idb-bm25" : "main-idb-bm25";
	}
	broadcastStatus(status) {
		this.lastStatus = status;
		for (const listener of this.statusListeners) listener(status);
	}
	async ensureReady() {
		if (this.nativeBackend || this.worker || this.fallback) return;
		if (this.initPromise) {
			await this.initPromise;
			return;
		}
		this.initPromise = (async () => {
			try {
				const nativePing = await probeNativeSearchAvailability();
				if (nativePing?.available) {
					this.nativeBackend = new NativeSqliteBackend({
						ftsModule: nativePing.ftsModule,
						onStatus: (status) => this.broadcastStatus(status)
					});
					return;
				}
			} catch {}
			if (typeof Worker !== "undefined" && typeof indexedDB !== "undefined") try {
				const w = new Worker(new URL(
					/* @vite-ignore */
					"/assets/intelligenceWorker-CtI8tc4N.js",
					"" + import.meta.url
				), { type: "module" });
				w.onmessage = (event) => {
					const msg = event.data;
					if (!msg) return;
					if (msg.type === "status" && msg.status) {
						this.broadcastStatus(msg.status);
						return;
					}
					if (typeof msg.id === "number") {
						const entry = this.pending.get(msg.id);
						if (!entry) return;
						this.pending.delete(msg.id);
						if (msg.type === "result") entry.resolve(msg.result);
						else entry.reject(new Error(msg.error || "Search worker RPC failed"));
					}
				};
				w.onerror = () => {
					for (const entry of this.pending.values()) entry.reject(/* @__PURE__ */ new Error("Search worker terminated unexpectedly"));
					this.pending.clear();
					try {
						w.terminate();
					} catch {}
					this.worker = null;
					this.initFallback();
				};
				this.worker = w;
				return;
			} catch {}
			this.initFallback();
		})();
		try {
			await this.initPromise;
		} finally {
			this.initPromise = null;
		}
	}
	initFallback() {
		if (this.fallback) return;
		this.fallback = new IdbInvertedBackend("main-idb-bm25", (status) => {
			this.broadcastStatus(status);
		});
	}
	callWorker(method, payload, timeoutMs) {
		if (!this.worker) return Promise.reject(/* @__PURE__ */ new Error("Worker not available"));
		const id = this.nextId++;
		const effectiveTimeout = timeoutMs ?? (method === "syncBackfill" ? 6e4 : 2e4);
		return new Promise((resolve, reject) => {
			let settled = false;
			const timer = setTimeout(() => {
				if (settled) return;
				settled = true;
				this.pending.delete(id);
				reject(/* @__PURE__ */ new Error(`Search worker RPC "${method}" timed out after ${effectiveTimeout}ms`));
			}, effectiveTimeout);
			this.pending.set(id, {
				resolve: (v) => {
					if (settled) return;
					settled = true;
					clearTimeout(timer);
					resolve(v);
				},
				reject: (err) => {
					if (settled) return;
					settled = true;
					clearTimeout(timer);
					reject(err);
				}
			});
			const req = {
				id,
				method,
				payload
			};
			try {
				this.worker.postMessage(req);
			} catch (err) {
				if (!settled) {
					settled = true;
					clearTimeout(timer);
					this.pending.delete(id);
					reject(err instanceof Error ? err : new Error(String(err)));
				}
			}
		});
	}
	subscribeStatus(listener) {
		this.statusListeners.add(listener);
		if (this.lastStatus) listener(this.lastStatus);
		return () => {
			this.statusListeners.delete(listener);
		};
	}
	async syncBackfill(books) {
		await this.ensureReady();
		if (this.nativeBackend) return this.nativeBackend.syncBackfill(books);
		if (this.worker) return this.callWorker("syncBackfill", { books });
		return this.fallback.syncBackfill(books);
	}
	async indexPagesBatch(bookId, bookTitle, entries) {
		await this.ensureReady();
		if (this.nativeBackend) {
			await this.nativeBackend.indexPagesBatch(bookId, bookTitle, entries);
			return;
		}
		if (this.worker) {
			await this.callWorker("indexPagesBatch", {
				bookId,
				bookTitle,
				entries
			});
			return;
		}
		await this.fallback.indexPagesBatch(bookId, bookTitle, entries);
	}
	async removeBook(bookId) {
		await this.ensureReady();
		if (this.nativeBackend) {
			await this.nativeBackend.removeBook(bookId);
			return;
		}
		if (this.worker) {
			await this.callWorker("removeBook", { bookId });
			return;
		}
		await this.fallback.removeBook(bookId);
	}
	async clearAll() {
		await this.ensureReady();
		if (this.nativeBackend) {
			await this.nativeBackend.clearAll();
			return;
		}
		if (this.worker) {
			await this.callWorker("clearAll");
			return;
		}
		await this.fallback.clearAll();
	}
	async searchBM25(params) {
		await this.ensureReady();
		if (this.nativeBackend) return this.nativeBackend.searchBM25(params);
		if (this.worker) return this.callWorker("searchBM25", params);
		return this.fallback.searchBM25(params);
	}
	async autocomplete(prefix, limit = 7) {
		await this.ensureReady();
		if (this.nativeBackend) return this.nativeBackend.autocomplete(prefix, limit);
		if (this.worker) return this.callWorker("autocomplete", {
			prefix,
			limit
		});
		return this.fallback.autocomplete(prefix, limit);
	}
	async getStatus() {
		await this.ensureReady();
		const status = this.nativeBackend ? await this.nativeBackend.getStatus() : this.worker ? await this.callWorker("getStatus") : await this.fallback.getStatus();
		this.lastStatus = status;
		return status;
	}
};
var intelligenceEngine = new SearchEngineClient();
export { updateNativeForegroundIndexing as a, subscribeNativeIndexingCancel as i, startNativeForegroundIndexing as n, findStudyNotesForTopic as o, stopNativeForegroundIndexing as r, searchWorkspace as s, intelligenceEngine as t };
